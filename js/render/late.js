/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The ones that only come out after the first dawn: the Iron Verger, the Gravedigger and the Mute. */
import { C, blob, poly, oval, line, curve, limb, flesh, hand, teeth, flame, candle, gaunt, folds } from "./draw.js";

const mix = (a, b, k) => a + (b - a) * k;
const RUST = "#6e3a22", PLATE = "#544d47", PLATE_LIGHT = "#8b8175", PLATE_DARK = "#26211e", EARTH = "#4a3826", EARTH_DARK = "#2a1e13";

/** A plate off a coffin, with a rivet in each corner. */
function plate(g, pts, light) {
  poly(g, PLATE_DARK, pts.map(([x, y]) => [x * 1.02, y + 1.4])); poly(g, PLATE, pts);
  const x = pts.reduce((a, p) => a + p[0], 0) / pts.length, y = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  poly(g, light ?? PLATE_LIGHT, pts.map(([a, b]) => [mix(x, a, 0.78) + 2, mix(y, b, 0.78) - 1.4])); poly(g, PLATE, pts.map(([a, b]) => [mix(x, a, 0.7) + 0.4, mix(y, b, 0.72) + 0.6]));
  for (const [a, b] of pts) { const u = mix(x, a, 0.84), v = mix(y, b, 0.84); oval(g, PLATE_DARK, u, v + 0.6, 1.7); oval(g, C.brass, u + 0.2, v, 1.1); }
}

// It walked in front of the coffins with an iron staff. Now it is wearing what was left of them.
export function verger(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), sway = s * 1.6, lean = a * 15 - up * 7;
  // Two iron boots, and a hem that has been dragged through every parish.
  for (const [d, x] of [[-s, -13], [s, 11]]) { const lift = Math.max(0, d) * 5; flesh(g, [[x, -40], [x + d * 5, -20], [x + d * 8, -4 - lift]], 13, 11, "#0d0908", "#241c1a"); plate(g, [[x + d * 8 - 9, 0 - lift], [x + d * 8 - 7, -14 - lift], [x + d * 8 + 6, -14 - lift], [x + d * 8 + 14, -lift]]); }
  poly(g, "#0f0a09", [[-34 - s, -3], [-31, -50], [-24 + lean * 0.5, -92], [14 + lean, -96], [27 + lean * 0.4, -52], [30 - s, -4], [23, -14], [17, -3], [9, -15], [1, -2], [-7, -15], [-15, -3], [-24, -14]]);
  blob(g, "#2a1f1d", [[2, -12], [6, -48], [6 + lean, -88], [14 + lean, -84], [23, -48], [24, -14]]);
  for (let i = 0; i < 5; i++) line(g, RUST, 1.3, [-26 + i * 11, -44 + (i % 2) * 5], [-27 + i * 12, -14 + (i % 3) * 4]);
  // The far arm carries a lamp with nothing in it.
  const far = [[-22 + lean, -84], [-38, -64 + c * 2], [-34 + s * 3, -42]]; flesh(g, far, 10, 7, PLATE_DARK, PLATE); hand(g, C.skinMid, ...far[2], 1.5, 9, 4, 0.6, 2.2);
  g.save(); g.translate(-34 + s * 3, -34); g.rotate(s * 0.14); line(g, C.iron, 1.6, [0, 0], [0, 7]); poly(g, PLATE_DARK, [[-7, 24], [-8, 9], [0, 4], [8, 9], [7, 24]]); poly(g, "#120c0a", [[-4.6, 21], [-5, 11], [5, 11], [4.6, 21]]); g.restore();
  // Coffin lids for a breastplate, and names on them.
  g.save(); g.translate(lean, sway * 0.4);
  plate(g, [[-23, -44], [-27, -74], [-19, -96], [4, -98], [7, -70], [4, -42]]); plate(g, [[4, -42], [7, -71], [6, -98], [20, -92], [26, -70], [20, -42]], "#a59a8a");
  for (const [x, y, l] of [[-16, -84, 13], [-17, -79, 9], [-15, -74, 12], [10, -82, 9], [11, -77, 7]]) line(g, PLATE_DARK, 1.1, [x, y], [x + l, y - 0.6]);
  line(g, C.brass, 3, [-9, -68], [-9, -48]); line(g, C.brass, 3, [-15, -62], [-3, -62]);
  curve(g, RUST, 2.2, [18, -60], [20, -52], [17, -44]); curve(g, RUST, 1.8, [-22, -56], [-23, -50], [-20, -45]);
  // Shoulders: a stove lid each.
  for (const [x, r] of [[-24, 13], [23, 13]]) { oval(g, PLATE_DARK, x, -90, r + 1.4, r * 0.82 + 1.4); oval(g, PLATE, x, -91, r, r * 0.82); oval(g, PLATE_LIGHT, x + 3, -94, r * 0.62, r * 0.36, -0.2); for (let i = 0; i < 5; i++) oval(g, C.brass, x + Math.cos(-2.6 + i * 0.52) * r * 0.82, -91 + Math.sin(-2.6 + i * 0.52) * r * 0.62, 1.1); }
  // A helm with a slot for the eyes, a keyhole for the mouth, and tallow coming out of both.
  g.save(); g.translate(7, -101); g.rotate(a * 0.3 - up * 0.16 + s * 0.02);
  limb(g, PLATE_DARK, [[-2, 7], [0, -4]], 17, 15); blob(g, PLATE_DARK, [[-16, 2], [-17, -22], [-7, -38], [9, -38], [18, -22], [17, 4], [2, 10]]); blob(g, PLATE, [[-13, 0], [-14, -21], [-5, -35], [8, -35], [15, -21], [14, 2], [2, 7]]); blob(g, PLATE_LIGHT, [[4, -4], [4, -30], [10, -31], [14, -19], [12, -2]]);
  poly(g, PLATE_DARK, [[-7, -20], [17, -19], [16, -11], [-7, -12]]); poly(g, C.hole, [[-5, -18.5], [16, -17.6], [15, -12.4], [-5, -13.4]]); for (const x of [4, 11]) { oval(g, "#e07a2c", x, -15.6, 2.9, 1.9); oval(g, C.hot, x + 0.4, -15.8, 1.3, 1); }
  oval(g, C.hole, 7, -5.4, 2.4); poly(g, C.hole, [[5.6, -5], [8.4, -5], [9.6, 3], [4.6, 3]]); curve(g, C.waxMid, 2.6, [4, -12], [3, -6], [4, 2]); curve(g, C.wax, 1.3, [4.4, -12], [3.6, -7], [4.4, 0]); curve(g, C.waxMid, 2, [12, -12], [12.6, -8], [12, -4]); curve(g, C.waxMid, 2.2, [7, 3], [6.6, 8], [7.4, 12]);
  line(g, PLATE_DARK, 2.6, [1, -36], [2, -21]); for (const x of [-8, 0, 8]) candle(g, x, -36 + Math.abs(x) * 0.18, 7 + (x ? 0 : 4), 3.6, true, s);
  g.restore(); g.restore();
  // The staff. Up over the head, and then into the ground.
  const hx = mix(35, 26, up) + a * 14, hy = mix(-62, -104, up) + a * 34, tilt = -up * 0.55 + a * 1.2 + s * 0.03; flesh(g, [[22 + lean, -84], [mix(39, 40, up) + a * 6, mix(-74, -92, up) + a * 12], [hx, hy]], 11, 8, PLATE_DARK, PLATE_LIGHT);
  g.save(); g.translate(hx, hy); g.rotate(tilt); line(g, C.hole, 6, [0, 60], [0, -46]); line(g, C.iron, 3.4, [0, 60], [0, -46]); line(g, PLATE_LIGHT, 1.2, [1, 58], [1, -44]); oval(g, C.brassDark, 0, -50, 9.4, 9.4); oval(g, C.brass, 0.6, -51, 7.4); oval(g, C.brassLight, 2.6, -53.6, 2.6, 2); line(g, C.brassDark, 4, [0, -58], [0, -70]); line(g, C.brassDark, 4, [-6, -65], [6, -65]); line(g, C.brass, 2, [0, -58], [0, -70]); line(g, C.brass, 2, [-6, -65], [6, -65]); g.restore();
  hand(g, C.skin, hx - 3, hy + 1, 0.1, 9, 4, 0.8, 2.6, 1.1);
}

// He is down to his shirt sleeves. Most of him is still earth.
export function digger(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), bend = 0.42 + up * 0.4 - a * 0.5;
  // Trousers tied at the knee, and what he is standing in.
  for (const [d, x, f] of [[-s, -5, 1], [s, 5, 0]]) { const fx = x + d * 9, lift = Math.max(0, d) * 4; flesh(g, [[x, -33], [x + 5 + d * 5, -18], [fx, -2 - lift]], 9, 6.5, f ? "#15100c" : EARTH_DARK, f ? EARTH_DARK : EARTH); line(g, C.linenDark, 1.8, [x + d * 5, -16], [x + 9 + d * 5, -18]); blob(g, "#0e0907", [[fx - 6, 1 - lift], [fx - 5, -6 - lift], [fx + 5, -5 - lift], [fx + 13, 1 - lift]]); }
  g.save(); g.translate(0, -31 - Math.abs(c) * 1.4); g.rotate(bend);
  // A candle lantern on his belt, at the back, where it lights the hole and not his face.
  g.save(); g.translate(-13, 2); g.rotate(-bend + s * 0.2); line(g, C.iron, 1.4, [0, -8], [0, 0]); poly(g, C.ironDark, [[-6, 15], [-6, 2], [0, -3], [6, 2], [6, 15]]); poly(g, "#7a4413", [[-4, 13], [-4, 3], [4, 3], [4, 13]]); flame(g, 0, 11, 6, s); g.restore();
  blob(g, C.linenDark, [[-12, 5], [-15, -14], [-12, -32], [1, -39], [13, -32], [12, -10], [10, 5]]); blob(g, C.linenMid, [[-4, 3], [-5, -18], [0, -35], [9, -31], [9, -12], [7, 3]]); blob(g, C.linen, [[3, -8], [3, -28], [8, -29], [9, -14]]);
  // Waistcoat, braces, and the damp coming up through all of it.
  poly(g, EARTH_DARK, [[-12, 6], [-15, -14], [-12, -31], [-5, -35], [-4, -12], [-2, 6]]); line(g, C.woodDark, 2.6, [6, -33], [4, 4]); blob(g, EARTH, [[-9, 8], [-11, -6], [-3, -11], [6, -5], [12, 6], [0, 10]]); for (const [x, y] of [[-7, -2], [3, 1], [8, 4], [-1, 5]]) oval(g, EARTH_DARK, x, y, 2.2, 1.5);
  // The tape he measures with.
  curve(g, "#c9b06a", 2.4, [-9, -31], [1, -22], [10, -27]); curve(g, "#c9b06a", 2.4, [8, -29], [12 + s, -17], [9 + s * 2, -5]); for (let i = 0; i < 4; i++) line(g, C.hole, 0.7, [10 + s * 0.5, -21 + i * 4], [12 + s * 0.5, -21 + i * 4]);
  // Flat cap, no eyes to speak of, and his mouth packed full.
  g.save(); g.translate(8, -42); g.rotate(-bend * 0.62 + up * 0.2); limb(g, C.skinDark, [[-5, 7], [-1, -2]], 9, 8); blob(g, C.skinDark, [[-11, -2], [-11, -17], [-1, -22], [11, -17], [13, -4], [7, 6], [-3, 5]]); blob(g, C.skinMid, [[-3, -3], [-2, -17], [7, -17], [11, -6], [6, 4]]); blob(g, C.skin, [[3, -7], [4, -15], [9, -13], [9.6, -6]]);
  gaunt(g, [[0.5, -9.6, 2.6], [8, -9.6, 2.4]], { cheeks: [[-3.6, -2, 2.4]], cracks: [[[-6, -14], [-5, -11], [-6.4, -8]]] });
  for (const x of [0.5, 8]) { oval(g, EARTH_DARK, x, -9.6, 3.3, 3); oval(g, EARTH, x + 0.2, -9.2, 2.2, 1.9); oval(g, C.hole, x + 0.4, -9.6, 0.9); }
  blob(g, C.hole, [[-3, -2], [5, -4], [12, -2], [11, 6 + a * 4], [4, 9 + a * 5], [-2, 6 + a * 3]]); blob(g, EARTH, [[-1, 0], [5, -2], [10, 0], [9, 6 + a * 3], [4, 8 + a * 4], [0, 5 + a * 2]]); for (const [x, y] of [[2, 2], [6, 4], [8, 1]]) oval(g, EARTH_DARK, x, y, 1.4, 1); curve(g, "#a0705a", 1.6, [5, 5 + a * 3], [7 + s * 1.5, 9 + a * 4], [5 + s * 2.5, 13 + a * 4]); teeth(g, -2, -2.4, 11, -2.6, 6, 2.6, 0.8);
  blob(g, "#17110d", [[-14, -13], [-12, -23], [0, -28], [12, -23], [16, -15], [2, -17]]); blob(g, "#2f241c", [[-2, -18], [0, -25], [9, -22], [12, -17]]); line(g, "#0c0806", 3, [2, -16], [18, -13]);
  g.restore(); g.restore();
  // The spade. He has never once put it down.
  const hx = 15 + a * 12 - up * 13, hy = -36 - up * 5 - a * 11, t = 0.95 + up * 0.55 + a * 0.75 + s * 0.05; flesh(g, [[4, -56 + up * 6], [15 - up * 6, -44], [hx - 5, hy + 3]], 6.4, 4.6, C.linenDark, C.linenMid); flesh(g, [[12, -58 + up * 6], [24 - up * 6, -48], [hx + 5, hy - 3]], 6.4, 4.6, C.linenDark, C.linen);
  g.save(); g.translate(hx, hy); g.rotate(t); line(g, C.woodDark, 5.4, [0, 27], [0, -23]); line(g, C.woodLight, 2.6, [0.6, 26], [0.6, -23]); line(g, C.woodDark, 5, [-6, 28], [6, 28]); poly(g, C.ironDark, [[-10, -22], [10, -22], [11, -42], [0, -52], [-11, -42]]); poly(g, C.iron, [[-7, -24], [7, -24], [8, -41], [0, -48], [-8, -41]]); poly(g, "#a59a88", [[2, -25], [6, -25], [7, -40], [2, -45]]); if (!a) { blob(g, EARTH_DARK, [[-10, -30], [-6, -47], [5, -49], [10, -32], [0, -26]]); blob(g, EARTH, [[-4, -33], [-1, -45], [6, -43], [7, -34]]); line(g, C.tooth, 2, [-5, -38], [2, -42]); } g.restore();
  hand(g, C.skin, hx - 6, hy + 4, 0.4, 7, 4, 0.7, 1.8, 1); hand(g, C.skin, hx + 5, hy - 4, 0.6, 7, 4, 0.7, 1.8, 1);
}

// Hired to stand by the door and look sorry. The crape has grown into him.
export function mute(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a), bow = a * 9 - up * 3 + s;
  // A frock coat down to the ground, and no feet under it.
  poly(g, "#0b0808", [[-19 - s * 2, 0], [-17, -34], [-14, -66], [-6 + bow, -78], [9 + bow, -78], [15, -64], [16, -34], [20 - s * 2, 0], [14, -7], [9, 1], [3, -8], [-3, 1], [-9, -7], [-14, 1]]);
  blob(g, "#262023", [[1, -8], [3, -42], [4 + bow, -74], [11 + bow, -70], [13, -40], [15, -8]]); line(g, "#0b0808", 1.6, [4 + bow * 0.6, -70], [3, -8]); for (let i = 0; i < 4; i++) oval(g, C.ironDark, 6 + bow * 0.4, -62 + i * 9, 1.4);
  folds(g, [[[-10 + bow * 0.6, -70], [-13, -36], [-15 - s * 2, -3]], [[-3 + bow * 0.7, -56], [-5, -34], [-6, -4]], [[11 + bow * 0.7, -60], [13, -34], [15 - s * 2, -4]]], 1.9);
  // Shirt front, and a black sash with a good deal of cloth in it.
  poly(g, C.linenMid, [[0 + bow, -77], [9 + bow, -77], [7 + bow * 0.7, -60]]); line(g, "#0b0808", 2.4, [4.5 + bow, -76], [6 + bow * 0.8, -66]);
  poly(g, "#17121a", [[-13 + bow * 0.6, -72], [-7 + bow * 0.7, -76], [15, -44], [13, -37]]); curve(g, "#3a3140", 1.4, [-9 + bow * 0.6, -73], [3, -58], [13, -42]); poly(g, "#17121a", [[10, -42], [17, -40], [20 + s * 3, -16], [15 + s * 2, -20], [10 + s * 3, -13]]);
  // The far hand is holding the other one's glove.
  flesh(g, [[-11 + bow * 0.7, -70], [-17, -53], [-6, -43 + c]], 5.4, 3.6, "#070505", "#1f191b"); hand(g, "#b7b0a4", -6, -43 + c, 0.3, 7, 4, 0.5, 1.6);
  // Face: long, white, and very sorry. Somebody has seen to the mouth.
  g.save(); g.translate(4 + bow, -84); g.rotate(0.06 + bow * 0.012 + s * 0.02); limb(g, C.skinDark, [[0, 8], [1, -1]], 7, 6); blob(g, "#9d9484", [[-9, -8], [-8, -20], [3, -24], [12, -19], [13, -5], [8, 7], [2, 10], [-5, 4]]); blob(g, "#d3cab8", [[0, -7], [1, -20], [9, -19], [11, -6], [6, 5], [2, 5]]);
  gaunt(g, [[1.4, -8, 2.7], [9, -8, 2.4]], { cheeks: [[-3, 0, 2.6], [10.6, 0, 1.8, -0.3]], cracks: [[[5, -22], [6, -19], [5, -16.6]]] });
  for (const x of [1.4, 9]) { oval(g, "#54474a", x, -8, 3.3, 4.4); oval(g, C.hole, x, -8.2, 2.3, 3.5); oval(g, "#f3e6c0", x + 0.4, -7.6, 0.8); curve(g, "#54474a", 1.2, [x - 3.4, -12], [x, -14.5], [x + 3, -11.4]); curve(g, C.wax, 1.5, [x, -4], [x + 0.5, 1], [x - 0.2, 5 + (x > 3 ? 2 : 0)]); oval(g, C.wax, x - 0.2, 5.4 + (x > 3 ? 2 : 0), 1.1, 1.5); }
  curve(g, C.rawDark, 1.5, [0, 3.4], [6, 0.8], [11, 3.2]); for (let i = 0; i < 5; i++) line(g, C.hole, 0.9, [1 + i * 2.3, 0.2 + Math.abs(i - 2) * 0.5], [1.6 + i * 2.3, 4.6 + Math.abs(i - 2) * 0.4]);
  // A tall hat, and two weepers of black crape down the back of it.
  oval(g, "#0b0808", 2, -20, 18, 4.6, -0.05); poly(g, "#0b0808", [[-9, -20], [-11, -45], [14, -46], [13, -20]]); poly(g, "#2a2426", [[4, -22], [5, -43], [11, -43], [10, -22]]); poly(g, "#17121a", [[-10, -21], [-10.4, -30], [13.4, -30], [13, -21]]);
  for (const [o, l] of [[0, 44], [5, 34]]) { poly(g, o ? "#231b26" : "#120d13", [[-10 + o, -29], [-4 + o, -29], [-9 + o - s * 4, -29 + l * 0.6], [-6 + o - s * 7, -29 + l], [-13 + o - s * 7, -29 + l - 4], [-15 + o - s * 4, -29 + l * 0.5]]); }
  g.restore();
  // The wand, dressed in the same.
  const hx = 21 + a * 17 - up * 7, hy = -51 - up * 14 + a * 3, t = 0.06 - up * 0.5 + a * 1.35 + s * 0.02; flesh(g, [[13 + bow * 0.7, -70], [21 - up * 2 + a * 5, -60], [hx, hy]], 5.4, 3.6, "#070505", "#262023");
  g.save(); g.translate(hx, hy); g.rotate(t); line(g, C.hole, 4.6, [0, 48], [0, -46]); line(g, "#4a4046", 2, [0.5, 47], [0.5, -45]); blob(g, "#0f0a10", [[-7, -28], [-10, -43], [-3, -56], [4, -56], [10, -43], [7, -27], [0, -22]]); blob(g, "#2c2330", [[0, -30], [0, -50], [5, -47], [6, -34]]); line(g, C.linenMid, 1.6, [-6.6, -29], [6.6, -29]); poly(g, "#0f0a10", [[-5, -28], [4, -28], [7 + s * 2, -8], [2 + s * 2, -13], [-3 + s * 2, -5]]); g.restore();
  hand(g, "#b7b0a4", hx - 2, hy + 1, 0.2, 7, 4, 0.7, 1.7, 1);
}
