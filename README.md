# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/1073817833-sudo/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/1073817833-sudo/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two festival pictures hang side by side. One of them is lying.

**Twin Lanterns** is a spot-the-difference game across three hand-painted
canvas scenes — a harbor festival at dawn, a lantern market at noon, and
an observatory hill at night. Every scene is drawn twice by the same
procedural painter; the twin carries 10, then 12, then 14 planted
differences: a repainted flag, a vanished lantern, a renumbered pier
sign, a clock that jumped three hours, a cat that may or may not be on
the roof. Click either picture where they disagree.

## How to play

- **Click** either panel on a difference. Golden rings mark the find on
  both pictures, with a chime that rises as your streak grows.
- A wrong click costs **5 seconds** and 25 points. The HUD always shows
  how many differences remain, the clock, your score and mistakes.
- **Hint** (or `H`) lights a pulsing ring around one unfound difference,
  3 per scene, 75 points each.
- Finish a scene before the clock for a time bonus and a star rating;
  the completion card names every difference you hunted down.
- Keys: `H` hint · `R` restart · `1`–`3` scene · `Esc` pause.

## Run it

The game is static files with no build step and no network requests:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

(or serve `game/` with any static HTTP server.)

## Layout

- `game/index.html`, `game/style.css` — page chrome and HUD
- `game/src/scenes.js` — the three procedural scene painters
- `game/src/differences.js` — scenes and every planted difference, as data
- `game/src/render.js` — panels, find rings, sparkles, hint pulse
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized WebAudio chimes, no audio files
- `game/src/hud.js` — counters, clock, overlay card
- `game/src/main.js` — game state, scoring, timer, level flow
- `main.ts` — copies `game/` + `screenshots/` to the output directory and
  writes `dossier.json` via the vendored `vendor/makefun-game.ts`

<sub>Entered on [make.fun](https://make.fun/?ref=w88899b6&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
