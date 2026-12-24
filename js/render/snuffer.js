/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The Snuffer: employed to put out the candles after evensong. Faces right, feet at the origin, like the rest of the congregation. */
import { C, blob, poly, oval, line, curve, limb, flesh, hand, teeth, folds } from "./draw.js";

const mix = (a, b, k) => a + (b - a) * k;
const DK = "#4a3d34", MD = "#7d6c58", LT = "#b0a084", GREEN = "#4c6656", SOOT = "#120c0b";

const legs = (g, s) => { for (const d of [-1, 1]) {
  const k = s * d, x = d * 4 + k * 9, up = Math.max(0, -k) * 2, knee = [d * 3.4 + k * 5 + 4, -15];
  flesh(g, [[d * 3 - 1, -28], knee, [x, -4 - up]], 4.4, 2.5, d < 0 ? "#2c241f" : DK, d < 0 ? DK : MD); oval(g, d < 0 ? DK : LT, knee[0] + 0.6, knee[1], 2.6, 2.2);
  blob(g, d < 0 ? "#2c241f" : DK, [[x - 3, 1 - up], [x - 2.6, -5 - up], [x + 1.6, -5 - up], [x + 5, -2 - up], [x + 10, -1 - up], [x + 10, 1.4 - up]]); for (let i = 0; i < 3; i++) line(g, "#16100d", 0.7, [x + 5.4 + i * 1.6, -1.6 - up], [x + 6 + i * 1.6, 1 - up]);
} };
/** Brass, beaten out by hand and put away wet. Its mouth is at 0 and the hook is up. */
const bell = (g, s, { long = 34, wide = 14, dent = 0 } = {}) => {
  blob(g, C.brassDark, [[-wide - 2, 3], [-wide + 1, -3], [-wide * 0.62, -long * 0.5], [-3.4, -long], [3.4, -long], [wide * 0.66, -long * 0.48], [wide - 1, -3], [wide + 2, 3], [0, 5]]);
  blob(g, C.brass, [[-wide * 0.5, 0], [-wide * 0.36, -long * 0.42], [-0.6, -long + 1], [3, -long + 1], [wide * 0.6, -long * 0.44], [wide - 1, 0], [3, 3]]);
  line(g, C.brassLight, 1.5, [wide * 0.55, -5], [3, -long * 0.72]);
  for (const k of [0.24, 0.52, 0.78]) { const x = mix(wide, 3.4, k), y = -long * k; curve(g, C.brassDark, 1.7, [-x, y], [0, y + 2.6], [x, y]); curve(g, C.brassLight, 0.6, [-x * 0.2, y + 1.2], [x * 0.5, y + 0.6], [x * 0.9, y - 1]); for (const u of [-0.55, 0.1, 0.66]) oval(g, C.brassLight, x * u, y + 1.7 - Math.abs(u), 0.75); }
  // Where it has run green.
  for (const [x, y, l] of [[-7, -5, 7], [-3, -13, 9], [5, -8, 7], [1.6, -23, 6]]) limb(g, GREEN, [[x, y], [x - 0.6, y + l]], 1.7, 0.7);
  if (dent) blob(g, "#4a3512", [[-1, -18], [4, -20], [6, -15], [2, -13]]);
  line(g, C.brassDark, 2.6, [0, -long], [0, -long - 4]); curve(g, C.brassDark, 2.2, [0, -long - 3], [-4, -long - 7], [-2, -long - 11], [3, -long - 9]);
};
const smoke = (g, x, y, s, l = 12) => curve(g, "rgba(120,112,100,.5)", 1.4, [x, y], [x + 2 + s * 2, y - l * 0.35], [x - 1 - s * 2, y - l * 0.7], [x + 2 + s, y - l]);
/** Fingers burnt black to the second joint, with putting things out. */
const snuffing = (g, x, y, a, len, col, spread = 0.7) => { hand(g, col, x, y, a, len, 5, spread, 1.3, 0.45); for (let i = -1; i <= 1; i++) { const q = a + i * spread * 0.42; line(g, SOOT, 1.7, [x + Math.cos(q) * len * 0.66, y + Math.sin(q) * len * 0.66], [x + Math.cos(q + 0.12) * len * 0.98, y + Math.sin(q + 0.12) * len * 0.98]); } };
const ribs = (g, x0, y0, x1, y1, n, w) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), x = mix(x0, x1, k), y = mix(y0, y1, k), q = w * (1 - Math.abs(k - 0.45) * 0.5); curve(g, "#2a1a14", 2, [x - q, y + 2], [x, y - 0.4], [x + q, y + 2.4]); curve(g, LT, 1.25, [x - q, y + 1], [x, y - 1.8], [x + q, y + 1.4]); } };
const spine = (g, pts, n = 9) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), j = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1))), u = k * (pts.length - 1) - j, x = mix(pts[j][0], pts[j + 1][0], u), y = mix(pts[j][1], pts[j + 1][1], u); poly(g, MD, [[x + 1.6, y - 1.6], [x - 4, y - 3], [x + 1, y + 2]]); oval(g, LT, x + 0.4, y, 2, 1.5, -0.6); } };
const rags = (g, col, x0, x1, y0, n, l, s) => { const pts = [[x0, y0]]; for (let i = 0; i < n; i++) { const a = mix(x0, x1, (i + 0.3) / n), b = mix(x0, x1, (i + 1) / n); pts.push([a - s * 1.4, y0 + l * (0.6 + ((i * 7) % 5) * 0.12)], [b, y0 + l * 0.12]); } pts.push([x1, y0]); poly(g, col, pts); };

/** Tall and stooped, and it wants the lamp, not you. The bell was driven down over his head. What is left of his face is what would not go in. */
export function snuffer(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), L = a * 11 - up * 7;
  legs(g, s);
  flesh(g, [[-9 + L * 0.4, -52], [-20, -38 + c], [-17 + c * 3, -17]], 3.8, 2, DK, MD); snuffing(g, -17 + c * 3, -17, 1.4, 14, MD);
  rags(g, C.clothDark, -19, 11, -20, 7, 17, s);
  blob(g, C.clothDark, [[-19, -14], [-18, -34], [-14 + L * 0.3, -52], [-4 + L * 0.7, -62], [9 + L * 0.8, -57], [10 + L * 0.5, -40], [9, -14]]);
  spine(g, [[-17, -28], [-14 + L * 0.3, -46], [-7 + L * 0.6, -58], [2 + L * 0.8, -62]]);
  blob(g, C.cloth, [[-13, -16], [-12, -36], [-7 + L * 0.5, -52], [1 + L * 0.8, -58], [5 + L * 0.6, -42], [2, -16]]);
  blob(g, "#1a100d", [[0, -18], [0 + L * 0.3, -40], [4 + L * 0.7, -54], [9 + L * 0.7, -50], [10 + L * 0.3, -32], [8, -17]]); ribs(g, 5, -26, 6.4 + L * 0.7, -49, 6, 4.6);
  folds(g, [[[-9 + L * 0.4, -50], [-11, -32], [-13 - s, -12]], [[-3 + L * 0.6, -53], [-5, -32], [-6, -13]]]);
  for (let i = 0; i < 5; i++) oval(g, C.brassLight, mix(-1, 2 + L * 0.6, i / 4), mix(-21, -50, i / 4), 0.8);
  const sx = 2 + L * 0.6, ex = 14 + L * 0.8 - up * 2, ey = -23 + s - up * 3, hx = 31 + a * 14 - up * 6, hy = -28 + s * 2 - up * 13 + a * 9;
  g.save(); g.translate(10 + L * 1.35, -60 + a * 6 - up * 3); g.rotate(0.3 + c * 0.04 - up * 0.45 - a * 0.85);
  // Neck, then as much of a face as there is room for.
  limb(g, DK, [[-7, 8], [-1, 6], [1, 0]], 8, 9); for (const x of [-4, 0, 3]) line(g, "#2c1e18", 0.8, [x - 3, 9], [x, 2]);
  const o = 6 + w * 5 + a * 6;
  blob(g, DK, [[-9, -2], [-8, 7], [-4, 11 + o], [4, 13 + o], [9, 8 + o * 0.7], [11, -2]]); blob(g, LT, [[-3, 0], [-2, 6], [1, 5], [8, 4], [10, -1]]); blob(g, MD, [[-2, 9 + o], [3, 12 + o], [8, 8 + o * 0.7], [6, 7 + o * 0.7]]);
  blob(g, "#0c0504", [[-3, 6], [2, 5], [8, 5], [8.6, 5 + o * 0.8], [4, 9 + o], [-2, 8 + o * 0.9]]); teeth(g, -2, 5.6, 8.4, 5, 7, 3.6, 1.1); teeth(g, 7.6, 6 + o * 0.8, -1, 8 + o * 0.86, 6, 3, 1);
  curve(g, SOOT, 1.6, [1, 9 + o * 0.6], [2, 14 + o], [1 + s, 20 + o]); curve(g, SOOT, 1.1, [5, 10 + o * 0.6], [6, 14 + o], [5.4 + s, 17 + o]);
  for (let i = 0; i < 6; i++) curve(g, C.hair, 0.9, [-9 + i * 1.2, 0], [-12 + i + s, 9], [-11 + i + s * 2.4, 17 + (i % 3) * 3]);
  bell(g, s, { long: 35, wide: 13.5, dent: 1 }); curve(g, "#7a1d14", 1.8, [-11, 3.4], [0, 5.6], [12, 3.2]); for (const [x, l] of [[-6, 5], [3, 3], [9, 7]]) limb(g, "#7a1d14", [[x, 4], [x, 4 + l]], 1.3, 0.6);
  g.restore();
  flesh(g, [[sx, -39], [ex, ey], [hx, hy]], 4, 2.1, DK, LT); snuffing(g, hx, hy, 0.2 - up * 0.9 + a * 0.4, 16, LT, 0.8); smoke(g, hx + 13, hy - 1, s);
  poly(g, C.clothDark, [[sx - 6, -43], [sx + 3, -43], [ex + 2, ey - 5], [ex + 1, ey + 1], [ex - 1, ey - 2], [ex - 3, ey + 5], [ex - 5, ey], [sx - 6, -33]]); line(g, C.clothLight, 1, [sx + 2, -41], [ex + 1, ey - 5]);
}
