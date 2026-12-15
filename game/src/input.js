// input.js — mouse and keyboard, translated into game intentions.
//
// main.js supplies callbacks (onPanelClick, onHint, onRestart, onPause,
// onLevel); this module knows about DOM events and canvas scaling, and
// nothing about scoring or timers.

import { BOARD_W, BOARD_H, panelAt } from "./render.js";

/** Convert a mouse event into board coordinates, whatever the CSS size. */
function boardPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * BOARD_W,
    y: ((event.clientY - rect.top) / rect.height) * BOARD_H,
  };
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener("pointerdown", (event) => {
    const point = boardPoint(canvas, event);
    const hit = panelAt(point.x, point.y);
    if (hit) handlers.onPanelClick(hit, point);
  });

  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === "h") handlers.onHint();
    else if (key === "r") handlers.onRestart();
    else if (key === "escape" || key === "p") handlers.onPause();
    else if (key === "1" || key === "2" || key === "3") {
      handlers.onLevel(Number(key) - 1);
    }
  });

  document.getElementById("btn-hint").addEventListener("click", handlers.onHint);
  document.getElementById("btn-restart").addEventListener("click", handlers.onRestart);
  document.getElementById("btn-pause").addEventListener("click", handlers.onPause);
  document.getElementById("btn-next").addEventListener("click", handlers.onNext);
  document.getElementById("btn-replay").addEventListener("click", handlers.onRestart);
  document.querySelectorAll("#level-tabs .tab").forEach((tab) => {
    tab.addEventListener("click", () => handlers.onLevel(Number(tab.dataset.level)));
  });
}
