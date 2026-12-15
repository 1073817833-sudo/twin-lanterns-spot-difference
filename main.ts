// Twin Lanterns — hand-in program for make.fun's spot-the-difference bounty.
//
// The game itself is plain static files under game/ (open game/index.html
// in a desktop browser; no build step, no network). This program is the
// courier: it copies game/ and screenshots/ from beside itself into the
// output directory and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps, mirrored so a local run refuses exactly what the
// scorer would refuse: at most 4 screenshots of 256 KiB, a game tree of
// at most 993 entries and 48 MiB, paths under game/ of 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyInto(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) {
    throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  }
  cpSync(from, join(outputDir, name), { recursive: true });
}

// Clear any stale hand-in first: the program runs twice in the grader and
// both runs must write the same bytes, so leftovers from an earlier local
// run (an old screenshot, a renamed source file) must not leak through.
mkdirSync(outputDir, { recursive: true });
for (const stale of ["game", "screenshots", "dossier.json"]) {
  rmSync(join(outputDir, stale), { recursive: true, force: true });
}
copyInto("game");
copyInto("screenshots");
console.log(
  `twin-lanterns: copied game/ and ${readdirSync(join(outputDir, "screenshots")).length} screenshots`,
);

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(`twin-lanterns: dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`twin-lanterns: no dossier written — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
