// hud.js — the page chrome: counters, clock, tabs and the overlay card.
//
// Everything the player reads outside the canvas lives here. main.js owns
// the game state and calls updateHud after every change; this module only
// writes text and toggles classes, never the other way round.

const el = (id) => document.getElementById(id);

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Refresh every counter from the state object main.js maintains. */
export function updateHud(state) {
  const total = state.level.differences.length;
  const found = state.found.size;
  const remaining = total - found;
  el("hud-found").textContent = `${found} / ${total}`;
  el("hud-remaining").textContent =
    remaining === 1 ? "1 remaining" : `${remaining} remaining`;
  el("hud-time").textContent = formatClock(state.timeLeft);
  el("hud-time").classList.toggle("danger", state.timeLeft <= 30 && state.phase === "playing");
  const fill = el("timebar-fill");
  fill.style.width = `${Math.max(0, (state.timeLeft / state.level.timeLimit) * 100)}%`;
  fill.classList.toggle("danger", state.timeLeft <= 30);
  el("hud-score").textContent = state.score.toLocaleString("en-US");
  el("hud-streak").textContent =
    state.streak >= 3 ? `${state.streak} in a row!` : "";
  el("hud-mistakes").textContent = state.mistakes;
  el("hint-count").textContent = `(${state.hintsLeft})`;
  el("btn-hint").disabled = state.hintsLeft <= 0 || state.phase !== "playing";
  el("btn-pause").textContent = state.phase === "paused" ? "Resume" : "Pause";
  el("scene-note").textContent = state.level.note;
  document.querySelectorAll("#level-tabs .tab").forEach((tab, i) => {
    tab.classList.toggle("active", i === state.levelIndex);
  });
}

/**
 * Show the card over the board: scene complete, time up, paused, or the
 * grand finale after the third scene. `nextLabel` null hides the button.
 */
export function showOverlay({ kicker, title, stars, detail, nextLabel }) {
  el("overlay-kicker").textContent = kicker;
  el("overlay-title").textContent = title;
  const starEl = el("overlay-stars");
  if (stars === null) {
    starEl.textContent = "";
    starEl.style.display = "none";
  } else {
    starEl.style.display = "";
    starEl.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  }
  el("overlay-detail").innerHTML = detail;
  const next = el("btn-next");
  next.hidden = !nextLabel;
  if (nextLabel) next.textContent = nextLabel;
  el("overlay").hidden = false;
}

export function hideOverlay() {
  el("overlay").hidden = true;
}

/** A quick board shake for a wrong click. */
export function shakeBoard() {
  const board = el("board");
  board.classList.remove("shake");
  void board.offsetWidth; // restart the animation
  board.classList.add("shake");
}
