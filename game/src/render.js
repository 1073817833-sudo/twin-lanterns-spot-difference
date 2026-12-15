// render.js — draws the board: two framed panels, find rings, effects.
//
// The scene paintings themselves live in scenes.js. This module lays the
// pair out on the 1160x500 canvas, clips each painting into its rounded
// frame, and draws everything that changes while playing: the golden
// rings on found differences (on both panels, so the eye can compare),
// sparkle bursts, red mistake crosses, the hint pulse, progress dots and
// the paused veil.

import { PANEL_W, PANEL_H } from "./differences.js";
import { paintScene } from "./scenes.js";

export const BOARD_W = 1160;
export const BOARD_H = 500;
export const PANEL_Y = 16;
export const LEFT_X = 14;
export const RIGHT_X = 586;

/** Which panel a board point falls in, and where inside it. Null outside. */
export function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) {
    return { side: "left", x: x - LEFT_X, y: y - PANEL_Y };
  }
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) {
    return { side: "right", x: x - RIGHT_X, y: y - PANEL_Y };
  }
  return null;
}

function panelFrame(ctx, x, label, paint) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  paint(ctx);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.strokeStyle = "rgba(255,217,160,0.85)";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Corner tag so the pair reads as original vs twin at a glance.
  ctx.beginPath();
  ctx.roundRect(x + 10, PANEL_Y + 10, 104, 26, 13);
  ctx.fillStyle = "rgba(24,17,44,0.72)";
  ctx.fill();
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + 62, PANEL_Y + 28);
}

/** A golden ring with a soft halo; `pop` scales it during the find burst. */
function findRing(ctx, x, y, r, pop, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r * pop, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,184,77,0.4)";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * pop, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffb84d";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * pop, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function sparkles(ctx, effect, now) {
  const age = (now - effect.born) / 650;
  if (age >= 1) return;
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + effect.seed;
    const dist = 12 + age * 44;
    const x = effect.x + Math.cos(angle) * dist;
    const y = effect.y + Math.sin(angle) * dist - age * 12;
    const r = 3.4 * (1 - age) + 0.6;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? "#ffe9a8" : "#ffb84d";
    ctx.fill();
    ctx.restore();
  }
}

function mistakeCross(ctx, effect, now) {
  const age = (now - effect.born) / 700;
  if (age >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - age * 0.75;
  ctx.strokeStyle = "#e2483a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  const s = 13;
  ctx.beginPath();
  ctx.moveTo(effect.x - s, effect.y - s);
  ctx.lineTo(effect.x + s, effect.y + s);
  ctx.moveTo(effect.x + s, effect.y - s);
  ctx.lineTo(effect.x - s, effect.y + s);
  ctx.stroke();
  ctx.restore();
}

function hintPulse(ctx, hint, now) {
  const age = (now - hint.born) / 2400;
  if (age >= 1) return;
  const pulse = 0.5 + 0.5 * Math.sin(now / 160);
  for (const panelX of [LEFT_X, RIGHT_X]) {
    const x = panelX + hint.x;
    const y = PANEL_Y + hint.y;
    ctx.save();
    ctx.globalAlpha = (1 - age) * (0.45 + 0.45 * pulse);
    ctx.beginPath();
    ctx.arc(x, y, 52 + pulse * 16, 0, Math.PI * 2);
    ctx.strokeStyle = "#7ec3e8";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 30 + pulse * 8, 0, Math.PI * 2);
    ctx.strokeStyle = "#bfe6f2";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([]);
    ctx.stroke();
    ctx.restore();
  }
}

function progressDots(ctx, state) {
  const total = state.level.differences.length;
  const gap = 26;
  const startX = BOARD_W / 2 - ((total - 1) * gap) / 2;
  const y = PANEL_Y + PANEL_H + 13;
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(startX + i * gap, y, 6.5, 0, Math.PI * 2);
    if (i < state.found.size) {
      ctx.fillStyle = "#ffb84d";
      ctx.fill();
    } else {
      ctx.strokeStyle = "rgba(255,233,189,0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

/** Draw one frame of the whole board from the current state. */
export function drawBoard(ctx, state, now) {
  const backdrop = ctx.createLinearGradient(0, 0, 0, BOARD_H);
  backdrop.addColorStop(0, "#2a2148");
  backdrop.addColorStop(1, "#1c1533");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);

  panelFrame(ctx, LEFT_X, "ORIGINAL", (c) => paintScene(c, state.level, "left"));
  panelFrame(ctx, RIGHT_X, "THE TWIN", (c) => paintScene(c, state.level, "right"));

  // Rings on every found difference, mirrored on both panels.
  for (const diff of state.level.differences) {
    const foundAt = state.found.get(diff.id);
    const revealed = state.phase === "timeout" && foundAt === undefined;
    if (foundAt === undefined && !revealed) continue;
    const pop = foundAt === undefined
      ? 1
      : 1 + 0.55 * Math.max(0, 1 - (now - foundAt) / 380);
    for (const panelX of [LEFT_X, RIGHT_X]) {
      if (revealed) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.arc(panelX + diff.x, PANEL_Y + diff.y, diff.r, 0, Math.PI * 2);
        ctx.strokeStyle = "#7ec3e8";
        ctx.lineWidth = 3.4;
        ctx.stroke();
        ctx.restore();
      } else {
        findRing(ctx, panelX + diff.x, PANEL_Y + diff.y, diff.r, pop, 1);
      }
    }
  }

  for (const effect of state.effects) {
    if (effect.kind === "sparkle") sparkles(ctx, effect, now);
    else mistakeCross(ctx, effect, now);
  }
  if (state.hint) hintPulse(ctx, state.hint, now);
  progressDots(ctx, state);

  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(18,12,34,0.66)";
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);
    ctx.fillStyle = "#ffe9bd";
    ctx.font = "bold 40px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", BOARD_W / 2, BOARD_H / 2 - 6);
    ctx.font = "italic 19px Georgia, serif";
    ctx.fillStyle = "#cbb9e8";
    ctx.fillText("the lanterns wait — press Esc or Resume", BOARD_W / 2, BOARD_H / 2 + 30);
  }
}
