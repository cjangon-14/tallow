/** The Martinmas Fair: who runs it, what is left of the stalls, and the grass it was set up on. */
import { TAU, C, blob, poly, oval, line, curve, limb, flesh, hand, teeth, flame, candle, gaunt, folds } from "./draw.js";
import { skull, flats as yardFlats } from "./scenery.js";

const RED = "#7c2119", RED_LIGHT = "#a8392a", RED_DARK = "#41100d", CREAM = "#cdbd92", CREAM_DARK = "#8b7c5a", TEAL = "#28504d", TEAL_LIGHT = "#477671", SLATE = "#23302b", BLACK = "#17100f", GILT = "#c0913c";
const legs = (g, p, y, w, col, boot, stride = 7) => { for (const d of [-1, 1]) { const s = Math.sin(p) * d * stride, up = Math.max(0, Math.cos(p) * d) * 3; limb(g, col, [[d * 3, y], [d * 3 + s * 0.4 + 1.5, y * 0.5], [d * 3 + s, -3 - up]], w, w * 0.8); blob(g, boot, [[d * 3 + s - 4, -up], [d * 3 + s - 3, -5 - up], [d * 3 + s + 3, -5 - up], [d * 3 + s + 9, -2 - up], [d * 3 + s + 8, 0.6 - up]]); } };
/** Striped cloth between two sloping edges, narrowest at the top. */
const stripes = (g, x0, x1, y0, X0, X1, y1, n, a, b) => { for (let i = 0; i < n; i++) { const k = i / n, q = (i + 1) / n; poly(g, i % 2 ? b : a, [[x0 + (x1 - x0) * k, y0], [x0 + (x1 - x0) * q, y0], [X0 + (X1 - X0) * q, y1], [X0 + (X1 - X0) * k, y1]]); } };

/** A striped coat, a straw hat, and a speaking trumpet that has grown into his face. */
export function barker(g, { p, w, a }) {
  const b = Math.sin(p * 2) * 1.2, lean = 3 + a * 8 - w * 7;
  legs(g, p, -32, 6.4, "#2b2320", BLACK);
  blob(g, RED_DARK, [[-12, -26], [-13, -50 + b], [-8 + lean * 0.6, -68 + b], [8 + lean * 0.8, -69 + b], [13 + lean * 0.4, -48 + b], [11, -26], [0, -22]]);
  g.save(); g.beginPath(); g.moveTo(-10, -26); g.lineTo(-9 + lean * 0.5, -66 + b); g.lineTo(8 + lean * 0.8, -67 + b); g.lineTo(11, -26); g.clip();
  for (let i = 0; i < 6; i++) poly(g, i % 2 ? CREAM_DARK : RED, [[-11 + i * 4, -22], [-7 + i * 4, -22], [-6 + i * 3.4 + lean * 0.7, -70 + b], [-9.4 + i * 3.4 + lean * 0.7, -70 + b]]); g.restore();
  for (let i = 0; i < 4; i++) oval(g, C.brass, 4 + lean * (0.3 + i * 0.1), -32 - i * 8 + b, 1.4);
  folds(g, [[[-7 + lean * 0.5, -62 + b], [-10, -44], [-8, -25]], [[2 + lean * 0.7, -62 + b], [1, -44], [2, -24]], [[9 + lean * 0.6, -56 + b], [10, -42], [8, -26]]], 1.4);
  // The far hand is held out, palm up, for the penny.
  limb(g, RED_DARK, [[-7 + lean * 0.6, -62 + b], [-19, -52 + b], [-24, -42 + b - w * 8]], 6, 5); hand(g, C.skinMid, -24, -42 + b - w * 8, 2.6, 10, 5, 1, 1.5, -0.3);
  const x = 2 + lean, y = -78 + b;
  blob(g, C.skinDark, [[x - 9, y + 6], [x - 10, y - 6], [x, y - 12], [x + 9, y - 7], [x + 9, y + 6], [x, y + 12]]); blob(g, C.skin, [[x - 3, y + 6], [x - 4, y - 5], [x + 3, y - 9], [x + 9, y - 5], [x + 8, y + 6], [x + 2, y + 10]]);
  gaunt(g, [[x + 1, y - 2, 2.3]], { cheeks: [[x - 3, y + 4, 2.2]], cracks: [[[x + 6, y - 8], [x + 5, y - 6], [x + 6.4, y - 4.4]]] });
  oval(g, C.hole, x + 1, y - 2, 2.4, 2.8); oval(g, "#ffe7a4", x + 1.6, y - 2, 1);
  // Skin runs a good way up the brass.
  const L = 27 + a * 8 - w * 3, q = -0.12 - w * 0.5 + a * 0.12, cx = Math.cos(q), sx = Math.sin(q), n = 11 + a * 4;
  poly(g, C.brassDark, [[x + 4 - sx * 3, y + 3 + cx * 3], [x + 4 + sx * 3, y + 3 - cx * 3], [x + 4 + cx * L + sx * n, y + 3 + sx * L - cx * n], [x + 4 + cx * L - sx * n, y + 3 + sx * L + cx * n]]);
  poly(g, C.brass, [[x + 4 + sx * 2.4, y + 3 - cx * 2.4], [x + 4 + cx * L + sx * n * 0.9, y + 3 + sx * L - cx * n * 0.9], [x + 4 + cx * L, y + 3 + sx * L]]);
  oval(g, C.brassLight, x + 4 + cx * L, y + 3 + sx * L, 4, n, q); oval(g, C.hole, x + 5 + cx * L, y + 3 + sx * L, 2.8, n * 0.78, q); teeth(g, x + 4 + cx * L + sx * n * 0.7, y + 3 + sx * L - cx * n * 0.7, x + 4 + cx * L - sx * n * 0.7, y + 3 + sx * L + cx * n * 0.7, 6, 4, 0.9);
  for (const o of [-1, 0, 1]) curve(g, C.skinMid, 2.2, [x + 3, y + 3 + o * 4], [x + 10, y + 2 + o * 5 - w * 3], [x + 15, y + 2 + o * 5 - w * 5]);
  limb(g, RED, [[8 + lean * 0.7, -62 + b], [15 + lean * 0.6, -58 + b - w * 5], [x + 13, y + 9 - w * 5]], 6, 5); oval(g, C.skin, x + 13, y + 8 - w * 5, 3.6, 3);
  oval(g, "#6b5630", x - 1, y - 9, 16, 4, -0.1); poly(g, "#a88c52", [[x - 9, y - 10], [x - 8, y - 19], [x + 8, y - 20], [x + 9, y - 11]]); line(g, RED, 3, [x - 9, y - 12], [x + 9, y - 13]); line(g, "#c8ab6c", 1.2, [x - 14, y - 9.6], [x + 14, y - 11.6]);
}

/** Off its pole, most of the way. It still goes up and down. */
export function galloper(g, { p }) {
  const up = Math.sin(p) * 6 - 6, tilt = Math.cos(p) * 0.1;
  g.save(); g.translate(0, up); g.rotate(tilt);
  // Behind it, the end of the pole drags.
  line(g, C.brassDark, 5, [-2, -58], [-9, 6 - up]); line(g, C.brassLight, 1.8, [-1, -57], [-8, 4 - up]);
  for (const [x, d] of [[-19, 1], [17, -1]]) { const s = Math.sin(p + d) * 9; limb(g, "#4b3d2c", [[x, -28], [x + s * 0.7 + d * -3, -15], [x + s * 1.5, -4]], 6, 4); oval(g, BLACK, x + s * 1.5, -3, 4, 2.6); }
  blob(g, "#5b4a34", [[-28, -28], [-31, -42], [-16, -47], [8, -44], [24, -48], [27, -34], [16, -24], [-10, -22]]);
  blob(g, CREAM, [[-24, -32], [-25, -42], [-10, -45], [10, -42], [22, -45], [23, -34], [10, -29], [-10, -28]]);
  // Under the paint there are ribs, and they are not painted.
  blob(g, C.rawDark, [[-8, -40], [8, -39], [10, -30], [-6, -29]]); for (let i = 0; i < 5; i++) curve(g, C.tooth, 1.7, [-7 + i * 3.8, -40], [-8.6 + i * 3.8, -34], [-5 + i * 3.8, -29]);
  poly(g, RED, [[-15, -48], [6, -46], [8, -36], [3, -40], [-3, -35], [-8, -40], [-15, -36]]); line(g, GILT, 1.4, [-15, -47], [6, -45.4]); poly(g, TEAL, [[-12, -53], [3, -51], [5, -45], [-14, -47]]);
  for (const [x, d] of [[-22, -1], [20, 1]]) { const s = Math.sin(p + d * 1.7) * 9; limb(g, CREAM_DARK, [[x, -30], [x + s * 0.7 + d * 4, -16], [x + s * 1.6, -5]], 6, 4); limb(g, CREAM, [[x + 1, -30], [x + s * 0.7 + d * 4 + 1, -16], [x + s * 1.6 + 1, -6]], 3, 2); oval(g, BLACK, x + s * 1.6 + 1, -3.6, 4.4, 2.8); }
  curve(g, "#33211a", 6, [-28, -40], [-40, -36 + Math.cos(p) * 5], [-43, -18 + Math.cos(p) * 7]); curve(g, "#6a4632", 2, [-28, -41], [-39, -37 + Math.cos(p) * 5], [-42, -20 + Math.cos(p) * 7]);
  const y = -62;
  blob(g, "#5b4a34", [[14, -36], [16, -56], [24, y - 9], [34, y - 6], [30, -48], [28, -34]]); blob(g, CREAM, [[20, -38], [21, -55], [27, y - 5], [32, y - 2], [28, -48], [26, -37]]);
  blob(g, "#5b4a34", [[24, y + 2], [24, y - 10], [32, y - 14], [42, y - 6], [51, y + 5], [47, y + 12], [36, y + 8]]); blob(g, CREAM, [[28, y], [28, y - 8], [33, y - 11], [41, y - 4], [49, y + 5], [44, y + 7], [35, y + 4]]);
  for (let i = 0; i < 6; i++) curve(g, i % 2 ? RED : "#33211a", 4, [26 - i * 2.4, y - 11 + i * 5], [18 - i * 2.4, y - 9 + i * 5 + Math.cos(p) * 2], [15 - i * 2, y - 1 + i * 5]);
  // The mouth was carved open, and somebody has given it real teeth.
  blob(g, C.hole, [[37, y + 5], [47, y + 7], [48, y + 15], [41, y + 15], [36, y + 9]]); teeth(g, 38, y + 5.6, 48, y + 7.6, 6, 4, 1); teeth(g, 47, y + 15, 39, y + 13, 5, 3.4, 1);
  oval(g, C.hole, 34.5, y - 4, 3.6, 3.4); oval(g, "#ffe7a4", 35.4, y - 4, 1.5); curve(g, RED, 1.8, [27, y - 7], [35, y + 1], [46, y + 2]); poly(g, "#5b4a34", [[27, y - 10], [26, y - 19], [32, y - 12]]);
  for (const o of [0, 1, 2]) oval(g, GILT, 22 - o * 1.6, -50 + o * 5.6, 1.5);
  g.restore();
}

/** Diamonds sewn into the skin. He has never been seen to drop one. */
export function juggler(g, { p, w, a }) {
  const b = Math.sin(p * 2) * 1.4, lean = a * 7 - w * 4;
  legs(g, p, -34, 5.4, TEAL, RED_DARK, 8);
  blob(g, "#12100f", [[-9, -28], [-10, -48 + b], [-6 + lean * 0.6, -68 + b], [6 + lean * 0.8, -69 + b], [9 + lean * 0.4, -48 + b], [8, -28], [0, -25]]);
  g.save(); g.beginPath(); g.moveTo(-8, -28); g.lineTo(-7 + lean * 0.5, -66 + b); g.lineTo(6 + lean * 0.8, -67 + b); g.lineTo(8, -28); g.clip();
  for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) { const x = -9 + i * 6 + (r % 2) * 3 + lean * r * 0.13, y = -28 - r * 7 + b; poly(g, [RED, TEAL_LIGHT, CREAM_DARK][(r + i) % 3], [[x, y - 6], [x + 2.8, y], [x, y + 6], [x - 2.8, y]]); } g.restore();
  // Ruff of teeth.
  const x = 1 + lean, y = -80 + b; for (let i = 0; i < 11; i++) { const q = (i / 10) * Math.PI; poly(g, i % 2 ? C.tooth : C.linen, [[x + Math.cos(q) * 4, y + 10 + Math.sin(q) * 2], [x + Math.cos(q - 0.14) * 13, y + 11 + Math.sin(q) * 6], [x + Math.cos(q + 0.14) * 13, y + 13 + Math.sin(q) * 6]]); }
  blob(g, "#8f8778", [[x - 9, y + 5], [x - 9, y - 7], [x, y - 12], [x + 9, y - 7], [x + 9, y + 5], [x, y + 12]]); blob(g, "#d9d0bb", [[x - 5, y + 5], [x - 5, y - 6], [x + 2, y - 10], [x + 9, y - 6], [x + 8, y + 5], [x + 2, y + 11]]);
  for (const u of [-0.6, 6]) { poly(g, "#1a1210", [[x + u, y - 9], [x + u + 2, y - 2], [x + u, y + 5], [x + u - 2, y - 2]]); oval(g, "#ffe7a4", x + u, y - 2, 1.1); }
  curve(g, RED, 2.2, [x - 4, y + 5], [x + 3, y + 9.6], [x + 9, y + 3.6]); line(g, C.rawDark, 0.8, [x - 2, y + 6.4], [x + 7, y + 6]); for (let i = 0; i < 5; i++) line(g, "#1a1210", 0.8, [x - 1 + i * 2, y + 5.4], [x - 1 + i * 2, y + 8.6]);
  poly(g, TEAL, [[x - 10, y - 6], [x - 18, y - 17 + Math.sin(p) * 2], [x - 1, y - 12]]); poly(g, RED, [[x + 9, y - 6], [x + 17, y - 18 - Math.sin(p) * 2], [x, y - 12]]); oval(g, GILT, x - 18, y - 17 + Math.sin(p) * 2, 2.2); oval(g, GILT, x + 17, y - 18 - Math.sin(p) * 2, 2.2);
  // Both hands are up, and there is always something in the air.
  const t = p + a * 3; for (const d of [-1, 1]) { const u = Math.sin(p * 2 + d) * 4 - w * 12 + a * 5, hx = d * 21 + lean, hy = -58 + u + b; limb(g, d < 0 ? TEAL : RED, [[d * 7 + lean * 0.7, -63 + b], [d * 16 + lean, -52 + b], [hx, hy]], 5, 4); hand(g, "#d9d0bb", hx, hy, -1.57 + d * 0.3, 8, 4, 1, 1.4); }
  for (let i = 0; i < 4; i++) { const q = t + (i / 4) * TAU, u = x + Math.cos(q) * (19 + a * 8), v = y - 21 + Math.sin(q) * 12 - w * 6; g.save(); g.translate(u, v); g.rotate(q * 2); limb(g, C.woodDark, [[0, 9], [0, 2]], 2.6, 4); blob(g, i % 2 ? CREAM : RED_LIGHT, [[-3.6, 2], [-3, -8], [3, -8], [3.6, 2]]); g.restore(); flame(g, u, v - 4, 6); }
}

/**
 * Red coat, gilt, a hat with a candle for every town. There is one great smile and several small ones.
 * m: arms wide, calling. s: spinning.
 */
export function showman(g, { p, w, a, m = 0, s = 0 }) {
  const b = Math.sin(p) * 2.6, lean = a * 20 - w * 14, H = -150 + b;
  if (s) { const k = Math.cos(p); g.scale(Math.abs(k) < 0.3 ? 0.3 * Math.sign(k || 1) : k, 1); }
  for (const d of [-1, 1]) { const q = Math.sin(p) * d * 11; limb(g, "#d2c6a2", [[d * 11, -62], [d * 14 + q * 0.5, -34], [d * 13 + q, -14]], 17, 11); limb(g, BLACK, [[d * 13 + q * 0.7, -30], [d * 13 + q, -7]], 14, 12); blob(g, "#0c0908", [[d * 13 + q - 9, 1], [d * 13 + q - 8, -9], [d * 13 + q + 6, -10], [d * 13 + q + 21, -4], [d * 13 + q + 18, 2]]); line(g, GILT, 1.6, [d * 13 + q - 7, -29], [d * 13 + q + 7, -30]); }
  // Tails of the coat, lined with ticket stubs.
  const sw = Math.sin(p) * 5; poly(g, RED_DARK, [[-22, -84], [-46 + sw, -22], [-32 + sw, -14], [-23, -27], [-14, -16], [2, -62]]); for (let i = 0; i < 7; i++) poly(g, i % 2 ? CREAM : CREAM_DARK, [[-40 + sw + i * 4, -25 + i], [-36 + sw + i * 4, -26 + i], [-35 + sw + i * 4, -19 + i], [-39 + sw + i * 4, -18 + i]]);
  blob(g, RED_DARK, [[-28, -58], [-34 + lean * 0.4, -92], [-24 + lean * 0.8, H + 36], [22 + lean * 0.9, H + 32], [37 + lean * 0.4, -92], [30, -58], [0, -48]]);
  blob(g, RED, [[-14, -58], [-19 + lean * 0.4, -92], [-12 + lean * 0.8, H + 40], [21 + lean * 0.9, H + 36], [33 + lean * 0.4, -90], [26, -58], [6, -50]]);
  blob(g, RED_LIGHT, [[17, -62], [21 + lean * 0.4, -92], [15 + lean * 0.8, H + 44], [21 + lean * 0.9, H + 42], [30 + lean * 0.4, -90], [24, -62]]);
  // The waistcoat does not close, and what is behind it is also smiling.
  blob(g, "#120807", [[-7 + lean * 0.5, H + 48], [-10 + lean * 0.3, -86], [-3, -60], [14, -60], [18 + lean * 0.3, -86], [14 + lean * 0.6, H + 48]]);
  for (const [x, y, r] of [[4 + lean * 0.4, -92, 9], [2 + lean * 0.2, -76, 7]]) { curve(g, C.raw, 4, [x - r, y - 2], [x, y + 6], [x + r, y - 2]); teeth(g, x - r + 1, y - 1, x + r - 1, y - 1, 7, 4.4, 0.9); }
  for (const u of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 4 + u * (13 + i * 0.6) + lean * (0.55 - i * 0.12), y = H + 52 + i * 11; line(g, GILT, 1.8, [x, y], [x + u * 9, y - 1]); oval(g, C.brassLight, x + u * 9, y - 1, 2.1); }
  for (const u of [-1, 1]) { const x = u * 24 + lean * 0.85, y = H + 42; blob(g, GILT, [[x - 10, y + 2], [x - 6, y - 6], [x + 6, y - 6], [x + 10, y + 2], [x, y + 4]]); for (let i = 0; i < 6; i++) line(g, C.brassLight, 1.3, [x - 8 + i * 3.2, y + 2], [x - 8 + i * 3.4, y + 9]); }
  // The far arm: held out, or up over everybody.
  const fx = -48 - m * 10, fy = -92 - m * 62 - w * 12 + b; limb(g, RED_DARK, [[-20 + lean * 0.8, H + 44], [-38, -112 - m * 26], [fx, fy]], 15, 11); poly(g, CREAM, [[fx - 6, fy + 1], [fx + 6, fy - 3], [fx + 8, fy + 6], [fx - 4, fy + 9]]); hand(g, "#e4dcc4", fx, fy, -2.4 - m * 0.4, 20, 5, 1.2, 2.8);
  const x = 5 + lean, y = H + 10;
  blob(g, CREAM_DARK, [[x - 14, y + 20], [x + 2, y + 26], [x + 18, y + 19], [x + 12, y + 32], [x - 8, y + 33]]);
  blob(g, C.skinDark, [[x - 18, y + 8], [x - 19, y - 12], [x - 6, y - 22], [x + 14, y - 20], [x + 21, y - 6], [x + 19, y + 12], [x + 4, y + 25], [x - 11, y + 20]]); blob(g, "#d8cbab", [[x - 10, y + 8], [x - 10, y - 11], [x + 2, y - 19], [x + 15, y - 15], [x + 19, y - 4], [x + 16, y + 11], [x + 4, y + 21]]);
  for (const [u, z] of [[-2, 1], [12, 0.85]]) { oval(g, C.hole, x + u, y - 6, 5.4 * z, 5.8); oval(g, "#ffe7a4", x + u + 0.6, y - 5.6, 1.9 * z, 2.1); poly(g, RED, [[x + u - 1.6, y + 1], [x + u + 1.6, y + 1], [x + u, y + 8]]); }
  // Corner to corner, and then a little past the corners.
  const o = 5 + a * 7 + m * 8; blob(g, C.hole, [[x - 16, y + 2], [x - 4, y + 9], [x + 6, y + 10], [x + 15, y + 8], [x + 23, y], [x + 17, y + 10 + o], [x + 4, y + 15 + o], [x - 9, y + 11 + o]]); teeth(g, x - 13, y + 5, x + 20, y + 4, 13, 5.4, 1); teeth(g, x + 17, y + 10 + o, x - 9, y + 11 + o, 10, 4.6, 1); curve(g, C.raw, 1.6, [x - 17, y + 1], [x + 4, y + 10], [x + 24, y - 1]);
  for (const u of [-1, 1]) curve(g, BLACK, 3, [x + 5 + u * 3, y + 3], [x + 5 + u * 14, y + 6], [x + 5 + u * 22, y - 5]);
  // The hat.
  oval(g, "#0d0908", x + 1, y - 17, 27, 6.5, -0.04); poly(g, "#171110", [[x - 16, y - 18], [x - 19, y - 53], [x + 21, y - 55], [x + 18, y - 19]]); poly(g, "#3a2c28", [[x + 6, y - 19], [x + 7, y - 53], [x + 16, y - 54], [x + 14, y - 19]]); oval(g, "#241a18", x + 1, y - 54, 20, 4.6, -0.05); line(g, RED, 6, [x - 16, y - 24], [x + 18, y - 25]); line(g, GILT, 1.4, [x - 16, y - 28], [x + 18, y - 29]);
  for (let i = 0; i < 5; i++) candle(g, x - 14 + i * 7.6, y - 54 + (i % 2) * 2, 6 + ((i * 5) % 4) * 1.6, 3, true, Math.sin(p + i) * 1.4);
  // The near arm, and the whip: hair, plaited very tight.
  const hx = 46 + a * 30 - w * 18 + lean * 0.4 + m * 8, hy = -100 - w * 52 + a * 24 - m * 58 + b; limb(g, RED, [[21 + lean * 0.9, H + 44], [42 + lean * 0.5 - w * 4, -116 - w * 24 - m * 22], [hx, hy]], 16, 12); limb(g, RED_LIGHT, [[22 + lean * 0.9, H + 42], [43 + lean * 0.5 - w * 4, -118 - w * 24 - m * 22], [hx, hy - 2]], 5, 4); poly(g, CREAM, [[hx - 6, hy - 6], [hx + 5, hy - 7], [hx + 6, hy + 5], [hx - 4, hy + 6]]);
  line(g, C.woodDark, 5, [hx, hy + 5], [hx + 9, hy - 14]); if (a > 0.3) curve(g, "#1c120e", 3, [hx + 9, hy - 14], [hx + 40, hy - 26], [hx + 62, hy + 10], [hx + 88, hy + 26]); else curve(g, "#1c120e", 3, [hx + 9, hy - 14], [hx + 26 - w * 40, hy - 40 - w * 14], [hx + 30 - w * 74, hy + 10 - w * 50], [hx + 16 - w * 60, hy + 34 - w * 40]);
  oval(g, "#b9ae92", hx + 3, hy, 8, 6.6); for (let i = 0; i < 4; i++) line(g, "#e4dcc4", 3.2, [hx - 1 + i * 3.2, hy - 5], [hx + 0.6 + i * 3.2, hy + 4 - i * 0.5]);
}

const shade = (g, w) => oval(g, "#0a0806", 0, 2, w, w * 0.18);
const bunting = (g, x0, y0, x1, y1, n = 7) => { const at = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 13]; curve(g, C.linenDark, 1.2, at(0), at(0.25), at(0.5), at(0.75), at(1)); for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); poly(g, [RED, CREAM_DARK, TEAL][i % 3], [[x - 4, y - 1], [x + 4, y - 1], [x + (i % 2), y + 9]]); } };
export const props = {
  // Three shies a penny. The coconuts have been used up.
  shy(g) { shade(g, 50); g.fillStyle = "#1b1210"; g.fillRect(-46, -74, 92, 66); stripes(g, -46, 46, -72, -46, 46, -14, 9, RED_DARK, "#4c4433"); for (const x of [-48, 48]) { limb(g, C.woodDark, [[x, 4], [x, -86]], 6, 5); line(g, C.wood, 1.6, [x + 1.6, 2], [x + 1.4, -85]); } for (let i = 0; i < 4; i++) { const x = -31 + i * 21; line(g, C.woodDark, 4, [x, 2], [x, -34]); line(g, C.woodLight, 1.2, [x + 1.2, 1], [x + 1.2, -33]); oval(g, C.woodDark, x, -35, 7, 2.6); if (i !== 2) skull(g, x, -43, 0.75, (i - 1) * 0.2); } stripes(g, -52, 52, -90, -56, 56, -72, 11, RED, CREAM); for (let i = 0; i < 11; i++) oval(g, i % 2 ? CREAM : RED, -51 + i * 10.2, -72, 5, 4); },
  // It says your weight, and then it says something else.
  scales(g) { shade(g, 34); g.fillStyle = C.ironDark; g.fillRect(-26, -10, 52, 12); g.fillStyle = C.iron; g.fillRect(-26, -10, 52, 3); limb(g, RED_DARK, [[0, -8], [0, -60]], 15, 12); limb(g, RED, [[3, -9], [3, -59]], 5, 4); oval(g, C.brassDark, 0, -78, 25); oval(g, C.brass, 1, -79, 22); oval(g, "#d5c8a0", 1, -79, 18); for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU; line(g, "#2b1a10", 1.2, [1 + Math.cos(q) * 13, -79 + Math.sin(q) * 13], [1 + Math.cos(q) * 16.4, -79 + Math.sin(q) * 16.4]); } line(g, "#8a1f14", 2, [1, -79], [12, -87]); oval(g, C.brassDark, 1, -79, 2.4); for (const x of [-14, 14]) line(g, C.brass, 2.4, [x, -60], [x * 1.3, -30]); poly(g, "#2b1a10", [[-7, -44], [9, -44], [9, -34], [-7, -34]]); poly(g, CREAM, [[-3, -39], [6, -39], [7, -27], [-2, -28]]); },
  // One of the horses did not come off when the rest did.
  gallopers(g) { shade(g, 40); oval(g, C.woodDark, 0, 0, 40, 9); oval(g, C.wood, 0, -2, 37, 7); line(g, C.brassDark, 6, [4, -2], [2, -122]); for (let i = 0; i < 12; i++) line(g, C.brassLight, 1.5, [1.6 + i * 0.1, -8 - i * 9.4], [5.4 + i * 0.05, -12 - i * 9.4]); g.save(); g.translate(0, -26); g.scale(1.06, 1.06); galloper(g, { p: 1.1 }); g.restore(); oval(g, GILT, 2, -123, 7, 5); },
  // Cards, a crystal, a kettle. Nobody saw it coming.
  tent(g) { shade(g, 56); poly(g, "#0c0706", [[-54, 2], [-40, -62], [0, -116], [42, -62], [56, 2]]); for (let i = 0; i < 8; i++) { const k = i / 8, q = (i + 1) / 8; poly(g, i % 2 ? "#5b5138" : TEAL, [[-1 + i * 0.3, -113], [-40 + 80 * k, -60], [-40 + 80 * q, -60]]); poly(g, i % 2 ? "#5b5138" : TEAL, [[-40 + 80 * k, -60], [-40 + 80 * q, -60], [-53 + 106 * q, 0], [-53 + 106 * k, 0]]); } poly(g, "#060304", [[-12, 1], [-5, -56], [8, -56], [17, 1]]); poly(g, "#28504d", [[-12, 1], [-5, -56], [-9, -30], [-20, 1]]); for (const [x, y] of [[-1, -30], [6, -30]]) oval(g, "#f0dca0", x, y, 1.5, 1.9); for (let i = 0; i < 9; i++) poly(g, RED, [[-43 + i * 9.6, -61], [-33.4 + i * 9.6, -61], [-38 + i * 9.6, -51]]); line(g, C.woodDark, 3, [0, -112], [0, -130]); poly(g, RED, [[1, -130], [20, -125], [1, -118]]); },
  // The music comes out of the top. The bellows are doing it by themselves.
  organ(g) { shade(g, 46); g.fillStyle = RED_DARK; g.fillRect(-42, -80, 84, 74); g.fillStyle = RED; g.fillRect(-38, -76, 76, 66); g.fillStyle = "#140908"; g.fillRect(-31, -70, 62, 38); for (let i = 0; i < 9; i++) { const h = 22 + Math.abs(4 - i) * 4, x = -28 + i * 7; limb(g, C.brassDark, [[x, -34], [x, -48 - h]], 5.4, 5.4); line(g, C.brassLight, 1.5, [x + 1.4, -34], [x + 1.4, -47 - h]); oval(g, C.hole, x, -40, 1.8, 2.8); } for (const x of [-20, 0, 20]) { oval(g, GILT, x, -20, 8, 7); oval(g, "#d8cbab", x + 0.5, -20, 6, 6); oval(g, C.hole, x - 1.6, -21.5, 1.2, 1.6); oval(g, C.hole, x + 2.8, -21.5, 1.2, 1.6); oval(g, C.hole, x + 0.6, -17, 1.7, 2.4); } for (const u of [-40, 38]) line(g, GILT, 2.4, [u, -78], [u, -8]); for (const x of [-28, 26]) { oval(g, "#0c0807", x, -1, 10); oval(g, C.woodDark, x, -1, 8); oval(g, C.ironDark, x, -1, 2.4); } line(g, C.iron, 3, [42, -40], [54, -34]); line(g, C.iron, 3, [54, -34], [54, -24]); },
  // The boat goes up higher on one side.
  swing(g) { shade(g, 52); for (const [x, d] of [[-46, 1], [46, -1]]) { limb(g, C.woodDark, [[x - d * 7, 4], [x + d * 26, -108]], 6, 5); line(g, C.wood, 1.6, [x - d * 7 + 1.4, 2], [x + d * 26 + 1.4, -107]); } limb(g, C.woodDark, [[-24, -108], [24, -108]], 7, 7); g.save(); g.translate(0, -106); g.rotate(0.42); for (const x of [-18, 18]) line(g, C.iron, 1.8, [x * 0.3, 0], [x, 62]); blob(g, RED_DARK, [[-32, 54], [-26, 78], [26, 78], [32, 54], [18, 64], [-18, 64]]); blob(g, RED, [[-26, 60], [-22, 75], [22, 75], [27, 60], [12, 68], [-12, 68]]); line(g, GILT, 1.8, [-31, 56], [-17, 65], [17, 65], [31, 56]); limb(g, C.linenDark, [[-4, 62], [-7, 44]], 9, 7); oval(g, C.skinMid, -7, 37, 6, 7); limb(g, C.skinMid, [[-9, 50], [-19, 40], [-16, 24]], 3, 2.4); g.restore(); bunting(g, -20, -106, 20, -106, 5); },
  // Prizes. Most of them are looking at the same place.
  prizes(g) { shade(g, 40); for (const x of [-34, 34]) { limb(g, C.woodDark, [[x, 4], [x, -92]], 5, 5); line(g, C.wood, 1.4, [x + 1.4, 2], [x + 1.4, -91]); } for (const y of [-14, -42, -70]) { g.fillStyle = C.woodDark; g.fillRect(-38, y, 76, 6); g.fillStyle = C.wood; g.fillRect(-38, y, 76, 2); for (let i = 0; i < 4; i++) { const x = -27 + i * 18, k = (i * 5 - y) % 3; blob(g, [RED, TEAL, "#5b4a2f"][k], [[x - 6, y], [x - 5, y - 10], [x + 5, y - 10], [x + 6, y]]); oval(g, "#cbbfa2", x, y - 15, 5, 5.6); oval(g, "#e6ddc6", x + 1, y - 15.6, 3.6, 4.4); oval(g, C.hole, x - 0.6, y - 16, 1.1, 1.4); oval(g, C.hole, x + 3, y - 16, 1.1, 1.4); line(g, C.raw, 1, [x, y - 12.4], [x + 3, y - 12.6]); curve(g, "#33211a", 2.4, [x - 5, y - 15], [x, y - 22], [x + 5, y - 17]); } } stripes(g, -40, 40, -104, -44, 44, -90, 9, TEAL, CREAM_DARK); },
  // Hiring day. They stood in a line and somebody chalked a price on each.
  hiring(g) { shade(g, 50); g.fillStyle = C.woodDark; g.fillRect(-50, -18, 100, 20); g.fillStyle = C.wood; g.fillRect(-50, -18, 100, 4); for (let i = 0; i < 5; i++) line(g, "#1b110b", 1.4, [-30 + i * 20, -14], [-30 + i * 20, 1]); for (const [x, h, c] of [[-32, 48, "#3d342c"], [-4, 56, "#2d383a"], [27, 40, "#46322a"]]) { limb(g, "#1a1310", [[x, -18], [x, -34]], 8, 9); blob(g, c, [[x - 9, -28], [x - 8, -20 - h * 0.7], [x + 8, -20 - h * 0.7], [x + 10, -28]]); oval(g, C.skinDark, x, -24 - h * 0.86, 6.4, 7.4); poly(g, SLATE, [[x - 7, -44], [x + 8, -45], [x + 8, -34], [x - 6, -33]]); line(g, "#e8e6d6", 1.2, [x - 4, -39], [x - 1, -36], [x + 5, -41]); } limb(g, C.woodDark, [[49, 3], [49, -88]], 5, 4); poly(g, CREAM_DARK, [[20, -90], [58, -92], [58, -76], [20, -74]]); for (let i = 0; i < 5; i++) line(g, "#2b1a10", 2, [25 + i * 6.4, -86], [26 + i * 6.4, -80]); },
};
export const flats = {
  tickets(g) { for (let i = 0; i < 12; i++) { const x = Math.sin(i * 2.4) * (12 + i * 2.8), y = Math.cos(i * 2.4) * (5 + i * 1.3); g.save(); g.translate(x, y); g.rotate(i * 1.7); g.fillStyle = [CREAM_DARK, RED, "#5f6a55"][i % 3]; g.fillRect(-4.4, -2.4, 8.8, 4.8); g.fillStyle = "rgba(20,10,6,.6)"; g.fillRect(-1, -2.4, 0.9, 4.8); g.restore(); } },
  hoops(g) { for (const [x, y, r] of [[-20, -4, 13], [8, 6, 11], [26, -9, 9]]) { g.strokeStyle = "#1b110b"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0, 0, TAU); g.stroke(); g.strokeStyle = x < 0 ? RED : GILT; g.lineWidth = 2; g.stroke(); } line(g, C.woodDark, 5, [8, 9], [8, -6]); },
  flags(g) { bunting(g, -46, -6, 44, 4, 9); },
  apples(g) { for (let i = 0; i < 7; i++) { const x = -30 + i * 10, y = Math.sin(i * 2.1) * 9; oval(g, "#170706", x, y + 1.6, 5.4, 4.4); oval(g, i % 3 ? RED : "#5e6a2c", x, y, 4.8); oval(g, "rgba(255,220,170,.5)", x + 1.6, y - 1.8, 1.3); line(g, C.woodLight, 1.6, [x, y - 4], [x + 4, y - 12]); } },
  ruts(g) { for (const o of [-8, 8]) { curve(g, "rgba(8,6,4,.6)", 5, [-54, o + 5], [-10, o - 2], [54, o + 6]); curve(g, "rgba(150,126,86,.16)", 1.6, [-54, o + 1.6], [-10, o - 5.4], [54, o + 2.6]); } },
  straw(g) { for (let i = 0; i < 30; i++) { const x = Math.sin(i * 2.4) * (8 + i * 1.3), y = Math.cos(i * 2.4) * (4 + i * 0.7), q = i * 1.3; line(g, i % 3 ? "#5f5130" : "#8b7844", 1.3, [x, y], [x + Math.cos(q) * 11, y + Math.sin(q) * 5]); } },
  bones: yardFlats.bones,
};

/** The deck of a roundabout, seen from above and lying down, with a stump where the middle was. */
export function deck(g) {
  oval(g, "rgba(5,3,2,.8)", 0, 5, 104, 96); oval(g, RED_DARK, 0, 1, 102, 94); oval(g, GILT, 0, -1, 99, 91); oval(g, C.woodDark, 0, -1, 95, 87);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, b = ((i + 1) / 24) * TAU; poly(g, i % 2 ? "#5b2019" : "#665a40", [[Math.cos(a) * 30, -1 + Math.sin(a) * 27], [Math.cos(a) * 93, -1 + Math.sin(a) * 85], [Math.cos(b) * 93, -1 + Math.sin(b) * 85], [Math.cos(b) * 30, -1 + Math.sin(b) * 27]]); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, x = Math.cos(a) * 68, y = -1 + Math.sin(a) * 62; oval(g, "#170d08", x, y + 1, 7, 6); oval(g, C.brassDark, x, y, 5.4, 4.6); oval(g, C.hole, x, y, 3, 2.6); }
  for (const k of [0.98, 0.64, 0.34]) { g.strokeStyle = "rgba(18,8,5,.7)"; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -1, 94 * k, 86 * k, 0, 0, TAU); g.stroke(); }
  oval(g, "#190f0a", 0, 0, 27, 24); oval(g, C.wood, 0, -2, 23, 20); oval(g, "#2a1a10", 0, -2, 13, 11); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; oval(g, C.brass, Math.cos(a) * 18, -2 + Math.sin(a) * 16, 1.8); }
  oval(g, "rgba(60,10,6,.4)", 38, -30, 21, 9, 0.6); oval(g, "rgba(60,10,6,.3)", -52, 26, 15, 7, -0.4);
}
