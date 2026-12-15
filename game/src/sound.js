// Tiny WebAudio chimes: a warm two-note find, a soft thud for a miss,
// and a little harp arpeggio when a level is cleared. No audio files.
let audioCtx = null;

function ensureContext() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, start, length, type, gainPeak) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ctx.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function playFind(combo) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.35, "sine", 0.16);
  tone(base * 1.5, 0.09, 0.45, "sine", 0.13);
}

export function playMiss() {
  tone(160, 0, 0.22, "triangle", 0.12);
  tone(118, 0.05, 0.28, "triangle", 0.1);
}

export function playHint() {
  tone(1180, 0, 0.3, "sine", 0.07);
  tone(1560, 0.12, 0.4, "sine", 0.06);
}

export function playClear() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.6, "sine", 0.13));
}

export function unlockAudio() {
  ensureContext();
}
