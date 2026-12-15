// differences.js — the three scenes and every planted difference.
//
// A difference is data, not code: an id the scene painter checks, the spot
// (in one panel's 560x460 coordinate space) where the two pictures disagree,
// a click radius, and a label revealed on the completion card. The left
// panel is always painted with no differences active; the right panel is
// painted with all of them active, so the pair can never drift apart in
// any way that is not listed here.

export const PANEL_W = 560;
export const PANEL_H = 460;

export const LEVELS = [
  {
    id: "harbor",
    name: "Harbor Festival at Dawn",
    tab: "Harbor Dawn",
    note: "Scene 1 · the festival boats are rigging their lanterns",
    timeLimit: 240,
    hints: 3,
    differences: [
      { id: "flag-color",    x: 56,  y: 60,  r: 30, label: "the lighthouse flag changed colour" },
      { id: "lantern-gone",  x: 262, y: 74,  r: 30, label: "a lantern vanished from the string" },
      { id: "bird-gone",     x: 238, y: 54,  r: 28, label: "one gull left the flock" },
      { id: "window-dark",   x: 238, y: 212, r: 28, label: "a lit window went dark" },
      { id: "sail-stripe",   x: 410, y: 258, r: 34, label: "the big sail lost its stripe" },
      { id: "hull-color",    x: 132, y: 324, r: 32, label: "the little boat was repainted" },
      { id: "buoy-color",    x: 514, y: 316, r: 28, label: "the buoy changed its paint" },
      { id: "sign-number",   x: 490, y: 386, r: 32, label: "the pier number was renumbered" },
      { id: "hat-color",     x: 318, y: 396, r: 28, label: "the fisher swapped hats" },
      { id: "crate-gone",    x: 86,  y: 379, r: 30, label: "a crate left the stack" },
    ],
  },
  {
    id: "market",
    name: "Lantern Market at Noon",
    tab: "Lantern Market",
    note: "Scene 2 · twelve small lies among the stalls",
    timeLimit: 270,
    hints: 3,
    differences: [
      { id: "clock-hands",   x: 498, y: 92,  r: 32, label: "the tower clock jumped three hours" },
      { id: "lantern-color", x: 118, y: 96,  r: 30, label: "the great lantern changed colour" },
      { id: "bulb-gone",     x: 316, y: 66,  r: 28, label: "a bulb went out on the wire" },
      { id: "awning-stripe", x: 108, y: 196, r: 34, label: "an awning stripe was repainted" },
      { id: "tea-sign",      x: 268, y: 188, r: 32, label: "the tea stall became a pie stall" },
      { id: "price-sign",    x: 412, y: 244, r: 30, label: "the price quietly went up" },
      { id: "fruit-color",   x: 150, y: 292, r: 32, label: "the oranges turned into apples" },
      { id: "jar-gone",      x: 330, y: 290, r: 28, label: "a honey jar left the shelf" },
      { id: "umbrella-color",x: 452, y: 330, r: 32, label: "her umbrella changed colour" },
      { id: "cat-gone",      x: 66,  y: 372, r: 28, label: "the market cat slipped away" },
      { id: "pinwheel-color",x: 238, y: 356, r: 28, label: "the pinwheel was repainted" },
      { id: "flowers-color", x: 512, y: 214, r: 28, label: "the window flowers changed colour" },
    ],
  },
  {
    id: "observatory",
    name: "Observatory Hill at Night",
    tab: "Observatory Night",
    note: "Scene 3 · fourteen differences under a quiet sky",
    timeLimit: 300,
    hints: 3,
    differences: [
      { id: "moon-phase",    x: 86,  y: 78,  r: 34, label: "the moon grew a little fuller" },
      { id: "comet-gone",    x: 392, y: 66,  r: 32, label: "the comet faded away" },
      { id: "star-gone",     x: 268, y: 104, r: 28, label: "a constellation star went out" },
      { id: "planet-ring",   x: 478, y: 128, r: 30, label: "the ringed planet lost its ring" },
      { id: "telescope-tilt",x: 330, y: 196, r: 34, label: "the telescope swung to a new star" },
      { id: "owl-gone",      x: 176, y: 208, r: 28, label: "the owl left its branch" },
      { id: "smoke-gone",    x: 502, y: 228, r: 28, label: "the chimney smoke stopped" },
      { id: "window-dark-3", x: 456, y: 312, r: 28, label: "the cabin window went dark" },
      { id: "sign-number-3", x: 96,  y: 330, r: 30, label: "the observatory number changed" },
      { id: "lantern-color-3",x: 208, y: 368, r: 28, label: "a path lantern changed colour" },
      { id: "picket-gone",   x: 310, y: 398, r: 28, label: "a fence picket is missing" },
      { id: "scarf-color",   x: 500, y: 384, r: 28, label: "the stargazer swapped scarves" },
      { id: "fireflies",     x: 140, y: 404, r: 30, label: "extra fireflies gathered" },
      { id: "roof-cat",      x: 404, y: 258, r: 28, label: "a cat appeared on the roof" },
    ],
  },
];

/** Total differences across all scenes, for the finale card. */
export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.differences.length, 0);
}
