// main.js — Twin Lanterns game state and rules.
//
// Three hand-painted festival scenes, each shown twice: an original and a
// twin with planted differences (differences.js lists them, scenes.js
// paints them). Click either picture where they disagree. Finds ring both
// panels and score; wrong clicks cost five seconds; hints light a pulse
// around one unfound difference for a score fee. Finish a scene for stars
// and a time bonus, then move on to the next, harder picture.

import { LEVELS, totalDifferences } from "./differences.js";
import { drawBoard, LEFT_X, RIGHT_X, PANEL_Y } from "./render.js";
import { attachInput } from "./input.js";
import { updateHud, showOverlay, hideOverlay, shakeBoard, formatClock } from "./hud.js";
import { playFind, playMistake, playHint, playComplete, playTimeout } from "./audio.js";

const FIND_POINTS = 100;
const STREAK_BONUS = 15;
const MISTAKE_PENALTY_SECONDS = 5;
const MISTAKE_PENALTY_POINTS = 25;
const HINT_COST_POINTS = 75;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const state = {
  levelIndex: 0,
  level: LEVELS[0],
  phase: "playing", // playing | paused | complete | timeout | finale
  found: new Map(), // difference id -> timestamp found
  effects: [], // sparkle bursts and mistake crosses
  hint: null, // { x, y, born } in panel coordinates
  hintsLeft: LEVELS[0].hints,
  hintsUsed: 0,
  mistakes: 0,
  streak: 0,
  score: 0,
  carryScore: 0, // score banked from finished scenes
  timeLeft: LEVELS[0].timeLimit,
  lastTick: performance.now(),
  starsByLevel: [0, 0, 0],
};

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.phase = "playing";
  state.found = new Map();
  state.effects = [];
  state.hint = null;
  state.hintsLeft = state.level.hints;
  state.hintsUsed = 0;
  state.mistakes = 0;
  state.streak = 0;
  state.timeLeft = state.level.timeLimit;
  if (!keepScore) {
    state.carryScore = 0;
    state.starsByLevel = [0, 0, 0];
  }
  state.score = state.carryScore;
  hideOverlay();
  updateHud(state);
}

function remainingDifferences() {
  return state.level.differences.filter((d) => !state.found.has(d.id));
}

function onPanelClick(hit, point) {
  if (state.phase !== "playing") return;
  const now = performance.now();
  const diff = remainingDifferences().find(
    (d) => Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r,
  );
  if (diff) {
    state.found.set(diff.id, now);
    state.streak += 1;
    state.score += FIND_POINTS + (state.streak - 1) * STREAK_BONUS;
    const panelX = hit.side === "left" ? LEFT_X : RIGHT_X;
    state.effects.push({
      kind: "sparkle",
      x: panelX + diff.x,
      y: PANEL_Y + diff.y,
      born: now,
      seed: Math.random() * Math.PI,
    });
    playFind(state.streak);
    if (remainingDifferences().length === 0) completeLevel();
  } else {
    // Clicking an already-found ring is forgiven; anywhere else is a mistake.
    const already = state.level.differences.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r,
    );
    if (already) return;
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(state.carryScore, state.score - MISTAKE_PENALTY_POINTS);
    state.timeLeft = Math.max(0, state.timeLeft - MISTAKE_PENALTY_SECONDS);
    state.effects.push({ kind: "cross", x: point.x, y: point.y, born: now });
    shakeBoard();
    playMistake();
    if (state.timeLeft <= 0) timeOut();
  }
  updateHud(state);
}

function onHint() {
  if (state.phase !== "playing" || state.hintsLeft <= 0) return;
  const remaining = remainingDifferences();
  if (remaining.length === 0) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hint = { x: pick.x, y: pick.y, born: performance.now() };
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(state.carryScore, state.score - HINT_COST_POINTS);
  playHint();
  updateHud(state);
}

function starRating() {
  const timeFraction = state.timeLeft / state.level.timeLimit;
  if (state.mistakes <= 1 && state.hintsUsed === 0 && timeFraction > 0.35) return 3;
  if (state.mistakes <= 4 && state.hintsUsed <= 1) return 2;
  return 1;
}

function completeLevel() {
  const timeBonus = Math.round(state.timeLeft) * 2;
  state.score += timeBonus;
  state.carryScore = state.score;
  const stars = starRating();
  state.starsByLevel[state.levelIndex] = Math.max(
    state.starsByLevel[state.levelIndex], stars,
  );
  playComplete(stars);
  const isLast = state.levelIndex === LEVELS.length - 1;
  state.phase = isLast ? "finale" : "complete";
  const labels = state.level.differences
    .map((d) => `<li>${d.label}</li>`)
    .join("");
  if (isLast) {
    const totalStars = state.starsByLevel.reduce((a, b) => a + b, 0);
    showOverlay({
      kicker: "All three scenes solved",
      title: "Twin Lanterns, lit",
      stars,
      detail:
        `You found all ${totalDifferences()} differences and earned ` +
        `${totalStars} of 9 stars.<br>Final score <b>${state.score.toLocaleString("en-US")}</b> ` +
        `· time bonus +${timeBonus}`,
      nextLabel: null,
    });
  } else {
    showOverlay({
      kicker: "Scene complete",
      title: state.level.name,
      stars,
      detail:
        `Every difference found with ${formatClock(state.timeLeft)} to spare ` +
        `(time bonus +${timeBonus}).<br>Score <b>${state.score.toLocaleString("en-US")}</b> ` +
        `· ${state.mistakes} mistake${state.mistakes === 1 ? "" : "s"} · ` +
        `${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}` +
        `<ul class="found-list">${labels}</ul>`,
      nextLabel: `Next scene: ${LEVELS[state.levelIndex + 1].tab} →`,
    });
  }
  updateHud(state);
}

function timeOut() {
  state.phase = "timeout";
  state.streak = 0;
  playTimeout();
  const left = remainingDifferences().length;
  showOverlay({
    kicker: "The lanterns dim",
    title: "Time's up",
    stars: null,
    detail:
      `${left} difference${left === 1 ? "" : "s"} still hiding — ` +
      `the dashed blue rings show where they were.<br>` +
      `Score so far <b>${state.score.toLocaleString("en-US")}</b>.`,
    nextLabel: null,
  });
  updateHud(state);
}

function onPause() {
  if (state.phase === "playing") {
    state.phase = "paused";
    showOverlay({
      kicker: "Paused",
      title: state.level.name,
      stars: null,
      detail: `${remainingDifferences().length} differences still hiding. ` +
        `The clock is stopped.`,
      nextLabel: "Resume →",
    });
  } else if (state.phase === "paused") {
    state.phase = "playing";
    hideOverlay();
  }
  updateHud(state);
}

function onNext() {
  if (state.phase === "paused") return onPause();
  if (state.phase === "complete") startLevel(state.levelIndex + 1, true);
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.phase === "playing") {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0) timeOut();
    else updateHud(state);
  }
  state.effects = state.effects.filter((e) => now - e.born < 900);
  if (state.hint && now - state.hint.born > 2400) state.hint = null;
  drawBoard(ctx, state, now);
  requestAnimationFrame(frame);
}

attachInput(canvas, {
  onPanelClick,
  onHint,
  onRestart: () => startLevel(state.levelIndex, state.levelIndex > 0),
  onPause,
  onNext,
  onLevel: (index) => startLevel(index, false),
});

// A small handle for automated play-testing and screenshots: it can read
// the state and mark finds through the same code path a click uses.
window.__game = {
  state,
  startLevel,
  markFound(id) {
    const diff = state.level.differences.find((d) => d.id === id);
    if (!diff) return false;
    onPanelClick(
      { side: "right", x: diff.x, y: diff.y },
      { x: RIGHT_X + diff.x, y: PANEL_Y + diff.y },
    );
    return state.found.has(id);
  },
  clickPanel(side, x, y) {
    const panelX = side === "left" ? LEFT_X : RIGHT_X;
    onPanelClick({ side, x, y }, { x: panelX + x, y: PANEL_Y + y });
  },
  useHint: onHint,
};

startLevel(0, false);
requestAnimationFrame(frame);
