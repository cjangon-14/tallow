/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The Board School: who is still in it, what they left lying about, and the floor. Also the two who can go with you, and the One Before. */
import { TAU, C, blob, poly, oval, line, curve, limb, flesh, hand, teeth, flame, candle, pressedFace, gaunt, folds } from "./draw.js";
import { skull, bone, flats as yardFlats } from "./scenery.js";

const BLACK = "#1f1917", GOWN = "#3a313c", GOWN_LIGHT = "#6a5a68", CHALK = "#e8e6d6", SLATE = "#23302b", SLATE_LIGHT = "#33463e", PLUM = "#4a2230";
const legs = (g, p, y, w, col, boot, stride = 7) => { for (const d of [-1, 1]) { const s = Math.sin(p) * d * stride, up = Math.max(0, Math.cos(p) * d) * 3; limb(g, col, [[d * 3, y], [d * 3 + s * 0.4 + 1.5, y * 0.5], [d * 3 + s, -3 - up]], w, w * 0.8); blob(g, boot, [[d * 3 + s - 4, -up], [d * 3 + s - 3, -5 - up], [d * 3 + s + 3, -5 - up], [d * 3 + s + 9, -2 - up], [d * 3 + s + 8, 0.6 - up]]); } };

/** Thin, buttoned up to the chin, and holding the cane as if it were part of the arm. */
export function usher(g, { p, w, a }) {
  const b = Math.sin(p * 2) * 1.2, lean = 5 + a * 9 - w * 6;
  legs(g, p, -34, 6, "#241d1c", BLACK);
  curve(g, BLACK, 4, [-6, -46 + b], [-15, -30], [-13 + Math.sin(p) * 2, -14]); // coat tails
  blob(g, GOWN, [[-9, -30], [-11, -52 + b], [-7 + lean * 0.6, -74 + b], [6 + lean * 0.8, -75 + b], [10 + lean * 0.4, -52 + b], [8, -28], [0, -24]]);
  blob(g, GOWN_LIGHT, [[2, -32], [2 + lean * 0.4, -54 + b], [2 + lean * 0.7, -71 + b], [7 + lean * 0.7, -70 + b], [9 + lean * 0.4, -50 + b], [7, -32]]);
  folds(g, [[[-6 + lean * 0.5, -70 + b], [-8, -50], [-6, -28]], [[lean * 0.6, -66 + b], [-1, -48], [1, -27]], [[7 + lean * 0.6, -58 + b], [8, -44], [6, -29]]], 1.4); line(g, BLACK, 1.6, [1 + lean * 0.7, -72 + b], [4 + lean * 0.5, -58 + b], [2 + lean * 0.3, -46]);
  for (let i = 0; i < 5; i++) oval(g, C.brass, 4.5 + lean * (0.2 + i * 0.12), -36 - i * 7 + b, 1.2);
  // The far arm is folded behind the back, the way he was taught.
  limb(g, "#171213", [[-5 + lean * 0.6, -68 + b], [-13, -54], [-8, -44]], 5.5, 4.4);
  const x = 2 + lean, y = -84 + b;
  poly(g, "#cfc3a4", [[x - 6, y + 9], [x + 6, y + 9], [x + 5, y + 14], [x - 5, y + 14]]);
  blob(g, C.skinDark, [[x - 8, y + 6], [x - 9, y - 8], [x - 2, y - 14], [x + 7, y - 10], [x + 9, y], [x + 5, y + 10], [x - 3, y + 11]]);
  blob(g, C.skin, [[x - 3, y + 6], [x - 3, y - 7], [x + 3, y - 11], [x + 7, y - 7], [x + 8.5, y], [x + 5, y + 8]]);
  blob(g, C.hair, [[x - 9, y - 4], [x - 9, y - 13], [x, y - 17], [x + 8, y - 11], [x + 1, y - 10], [x - 5, y - 6], [x - 6, y + 6]]);
  gaunt(g, [[x + 2, y - 2.5, 2.2], [x + 7.2, y - 2.5, 1.6]], { cheeks: [[x - 0.4, y + 4, 2]], nose: [x + 5, y + 1.6, 1.1], cracks: [[[x + 4, y - 10], [x + 5, y - 8], [x + 4, y - 6.4]]] });
  oval(g, C.hole, x + 2, y - 2.5, 2.2, 2.7); oval(g, C.hole, x + 7.2, y - 2.5, 1.5, 2.4); oval(g, "#f0dca0", x + 2.4, y - 2.3, 0.7); oval(g, "#f0dca0", x + 7.2, y - 2.3, 0.6);
  // His mouth has been closed with thread.
  line(g, C.rawDark, 1.2, [x + 1.5, y + 5.4], [x + 7, y + 4.4]); for (let i = 0; i < 4; i++) line(g, "#1a0e0a", 0.7, [x + 2 + i * 1.5, y + 3.6], [x + 2.2 + i * 1.5, y + 6.8]);
  // The near arm, and the cane.
  const up = w * 26, out = a * 22, hx = 15 + out + lean * 0.5 - w * 9, hy = -46 - up + a * 8 + b;
  limb(g, GOWN, [[5 + lean * 0.7, -68 + b], [9 + out * 0.4 - w * 7, -56 - w * 16 + b], [hx, hy]], 6.6, 5); limb(g, GOWN_LIGHT, [[6 + lean * 0.7, -69 + b], [10 + out * 0.4 - w * 7, -57 - w * 16 + b], [hx, hy - 1]], 2.4, 2);
  line(g, "#cfc3a4", 3.2, [hx - 0.6, hy], [hx + 1.4, hy]);
  const q = -0.9 - w * 1.5 + a * 1.35, L = 38; line(g, "#2c1c10", 3, [hx - Math.cos(q) * 8, hy - Math.sin(q) * 8], [hx + Math.cos(q) * L, hy + Math.sin(q) * L]); line(g, "#9a7644", 1.3, [hx - Math.cos(q) * 7, hy - Math.sin(q) * 7 - 0.6], [hx + Math.cos(q) * L, hy + Math.sin(q) * L - 0.6]);
  oval(g, C.skin, hx + 1.6, hy, 3.6, 3.2); for (let i = 0; i < 3; i++) line(g, C.skinDark, 0.6, [hx + 0.2 + i * 1.6, hy - 2.4], [hx + 0.6 + i * 1.6, hy + 2]);
}

/** He keeps his back to you until he does not. */
export function dunce(g, { p, w, a }) {
  const front = a > 0.3 || w > 0.6, b = Math.sin(p * 2) * 1.2, j = w * 2.4 * Math.sin(p * 9);
  legs(g, p, -28, 7, "#2d2520", "#17110d", a ? 13 : 5);
  const lean = a * 14;
  blob(g, "#3b3026", [[-12, -22], [-14, -44 + b], [-9 + lean * 0.6, -62 + b], [8 + lean, -62 + b], [13 + lean * 0.4, -42 + b], [12, -21], [0, -17]]);
  blob(g, "#574737", [[2, -24], [4, -44 + b], [2 + lean * 0.8, -58 + b], [8 + lean * 0.9, -58 + b], [11 + lean * 0.4, -42 + b], [10, -24]]);
  if (!front) { line(g, "#241c15", 1.2, [0, -60 + b], [1, -22]); poly(g, "#cfc3a4", [[-7, -56 + b], [7, -57 + b], [6, -42 + b], [-6, -42 + b]]); g.strokeStyle = "#5e1712"; for (let i = 0; i < 3; i++) line(g, "#5e1712", 1.4, [-4, -53 + i * 4 + b], [4 - i, -53.5 + i * 4 + b]); }
  folds(g, [[[-8 + lean * 0.5, -58 + b], [-11, -40], [-9, -21]], [[8 + lean * 0.8, -56 + b], [10 + lean * 0.4, -40], [8, -22]]], 1.5); poly(g, "#4a4a3a", [[-9, -36], [-3, -37], [-3, -29], [-8, -28]]); for (let i = 0; i < 4; i++) line(g, C.linenMid, 0.6, [-9.4 + i * 2, -37.4], [-8.8 + i * 2, -35.4]);
  // His hands are held out behind him, palms up. They have been struck a good many times.
  for (const d of [-1, 1]) { const hx = front ? 18 + lean + d * 5 : d * 14, hy = front ? -46 + d * 5 : -30 + b; limb(g, "#33291f", [[d * 8 + lean * 0.7, -57 + b], [d * 13 + lean, -46 + b], [hx, hy]], 5.8, 4.6); hand(g, front ? C.skin : C.raw, hx, hy, front ? 0.1 + d * 0.2 : 1.5 - d * 0.35, 11, 5, 1.1, 1.6); }
  const x = 1 + lean * 1.1 + j, y = -72 + b;
  blob(g, C.skinDark, [[x - 10, y + 6], [x - 11, y - 6], [x, y - 14], [x + 11, y - 6], [x + 10, y + 6], [x, y + 12]]);
  if (front) {
    blob(g, C.skin, [[x - 7, y + 5], [x - 7, y - 6], [x + 1, y - 10], [x + 9, y - 5], [x + 9, y + 5], [x + 2, y + 11]]);
    gaunt(g, [], { cheeks: [[x - 6, y + 1, 1.8], [x + 9, y + 1, 1.5, -0.3]], cracks: [[[x - 5, y - 7], [x - 3.6, y - 5], [x - 4.6, y - 3]]] });
    // It has been worn quite smooth, except for the mouth.
    blob(g, C.hole, [[x - 5, y + 1], [x + 1, y - 4 - a * 3], [x + 8, y + 1], [x + 7, y + 8], [x + 1, y + 11 + a * 3], [x - 4, y + 8]]); teeth(g, x - 5, y + 0.4, x + 8, y + 0.4, 7, 4.4, 1); teeth(g, x + 7, y + 9, x - 4, y + 9, 6, 4, 0.9);
    for (const d of [-1, 1]) { line(g, C.rawDark, 1.4, [x + 1 + d * 5 - 2, y - 7], [x + 1 + d * 5 + 2, y - 6.4]); }
  } else { blob(g, C.skinMid, [[x - 7, y + 6], [x - 8, y - 4], [x, y - 9], [x + 8, y - 4], [x + 7, y + 6]]); for (let i = 0; i < 9; i++) curve(g, C.hair, 1.5, [x - 8 + i * 2, y - 9], [x - 9 + i * 2.2, y - 2], [x - 7 + i * 1.8, y + 5 + (i % 3) * 2]); }
  poly(g, "#8c8062", [[x - 11, y - 6], [x + 11, y - 7], [x + 4 + j, y - 42]]); poly(g, "#d6caa6", [[x - 3, y - 7], [x + 10, y - 7.6], [x + 4 + j, y - 40]]); curve(g, "#5b5143", 2.4, [x - 11, y - 6], [x, y - 3], [x + 11, y - 7]);
  g.save(); g.translate(x + 3, y - 17); g.rotate(-0.08); line(g, "#1a100c", 2, [-3.4, 5], [-3.4, -5], [0.4, -4.4], [2.4, 0], [0.4, 4.6], [-3.4, 5]); g.restore();
}

/** There was somebody in it. */
export function cloak(g, { p, w, a }) {
  const f = Math.sin(p) * 3, k = 1 + w * 0.25, y = -10 - w * 12 + a * 14 + Math.cos(p) * 2, o = a * 22, wide = 20 * k + a * 13;
  g.globalAlpha = 0.5; oval(g, "#050302", o * 0.5, 0, 17, 4); g.globalAlpha = 1;
  const hem = []; for (let i = 0; i <= 8; i++) hem.push([-wide + o + (i / 8) * wide * 2 + Math.sin(p + i) * 2, y + (i % 2 ? -5 : 3) + Math.sin(p * 1.3 + i * 1.7) * 3]);
  poly(g, "#231a1d", [[-11 + o, -62 + y * 0.6], [-17 + o * 0.8 - f, -36 + y * 0.5], ...hem, [17 + o + f, -36 + y * 0.5], [11 + o, -62 + y * 0.6], [o, -66 + y * 0.6]]);
  poly(g, PLUM, [[-1 + o, -62 + y * 0.6], [2 + o, -34 + y * 0.5], [4 + o, y - 6], [15 + o, y - 8], [14 + o + f, -36 + y * 0.5], [9 + o, -61 + y * 0.6]]);
  folds(g, [[[-9 + o, -58 + y * 0.6], [-14 + o, -36 + y * 0.5], [-wide * 0.72 + o, y - 4]], [[-4 + o, -30 + y * 0.4], [-7 + o, -20 + y * 0.5], [-wide * 0.35 + o, y - 3]], [[10 + o, -48 + y * 0.6], [12 + o, -30 + y * 0.5], [wide * 0.6 + o, y - 5]]], 2); for (const [x, q] of [[-10, 0.5], [9, 0.36], [-6, 0.26], [12, 0.62]]) oval(g, C.hole, x + o, -56 * q + y * 0.7, 1.4, 1.8);
  // Nothing at all inside, and it goes a long way back.
  blob(g, C.hole, [[-8 + o, -58 + y * 0.6], [-5 + o, -26 + y * 0.4 - w * 8], [4 + o, -26 + y * 0.4 - w * 8], [9 + o, -58 + y * 0.6], [0 + o, -69 + y * 0.6]]);
  curve(g, "#7d6a4c", 5, [-11 + o, -62 + y * 0.6], [o, -72 + y * 0.6], [12 + o, -62 + y * 0.6]); curve(g, "#a48e66", 1.8, [-9 + o, -64 + y * 0.6], [o, -73 + y * 0.6], [11 + o, -64 + y * 0.6]);
  for (const [x, z] of [[-3, 1], [4, 0.8]]) oval(g, "#f0dca0", x + o, -54 + y * 0.6, 1.5 * z, 1.9 * z);
  for (let i = 0; i < 4; i++) oval(g, C.brass, 8 + o + i * 0.7, -46 + y * 0.55 + i * 9, 1.6);
  // Sleeves, and a mitten on a string at the end of each.
  for (const d of [-1, 1]) { const u = w * 30, sx = d * (22 * k) + o * 1.3, sy = -40 + y * 0.5 - u + a * 18; limb(g, d < 0 ? "#1c1417" : PLUM, [[d * 10 + o, -58 + y * 0.6], [d * 18 + o, -52 + y * 0.5 - u * 0.6], [sx, sy]], 8, 9); oval(g, C.hole, sx, sy, 4, 3.4); const m = sy + 11 + Math.sin(p + d) * 2; line(g, "#b3a68a", 0.9, [sx, sy], [sx + d * 2, m]); blob(g, "#8a3226", [[sx + d * 2 - 4, m], [sx + d * 2 - 4, m + 8], [sx + d * 2 + 1, m + 10], [sx + d * 2 + 4, m + 6], [sx + d * 2 + 3, m]]); oval(g, "#8a3226", sx + d * 6, m + 3, 2.4, 1.7); }
  curve(g, "#7d6a4c", 1.6, [o, -72 + y * 0.6], [2 + o, -82 + y * 0.6], [7 + o, -80 + y * 0.6]); // the loop it hung by
}

/**
 * He is as tall as the door, in a gown and a square cap, with a cane in one hand and the register in the other.
 * m: the register open, the bell up. n: writing.
 */
export function headmaster(g, { p, w, a, m = 0, n = 0 }) {
  const b = Math.sin(p) * 2.4, lean = a * 22 - w * 12, H = -168 + b;
  for (const d of [-1, 1]) { const s = Math.sin(p) * d * 11; limb(g, "#0f0c0c", [[d * 9, -60], [d * 11 + s * 0.5, -30], [d * 11 + s, -6]], 13, 10); blob(g, "#0c0909", [[d * 11 + s - 9, 1], [d * 11 + s - 7, -10], [d * 11 + s + 6, -10], [d * 11 + s + 20, -4], [d * 11 + s + 17, 2]]); }
  // The gown, with a great many small hands holding on to the hem.
  const sway = Math.sin(p) * 5, hem = []; for (let i = 0; i <= 12; i++) hem.push([-52 + i * 8.6 + sway * (i < 6 ? 1 : 0.3), -10 + (i % 2 ? -9 : 0) + Math.sin(i * 2.1 + p) * 3]);
  poly(g, "#231c26", [[-20 + lean * 0.7, H + 28], [-46, -84], [-50 + sway, -14], ...hem, [48, -84], [22 + lean * 0.8, H + 26]]);
  poly(g, GOWN, [[-10 + lean * 0.7, H + 30], [-20, -80], [-22 + sway, -18], [36, -20], [38, -82], [20 + lean * 0.8, H + 28]]);
  poly(g, GOWN_LIGHT, [[14 + lean * 0.8, H + 34], [22, -84], [24, -22], [31, -22], [33, -84], [20 + lean * 0.8, H + 32]]);
  for (const [x, y, q] of [[-42, -20, -1.2], [-30, -16, -1.6], [-16, -14, -1.4], [10, -15, -1.7], [26, -17, -1.3], [40, -22, -1.9]]) hand(g, "#8d8268", x + sway * 0.6, y + 4, q, 11, 4, 1, 1.5);
  folds(g, [[[-18 + lean * 0.7, H + 40], [-38, -84], [-42 + sway, -26]], [[-9 + lean * 0.6, H + 44], [-18, -80], [-20 + sway, -24]], [[18 + lean * 0.8, H + 42], [30, -84], [33, -28]], [[21 + lean * 0.8, H + 50], [40, -84], [44, -30]]], 2.6);
  // Waistcoat, and a chain with a child's tooth for each term.
  blob(g, "#2c2320", [[-9 + lean * 0.6, H + 36], [-8, -88], [8, -78], [22, -88], [18 + lean * 0.7, H + 36]]); for (let i = 0; i < 6; i++) oval(g, C.brass, 6 + lean * (0.6 - i * 0.1), H + 46 + i * 9, 1.8); curve(g, C.brass, 1.4, [-6, -98], [6, -88], [19, -99]); for (let i = 0; i < 6; i++) poly(g, C.tooth, [[-3 + i * 4, -94 + Math.sin(i * 0.63) * 5], [0 + i * 4, -94 + Math.sin(i * 0.63) * 5], [-1.5 + i * 4, -88 + Math.sin(i * 0.63) * 5]]);
  // The far arm has the register.
  const rx = -34 - m * 4 + n * 40, ry = -92 - m * 34 - n * 16 + b;
  limb(g, "#231c26", [[-16 + lean * 0.7, H + 38], [-38 + n * 16, -118 - m * 10], [rx, ry]], 15, 11); hand(g, C.skin, rx, ry, n ? -0.2 : -2.4, 19, 5, 1.1, 2.6);
  g.save(); g.translate(rx - 6, ry - 12); g.rotate(-0.25 + m * 0.2);
  if (m > 0.3) { poly(g, "#3d1713", [[-26, -13], [0, -7], [26, -14], [27, 13], [0, 19], [-27, 14]]); poly(g, "#e0d3ab", [[-23, -11], [0, -5], [0, 15], [-24, 11]]); poly(g, "#cfc095", [[23, -12], [0, -5], [0, 15], [24, 10]]); for (let i = 0; i < 5; i++) { line(g, "#4a392e", 0.9, [-20, -6 + i * 3.4], [-4, -2 + i * 3.4]); line(g, "#8a1f14", 1.2, [5, -2 + i * 3.4], [9 + (i % 2) * 6, -4 + i * 3.4]); } }
  else { poly(g, "#1f0c0a", [[-15, -19], [13, -21], [15, 17], [-14, 19]]); poly(g, "#5e1f17", [[-12, -17], [11, -19], [13, 14], [-11, 16]]); poly(g, "#cfc095", [[-6, -10], [7, -11], [7, -3], [-6, -2]]); }
  g.restore();
  // Collar, neck and a head that has to stoop.
  const x = 6 + lean, y = H + 4; flesh(g, [[4 + lean * 0.8, H + 34], [x, y + 16]], 11, 9);
  poly(g, "#d9cfae", [[x - 12, y + 22], [x - 2, y + 30], [x + 4, y + 24], [x + 12, y + 30], [x + 15, y + 20], [x + 2, y + 15]]); poly(g, "#d9cfae", [[x, y + 27], [x - 5, y + 46], [x + 1, y + 45], [x + 3, y + 28]]); poly(g, "#d9cfae", [[x + 5, y + 27], [x + 5, y + 45], [x + 11, y + 46], [x + 8, y + 27]]);
  blob(g, C.skinDark, [[x - 15, y + 8], [x - 17, y - 12], [x - 6, y - 24], [x + 12, y - 20], [x + 18, y - 4], [x + 12, y + 18], [x, y + 25], [x - 9, y + 19]]);
  blob(g, C.skin, [[x - 6, y + 9], [x - 6, y - 12], [x + 3, y - 20], [x + 13, y - 15], [x + 17, y - 2], [x + 11, y + 15], [x + 1, y + 21]]);
  blob(g, C.skinMid, [[x + 6, y - 6], [x + 12, y - 5], [x + 21, y + 3], [x + 10, y + 5]]); // nose
  gaunt(g, [[x, y - 6, 4.8], [x + 12.5, y - 6, 4]], { cheeks: [[x - 6, y + 9, 3.4], [x + 14, y + 9, 2.4, -0.3]] });
  for (const [u, z] of [[0, 1], [12.5, 0.8]]) { oval(g, C.hole, x + u, y - 6, 5 * z, 5.6); oval(g, "#ffe7a4", x + u + 0.6, y - 5.4, 1.7 * z, 1.9); g.strokeStyle = C.brass; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x + u, y - 6, 6.6 * z, 7, 0, 0, TAU); g.stroke(); }
  line(g, C.brass, 1.4, [x + 6, y - 7], [x + 8, y - 7]); curve(g, C.brass, 1.2, [x - 6, y - 7], [x - 12, y - 9], [x - 16, y - 6]);
  // The mouth opens downwards for as long as he likes.
  const o = 5 + a * 10 + m * 15; blob(g, C.hole, [[x - 2, y + 8], [x + 6, y + 6.4], [x + 14, y + 8], [x + 13, y + 9 + o], [x + 6, y + 11 + o], [x, y + 9 + o]]); teeth(g, x - 1, y + 8, x + 13, y + 7.6, 9, 4.6, 0.9); if (m) teeth(g, x + 12, y + 9 + o, x, y + 9 + o, 7, 4.6, 0.9);
  for (const d of [0, 1]) curve(g, "#b9b19a", 4 - d, [x - 10 + d * 3, y - 8], [x - 16 + d, y + 6], [x - 13 + d * 4, y + 20]); // whiskers
  // Square cap. The tassel is hair.
  blob(g, BLACK, [[x - 17, y - 12], [x - 15, y - 25], [x + 14, y - 24], [x + 17, y - 11], [x + 2, y - 15]]); poly(g, "#2a2228", [[x - 30, y - 25], [x + 2, y - 36], [x + 32, y - 25], [x + 1, y - 15]]); poly(g, "#5a4c54", [[x - 25, y - 25.5], [x + 2, y - 34], [x + 28, y - 25.4], [x + 1, y - 29]]); curve(g, C.rawDark, 2.4, [x + 1, y - 27], [x + 20, y - 26], [x + 26, y - 12], [x + 25 + Math.sin(p) * 3, y - 2]);
  // The near arm: a cane twice as long as anybody needs, chalk, or the bell.
  const hx = 40 + a * 34 - w * 16 + lean * 0.4 + n * 8, hy = -104 - w * 54 + a * 26 - m * 44 - n * 50 + b;
  limb(g, "#231c26", [[20 + lean * 0.8, H + 38], [40 + lean * 0.5 - w * 6, -120 - w * 26 - m * 16 - n * 14], [hx, hy]], 16, 12); limb(g, GOWN_LIGHT, [[21 + lean * 0.8, H + 36], [41 + lean * 0.5 - w * 6, -122 - w * 26 - m * 16 - n * 14], [hx, hy - 2]], 5, 4); poly(g, "#d9cfae", [[hx - 5, hy - 6], [hx + 4, hy - 6], [hx + 5, hy + 5], [hx - 4, hy + 6]]);
  if (m > 0.3) { line(g, C.woodDark, 5, [hx + 4, hy - 2], [hx + 5, hy - 20]); blob(g, C.brassDark, [[hx - 5, hy - 18], [hx - 7, hy - 34], [hx - 14, hy - 42], [hx + 24, hy - 42], [hx + 17, hy - 34], [hx + 15, hy - 18]]); blob(g, C.brassLight, [[hx + 5, hy - 20], [hx + 5, hy - 34], [hx + 4, hy - 40], [hx + 17, hy - 40], [hx + 12, hy - 32], [hx + 11, hy - 20]]); oval(g, C.raw, hx + 5, hy - 44, 3.4, 4.6); }
  else if (n) line(g, CHALK, 4, [hx + 9, hy - 5], [hx + 19, hy - 13]);
  else { const q = -0.75 - w * 1.4 + a * 1.25, L = 92; line(g, "#24160c", 5, [hx - Math.cos(q) * 16, hy - Math.sin(q) * 16], [hx + Math.cos(q) * L, hy + Math.sin(q) * L]); line(g, "#a07c48", 2, [hx - Math.cos(q) * 15, hy - Math.sin(q) * 15 - 1], [hx + Math.cos(q) * L, hy + Math.sin(q) * L - 1]); for (let i = 0; i < 6; i++) oval(g, C.rawDark, hx + Math.cos(q) * (30 + i * 11), hy + Math.sin(q) * (30 + i * 11), 1.9); }
  oval(g, C.skinDark, hx + 3, hy, 8, 6.6); for (let i = 0; i < 4; i++) line(g, C.skin, 3.2, [hx - 1 + i * 3.2, hy - 5], [hx + 0.6 + i * 3.2, hy + 4 - i * 0.5]);
}

/** Whoever had the lamp before you. The coat is the same as yours, and there is nothing at all in the lantern. */
export function before(g, { p, a }) {
  const s = Math.sin(p), b = Math.abs(s) * 2;
  g.globalAlpha = 0.55; blob(g, "#030204", [[-34, 3], [-14, -8], [16, -8], [36, 3], [10, 9], [-16, 9]]); g.globalAlpha = 1;
  for (const d of [-1, 1]) limb(g, "#07060a", [[d * 4, -40], [d * 5 + s * d * 6, -20], [d * 5 + s * d * 12, -1]], 7, 5);
  const hem = []; for (let i = 0; i <= 10; i++) hem.push([-22 + i * 4.3 + Math.sin(p + i) * 1.6, -14 + (i % 2 ? -10 : 0) + Math.sin(i * 3) * 3]);
  poly(g, "#050408", [[-9, -96 - b], [-20, -58], [-25, -20], ...hem, [19, -58], [12, -96 - b]]); poly(g, "#17151d", [[2, -94 - b], [6, -56], [8, -22], [15, -22], [16, -58], [9, -94 - b]]);
  folds(g, [[[-8, -90 - b], [-15, -56], [-18, -22]], [[0, -90 - b], [-3, -56], [-5, -22]], [[9, -88 - b], [13, -56], [13, -24]]], 1.8, "rgba(150,150,176,0.16)");
  // It is much too tall, and it has to lean down to look at you.
  blob(g, "#050408", [[-13, -96 - b], [-15, -114 - b], [-2, -127 - b], [15, -119 - b], [19, -104 - b], [10, -92 - b]]);
  blob(g, "#8d8a92", [[-1, -98 - b], [-2, -112 - b], [6, -119 - b], [14, -112 - b], [15, -101 - b], [8, -93 - b]]); blob(g, "#bdbac0", [[4, -98 - b], [4, -111 - b], [9, -115 - b], [13, -109 - b], [13, -101 - b], [8, -96 - b]]);
  // Two burnt wicks where its eyes were, and a mouth full of soot.
  for (const x of [3.6, 11]) { oval(g, "#040306", x, -108 - b, 2.9, 4.2); line(g, "#1b181f", 1, [x, -104 - b], [x + 0.4, -95 - b]); oval(g, "#d9ecff", x + 0.2, -108 - b, 0.9, 1.1); } blob(g, "#040306", [[4, -101 - b], [8, -103 - b], [12, -101 - b], [11, -90 - b], [8, -87 - b], [5, -90 - b]]);
  for (const [x, l] of [[-10, 46], [-5, 30], [14, 36], [18, 22]]) curve(g, "#050408", 2.4, [x, -100 - b], [x + s * 3, -100 + l * 0.6 - b], [x - 3 + s * 5, -100 + l - b]);
  // One arm hanging nearly to the ground, the other held out with the lamp.
  limb(g, "#07060a", [[-9, -90 - b], [-21, -62], [-19 + s * 4, -34]], 6.5, 4); hand(g, "#8d8a92", -19 + s * 4, -34, 1.7, 20, 5, 0.8, 1.7);
  const lx = 31, ly = -70 - b; limb(g, "#07060a", [[9, -90 - b], [21, -84 - b], [lx, ly]], 6.5, 4.4); hand(g, "#8d8a92", lx - 1, ly - 1, 0.6, 9, 4, 1, 1.7);
  g.save(); g.translate(lx + 2, ly + 2); g.rotate(s * 0.12); curve(g, "#2b2a31", 1.8, [-6, 12], [-5, 1], [0, -2], [5, 1], [6, 12]); poly(g, "#121117", [[-7, 13], [0, 7], [7, 13]]); poly(g, "#121117", [[-8, 13], [8, 13], [9, 34], [-9, 34]]); poly(g, "#010102", [[-5.6, 15], [5.6, 15], [6.4, 31], [-6.4, 31]]); line(g, "#3a3943", 1.1, [-7.4, 14], [-8.4, 33]); line(g, "#3a3943", 1.1, [7.4, 14], [8.4, 33]); g.restore();
}

/** Button. One ear, one good eye, and somebody's school scarf. */
export function dog(g, { p, w = 0, a = 0, sit = 0, dig = 0 }) {
  const s = Math.sin(p), b = Math.abs(Math.cos(p)) * (sit ? 0.4 : 1.6), nose = dig * 9, D = "#3a2a1c", M = "#6d5136", L = "#a07f56";
  for (const [x, d] of [[-10, 1], [9, -1]]) limb(g, "#251a11", [[x, -13], [x + d * s * 3, -7], [x + d * s * 7 + dig * Math.sin(p * 2) * 5, -1]], 4.6, 3.4);
  curve(g, D, 4.6, [-13, -18 - b], [-22, -24 - b], [-23, -34 + Math.sin(p * 2) * 4]); curve(g, L, 1.6, [-14, -19 - b], [-22, -25 - b], [-23, -33 + Math.sin(p * 2) * 4]);
  blob(g, D, [[-16, -10 - b], [-17, -20 - b], [-6, -25 - b], [9, -25 - b + nose * 0.6], [15, -18 - b + nose], [12, -9 - b], [0, -8 - b]]); blob(g, M, [[-10, -13 - b], [-10, -21 - b], [0, -23 - b], [10, -22 - b + nose * 0.6], [13, -16 - b + nose], [4, -12 - b]]);
  for (let i = 0; i < 6; i++) line(g, "#251a11", 1, [-9 + i * 3.4, -20 - b], [-10 + i * 3.4, -14 - b]); // ribs
  for (const [x, d] of [[-7, -1], [12, 1]]) { limb(g, M, [[x, -13], [x + d * s * 3.4, -7], [x + d * s * 8 + dig * Math.cos(p * 2) * 6, -1]], 4.8, 3.6); oval(g, L, x + d * s * 8 + 1.6 + dig * Math.cos(p * 2) * 6, -0.8, 3, 1.7); }
  const x = 18 + a * 6, y = -27 - b + nose * 1.9 - w * 2;
  curve(g, "#8a2a1e", 5.6, [9, -26 - b + nose * 0.7], [13, -19 - b + nose], [18, -22 - b + nose]); curve(g, "#d9b56a", 1.4, [9, -27 - b + nose * 0.7], [13, -20.6 - b + nose], [18, -23 - b + nose]); poly(g, "#8a2a1e", [[11, -20 - b + nose], [8, -9 - b + nose + s], [14, -10 - b + nose + s], [15, -20 - b + nose]]);
  blob(g, D, [[x - 9, y + 4], [x - 9, y - 6], [x, y - 9], [x + 6, y - 5], [x + 19, y - 1.6], [x + 19, y + 4], [x + 4, y + 7]]); blob(g, M, [[x - 6, y + 2], [x - 6, y - 5], [x + 1, y - 7.6], [x + 7, y - 4], [x + 18, y - 1], [x + 10, y + 3]]); blob(g, L, [[x + 6, y - 1.6], [x + 17, y - 1], [x + 18, y + 2.4], [x + 6, y + 3.4]]);
  // One ear hangs down. The other is mostly missing.
  oval(g, "#0b0706", x + 18, y - 1, 2.3, 1.9); blob(g, "#251a11", [[x - 1, y - 8], [x - 7, y - 11], [x - 13, y - 2], [x - 11, y + 8], [x - 6, y + 7], [x - 4, y - 2]]); blob(g, D, [[x - 3, y - 7], [x - 7, y - 9], [x - 11, y - 1], [x - 9, y + 5], [x - 7, y + 3]]); poly(g, D, [[x + 1, y - 8], [x + 2.4, y - 12], [x + 5, y - 7]]);
  oval(g, C.hole, x + 4, y - 3.6, 1.9); oval(g, "#ffe7a4", x + 4.4, y - 3.8, 0.9); if (a) { blob(g, C.hole, [[x + 3, y + 3], [x + 13, y + 2], [x + 11, y + 8], [x + 4, y + 7]]); teeth(g, x + 4, y + 3, x + 13, y + 2.4, 5, 3, 0.7); } else line(g, "#251a11", 1, [x + 4, y + 4], [x + 12, y + 2.6]);
}

/** Wren. A coat that was meant for somebody older, a slate on a string, and a lantern held up in both hands. */
export function child(g, { p, w = 0 }) {
  const s = Math.sin(p), b = Math.abs(Math.cos(p)) * 1.5;
  for (const d of [-1, 1]) { line(g, "#cfc3a4", 3.4, [d * 3, -13], [d * 3 + s * d * 5, -4]); blob(g, "#17110d", [[d * 3 + s * d * 5 - 3, 0], [d * 3 + s * d * 5 - 2.4, -5], [d * 3 + s * d * 5 + 2.4, -5], [d * 3 + s * d * 5 + 7, -1.4], [d * 3 + s * d * 5 + 6, 0.6]]); }
  blob(g, "#26333a", [[-11, -10 - b], [-9, -26 - b], [-5, -36 - b], [6, -36 - b], [9, -26 - b], [11, -10 - b], [0, -7 - b]]); blob(g, "#466069", [[2, -11 - b], [3, -26 - b], [2, -34 - b], [6, -34 - b], [8, -26 - b], [9, -11 - b]]); for (let i = 0; i < 3; i++) oval(g, C.brass, 4, -16 - i * 6 - b, 1.2);
  line(g, "#8d7a52", 1.1, [-5, -35 - b], [-8, -19 - b]); poly(g, C.woodDark, [[-15, -22 - b], [-3, -24 - b], [-1, -11 - b], [-13, -9 - b]]); poly(g, SLATE, [[-13, -20.4 - b], [-4.6, -21.8 - b], [-3, -12.6 - b], [-11.6, -11 - b]]); line(g, CHALK, 1, [-11, -17 - b], [-8, -13 - b], [-5.4, -19 - b]);
  curve(g, "#9c3322", 4.6, [-6, -37 - b], [1, -33 - b], [8, -37 - b]);
  const x = 1, y = -46 - b; blob(g, C.skinDark, [[x - 9, y + 4], [x - 10, y - 6], [x, y - 12], [x + 9, y - 6], [x + 9, y + 4], [x, y + 10]]); blob(g, "#d8c4a0", [[x - 3, y + 4], [x - 3, y - 5], [x + 3, y - 9], [x + 9, y - 5], [x + 8.6, y + 3], [x + 3, y + 9]]);
  // Hair cut with the wrong scissors, under a knitted hat.
  for (let i = 0; i < 6; i++) curve(g, "#3a2417", 2.6, [x - 8 + i * 0.6, y - 6 + i], [x - 11 + i * 0.4, y + 2 + i], [x - 9 + i * 0.7, y + 8 + (i % 2) * 3]); blob(g, "#6d5136", [[x - 11, y - 3], [x - 10, y - 13], [x, y - 18], [x + 9, y - 13], [x + 11, y - 5], [x, y - 7]]); curve(g, "#a07f56", 2.6, [x - 10, y - 5], [x, y - 8.6], [x + 10, y - 6]); oval(g, "#a07f56", x - 1, y - 18, 3);
  for (const u of [1.6, 7]) { oval(g, "#0b0706", x + u, y - 1.4, 1.9, 2.3); oval(g, "#fff0bd", x + u + 0.5, y - 2, 0.75); } line(g, C.rawDark, 1, [x + 3, y + 4.6], [x + 6, y + 4.4]); oval(g, "rgba(168,70,50,.45)", x + 0.4, y + 2.4, 1.8, 1.2);
  // Both arms go to the lantern, and it is held out in front, not swung.
  const lx = 17, ly = -38 - b - w * 6; g.save(); g.translate(lx, ly); curve(g, C.iron, 1.5, [-4, 7], [-3.6, 0.6], [0, -1.6], [3.6, 0.6], [4, 7]); poly(g, C.ironDark, [[-5.6, 9], [0, 4], [5.6, 9]]); poly(g, "#f0a640", [[-5, 9], [5, 9], [6, 23], [-6, 23]]); poly(g, C.hot, [[-2.6, 13], [2.6, 13], [3.4, 21], [-3.4, 21]]); flame(g, 0, 21, 8); for (const u of [-5.4, 0, 5.4]) line(g, C.ironDark, 1.2, [u, 9], [u * 1.1, 23]); poly(g, C.ironDark, [[-7, 22.6], [7, 22.6], [6, 26], [-6, 26]]); g.restore();
  limb(g, "#1c272d", [[-4, -33 - b], [5, -29 - b], [lx - 2.4, ly + 1]], 5, 4); limb(g, "#466069", [[5, -33 - b], [11, -31 - b], [lx + 1, ly]], 4.6, 3.8); oval(g, "#8a3226", lx - 1.6, ly, 2.8, 2.5); oval(g, "#a8402e", lx + 1.6, ly - 0.4, 2.8, 2.5);
}

const shadowed = (g, w) => oval(g, "#0a0807", 0, 2, w, w * 0.18);
const desk = (g, x, y, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); for (const u of [-20, 18]) { line(g, C.ironDark, 3.4, [u, 0], [u + 3, -22]); line(g, C.ironDark, 3, [u - 5, 1], [u + 6, 1]); } poly(g, C.woodDark, [[-27, -21], [-23, -33], [25, -35], [27, -23]]); poly(g, C.wood, [[-24, -23], [-21, -31.6], [23, -33.6], [24.6, -25]]); line(g, C.woodDark, 1, [-22, -27], [24, -29]); oval(g, "#070303", 17, -31.6, 3, 1.4); g.restore(); };
export const props = {
  // The same line, a hundred times. The writing gets smaller towards the bottom.
  board(g) { shadowed(g, 50); for (const x of [-40, 40]) { limb(g, C.woodDark, [[x * 1.12, 3], [x * 0.9, -104]], 6, 5); line(g, C.wood, 1.6, [x * 1.12 + 1.6, 1], [x * 0.9 + 1.4, -103]); } g.fillStyle = C.woodDark; g.fillRect(-52, -104, 104, 70); g.fillStyle = C.wood; g.fillRect(-49, -101, 98, 64); g.fillStyle = SLATE; g.fillRect(-45, -97, 90, 56); g.fillStyle = SLATE_LIGHT; g.fillRect(-45, -97, 90, 9); for (let y = 0; y < 8; y++) { const h = 4.4 - y * 0.35; let x = -40; for (let i = 0; i < 7; i++) { const w = 6 + ((i * 5 + y * 3) % 7); curve(g, `rgba(232,230,214,${0.85 - y * 0.05})`, 1, [x, -90 + y * 6.3], [x + w * 0.3, -90 + y * 6.3 - h], [x + w * 0.6, -90 + y * 6.3 + h * 0.4], [x + w, -90 + y * 6.3 - 1]); x += w + 3; if (x > 36) break; } } hand(g, C.skinMid, 44, -52, 2.6, 13, 5, 1, 1.7); g.fillStyle = C.wood; g.fillRect(-46, -39, 92, 4); line(g, CHALK, 2, [-30, -41], [-22, -41]); },
  // Pushed together against something.
  desks(g) { shadowed(g, 50); desk(g, -16, -2, 1.1); desk(g, 18, 2); g.save(); g.translate(2, -34); g.rotate(2.86); desk(g, 0, 0, 0.9); g.restore(); line(g, C.ironDark, 3, [-14, -62], [-18, -40]); flesh(g, [[4, -10], [12, -3], [27, 0]], 4, 3); hand(g, C.skin, 27, 0, 0.1, 12, 5, 0.9, 1.6); },
  // Eleven coats and twelve pegs.
  pegs(g) { shadowed(g, 48); for (const x of [-48, 48]) { limb(g, C.woodDark, [[x, 4], [x, -96]], 7, 6); line(g, C.wood, 1.6, [x + 1.8, 2], [x + 1.6, -95]); } g.fillStyle = C.woodDark; g.fillRect(-52, -98, 104, 11); g.fillStyle = C.wood; g.fillRect(-52, -98, 104, 4); const cols = ["#2d3338", "#4a2230", "#3b3026", "#26333a", "#4d3b22", "#2c2320"]; for (let i = 0; i < 7; i++) { const x = -40 + i * 13.4; line(g, C.brass, 2.2, [x, -89], [x + 1, -84]); if (i === 4) continue; const c = cols[i % 6], l = 40 + ((i * 13) % 14); poly(g, c, [[x - 4, -84], [x - 9, -74], [x - 10, -84 + l], [x - 4, -81 + l], [x + 1, -84 + l], [x + 6, -80 + l], [x + 9, -84 + l], [x + 8, -74], [x + 4, -84]]); line(g, "rgba(220,200,160,.25)", 1.4, [x + 4, -78], [x + 5, -86 + l]); } oval(g, "#e8d9a0", -13, -68, 1.3); oval(g, "#e8d9a0", -9, -68, 1.3); },
  // Nobody has moved the beads. They have moved.
  abacus(g) { shadowed(g, 34); for (const x of [-32, 30]) { limb(g, C.woodDark, [[x, 4], [x * 0.94, -76]], 7, 6); line(g, C.wood, 1.8, [x + 1.6, 2], [x * 0.94 + 1.6, -75]); } for (const y of [-76, -12]) { line(g, C.woodDark, 6, [-34, y], [33, y]); line(g, C.wood, 1.8, [-33, y - 1.6], [32, y - 1.6]); } for (let r = 0; r < 5; r++) { const y = -65 + r * 11.5; line(g, C.iron, 1.3, [-29, y], [28, y]); for (let i = 0; i < 6; i++) { const x = -24 + i * 6.6 + (i > r ? 14 : 0); if (r === 2 && i > 1) skull(g, x, y + 4, 0.44, 0, C.tooth); else { oval(g, "#1a0f0b", x, y, 3.8, 5); oval(g, ["#7a2a1e", "#8a6a34", "#3f5a56", "#7a2a1e", "#6b6259"][r], x + 0.5, y - 0.6, 2.9, 4); } } } },
  // It is still warm. That is not coal.
  stove(g) { shadowed(g, 32); for (const x of [-16, 14]) line(g, C.ironDark, 5, [x, 3], [x * 0.9, -10]); limb(g, C.ironDark, [[6, -58], [6, -96], [20, -112]], 10, 10); line(g, C.iron, 2, [8, -60], [8, -95]); blob(g, "#1f1a18", [[-22, -8], [-25, -34], [-18, -60], [18, -60], [25, -34], [22, -8]]); blob(g, C.ironDark, [[2, -10], [4, -34], [2, -57], [15, -57], [21, -34], [18, -10]]); oval(g, "#1f1a18", 0, -60, 23, 6); oval(g, C.iron, 0, -61.4, 19, 4); blob(g, C.hole, [[-13, -17], [-14, -34], [0, -42], [12, -34], [11, -17]]); for (const x of [-6, 0, 6]) flame(g, x, -18, 13, x * 0.1); teeth(g, -12, -34, 11, -34, 7, 5, 1.2); line(g, C.linenMid, 3, [-10, -14], [-24, -4]); line(g, C.linen, 2.6, [4, -13], [17, 2]); oval(g, C.linenMid, -25, -3, 3); oval(g, C.linen, 18, 3, 3); },
  // It goes on for one more country than it should.
  globe(g) { shadowed(g, 26); limb(g, C.woodDark, [[0, 2], [0, -34]], 7, 5); for (const x of [-18, 0, 18]) limb(g, C.woodDark, [[0, -8], [x, 3]], 5, 4); line(g, C.wood, 1.8, [1.6, -4], [1.6, -33]); oval(g, "#151b1a", 0, -58, 27); oval(g, "#33524e", 1, -59, 24); blob(g, "#8a7348", [[-16, -70], [-4, -78], [4, -68], [-4, -58], [-14, -60]]); blob(g, "#8a7348", [[4, -56], [16, -62], [20, -50], [10, -40], [4, -46]]); blob(g, "#6d1c14", [[-14, -52], [-4, -52], [-2, -44], [-10, -40]]); g.strokeStyle = C.brass; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -58, 30, 30, 0, -2.2, 1.3); g.stroke(); oval(g, C.hole, 10, -51, 2.6, 3.2); oval(g, "#e8d9a0", 10.5, -51, 1); oval(g, C.hole, -9, -66, 2.4, 3); oval(g, "#e8d9a0", -8.6, -66, 0.9); },
  // Somebody has been standing in this corner for years.
  corner(g) { shadowed(g, 40); poly(g, "#2c2521", [[-44, 2], [-44, -92], [0, -108], [0, -4]]); poly(g, "#473b33", [[0, -4], [0, -108], [42, -94], [42, 2]]); for (let i = 1; i < 6; i++) { line(g, "#1b1512", 1.4, [-44, 2 - i * 17], [0, -4 - i * 18]); line(g, "#1b1512", 1.4, [0, -4 - i * 18], [42, 2 - i * 17]); } poly(g, "#1b1512", [[-46, -90], [0, -107], [44, -92], [44, -98], [0, -114], [-46, -97]]); g.save(); g.translate(0, 4); dunce(g, { p: 0.4, w: 0, a: 0 }); g.restore(); for (let i = 0; i < 9; i++) line(g, CHALK, 1.3, [22 + (i % 5) * 3.4, -70 + Math.floor(i / 5) * 12], [22 + (i % 5) * 3.4, -62 + Math.floor(i / 5) * 12]); line(g, CHALK, 1.2, [20, -62], [37, -70]); },
  // The bell for four o'clock. The rope has been cut short, so that they could not reach it.
  bellpost(g) { shadowed(g, 24); limb(g, C.woodDark, [[-6, 4], [-8, -104]], 9, 7); line(g, C.wood, 2, [-3.6, 2], [-5.6, -102]); limb(g, C.woodDark, [[-8, -100], [26, -104]], 6, 5); line(g, C.woodDark, 4, [-7, -74], [12, -101]); blob(g, C.brassDark, [[8, -82], [13, -99], [27, -99], [32, -82], [36, -77], [4, -77]]); blob(g, C.brassLight, [[20, -80], [21, -97], [26, -97], [29, -82], [32, -78]]); oval(g, C.ironDark, 20, -74, 3.4, 4); line(g, "#a8977a", 2, [20, -72], [21, -55]); for (const u of [-2, 1, 3]) line(g, "#a8977a", 1, [21, -55], [21 + u, -49]); hand(g, "#8d8268", 12, -30, -1.2, 15, 5, 0.9, 1.5); flesh(g, [[4, 2], [6, -14], [12, -30]], 4, 2.6); },
};
export const flats = {
  slates(g) { for (const [x, y, q] of [[-18, -4, 0.3], [12, 4, -0.5], [28, -14, 0.9]]) { g.save(); g.translate(x, y); g.rotate(q); poly(g, C.woodDark, [[-13, -9], [13, -9], [13, 9], [-13, 9]]); poly(g, SLATE, [[-10.6, -6.8], [10.6, -6.8], [10.6, 6.8], [-10.6, 6.8]]); curve(g, CHALK, 1, [-7, 2], [-3, -4], [1, 3], [6, -3]); g.restore(); } line(g, "#0a0807", 1.4, [8, -4], [15, 8], [20, 6]); },
  // One, two, three, four, and then a square with nothing in it.
  hopscotch(g) { g.rotate(-0.16); for (let i = 0; i < 5; i++) { const x = -44 + i * 18; g.strokeStyle = "rgba(232,230,214,.62)"; g.lineWidth = 1.8; g.strokeRect(x, -8, 17, 15); if (i < 4) for (let k = 0; k <= i; k++) line(g, "rgba(232,230,214,.7)", 1.4, [x + 4 + k * 3, -3], [x + 4 + k * 3, 3]); } blob(g, "rgba(94,23,18,.75)", [[30, -8], [42, -7], [45, 3], [34, 6]]); },
  books(g) { for (const [x, y, q, c] of [[-20, 0, 0.4, "#5e1f17"], [2, -8, -0.3, "#26333a"], [20, 4, 1.1, "#4d3b22"]]) { g.save(); g.translate(x, y); g.rotate(q); poly(g, "#0d0907", [[-12, -8], [12, -9], [13, 9], [-12, 9]]); poly(g, c, [[-11, -8], [11, -8.6], [11, 6], [-11, 6.6]]); line(g, "#cfc095", 1.8, [-10, 8], [12, 7]); g.restore(); } poly(g, "#cfc095", [[30, -12], [44, -16], [46, -4], [33, -1]]); poly(g, "#cfc095", [[-44, 8], [-32, 6], [-31, 15], [-42, 17]]); },
  shoes(g) { for (const [x, y, q] of [[-24, -6, 0.2], [-8, 8, -0.4], [12, -8, 0.6], [26, 6, 0.1]]) for (const d of [0, 7]) { g.save(); g.translate(x + d * 0.4, y + d); g.rotate(q); blob(g, "#0d0907", [[-6, -3], [6, -3], [8, 1], [4, 4], [-6, 3]]); blob(g, "#3a2a20", [[-5, -2.4], [4, -2.4], [6, 0.4], [2, 2], [-5, 1.6]]); oval(g, C.hole, -3, -1, 2, 1.4); g.restore(); } },
  // The glass is on the inside.
  glass(g) { for (let i = 0; i < 13; i++) { const x = Math.sin(i * 2.4) * (12 + i * 2.6), y = Math.cos(i * 2.4) * (5 + i * 1.2); poly(g, i % 3 ? "rgba(150,170,164,.55)" : "rgba(210,224,214,.7)", [[x, y], [x + 7, y - 4 + (i % 3)], [x + 4, y + 5]]); } line(g, C.woodDark, 4, [-40, -14], [-6, -18]); line(g, C.woodDark, 4, [-6, -18], [0, 10]); },
  bones: yardFlats.bones, book: yardFlats.book,
};

/** Worn boards laid in small blocks, two one way and two the other. */
export const blockFloor = (g, r, size) => {
  const n = 12, h = size / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x * h, v = y * h, across = (x + y) % 2;
    g.fillStyle = across ? `rgba(12,7,4,${r.range(0.16, 0.36)})` : `rgba(206,164,110,${r.range(0.03, 0.1)})`; g.fillRect(u, v, h, h);
    for (let i = 0; i < 3; i++) { const k = (i * h) / 3; g.fillStyle = "rgba(6,3,2,.6)"; across ? g.fillRect(u, v + k, h, 1.5) : g.fillRect(u + k, v, 1.5, h); g.fillStyle = "rgba(214,176,124,.09)"; across ? g.fillRect(u + 2, v + k + 1.6, h - 3, 1) : g.fillRect(u + k + 1.6, v + 2, 1, h - 3); }
  }
};
