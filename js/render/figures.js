/**
 * The congregation. Every figure faces right with its feet at the origin, in world units.
 * o.p is the walk phase, o.w how far wound up (0..1), o.a how far into the blow (0..1).
 */
import { INK, TAU, C, blob, poly, oval, line, curve, limb, flesh, hand, pressedFace, teeth, flame, candle, gaunt, folds } from "./draw.js";

const mix = (a, b, k) => a + (b - a) * k;

// Shuffles on its knees with a taper forced down its throat. When it bows, the fire comes out.
const WD = "#5e4a28", WM = "#9c824f", WL = "#cdb67c";
/* Skin that has been kneeling in the dark a long time. */
const DK = "#5c4a3c", MD = "#8b775f", LT = "#bba987";
const waxRun = (g, x, y, l, w, col = C.wax) => { limb(g, col, [[x, y], [x + 0.3, y + l]], w, w * 0.6); oval(g, col, x + 0.3, y + l, w * 0.62, w * 0.9); };
// The body is the one it always had.
const kneeling = (g, s, bow) => {
  flesh(g, [[-9, -6], [-17 - s * 2, -4], [-24 - s * 2.5, -2]], 4.6, 2.8, DK, MD); hand(g, MD, -24 - s * 2.5, -2, 2.8, 6, 5, 0.7, 1.2, 0);
  poly(g, C.clothDark, [[-22 - s, 1], [-17, -8], [-9, -13], [10, -11], [14 + s, 1], [9, -2], [5, 2], [0, -2], [-5, 2], [-10, -1], [-15, 2]]);
  blob(g, C.cloth, [[-15, 0], [-15 + bow * 0.2, -20], [-11 + bow * 0.6, -35], [-2 + bow, -40], [6 + bow, -32], [8 + bow * 0.4, -14], [12 + s, 0], [0, 2]]);
  blob(g, C.clothLight, [[-3, -3], [-3 + bow * 0.4, -20], [1 + bow, -36], [5 + bow, -29], [6 + bow * 0.3, -12], [7, -3]]);
  folds(g, [[[-9 + bow * 0.5, -33], [-11 + bow * 0.2, -17], [-13 - s * 0.5, 0]], [[-3 + bow * 0.8, -34], [-5 + bow * 0.3, -17], [-5, 1]], [[3 + bow * 0.8, -28], [3 + bow * 0.3, -14], [7 + s * 0.6, 0]]]);
  for (let i = 0; i < 7; i++) { const k = i / 6, x = mix(-14, -9 + bow * 0.6, k) - Math.sin(k * 3) * 1.5, y = mix(-9, -36, k); poly(g, "#6d5c48", [[x + 1.5, y - 2], [x - 4.4, y - 2.6], [x + 1, y + 1.8]]); oval(g, C.skinMid, x, y, 2.2, 1.6, -0.5); oval(g, C.tooth, x - 0.5, y - 0.5, 1.2, 0.8, -0.5); }
};
// Hands pressed together for so long that the wax has made them one.
const praying = (g, s, c, w, a, bow) => { const hy = -25 + s * 0.8 - w * 5 + a * 7;
  flesh(g, [[-1 + bow, -33], [7 + bow * 0.5, -19], [14, hy]], 3.9, 2.4, DK, MD); hand(g, MD, 13.4, hy, -1.46, 13, 4, 0.36, 1.2, -0.04); flesh(g, [[3 + bow, -32], [10 + bow * 0.4, -18], [15.4, hy + 1]], 3.7, 2.4, DK, LT); hand(g, LT, 15.6, hy, -1.32, 13.5, 4, 0.46, 1.25, 0.04);
  blob(g, C.waxMid, [[12.6, hy - 6], [14.6, hy - 9], [18, hy - 8], [19, hy - 4], [17, hy - 1], [13, hy - 2]]); for (const [x, l] of [[13.6, 6], [16, 9 + c], [18.2, 5]]) waxRun(g, x, hy - 4, l, 1.4);
  for (const k of [2, 4]) line(g, C.linenMid, 1.4, [11.6, hy + k], [17.6, hy + k + 1]); curve(g, C.linenMid, 1, [13, hy + 5], [12 + s, hy + 10], [14 + s, hy + 14]); };
/** What is left of the candle: a stub, run all over the teeth, and a flame too big for it. */
const stub = (g, x, y, s, fire) => {
  g.save(); g.translate(x, y);
  blob(g, WD, [[-8, 2], [-6, -4], [-5.4, -10], [-3, -8.6], [-1, -11.6], [2, -9], [5, -12.6], [6, -6], [8.6, -1], [9, 3], [1, 4]]);
  blob(g, C.waxMid, [[-5, 1], [-3.4, -5], [-3, -7.4], [0, -9], [2.6, -7.4], [4.6, -10.6], [4.8, -5], [7, 0], [1, 2.6]]);
  for (const [a, b, l] of [[-6.6, 0, 9], [-3, 1, 5], [3.6, 1, 6], [8, 0, 10]]) waxRun(g, a, b, l, 2.2);
  curve(g, "#0d0706", 1.7, [1, -8], [0.4, -11.5], [2.2, -14]);
  // Torn at the top, and leaning. Each tongue is a wide foot, a waist and a point.
  const h = fire, k = s * 1.6;
  const tongue = (col, x0, r, tx, ty) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0, -11); g.bezierCurveTo(x0 - r * 1.5, -12, x0 - r, -17 - h * 0.25, tx, ty); g.bezierCurveTo(tx + r * 0.3, ty + h * 0.5, x0 + r * 1.6, -15, x0, -11); g.fill(); };
  tongue("#a83a0c", 0, 4, -4 + k * 0.4, -16 - h * 0.75); tongue("#c2480f", 3, 4, 7 + k * 0.6, -16 - h * 0.95); tongue("#d2581a", 1.4, 5, 1 + k, -17 - h * 1.35);
  tongue("#f08a24", 1.6, 3.4, 1.4 + k * 0.7, -16 - h * 0.85); tongue("#ffe9a8", 1.8, 1.9, 1.7 + k * 0.4, -15 - h * 0.4);
  g.restore();
};
const hangs = (g, t, x, y, l, sw = 0, col = C.hair, w = 1) => { const S = Math.sin(t), K = Math.cos(t); curve(g, col, w, [x, y], [x + S * l * 0.5 - 1, y + K * l * 0.5], [x + S * l + K * sw, y + K * l - S * sw]); };
const litThroat = (g, hot) => { limb(g, DK, [[1, 6], [0, 0], [-1.4, -4]], 7.5, 8.6); limb(g, MD, [[2, 5], [1.4, -1], [0.4, -4]], 3.6, 4.6); oval(g, `rgba(226,104,30,${0.3 + hot * 0.5})`, 0.6, -1, 2.6, 5); for (const x of [-2.4, 1, 3.6]) line(g, "rgba(40,14,10,.7)", 0.8, [x + 1, 6], [x * 0.8, -3]); };
/** It burned down as far as the hinge. The top of the head went over backwards, and is still awake. */
export function kneeler(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), bow = a * 9 - up * 5, hot = Math.max(w, a);
  kneeling(g, s, bow);
  g.save(); g.translate(-3 + bow, -38); const t = -0.06 + s * 0.05 - up * 0.35 + a * 1.45; g.rotate(t);
  litThroat(g, hot); curve(g, DK, 7, [-2, -5], [-9, -9], [-13, -3]); curve(g, "#7a2b20", 2.4, [-1, -7], [-9, -10], [-15, -4]);
  g.save(); g.translate(-13.5, -3); g.rotate(0.24 + s * 0.1 - a * 0.5); g.scale(1.12, 1.12);
  for (let i = 0; i < 7; i++) hangs(g, t + 0.24 + s * 0.1 - a * 0.5, -6 + i * 2, 13, 11 + (i % 3) * 4, s * 2);
  blob(g, DK, [[-9, 0], [-10, 8], [-7, 15], [0, 18], [7, 15], [10, 8], [9, 0], [5, -4], [-5, -4]]); blob(g, LT, [[-5, 0], [-6, 8], [-3, 14], [3, 15], [7, 9], [7, 1], [3, -2]]); gaunt(g, [[-3.4, 7, 2.8], [4.6, 7, 2.6]], { nose: [0.8, 2.6, 1.6], cracks: [[[1, 16], [2, 13.6], [0.6, 11.6]]] });
  for (const x of [-3.4, 4.6]) { oval(g, C.hole, x, 7, 3, 3.6); oval(g, "#c9a05a", x + 0.3, 7.4, 0.8); } teeth(g, 6.4, -2.6, -5.6, -2.6, 7, 3, 0.9); for (const [x, l] of [[-6, 9], [-1, 5], [6.6, 12]]) waxRun(g, x, -3, l, 1.6); g.restore();
  // What stayed: a jaw, a tongue, and the candle.
  blob(g, "#2a0a07", [[-5, -5], [-3, -10], [6, -11], [12, -14], [9, -5], [2, -1]]); blob(g, DK, [[-4, -1], [5, 1], [12, -5], [16, -15], [13, -17], [9, -9], [3, -5], [-2, -5]]); blob(g, LT, [[4, -1.4], [10, -6], [14.4, -14], [12.6, -14], [8, -7], [3, -3.6]]); teeth(g, 13, -15.4, 0, -4.8, 8, -3, 0.9); curve(g, "#8a3226", 2.6, [2, -6], [8, -9], [12, -7 + s]);
  stub(g, 1.6, -6, s, 9 + s * 1.2 + w * 6 + a * 6); g.restore(); praying(g, s, c, w, a, bow);
}

// A small robe with no head, running on its hands. The neck is the mouth.
export function chorister(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = Math.abs(c) * 2 + a * 5 - w * 5;
  g.translate(0, -up); g.rotate(a * 0.35 - w * 0.1 + s * 0.05);
  const gy = up;
  flesh(g, [[-4, -10], [-10 - a * 6, -8], [-9 - s * 6 - a * 9, gy]], 3.2, 2); flesh(g, [[2, -10], [-2 - a * 6, -7], [-1 + s * 6 - a * 9, gy]], 3.2, 2);
  flesh(g, [[-3, -25], [-9 + a * 14, -15], [-8 + s * 7 + a * 26, gy - a * 10]], 3, 1.7, C.skinDark, C.skinMid); hand(g, C.skinMid, -8 + s * 7 + a * 26, gy - 1 - a * 10, a ? 0.2 : 1.3, 5.5, 4, 1, 1.1);
  poly(g, C.rawDark, [[-12, -4], [-7, -26], [6, -27], [12, -5], [8, -7], [4, -2], [0, -7], [-4, -2], [-8, -6]]);
  poly(g, C.linenMid, [[-12 - s, -6], [-8, -22], [-5, -29], [6, -29], [8, -20], [12 - s, -7], [8, -10], [5, -5], [1, -10], [-3, -5], [-7, -10]]);
  blob(g, C.linen, [[-1, -9], [0, -22], [4, -28], [7, -19], [9, -9]]);
  for (const x of [-6, -2, 3]) line(g, C.linenDark, 0.8, [x, -24], [x * 1.4, -9]);
  blob(g, C.blood, [[-5, -29], [6, -29], [6, -20], [3, -10], [0, -17], [-3, -13], [-4, -21]]); blob(g, C.raw, [[-1, -28], [4, -28], [3.5, -19], [1, -21]]);
  flesh(g, [[4, -25], [11 + a * 6, -17 - a * 5], [13 - s * 7 + a * 12, gy - a * 15]], 3.2, 1.8); hand(g, C.skin, 13 - s * 7 + a * 12, gy - 1 - a * 15, a ? -0.1 : 1.1, 6.5, 5, 1.1, 1.1);
  // Its number from the hymn board, pinned on.
  poly(g, C.hole, [[-9.4, -21], [-2.4, -22], [-1.8, -13.4], [-8.8, -12.6]]); poly(g, "#cdbf98", [[-8.6, -20.2], [-3.1, -21], [-2.6, -14.2], [-8, -13.4]]); line(g, C.hole, 1.3, [-6.4, -19], [-6, -15]); line(g, C.hole, 1.3, [-4.4, -19.2], [-4, -15.2]);
  // A pleated ruff, still clean on one side.
  for (let i = 0; i < 9; i++) { const k = (i / 8) * Math.PI; oval(g, i % 2 ? C.linen : C.linenMid, 0.5 - Math.cos(k) * 9, -27.5 + Math.sin(k) * 2.6, 2.4, 3, -Math.cos(k) * 0.5); }
  g.save(); g.translate(1, -31); g.rotate(0.24 + s * 0.12 + a * 0.55); const open = 1 + w * 0.2 + a * 0.4;
  oval(g, C.skinDark, 0, 1.6, 8, 5); oval(g, C.skin, 0, 0.6, 7.6, 4.4); oval(g, C.raw, 0, -0.4, 6.6, 3.7 * open); oval(g, C.hole, 0, -0.2, 4.9, 2.6 * open);
  for (let i = 0; i < 13; i++) { const q = (i / 13) * TAU, r = 6.3, l = 3 + (i % 3) * 1.1; const x = Math.cos(q) * r, y = -0.4 + Math.sin(q) * 3.4 * open; poly(g, C.tooth, [[x - 1, y], [x + 1, y + 0.2], [x * 0.93, y - l]]); }
  curve(g, C.raw, 2.4, [0, 0], [3 + s * 2, -6 - a * 3], [7 + s * 3 + a * 5, -5 - a * 4]);
  g.restore();
}

// Tall and stooped, a brass snuffer where the head should be. It wants the lamp, not you.
export function snuffer(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), lean = a * 12 - w * (1 - a) * 6;
  flesh(g, [[-4, -27], [-8 - s * 5, -14], [-8 - s * 9, 0]], 5, 3, "#120c0b", "#2c2321"); flesh(g, [[2, -27], [5 + s * 5, -14], [2 + s * 9, 0]], 5, 3, "#120c0b", "#2c2321");
  hand(g, C.skinMid, -8 - s * 9, -1, 0.2, 5, 3, 0.5, 1.2, 0); hand(g, C.skinMid, 2 + s * 9, -1, 0.2, 5, 3, 0.5, 1.2, 0);
  flesh(g, [[-7 + lean * 0.5, -54], [-18, -42 + c], [-15 + c * 3, -20]], 3.8, 2); hand(g, C.skinMid, -15 + c * 3, -20, 1.4, 11, 4, 0.7, 1.3);
  poly(g, C.clothDark, [[-18 - s, -8], [-15, -34], [-11 + lean * 0.4, -56], [3 + lean, -62], [11 + lean, -50], [8, -26], [10 + s, -7], [6, -13], [3, -5], [-1, -13], [-5, -5], [-9, -13], [-13, -5]]);
  folds(g, [[[-10 + lean * 0.4, -52], [-13, -32], [-15 - s, -9]], [[-5 + lean * 0.6, -54], [-8, -30], [-8, -8]], [[8 + lean * 0.8, -48], [6, -28], [8 + s, -9]]]);
  // The coat hangs open on nothing much.
  blob(g, C.skinDark, [[-2, -26], [-3 + lean * 0.4, -48], [4 + lean * 0.8, -56], [8 + lean * 0.8, -46], [6, -27], [2, -22]]);
  for (let i = 0; i < 6; i++) { const k = i / 5, x = mix(1, 3 + lean * 0.7, k), y = mix(-28, -51, k); curve(g, C.skin, 1.1, [x - 4, y + 1], [x + 1, y - 2.5], [x + 4.6, y + 1]); }
  poly(g, C.clothLight, [[-7, -20], [-8 + lean * 0.4, -46], [-3 + lean * 0.7, -57], [-1 + lean * 0.5, -46], [-3, -24]]);
  line(g, C.linenDark, 1.6, [-10, -29], [8, -30]); curve(g, C.linenDark, 1.2, [7, -30], [9 + s * 2, -22], [7 + s * 3, -17]);
  // The arm comes from the shoulder, under the rim, out of what is left of a sleeve.
  const up = w * (1 - a), sx = 7 + lean * 0.7, ex = 15 + lean * 0.7 - up * 2, ey = -31 + s - up * 3 + a * 3, hx = 29 + a * 13 - up * 9, hy = -39 + s * 2 - up * 13 + a * 13;
  flesh(g, [[sx, -46], [ex, ey], [hx, hy]], 4, 2); hand(g, C.skin, hx, hy, 0.25 - up * 0.9 + a * 0.35, 15, 5, 0.85, 1.25, 0.5);
  poly(g, C.clothDark, [[sx - 5, -50], [sx + 4, -49], [ex + 3, ey - 5], [ex + 1, ey - 1], [ex - 1, ey - 4], [ex - 4, ey + 2], [sx - 4, -39]]); line(g, C.clothLight, 1, [sx + 2, -47], [ex + 1, ey - 6]);
  g.save(); g.translate(5 + lean * 1.2, -57 + a * 9); g.rotate(0.5 + c * 0.05 - w * (1 - a) * 0.75 + a * 1.1);
  // Fingers where a jaw might be.
  for (let i = -3; i <= 3; i++) { const q = s * 0.5 + i; curve(g, i % 2 ? C.skinMid : C.skin, 1.7, [i * 2.6, 8], [i * 3.4, 14], [i * (2.5 + a * 1.6) + Math.sin(q) * 1.6, 19 + Math.abs(Math.cos(q)) * 2 + w * 3]); }
  oval(g, C.brassDark, 0, 10, 12, 4.2); oval(g, C.hole, 0, 10.4, 10, 3);
  blob(g, C.brassDark, [[-13, 11], [-10, 0], [-3, -23], [3, -23], [10, 0], [13, 11], [0, 9]]); blob(g, C.brass, [[-6, 8], [-4, -4], [0, -22], [3, -21], [8, -1], [10, 8]]); line(g, C.brassLight, 1.5, [5, 4], [1.8, -16]);
  for (const y of [-12, -4, 4]) curve(g, C.brassDark, 1.1, [-4 - (y + 12) * 0.36, y], [0, y + 2], [4 + (y + 12) * 0.36, y]);
  pressedFace(g, 1.4, 0.5, 0.72, 0, 0.9 + w); oval(g, C.brassDark, 0, -24, 2.6, 2.6); oval(g, C.brassLight, 0.6, -24.6, 1);
  curve(g, "rgba(20,14,12,0.8)", 2, [0, -26], [-3 + s * 2, -31], [1 - s * 2, -36]);
  g.restore();
}

// A knot of other people's arms under one head of hair.
export function handmaid(g, { p, w, a }) {
  const y = w * (1 - a) * 9 - a * 11, legs = [[-1, -34, 0.2], [-0.66, -25, 1.8], [-0.28, -15, 3.4], [0.3, 15, 0.9], [0.64, 26, 2.5], [1, 35, 4.1]];
  legs.forEach(([k, reach, q], i) => {
    const lift = a ? 14 + Math.abs(k) * 6 : Math.max(0, Math.sin(p + q)) * 8 * (1 - w), x = reach + (a ? 13 + k * 8 : Math.cos(p + q) * 5) + w * (1 - a) * k * 5;
    const far = i % 2, dark = far ? "#4e4036" : C.skinDark, light = far ? C.skinMid : C.skin;
    flesh(g, [[k * 10, -20 + y], [k * 26 + a * 8, -36 + y - Math.abs(k) * 6], [x, -lift]], 5, 2.3, dark, light); hand(g, light, x, -lift - 1, reach > 0 || a ? 0.25 : Math.PI - 0.25, 7.5, 5, 1.2, 1.3);
    if (i === 4) line(g, C.brassLight, 1.2, [x + 1.6, -lift - 2], [x + 3, -lift - 0.6]);
  });
  blob(g, C.skinDark, [[-18, -17 + y], [-16, -31 + y], [-2, -38 + y], [13, -32 + y], [16, -18 + y], [0, -10 + y]]); blob(g, C.skinMid, [[-11, -25 + y], [-7, -33 + y], [3, -36 + y], [11, -29 + y], [5, -23 + y]]);
  for (let k = -3; k <= 2; k++) { curve(g, C.skinDark, 1.5, [k * 4.5, -34 + y + Math.abs(k)], [k * 5.5 - 2, -24 + y], [k * 5, -15 + y]); oval(g, C.tooth, k * 4.5, -35.5 + y + Math.abs(k), 1.5, 1.1); }
  for (let k = 0; k < 6; k++) line(g, C.rawDark, 1, [-14 + k * 3, -20 + y + (k % 2) * 2], [-12.5 + k * 3, -23 + y + (k % 2) * 2]);
  // Whatever is left of the uniform: an apron tied across her back, and the keys to the house.
  poly(g, C.linenDark, [[-17, -19 + y], [-15, -31 + y], [-6, -37.5 + y], [2, -36 + y], [-3, -22 + y], [-7, -11 + y], [-10, -16 + y], [-14, -10 + y]]); blob(g, C.linenMid, [[-13, -21 + y], [-11, -31 + y], [-5, -35 + y], [-1, -33 + y], [-6, -21 + y]]); for (const k of [0, 1]) line(g, C.linenDark, 0.9, [-9 + k * 4, -33 + y], [-11 + k * 4, -18 + y]);
  curve(g, C.linen, 2.6, [-8, -37 + y], [-14, -43 + y], [-18, -36 + y]); curve(g, C.linen, 2.6, [-8, -37 + y], [-5, -45 + y], [-1, -40 + y]); curve(g, C.linenMid, 2, [-9, -36 + y], [-20, -30 + y], [-22 - Math.sin(p) * 3, -20 + y]);
  curve(g, C.brass, 1.2, [6, -14 + y], [8, -8 + y], [5 + Math.sin(p) * 2, -4 + y]); for (const k of [-2, 1, 4]) line(g, C.brass, 1.4, [5 + Math.sin(p) * 2, -4 + y], [4 + k + Math.sin(p) * 3, 2 + y]);
  // Hair to the floor, and the face it is keeping from you.
  g.save(); g.translate(13 + a * 5, -27 + y); g.rotate(a * -0.55 + w * 0.2);
  blob(g, C.hair, [[-10, -11], [2, -13], [9, -5], [9, 12], [6, 26 - a * 8], [2, 14], [-2, 25 - a * 5], [-5, 12], [-9, 20], [-12, 2]]);
  blob(g, C.skinMid, [[-2, -7], [5, -8], [7, 1], [4, 10], [0, 9], [-3, 1]]); blob(g, C.skin, [[0, -6], [5, -6], [6, 1], [3, 8], [0, 4]]);
  gaunt(g, [[1, -1.5, 1.7], [5, -1.7, 1.4]], { cheeks: [[0.2, 4, 1.6]] });
  oval(g, C.hole, 1, -1.5, 1.6, 2.4); oval(g, C.hole, 5, -1.7, 1.3, 2.2); oval(g, "#e6d3a0", 1.3, -1, 0.55); oval(g, "#e6d3a0", 5.1, -1.2, 0.5); blob(g, C.hole, [[-0.5, 3.5], [5.5, 3], [5, 7 + a * 5 + w * 2], [1.5, 8 + a * 5 + w * 2]]); teeth(g, 0, 3.4, 5.5, 3, 4, 2, 0.7);
  for (let k = 0; k < 9; k++) curve(g, k % 3 ? "#0b0605" : "#33241f", 1, [-8 + k * 1.9, -10], [-9 + k * 2.3, 4], [-9 + k * 2.2 + Math.sin(p + k) * 1.6 - a * 7, 18 + ((k * 5) % 9) - a * 8]);
  // Her cap, still pinned on straight.
  blob(g, C.linenMid, [[-11, -8], [-9, -16], [1, -19], [9, -13], [9, -8], [0, -10]]); blob(g, C.linen, [[-3, -11], [-1, -17], [6, -14], [7, -10]]); for (let k = 0; k < 6; k++) oval(g, k % 2 ? C.linen : C.linenMid, -10 + k * 3.8, -8.4 - Math.sin((k / 5) * 3.1) * 2, 2.3, 1.8);
  g.restore();
}

// Its head is on the wrong way round, and it is pleased. In the light it stands. In the dark it runs.
export function still(g, { p, held = -1 }) {
  const run = held < 0, s = run ? Math.sin(p) : 0, c = run ? Math.cos(p) : 0, lean = run ? 11 : 0, tilt = run ? 0.3 + s * 0.1 : [0, 0.12, 0.34, 0.2][held];
  const up = run ? Math.abs(c) * 3 : 0; g.translate(0, -up);
  // The photographer's stand, to keep them from moving. It is still clamped on.
  if (!run) { line(g, C.hole, 4.4, [-13, 0], [-13, -64]); line(g, C.iron, 2.2, [-13, 0], [-13, -64]); line(g, C.ironDark, 3.4, [-21, 1], [-5, 1]); line(g, C.iron, 1.8, [-13, -40], [-6, -40]); curve(g, C.iron, 2.6, [-13, -64], [-9, -70], [0, -69]); }
  else { line(g, C.iron, 2.4, [lean - 3, -66], [lean - 17, -50 - s * 4]); line(g, C.iron, 2.4, [lean - 17, -50 - s * 4], [lean - 24, -26 - s * 6]); }
  const leg = (d, x) => (run ? [[x, -35], [x + 8 + d * 13, -20 - Math.max(0, d) * 4], [x - 2 + d * 20, up - Math.max(0, -c * d) * 9]] : [[x, -35], [x * 1.5 + (held === 2 ? 2 : 0), -18], [x * 1.3, 0]]);
  flesh(g, leg(-s, -3), 5, 2.8, "#54463a", C.skinMid); hand(g, C.skinMid, ...leg(-s, -3)[2].map((v, i) => v - (i ? 1 : 0)), 0.1, 6, 4, 0.5, 1.2, 0);
  flesh(g, leg(s, 3), 5, 2.8); hand(g, C.skin, ...leg(s, 3)[2].map((v, i) => v - (i ? 1 : 0)), 0.1, 6, 4, 0.5, 1.2, 0);
  const far = run ? [[lean - 7, -58], [lean + 4 - s * 9, -47], [lean + 17 - s * 6, -53 + c * 3]] : [[-8, -58], [-12, -39], [-10, -17]];
  flesh(g, far, 3.4, 2, "#54463a", C.skinMid); hand(g, C.skinMid, ...far[2], run ? -0.1 : 1.6, 11, 4, run ? 1.1 : 0.45, 1.2);
  blob(g, C.skinMid, [[-7, -31], [-6 + lean * 0.4, -44], [-10 + lean, -59], [0 + lean, -63], [10 + lean, -58], [7 + lean * 0.5, -45], [7, -32], [0, -28]]); blob(g, C.skin, [[0, -35], [2 + lean * 0.5, -46], [1 + lean, -60], [8 + lean, -57], [6 + lean * 0.5, -45], [5, -34]]);
  // Seen from behind: shoulder blades, spine.
  for (let k = 0; k < 7; k++) { const q = k / 6, x = mix(0, lean, q), y = mix(-33, -60, q); oval(g, C.skinDark, x + 0.6, y + 0.8, 1.7, 1.4); oval(g, C.tooth, x, y, 1.2, 1); if (k > 1) { curve(g, C.skinDark, 1, [x - 1.5, y], [x - 5, y + 1], [x - 7, y + 4]); curve(g, C.skinDark, 1, [x + 1.5, y], [x + 5, y + 1], [x + 7, y + 4]); } }
  const near = run ? [[lean + 7, -57], [lean + 13 + s * 9, -45], [lean + 28 + s * 6, -52 - c * 3]] : [[8, -58], [12, -39], [10, -17]];
  flesh(g, near, 3.4, 2); hand(g, C.skin, ...near[2], run ? -0.15 : 1.5, 12, 4, run ? 1.2 : 0.45, 1.3);
  curve(g, C.skinDark, 4.2, [lean, -61], [lean - 2, -65], [lean + 3, -68]); for (let k = 0; k < 3; k++) line(g, C.rawDark, 0.9, [lean - 2 + k, -62 - k * 2], [lean + 3 + k, -63 - k * 2]);
  // A number on a card, for the album.
  if (!run) { line(g, C.linenDark, 0.8, [-5, -57], [0, -46]); line(g, C.linenDark, 0.8, [6, -57], [1, -46]); poly(g, C.hole, [[-6.6, -46.6], [7, -47.4], [7.4, -37], [-6, -36.4]]); poly(g, C.linen, [[-5.4, -45.6], [5.8, -46.2], [6.2, -38], [-4.8, -37.6]]); for (const y of [-43.4, -40.6]) line(g, C.hole, 1, [-3, y], [3.6, y - 0.3]); }
  g.save(); g.translate(lean + 5, -71); g.rotate(1.25 + tilt);
  blob(g, C.skinMid, [[-8, 6], [-9, -6], [0, -13], [9, -6], [8, 6], [0, 13]]); blob(g, "#d5c5a2", [[-6, 4], [-7, -5], [0, -10], [7, -5], [6, 4], [0, 10]]);
  gaunt(g, [[-3.5, -2.3, 2.4], [3.5, -2.3, 2.4]], { cheeks: [[-6, 3.4, 1.8, 0.3], [6, 3.4, 1.8, -0.3]], cracks: [[[1, -10], [2, -8], [1, -6.4], [2.4, -5]], [[-4, -9], [-5.6, -7]]] });
  for (const x of [-3.5, 3.5]) { oval(g, C.rawDark, x, -2.3, 2.9, 3.1); oval(g, C.hole, x, -2.3, 2.2, 2.5); }
  oval(g, C.hole, 0, 1.6, 0.9, 1.2); g.strokeStyle = C.hole; g.lineWidth = 3.2; g.lineCap = "round"; g.beginPath(); g.arc(0, 0.5, 7, 0.22, Math.PI - 0.22); g.stroke();
  for (let k = 0; k < 9; k++) { const q = 0.34 + k * 0.31; line(g, C.tooth, 1.2, [Math.cos(q) * 6.1, 0.5 + Math.sin(q) * 6.1], [Math.cos(q) * 7.9, 0.5 + Math.sin(q) * 7.9]); }
  line(g, C.rawDark, 0.9, [6.9, 2], [9, -3]); line(g, C.rawDark, 0.9, [-6.9, 2], [-9, -3]);
  g.restore();
}

// A bride, some time ago. She keeps her face covered until she wants you to have it.
export function weeper(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), show = Math.max(w, a);
  g.translate(0, -5 + s * 1.8); g.rotate(a * 0.16 - w * (1 - a) * 0.14);
  for (let k = -4; k <= 4; k++) curve(g, k % 2 ? C.waxDark : C.waxMid, 2.6, [k * 3, -18], [k * 3.8 + s * 2, -9], [k * 3.9 + c * 2.4, 3 + ((k * k) % 5)]);
  poly(g, C.linenDark, [[-18 - s, -9], [-13, -36], [-9, -56], [1, -64], [10, -56], [13, -34], [17 - s, -10], [12, -15], [8, -8], [3, -14], [-2, -7], [-7, -14], [-12, -7]]);
  blob(g, C.linenMid, [[-8, -14], [-7, -38], [-2, -58], [6, -58], [10, -36], [12, -15], [3, -18]]); blob(g, C.linen, [[3, -18], [4, -34], [8, -35], [11, -17]]);
  for (let k = 0; k < 5; k++) curve(g, C.linenDark, 0.9, [-6 + k * 3.4, -38], [-8 + k * 4, -26], [-10 + k * 5, -13]);
  folds(g, [[[-8, -46], [-11, -28], [-15 - s, -10]], [[-1, -36], [-3, -24], [-3, -9]], [[9, -36], [11, -24], [14 - s, -11]]], 1.5);
  line(g, C.linenDark, 1.6, [-8, -37], [11, -37]); blob(g, C.rawDark, [[0, -34], [6, -36], [8, -24], [4, -12], [1, -22]]);
  // Face.
  blob(g, C.hole, [[-4, -51], [2, -59], [10, -54], [11, -44], [5, -38], [-2, -42]]); oval(g, C.skin, 4.5, -48.5, 4.9, 6.8); oval(g, C.skinMid, 2, -48, 2, 5);
  gaunt(g, [[2.7, -50, 1.8], [7, -50, 1.6]], { cheeks: [[1.6, -45, 1.7], [7.8, -45, 1.5, -0.3]] });
  oval(g, C.hole, 2.7, -50, 1.7, 2.7 + show); oval(g, C.hole, 7, -50, 1.5, 2.6 + show); oval(g, C.hole, 5.2, -43.5 + show, 1.4 + show, 1.6 + show * 2.6);
  for (const [x, l] of [[2.7, 24], [7, 28]]) { curve(g, C.waxMid, 2.6, [x, -48], [x - 0.6 + s, -36], [x + 1, -48 + l]); curve(g, C.wax, 1.3, [x + 0.3, -48], [x + s, -36], [x + 1.3, -50 + l]); }
  if (show > 0.6) oval(g, C.wax, 6.5, -43, 2.6 * show, 2.2 * show);
  // Hands: over the eyes, or not.
  const hx = mix(9, 17, show), hy = mix(-46, -34, show) + s * 0.5;
  flesh(g, [[-6, -39], [-13, -30], [mix(0, -14, show), mix(-44, -18, show)]], 3, 1.8, C.skinDark, C.skinMid); hand(g, C.skinMid, mix(0, -14, show), mix(-44, -18, show), mix(-0.7, 1.4, show), 8, 4, 0.6, 1.3);
  flesh(g, [[9, -38], [17, -30], [hx, hy]], 3, 1.8); hand(g, C.skin, hx, hy, mix(-2.1, -0.3, show), 8.5, 5, 0.7 + show * 0.5, 1.3);
  // Lace, and dead flowers.
  g.globalAlpha = 0.5; blob(g, C.linen, [[-13, -20], [-12, -44], [-6, -62], [2, -66], [9, -61], [2, -58], [-4, -46], [-6, -22]]); g.globalAlpha = 1;
  for (let k = 0; k < 7; k++) line(g, "rgba(236,226,198,0.4)", 0.7, [-7 + k * 2.2, -60 + Math.abs(k - 3)], [-14 + k * 2.4, -22 + (k % 3) * 3]);
  for (let k = 0; k < 6; k++) { const x = -6 + k * 3, y = -62 - Math.sin((k / 5) * Math.PI) * 3; oval(g, k % 2 ? C.blood : "#3f352b", x, y, 2.1, 1.8); oval(g, C.raw, x + 0.4, y - 0.4, 0.9, 0.7); }
}

// Several parishioners, sewn into one. The seam moves.
export function tub(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), j = s * 1.6;
  g.scale(1 + a * 0.07 - up * 0.04, 1 - a * 0.09 + up * 0.05);
  flesh(g, [[-17, -22], [-20 - s * 2, -9], [-19, -Math.max(0, s) * 5]], 15, 11); flesh(g, [[15, -22], [19 + s * 2, -9], [18, -Math.max(0, -s) * 5]], 15, 11);
  hand(g, C.skinMid, -19, -Math.max(0, s) * 5, 0.2, 8, 4, 0.7, 2.6, 0); hand(g, C.skin, 18, -Math.max(0, -s) * 5, 0.2, 8, 4, 0.7, 2.6, 0);
  const far = [[-28, -60], [-46, -52 - up * 40 + a * 14], [-42 + up * 8 + a * 10, -26 + j - up * 66 + a * 18]]; flesh(g, far, 13, 8, "#54463a", C.skinMid); hand(g, C.skinMid, ...far[2], 1.5 - up * 3, 13, 5, 1, 3);
  blob(g, C.skinDark, [[-42, -30 + j], [-41, -58], [-24, -80], [6, -84], [32, -74], [44, -48], [40, -20 + j], [16, -7], [-18, -8]]);
  blob(g, C.skinMid, [[-30, -34 + j], [-28, -60], [-10, -77], [16, -78], [36, -58], [38, -32 + j], [18, -14], [-12, -15]]); blob(g, C.skin, [[4, -34], [8, -64], [22, -70], [34, -50], [32, -30], [16, -22]]);
  for (const [x, y, z, r, o] of [[-27, -54, 1, -0.4, 0.7], [-24, -30, 1.15, 0.2, 1], [22, -62, 0.95, 0.35, 0.3], [27, -38, 1.3, 0.15, 1], [12, -20, 0.9, -0.3, 0.6], [-9, -66, 0.8, -0.2, 0.5], [-13, -18, 0.85, 0.4, 0.8]]) pressedFace(g, x + Math.sin(p + x) * 1, y + Math.cos(p + y) * 0.9, z * (1 + up * 0.14), r, o * (0.65 + 0.5 * Math.abs(Math.sin(p + x))) + up * 0.6);
  for (const pts of [[[-36, -46 + j], [-24, -39 + j], [-8, -43 + j]], [[14, -47 + j], [26, -41 + j], [38, -46 + j]], [[-32, -24 + j], [-16, -15 + j], [-4, -18 + j]], [[10, -23 + j], [24, -16 + j], [35, -23 + j]], [[-20, -72], [-12, -68], [-4, -71]]]) { curve(g, "rgba(52,20,16,0.55)", 2.2, ...pts); curve(g, "rgba(255,236,196,0.22)", 1.4, ...pts.map(([x, y]) => [x + 1, y + 2.2])); }
  // Three iron hoops off a barrel, because it would not hold.
  for (const [y, x0, x1, dip] of [[-62, -38, 38, 9], [-40, -42, 43, 11], [-18, -36, 39, 8]]) { curve(g, C.hole, 6.4, [x0, y + j * 0.5], [0, y + dip + j], [x1, y - 2 + j * 0.5]); curve(g, C.ironDark, 4.6, [x0, y + j * 0.5], [0, y + dip + j], [x1, y - 2 + j * 0.5]); curve(g, C.iron, 1.6, [x0 + 4, y - 0.6 + j * 0.5], [2, y + dip - 1.4 + j], [x1 - 1, y - 3.2 + j * 0.5]); for (const k of [0.2, 0.5, 0.8]) oval(g, C.brass, mix(x0, x1, k), y + dip * 2 * k * (1 - k) + j, 1.4); }
  for (const [x, y, l] of [[-28, -56, 11], [-16, -52, 7], [17, -52, 12], [31, -57, 8], [-31, -33, 12], [12, -29, 8], [30, -33, 13], [-12, -9, 6], [22, -11, 7]]) { limb(g, C.waxMid, [[x, y + j], [x + s * 0.5, y + l + j]], 2.4, 3.4); line(g, C.wax, 1.1, [x + 0.6, y + 1 + j], [x + 0.6 + s * 0.5, y + l + j]); }
  // Hands pressing from the inside.
  g.globalAlpha = 0.55; hand(g, "#d8c7a0", 14, -48, -1.2 + s * 0.1, 11, 5, 1.2, 2.4); hand(g, "#d8c7a0", -20, -44, -2 - s * 0.1, 10, 5, 1.2, 2.2); g.globalAlpha = 1;
  const gape = 1.6 + up * 5 + a * 2; blob(g, C.rawDark, [[0 - gape, -76], [1 + gape, -76], [3 + gape * 1.2, -44], [gape, -12], [-gape, -12], [-gape * 1.2 - 2, -44]]); blob(g, C.raw, [[-gape * 0.4, -70], [1 + gape * 0.5, -70], [2 + gape * 0.5, -44], [0, -18], [-gape * 0.6, -44]]);
  for (let i = 0; i < 8; i++) { const y = -72 + i * 8; line(g, C.linen, 1.7, [-5 - gape, y + (i % 2) * 2], [6 + gape, y + 2 - (i % 2) * 3]); oval(g, C.hole, -5 - gape, y + (i % 2) * 2, 1.2); oval(g, C.hole, 6 + gape, y + 2 - (i % 2) * 3, 1.2); }
  // Not much of a head, but it is the one that talks.
  g.save(); g.translate(9 + s, -82); g.rotate(0.1 + s * 0.08); blob(g, C.skinDark, [[-13, 3], [-12, -4], [0, -7], [12, -4], [13, 3], [0, 8]]); curve(g, "rgba(40,14,12,0.6)", 1.5, [-11, 2], [0, 6], [12, 2]);
  blob(g, C.skinDark, [[-9, 1], [-10, -10], [-7, -19], [1, -22], [9, -18], [11, -8], [9, 2], [1, 6]]); blob(g, C.skinMid, [[-6, 0], [-7, -10], [-4, -18], [2, -20], [8, -16], [9, -7], [8, 1], [2, 4]]); blob(g, C.skin, [[1, -8], [0, -17], [4, -19], [8, -14], [8.6, -7]]);
  gaunt(g, [[-2, -9.6, 2.3], [5.4, -9.4, 2]], { cheeks: [[-4.6, -3, 2], [8, -3, 1.7, -0.3]], nose: [2.2, -5.6, 1.3], cracks: [[[3, -20], [4, -17.6], [2.8, -15.6], [3.6, -13.6]]] }); for (let i = 0; i < 5; i++) curve(g, C.hair, 0.9, [-6 + i * 1.6, -18 - i * 0.6], [-10 + i, -14], [-10 + i * 0.8 + s, -5 + (i % 2) * 3]);
  oval(g, C.hole, -2, -9.4, 2.3, 2.6, 0.2); oval(g, C.hole, 5.4, -9.2, 2, 2.4, -0.2); oval(g, "#e8d6a4", -1.5, -8.8, 0.6); oval(g, "#e8d6a4", 5.6, -8.6, 0.55); blob(g, C.hole, [[-3, -1], [2, -3.6], [7, -1.4], [6.4, 2 + up * 5 + a * 2], [2, 3 + up * 6 + a * 2], [-2.4, 2 + up * 5]]); teeth(g, -2, -2, 6.4, -2.2, 5, 2.4, 0.7); line(g, C.linen, 0.9, [-6, -14], [-4, -11]); line(g, C.linen, 0.9, [-6, -11], [-4, -14]); g.restore();
  const near = [[32, -58], [50, -48 - up * 44 + a * 14], [48 - up * 6 + a * 2, -22 - j - up * 74 + a * 16]]; flesh(g, near, 14, 9); hand(g, C.skin, ...near[2], 1.4 - up * 2.9, 14, 5, 1, 3.2);
}

/** mode: walk | reach (o.w winds, o.a strikes) | spent | sermon */
export const deacon = (mode) => (g, { p, w, a }) => {
  const s = Math.sin(p), c = Math.cos(p), spent = mode === "spent", preach = mode === "sermon", lean = spent ? 34 : mode === "reach" ? 6 + a * 20 - w * (1 - a) * 12 : s * 2, drop = spent ? 26 : 0;
  flesh(g, [[-8, -52], [-12 - s * 7, -28], [-11 - s * 11, 0]], 7, 4.5, "#0d0808", "#261d1c"); flesh(g, [[6, -52], [11 + s * 7, -28], [6 + s * 11, 0]], 7, 4.5, "#0d0808", "#261d1c");
  blob(g, "#120c0b", [[-17 - s * 11, 0], [-14 - s * 11, -7], [-3 - s * 11, -4], [3 - s * 11, 1]]); blob(g, "#120c0b", [[0 + s * 11, 0], [3 + s * 11, -7], [14 + s * 11, -4], [20 + s * 11, 1]]);
  const sh = [lean, -132 + drop];
  const arm = (side) => {
    const x0 = sh[0] + side * 15, y0 = sh[1] + 5, dark = side < 0 ? "#54463a" : C.skinDark, light = side < 0 ? C.skinMid : C.skin; let pts, q, len = 24;
    if (mode === "reach") { const k = a || 0; pts = [[x0, y0], [x0 + mix(-6, 34, k), y0 + mix(-26, -2, k) + side * 6], [x0 + mix(22, 88, k) - w * (1 - k) * 12, y0 + mix(-30, 26, k) + side * 9]]; q = mix(-0.8, 0.35, k); len = 30; }
    else if (preach) { pts = [[x0, y0], [x0 + side * 26, y0 - 12], [x0 + side * 34, y0 - 48 + s * 3]]; q = -Math.PI / 2 + side * 0.25; }
    else if (spent) { pts = [[x0, y0], [x0 + side * 14 + 8, y0 + 46], [x0 + side * 22 + 6, -6]]; q = 0.6; }
    else { pts = [[x0, y0], [x0 + side * 17 + c * 3 * side, y0 + 46], [x0 + side * 13 + s * 7 * side, y0 + 101]]; q = 1.45; }
    flesh(g, pts, 7.5, 4, dark, light); poly(g, "#1b1312", [[x0 - 7, y0 - 6], [x0 + 7, y0 - 6], [mix(x0, pts[1][0], 0.62) + 7, mix(y0, pts[1][1], 0.62)], [mix(x0, pts[1][0], 0.5), mix(y0, pts[1][1], 0.74)], [mix(x0, pts[1][0], 0.62) - 7, mix(y0, pts[1][1], 0.58)]]);
    hand(g, light, ...pts[2], q, len, 5, mode === "walk" ? 0.7 : 1.15, 2.6);
  };
  arm(-1);
  poly(g, "#120c0b", [[-25 - s * 2, -22], [-22, -70], [-20 + lean, sh[1] + 4], [lean, sh[1] - 9], [19 + lean, sh[1] + 4], [19, -66], [24 + s * 2, -20], [17, -32], [12, -15], [6, -30], [0, -14], [-6, -31], [-12, -16], [-18, -32]]);
  blob(g, "#2b2120", [[-3, -32], [-4 + lean * 0.4, -80], [2 + lean, sh[1] - 2], [15 + lean, sh[1] + 8], [14, -66], [15, -30]]);
  folds(g, [[[-13 + lean * 0.8, sh[1] + 12], [-17, -72], [-19 - s * 2, -28]], [[-3 + lean * 0.6, -90], [-6, -62], [-7, -28]], [[14 + lean * 0.8, sh[1] + 14], [15, -70], [19 + s * 2, -26]]], 2.2);
  // Stole, buttons, and the book he is chained to.
  for (const o of [-7, 7]) { poly(g, C.blood, [[lean + o - 2.6, sh[1] + 2], [lean + o + 2.6, sh[1] + 2], [o + 3.4, -50], [o + 2, -45], [o, -50], [o - 3.4, -46]]); line(g, C.brass, 1.2, [o * 1.05, -62], [o * 1.05, -54]); line(g, C.brass, 1.2, [o * 1.05 - 2, -59.5], [o * 1.05 + 2, -59.5]); }
  for (let i = 0; i < 9; i++) oval(g, C.tooth, mix(lean, 1, i / 8), mix(sh[1] + 10, -44, i / 8), 1.4, 1.4);
  curve(g, C.iron, 1.5, [-12, -66], [-20, -54], [-17 + s * 2, -46]); g.save(); g.translate(-17 + s * 2, -40); g.rotate(0.2 + s * 0.12); g.fillStyle = "#3a1712"; g.fillRect(-7, -7, 14, 17); g.fillStyle = C.linen; g.fillRect(-6, 8, 12, 2.4); line(g, C.brass, 1.3, [0, -4], [0, 5]); line(g, C.brass, 1.3, [-3, -1], [3, -1]); g.restore();
  // The face. The mouth goes most of the way down.
  g.save(); g.translate(lean + 3, sh[1] - 8); g.rotate(spent ? 0.75 : preach ? -0.28 : lean * 0.012 + a * 0.2); const jaw = spent ? 15 : 13 + w * 7 + a * 9 + (preach ? 12 : 0);
  limb(g, C.skinDark, [[-2, 6], [0, -8]], 11, 9); for (const x of [-3, 1, 4]) line(g, C.skin, 1, [x, 5], [x * 0.8, -5]);
  blob(g, C.skinMid, [[-13, -20], [-11, -40], [1, -46], [13, -39], [14, -20], [10, 0 + jaw * 0.5], [2, 4 + jaw], [-8, jaw * 0.5]]); blob(g, C.skin, [[-4, -22], [-3, -40], [6, -43], [12, -32], [11, -18], [6, -13]]);
  gaunt(g, [[-4.5, -27, 3.9], [6.5, -27, 3.9]], { cheeks: [[-8.6, -13, 3], [11, -13, 2.4, -0.3]], cracks: [[[2, -44], [4, -40], [2.4, -36]]] });
  for (const [x, y] of [[-4.5, -27], [6.5, -27]]) { oval(g, C.rawDark, x, y, 4.6, 6); oval(g, C.hole, x, y, 3.7, 5.2); oval(g, "#f2d79a", x + 0.8, y + 0.5, 1, 1); }
  oval(g, C.hole, 1.5, -19, 1.7, 2.4); blob(g, C.hole, [[-7, -14], [2, -17], [10, -14], [9, -2 + jaw * 0.4], [2, 1 + jaw], [-5, -2 + jaw * 0.4]]); blob(g, C.rawDark, [[-3, -8], [2, -10], [6, -8], [5, jaw * 0.5], [2, jaw * 0.8], [-1, jaw * 0.5]]);
  teeth(g, -6, -14, 9.5, -14, 7, 6, 1.1); teeth(g, 7, jaw * 0.55, -3, jaw * 0.55, 5, 5, 1);
  for (let i = 0; i < 5; i++) curve(g, C.hair, 1.4, [-11 + i * 0.8, -38], [-15 - i, -24], [-13 - i * 1.6 + s * 2, -8 + i * 3]);
  blob(g, "#0f0a09", [[-34, -39], [-14, -46], [2, -47], [22, -45], [36, -36], [14, -37], [-14, -37]]); blob(g, "#1a1211", [[-14, -43], [-13, -62], [-2, -66], [11, -63], [14, -43], [0, -40]]); line(g, C.blood, 3, [-13, -46], [13, -46]); poly(g, "#2c2220", [[4, -44], [5, -61], [10, -60], [12, -44]]);
  g.restore(); arm(1);
};

/** Mother Render. She is the mound as well. */
export const render = (open) => (g, { p, w }) => {
  const s = Math.sin(p), c = Math.cos(p), k = open ? 0.5 + w * 0.5 : 0, ty = -88 - k * 10;
  oval(g, C.waxDark, 0, 0, 116, 13); oval(g, C.waxMid, 4, -2, 108, 9);
  // The ones still trying to climb out.
  for (const [x, h, q] of [[-88, 26, 0], [-66, 40, 1.4], [70, 38, 2.6], [92, 24, 4]]) { const t = Math.sin(p + q) * 3; flesh(g, [[x * 0.86, -8], [x + t, -h * 0.6], [x * 1.02 + t * 1.6, -h - k * 8]], 7, 3.6, C.waxDark, C.waxMid); hand(g, C.waxMid, x * 1.02 + t * 1.6, -h - k * 8, -Math.PI / 2 + t * 0.06, 13, 5, 1.1, 2.2); }
  blob(g, C.waxDark, [[-112, 2], [-98, -36], [-64, -72 + s], [-24, -92], [26, -92], [66, -70 - s], [98, -36], [112, 2], [0, 9]]); blob(g, C.waxMid, [[-86, -2], [-74, -36], [-44, -66 + s], [-10, -84], [32, -84], [70, -58 - s], [92, -24], [98, -2], [0, 3]]); blob(g, C.wax, [[8, -14], [14, -58], [30, -78], [58, -60], [78, -30], [70, -10], [34, -4]]);
  for (let i = 0; i < 17; i++) { const x = -92 + i * 11.5, t = -82 + Math.abs(i - 8) * 6.4, l = 14 + ((i * 7) % 5) * 7; curve(g, i % 3 ? C.waxMid : C.wax, 4 - (i % 3) * 0.6, [x * 0.8, t], [x * 0.9 + s, t + l * 0.6], [x * 0.95, t + l]); oval(g, i % 3 ? C.waxMid : C.wax, x * 0.95, t + l, 2.7, 3.6); }
  [[-72, -20, 1.5, -0.3], [-50, -44, 1.3, 0.1], [-32, -20, 1.7, 0.2], [-8, -42, 1.2, -0.1], [10, -20, 1.6, 0], [36, -48, 1.3, 0.2], [44, -20, 1.8, -0.15], [72, -26, 1.4, 0.3], [-90, -8, 1, 0], [90, -9, 1, 0], [-20, -64, 1, 0.3], [58, -8, 1, 0.4]].forEach(([x, y, z, r], i) => pressedFace(g, x + Math.sin(p + i) * 1.2, y + Math.cos(p + i * 2) * 1.2, z, r, 0.4 + 0.8 * Math.abs(Math.sin(p * 0.5 + i)) + k * 0.7));
  for (const [x, y, h] of [[-78, -52, 14], [-60, -68, 18], [-40, -80, 15], [48, -79, 17], [66, -66, 20], [84, -46, 13]]) candle(g, x, y + 4, h, 5, true, s * 1.4);
  // Her: hair, apron, throat, ladle.
  const arm = (d) => { const up = open ? [[d * 22, ty + 14], [d * 52, ty - 4 - k * 12], [d * 62, ty - 46 - k * 16 + s * 3]] : [[d * 21, ty + 15], [d * 46, ty + 26 + s * 2 * d], [d * 57, ty + 56 + c * 3]]; flesh(g, up, 9, 5, d < 0 ? "#54463a" : C.skinDark, d < 0 ? C.skinMid : C.skin); hand(g, d < 0 ? C.skinMid : C.skin, ...up[2], open ? -Math.PI / 2 + d * 0.3 : 1.2 - d * 0.2, 19, 5, 1.1, 2.6); return up[2]; };
  blob(g, C.hair, [[-24, ty - 6], [-22, ty - 50], [0, ty - 66], [22, ty - 50], [25, ty - 4], [30, ty + 34], [14, ty + 18], [-16, ty + 20], [-32, ty + 32]]); arm(-1);
  blob(g, C.blood, [[-25, ty + 34], [-23, ty + 6], [0, ty - 5], [23, ty + 6], [27, ty + 34], [0, ty + 42]]); blob(g, C.linenMid, [[-14, ty + 40], [-14, ty + 10], [0, ty + 4], [14, ty + 10], [17, ty + 40], [0, ty + 46]]); for (let i = 0; i < 9; i++) line(g, i % 2 ? C.blood : C.rawDark, 1.7, [-12 + i * 3, ty + 14 + (i % 3) * 5], [-13 + i * 3.2, ty + 30 + (i % 4) * 3]);
  limb(g, C.skinDark, [[0, ty + 6], [0, ty - 14]], 11, 10); for (const x of [-3, 2]) line(g, C.skin, 1.2, [x, ty + 2], [x, ty - 12]);
  blob(g, C.skinMid, [[-15, ty - 28], [-13, ty - 48], [0, ty - 55], [14, ty - 48], [16, ty - 28], [9, ty - 11 + k * 11], [0, ty - 7 + k * 15], [-9, ty - 11 + k * 11]]); blob(g, C.skin, [[-2, ty - 30], [-1, ty - 49], [9, ty - 48], [13, ty - 31], [7, ty - 20]]);
  gaunt(g, [[-6, ty - 33, 3.4], [7, ty - 33, 3.4]], { cheeks: [[-10, ty - 20, 3.2], [12, ty - 20, 2.6, -0.3]], nose: [1, ty - 25, 2] });
  // Eyes sewn shut; she does not need them.
  for (const x of [-6, 7]) { oval(g, C.rawDark, x, ty - 33, 4.6, 3); line(g, C.hole, 1.6, [x - 4.5, ty - 33], [x + 4.5, ty - 32]); for (let i = -1; i <= 1; i++) line(g, C.linen, 0.9, [x + i * 2.6, ty - 36.5], [x + i * 2.6 + 0.6, ty - 29.5]); curve(g, C.wax, 1.9, [x, ty - 30], [x + 0.8, ty - 20], [x - 0.5, ty - 10 + s]); }
  if (open) { blob(g, C.hole, [[-9, ty - 20], [1, ty - 23], [11, ty - 20], [10, ty - 8 + k * 9], [1, ty - 5 + k * 14], [-7, ty - 8 + k * 9]]); oval(g, "#c4501c", 1, ty - 6 + k * 5, 4.6, 6 * k); teeth(g, -8, ty - 20, 10, ty - 20, 7, 5.5, 1.2); teeth(g, 7, ty - 5 + k * 8, -4, ty - 5 + k * 8, 4, 4, 1.1); }
  else { curve(g, C.hole, 2, [-6, ty - 18], [1, ty - 14], [8, ty - 19]); for (let i = 0; i < 4; i++) line(g, C.linen, 0.8, [-3 + i * 3, ty - 19], [-3 + i * 3, ty - 14]); }
  curve(g, C.linen, 5, [-17, ty - 42], [0, ty - 57], [18, ty - 42]); for (let i = 0; i < 7; i++) { const q = -Math.PI * (0.14 + i * 0.12); candle(g, 0 + Math.cos(q) * 19, ty - 38 + Math.sin(q) * 20, 9 + (i === 3 ? 6 : i % 2 ? 0 : 3), 3.4, true, s); }
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) curve(g, i % 2 ? "#2d1f1c" : "#0c0706", 2, [d * 15, ty - 44], [d * (20 + i * 2), ty - 16], [d * (19 + i * 3) + s * 2, ty + 14 + i * 6]);
  const tip = arm(1); if (!open) { line(g, C.ironDark, 3.4, [tip[0] - 4, tip[1] + 6], [tip[0] + 14, tip[1] - 34]); line(g, C.iron, 1.4, [tip[0] - 3, tip[1] + 4], [tip[0] + 14, tip[1] - 33]); oval(g, C.ironDark, tip[0] - 7, tip[1] + 12, 9, 6, 0.3); oval(g, C.wax, tip[0] - 6, tip[1] + 10, 6.5, 3, 0.3); }
};

// One man where there should be six. He has the box on his back and the box is not empty.
export function bearer(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), low = w * (1 - a) + a, bend = 0.12 + low * 0.95, bob = Math.abs(c) * 2;
  const leg = (d, x) => [[x, -30 + low * 6], [x + 6 + d * 8, -16], [x - 2 + d * (13 + a * 6), -Math.max(0, -c * d) * 5]];
  for (const [d, x, f] of [[-s, -5, 1], [s, 4, 0]]) { const l = leg(d, x); flesh(g, l, 7.5, 5, f ? "#120c0b" : "#1b1312", "#322624"); blob(g, "#0e0908", [[l[2][0] - 5, 1 + l[2][1]], [l[2][0] - 4, -5 + l[2][1]], [l[2][0] + 5, -4 + l[2][1]], [l[2][0] + 11, 1 + l[2][1]]]); }
  g.save(); g.translate(0, -29 + low * 6 - bob); g.rotate(bend);
  // The coffin, lid slipping, somebody's arm out of it.
  g.save(); g.translate(-13, -24); g.rotate(-0.06 + s * 0.02);
  poly(g, "#140c07", [[-12, 34], [-18, -8], [-11, -42], [11, -42], [17, -8], [11, 34]]); poly(g, C.wood, [[-8, 31], [-13, -8], [-8, -38], [8, -38], [13, -8], [8, 31]]); poly(g, C.woodLight, [[2, 30], [4, -37], [8, -37], [12, -8], [8, 30]]);
  for (const x of [-4, 1]) line(g, C.woodDark, 0.9, [x, 28], [x * 1.3, -35]); for (const [x, y, l] of [[-8, -20, 14], [-6, 6, 16], [4, -4, 18], [8, -24, 12], [6, 14, 10], [-2, -34, 9]]) { curve(g, "rgba(20,10,5,0.6)", 0.6, [x, y], [x + 0.9, y + l * 0.5], [x - 0.3, y + l]); curve(g, "rgba(214,164,106,0.25)", 0.5, [x + 1.2, y], [x + 2, y + l * 0.5], [x + 0.9, y + l]); } line(g, C.hole, 1.3, [7, 28], [6, 19], [7.4, 13]); for (const [x, y] of [[-9, 14], [5, -14], [9, 2], [-4, -5]]) oval(g, C.hole, x, y, 0.7); line(g, C.brass, 2.6, [0, -30], [0, -8]); line(g, C.brass, 2.6, [-6, -23], [6, -23]); poly(g, C.hole, [[-14, -14], [-9, -16], [-7, 6], [-11, 8]]);
  flesh(g, [[-10, -4], [-20, 3 + s * 2], [-22, 17 + s * 4]], 3.6, 2.2); hand(g, C.skin, -22, 17 + s * 4, 1.6, 8, 4, 0.8, 1.3); for (const y of [-34, 26]) for (const x of [-6, 6]) oval(g, C.ironDark, x, y, 1.3); g.restore();
  // Coat, straps, and the back of a neck that has given up.
  poly(g, C.clothDark, [[-11, 5], [-10, -18], [-4, -31], [7, -31], [12, -18], [11, 6], [6, 1], [2, 8], [-3, 1], [-7, 7]]); blob(g, C.cloth, [[-3, 2], [-2, -26], [6, -29], [10, -16], [9, 3]]);
  folds(g, [[[-5, -28], [-7, -14], [-7, 4]], [[2, -10], [3, -3], [3, 5]]], 1.3);
  line(g, C.woodLight, 2.8, [-7, -29], [9, -5]); line(g, C.woodLight, 2.8, [-9, -8], [10, -22]); oval(g, C.brass, 2, -15, 2.4);
  g.save(); g.translate(9, -31); g.rotate(0.5 - low * 0.75); limb(g, C.skinDark, [[-4, 2], [1, -5]], 7, 6); blob(g, C.skinMid, [[-6, -5], [-5, -16], [3, -20], [11, -14], [11, -6], [5, 0]]); blob(g, C.skin, [[2, -5], [2, -17], [8, -14], [9, -7]]);
  gaunt(g, [[5, -11, 2.6], [10.4, -11, 2]], { cheeks: [[4, -5, 2.2, 0.6]], cracks: [[[4, -19], [5.4, -17], [4.6, -15]]] });
  // Pennies on the eyes, linen round the jaw.
  oval(g, C.brassDark, 5, -11, 3.2); oval(g, C.brassLight, 5.4, -11.4, 1.9); oval(g, C.brassDark, 10.6, -11, 2.3, 3); oval(g, C.brassLight, 10.8, -11.4, 1.2, 1.8);
  curve(g, C.linen, 2.8, [-1, -20], [-2, -8], [4, 1], [11, -3]); oval(g, C.hole, 8, -3.5, 2.6, 1.2 + a * 3 + w); for (let i = 0; i < 4; i++) line(g, C.hair, 1.1, [-4 + i * 2, -18], [-8 + i * 1.5, -9 + i]); g.restore();
  flesh(g, [[8, -26], [19, -17], [9 + low * 9, -6 - low * 14]], 5.5, 3.8); hand(g, C.skin, 9 + low * 9, -6 - low * 14, 2.3 - low * 2.2, 8, 4, 0.7, 1.8);
  g.restore();
}

// She keeps them lit. When she lifts her hands, more of them get up.
export function wife(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = Math.max(w, a);
  g.translate(0, -Math.abs(s) * 1.2);
  // A skirt of candles, all the way to the ground.
  blob(g, C.waxDark, [[-24 - s, 0], [-21, -22], [-10, -44], [8, -44], [20, -22], [24 - s, 0], [0, 4]]); blob(g, C.waxMid, [[-10, 0], [-9, -24], [0, -42], [9, -40], [18, -20], [20, 0], [4, 2]]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const x = (i - (5 - r) / 2) * (8.2 - r * 0.8) + s * (1 - r * 0.3), y = -1 - r * 12; candle(g, x, y, 9 + ((i * 5 + r) % 3) * 2, 3.8, r !== 0 || i % 2 === 0, s * 0.8); }
  blob(g, C.clothDark, [[-9, -40], [-11, -58], [-5, -68], [6, -68], [11, -58], [9, -40], [0, -36]]); blob(g, C.cloth, [[0, -40], [0, -62], [6, -66], [9, -56], [8, -42]]); line(g, C.linenDark, 2, [-8, -43], [8, -43]);
  folds(g, [[[-5, -64], [-7, -54], [-6, -42]], [[4, -64], [3, -54], [3, -43]]], 1.1); for (let i = 0; i < 4; i++) oval(g, C.linenMid, 0.4, -63 + i * 5, 0.8);
  // A ring of keys, and thumbs on a string.
  curve(g, C.brass, 1.2, [-7, -43], [-10, -36], [-7, -31]); for (let i = 0; i < 4; i++) { line(g, C.skinMid, 2.2, [-3 + i * 3.4, -42], [-3 + i * 3.4 + s * 0.5, -37]); oval(g, C.tooth, -3 + i * 3.4 + s * 0.5, -36.5, 0.9, 0.7); }
  const far = [[-8, -63], [mix(-18, -22, up), mix(-52, -72, up)], [mix(-9, -25, up), mix(-45, -96, up)]]; flesh(g, far, 4, 2.6, "#54463a", C.skinMid); hand(g, C.skinMid, ...far[2], mix(0.4, -1.7, up), 10, 5, 0.6 + up * 0.7, 1.4);
  limb(g, C.skinDark, [[0, -65], [1, -73]], 6, 5.5); g.save(); g.translate(2, -80); g.rotate(-up * 0.35 + s * 0.03);
  blob(g, "#0f0a09", [[-12, 8], [-13, -8], [-4, -18], [7, -16], [11, -5], [8, 6], [-2, 14]]); blob(g, C.skinMid, [[-4, 5], [-5, -8], [3, -13], [9, -8], [9, 2], [4, 9]]); blob(g, C.skin, [[2, 2], [2, -10], [7, -8], [8, 1], [5, 6]]);
  folds(g, [[[-9, 6], [-11, -6], [-4, -16]], [[-6, 8], [-8, -5], [-1, -14]]], 1.2); gaunt(g, [[0, -3.5, 2.4], [6.5, -3.5, 2.2]], { cheeks: [[-0.6, 3, 1.8], [7.4, 3, 1.5, -0.3]] });
  // Two wicks where she used to look out.
  for (const x of [0, 6.5]) { oval(g, C.hole, x, -3.5, 2.3, 2.8); flame(g, x, -3 - up, 4.5 + up * 4, s * 0.8); curve(g, C.wax, 1.6, [x, -1], [x - 0.6, 4], [x + 0.4, 8 + s]); }
  oval(g, C.hole, 3.6, 5.5 + up, 1.6 + up, 0.9 + up * 3.4); g.restore();
  const near = [[8, -63], [mix(18, 22, up), mix(-51, -73, up)], [mix(13, 26, up), mix(-47, -98, up)]]; flesh(g, near, 4, 2.6); hand(g, C.skin, ...near[2], mix(0.2, -1.4, up), 11, 5, 0.6 + up * 0.7, 1.5);
  if (up < 0.5) candle(g, 19, -47, 13, 4, true, c);
}

// Everything it ate is still in there, and it is coming back up.
export function blister(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), z = 1 + w * 0.3 + a * 0.42, hop = Math.abs(c) * 3 * (1 - w);
  for (const d of [-1, 1]) { const x = d * 6 + s * d * 8, l = Math.max(0, c * d) * 5; flesh(g, [[d * 6, -16], [d * 9 + s * d * 5, -9], [x, -l]], 4, 2.6); hand(g, C.skinMid, x, -l, 0.2, 5, 4, 0.7, 1.4, 0); }
  flesh(g, [[-14, -30 - hop], [-24, -24 + s * 2], [-22 - w * 4, -12 - w * 16]], 3.2, 2, "#54463a", C.skinMid); hand(g, C.skinMid, -22 - w * 4, -12 - w * 16, 1.6 - w * 2.6, 6, 4, 0.9, 1.1);
  // Both arms are behind it now. There is no room for them anywhere else.
  const ax = 20 * z + 3; flesh(g, [[12 * z, -31 - hop], [ax, -26 - s * 2], [ax - 1 + w * 4, -13 - w * 18]], 3.2, 2); hand(g, C.skin, ax - 1 + w * 4, -13 - w * 18, 1.4 - w * 2.6, 6.5, 4, 0.9, 1.2);
  g.save(); g.translate(0, -27 - hop); g.scale(z, z * (1 + s * 0.03));
  blob(g, "#7a4030", [[-17, 9], [-20, -4], [-12, -17], [3, -20], [17, -11], [20, 4], [11, 15], [-7, 16]]); blob(g, "#a9654a", [[-9, 8], [-11, -7], [0, -17], [13, -10], [16, 3], [7, 12]]); blob(g, "#c98a66", [[3, 2], [3, -13], [11, -9], [13, 0], [8, 6]]);
  // Veins and blisters, lit from inside.
  for (const [q, l] of [[-2.6, 15], [-1.4, 14], [2.4, 13], [0.6, 12]]) curve(g, C.rawDark, 1.2, [0, 0], [Math.cos(q) * l * 0.5 + 2, Math.sin(q) * l * 0.5], [Math.cos(q) * l, Math.sin(q) * l]);
  for (const [x, y, r] of [[-10, 2, 4], [-4, -10, 3.4], [6, 6, 4.6], [11, -5, 3], [-3, 7, 2.6], [-14, -7, 2.4]]) { const k = r * (1 + w * 0.5 + a * 0.6); oval(g, "#8f3a1c", x, y, k + 1); oval(g, w > 0.5 || a ? "#f5a545" : "#d9863a", x, y, k); oval(g, "#ffe9b0", x + k * 0.25, y - k * 0.3, k * 0.42); }
  // The face has been pushed up out of the way.
  for (const [x, q] of [[-3, -9], [2, -8], [9, -9], [13, -11]]) curve(g, "#7a4030", 2, [4, -14], [(x + 4) / 2, -11], [x, q]);
  blob(g, C.skinDark, [[-3, -12], [-4, -20], [-1, -27], [5, -29], [11, -25], [12, -17], [9, -11], [3, -9]]); blob(g, C.skin, [[0, -15], [0, -22], [4, -27], [9, -23], [10, -16], [6, -12]]);
  gaunt(g, [[2.6, -20.6, 1.7], [8, -20.6, 1.5]], { cheeks: [[0.4, -15.6, 1.3], [9.6, -15.6, 1.2, -0.3]], cracks: [[[5, -28], [6, -26], [5, -24.4]]] }); oval(g, C.hole, 2.6, -20.6, 1.6, 2.1, 0.2); oval(g, C.hole, 8, -20.6, 1.4, 2, -0.2); blob(g, C.hole, [[2.6, -15], [5.4, -17], [8.4, -15], [7.6, -11.6 + w * 3], [5.4, -10.6 + w * 3.4], [3.4, -11.6 + w * 3]]); teeth(g, 3, -15.6, 8, -15.6, 4, 1.4, 0.5); for (let i = 0; i < 4; i++) curve(g, C.hair, 0.8, [1 + i * 2, -27], [-3 + i, -26], [-4 + i + s, -19 + i]); g.restore();
}

// They dig from the other side. o.k is how far out it has got.
export function under(g, { p, k = 1 }) {
  const s = Math.sin(p), c = Math.cos(p), sink = (1 - k) * 58;
  oval(g, "#0b0705", 0, 0, 25, 8);
  g.save(); g.beginPath(); g.rect(-60, -110, 120, 112); g.clip(); g.translate(0, sink);
  const near = [[9, -38], [25, -52 - s * 5], [33 + c * 4, -36 + s * 8]]; flesh(g, near, 6.4, 3.6); hand(g, C.skin, ...near[2], 0.8 - s * 0.3, 18, 5, 1.1, 2.2);
  flesh(g, [[-9, -40], [-22, -52 + s * 4], [-30 + c * 4, -34 - s * 7]], 6, 3.4, "#54463a", C.skinMid); hand(g, C.skinMid, -30 + c * 4, -34 - s * 7, 2.2 + s * 0.3, 16, 5, 1.1, 2);
  blob(g, C.skinDark, [[-13, 6], [-12, -22], [-14, -42], [0, -50], [14, -42], [12, -22], [13, 6]]); blob(g, C.skinMid, [[-6, 4], [-5, -24], [-4, -42], [8, -44], [9, -22], [9, 4]]);
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) curve(g, C.skin, 1.4, [1, -39 + i * 6], [1 + d * 8, -40 + i * 6], [1 + d * 10, -34 + i * 6]); line(g, C.tooth, 2.4, [1, -42], [1, -4]);
  blob(g, "#241810", [[-13, -40], [-6, -48], [-8, -36]]); blob(g, "#241810", [[6, -12], [13, -18], [12, -4]]);
  // Mostly mouth, packed with earth.
  g.save(); g.translate(2 + s, -54); g.rotate(0.14 + s * 0.1); blob(g, C.skinMid, [[-11, 5], [-12, -8], [-3, -19], [8, -17], [13, -6], [11, 8], [2, 14]]); blob(g, C.skin, [[0, -2], [0, -15], [7, -14], [10, -4]]); blob(g, C.hole, [[-7, 0], [2, -4], [10, 0], [8, 10 + c], [2, 13 + c], [-5, 9]]); teeth(g, -6, -1, 9.5, -1, 7, 5, 1); teeth(g, 7, 10 + c, -4, 9 + c, 5, 4, 1); blob(g, "#3a2818", [[-2, 6], [3, 3], [6, 7], [2, 11]]); gaunt(g, [[-3.5, -8.5, 2], [6, -8.5, 1.8]], { cheeks: [[-8, 1, 2]], cracks: [[[4, -17], [5, -14.6], [3.8, -12.6]]] }); oval(g, C.hole, -3.5, -8.5, 2.2, 1.5, 0.4); oval(g, C.hole, 6, -8.5, 2, 1.4, -0.4);
  for (let i = 0; i < 5; i++) curve(g, C.hair, 1.2, [-6 + i * 2.4, -17], [-12 + i, -8], [-13 + i * 1.5 + s * 2, 4]); g.restore();

  g.restore();
  for (let i = 0; i < 13; i++) { const q = (i / 13) * TAU; if (Math.sin(q) > -0.35) oval(g, i % 2 ? "#3b2d1f" : "#271c13", Math.cos(q) * 25, Math.sin(q) * 7 + 1, 6.5, 4); }
}

/* Only in one place each -------------------------------------------------- */
// Churchyard. It got down off its plinth, and it has not stopped crying since.
export function saint(g, { p, w, a }) {
  const s = Math.sin(p), up = Math.max(w, a), D = C.stoneDark, S = C.stone, L = C.stoneLight; g.rotate(s * 0.035); g.translate(0, -Math.abs(s) * 1.5);
  for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const lift = up * (34 - i * 3), x = d * (22 + i * 3.4 + up * 9); limb(g, i % 2 ? D : "#58544b", [[d * 6, -60], [x, -82 + i * 7 - lift], [x + d * (5 - i), -48 + i * 7 - lift * 0.75]], 6, 2.4); line(g, S, 0.9, [x, -81 + i * 7 - lift], [x + d * (4 - i), -50 + i * 7 - lift * 0.75]); }
  poly(g, D, [[-20 - s * 2, 1], [-14, -36], [-9, -66], [8, -66], [14, -36], [20 - s * 2, 1], [8, -3], [1, 2], [-8, -3]]); blob(g, S, [[-9, -3], [-6, -40], [-2, -64], [8, -62], [12, -34], [16, -2], [4, -5]]); blob(g, L, [[7, -8], [6, -40], [7, -58], [11, -40], [14, -8]]);
  folds(g, [[[-7, -56], [-12, -30], [-16 - s, -2]], [[1, -48], [1, -26], [-3, -3]], [[8, -52], [11, -28], [13 - s, -3]]], 1.7, "rgba(226,220,200,0.2)"); for (const [x, y, r] of [[-11, -8, 3], [-7, -4, 2.4], [12, -7, 2.8], [-9, -30, 1.8], [9, -5, 2]]) oval(g, "rgba(66,78,42,0.5)", x, y, r * 1.3, r);
  for (const x of [-9, -2, 5]) curve(g, D, 1.4, [x * 0.5, -50], [x, -28], [x * 1.4 - s, -5]); line(g, INK, 1.3, [-6, -58], [1, -46], [-4, -34], [3, -20]);
  g.save(); g.translate(1, -70); g.rotate(0.12 - up * 0.45); blob(g, D, [[-10, 6], [-11, -10], [-3, -19], [8, -17], [12, -6], [9, 5], [0, 10]]); blob(g, S, [[-4, 5], [-6, -8], [2, -16], [9, -12], [11, -3], [7, 6]]); blob(g, L, [[4, 2], [5, -11], [9, -9], [10, -2]]);
  // The face has come away. There was another one behind it.
  blob(g, C.hole, [[-3, 3], [-2, -9], [4, -13], [10, -8], [9, 2], [4, 7]]); oval(g, C.raw, 4, -3, 4.6, 6.5); oval(g, C.tooth, 2, -6, 2.1); oval(g, C.tooth, 7, -6, 2); oval(g, C.hole, 2.6, -6, 1); oval(g, C.hole, 7.5, -6, 1); oval(g, C.hole, 4.8, 0.5, 2, 1.2 + up * 3); g.restore();
  for (const x of [3, 8]) curve(g, C.blood, 1.7, [x, -72 + up * 3], [x - 1, -56], [x + 1, -36], [x, -20]);
  for (const d of [-1, 1]) { const e = [d * mix(9, 24, up), mix(-50, -92, up)]; limb(g, S, [[d * 9, -59], [d * mix(17, 22, up), mix(-48, -72, up)], e], 6, 4); hand(g, L, ...e, mix(d > 0 ? 2.4 : 0.7, -1.57, up), 9, 4, 0.7 + up * 0.5, 2.1); }
}

// Fen. It has been holding its breath since the spring.
export function drowned(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), reach = Math.max(w * 0.4, a), P = "#7f8f7c", M = "#56645a", D = "#333e37";
  for (const d of [-1, 1]) { const x = d * 4 + s * d * 9; flesh(g, [[d * 4, -30], [d * 6 + s * d * 6, -15], [x, -Math.max(0, c * d) * 4]], 6.5, 4.5, D, M); hand(g, M, x, -Math.max(0, c * d) * 4, 0.1, 7, 4, 0.7, 1.7, 0); }
  g.save(); g.translate(0, -29); g.rotate(0.22 + reach * 0.5 - w * (1 - a) * 0.5 + s * 0.05);
  // Swollen, and tied with weed.
  blob(g, D, [[-13, 6], [-15, -10], [-10, -28], [2, -34], [12, -26], [15, -8], [11, 7], [0, 10]]); blob(g, M, [[-6, 6], [-8, -10], [-3, -27], [8, -26], [13, -9], [9, 6]]); blob(g, P, [[4, 0], [3, -14], [7, -24], [11, -12], [9, 0]]); for (let i = 0; i < 4; i++) curve(g, "#28321f", 2.4, [-13, -22 + i * 8], [0, -17 + i * 8], [13, -23 + i * 8]); oval(g, C.hole, 4, -6, 3.4, 4.6); curve(g, "#101712", 3, [4, -5], [9, 0], [6 + s * 2, 7]);
  const arm = (y, far) => { const f = [mix(far ? 17 : 15, 50, reach), mix(far ? -12 : 0, -20, reach) + y]; flesh(g, [far ? [4, -28] : [-1, -18], far ? [mix(16, 27, reach), -30] : [mix(9, 24, reach), mix(-7, -17, reach)], f], 5.2, 3.2, D, far ? M : P); hand(g, far ? M : P, ...f, mix(1.2, 0.05, reach), 15, 5, 0.7 + reach * 0.6, 1.7); }; arm(-5, true);
  g.save(); g.translate(5, -36); g.rotate(-0.1 - w * 0.3); blob(g, D, [[-9, 5], [-10, -9], [-1, -16], [9, -13], [12, -4], [9, 7], [0, 10]]); blob(g, M, [[-4, 5], [-5, -8], [3, -14], [10, -9], [10, 3], [4, 8]]); gaunt(g, [[2, -4.5, 2.4], [8, -4.5, 2.1]], { cheeks: [[0, 2, 2], [10, 2, 1.6, -0.3]] }); for (const [x, y] of [[9, 7], [11, 4], [7, 8]]) { oval(g, "#262c24", x, y, 1.5); oval(g, "#9aa58c", x, y - 0.3, 0.9); oval(g, C.hole, x, y - 0.3, 0.4); } oval(g, "#c6cdb0", 2, -4.5, 2.6); oval(g, "#c6cdb0", 8, -4.5, 2.3); oval(g, C.hole, 5.5, 4, 2.8, 1.8 + Math.max(w, a) * 4); for (let i = 0; i < 8; i++) curve(g, i % 2 ? "#0f1511" : "#1e281e", 2.2, [-6 + i * 1.7, -13], [-13 + i * 1.5, 0], [-12 + i * 1.8 + s * 2, 17 + (i % 3) * 5]); g.restore(); arm(3, false);
  for (const x of [-9, 1, 9]) line(g, "#9db3a4", 1.2, [x, 9 + (c + 1) * 2], [x, 14 + (c + 1) * 3]); g.restore();
}

// Fen. It walks on what is left of the others' legs, and it fishes.
export function stilt(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), jab = a, back = w * (1 - a), P = C.skin, M = C.skinMid;
  for (const d of [-1, 1]) { const lift = Math.max(0, c * d) * 10, x = d * 6 + s * d * 17; flesh(g, [[d * 3, -64], [d * 10 + s * d * 4, -36 - lift], [x, -lift]], 4, 2.6, "#46463a", d > 0 ? M : "#66675a"); for (const q of [-0.4, 0.2, 0.8]) line(g, "#66675a", 1.4, [x, -lift], [x + Math.cos(q) * 8, 1 - lift + Math.sin(q) * 3]); }
  g.save(); g.translate(0, -66); g.rotate(0.35 - back * 0.45 + jab * 0.6 + s * 0.03);
  blob(g, "#1d2018", [[-17, 5], [-20, -8], [-8, -18], [8, -17], [13, -6], [8, 6], [-5, 9]]); blob(g, "#343829", [[-9, 4], [-11, -8], [-2, -15], [8, -13], [10, -4], [4, 5]]); for (let i = 0; i < 6; i++) limb(g, i % 2 ? "#14170f" : "#2a2e20", [[-13 + i * 3, -2], [-22 + i * 2, 8 + i], [-24 + i * 4, 18 + s * 2]], 4, 1.4); for (let i = 0; i < 4; i++) curve(g, M, 1.4, [-2 + i * 3, -13], [i * 3, -5], [-3 + i * 3, 3]);
  // All neck. The beak is two shin bones.
  const h = [mix(20, 36, jab) - back * 24, mix(-38, -10, jab) - back * 8]; flesh(g, [[6, -12], [mix(22, 25, jab) - back * 16, -25], h], 5, 4, "#46463a", P); g.save(); g.translate(...h); g.rotate(0.45 - back * 0.3 - jab * 0.75);
  blob(g, C.skinDark, [[-8, 5], [-9, -7], [0, -11], [8, -7], [8, 4], [0, 8]]); blob(g, P, [[-4, 3], [-5, -6], [2, -9], [7, -5], [6, 3]]); const open = 0.1 + back * 0.28; for (const d of [-1, 1]) { g.save(); g.translate(5, d); g.rotate(d * open * 0.6); poly(g, C.tooth, [[-1, -2.6], [36, d * -1.2], [-1, 2.6]]); line(g, C.linenDark, 0.9, [2, 0], [28, 0]); g.restore(); } oval(g, C.hole, 1.5, -4, 2.6); oval(g, "#e8c98a", 1.9, -4, 1.1); for (let i = 0; i < 5; i++) curve(g, C.hair, 1.3, [-5 + i * 2, -9], [-12 + i, -8], [-14 + i * 2, 3 + s * 2]); g.restore(); g.restore();
}

// Rendering house. He feeds it, and it lets him stay.
export function stoker(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), out = a, D = "#1c1210", M = "#3a2620";
  for (const d of [-1, 1]) { const x = d * 6 + s * d * 9; flesh(g, [[d * 6, -26], [d * 8 + s * d * 5, -13], [x, -Math.max(0, c * d) * 4]], 8, 6, D, M); blob(g, "#0d0807", [[x - 6, 1], [x - 5, -7], [x + 5, -7], [x + 11, 1]]); }
  g.save(); g.translate(0, -26 - Math.abs(c)); g.rotate(0.12 - up * 0.32 + out * 0.36);
  blob(g, D, [[-16, 5], [-18, -14], [-11, -32], [4, -36], [15, -27], [18, -8], [13, 6]]); blob(g, "#5c3527", [[-6, 4], [-8, -14], [-2, -31], [11, -28], [15, -9], [10, 4]]); poly(g, "#2b1a12", [[-6, 8], [-5, -20], [12, -21], [14, 8], [8, 4], [3, 9], [-1, 4]]); line(g, "#130b08", 2.4, [-5, -20], [-2, -33]); line(g, "#130b08", 2.4, [12, -21], [7, -34]);
  // A stove door where the stomach was.
  oval(g, C.ironDark, 4, -8, 9.5, 9); oval(g, C.iron, 4, -8, 7.6, 7.2); oval(g, "#7d210b", 4, -8, 5.8, 5.6); oval(g, up > 0.2 || out ? "#ffd27a" : "#ee8a30", 4, -7.5, 4, 3.6); for (const x of [0.8, 4, 7.2]) line(g, C.ironDark, 1.5, [x, -13], [x, -3]);
  g.save(); g.translate(4, -38); g.rotate(-up * 0.3); blob(g, D, [[-8, 5], [-9, -8], [0, -14], [9, -10], [10, 2], [4, 8]]); blob(g, "#6b4030", [[-3, 4], [-4, -7], [3, -12], [9, -7], [8, 3]]); g.fillStyle = C.ironDark; g.fillRect(-4, -8, 15, 6); for (const x of [1, 7.4]) { oval(g, C.iron, x, -5, 3.3); oval(g, "#f29a3a", x, -5, 2); } gaunt(g, [], { cheeks: [[-1.4, 1.6, 2]], cracks: [[[1, -13], [2.4, -11], [1.6, -9]]] }); blob(g, C.hole, [[0, 0], [7, -1], [8, 3 + up * 3 + out * 3], [3, 5 + up * 3 + out * 3]]); g.restore();
  // The shovel, loaded.
  const h = [mix(16, 26, out) - up * 12, mix(-14, -20, out) - up * 20], q = mix(0.5, 0.05, out) - up * 1.35; for (const o of [-6, 3]) flesh(g, [[8, -27 + o * 0.4], [15 - up * 5, -17 + o * 0.6 - up * 6], [h[0] + o, h[1] + o * 0.4]], 5.5, 4, D, "#7d4c38"); g.save(); g.translate(...h); g.rotate(q); line(g, C.woodDark, 3.6, [-20, 0], [21, 0]); line(g, C.wood, 1.3, [-19, -0.8], [21, -0.8]); poly(g, C.ironDark, [[19, -8], [38, -7], [41, 0], [38, 7], [19, 8]]); poly(g, C.iron, [[21, -5], [36, -4], [38, 0], [36, 3], [21, 3]]); if (!out) for (const [x, y] of [[25, -6], [32, -7], [29, -11]]) { oval(g, "#7d210b", x, y, 5, 4); oval(g, "#f08a2c", x, y - 0.6, 3.2, 2.4); } g.restore(); g.restore();
}

// Rendering house. It was let out before it had finished.
/* Rendered: old wax, dirtier than a candle. */
const puddle = (g, s) => { blob(g, WD, [[-28, 1], [-21, -6], [0, -9], [22, -6], [29 + s * 2, 1], [9, 6], [-13, 6]]); blob(g, WM, [[-19, 0], [-10, -5], [6, -6], [20, -2], [10, 3], [-8, 3]]); };
const drip = (g, x, y, l, w, col = WL) => { limb(g, col, [[x, y], [x + 0.4, y + l]], w, w * 0.6); oval(g, col, x + 0.4, y + l, w * 0.62, w * 0.9); };
// Everything below the ribs has gone soft: a spine, and wax hanging down to the floor in ropes.
const softened = (g, s, top = -22) => {
  for (const [x, w] of [[-9, 6], [-4, 4], [9, 6.5], [13, 3.6]]) limb(g, WD, [[x * 0.7, top], [x + s, top * 0.45], [x * 1.35, 1]], w, w * 1.5);
  blob(g, "#1c0d09", [[-4, top + 3], [6, top + 3], [7, -8], [3, -3], [-4, -8]]);
  for (let i = 0; i < 6; i++) { oval(g, "#7f7050", 1.6 + s * 0.4, top + 1 + i * 3.4, 3, 1.7); oval(g, C.tooth, 2.2 + s * 0.4, top + 0.6 + i * 3.4, 1.9, 1); }
  for (const [x, w] of [[-8, 2.6], [10, 3], [14, 1.5]]) limb(g, WL, [[x * 0.7 + 1, top + 1], [x + 1 + s, top * 0.45], [x * 1.3, -1]], w, w * 1.3);
};
const meltArm = (g, s, c, w, a, d) => {
  const up = w * (1 - a);
  const e = d > 0 ? [mix(24, 40, a) - up * 5, mix(-14, -6, a) - up * 46] : [-23 - s, -10 + s * 2], k = [d * 20, -33 - (d > 0 ? up * 14 : 0)];
  flesh(g, [[d * 11, -45], k, e], 5.6, 3, WD, d > 0 ? WL : WM); hand(g, d > 0 ? WL : WM, ...e, d > 0 ? 1 - up * 2.4 - a * 0.3 : 1.8, 17, 5, 0.75, 1.9, 0.4);
  for (const q of [0.35, 0.75]) drip(g, mix(k[0], e[0], q), mix(k[1], e[1], q) + 1, 7 + c * d * 1.5, 1.6, WM);
};
/** The face has slid down off the head and onto the chest, and is still using it. */
export function melted(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), j = up * 6 + a * 7;
  puddle(g, s); g.save(); g.translate(0, -4); g.scale(1, 1 + up * 0.1 - a * 0.12); softened(g, s); g.rotate(s * 0.05 + a * 0.34 - up * 0.16); meltArm(g, s, c, w, a, -1);
  blob(g, WD, [[-14, -18], [-17, -36], [-13, -48], [-2, -53], [12, -50], [15, -46], [17, -35], [14, -18], [1, -14]]); blob(g, WM, [[-5, -18], [-9, -36], [-6, -47], [4, -50], [12, -46], [14, -34], [11, -19], [3, -16]]);
  // Where it used to be.
  limb(g, WD, [[2, -46], [6, -57]], 8, 7); g.save(); g.translate(9, -64); g.rotate(0.5 + s * 0.09 - up * 0.45);
  blob(g, WD, [[-10, 6], [-12, -5], [-6, -15], [5, -16], [12, -8], [12, 4], [6, 11], [-4, 11]]); blob(g, WM, [[-4, 6], [-6, -5], [0, -13], [7, -11], [10, -2], [7, 8], [1, 9]]);
  for (const [x, y, r] of [[-1, -3, 3.4], [7, -2, 3]]) { oval(g, "#241208", x, y, r, r * 1.15); curve(g, WL, 1.2, [x - r, y - r * 0.6], [x, y - r * 1.4], [x + r, y - r * 0.5]); }
  blob(g, "#241208", [[-3, 4], [3, 2], [9, 4], [10, 14], [2, 16], [-4, 13]]); for (const x of [-2, 1, 4, 7.4]) limb(g, WL, [[x, 3], [x - 1.6, 11], [x - 4, 19]], 1.5, 1);
  for (let k = 0; k < 7; k++) curve(g, C.hair, 1.5, [-6 + k * 1.6, -14 + Math.abs(k - 3) * 0.6], [-13 + k * 0.8, -4], [-13 + k + s * 2, 9 + (k % 3) * 5]);
  flame(g, 3, -14, 8 + up * 5, s * 2); g.restore();
  meltArm(g, s, c, w, a, 1);
  // Long eyes, long mouth.
  blob(g, WL, [[-9, -24], [-9, -42], [-2, -49], [7, -48], [13, -40], [12, -22], [6, -10 + j * 0.3], [-1, -9 + j * 0.3], [-7, -15]]); gaunt(g, [[-3.4, -39, 2.8], [7, -40, 2.6]], { cheeks: [[-6, -24, 3], [10.4, -25, 2.4, -0.3]] });
  for (const [x, y, l] of [[-3.4, -39, 6], [7, -40, 5]]) { limb(g, C.hole, [[x, y], [x + 0.6, y + l]], 5, 2.6); oval(g, "#cfd0c0", x + 0.3, y + 1.4, 1.5); oval(g, C.hole, x + 0.6, y + 1.6, 0.6); curve(g, "#7a4a2a", 1, [x + 0.6, y + l], [x + 1.4, y + l + 6], [x, y + l + 11]); }
  poly(g, C.hole, [[1, -32], [0.4, -28.6], [2.8, -28.8]]); blob(g, C.hole, [[-3, -26], [2, -28], [8, -26], [7, -14 + j * 0.5], [2.4, -11 + j], [-2, -14 + j * 0.5]]); teeth(g, -2.6, -26, 7.6, -26, 6, 3.4, 0.9); teeth(g, 6, -13 + j * 0.6, -1, -13 + j * 0.6, 4, 3, 0.9);
  for (const [x, y, l] of [[-8, -22, 13], [11, -21, 14], [4, -9 + j * 0.3, 6]]) drip(g, x, y, l, 2.8);
  g.restore();
}

/* The two that run the other places --------------------------------------- */
/** He carries the boat now. o.s sinks him, o.m raises the free hand. */
export function ferryman(g, { p, w, a, s: sunk = 0, m = 0 }) {
  const s = Math.sin(p), c = Math.cos(p), thrust = a, back = w * (1 - a), D = "#252d27", M = "#4b584d", P = "#7d8c79";
  if (sunk) { oval(g, "#0a0f0d", 0, 2, 96, 17); oval(g, "#26332b", -6, 1, 84, 12); oval(g, "#0a0f0d", 0, 2, 72, 9); g.beginPath(); g.rect(-200, -400, 400, 403); g.clip(); g.translate(0, sunk * 175); }
  for (const d of [-1, 1]) { const x = d * 17 + s * d * 13, y = -Math.max(0, c * d) * 7; flesh(g, [[d * 13 - 6, -66], [d * 23 + s * d * 8 - 2, -34], [x, y]], 15, 10, D, d > 0 ? M : "#3a453c"); hand(g, d > 0 ? M : "#3a453c", x, y, 0.1, 17, 5, 0.9, 3.4, 0); for (let i = 0; i < 3; i++) curve(g, "#2c3722", 2.4, [x - 7 + i * 6, y - 22], [x - 10 + i * 7, y - 11], [x - 8 + i * 7 + s * 2, y - 2]); }
  g.save(); g.translate(-4, -62); g.rotate(thrust * 0.24 - back * 0.16 - m * 0.1 + s * 0.02);
  // The boat, worn like a shell, and everyone who paid to be in it.
  blob(g, "#120c08", [[-22, 24], [-62, 4], [-90, -46], [-82, -102], [-44, -138], [8, -152], [28, -146], [-10, -118], [-32, -70], [-22, -14]]); blob(g, C.woodDark, [[-24, 20], [-58, 0], [-84, -46], [-77, -98], [-42, -132], [4, -146], [-22, -118], [-46, -72], [-38, -16]]);
  for (let i = 0; i < 4; i++) { const k = i / 4; curve(g, i % 2 ? C.wood : "#4a3220", 3.6, [-32 - k * 22, 10 - k * 8], [-58 - k * 40, -54], [-24 - k * 16, -126 - k * 4]); } for (let i = 0; i < 7; i++) oval(g, "#8a8a70", -72 + ((i * 13) % 30), -100 + i * 15, 3.4, 2.8);
  for (const [x, y, r, o] of [[-27, -102, 0.5, 1.2], [-41, -76, 0.2, 1.5], [-40, -47, -0.1, 1.4], [-32, -20, -0.4, 1.1]]) { oval(g, "#0c0806", x, y, 11, 12); pressedFace(g, x + 2, y + Math.sin(p + y) * 1.5, o, r, 1); }
  for (const [x, y, q] of [[-14, -118, -0.5], [-30, -60, 0.2], [-24, -30, 0.5]]) hand(g, "#6c7a68", x, y, q + s * 0.08, 12, 5, 1, 2);
  // Him: all water and rope.
  blob(g, D, [[-26, 20], [-32, -20], [-24, -66], [2, -92], [30, -78], [40, -40], [34, 6], [10, 26]]); blob(g, M, [[-10, 18], [-14, -20], [-6, -62], [12, -82], [28, -66], [33, -34], [26, 6], [8, 20]]); blob(g, P, [[14, 2], [12, -34], [16, -62], [26, -54], [28, -26], [22, 0]]);
  folds(g, [[[-18, -58], [-24, -20], [-18, 14]], [[-4, -70], [-10, -30], [-6, 16]], [[30, -60], [35, -34], [29, 2]]], 2.4, "rgba(160,190,160,0.16)");
  for (let i = 0; i < 5; i++) { curve(g, "#141a13", 4.6, [-28, -52 + i * 15], [4, -40 + i * 15], [37, -56 + i * 15]); curve(g, C.linenDark, 2, [-28, -53 + i * 15], [4, -41 + i * 15], [37, -57 + i * 15]); }
  oval(g, C.hole, 15, -18, 8, 11); for (const o of [-3, 2, 6]) curve(g, "#1b2a22", 3, [14 + o, -16], [24 + o, -4 + s * 2], [18 + o * 1.6, 12]); teeth(g, 8, -27, 23, -26, 5, 5, 1);
  const arm = (pts, dark, light, q, len) => { flesh(g, pts, 11, 6.5, dark, light); hand(g, light, ...pts[2], q, len, 5, 0.9, 2.8); };
  // The free hand holds the rope.
  const f = [mix(44, 94, m) + s * 3, mix(8, -92, m) - c * 3]; arm([[-4, -66], [mix(34, 62, m), mix(-34, -46, m)], f], D, "#5d6b5c", mix(1.4, -1.1, m), 20); curve(g, C.linenDark, 3.4, f, [f[0] + 12, f[1] + 22], [f[0] - 2 + s * 4, f[1] + 40]); line(g, C.iron, 3, [f[0] - 2 + s * 4, f[1] + 38], [f[0] + 5 + s * 4, f[1] + 48]);
  // Head: he has pulled the lantern up under his own hood.
  g.save(); g.translate(32 + thrust * 6, -88); g.rotate(0.2 - back * 0.25 - m * 0.3 + thrust * 0.1 + s * 0.03); const jaw = 5 + Math.max(back, thrust, m) * 13;
  blob(g, "#141a15", [[-27, 22], [-30, -12], [-12, -36], [14, -34], [27, -14], [22, 6], [4, 20]]); blob(g, "#2b352b", [[-18, 14], [-20, -12], [-6, -30], [12, -28], [6, -14], [-8, 2]]);
  blob(g, D, [[-8, 10], [-9, -14], [3, -26], [19, -20], [23, -4], [18, 8 + jaw * 0.6], [7, 12 + jaw], [-3, 10 + jaw * 0.5]]); blob(g, P, [[-1, 4], [-2, -14], [6, -22], [18, -16], [20, -4], [12, 4]]); gaunt(g, [[4, -10, 4.4], [16, -9, 4]], { cheeks: [[-3, 1, 3], [19, 1, 2.4, -0.3]], cracks: [[[8, -21], [10, -18], [8.6, -15]]] }); oval(g, C.hole, 4, -10, 4.6, 5.4); oval(g, C.hole, 16, -9, 4, 5); oval(g, "#e6e3a8", 4.8, -9.5, 2); oval(g, "#e6e3a8", 16.6, -8.5, 1.8); blob(g, C.hole, [[0, 3], [9, 0], [18, 3], [16, 6 + jaw * 0.6], [8, 9 + jaw], [1, 6 + jaw * 0.6]]); teeth(g, 1, 3, 17, 3, 7, 6, 1.2); teeth(g, 14, 6 + jaw * 0.7, 3, 6 + jaw * 0.7, 5, 5, 1.1);
  for (let i = 0; i < 9; i++) curve(g, i % 2 ? "#10160f" : "#2b3a26", 2.6, [-15 + i * 3.2, -27 + (i % 3) * 2], [-22 + i * 2, -2], [-18 + i * 2.2 + s * 3, 22 + (i % 4) * 6]); g.restore();
  curve(g, C.ironDark, 4.4, [6, -146], [40, -164], [62, -146]); const l = [63 + s * 4, -130]; line(g, C.iron, 1.6, [62, -146], l); poly(g, C.ironDark, [[l[0] - 9, l[1]], [l[0] + 9, l[1]], [l[0] + 7, l[1] + 21], [l[0] - 7, l[1] + 21]]); poly(g, "#d9c77a", [[l[0] - 6, l[1] + 3], [l[0] + 6, l[1] + 3], [l[0] + 5, l[1] + 18], [l[0] - 5, l[1] + 18]]); oval(g, "#5c5a30", l[0], l[1] + 11, 3.2, 4.6); line(g, C.ironDark, 1.6, [l[0], l[1]], [l[0], l[1] + 20]);
  // The pole.
  const h = [mix(48, 78, thrust) - back * 34, mix(-22, -20, thrust) - back * 14], q = mix(-1.25, 0.06, Math.max(thrust, back * 0.86)); g.save(); g.translate(...h); g.rotate(q); line(g, "#120c08", 7.4, [-62, 0], [86, 0]); line(g, C.woodLight, 3.4, [-60, -0.6], [84, -0.6]); poly(g, C.ironDark, [[80, -6], [112, -1], [96, 3], [102, 14], [88, 7], [80, 6]]); poly(g, C.iron, [[84, -3], [106, -1], [90, 2]]); g.restore(); arm([[20, -62], [mix(44, 52, thrust) - back * 14, -36 - back * 14], h], D, P, 0.4 + q * 0.3, 19);
  g.restore();
}

/** There was a man who ran the works. This is where he ended up. o.u opens the dampers, o.l leans into a run. */
export function overseer(g, { p, w, a, u = 0, l: run = 0 }) {
  const s = Math.sin(p), c = Math.cos(p), back = w * (1 - a), blow = a, open = Math.max(back * 0.8, blow, u * 0.6, run * 0.7), D = "#15100e", I = "#3b3330", L = "#665a52";
  // Six people are still carrying it.
  for (const [x, q, far] of [[-40, 0, 1], [6, 2, 1], [40, 4, 1], [-28, 3, 0], [14, 5, 0], [46, 1, 0]]) { const t = Math.sin(p + q), up = Math.max(0, Math.cos(p + q)) * (6 + run * 7), col = far ? "#5a4a3c" : C.skinMid; flesh(g, [[x * 0.8, -44], [x + 5 + t * 6, -24], [x + t * (10 + run * 8), -up]], 7.5, 5, C.skinDark, col); blob(g, far ? "#3d3027" : C.skinDark, [[x - 5 + t * (10 + run * 8), 1 - up], [x - 4 + t * (10 + run * 8), -5 - up], [x + 5 + t * (10 + run * 8), -4 - up], [x + 12 + t * (10 + run * 8), 1 - up]]); }
  g.save(); g.translate(0, -40 - Math.abs(c) * 2); g.rotate(run * 0.17 + blow * 0.12 - back * 0.14 + s * 0.015);
  // Pipes.
  for (const [x, h, t] of [[-42, 82, -0.24], [-22, 104, -0.1]]) { g.save(); g.translate(x, -92); g.rotate(t); g.fillStyle = D; g.fillRect(-11, -h + 30, 22, h); g.fillStyle = I; g.fillRect(-3, -h + 32, 10, h); g.fillStyle = L; g.fillRect(3, -h + 32, 2.4, h); g.fillStyle = D; g.fillRect(-14, -h + 26, 28, 9); for (const y of [-h + 52, -h + 74]) g.fillRect(-13, y, 26, 5); flame(g, -3, -h + 27, 14 + open * 20, s * 3); flame(g, 5, -h + 27, 9 + open * 13, -s * 2); g.restore(); }
  const arm = (far) => { const d = far ? -1 : 1, x0 = far ? -34 : 44, e = far ? [mix(-62, -58, u) + s * 3, mix(-14, -156, u)] : [mix(72, 66, u) + run * 14 - s * 3, mix(-10, -160, u) - run * 14]; flesh(g, [[x0, -72], [x0 + d * 30, mix(-46, -104, u)], e], 11, 6.5, far ? "#54463a" : C.skinDark, far ? C.skinMid : C.skin); hand(g, far ? C.skinMid : C.skin, ...e, mix(1.35, -1.57 + d * 0.2, u) - run * 0.8 * (far ? 0 : 1), 24, 5, 1, 3); line(g, C.ironDark, 6, [e[0] - 8, e[1] - mix(7, -9, u)], [e[0] + 8, e[1] - mix(7, -9, u)]); for (let i = 0; i < 4; i++) { g.strokeStyle = C.iron; g.lineWidth = 2; g.beginPath(); g.ellipse(e[0] - d * (6 + i * 7), e[1] - 4 + i * 5 + (i % 2) * 2, 4.5, 3, i, 0, TAU); g.stroke(); } };
  arm(true);
  // The boiler.
  blob(g, D, [[-58, -4], [-72, -44], [-60, -92], [-22, -116], [28, -114], [62, -88], [72, -42], [58, -2], [0, 8]]); blob(g, I, [[-34, -4], [-46, -46], [-34, -90], [0, -109], [32, -106], [56, -80], [64, -42], [50, -6], [8, 2]]); blob(g, L, [[34, -100], [52, -80], [60, -46], [54, -26], [50, -56], [40, -84]]);
  for (const y of [-92, -58, -16]) { const k = Math.sqrt(1 - ((y + 54) / 66) ** 2) * 68; curve(g, D, 5, [-k, y - 2], [0, y + 9], [k, y - 2]); for (let i = 0; i < 9; i++) { const v = i / 4 - 1; oval(g, L, v * k * 0.92, y + 3 + (1 - v * v) * 3, 2.1); } }
  for (const [x, y, z, r] of [[-46, -76, 1.2, -0.3], [-54, -38, 1.3, 0.1], [-34, -28, 1, 0.3]]) { oval(g, "#0c0807", x, y, 9, 10); pressedFace(g, x, y, z, r, 0.6 + open * 0.6); }
  // The fire door. It learned to use it.
  const gy = -40, o = 17 + open * 15; blob(g, D, [[-24, gy - o], [18, gy - o - 6], [56, gy - o], [60, gy], [50, gy + o], [16, gy + o + 5], [-20, gy + o], [-28, gy]]); blob(g, "#4d1307", [[-17, gy - o + 6], [18, gy - o], [49, gy - o + 6], [52, gy], [43, gy + o - 6], [16, gy + o - 1], [-13, gy + o - 6], [-20, gy]]); blob(g, "#b9430f", [[-9, gy + 1], [2, gy - o * 0.5], [18, gy - o * 0.66], [36, gy - o * 0.45], [43, gy + 2], [32, gy + o * 0.62], [4, gy + o * 0.62]]); blob(g, open > 0.5 ? "#ffe09a" : "#f09a35", [[4, gy + 5], [12, gy - o * 0.25], [22, gy - o * 0.3], [31, gy + 4], [22, gy + o * 0.46], [10, gy + o * 0.46]]);
  for (const x of [-4, 16, 36]) flame(g, x, gy + o * 0.7, 10 + open * 13, s * 2 + x * 0.04); teeth(g, -21, gy - o + 3, 53, gy - o + 3, 9, 9 + open * 3, 1.5); teeth(g, 47, gy + o - 3, -16, gy + o - 3, 8, 8 + open * 3, 1.5);
  // What is left of him, looking out of the hatch, still in his hat.
  g.save(); g.translate(18, -114); g.rotate(0.06 - back * 0.2 + blow * 0.22 + run * 0.2 - u * 0.16 + s * 0.04); oval(g, D, 0, 5, 27, 8); oval(g, L, 0, 2.6, 24, 5.6); oval(g, C.hole, 0, 3, 20, 4.4); blob(g, "#4d241a", [[-15, 4], [-16, -20], [-5, -33], [10, -32], [18, -16], [15, 2], [4, 7]]); blob(g, "#8a4a35", [[-5, 2], [-7, -18], [2, -30], [13, -25], [15, -10], [10, 2]]); for (const [x, y] of [[-10, -10], [-7, -22], [12, -4]]) oval(g, "#c08a5a", x, y, 2.6, 3.4);
  gaunt(g, [[0, -16, 3.8], [10, -16, 3.8]], { cheeks: [[-7, -6, 2.8]], cracks: [[[-9, -26], [-7, -22], [-9, -18]]] });
  for (const x of [0, 10]) { oval(g, C.hole, x, -16, 4, 4.6); oval(g, "#ffb95a", x + 0.6, -15.5, 1.9); } blob(g, C.hole, [[-2, -7], [5, -9], [13, -7], [11, -2 + open * 6], [5, open * 8], [0, -2 + open * 6]]); teeth(g, -1, -7, 12, -7, 6, 4, 0.9); curve(g, C.hair, 2.4, [-4, -9], [5, -12], [14, -9]);
  blob(g, "#0c0908", [[-24, -27], [-4, -33], [14, -33], [27, -28], [12, -25], [-8, -24]]); poly(g, "#0c0908", [[-14, -29], [-15, -62], [15, -65], [17, -30]]); poly(g, "#2a2220", [[3, -30], [3, -62], [12, -63], [14, -31]]); line(g, C.brass, 4, [-14, -35], [16, -36]); g.restore();
  arm(false); g.restore();
}
