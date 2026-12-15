// scenes.js — procedural canvas paintings of the three festival scenes.
//
// Each painter draws one 560x460 panel. It receives `v`, the set of active
// difference ids: the left panel gets an empty set, the right panel gets
// every id for the level. A painter checks v.has("some-id") at exactly the
// spots listed in differences.js and nowhere else, so the two pictures are
// identical except for the planted differences. All scatter (stars, sea
// sparkle, cobbles) uses a seeded generator, identical for both panels.

/** Deterministic scatter so both panels sparkle in exactly the same places. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 560, 460);
}

/** A paper lantern: glowing ribbed oval with caps and a tassel. */
function lantern(ctx, x, y, r, color, glow) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, "rgba(255,205,110,0.5)");
    g.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  }
  ellipse(ctx, x, y, r * 0.82, r, color);
  ctx.strokeStyle = "rgba(90,40,20,0.35)";
  ctx.lineWidth = 1.2;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 1.5 + 1, r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 5, "#6d3a1f");
  rect(ctx, x - r * 0.34, y + r - 1, r * 0.68, 5, "#6d3a1f");
  line(ctx, x, y + r + 4, x, y + r + 13, "#c94f38", 2.4);
}

function cloud(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, 34 * s, 13 * s, fill);
  ellipse(ctx, x - 22 * s, y + 4 * s, 22 * s, 10 * s, fill);
  ellipse(ctx, x + 24 * s, y + 4 * s, 24 * s, 11 * s, fill);
  ellipse(ctx, x + 2 * s, y - 8 * s, 22 * s, 12 * s, fill);
}

/** A simple festival-goer: coat, head, hat, legs. Feet land at y. */
function person(ctx, x, y, h, coat, hat, skin = "#e8b08a") {
  const headR = h * 0.11;
  const headY = y - h + headR;
  line(ctx, x - h * 0.07, y - h * 0.34, x - h * 0.09, y, "#3c3350", h * 0.09);
  line(ctx, x + h * 0.07, y - h * 0.34, x + h * 0.1, y, "#3c3350", h * 0.09);
  poly(ctx, [
    [x - h * 0.17, y - h * 0.3], [x + h * 0.17, y - h * 0.3],
    [x + h * 0.13, y - h * 0.74], [x - h * 0.13, y - h * 0.74],
  ], coat);
  line(ctx, x - h * 0.13, y - h * 0.68, x - h * 0.24, y - h * 0.42, coat, h * 0.08);
  line(ctx, x + h * 0.13, y - h * 0.68, x + h * 0.24, y - h * 0.42, coat, h * 0.08);
  circle(ctx, x, headY, headR, skin);
  ellipse(ctx, x, headY - headR * 0.72, headR * 1.55, headR * 0.42, hat);
  ellipse(ctx, x, headY - headR * 1.05, headR * 0.95, headR * 0.62, hat);
}

function bird(ctx, x, y, s, color) {
  ctx.beginPath();
  ctx.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();
}

function pine(ctx, x, y, h, dark, light) {
  rect(ctx, x - 4, y - h * 0.16, 8, h * 0.16, "#4a3220");
  for (let i = 0; i < 4; i++) {
    const w = h * (0.42 - i * 0.085);
    const top = y - h * (0.32 + i * 0.19);
    poly(ctx, [[x - w / 2, top + h * 0.3], [x + w / 2, top + h * 0.3], [x, top]], i % 2 ? light : dark);
  }
}

function windowPane(ctx, x, y, w, h, lit) {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, "rgba(60,40,30,0.55)");
  rect(ctx, x, y, w, h, lit ? "#ffd97a" : "#4a5878");
  line(ctx, x + w / 2, y, x + w / 2, y + h, "rgba(60,40,30,0.55)", 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, "rgba(60,40,30,0.55)", 2);
}

/* ------------------------------------------------------------------ */
/* Scene 1 — Harbor Festival at Dawn (10 differences)                  */
/* ------------------------------------------------------------------ */

export function paintHarbor(ctx, v) {
  skyGradient(ctx, [[0, "#8e7cc3"], [0.38, "#e8a0a8"], [0.58, "#ffc98a"], [1, "#ffe3ae"]]);

  // Rising sun with a soft halo, low over the water on the right.
  const sunGlow = ctx.createRadialGradient(472, 128, 8, 472, 128, 120);
  sunGlow.addColorStop(0, "rgba(255,220,150,0.85)");
  sunGlow.addColorStop(1, "rgba(255,220,150,0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(340, 0, 220, 260);
  circle(ctx, 472, 128, 36, "#ffdf9e");
  circle(ctx, 472, 128, 30, "#fff0c0");

  cloud(ctx, 120, 118, 1.0, "rgba(255,230,220,0.85)");
  cloud(ctx, 330, 92, 0.8, "rgba(255,225,215,0.8)");
  cloud(ctx, 516, 210, 0.7, "rgba(255,215,200,0.75)");
  cloud(ctx, 210, 150, 0.62, "rgba(250,215,220,0.7)");

  // Gull flock; one gull is a difference.
  bird(ctx, 150, 58, 1.0, "#4a3f63");
  bird(ctx, 196, 70, 1.15, "#4a3f63");
  if (!v.has("bird-gone")) bird(ctx, 238, 54, 0.9, "#57497a");
  bird(ctx, 282, 84, 0.8, "#57497a");
  bird(ctx, 112, 84, 0.75, "#6a5a8f");

  // Distant headland.
  poly(ctx, [[368, 262], [440, 208], [520, 226], [560, 244], [560, 262]], "#7a6aa8");
  poly(ctx, [[420, 262], [486, 222], [560, 240], [560, 262]], "#66548f");

  // Lantern string strung across the harbour mouth.
  ctx.beginPath();
  ctx.moveTo(88, 42);
  ctx.quadraticCurveTo(272, 108, 456, 36);
  ctx.strokeStyle = "rgba(70,45,60,0.8)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const stringLanterns = [
    [122, 57, "#e2483a"], [168, 67, "#ffb84d"], [214, 73, "#3aa79b"],
    [262, 74, "#e2483a"], [310, 71, "#f2e3c9"], [358, 63, "#e87fa8"], [404, 51, "#ffb84d"],
  ];
  for (const [x, y, color] of stringLanterns) {
    if (x === 262 && v.has("lantern-gone")) continue;
    lantern(ctx, x, y, 13, color, true);
  }

  // Lighthouse on its rock, flag flying from the lamp room.
  poly(ctx, [[14, 262], [96, 262], [84, 238], [26, 238]], "#5d5478");
  poly(ctx, [[38, 240], [74, 240], [68, 118], [44, 118]], "#f2e3c9");
  poly(ctx, [[41, 206], [71, 206], [69, 172], [43, 172]], "#d64541");
  poly(ctx, [[43, 140], [69, 140], [68, 118], [44, 118]], "#d64541");
  rect(ctx, 40, 100, 32, 20, "#3c3350");
  rect(ctx, 46, 103, 20, 14, "#ffe9a8");
  poly(ctx, [[36, 100], [76, 100], [56, 80]], "#3c3350");
  line(ctx, 56, 80, 56, 46, "#3c3350", 3);
  poly(ctx, [[56, 46], [56, 66], [86, 56]],
    v.has("flag-color") ? "#1f9e8f" : "#e2483a");
  windowPane(ctx, 50, 150, 12, 16, true);
  windowPane(ctx, 50, 216, 12, 16, false);

  // Harbour houses with lit windows, chimneys and flower boxes.
  const houses = [
    { x: 104, w: 86, top: 176, wall: "#e8b48a", roof: "#a84a3f" },
    { x: 196, w: 86, top: 162, wall: "#f2d5a8", roof: "#7a4a6e" },
    { x: 288, w: 80, top: 182, wall: "#d99a8a", roof: "#4a6e8f" },
  ];
  for (const house of houses) {
    rect(ctx, house.x, house.top, house.w, 262 - house.top, house.wall);
    poly(ctx, [
      [house.x - 6, house.top], [house.x + house.w + 6, house.top],
      [house.x + house.w / 2, house.top - 34],
    ], house.roof);
    rect(ctx, house.x + house.w - 24, house.top - 30, 12, 22, "#8a6a5a");
    ellipse(ctx, house.x + house.w - 16, house.top - 40, 7, 5, "rgba(255,245,235,0.8)");
    ellipse(ctx, house.x + house.w - 8, house.top - 52, 9, 6, "rgba(255,245,235,0.65)");
  }
  windowPane(ctx, 118, 196, 16, 20, true);
  windowPane(ctx, 150, 196, 16, 20, false);
  windowPane(ctx, 118, 230, 16, 20, false);
  windowPane(ctx, 230, 202, 16, 20, !v.has("window-dark"));
  windowPane(ctx, 210, 168 + 34, 16, 20, true);
  windowPane(ctx, 252, 230, 16, 20, true);
  windowPane(ctx, 304, 202, 16, 20, true);
  windowPane(ctx, 334, 202, 16, 20, false);
  windowPane(ctx, 318, 232, 16, 20, true);
  rect(ctx, 132, 238, 20, 24, "#6d3a1f"); // doors
  rect(ctx, 222, 236, 20, 26, "#4a5e7a");
  rect(ctx, 300, 238, 20, 24, "#6d3a1f");
  for (const fx of [112, 146, 204, 246, 298, 330]) {
    rect(ctx, fx, 218, 24, 6, "#7a4a2e");
    for (let i = 0; i < 4; i++) circle(ctx, fx + 4 + i * 6, 216, 3, i % 2 ? "#e87fa8" : "#e2483a");
  }

  // The sea, with dawn sparkle and a sun path.
  const sea = ctx.createLinearGradient(0, 262, 0, 364);
  sea.addColorStop(0, "#3f7d9b");
  sea.addColorStop(1, "#2a5a7a");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 262, 560, 102);
  const rand = seeded(1234);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 560;
    const y = 268 + rand() * 90;
    const w = 6 + rand() * 16;
    const warm = x > 400 && x < 545;
    line(ctx, x, y, x + w, y, warm ? "rgba(255,205,130,0.75)" : "rgba(210,235,245,0.5)", 2);
  }
  ellipse(ctx, 472, 300, 42, 7, "rgba(255,205,130,0.35)");
  ellipse(ctx, 472, 326, 30, 6, "rgba(255,205,130,0.3)");

  // Big festival boat: striped sail, lanterns on the rigging.
  line(ctx, 392, 188, 392, 322, "#5a3a22", 5);
  poly(ctx, [[396, 196], [396, 310], [458, 310]], "#fdf6e3");
  if (!v.has("sail-stripe")) {
    poly(ctx, [[396, 246], [396, 272], [431, 272], [417, 246]], "#d64541");
  }
  poly(ctx, [[388, 204], [388, 310], [338, 310]], "#f6e7c8");
  poly(ctx, [[388, 252], [388, 274], [366, 274], [374, 252]], "#3aa79b");
  poly(ctx, [[392, 188], [392, 204], [418, 196]], "#ffb84d");
  line(ctx, 392, 196, 458, 312, "rgba(70,45,40,0.7)", 1.6);
  line(ctx, 392, 196, 336, 312, "rgba(70,45,40,0.7)", 1.6);
  lantern(ctx, 424, 248, 10, "#e2483a", true);
  lantern(ctx, 362, 252, 10, "#ffb84d", true);
  poly(ctx, [[322, 314], [472, 314], [452, 342], [342, 342]], "#7a4a2e");
  rect(ctx, 322, 308, 150, 9, "#96603a");
  for (let i = 0; i < 6; i++) circle(ctx, 348 + i * 20, 328, 4.5, "#ffd97a");
  ellipse(ctx, 397, 350, 76, 6, "rgba(20,40,60,0.35)");

  // Little boat, repainted in one picture.
  line(ctx, 132, 258, 132, 322, "#5a3a22", 4);
  poly(ctx, [[136, 264], [136, 314], [172, 314]], "#fdf6e3");
  poly(ctx, [[128, 272], [128, 314], [98, 314]], "#f6e7c8");
  poly(ctx, [[84, 318], [184, 318], [168, 342], [100, 342]],
    v.has("hull-color") ? "#2e9e6b" : "#2e6fb0");
  rect(ctx, 84, 312, 100, 8, "#96603a");
  lantern(ctx, 132, 250, 9, "#e87fa8", true);
  ellipse(ctx, 134, 350, 52, 5, "rgba(20,40,60,0.35)");

  // Buoy bobbing at the harbour edge.
  poly(ctx, [[502, 330], [526, 330], [518, 304], [510, 304]],
    v.has("buoy-color") ? "#f2c230" : "#e2483a");
  rect(ctx, 505, 316, 18, 6, "#fdf6e3");
  circle(ctx, 514, 300, 5, "#ffd97a");
  ellipse(ctx, 514, 336, 20, 4, "rgba(20,40,60,0.4)");

  // The dock: planks, posts, bunting between two poles.
  rect(ctx, 0, 362, 560, 98, "#8a5f3d");
  for (let y = 378; y < 460; y += 16) line(ctx, 0, y, 560, y, "rgba(70,42,22,0.55)", 2);
  for (let x = 28; x < 560; x += 56) line(ctx, x, 362, x - 10, 460, "rgba(70,42,22,0.35)", 2);
  rect(ctx, 0, 362, 560, 7, "#a87448");
  for (const px of [36, 176, 432, 536]) {
    rect(ctx, px, 330, 9, 44, "#6d4526");
    ellipse(ctx, px + 4, 330, 7, 4, "#96603a");
  }
  bird(ctx, 180, 322, 1.1, "#f2f2f2");
  circle(ctx, 186, 320, 2.4, "#3c3350");
  ctx.beginPath();
  ctx.moveTo(180, 338);
  ctx.quadraticCurveTo(306, 378, 436, 338);
  ctx.strokeStyle = "rgba(60,40,30,0.8)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const pennants = ["#e2483a", "#ffb84d", "#3aa79b", "#e87fa8", "#f2e3c9", "#7a6ac9", "#e2483a", "#ffb84d"];
  pennants.forEach((color, i) => {
    const t = (i + 0.5) / pennants.length;
    const x = 180 + (436 - 180) * t;
    const y = 338 + 40 * 2 * t * (1 - t) + 2;
    poly(ctx, [[x - 9, y], [x + 9, y], [x, y + 18]], color);
  });

  // Crate stack, barrels and a rope coil on the left of the dock.
  const crate = (x, y) => {
    rect(ctx, x, y, 48, 30, "#b07f4a");
    ctx.strokeStyle = "rgba(90,55,25,0.8)";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x + 2, y + 2, 44, 26);
    line(ctx, x + 2, y + 2, x + 46, y + 28, "rgba(90,55,25,0.55)", 2);
    line(ctx, x + 46, y + 2, x + 2, y + 28, "rgba(90,55,25,0.55)", 2);
  };
  crate(62, 424);
  crate(62, 394);
  if (!v.has("crate-gone")) crate(62, 364);
  for (const bx of [128, 158]) {
    ellipse(ctx, bx, 428, 15, 24, "#96603a");
    ellipse(ctx, bx, 406, 13, 5, "#b07f4a");
    line(ctx, bx - 14, 418, bx + 14, 418, "rgba(70,42,22,0.7)", 3);
    line(ctx, bx - 14, 438, bx + 14, 438, "rgba(70,42,22,0.7)", 3);
  }
  ctx.strokeStyle = "#d9b77c";
  ctx.lineWidth = 4;
  for (const r of [16, 11, 6]) {
    ctx.beginPath();
    ctx.ellipse(216, 446, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Festival-goers on the dock; the fisher's hat is a difference.
  person(ctx, 258, 448, 66, "#3aa79b", "#e2483a");
  person(ctx, 318, 452, 72, "#4a5e9e", v.has("hat-color") ? "#8e5ac9" : "#f2c230");
  line(ctx, 334, 414, 392, 372, "#5a3a22", 3); // fishing rod
  line(ctx, 392, 372, 392, 404, "rgba(255,255,255,0.75)", 1.4);
  circle(ctx, 392, 406, 3, "#e2483a");
  person(ctx, 372, 446, 58, "#e87fa8", "#fdf6e3");
  lantern(ctx, 388, 414, 10, "#ffb84d", true);
  person(ctx, 150, 452, 62, "#a84a3f", "#3aa79b");

  // Pier sign with its number.
  rect(ctx, 486, 398, 8, 54, "#6d4526");
  roundRect(ctx, 446, 366, 88, 38, 6, "#fdf6e3");
  ctx.strokeStyle = "#7a4a2e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(446, 366, 88, 38, 6);
  ctx.stroke();
  ctx.fillStyle = "#4a3220";
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(v.has("sign-number") ? "PIER 27" : "PIER 12", 490, 392);
}

/* ------------------------------------------------------------------ */
/* Scene 2 — Lantern Market at Noon (12 differences)                   */
/* ------------------------------------------------------------------ */

function stall(ctx, x, w, awningA, awningB, counter) {
  // Shaded back wall so the goods sit inside the stall, not on the sky.
  const back = ctx.createLinearGradient(0, 210, 0, 300);
  back.addColorStop(0, "#e8d3ae");
  back.addColorStop(1, "#c9a876");
  ctx.fillStyle = back;
  ctx.fillRect(x + 4, 210, w - 8, 88);
  rect(ctx, x + 6, 216, 8, 128, "#7a4a2e");
  rect(ctx, x + w - 14, 216, 8, 128, "#7a4a2e");
  rect(ctx, x, 300, w, 46, counter);
  rect(ctx, x - 4, 292, w + 8, 12, "#96603a");
  // Striped awning with a scalloped valance.
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + ((w + 16) / stripes) * i;
    poly(ctx, [
      [sx, 216], [sx + (w + 16) / stripes, 216],
      [sx + (w + 16) / stripes - 8, 172], [sx + 8, 172],
    ], i % 2 ? awningB : awningA);
    ellipse(ctx, sx + (w + 16) / stripes / 2, 218, (w + 16) / stripes / 2, 8, i % 2 ? awningB : awningA);
  }
  rect(ctx, x + 2, 160, w - 4, 10, "#7a4a2e");
}

function fruitPile(ctx, x, y, color, leaf) {
  const rows = [5, 4, 3];
  rows.forEach((count, row) => {
    for (let i = 0; i < count; i++) {
      circle(ctx, x + (i - (count - 1) / 2) * 17, y - row * 13, 9, color);
      circle(ctx, x + (i - (count - 1) / 2) * 17 - 3, y - row * 13 - 3, 3, "rgba(255,255,255,0.45)");
    }
  });
  ellipse(ctx, x + 6, y - 34, 7, 3.5, leaf);
}

export function paintMarket(ctx, v) {
  skyGradient(ctx, [[0, "#7ec3e8"], [0.45, "#bfe6f2"], [0.72, "#fdf0d0"], [1, "#fde8c0"]]);
  circle(ctx, 66, 54, 30, "#fff3b0");
  circle(ctx, 66, 54, 24, "#fff9d6");
  cloud(ctx, 210, 56, 0.95, "rgba(255,255,255,0.95)");
  cloud(ctx, 420, 44, 0.75, "rgba(255,255,255,0.9)");
  bird(ctx, 300, 96, 0.9, "#4a5e7a");
  bird(ctx, 342, 82, 0.75, "#4a5e7a");

  // Rooftops behind the stalls.
  poly(ctx, [[0, 176], [70, 128], [150, 176]], "#c96a5a");
  rect(ctx, 8, 176, 134, 60, "#f2d5a8");
  poly(ctx, [[150, 168], [250, 116], [350, 168]], "#a84a6e");
  rect(ctx, 162, 168, 176, 68, "#f6e0bc");
  poly(ctx, [[340, 176], [420, 132], [470, 176]], "#7a6ac9");
  rect(ctx, 348, 176, 114, 60, "#e8d0e8");
  for (const wx of [36, 76, 196, 240, 284, 376, 412]) windowPane(ctx, wx, 192, 15, 19, false);

  // Clock tower on the right, flower box under its window.
  rect(ctx, 466, 118, 68, 228, "#e8c9a0");
  poly(ctx, [[458, 118], [542, 118], [500, 58]], "#4a6e8f");
  line(ctx, 500, 58, 500, 34, "#4a6e8f", 4);
  poly(ctx, [[500, 34], [500, 50], [526, 42]], "#e2483a");
  circle(ctx, 498, 92, 27, "#fdf6e3");
  ctx.beginPath();
  ctx.arc(498, 92, 27, 0, Math.PI * 2);
  ctx.strokeStyle = "#7a4a2e";
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 498 + Math.sin(a) * 21, 92 - Math.cos(a) * 21, 1.8, "#7a4a2e");
  }
  if (v.has("clock-hands")) {
    line(ctx, 498, 92, 514, 92, "#3c3350", 4.5); // hour hand at 3
    line(ctx, 498, 92, 498, 72, "#3c3350", 3.4);
  } else {
    line(ctx, 498, 92, 498, 78, "#3c3350", 4.5); // noon
    line(ctx, 498, 92, 498, 70, "#3c3350", 3.4);
  }
  circle(ctx, 498, 92, 3.4, "#d64541");
  windowPane(ctx, 489, 150, 18, 26, false);
  windowPane(ctx, 489, 196, 18, 26, true);
  rect(ctx, 480, 226, 36, 8, "#7a4a2e");
  for (let i = 0; i < 6; i++) {
    circle(ctx, 485 + i * 6.4, 222, 4.4, v.has("flowers-color") ? "#fdf6e3" : "#e87fa8");
    circle(ctx, 488 + i * 6.4, 228, 3.4, "#4a9e5c");
  }
  roundRect(ctx, 484, 268, 32, 78, 14, "#6d4526"); // tower door

  // Bulb wire across the square; one bulb is a difference.
  ctx.beginPath();
  ctx.moveTo(20, 44);
  ctx.quadraticCurveTo(280, 104, 466, 52);
  ctx.strokeStyle = "rgba(70,50,40,0.85)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const bulbs = [52, 96, 140, 184, 228, 272, 316, 360, 404, 440];
  bulbs.forEach((x, i) => {
    const t = (x - 20) / 446;
    const y = 44 + (52 - 44) * t + 2 * 30 * t * (1 - t) * 1.55;
    if (x === 316 && v.has("bulb-gone")) return;
    line(ctx, x, y, x, y + 7, "#5a4632", 2);
    circle(ctx, x, y + 13, 6, ["#ffd97a", "#ffb84d", "#e87fa8", "#7ec3e8"][i % 4]);
  });

  // The great lantern hanging over the first stall.
  line(ctx, 118, 52, 118, 66, "#5a4632", 2.6);
  lantern(ctx, 118, 96, 29, v.has("lantern-color") ? "#3aa79b" : "#e2483a", false);
  ctx.fillStyle = "#fdf6e3";
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("福", 118, 106);

  // Three stalls. Stall one's awning stripe is repainted in one picture.
  stall(ctx, 30, 168, v.has("awning-stripe") ? "#3aa79b" : "#d64541", "#fdf6e3", "#a87448");
  stall(ctx, 212, 164, "#e8a13a", "#fdf6e3", "#96603a");
  stall(ctx, 388, 76, "#7a6ac9", "#fdf6e3", "#a87448");

  // Stall goods: fruit, bread, jars, bolts of cloth, hanging lanterns.
  fruitPile(ctx, 84, 286, "#e2483a", "#4a9e5c");
  fruitPile(ctx, 150, 286, v.has("fruit-color") ? "#8fce4a" : "#f28c28", "#4a9e5c");
  for (let i = 0; i < 4; i++) ellipse(ctx, 240 + i * 26, 286, 13, 8, "#d9a05a");
  for (let i = 0; i < 4; i++) line(ctx, 234 + i * 26, 282, 246 + i * 26, 282, "#a87448", 2.4);
  const jarColors = ["#e8a13a", "#c94f38", "#8fce4a", "#e8a13a"];
  jarColors.forEach((color, i) => {
    if (i === 2 && v.has("jar-gone")) return;
    const x = 306 + i * 17;
    roundRect(ctx, x, 272, 14, 22, 4, color);
    rect(ctx, x + 1, 267, 12, 6, "#7a4a2e");
    rect(ctx, x + 3, 279, 8, 8, "rgba(253,246,227,0.85)");
  });
  for (let i = 0; i < 3; i++) {
    rect(ctx, 398 + i * 20, 252, 15, 42, ["#3aa79b", "#e87fa8", "#f2c230"][i]);
    line(ctx, 398 + i * 20, 264, 413 + i * 20, 264, "rgba(255,255,255,0.6)", 3);
    line(ctx, 398 + i * 20, 280, 413 + i * 20, 280, "rgba(255,255,255,0.6)", 3);
  }
  lantern(ctx, 52, 248, 12, "#ffb84d", false);
  lantern(ctx, 356, 246, 12, "#e87fa8", false);
  lantern(ctx, 452, 240, 11, "#3aa79b", false);

  // Signs: the tea stall's board and the cloth stall's price tag.
  roundRect(ctx, 232, 168, 76, 40, 6, "#fdf6e3");
  ctx.strokeStyle = "#7a4a2e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(232, 168, 76, 40, 6);
  ctx.stroke();
  ctx.fillStyle = "#4a3220";
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText(v.has("tea-sign") ? "PIE" : "TEA", 270, 197);
  line(ctx, 412, 216, 412, 228, "#5a4632", 2);
  roundRect(ctx, 388, 228, 48, 32, 5, "#fff3b0");
  ctx.strokeStyle = "#c94f38";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(388, 228, 48, 32, 5);
  ctx.stroke();
  ctx.fillStyle = "#c94f38";
  ctx.font = "bold 22px Georgia, serif";
  ctx.fillText(v.has("price-sign") ? "$8" : "$5", 412, 252);

  // Cobblestone square.
  rect(ctx, 0, 346, 560, 114, "#cbb59a");
  const rand = seeded(777);
  for (let i = 0; i < 130; i++) {
    const x = rand() * 560;
    const y = 352 + rand() * 102;
    ellipse(ctx, x, y, 13 + rand() * 12, 5 + rand() * 3, i % 2 ? "#bfa888" : "#d8c4a8");
  }
  ellipse(ctx, 280, 438, 190, 14, "rgba(120,90,60,0.18)");

  // Shoppers, a vendor, baskets and sacks.
  person(ctx, 96, 404, 78, "#7a4a6e", "#f2c230");
  person(ctx, 196, 416, 70, "#3aa79b", "#fdf6e3");
  person(ctx, 292, 408, 76, "#a84a3f", "#4a6e8f");
  person(ctx, 368, 420, 64, "#e8a13a", "#d64541");
  ellipse(ctx, 214, 392, 13, 10, "#b07f4a");
  circle(ctx, 208, 384, 6, "#f28c28");
  circle(ctx, 218, 382, 6, "#e2483a");
  for (const sx of [420, 444]) {
    ellipse(ctx, sx, 356, 14, 17, "#d9c39a");
    rect(ctx, sx - 8, 338, 16, 7, "#b09a72");
  }

  // Woman with a parasol, repainted in one picture.
  person(ctx, 452, 428, 80, "#4a5e9e", "#3c3350");
  line(ctx, 466, 392, 452, 316, "#5a4632", 3.4);
  ctx.beginPath();
  ctx.arc(452, 330, 42, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = v.has("umbrella-color") ? "#3aa79b" : "#e87fa8";
  ctx.fill();
  for (const dx of [-42, -21, 0, 21, 42]) {
    line(ctx, 452, 330, 452 + dx, 330 - Math.sqrt(Math.max(0, 42 * 42 - dx * dx)), "rgba(255,255,255,0.55)", 2.4);
  }
  circle(ctx, 452, 286, 4, "#7a4a2e");

  // Market cat asleep on a crate (or not there at all).
  rect(ctx, 34, 384, 64, 40, "#b07f4a");
  ctx.strokeStyle = "rgba(90,55,25,0.8)";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(36, 386, 60, 36);
  line(ctx, 36, 386, 96, 422, "rgba(90,55,25,0.5)", 2);
  if (!v.has("cat-gone")) {
    ellipse(ctx, 66, 376, 24, 11, "#5a4a6e");
    circle(ctx, 46, 368, 10, "#5a4a6e");
    poly(ctx, [[39, 362], [42, 350], [47, 360]], "#5a4a6e");
    poly(ctx, [[48, 360], [54, 350], [55, 362]], "#5a4a6e");
    ctx.beginPath();
    ctx.arc(90, 372, 12, -0.4, 1.9);
    ctx.strokeStyle = "#5a4a6e";
    ctx.lineWidth = 5;
    ctx.stroke();
    line(ctx, 41, 369, 46, 369, "#f2e3c9", 2);
  }

  // Pinwheel on a stick by the tea stall.
  line(ctx, 238, 424, 238, 368, "#7a4a2e", 3.4);
  const wheelColors = v.has("pinwheel-color")
    ? ["#3aa79b", "#fdf6e3", "#3aa79b", "#fdf6e3", "#3aa79b", "#fdf6e3"]
    : ["#e2483a", "#f2c230", "#e2483a", "#f2c230", "#e2483a", "#f2c230"];
  wheelColors.forEach((color, i) => {
    const a = (i / 6) * Math.PI * 2;
    poly(ctx, [
      [238, 356],
      [238 + Math.cos(a) * 21, 356 + Math.sin(a) * 21],
      [238 + Math.cos(a + 0.7) * 13, 356 + Math.sin(a + 0.7) * 13],
    ], color);
  });
  circle(ctx, 238, 356, 4.4, "#7a4a2e");

  // Bunting from the tower to the first stall.
  ctx.beginPath();
  ctx.moveTo(466, 150);
  ctx.quadraticCurveTo(330, 206, 198, 150);
  ctx.strokeStyle = "rgba(70,50,40,0.75)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const pennants = ["#e2483a", "#ffb84d", "#3aa79b", "#e87fa8", "#7a6ac9", "#f2c230", "#e2483a"];
  pennants.forEach((color, i) => {
    const t = (i + 0.5) / pennants.length;
    const x = 466 + (198 - 466) * t;
    const y = 150 + 56 * 2 * t * (1 - t) * 0.92;
    poly(ctx, [[x - 9, y], [x + 9, y], [x, y + 17]], color);
  });
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Observatory Hill at Night (14 differences)               */
/* ------------------------------------------------------------------ */

export function paintObservatory(ctx, v) {
  skyGradient(ctx, [[0, "#131a3d"], [0.5, "#232a5e"], [0.78, "#3d3a72"], [1, "#57497a"]]);

  // Milky way band and the seeded star field.
  ctx.save();
  ctx.translate(300, 90);
  ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -46, 0, 46);
  band.addColorStop(0, "rgba(200,205,255,0)");
  band.addColorStop(0.5, "rgba(200,205,255,0.20)");
  band.addColorStop(1, "rgba(200,205,255,0)");
  ctx.fillStyle = band;
  ctx.fillRect(-360, -46, 720, 92);
  ctx.restore();
  const rand = seeded(4242);
  for (let i = 0; i < 170; i++) {
    const x = rand() * 560;
    const y = rand() * 300;
    const r = 0.7 + rand() * 1.5;
    circle(ctx, x, y, r, `rgba(255,250,230,${0.45 + rand() * 0.55})`);
  }
  for (const [x, y] of [[180, 44], [330, 150], [520, 60], [60, 170], [430, 190]]) {
    line(ctx, x - 6, y, x + 6, y, "rgba(255,250,220,0.85)", 1.6);
    line(ctx, x, y - 6, x, y + 6, "rgba(255,250,220,0.85)", 1.6);
    circle(ctx, x, y, 2.2, "#fffbe8");
  }

  // Crescent moon; in one picture it has grown fuller.
  const moonGlow = ctx.createRadialGradient(86, 78, 6, 86, 78, 84);
  moonGlow.addColorStop(0, "rgba(240,240,210,0.5)");
  moonGlow.addColorStop(1, "rgba(240,240,210,0)");
  ctx.fillStyle = moonGlow;
  ctx.fillRect(0, 0, 190, 180);
  circle(ctx, 86, 78, 30, "#f6efce");
  circle(ctx, v.has("moon-phase") ? 104 : 99, 68, 26, "#1a2150");
  circle(ctx, 74, 88, 4.5, "rgba(200,190,150,0.7)");
  circle(ctx, 66, 70, 3.2, "rgba(200,190,150,0.7)");

  // Comet with a two-tone tail (absent in one picture).
  if (!v.has("comet-gone")) {
    const tail = ctx.createLinearGradient(392, 66, 300, 22);
    tail.addColorStop(0, "rgba(190,240,255,0.9)");
    tail.addColorStop(1, "rgba(190,240,255,0)");
    ctx.fillStyle = tail;
    poly(ctx, [[392, 60], [392, 74], [296, 14]], "rgba(190,240,255,0.55)");
    poly(ctx, [[392, 63], [392, 71], [318, 34]], "rgba(255,255,255,0.75)");
    circle(ctx, 394, 67, 7, "#eafcff");
    circle(ctx, 394, 67, 4, "#ffffff");
  }

  // A small constellation; its brightest star is a difference.
  const constellation = [[222, 128], [246, 112], [268, 104], [294, 118], [316, 98]];
  ctx.beginPath();
  ctx.moveTo(constellation[0][0], constellation[0][1]);
  for (const [x, y] of constellation.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = "rgba(200,210,255,0.4)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  constellation.forEach(([x, y], i) => {
    if (i === 2 && v.has("star-gone")) return;
    circle(ctx, x, y, i === 2 ? 4.6 : 3, "#fffbe8");
    if (i === 2) {
      line(ctx, x - 9, y, x + 9, y, "rgba(255,251,220,0.8)", 1.8);
      line(ctx, x, y - 9, x, y + 9, "rgba(255,251,220,0.8)", 1.8);
    }
  });

  // Ringed planet hanging over the cabin.
  circle(ctx, 478, 128, 17, "#e8b48a");
  ellipse(ctx, 478, 122, 15, 4, "rgba(190,120,80,0.55)");
  ellipse(ctx, 478, 134, 15, 4, "rgba(190,120,80,0.45)");
  if (!v.has("planet-ring")) {
    ctx.beginPath();
    ctx.ellipse(478, 128, 34, 9, -0.28, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(246,225,180,0.95)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(478, 128, 34, 9, -0.28, Math.PI * 1.05, Math.PI * 1.95);
    ctx.strokeStyle = "rgba(246,225,180,0.35)";
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  // Far mountains and the observatory hill.
  poly(ctx, [[0, 300], [90, 232], [180, 292], [270, 238], [380, 296], [470, 246], [560, 292], [560, 340], [0, 340]], "#2c2c58");
  poly(ctx, [[66, 252], [90, 232], [114, 252], [98, 246], [88, 254], [78, 246]], "#cfd6f2");
  poly(ctx, [[446, 264], [470, 246], [494, 264], [480, 258], [468, 266], [458, 258]], "#cfd6f2");
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.quadraticCurveTo(280, 292, 560, 344);
  ctx.lineTo(560, 460);
  ctx.lineTo(0, 460);
  ctx.closePath();
  const hill = ctx.createLinearGradient(0, 300, 0, 460);
  hill.addColorStop(0, "#2e4a4a");
  hill.addColorStop(1, "#1d3338");
  ctx.fillStyle = hill;
  ctx.fill();

  // Pines framing the hill; the owl's tree stands left of the dome.
  pine(ctx, 36, 372, 150, "#1c3a34", "#265048");
  pine(ctx, 150, 348, 168, "#1c3a34", "#2a5a4e");
  pine(ctx, 96, 386, 116, "#17302c", "#21463e");
  pine(ctx, 534, 380, 142, "#1c3a34", "#265048");
  pine(ctx, 492, 352, 104, "#17302c", "#21463e");
  line(ctx, 150, 240, 196, 228, "#3a2a1c", 6); // owl branch
  if (!v.has("owl-gone")) {
    ellipse(ctx, 176, 212, 11, 15, "#8a6a4a");
    circle(ctx, 176, 198, 10, "#9a7a56");
    poly(ctx, [[167, 192], [169, 182], [174, 190]], "#8a6a4a");
    poly(ctx, [[183, 192], [181, 182], [176, 190]], "#8a6a4a");
    circle(ctx, 172, 198, 3.6, "#fff3b0");
    circle(ctx, 180, 198, 3.6, "#fff3b0");
    circle(ctx, 172, 198, 1.8, "#1c1c2e");
    circle(ctx, 180, 198, 1.8, "#1c1c2e");
    poly(ctx, [[173, 203], [179, 203], [176, 207]], "#e8a13a");
    ellipse(ctx, 176, 216, 6.5, 9, "#cbb59a");
  }

  // The observatory: stone drum, copper dome, telescope in the slit.
  rect(ctx, 262, 252, 136, 96, "#8a8296");
  for (let y = 268; y < 348; y += 16) line(ctx, 262, y, 398, y, "rgba(60,54,80,0.45)", 2);
  for (let x = 282; x < 398; x += 24) line(ctx, x, 252, x, 348, "rgba(60,54,80,0.3)", 2);
  ctx.beginPath();
  ctx.arc(330, 254, 74, Math.PI, 0);
  ctx.closePath();
  const dome = ctx.createLinearGradient(256, 180, 404, 254);
  dome.addColorStop(0, "#7a9e9b");
  dome.addColorStop(0.55, "#5a8a8f");
  dome.addColorStop(1, "#416e78");
  ctx.fillStyle = dome;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(330, 254, 74, Math.PI, 0);
  ctx.strokeStyle = "rgba(30,50,60,0.6)";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (const a of [0.35, 0.7, 1.05, 2.1, 2.45, 2.8]) {
    line(ctx, 330, 254, 330 + Math.cos(Math.PI + a) * -74, 254 - Math.sin(a) * 74, "rgba(30,50,60,0.35)", 2);
  }
  rect(ctx, 254, 248, 152, 10, "#4a4258");
  // Dome slit and the telescope, swung to a different star in one picture.
  poly(ctx, [[318, 254], [342, 254], [338, 186], [322, 186]], "#141a38");
  ctx.save();
  ctx.translate(330, 232);
  ctx.rotate(v.has("telescope-tilt") ? -0.98 : -0.62);
  roundRect(ctx, -9, -86, 18, 92, 7, "#c9a86a");
  rect(ctx, -12, -92, 24, 12, "#8a6a3a");
  rect(ctx, -9, -40, 18, 7, "#8a6a3a");
  circle(ctx, 0, -86, 5.5, "#bfe6f2");
  ctx.restore();
  windowPane(ctx, 282, 282, 17, 22, true);
  windowPane(ctx, 362, 282, 17, 22, false);
  roundRect(ctx, 318, 300, 26, 48, 11, "#4a3220");
  circle(ctx, 338, 326, 2.6, "#ffd97a");
  lantern(ctx, 308, 296, 9, "#ffb84d", true);

  // Annex roof between dome and cabin; a cat may be sitting on it.
  rect(ctx, 392, 282, 44, 62, "#7a7288");
  poly(ctx, [[386, 284], [442, 284], [414, 258]], "#4a4258");
  if (v.has("roof-cat")) {
    ellipse(ctx, 408, 262, 13, 8, "#14142a");
    circle(ctx, 396, 254, 7, "#14142a");
    poly(ctx, [[391, 250], [392, 242], [396, 248]], "#14142a");
    poly(ctx, [[398, 248], [402, 242], [402, 250]], "#14142a");
    ctx.beginPath();
    ctx.arc(422, 258, 9, -0.5, 1.8);
    ctx.strokeStyle = "#14142a";
    ctx.lineWidth = 4;
    ctx.stroke();
    circle(ctx, 394, 254, 1.4, "#ffd97a");
    circle(ctx, 398, 254, 1.4, "#ffd97a");
  }

  // Keeper's cabin with chimney smoke and one darkenable window.
  rect(ctx, 436, 288, 74, 60, "#9a6a4a");
  for (let y = 300; y < 348; y += 12) line(ctx, 436, y, 510, y, "rgba(80,50,28,0.5)", 2);
  poly(ctx, [[428, 290], [518, 290], [473, 254]], "#5a3a4a");
  rect(ctx, 488, 252, 13, 26, "#7a7288");
  if (!v.has("smoke-gone")) {
    ellipse(ctx, 496, 240, 8, 6, "rgba(220,222,240,0.75)");
    ellipse(ctx, 506, 226, 11, 8, "rgba(220,222,240,0.55)");
    ellipse(ctx, 520, 210, 14, 9, "rgba(220,222,240,0.38)");
  }
  windowPane(ctx, 448, 302, 17, 20, !v.has("window-dark-3"));
  windowPane(ctx, 484, 302, 17, 20, true);
  rect(ctx, 464, 318, 18, 30, "#4a3220");
  for (let i = 0; i < 5; i++) circle(ctx, 446 + i * 4, 330, 2.6, "#e87fa8");

  // Winding path with lantern posts up the hill.
  ctx.beginPath();
  ctx.moveTo(238, 460);
  ctx.quadraticCurveTo(300, 408, 282, 372);
  ctx.quadraticCurveTo(272, 352, 318, 348);
  ctx.lineTo(344, 348);
  ctx.quadraticCurveTo(306, 356, 316, 378);
  ctx.quadraticCurveTo(336, 414, 306, 460);
  ctx.closePath();
  ctx.fillStyle = "#cbb59a";
  ctx.fill();
  const posts = [
    [208, 368, "#ffb84d"], [262, 404, "#e87fa8"], [352, 392, "#ffb84d"], [196, 428, "#7ec3e8"],
  ];
  for (const [x, y, color] of posts) {
    line(ctx, x, y + 34, x, y + 6, "#3a2a1c", 4.4);
    lantern(ctx, x, y, 11,
      x === 208 && v.has("lantern-color-3") ? "#3aa79b" : color, true);
  }

  // Observatory sign at the path's foot.
  rect(ctx, 92, 344, 8, 52, "#4a3220");
  roundRect(ctx, 52, 312, 88, 36, 6, "#2e2a4a");
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(52, 312, 88, 36, 6);
  ctx.stroke();
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(v.has("sign-number-3") ? "OBS 9" : "OBS 7", 96, 337);

  // Picket fence along the lower hill; one picket is a difference.
  line(ctx, 256, 398, 440, 404, "#6d5a44", 4);
  line(ctx, 256, 416, 440, 422, "#6d5a44", 4);
  for (let x = 262; x <= 434; x += 16) {
    if (x === 310 && v.has("picket-gone")) continue;
    const y = 384 + (x - 262) * 0.035;
    poly(ctx, [[x - 4.5, y + 40], [x + 4.5, y + 40], [x + 4.5, y + 8], [x, y], [x - 4.5, y + 8]], "#8a7458");
  }

  // Fireflies drifting over the grass; a second cluster gathers in one picture.
  const firefly = (x, y) => {
    circle(ctx, x, y, 5.5, "rgba(255,240,150,0.28)");
    circle(ctx, x, y, 2.2, "#fff3a0");
  };
  for (const [x, y] of [[96, 420], [122, 438], [160, 424], [70, 442], [186, 446]]) firefly(x, y);
  if (v.has("fireflies")) {
    for (const [x, y] of [[132, 398], [152, 410], [116, 408], [168, 396], [140, 420]]) firefly(x, y);
  }
  for (const [x, y] of [[452, 420], [478, 438], [420, 444]]) firefly(x, y);

  // Stargazer with a tripod telescope; her scarf is a difference.
  person(ctx, 500, 446, 76, "#4a5e9e", "#2e2a4a");
  const scarf = v.has("scarf-color") ? "#3aa79b" : "#e2483a";
  ellipse(ctx, 500, 398, 13, 6, scarf);
  poly(ctx, [[508, 400], [518, 400], [514, 428], [506, 424]], scarf);
  line(ctx, 462, 446, 474, 402, "#3a2a1c", 3.4);
  line(ctx, 486, 446, 476, 402, "#3a2a1c", 3.4);
  ctx.save();
  ctx.translate(475, 398);
  ctx.rotate(-0.7);
  roundRect(ctx, -6, -44, 12, 48, 5, "#c9a86a");
  rect(ctx, -8, -48, 16, 8, "#8a6a3a");
  ctx.restore();

  // Grass tufts and stones.
  const grass = seeded(99);
  ctx.strokeStyle = "rgba(110,180,140,0.7)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = grass() * 560;
    const y = 372 + grass() * 82;
    line(ctx, x, y, x - 3, y - 8, "rgba(110,180,140,0.7)", 2);
    line(ctx, x, y, x + 3, y - 9, "rgba(110,180,140,0.7)", 2);
  }
  for (const [x, y, r] of [[228, 438, 10], [392, 448, 8], [60, 398, 7]]) {
    ellipse(ctx, x, y, r, r * 0.55, "#6a6480");
    ellipse(ctx, x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.25, "#8a84a0");
  }
}

/** Paint one panel of a level: side "left" is the original, "right" the twin. */
export function paintScene(ctx, level, side) {
  const active = side === "right"
    ? new Set(level.differences.map((d) => d.id))
    : new Set();
  if (level.id === "harbor") paintHarbor(ctx, active);
  else if (level.id === "market") paintMarket(ctx, active);
  else paintObservatory(ctx, active);
}
