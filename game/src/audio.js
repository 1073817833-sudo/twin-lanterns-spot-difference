// audio.js — tiny WebAudio chimes, synthesized live. No audio files.
//
// The context is created lazily on the first user gesture, as browsers
// require. Every sound is a short oscillator envelope: a two-note chime
// for a find (rising with the streak), a low thud for a mistake, a soft
// bell for a hint, and a little arpeggio when a scene is complete.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type, gainPeak) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

/** A bright two-note chime; longer streaks ring a little higher. */
export function playFind(streak) {
  const lift = Math.min(streak, 8) * 30;
  tone(880 + lift, 0, 0.22, "sine", 0.16);
  tone(1318 + lift, 0.07, 0.3, "sine", 0.14);
  tone(1760 + lift, 0.07, 0.18, "triangle", 0.05);
}

/** A dull wooden thud for a wrong click. */
export function playMistake() {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime;
  osc.type = "sine";
  osc.frequency.setValueAtTime(160, t0);
  osc.frequency.exponentialRampToValueAtTime(72, t0 + 0.18);
  gain.gain.setValueAtTime(0.2, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + 0.26);
}

/** A soft bell when a hint lantern lights. */
export function playHint() {
  tone(1046, 0, 0.5, "sine", 0.1);
  tone(1568, 0.02, 0.42, "sine", 0.05);
}

/** The completion arpeggio, one note per star earned. */
export function playComplete(stars) {
  const notes = [659, 784, 988, 1318];
  notes.forEach((freq, i) => tone(freq, i * 0.13, 0.5, "triangle", 0.14));
  if (stars === 3) tone(1568, 0.55, 0.7, "sine", 0.12);
}

/** A low descending pair when the clock runs out. */
export function playTimeout() {
  tone(392, 0, 0.35, "triangle", 0.13);
  tone(294, 0.24, 0.55, "triangle", 0.13);
}
