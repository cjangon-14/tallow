/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The sounds that happen many times a second, worked out once as short recordings.
 * Each is a snap to say when, a body to say how hard, and a texture to say what it was.
 * The weight sits above 80 Hz and is only rounded off a little: any lower or harder and small phone speakers crackle.
 */
const TAU = Math.PI * 2;

/** `at(t, n)` gives one sample: t in seconds, n a fresh random number from -1 to 1. */
function cook(ctx, dur, drive, make) {
  const rate = ctx.sampleRate, buf = ctx.createBuffer(1, Math.ceil(rate * dur), rate), d = buf.getChannelData(0), at = make(1 / rate);
  let top = 0;
  for (let i = 0; i < d.length; i++) { d[i] = Math.tanh(at(i / rate, Math.random() * 2 - 1) * drive); top = Math.max(top, Math.abs(d[i])); }
  const tail = Math.min(d.length, Math.floor(rate * 0.012));
  for (let i = 0; i < d.length; i++) d[i] *= (0.95 / top) * Math.min(1, (d.length - i) / tail);
  return buf;
}
/** A falling note: starts at from + drop and settles on from. */
const fall = (dt, from, drop, speed) => { let ph = 0; return (t) => Math.sin(ph += TAU * (from + drop * Math.exp(-t * speed)) * dt); };
const soft = (k) => { let v = 0; return (n) => (v += (n - v) * k); };
/** Little breaks, close together, never evenly. */
function cracks(count, over, sharp) {
  const when = Array.from({ length: count }, (_, i) => (i ? Math.random() * over : 0)), loud = when.map(() => 0.5 + Math.random() * 0.5);
  let last = 0;
  return (t, n) => { let v = 0; for (let i = 0; i < count; i++) if (t >= when[i]) v += loud[i] * Math.exp(-(t - when[i]) * sharp); const out = (n - last * 0.6) * v; last = n; return out; };
}

const recipes = {
  hit: [4, 0.13, 1.1, (dt) => { const body = fall(dt, 105, 260, 46), meat = soft(0.22); return (t, n) => body(t) * Math.exp(-t * 30) + n * Math.exp(-t * 230) * 0.3 + meat(n) * Math.exp(-t * 42) * 1.3; }],
  crit: [3, 0.26, 1.1, (dt) => { const body = fall(dt, 90, 330, 36), snap = cracks(4, 0.035, 170); return (t, n) => body(t) * Math.exp(-t * 20) + snap(t, n) * 0.3 + (Math.sin(TAU * 1870 * t) + 0.6 * Math.sin(TAU * 2790 * t)) * Math.exp(-t * 26) * 0.2; }],
  kill: [5, 0.3, 1.1, (dt) => { const body = fall(dt, 82, 210, 27), crunch = cracks(7, 0.1, 95), wet = soft(0.13); return (t, n) => body(t) * Math.exp(-t * 14) + crunch(t, n) * 0.24 + wet(n) * (0.6 + 0.4 * Math.sin(TAU * 37 * t)) * Math.exp(-t * 15) * 1.8; }],
  heavy: [2, 0.8, 0.9, (dt) => { const body = fall(dt, 84, 130, 17), rubble = cracks(14, 0.32, 38), low = soft(0.06); return (t, n) => body(t) * Math.exp(-t * 6.5) + rubble(t, n) * 0.05 + low(n) * Math.exp(-t * 7) * 1.3; }],
  // Fat landing in the lamp: a drop, with a small glass edge to it.
  drip: [1, 0.2, 1.1, (dt) => { let ph = 0; return (t) => { ph += TAU * 440 * (1 - 0.3 * Math.exp(-t * 120)) * dt; return (Math.sin(ph) + 0.4 * Math.sin(ph * 2) * Math.exp(-t * 30) + 0.22 * Math.sin(ph * 5.4) * Math.exp(-t * 90)) * Math.exp(-t * 21) * Math.min(1, t * 900); }; }],
};
export const soundIds = Object.keys(recipes);
export const cookOne = (ctx, id) => { const [takes, dur, drive, make] = recipes[id]; return Array.from({ length: takes }, () => cook(ctx, dur, drive, make)); };
export function cookAll(ctx) {
  return Object.fromEntries(soundIds.map((id) => [id, cookOne(ctx, id)]));
}

/** A minor scale with the sweet notes left out. Climbs, then turns over an octave down rather than running out. */
const STEPS = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
export const climb = (n) => Math.pow(2, STEPS[n < STEPS.length ? n : 5 + ((n - 5) % 6)] / 12);
/** Kills in a row worth marking. */
export const marks = (n) => n === 10 || n === 25 || n === 50 || (n > 0 && n % 100 === 0);
