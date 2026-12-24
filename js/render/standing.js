/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Things that stand about in the dark: the mourner that is in every place, one thing that belongs to each of them, and what lies on the ground between. */
import { createRng } from "../engine/rng.js";
import { TAU, C, blob, poly, oval, line, curve, limb, flesh, hand, pressedFace, teeth, flame, candle, gaunt } from "./draw.js";
import { skull, bone } from "./scenery.js";
import { carve } from "./maker.js";

const SACK_DARK = "#3b2f20", SACK = "#75623f", SACK_LIGHT = "#9c8659", ROPE = "#8d7748", RAG_DARK = "#1c1613", RAG = "#3a3028", RAG_LIGHT = "#564838";
const ground = (g, w, col = "#0c0806") => { oval(g, col, 0, 2, w, w * 0.18); };
/** A length of old wood, split at both ends, with the grain in it. */
const board = (g, r, [x0, y0], [x1, y1], w, col = C.wood, dark = C.woodDark) => {
  const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0), h = w / 2; g.save(); g.translate(x0, y0); g.rotate(a);
  const end = (x, d) => [[x, -h], [x + d * r.range(0.5, 4), -h * 0.35], [x - d * r.range(0, 3), h * 0.1], [x + d * r.range(0.5, 3), h * 0.55], [x, h]];
  const pts = [...end(l, 1), ...end(0, -1).reverse()]; poly(g, dark, pts.map(([x, y]) => [x, y + 1.4])); poly(g, col, pts);
  line(g, "rgba(210,170,110,.28)", 0.9, [2, -h + 0.9], [l - 2, -h + 1.2]); for (let i = 0; i < Math.max(2, w / 3); i++) { const y = r.range(-h * 0.7, h * 0.8), s = r.range(0, l * 0.4); line(g, "rgba(14,8,5,.6)", 0.7, [s, y], [s + r.range(l * 0.25, l * 0.6), y + r.range(-0.6, 0.6)]); }
  if (l > 22) { const k = r.range(l * 0.3, l * 0.7); oval(g, "rgba(14,8,5,.7)", k, 0, w * 0.22, w * 0.14); } g.restore();
};
const nail = (g, x, y) => { oval(g, "#0d0806", x + 0.4, y + 0.5, 1.8); oval(g, C.iron, x, y, 1.1); };
const drips = (g, col, list) => { for (const [x, y, l, w = 2] of list) { limb(g, col, [[x, y], [x + 0.4, y + l]], w, w * 0.6); oval(g, col, x + 0.4, y + l, w * 0.6, w * 0.9); } };

/* The mourner. Sacking and rope on two bits of wood, and it is never quite how you left it. */
const mourner = (n) => (g) => {
  const r = createRng(9); ground(g, 17); for (let i = 0; i < 9; i++) line(g, i % 2 ? ROPE : "#5b4c2c", 0.9, [-14 + i * 3.4, 3], [-18 + i * 4.4, 5 + (i % 3)]);
  board(g, r, [0, 5], [-1, -74], 6); board(g, r, [-33, -47], [33, -53], 5); 
  // A dress coat, or a shroud. The hem has been in the ground.
  const hem = [[-22, -2], [-17, -10], [-14, 2], [-9, -8], [-5, 3], [0, -9], [4, 1], [9, -7], [12, 3], [16, -9], [21, -3]];
  poly(g, RAG_DARK, [[-13, -55], [-19, -34], ...hem, [18, -36], [12, -56]]); poly(g, RAG, [[-3, -55], [-5, -30], [-4, -6], [0, -12], [4, -2], [9, -10], [11, -1], [15, -13], [17, -8], [14, -36], [9, -55]]); poly(g, RAG_LIGHT, [[7, -53], [9, -30], [8, -12], [12, -16], [14, -30], [11, -50]]);
  for (const [a, b, c, d] of [[-9, -46, -13, -8], [-1, -44, -2, -14], [5, -42, 6, -12]]) curve(g, "rgba(8,5,4,.75)", 1.3, [a, b], [(a + c) / 2 - 1.5, (b + d) / 2], [c, d]);
  poly(g, "#0b0706", [[-12, -26], [-8, -31], [-6, -24], [-9, -18]]); poly(g, "#4c2a20", [[2, -30], [11, -32], [12, -22], [3, -20]]); for (let i = 0; i < 4; i++) { line(g, ROPE, 0.8, [3 + i * 2.6, -32.4], [3.4 + i * 2.6, -29]); line(g, ROPE, 0.8, [3.6 + i * 2.6, -23], [4 + i * 2.6, -19]); }
  // Sleeves with nothing in them but straw.
  for (const d of [-1, 1]) { const y = d < 0 ? -45 : -50; poly(g, RAG_DARK, [[d * 9, y - 6], [d * 25, y - 5], [d * 32, y - 3], [d * 31, y + 11], [d * 28, y + 6], [d * 26, y + 17], [d * 22, y + 8], [d * 19, y + 14], [d * 12, y + 9]]); poly(g, d > 0 ? RAG_LIGHT : RAG, [[d * 11, y - 4], [d * 28, y - 3], [d * 27, y + 3], [d * 13, y + 3]]); for (let i = 0; i < 5; i++) line(g, i % 2 ? ROPE : "#5b4c2c", 1, [d * 29, y + 1], [d * (35 + (i % 3) * 2), y - 4 + i * 2.6]); }
  if (n) { flesh(g, [[29, -49], [39, -60], [47, -46]], 3.8, 2, "#4b3b2e", C.skinMid); hand(g, C.skinMid, 47, -46, 0.7, 13, 5, 1.1, 1.3); }
  if (n > 1) { flesh(g, [[-29, -44], [-41, -58], [-34, -78]], 3.8, 2, "#4b3b2e", C.skinMid); hand(g, C.skinMid, -34, -78, -1.2, 14, 5, 1.2, 1.3); }
  // The head has been let down on its neck. The first time it is asleep, and after that it is looking.
  g.save(); g.translate(0, -56); g.rotate([0.34, 0.12, -0.16][n]); const j = n > 1 ? 7 : 0;
  poly(g, SACK_DARK, [[-6, 4], [-4, -3], [5, -3], [7, 4], [11, 9], [5, 7], [2, 12], [-2, 7], [-8, 10]]);
  blob(g, SACK_DARK, [[-9, -2 + j * 0.5], [-13, -12], [-11, -23], [-4, -30], [5, -29], [12, -22], [12, -10], [8, 0 + j], [0, 2 + j]]); blob(g, SACK, [[-5, -2], [-8, -12], [-5, -24], [2, -28], [9, -21], [10, -10], [6, -1 + j], [0, 0 + j]]); blob(g, SACK_LIGHT, [[4, -4], [3, -16], [4, -25], [9, -19], [9.6, -9], [7, -3]]);
  // The corner of the sack, fallen over to one side.
  blob(g, SACK_DARK, [[4, -30], [-5, -32], [-13, -29], [-19, -20], [-17, -15], [-13, -20], [-8, -25]]); curve(g, SACK, 2, [1, -29], [-8, -30], [-15, -21]); line(g, "rgba(20,12,6,.7)", 0.9, [-4, -30], [-9, -24]);
  for (let i = 0; i < 7; i++) line(g, "rgba(30,20,10,.35)", 0.6, [-10 + i * 3.4, -24 + Math.abs(i - 3)], [-9 + i * 3.2, -2]); for (let i = 0; i < 6; i++) line(g, "rgba(30,20,10,.28)", 0.6, [-11, -23 + i * 4], [11, -24 + i * 4]);
  for (const [a, b] of [[-9, -20], [-10, -8]]) curve(g, "rgba(20,12,6,.7)", 1.1, [a, b], [a + 4, b + 2], [a + 6, b - 2]);
  curve(g, ROPE, 2.6, [-6, 1.5], [1, 4 + j * 0.3], [7, 0.5]); curve(g, ROPE, 2, [5, 2], [11, 12], [8, 26]); poly(g, ROPE, [[6.6, 25], [9.6, 25], [11, 31], [8, 29], [5.6, 32]]);
  const eyes = [[-3.6, -14, 3], [5.6, -15, 2.7]];
  if (!n) for (const [x, y] of eyes) { curve(g, "#1c1009", 1.3, [x - 3, y], [x, y + 1.8], [x + 3, y - 0.4]); for (let i = -1; i <= 1; i++) line(g, "#1c1009", 0.9, [x + i * 2, y - 1.6], [x + i * 2 + 0.4, y + 3.2]); }
  else for (const [x, y, q] of eyes) { poly(g, "#0a0504", [[x - q, y - 1], [x - q * 0.4, y - q * 1.4], [x + q * 0.7, y - q], [x + q * 1.1, y + 1], [x + q * 0.3, y + q * 1.3], [x - q * 0.8, y + q]]); oval(g, C.tooth, x + 0.4, y + 0.3, 1.5); oval(g, "#0a0504", x + 0.8, y + 0.4, 0.6); line(g, "rgba(30,10,6,.8)", 1.4, [x, y + 3], [x - 0.4, y + 9]); }
  if (n < 2) { curve(g, "#1c1009", 1.2, [-4, -6], [1, n ? -3.4 : -7.4], [7.4, -7]); for (let i = 0; i < 5; i++) line(g, "#1c1009", 0.9, [-3 + i * 2.4, -8.2 + (n ? 1 : 0)], [-3.4 + i * 2.4, -3.8 + (n ? 0.6 : 0)]); }
  else { blob(g, "#0a0504", [[-6, -6], [1, -8.6], [9, -7], [7, 3 + j], [1, 6 + j], [-4, 3 + j]]); teeth(g, -5, -6.6, 8, -7.4, 7, 5, 0.9); teeth(g, 6, 3 + j, -3, 3.4 + j, 5, 4, 0.9); for (const x of [-4, 0, 5]) line(g, ROPE, 0.8, [x, -8.6], [x + 0.6, 1]); }
  g.restore(); if (n > 1) drips(g, C.blood, [[-3, -46, 18, 3], [2, -46, 30, 3.4], [6, -46, 13, 2.4]]);
};
export const mourners = { effigy0: mourner(0), effigy1: mourner(1), effigy2: mourner(2) };

/* One for each place ------------------------------------------------------ */
export const yardThings = {
  // The name has been taken off with a chisel, and the face has come up through it.
  stoneA(g) {
    const r = createRng(2); ground(g, 26, "#17100b"); poly(g, "#1f1b17", [[-23, 4], [-24, -34], [-19, -49], [-8, -58], [5, -59], [16, -52], [21, -37], [21, 4]]); poly(g, C.stone, [[-15, 3], [-16, -34], [-11, -47], [-2, -55], [6, -56], [15, -50], [20, -36], [20, 3]]); poly(g, C.stoneLight, [[11, 1], [12, -34], [8, -52], [14, -48], [18.6, -36], [18, 2]]);
    curve(g, "#26221c", 1.6, [-12, -6], [-13, -33], [-6, -47], [3, -51], [12, -46], [16, -34], [15, -6]); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) limb(g, "#2b2720", [[2 + d * 6, -39 + i], [2 + d * (11 - i * 0.6), -45 + i * 4], [2 + d * (12.6 - i * 2), -36 + i * 4]], 2.6, 0.8); skull(g, 2, -36, 0.95, 0.08, C.stoneLight);
    for (let i = 0; i < 3; i++) line(g, "#2b2720", 1.2, [-9, -21 + i * 5], [i === 1 ? 4 : 11, -21.4 + i * 5]); for (let i = 0; i < 9; i++) { const x = r.range(-8, 10), y = r.range(-23, -10); line(g, "rgba(196,184,150,.55)", 0.9, [x, y], [x + r.range(2, 5), y - r.range(2, 5)]); }
    line(g, "#100c09", 1.6, [18, -46], [10, -36], [14, -26], [5, -14], [8, 1]); poly(g, "#100c09", [[-24, -30], [-16, -27], [-21, -21]]); drips(g, "#2c3220", [[-17, -44, 16, 2.2], [-7, -54, 9, 1.8], [16, -33, 13, 1.8]]); for (let i = 0; i < 22; i++) oval(g, i % 3 ? "#39402a" : "#59603a", r.range(-20, 18), r.range(-9, 3), r.range(1, 3.4), r.range(0.8, 2)); skull(g, 23, 4, 0.55, 0.6); bone(g, -22, 5, 0.2, 12, 2);
  },
  // It fell on whoever broke it. He is still trying to push it off.
  stoneB(g) {
    const r = createRng(5); ground(g, 30, "#17100b"); g.save(); g.rotate(-0.26); poly(g, "#1f1b17", [[-19, 7], [-21, -32], [-14, -36], [-9, -29], [-2, -35], [3, -30], [9, -41], [18, -36], [18, 7]]); poly(g, C.stone, [[-12, 6], [-13, -31], [-9, -27], [-2, -32], [4, -28], [10, -38], [17, -34], [17, 6]]); poly(g, C.stoneLight, [[9, 4], [10, -34], [15, -33], [15, 4]]);
    for (let i = 0; i < 4; i++) line(g, "#2b2720", 1.2, [-9, -20 + i * 6], [11 - ((i * 5) % 9), -20.4 + i * 6]); for (let i = 0; i < 4; i++) curve(g, C.rawDark, 1.5, [-7 + i * 3.6, -23], [-7.6 + i * 3.8, -13], [-10 + i * 3.6, -2 - i]); line(g, "#100c09", 1.4, [-2, -32], [2, -20], [-4, -8], [1, 6]); drips(g, "#2c3220", [[-16, -30, 18, 2.2], [14, -33, 12, 1.8]]); g.restore();
    g.save(); g.translate(20, -2); g.rotate(0.5); poly(g, "#1f1b17", [[-10, 5], [-12, -5], [-3, -13], [8, -10], [11, 0], [6, 6]]); poly(g, C.stone, [[-7, 3], [-8, -4], [-2, -11], [7, -8], [9, 0], [5, 4]]); line(g, "#2b2720", 1.1, [-4, -4], [5, -5]); line(g, "#2b2720", 1.1, [-4, 0], [3, -1]); g.restore();
    limb(g, C.skinMid, [[-14, 4], [-24, -2], [-20, -12]], 4, 3); hand(g, C.skinMid, -20, -12, -0.5, 11, 5, 1, 1.4); for (let i = 0; i < 18; i++) oval(g, i % 3 ? "#39402a" : "#59603a", r.range(-22, 18), r.range(-7, 4), r.range(1, 3), r.range(0.8, 1.8));
  },
  // Dragged out here so that somebody could sit with them.
  pew(g) {
    const r = createRng(15); ground(g, 46, "#120c08"); g.save(); g.rotate(-0.05); board(g, r, [-40, -45], [38, -46], 8); board(g, r, [-39, -36], [4, -37], 7); board(g, r, [15, -34], [39, -37], 7); poly(g, "#080504", [[3, -41], [16, -40], [18, -31], [2, -32]]); board(g, r, [-41, -17], [41, -18], 10);
    for (const x of [-41, 39]) { poly(g, C.woodDark, [[x - 6, 5], [x - 6, -46], [x - 2, -55], [x + 3, -55], [x + 6, -46], [x + 6, 5]]); poly(g, C.wood, [[x - 1, 3], [x - 1, -46], [x + 1, -52], [x + 4, -45], [x + 4, 3]]); line(g, "rgba(12,7,4,.7)", 0.9, [x + 1, 1], [x + 2, -40]); line(g, C.ironDark, 1.6, [x + 1, -39], [x + 1, -27]); line(g, C.ironDark, 1.6, [x - 2, -35], [x + 4, -35]); }
    // One of them has stayed for the whole service.
    limb(g, RAG_DARK, [[-19, -23], [-13, -14], [-14, 2]], 6, 4.4); limb(g, RAG_DARK, [[-26, -23], [-23, -13], [-25, 3]], 6, 4.4); poly(g, RAG_DARK, [[-32, -20], [-31, -42], [-25, -49], [-17, -47], [-12, -36], [-13, -19]]); poly(g, RAG, [[-23, -21], [-23, -40], [-18, -45], [-14, -35], [-15, -21]]); skull(g, -20, -50, 0.95, 0.55); limb(g, C.linenMid, [[-15, -40], [-6, -31], [-11, -24]], 2.2, 1.6); hand(g, C.linenMid, -11, -24, 2.6, 7, 5, 0.6, 1); poly(g, C.linen, [[-20, -25], [-13, -27], [-10, -22], [-17, -20]]);
    for (let i = 0; i < 5; i++) line(g, C.rawDark, 1.2, [22 + i * 3, -45], [20 + i * 3.2, -37]); for (const [x, h] of [[25, 9], [31, 5]]) candle(g, x, -22, h, 4, false); g.restore();
  },
  // Dug in a hurry, from the inside.
  grave(g) {
    const r = createRng(14); blob(g, "#140d09", [[-47, 2], [-40, -12], [-14, -17], [20, -16], [44, -9], [48, 4], [24, 12], [-22, 12]]); blob(g, "#020101", [[-34, -1], [-28, -10], [-4, -13], [22, -11], [35, -3], [22, 5], [-20, 6]]);
    for (let i = 0; i < 46; i++) { const q = r.next() * TAU, k = r.range(0.92, 1.2), a = r.range(1.6, 5); poly(g, r.pick(["#3a2a1b", "#271b12", "#4a3724", "#1d140d"]), [0, 1, 2, 3, 4].map((n) => { const b = q + n * 1.26; return [Math.cos(q) * 38 * k + Math.cos(b) * a, -3 + Math.sin(q) * 11 * k + Math.sin(b) * a * 0.7]; })); }
    board(g, r, [-30, -6], [-8, -13], 7); board(g, r, [-20, 4], [13, -8], 8); board(g, r, [12, -14], [34, -1], 7); for (const [x, y] of [[-10, -12], [10, -7], [30, -4]]) nail(g, x, y);
    for (let i = 0; i < 5; i++) line(g, C.rawDark, 1.1, [-12 + i * 3.4, -3], [-9 + i * 3.6, 2.4 - i]);
    flesh(g, [[9, -5], [14, -24], [6, -38]], 4.4, 2.4, "#4b3b2e", C.skinMid); hand(g, C.skinMid, 6, -38, -1.9, 15, 5, 1.2, 1.5); hand(g, C.skinMid, -19, 2, 2.6, 13, 5, 1.1, 1.5);
    skull(g, -38, -11, 0.72, -0.5); curve(g, "#3b2c1c", 1.6, [36, -6], [44, -12], [50, -4]);
  },
  // A small house for a family. The door opens outwards.
  vault(g) {
    const r = createRng(33), S = C.stone, D = C.stoneDark, L = C.stoneLight; ground(g, 52); poly(g, D, [[-46, 4], [-43, -72], [40, -74], [46, 4]]); poly(g, S, [[-20, 3], [-19, -72], [38, -73], [43, 3]]); poly(g, D, [[-52, -70], [-3, -106], [4, -106], [50, -72], [48, -64], [-50, -62]]); poly(g, S, [[2, -103], [46, -72], [44, -67], [-10, -66], [-34, -68]]); poly(g, L, [[4, -104], [49, -73], [44, -73], [2, -100]]);
    for (let y = 0; y < 6; y++) { const v = -8 - y * 11; line(g, "rgba(20,17,14,.6)", 1, [-44, v], [44, v - 0.6]); for (let i = 0; i < 5; i++) line(g, "rgba(20,17,14,.5)", 1, [-38 + i * 16 + (y % 2) * 7, v], [-38 + i * 16 + (y % 2) * 7, v - 11]); }
    for (const x of [-34, 32]) { poly(g, D, [[x - 6, 3], [x - 5, -62], [x + 6, -62], [x + 7, 3]]); poly(g, L, [[x + 1, 1], [x + 1, -60], [x + 4, -60], [x + 5, 1]]); poly(g, S, [[x - 8, -58], [x - 7, -65], [x + 8, -65], [x + 9, -58]]); }
    blob(g, "#050303", [[-19, 4], [-20, -40], [-12, -54], [0, -58], [13, -54], [20, -40], [19, 4]]); poly(g, "#241c17", [[4, 5], [5, -53], [15, -51], [24, -42], [25, 9]]); for (const y of [-44, -24, -6]) line(g, C.iron, 1.8, [6, y], [24, y + 2]); poly(g, "#3a2e25", [[9, 4], [10, -50], [14, -48], [14, 5]]);
    oval(g, "#cfc49a", -10, -32, 1.4); oval(g, "#cfc49a", -4, -32.6, 1.4); hand(g, C.skinMid, 4, -22, 0.15, 11, 5, 1, 1.4, 0.2); hand(g, C.skinMid, 5, -39, -0.1, 10, 5, 1, 1.3, 0.2); for (let i = 0; i < 6; i++) curve(g, C.hair, 1.2, [-14 + i * 2.4, -36], [-15 + i * 2.6, -20], [-16 + i * 3, 2]);
    carve(g, 1, -64.6, 5.4, 50); skull(g, 1, -80, 1.05, 0, L); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) curve(g, D, 1.5, [1 + d * 8, -84 + i * 2], [1 + d * (15 + i), -88 + i * 5], [1 + d * (19 - i * 2), -77 + i * 3]);
    line(g, "#15110e", 1.4, [-28, -62], [-22, -46], [-27, -34], [-23, -14]); for (let i = 0; i < 9; i++) { const x = -48 + r.next() * 30; curve(g, "#2c3220", 1.5, [x, 4], [x + r.range(-6, 6), -24], [x + r.range(-10, 14), -r.range(36, 74)]); } drips(g, C.rawDark, [[-8, 4, 5, 3], [-14, 4, 3, 2.4]]);
  },
};
export const fenThings = {
  // It was here before the water. They have been carved by somebody pressing from the other side.
  menhir(g) {
    const r = createRng(8); oval(g, "#0a0f0d", 0, 2, 32, 8); oval(g, "#26332b", -4, 1, 25, 4); poly(g, "#262a23", [[-24, 5], [-27, -30], [-21, -58], [-24, -78], [-9, -99], [2, -92], [13, -104], [18, -76], [24, -50], [21, -22], [25, 5]]); poly(g, "#474d41", [[-9, 3], [-12, -34], [-5, -60], [-8, -82], [1, -89], [12, -98], [15, -74], [20, -48], [17, -20], [20, 3]]); poly(g, "#676d5d", [[9, 1], [11, -30], [8, -58], [10, -90], [14, -73], [19, -48], [15, -20], [17, 1]]);
    line(g, "#12150f", 1.8, [1, -91], [-4, -76], [3, -62], [-5, -44], [0, -30]); line(g, "#12150f", 1.1, [3, -62], [12, -54]); line(g, "#12150f", 1.1, [-5, -44], [-16, -38]);
    for (const [x, y, s, a] of [[6, -76, 1, 0.12], [-9, -56, 1.05, -0.2], [9, -36, 1.05, 0.2], [-10, -18, 0.95, -0.1]]) pressedFace(g, x, y, s, a, 1); hand(g, "#565c4d", 12, -14, -0.7, 12, 5, 1, 1.8); for (let i = 0; i < 26; i++) oval(g, i % 3 ? "#39402a" : "#59603a", r.range(-22, 20), r.range(-16, 3), r.range(1.2, 3.6), r.range(0.8, 2)); drips(g, "#2c3320", [[-14, -62, 17, 2.4], [16, -44, 14, 2], [-4, -80, 9, 2]]);
  },
  // The rest of the church is under it.
  steeple(g) {
    const r = createRng(16); oval(g, "#0a0f0d", 0, 3, 56, 13); oval(g, "#22302a", -5, 2, 46, 8); oval(g, "#0a0f0d", 1, 2, 34, 5); g.save(); g.rotate(0.13);
    poly(g, "#1f231e", [[-28, 6], [-25, -44], [25, -45], [29, 6]]); poly(g, "#3d4238", [[-6, 5], [-5, -44], [24, -45], [27, 5]]); for (let y = 0; y < 5; y++) { line(g, "rgba(8,10,8,.7)", 1, [-26, -4 - y * 9], [27, -5 - y * 9]); for (let i = 0; i < 4; i++) line(g, "rgba(8,10,8,.6)", 1, [-20 + i * 13 + (y % 2) * 6, -4 - y * 9], [-20 + i * 13 + (y % 2) * 6, -13 - y * 9]); }
    poly(g, "#15100c", [[-33, -42], [-1, -118], [2, -118], [33, -44]]); poly(g, "#392b20", [[-4, -44], [1, -114], [29, -45]]); for (let y = 0; y < 8; y++) for (let i = -3; i <= 3; i++) if (r.chance(0.72) && Math.abs(i) * 8 < 30 - y * 3.4) poly(g, r.pick(["#4d3b2a", "#2c2018", "#241a13"]), [[i * 8 - 4, -47 - y * 8], [i * 8 + 4, -47 - y * 8], [i * 8 + 3, -39 - y * 8], [i * 8, -37 - y * 8], [i * 8 - 3, -39 - y * 8]]);
    line(g, C.ironDark, 2.8, [0, -116], [-3, -146]); line(g, C.ironDark, 2.6, [-10, -135], [6, -138]); poly(g, "#050505", [[-12, -10], [-12, -30], [0, -40], [13, -31], [13, -10]]); poly(g, C.brassDark, [[-7, -14], [-5, -28], [1, -32], [7, -29], [10, -15]]); poly(g, C.brass, [[2, -16], [2, -29], [5, -28], [7, -17]]); g.restore();
    for (const [x, y, a] of [[-14, -14, -2.1], [22, -18, -1.1]]) { flesh(g, [[x + (x < 0 ? -8 : 7), 5], [x + (x < 0 ? -9 : 9), -8], [x, y]], 4, 2.6, "#474d3d", "#7f8873"); hand(g, "#7f8873", x, y, a, 11, 5, 1.1, 1.5); } for (const [x, w] of [[-38, 18], [30, 24], [-6, 26]]) curve(g, "#4f6558", 1.3, [x - w / 2, 8], [x, 5], [x + w / 2, 8]); drips(g, "#2c3320", [[-14, -34, 20, 2.6], [20, -36, 16, 2.2], [4, -34, 12, 2]]);
  },
};
export const worksThings = {
  // Head first is quicker.
  grinder(g) {
    const r = createRng(4); ground(g, 46); for (const [a, b] of [[-26, -34], [26, 34]]) board(g, r, [a, -34], [b, 5], 8); board(g, r, [-33, -8], [33, -9], 6); board(g, r, [-40, -36], [42, -37], 10);
    blob(g, "#17120f", [[-28, -40], [-31, -58], [-22, -72], [14, -73], [25, -62], [24, -42]]); blob(g, C.ironDark, [[-20, -42], [-24, -58], [-16, -69], [12, -70], [21, -61], [20, -44]]); blob(g, C.iron, [[2, -46], [0, -62], [10, -67], [18, -60], [16, -48]]);
    poly(g, "#17120f", [[-29, -110], [21, -112], [10, -70], [-17, -69]]); poly(g, C.ironDark, [[-23, -107], [17, -108], [7, -72], [-13, -71]]); poly(g, C.iron, [[2, -106], [16, -107], [7, -74], [0, -74]]); oval(g, "#070404", -4, -110, 24, 6);
    // Somebody is most of the way in.
    for (const [k, y, q] of [[-1, -134, -0.3], [1, -140, 0.25]]) { flesh(g, [[-4 + k * 6, -108], [-4 + k * 10, -122], [-4 + k * 8, y]], 5.4, 3.6, "#4b3b2e", C.skinMid); blob(g, C.skinMid, [[-6 + k * 8, y + 3], [-5 + k * 8, y - 5], [1 + k * 8 + q * 8, y - 9], [4 + k * 8 + q * 14, y - 7], [0 + k * 8, y + 3]]); }
    oval(g, "#17120f", 31, -55, 12, 15); oval(g, C.iron, 33, -55, 9.6, 12.6); oval(g, "#17120f", 34, -55, 7.6, 10.4); for (let i = 0; i < 9; i++) { const q = i * 0.7; oval(g, i % 2 ? C.raw : C.blood, 34 + Math.cos(q) * 4.6, -55 + Math.sin(q) * 7, 1.8); }
    for (let i = 0; i < 9; i++) { const y = -62 + i * 1.8; curve(g, i % 2 ? C.raw : "#7d2c20", 2.4, [36, y], [46 + (i % 3) * 2, y + 9], [42 + (i % 4) * 2.4, -4 + (i % 3) * 2]); } blob(g, C.blood, [[32, 4], [36, -6], [46, -9], [56, -2], [58, 6], [44, 9]]); blob(g, C.raw, [[38, 2], [42, -5], [50, -3], [52, 3], [44, 5]]);
    line(g, C.ironDark, 5, [-28, -56], [-46, -56], [-48, -84]); line(g, C.iron, 1.6, [-29, -57], [-45, -57], [-47, -83]); line(g, C.wood, 6, [-48, -84], [-57, -85]); teeth(g, -20, -108, 12, -109, 8, 7, 1.1); drips(g, C.blood, [[-18, -104, 20, 2.6], [-8, -103, 30, 3], [8, -104, 14, 2.4]]); for (const [x, y] of [[-16, -45], [14, -45], [-20, -60]]) nail(g, x, y);
  },
};
export const schoolThings = {
  // It is still playing the hymn. It has got very good at it.
  piano(g) {
    const r = createRng(6); ground(g, 54); poly(g, "#120c09", [[-50, 4], [-50, -92], [48, -94], [50, 4]]); poly(g, "#38241a", [[-44, 1], [-44, -86], [43, -88], [45, 1]]); poly(g, "#1f1410", [[-39, -46], [-39, -80], [38, -82], [39, -47]]); poly(g, "#4d3323", [[-54, -90], [-52, -98], [51, -100], [53, -92]]); line(g, C.woodLight, 1.2, [-51, -97], [50, -99]);
    // Behind the panel.
    poly(g, "#060303", [[-30, -50], [-34, -68], [-20, -77], [2, -73], [24, -79], [33, -64], [28, -50]]); for (let i = 0; i < 13; i++) line(g, i % 3 ? "#7d6a42" : C.iron, 0.8, [-28 + i * 4.6, -51], [-26 + i * 4.3, -74 + (i % 3)]); blob(g, C.skinDark, [[-14, -52], [-15, -66], [-5, -74], [6, -70], [8, -58], [4, -50]]); blob(g, C.skinMid, [[-7, -52], [-7, -66], [-1, -71], [5, -67], [6, -57], [3, -51]]); gaunt(g, [[-6, -62, 2.6], [3, -62, 2.4]], { nose: [-1, -57, 1.4] }); for (const x of [-6, 3]) { oval(g, C.hole, x, -62, 2.6, 3); oval(g, C.tooth, x + 0.4, -61.6, 0.9); } for (const x of [-10, -3, 5]) line(g, "#a08a58", 0.9, [x, -50], [x + 1.4, -76]);
    // Keys. Every one of them was somebody's.
    poly(g, "#0b0605", [[-50, -42], [50, -44], [55, -27], [-55, -25]]); poly(g, "#7a1d15", [[-48, -39], [48, -41], [50, -36], [-50, -34]]); for (let i = 0; i < 19; i++) { const x = -49 + i * 5.2, d = i === 6 || i === 13; if (d) continue; blob(g, i % 4 ? C.tooth : "#b7a372", [[x, -37], [x - 0.6, -27 + (i % 3)], [x + 2, -24 + (i % 3)], [x + 4.4, -27 + (i % 3)], [x + 4, -37]]); } for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) poly(g, "#0c0807", [[-45.6 + i * 5.2, -38], [-42 + i * 5.2, -38], [-42.6 + i * 5.2, -31], [-45 + i * 5.2, -31]]);
    for (const [x, q] of [[-24, 1.2], [20, 1.8]]) { limb(g, C.skinDark, [[x + (x < 0 ? 8 : -6), -52], [x, -40]], 4, 3); hand(g, C.skinMid, x, -41, q, 13, 5, 1.2, 1.5); }
    poly(g, "#2a1a12", [[-54, -25], [54, -27], [50, -20], [-50, -18]]); for (const x of [-46, 42]) { limb(g, "#120c09", [[x, -20], [x + 2, 3]], 7, 5); line(g, "#4d3323", 1.6, [x + 1, -18], [x + 3, 1]); } poly(g, C.linenMid, [[8, -82], [24, -85], [26, -99], [10, -97]]); for (let i = 0; i < 4; i++) line(g, "#3b2f22", 0.8, [11, -94 + i * 3], [24, -96 + i * 3]); for (const x of [-42, -34, 40]) candle(g, x, -97, 6 + r.range(0, 7), 4.4, false); drips(g, C.blood, [[-24, -30, 12, 2], [20, -31, 17, 2.4], [2, -28, 7, 2]]);
  },
};
export const fairThings = {
  // A penny in the slot, and she tells you how. She is never wrong.
  fortune(g) {
    const R = "#6e1d16", RD = "#38100c", G = "#b98a38", r = createRng(3); ground(g, 42); poly(g, RD, [[-34, 4], [-34, -44], [34, -45], [35, 4]]); poly(g, R, [[-10, 2], [-10, -43], [32, -44], [33, 2]]); for (const [x, w] of [[-26, 12], [-2, 26]]) { g.strokeStyle = G; g.lineWidth = 1.4; g.strokeRect(x, -36, w, 28); }
    poly(g, "#070505", [[-32, -44], [-32, -112], [32, -113], [32, -45]]); poly(g, "#1d2426", [[-27, -46], [-27, -107], [27, -108], [27, -47]]); 
    // The curtain, and then her.
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) poly(g, i % 2 ? R : RD, [[d * (27 - i * 3), -107], [d * (24 - i * 3), -107], [d * (25 - i * 2.4), -48], [d * (28 - i * 2.4), -48]]);
    blob(g, "#17110f", [[-17, -46], [-16, -66], [-8, -75], [8, -75], [16, -66], [18, -46]]); blob(g, "#3a1f3a", [[-4, -46], [-4, -66], [3, -73], [11, -70], [15, -48]]); blob(g, "#0f0b0b", [[-13, -72], [-14, -92], [-5, -103], [6, -103], [14, -92], [13, -71]]); blob(g, "#9c9078", [[-8, -76], [-9, -90], [-2, -99], [6, -97], [10, -88], [8, -76], [1, -70]]); blob(g, "#d0c4a2", [[-1, -76], [-2, -91], [4, -97], [8, -89], [7, -77], [2, -72]]);
    for (const x of [-3.6, 5]) { oval(g, C.hole, x, -87, 2.9, 3.3); oval(g, "#ffd98a", x + 0.3, -86.8, 0.9); } line(g, "#4a3a2a", 0.8, [2, -99], [0, -92], [3, -86], [1, -80]); poly(g, "#0c0606", [[-4, -80], [6, -80], [6, -73], [-3, -73]]); teeth(g, -4, -80, 6, -80, 6, 2.6, 0.7); for (const x of [-4.4, 6.4]) line(g, "#3a2a1c", 1, [x, -81], [x * 0.9, -71]); poly(g, R, [[-13, -91], [-4, -104], [8, -104], [14, -91], [1, -97]]); for (let i = 0; i < 6; i++) oval(g, G, -10 + i * 4.4, -95 - Math.sin(i * 0.62) * 4, 1.4);
    for (const d of [-1, 1]) { limb(g, "#17110f", [[d * 13, -62], [d * 17, -52], [d * 8, -50]], 6, 4); hand(g, "#d0c4a2", d * 9, -51, d < 0 ? 0.1 : 3, 9, 5, 0.9, 1.3); } oval(g, "#121b1e", 0, -52, 6.6); oval(g, "#5b7f84", 1, -53, 4.6); skull(g, 1, -51, 0.42, 0, "#c9d6cf"); line(g, "rgba(226,238,236,.35)", 1.4, [-22, -100], [-12, -52]); line(g, "rgba(226,238,236,.2)", 3, [-17, -103], [-7, -52]); line(g, "#c8d6d2", 0.8, [17, -108], [12, -92], [22, -82], [15, -70]); line(g, "#c8d6d2", 0.8, [12, -92], [4, -96]);
    poly(g, RD, [[-39, -112], [-30, -128], [-14, -124], [0, -137], [14, -125], [30, -129], [39, -113]]); poly(g, R, [[-28, -114], [-24, -123], [-12, -119], [1, -131], [13, -120], [26, -124], [33, -115]]); oval(g, C.tooth, 0, -121, 6.6, 3.8); oval(g, "#5c2a18", 0.6, -121, 3); oval(g, C.hole, 0.6, -121, 1.5); for (const x of [-22, 22]) oval(g, G, x, -118, 2.4);
    g.fillStyle = G; g.fillRect(12, -31, 11, 9); g.fillStyle = C.hole; g.fillRect(16.6, -29, 1.8, 5); poly(g, C.linen, [[-4, -14], [9, -16], [11, -2], [-2, 0]]); hand(g, C.skinMid, 2, -20, 1.4, 11, 5, 0.9, 1.4); for (let i = 0; i < 3; i++) line(g, "#3a2a1c", 0.8, [0, -11 + i * 3], [7, -12 + i * 3]); for (let i = 0; i < 5; i++) poly(g, C.linenMid, [[-24 + i * 9, 4], [-19 + i * 9, 3 + r.range(-1, 3)], [-18 + i * 9, 8], [-23 + i * 9, 9]]);
  },
  // They are still waiting to be taken on.
  hiring(g) {
    const r = createRng(12); ground(g, 52); for (let i = 0; i < 3; i++) board(g, r, [-52, -15 + i * 6], [50, -16 + i * 6], 6.4); for (const x of [-46, 0, 44]) board(g, r, [x, -12], [x + 1, 6], 6);
    for (const [x, h, c, q] of [[-31, 50, "#2e2823", 0.3], [-3, 60, "#262e30", -0.22], [26, 44, "#3a2a25", 0.36]]) {
      const top = -18 - h; for (const d of [-1, 1]) { limb(g, "#120d0b", [[x + d * 3.6, -34], [x + d * 4, -20]], 5, 4.4); blob(g, "#0c0807", [[x + d * 4 - 4, -16], [x + d * 4 - 3, -21], [x + d * 4 + 4, -20], [x + d * 4 + 7, -16]]); limb(g, c, [[x + d * 7, top + 5], [x + d * 10, top + h * 0.38], [x + d * 9, top + h * 0.6]], 4.6, 3.4); hand(g, C.skinMid, x + d * 9, top + h * 0.6, 1.57, 9, 5, 0.6, 1.2); }
      poly(g, "#120d0b", [[x - 8, top + 2], [x + 8, top + 2], [x + 11, -30], [x + 6, -34], [x + 2, -28], [x - 4, -33], [x - 10, -29]]); poly(g, c, [[x - 1, top + 4], [x + 7, top + 4], [x + 9, -33], [x + 1, -32]]);
      // Hung up by the neck so that they would stand straight.
      line(g, ROPE, 1.4, [x, top - 4], [x - q * 12, top - 27]); g.save(); g.translate(x, top); g.rotate(q); blob(g, C.skinDark, [[-6, -2], [-7, -10], [-2, -16], [4, -15], [7, -9], [5, -1], [0, 2]]); blob(g, C.skinMid, [[-2, -2], [-3, -10], [1, -14], [5, -9], [4, -1], [1, 1]]); for (const u of [-2.6, 3]) oval(g, C.hole, u, -8, 1.8, 2.2); oval(g, C.hole, 0.6, -2.4, 1.6, 2.2); poly(g, "#17110e", [[-8, -11], [-5, -17], [4, -18], [8, -11], [0, -13]]); curve(g, ROPE, 1.8, [-5, 1], [0, 3], [5, 0.4]); g.restore();
      poly(g, "#23302b", [[x - 6, top + 13], [x + 7, top + 12], [x + 7, top + 23], [x - 5, top + 24]]); line(g, "#cfcdbd", 1.1, [x - 3, top + 18], [x - 0.6, top + 21], [x + 4.6, top + 15.6]);
    }
    board(g, r, [-40, -97], [42, -99], 5); board(g, r, [47, 5], [46, -104], 6); poly(g, C.woodDark, [[16, -128], [61, -124], [58, -106], [18, -108]]); poly(g, "#8b7c5a", [[19, -125], [58, -122], [56, -108], [20, -110]]); for (let i = 0; i < 5; i++) line(g, "#2b1a10", 2, [25 + i * 6.4, -121], [26 + i * 6.4, -113]); line(g, C.rawDark, 1.6, [22, -112], [53, -120]);
  },
};
export const chimneyThings = {
  // They were sold by the dozen, and these were too big to carry.
  tapers(g) {
    const r = createRng(22); oval(g, "#0b0706", 0, 2, 50, 10); blob(g, "#4b3b20", [[-50, 3], [-38, -6], [0, -9], [38, -6], [52, 3], [24, 9], [-22, 9]]);
    [[-34, 54, 12, 0.05], [-11, 84, 14, -0.04], [15, 68, 13, 0.06], [38, 42, 11, -0.08]].forEach(([x, h, w, q], i) => {
      g.save(); g.translate(x, 0); g.rotate(q); const top = [[-w * 0.72, -h + 5], [-w * 0.5, -h - 3], [-w * 0.2, -h + 6], [w * 0.1, -h + 8], [w * 0.36, -h + 1], [w * 0.62, -h - 7], [w * 0.78, -h + 6]];
      poly(g, "#5e4a28", [[-w * 1.2, 4], [-w * 0.86, -h * 0.4], ...top, [w * 0.9, -h * 0.4], [w * 1.2, 4]]); poly(g, "#8d7443", [[-w * 0.2, 2], [-w * 0.24, -h * 0.5], [-w * 0.1, -h + 9], [w * 0.3, -h + 5], [w * 0.58, -h], [w * 0.7, -h * 0.4], [w * 0.92, 2]]); poly(g, "#b89c60", [[w * 0.4, -2], [w * 0.36, -h * 0.5], [w * 0.5, -h + 6], [w * 0.62, -h * 0.5], [w * 0.7, -2]]);
      for (let n = 0; n < 8; n++) { const u = r.range(-w * 0.8, w * 0.8), y = -h + 7 + r.range(0, 12); drips(g, r.chance(0.5) ? "#b89c60" : "#8d7443", [[u, y, r.range(8, h * 0.45), r.range(1.8, 3.4)]]); }
      pressedFace(g, 1, -h * 0.55, 1.15 + (i % 2) * 0.2, 0, 1); if (i % 2) hand(g, "#b89c60", -w * 0.5, -h * 0.24, 0.3, 11, 5, 1, 1.6); line(g, "#17100c", 1.8, [w * 0.05, -h + 9], [w * 0.05 + 1, -h - 2], [w * 0.05 - 1.4, -h - 7]); if (i !== 2) flame(g, w * 0.05 - 1, -h - 5, 13 + i, 0); g.restore();
    });
  },
  // Something big has been carrying things up here to line it.
  nest(g) {
    const r = createRng(19); oval(g, "#0b0706", 0, 3, 56, 11); for (let k = 0; k < 3; k++) for (let i = 0; i < 40; i++) { const q = r.next() * TAU, a = 50 - k * 5, b = 17 - k * 2, y = -8 - k * 9, u = Math.cos(q) * a, v = Math.sin(q) * b + y, d = q + 1.57 + r.range(-0.7, 0.7), l = r.range(9, 20); line(g, r.pick(["#1a120d", "#33241a", "#4c382a", "#241910", C.hair, "#5e4a34"]), r.range(1.4, 3), [u - Math.cos(d) * l, v - Math.sin(d) * l * 0.4], [u + Math.cos(d) * l, v + Math.sin(d) * l * 0.4]); }
    oval(g, "#070404", 0, -29, 36, 10); for (let i = 0; i < 5; i++) bone(g, -30 + i * 15, -20 + (i % 3) * 6, r.range(-0.7, 0.7), 20, 2.4);
    // Three eggs, one of them open.
    for (const [x, y, s, o] of [[-15, -28, 1, 0], [14, -28, 0.95, 0], [0, -26, 1.15, 1]]) { blob(g, "#6d5f49", [[x - 9 * s, y], [x - 8 * s, y - 12 * s], [x, y - 21 * s], [x + 8 * s, y - 12 * s], [x + 9 * s, y], [x, y + 5 * s]]); blob(g, "#a89a78", [[x - 2 * s, y], [x - 2 * s, y - 13 * s], [x + 2 * s, y - 18 * s], [x + 6 * s, y - 11 * s], [x + 6 * s, y - 1]]); for (let i = 0; i < 5; i++) oval(g, "#3e2c20", x - 5 + ((i * 7) % 11), y - 2 - ((i * 5) % 14), 1); if (o) { poly(g, "#050202", [[x - 9, y - 13], [x - 5, y - 17], [x - 2, y - 13], [x + 2, y - 18], [x + 5, y - 13], [x + 9, y - 15], [x + 6, y - 4], [x - 5, y - 4]]); for (const u of [-2.6, 3.4]) oval(g, "#ffcf7a", x + u, y - 9.6, 1.2); hand(g, C.skinMid, x + 6, y - 10, -0.3, 11, 5, 1, 1.2); } }
    skull(g, -36, -30, 0.85, -0.3); skull(g, 38, -26, 0.75, 0.4); blob(g, "#0f0a08", [[24, -12], [24, -20], [30, -20], [31, -13], [37, -11], [37, -7], [24, -7]]); for (let i = 0; i < 10; i++) curve(g, C.hair, 1.1, [-28 + i * 6, -17], [-30 + i * 6.4, -6], [-34 + i * 7.4, 6]); for (const [x, y, q] of [[-24, -42, -1], [22, -40, 0.6]]) { line(g, "#17100f", 3.4, [x, y + 8], [x + Math.sin(q) * 16, y - 12]); poly(g, "#2c2325", [[x - 3, y + 4], [x + Math.sin(q) * 15 - 4, y - 8], [x + Math.sin(q) * 18, y - 18], [x + Math.sin(q) * 15 + 4, y - 6], [x + 3, y + 5]]); }
  },
};
export const roadThings = {
  // One pair for every man who had the job. Not all of them were taken off first.
  boots(g) {
    const r = createRng(44); ground(g, 48); const boot = (x, y, k, q, d, leg) => { g.save(); g.translate(x, y); g.rotate(q); g.scale(k * d, k); if (leg) { limb(g, C.linenMid, [[-2, -15], [-5, -31]], 2.4, 1.8); limb(g, C.linenDark, [[2, -15], [3, -26]], 1.8, 1.2); poly(g, C.linen, [[-6.4, -30], [-7, -35], [-4.6, -32], [-3, -34], [-3.6, -29]]); } poly(g, "#0b0706", [[-6, 2], [-6.6, -16], [-4, -20], [4, -19], [5, -8], [12, -5], [14, 0], [13, 3]]); poly(g, "#3d2d23", [[-2, 0], [-2.6, -15], [2.4, -17], [3, -7], [10, -4], [11, 0]]); poly(g, "#5d4738", [[0.4, -7], [0, -15], [2, -16], [2.4, -7]]); line(g, "#0b0706", 1.8, [-6, 2.6], [13, 3.2]); if (!leg) oval(g, "#040302", -1, -19, 4.4, 1.6); for (let i = 0; i < 3; i++) line(g, "#8d7748", 0.8, [0, -14 + i * 3], [4.4, -13 + i * 3]); poly(g, "#040302", [[8, -4.6], [13, -2], [9, -1]]); g.restore(); };
    for (const [x, y, k, q, d, l] of [[-32, -7, 1.05, -0.08, 1, 0], [-4, -9, 1.05, 0.05, 1, 1], [27, -8, 1.05, 0, -1, 0], [-40, 5, 1.15, 0.04, 1, 0], [-10, 3, 1.15, -1.3, 1, 0], [16, 5, 1.2, -0.04, 1, 0], [42, 5, 1.1, 0.06, -1, 1]]) boot(x, y, k, q + r.range(-0.05, 0.05), d, l);
  },
  milestone(g) {
    const r = createRng(5); ground(g, 26); g.save(); g.rotate(-0.07); poly(g, "#25282a", [[-21, 5], [-22, -34], [-14, -50], [-4, -47], [3, -54], [13, -48], [20, -33], [20, 5]]); poly(g, "#565a58", [[-13, 3], [-14, -34], [-7, -45], [2, -49], [11, -45], [16, -32], [16, 3]]); poly(g, "#787c76", [[8, 1], [9, -32], [6, -46], [11, -44], [15, -31], [14, 1]]); line(g, "#141617", 1.5, [3, -52], [-2, -40], [5, -32], [-3, -20]); line(g, "#141617", 1, [5, -32], [14, -27]);
    g.fillStyle = "#16181a"; g.font = "bold 9px Georgia, serif"; g.textAlign = "center"; g.fillText("WORKS", 1, -28); g.fillText("0", 1, -14); g.restore(); for (let i = 0; i < 16; i++) oval(g, i % 3 ? "#39402a" : "#59603a", r.range(-20, 18), r.range(-10, 3), r.range(1, 3), r.range(0.7, 1.7)); hand(g, C.skinMid, 26, -41, Math.PI - 0.5, 11, 5, 1.1, 1.4); hand(g, C.skinMid, 25, -20, Math.PI + 0.1, 11, 5, 1.1, 1.4);
  },
  // He was paid to light the lamps, and one night he did not.
  gibbet(g) {
    const r = createRng(27); g.scale(0.93, 0.93); ground(g, 24); board(g, r, [-28, 6], [-25, -146], 9, "#4a3b30", "#1f1712"); board(g, r, [-34, -138], [36, -142], 8, "#4a3b30", "#1f1712"); board(g, r, [-26, -112], [-4, -138], 6, "#4a3b30", "#1f1712"); board(g, r, [-26, -18], [-44, 5], 6, "#4a3b30", "#1f1712"); for (const [x, y] of [[-27, -139], [-20, -119], [-24, -142]]) nail(g, x, y);
    for (let i = 0; i < 5; i++) { g.strokeStyle = C.iron; g.lineWidth = 1.5; g.beginPath(); g.ellipse(24, -134 + i * 4.6, i % 2 ? 1 : 2.2, 3, 0, 0, TAU); g.stroke(); }
    g.save(); g.translate(24, -112); g.rotate(0.07); flesh(g, [[-3, 40], [-5, 56], [-4, 71]], 4.4, 2.8, "#33302e", "#77706a"); flesh(g, [[4, 40], [6, 57], [7, 69]], 4.4, 2.8, "#33302e", "#77706a"); hand(g, "#77706a", -4, 71, 1.5, 7, 5, 0.4, 1.2); hand(g, "#77706a", 7, 69, 1.4, 7, 5, 0.4, 1.2); poly(g, "#17151a", [[-11, 12], [10, 11], [13, 44], [8, 39], [4, 48], [-1, 40], [-6, 49], [-12, 42]]); poly(g, "#35313a", [[-1, 13], [8, 13], [10, 40], [4, 44], [1, 38]]); flesh(g, [[9, 15], [20, 26], [24, 44]], 3.4, 2, "#33302e", "#77706a"); hand(g, "#77706a", 24, 44, 1.5, 12, 5, 0.9, 1.3); line(g, C.ironDark, 1, [24, 50], [24, 56]); poly(g, C.ironDark, [[18, 70], [19, 58], [24, 54], [29, 58], [30, 70]]); poly(g, "#101013", [[20.6, 68], [21, 60], [27, 60], [27.6, 68]]);
    skull(g, -1, 6, 1.05, 0.35, "#8d867c"); for (let i = 0; i < 5; i++) curve(g, C.hair, 1.2, [-7 + i * 1.6, -3], [-10 + i, 8], [-11 + i * 1.4, 19]); for (const [k, w] of [[-7, 9], [12, 14.5], [30, 14.5], [50, 8]]) { curve(g, "#120f0e", 3.2, [-w, k], [0, k + 4], [w, k]); curve(g, C.iron, 1.3, [-w, k - 0.6], [0, k + 3.4], [w, k - 0.6]); } for (const u of [-1, -0.36, 0.36, 1]) { curve(g, "#120f0e", 2.6, [u * 3, -15], [u * 17, 18], [u * 8, 51]); curve(g, C.iron, 1, [u * 3 + 0.6, -15], [u * 17 + 0.6, 18], [u * 8 + 0.6, 51]); } g.restore();
    // It is not waiting for him to die.
    blob(g, "#0c0a0c", [[-14, -146], [-6, -152], [3, -151], [8, -146], [2, -142], [-8, -142], [-20, -141]]); poly(g, "#4b4038", [[7, -148], [14, -146], [7, -145]]); oval(g, "#d8c48a", 4.4, -148, 0.9);
  },
};

/* What lies on the ground ------------------------------------------------- */
export const lying = {
  // Names, mostly. They have been walked on for long enough.
  slabs(g) {
    const r = createRng(18); for (const [x, y, w, h, q, k] of [[-42, -15, 34, 21, 0.06, 0], [0, -19, 38, 24, -0.05, 1], [-36, 12, 40, 21, -0.05, 2], [12, 11, 32, 21, 0.09, 3]]) {
      g.save(); g.translate(x, y); g.rotate(q); const e = () => r.range(-1.6, 1.6), top = [[0, e()], [w * 0.3, e()], [w * 0.7, e()], [w - 3, e()], [w + e(), 4]], pts = [...top, [w + e(), h * 0.6], [w - 4, h + e()], [w * 0.55, h + e()], [w * 0.2, h + e()], [e(), h - 3], [e(), h * 0.4]];
      poly(g, "#0e0a07", pts.map(([a, b]) => [a + 0.6, b + 2.6])); poly(g, "#4d483d", pts); line(g, "rgba(170,158,128,.5)", 1, ...top.slice(0, 4).map(([a, b]) => [a + 1, b + 1.2])); for (let i = 0; i < 5; i++) oval(g, i % 2 ? "rgba(24,20,15,.35)" : "rgba(150,140,112,.16)", r.range(4, w - 4), r.range(4, h - 3), r.range(2, 7), r.range(1, 3));
      if (k !== 2) for (let i = 0; i < 3; i++) line(g, "#1c1812", 1, [6, 6 + i * 4.4], [w - 8 - ((i * 7 + k * 5) % 12), 6 + i * 4.4]); line(g, "#100c08", 1.5, [w * r.range(0.3, 0.6), 0], [w * 0.52, h * 0.4], [w * 0.4, h * 0.65], [w * 0.55, h]); if (k === 2) { oval(g, "#0e0a07", w * 0.8, h * 0.4, 8, 5); for (let i = 0; i < 4; i++) { limb(g, C.skinMid, [[w * 0.8 - 5 + i * 3.4, h * 0.5], [w * 0.8 - 6 + i * 3.8, h * 0.5 + 7]], 2.6, 1.9); } }
      g.restore();
    }
    for (const [x, y] of [[-6, 9], [-30, 11], [24, 10], [-44, 30], [2, 29], [42, 6], [6, 6]]) for (let i = 0; i < 6; i++) { const u = x + r.range(-5, 5), l = r.range(-4, 4), h = r.range(4, 9); curve(g, i % 3 ? "#2b2e1c" : "#5b5a36", 1, [u, y], [u + l * 0.2, y - h * 0.7], [u + l, y - h]); }
    for (let i = 0; i < 14; i++) oval(g, i % 3 ? "#39402a" : "#565c38", r.range(-44, 44), r.range(-18, 32), r.range(1.4, 4), r.range(0.8, 2));
  },
  // They go down as far as the people do.
  roots(g) {
    const r = createRng(25), root = (x, y, a, w, l, n) => { const pts = [[x, y]]; let q = a; for (let i = 0; i < 5; i++) { q += r.range(-0.42, 0.42); pts.push([pts[i][0] + Math.cos(q) * l, pts[i][1] + Math.sin(q) * l * 0.62]); } limb(g, "#0f0906", pts.map(([u, v]) => [u, v + 1.4]), w * 1.3, 1.6); limb(g, "#33251a", pts, w, 0.9); line(g, "rgba(150,116,74,.4)", Math.max(0.6, w * 0.16), ...pts.slice(0, 5).map(([u, v]) => [u, v - w * 0.26])); if (n) for (const i of [2, 3, 4]) if (r.chance(0.75)) root(pts[i][0], pts[i][1], q + r.pick([-0.9, 0.9]), w * 0.5, l * 0.6, n - 1); return pts; };
    for (const [x, y, a, w, l] of [[-46, 2, -0.5, 6, 14], [-46, 4, 0.55, 5.4, 13], [-46, 3, 0, 8, 14]]) root(x, y, a, w, l, w > 7 ? 1 : 0); hand(g, "#33251a", 22, 3, 0.1, 17, 5, 1.1, 1.8); hand(g, "#33251a", -48, 3, 3.1, 7, 3, 1, 2.4);
  },
  // Laid so that nobody would have to touch the water.
  planks(g) {
    const r = createRng(10); g.rotate(0.1); for (const x of [-17, 13]) board(g, r, [-52, x], [52, x + 2], 4, "#2b281d", "#0c0e0a"); for (let i = 0; i < 8; i++) { const x = -47 + i * 13; if (i === 4) continue; const q = r.range(-3, 3); board(g, r, [x + q, -25 + r.range(-3, 4)], [x - q, 25 + r.range(-4, 3)], r.range(9, 11.5), i % 3 ? "#4a4635" : "#3b3b2c", "#0c0e0a"); nail(g, x + q * 0.6, -16); nail(g, x - q * 0.6, 15); }
    for (let i = 0; i < 4; i++) limb(g, "#7f8873", [[4 + i * 2.4, -6], [-2 + i * 3, -13 - (i % 2) * 2]], 2.4, 1.7); oval(g, "#c9c39a", 5, 5, 1.2); oval(g, "#c9c39a", 10, 5, 1.2); for (let i = 0; i < 16; i++) oval(g, i % 3 ? "rgba(57,70,42,.8)" : "rgba(98,108,66,.7)", r.range(-48, 48), r.range(-22, 22), r.range(1, 3.6), r.range(0.7, 1.8));
  },
  // A cart went by here, heavy. Something was walking behind it.
  ruts(g) {
    const r = createRng(30); for (const o of [-13, 12]) { const at = (x) => o + Math.sin(x * 0.05 + o) * 2.4; for (let x = -50; x <= 50; x += 4) { g.globalAlpha = Math.min(1, (54 - Math.abs(x)) / 22); oval(g, `rgba(7,6,6,${r.range(0.3, 0.6)})`, x, at(x) + r.range(-0.8, 0.8), r.range(4, 7), r.range(2, 3.6)); if (r.chance(0.6)) line(g, `rgba(158,144,120,${r.range(0.1, 0.24)})`, 1.1, [x - 3, at(x) - 4], [x + 3, at(x + 3) - 4.2]); if (r.chance(0.4)) oval(g, "rgba(40,33,26,.8)", x + r.range(-2, 2), at(x) + r.pick([-5, 5]), r.range(1.4, 3), r.range(0.8, 1.6)); } g.globalAlpha = 1; oval(g, "rgba(92,108,110,.28)", o * 1.6, at(o * 1.6), 11, 1.8); }
    for (let i = 0; i < 6; i++) { const x = -44 + i * 17, y = i % 2 ? 3.6 : -4; oval(g, "rgba(6,5,5,.6)", x, y, 4.2, 2.3, 0.1); for (let k = 0; k < 4; k++) oval(g, "rgba(6,5,5,.6)", x + 5.6 - Math.abs(k - 1.5) * 0.5, y - 2.1 + k * 1.4, 1, 0.7); }
  },
};

/* Laid into the ground itself --------------------------------------------- */
/** Where the earth has gone down over somebody. Nobody bought these a stone. */
export const graveFloor = (g, r, size, wrap) => {
  for (let i = 0; i < 5; i++) { const x = r.next() * size, y = r.next() * size, a = r.range(-0.35, 0.35), w = r.range(42, 58), h = r.range(17, 23); wrap(x, y, 74, (u, v) => { g.save(); g.translate(u, v); g.rotate(a); const at = (k) => Array.from({ length: 14 }, (_, n) => { const q = (n / 14) * TAU, e = 1 + Math.sin(n * 2.3 + i) * 0.07; return [Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** 0.6 * w * k * e, Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.6 * h * k * e]; }); blob(g, "rgba(160,134,92,.1)", at(1.08).map(([p, o]) => [p + 1, o + 2])); blob(g, "rgba(9,6,4,.26)", at(1)); blob(g, "rgba(9,6,4,.22)", at(0.8).map(([p, o]) => [p - 1, o - 1.6])); g.restore(); }); }
  for (let i = 0; i < 9; i++) { const x = r.next() * size, y = r.next() * size, n = r.range(12, 24); for (let k = 0; k < n; k++) { const p = r.range(-20, 20), o = r.range(-9, 9), l = r.range(4, 11), q = r.range(-0.5, 0.5); wrap(x, y, 36, (u, v) => line(g, k % 3 ? "rgba(20,15,9,.45)" : "rgba(128,110,70,.24)", 1, [u + p, v + o], [u + p + Math.cos(q) * l, v + o + Math.sin(q) * l])); } }
};
/** Every foot that ever came to the fair, and what they dropped. */
export const fairFloor = (g, r, size, wrap) => {
  for (let i = 0; i < 46; i++) { const x = r.next() * size, y = r.next() * size, a = r.next() * TAU; wrap(x, y, 12, (u, v) => { g.save(); g.translate(u, v); g.rotate(a); oval(g, "rgba(10,8,5,.3)", 0, 0, 5.4, 2.4); oval(g, "rgba(10,8,5,.34)", -6.4, 0, 2.4, 2); g.restore(); }); }
  for (let i = 0; i < 24; i++) { const x = r.next() * size, y = r.next() * size, a = r.next() * TAU, c = r.pick(["rgba(120,38,28,.6)", "rgba(150,136,100,.5)", "rgba(44,84,80,.6)"]); wrap(x, y, 8, (u, v) => { g.save(); g.translate(u, v); g.rotate(a); poly(g, c, [[-3.4, -1.8], [3.4, -2], [3, 2], [-3.6, 1.6]]); g.restore(); }); }
};

/* What you can use, if you dare: a grave to dig, a bell to ring, and somebody to bleed for ---------- */
export const sites = {
  // The spade is still in it. Whoever was digging has gone down instead.
  grave(g) {
    const r = createRng(37); blob(g, "#140d09", [[-46, 6], [-38, -8], [-14, -14], [18, -13], [40, -7], [47, 6], [26, 15], [-24, 16]]);
    g.save(); g.translate(-6, -8); g.rotate(-0.09); poly(g, "#1f1b17", [[-22, 6], [-23, -38], [-29, -41], [-28, -50], [-19, -51], [-14, -62], [-6, -61], [-1, -70], [7, -64], [15, -61], [19, -50], [27, -49], [27, -40], [21, -37], [21, 6]]); poly(g, "#6a6358", [[-15, 5], [-16, -40], [-20, -44], [-12, -49], [-8, -57], [0, -64], [8, -58], [13, -48], [22, -44], [17, -39], [18, 5]]); poly(g, "#8d8574", [[11, 3], [12, -40], [8, -55], [12, -47], [19, -44], [15, -38], [16, 3]]);
    // An hourglass with wings on it, and the skull that goes with them.
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) limb(g, "#38332b", [[1 + d * 6, -41 + i], [1 + d * (12 - i * 0.6), -47 + i * 4], [1 + d * (13.6 - i * 2), -37 + i * 4]], 2.6, 0.8); skull(g, 1, -37, 1.05, 0.06, "#a39a86"); for (let i = 0; i < 3; i++) line(g, "#38332b", 1.4, [-9, -20 + i * 5.4], [i === 1 ? 5 : 11, -20.4 + i * 5.4]); line(g, "#120e0a", 1.8, [6, -62], [2, -51], [12, -38], [6, -22], [11, -6]); for (let i = 0; i < 7; i++) { const x = r.range(-9, 9), y = r.range(-22, -9); line(g, "rgba(214,202,168,.6)", 0.9, [x, y], [x + r.range(2, 5), y - r.range(2, 5)]); } drips(g, "#39402a", [[-18, -46, 16, 2.4], [-10, -57, 9, 1.8], [17, -42, 13, 2]]); g.restore();
    blob(g, "#020101", [[-31, 4], [-24, -5], [-2, -8], [22, -6], [32, 2], [18, 10], [-18, 11]]); board(g, r, [-25, 7], [-2, -5], 7); board(g, r, [4, -8], [27, 5], 7); for (const [x, y] of [[-6, -3], [8, -6], [23, 2]]) nail(g, x, y);
    for (let i = 0; i < 70; i++) { const q = r.next() * TAU, k = r.range(0.92, 1.24), a = r.range(1.6, 5); poly(g, r.pick(["#4a3622", "#33241a", "#5e462c", "#241910"]), [0, 1, 2, 3, 4].map((n) => { const b = q + n * 1.26; return [Math.cos(q) * 36 * k + Math.cos(b) * a, 3 + Math.sin(q) * 11 * k + Math.sin(b) * a * 0.7]; })); }
    for (const [x0, x, y, q] of [[-13, -16, -13, -1.9], [13, 18, -20, -1.2]]) { flesh(g, [[x0, 5], [x0 + (x - x0) * 0.2, -4], [x, y]], 4.6, 2.8, "#4b3b2e", C.skinMid); hand(g, C.skin, x, y, q, 14, 5, 1.2, 1.5); } for (const [x, y] of [[-1, 2], [6, 1.6]]) oval(g, "#e6dcae", x, y, 1.3);
    g.save(); g.translate(33, 8); g.rotate(0.03); board(g, r, [0, -8], [0, -54], 4); line(g, C.woodDark, 5, [-7, -55], [7, -55]); line(g, C.wood, 2.2, [-6, -56], [6, -56]); poly(g, "#0e0b0a", [[-8, -12], [8, -12], [7, 3], [0, 8], [-7, 3]]); poly(g, C.iron, [[-5, -10], [6, -10], [5, 1], [0, 4], [-4, 1]]); poly(g, "#4a3622", [[-8, 0], [-2, -3], [8, 0], [7, 6], [0, 10], [-7, 6]]); drips(g, C.blood, [[-1, -40, 14, 2.4]]); g.restore();
  },
  // The clapper was lost, so they found another.
  bell(g) {
    const r = createRng(21); ground(g, 40); for (const d of [-1, 1]) { board(g, r, [d * 40, 10], [d * 27, -78], 8); board(g, r, [d * 34, -34], [d * 12, -74], 5); for (let i = 0; i < 4; i++) curve(g, i % 2 ? ROPE : "#5b4c2c", 2, [d * 23, -73 + i * 2.6], [d * 28, -71 + i * 2.6], [d * 33, -74 + i * 2.6]); } board(g, r, [-42, -77], [42, -80], 10); for (const x of [-29, 29]) nail(g, x, -79);
    // Him first, so that the bell comes down over him.
    for (let i = 0; i < 6; i++) curve(g, C.hair, 1.5, [-3 + i * 1.2, -24], [-4 + i * 1.6, -15], [-6 + i * 2.4, -9]); g.save(); g.translate(0, 2); g.rotate(0.12); blob(g, C.skinDark, [[-9, -4], [-9, -12], [-3, -17], [5, -16], [10, -10], [8, -1], [4, 6], [-4, 6]]); blob(g, C.skinMid, [[-3, -3], [-3, -12], [2, -15], [7, -9], [6, -1], [2, 4]]); gaunt(g, [[-3.4, -7, 2.4], [4, -7.4, 2.2]], { nose: [0.6, -3, 1.2] }); for (const x of [-3.4, 4]) oval(g, C.hole, x, -7, 2.3, 2.8); poly(g, "#0a0504", [[-4, 0], [5, -0.6], [4, 8], [-2, 8.4]]); teeth(g, -3.6, 0, 4.6, -0.4, 5, 2.6, 0.7); drips(g, C.blood, [[-4, 6, 7, 2], [2, 7, 9, 2.6]]); g.restore();
    line(g, C.ironDark, 7, [-7, -73], [7, -74]); g.strokeStyle = C.ironDark; g.lineWidth = 3.4; g.beginPath(); g.ellipse(0, -68, 6, 6, 0, 0, TAU); g.stroke();
    g.save(); g.translate(0, -2); g.rotate(-0.06); const lip = [[-31, -17], [-26, -13], [-21, -18], [-15, -13], [-9, -18], [-3, -14], [4, -18], [10, -13], [15, -18], [21, -14], [26, -17], [31, -18]];
    poly(g, "#33230c", [[-10, -62], [10, -63], [18, -56], [20, -40], [24, -28], ...lip.slice().reverse(), [-24, -28], [-20, -40], [-18, -55]]); poly(g, C.brassDark, [[-8, -60], [9, -61], [16, -55], [18, -40], [22, -28], [28, -20], [-25, -20], [-19, -30], [-15, -42], [-13, -54]]); poly(g, C.brass, [[2, -59], [9, -59], [14, -54], [15, -40], [19, -28], [23, -21], [4, -20], [4, -40]]); poly(g, C.brassLight, [[8, -57], [11, -54], [12, -40], [15, -29], [12, -29], [9, -41]]);
    for (const [y, w] of [[-52, 17], [-27, 24]]) for (const o of [0, 2.4]) curve(g, "rgba(40,24,6,.75)", 1.2, [-w, y + o - 1], [0, y + o + 3], [w, y + o - 1.6]); pressedFace(g, -8, -39, 1.05, -0.12, 1); pressedFace(g, 8, -40, 1.05, 0.12, 1); line(g, "#0c0703", 2, [-14, -18], [-11, -27], [-17, -35], [-13, -46]); line(g, "#0c0703", 1.2, [-11, -27], [-4, -31]); drips(g, "#4f7663", [[15, -52, 13, 1.8], [-16, -50, 10, 1.6], [2, -50, 8, 1.4], [20, -28, 8, 1.6]]);
    for (let i = 0; i < 11; i++) { const x = -26 + i * 5.2; poly(g, i % 3 ? C.tooth : "#b7a372", [[x - 2.2, -18], [x + 2.2, -18], [x + r.range(-1, 1), -8 + r.range(-2, 3)]]); } g.restore();
    // The last ringer has not let go.
    curve(g, ROPE, 2.2, [22, -74], [30, -48], [25, -14]); curve(g, "#5b4c2c", 0.9, [23, -74], [31, -48], [26, -14]); hand(g, C.skinMid, 27, -34, 2.7, 10, 5, 0.5, 1.6); limb(g, C.skinMid, [[28, -35], [33, -27]], 4, 4.6); oval(g, C.blood, 33.6, -26, 2.8, 2.2); poly(g, ROPE, [[23, -15], [27, -15], [30, -5], [26, -8], [23, -3], [21, -8]]);
  },
  // Our Lady of the Works. Everybody who gave her something is in there with her.
  shrine(g) {
    const r = createRng(13), D = "#5e4a28", M = "#8d7443", L = "#b89c60", H = "#dcc68c"; ground(g, 44); poly(g, "#26221c", [[-40, 12], [-41, 0], [-34, -7], [34, -8], [41, 0], [40, 12], [14, 15], [-18, 15]]); poly(g, "#5d564b", [[-36, 9], [-36, 1], [36, 0], [36, 9], [12, 12], [-16, 12]]); poly(g, "#7b7262", [[-34, 0], [-31, -5], [32, -6], [36, -1]]); for (const x of [-20, 6, 24]) line(g, "#15110d", 1.3, [x, 1], [x + 3, 6], [x - 1, 11]);
    // A ring of nails behind her head, with a light on every other one.
    for (let i = 0; i < 11; i++) { const q = Math.PI + 0.12 + (i / 10) * (Math.PI - 0.24), l = i % 2 ? 23 : 30, x = Math.cos(q), y = Math.sin(q); poly(g, "#17110e", [[1 + x * 10 - y * 2, -60 + y * 10 + x * 2], [1 + x * l, -60 + y * l], [1 + x * 10 + y * 2, -60 + y * 10 - x * 2]]); line(g, C.iron, 0.9, [1 + x * 11, -60 + y * 11], [1 + x * (l - 2), -60 + y * (l - 2)]); } for (const q of [-2.44, -1.86, -1.28, -0.7]) flame(g, 1 + Math.cos(q) * 29, -58 + Math.sin(q) * 29, 9, Math.cos(q) * 3);
    // Robes that have run and set again.
    poly(g, D, [[-29, 0], [-26, -14], [-19, -30], [-20, -44], [-13, -52], [14, -52], [20, -44], [19, -30], [27, -14], [31, -1], [18, 4], [6, 1], [-6, 5], [-18, 1]]); poly(g, M, [[-12, 0], [-11, -20], [-6, -34], [-7, -50], [12, -50], [17, -43], [15, -30], [22, -14], [26, -2], [12, 1], [2, -2]]); poly(g, L, [[12, -3], [9, -20], [11, -34], [10, -47], [15, -42], [13, -30], [18, -16], [21, -4]]); for (const [a, b, c, d] of [[-14, -44, -20, -4], [-6, -30, -8, -1], [3, -26, 4, 0], [14, -28, 20, -3]]) curve(g, "rgba(48,32,10,.7)", 1.6, [a, b], [(a + c) / 2 + 2, (b + d) / 2], [c, d]);
    for (const [x, y, s, q] of [[-15, -14, 1, -0.3], [16, -12, 1, 0.25], [1, -7, 0.95, 0.05]]) pressedFace(g, x, y, s, q, 1); hand(g, L, -24, -5, 2.7, 9, 5, 1, 1.6); hand(g, L, 26, -7, 0.3, 9, 5, 1, 1.6);
    // Her face is the only part of her that came off.
    poly(g, D, [[-14, -46], [-18, -60], [-13, -73], [-3, -80], [6, -79], [15, -71], [19, -58], [15, -45], [9, -50], [-8, -50]]); poly(g, M, [[0, -78], [6, -77], [13, -69], [16, -58], [13, -49], [10, -58], [8, -69]]); poly(g, "#0b0705", [[-9, -50], [-11, -61], [-7, -70], [1, -74], [8, -69], [11, -60], [9, -49], [1, -45]]); blob(g, L, [[-6, -51], [-8, -61], [-4, -69], [3, -70], [8, -63], [7, -53], [2, -45]]); blob(g, H, [[1, -51], [0, -63], [3, -68], [7, -62], [6, -53], [3, -48]]); gaunt(g, [[-3.4, -61, 2.6], [4.4, -61, 2.4]], { nose: [1, -57, 1.2] }); for (const x of [-3.4, 4.4]) { oval(g, C.hole, x, -61, 2.6, 3.4); limb(g, C.blood, [[x, -58], [x + 0.4, -47 + x]], 1.5, 1); } poly(g, "#0a0504", [[-2, -54], [3, -54.6], [3.6, -47], [1, -45], [-1.4, -48]]); for (let i = 0; i < 9; i++) { const x = -13 + i * 3.4; if (x > -8 && x < 9) continue; drips(g, i % 2 ? L : M, [[x, -56 + (i % 3) * 3, r.range(8, 16), 2.4]]); } drips(g, L, [[-9, -71, 9, 2], [9, -70, 11, 2.2], [-5, -44, 14, 2.4], [7, -42, 10, 2.2]]);
    // Held out to you. It is not full yet.
    for (const d of [-1, 1]) { limb(g, D, [[d * 15, -42], [d * 21, -30], [d * 10, -23]], 7, 4.6); limb(g, d > 0 ? L : M, [[d * 15, -43], [d * 20, -31], [d * 10, -24]], 4, 2.8); } poly(g, "#120b08", [[-13, -27], [13, -28], [9, -18], [4, -14], [-4, -14], [-9, -18]]); poly(g, C.brassDark, [[-10, -25], [11, -26], [7, -18], [-6, -17]]); line(g, C.brassLight, 1, [3, -24], [6, -19]); oval(g, "#2a0806", 0, -27, 13, 3.8); oval(g, C.blood, 0, -26.8, 11, 2.7); oval(g, C.raw, 3, -27.3, 4.6, 0.9); for (const d of [-1, 1]) hand(g, H, d * 11, -23, d < 0 ? 0.2 : Math.PI - 0.2, 9, 5, 0.6, 1.5); drips(g, C.blood, [[-6, -24, 17, 2.4], [8, -24, 11, 2]]);
    for (const [x, y, h] of [[-33, -3, 13], [-26, 4, 7], [-36, 6, 5], [25, 4, 9], [33, -2, 15], [36, 6, 6]]) candle(g, x, y, h, 4.6, h > 6); for (let i = 0; i < 7; i++) poly(g, C.tooth, [[-9 + i * 3.4, 6 + (i % 2) * 2], [-7 + i * 3.4, 6 + (i % 2) * 2], [-8 + i * 3.4, 10 + (i % 3)]]);
  },
};
