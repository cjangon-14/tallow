/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Every weapon, in four states: as found, better, at its best, and evolved. `t` says which, 0 to 3.
 * Each is drawn round the middle of a 100 unit square. Whatever flies points right. The cards show the same drawings.
 */
import { TAU, C, blob, poly, oval, line, curve, limb, flesh, hand, pressedFace, teeth, flame, candle } from "./draw.js";
import { skull } from "./scenery.js";

const GOLD = "#e8c268", GOLD_DARK = "#7c5a1c", BONE = "#d9c79c", BONE_DARK = "#7d6c4c", STEEL = "#a9a294", COLD = "#dfe8ff", NIGHT = "#0c0911", DUSK = "#2f2740", PLUM = "#6a5a86";
/** Fire streaming away to the left of something that is moving right. */
function trail(g, x, len, w) {
  for (const [k, col] of [[1, "#8f2c0c"], [0.78, "#d8611e"], [0.5, "#ffb24a"], [0.26, "#fff0bd"]]) blob(g, col, [[x + w * 0.4 * k, -w * k], [x - len * 0.4 * k, -w * 0.9 * k], [x - len * k, -w * 0.5 * k], [x - len * 0.55 * k, -w * 0.05], [x - len * 1.05 * k, w * 0.25 * k], [x - len * 0.5 * k, w * 0.6 * k], [x - len * 0.8 * k, w * k], [x + w * 0.4 * k, w * k]]);
}
const spikes = (g, col, n, r0, r1, w, turn = 0, sy = 1) => { for (let i = 0; i < n; i++) { const q = turn + (i / n) * TAU, c = Math.cos(q), s = Math.sin(q); poly(g, col, [[c * r0 - s * w, (s * r0 + c * w) * sy], [c * r1, s * r1 * sy], [c * r0 + s * w, (s * r0 - c * w) * sy]]); } };
const drip = (g, x, y, l, w = 2.2, col = C.blood) => { limb(g, col, [[x, y], [x + 0.4, y + l]], w, w * 0.7); oval(g, col, x + 0.4, y + l + w * 0.4, w * 0.75, w); };
const chain = (g, x0, y0, x1, y1, n, col = C.iron) => { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; oval(g, C.ironDark, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, i % 2 ? 3.4 : 2, i % 2 ? 2 : 3.4, Math.atan2(y1 - y0, x1 - x0)); oval(g, col, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, i % 2 ? 2.2 : 1, i % 2 ? 1 : 2.2, Math.atan2(y1 - y0, x1 - x0)); } };

export const arms = {
  // A coal. Then somebody's head.
  embers(g, t) {
    if (t === 0) { trail(g, -1, 15, 6); oval(g, "#7d210b", 0, 0, 9, 7); blob(g, "#d8551a", [[-7, 0], [-3, -6], [5, -5.5], [9, 0], [5, 5.5], [-4, 6]]); blob(g, "#ffd27a", [[0, 0], [3, -3.6], [7, 0], [3, 3.6]]); line(g, "#5a1407", 1.4, [-4, -4], [0, 0], [-3, 4]); return; }
    trail(g, 2, [0, 22, 32, 42][t], [0, 9, 13, 17][t]); const s = [0, 1, 1.4, 1.75][t]; g.save(); g.scale(s, s);
    const dark = ["", "#7d210b", "#9c3a10", "#d88a2c"][t], pale = ["", "#e0702a", BONE, "#fff0bd"][t];
    blob(g, dark, [[-9, -2], [-4, -10], [6, -9], [12, -3], [12, 4], [8, 8], [-4, 9], [-9, 5]]); blob(g, pale, [[-5, -2], [-1, -8], [6, -7], [10, -2], [9, 3], [2, 6], [-4, 4]]);
    for (const d of [-1, 1]) { oval(g, "#2a0905", 6.5, d * 3.4 - 0.5, 2.5, 2.3); oval(g, t > 2 ? "#fff" : "#ffb24a", 7, d * 3.4 - 0.5, 1, 0.9); }
    poly(g, "#2a0905", [[10, -1], [13, 0], [10, 1]]); if (t > 1) { teeth(g, 12, -4, 12, 5, 5, -3, 0.8); line(g, "#5a1407", 0.9, [-6, -4], [-1, -3], [0, -7]); line(g, "#ffb24a", 0.6, [-5, 3], [0, 2]); }
    if (t > 2) for (const d of [-1, 1]) { blob(g, "#d8611e", [[0, d * 7], [-8, d * 13], [-17, d * 16], [-9, d * 9]]); blob(g, "#fff0bd", [[-1, d * 7], [-8, d * 11.5], [-13, d * 13.5], [-8, d * 9]]); }
    g.restore();
  },
  // It has a tongue. It has had several.
  bell(g, t) {
    const s = [0.72, 0.86, 1, 1.12][t], dark = [C.ironDark, C.brassDark, C.brassDark, GOLD_DARK][t], mid = [C.iron, C.brass, C.brass, GOLD][t], pale = [STEEL, C.brassLight, C.brassLight, "#fff0bd"][t];
    g.save(); g.translate(0, 4); g.scale(s, s);
    if (t < 2) { limb(g, C.woodDark, [[0, -18], [0, -40]], 8, 6); limb(g, C.woodLight, [[1.4, -19], [1.4, -38]], 2.4, 2); }
    else { for (const d of [-1, 1]) { flesh(g, [[d * 3, -20], [d * 12, -30], [d * 4, -41]], 5, 3.4); } hand(g, C.skin, -4, -41, 0.1, 10, 4, 0.6, 1.8, 0.3); hand(g, C.skinMid, 5, -39, 3.1, 10, 4, 0.6, 1.8, -0.3); }
    blob(g, dark, [[-29, 24], [-21, 13], [-17, -6], [-12, -19], [0, -23], [12, -19], [17, -6], [21, 13], [29, 24], [0, 30]]); blob(g, mid, [[-12, 20], [-9, 2], [-5, -16], [6, -18], [13, -5], [17, 13], [22, 21], [4, 25]]); blob(g, pale, [[8, 14], [7, -4], [7, -13], [11, -4], [15, 14]]);
    oval(g, C.hole, 0, 24, 22, 5.5); oval(g, t ? C.raw : C.ironDark, 0, 26, t ? 7 : 4.6, t ? 9 : 5.6); if (t) line(g, C.rawDark, 1.3, [0, 20], [0, 33]);
    line(g, dark, 2.4, [-18, 9], [18, 9]); line(g, pale, 0.9, [-16, 7.6], [17, 7.6]);
    if (t === 1) pressedFace(g, 1, -4, 1.6, 0, 1); if (t > 1) { oval(g, C.hole, -6, -6, 3.6, 4.4); oval(g, C.hole, 7, -6, 3.6, 4.4); oval(g, "#ffb24a", -5.4, -5.6, 1.3); oval(g, "#ffb24a", 7.4, -5.6, 1.3); teeth(g, -20, 20, 20, 20, 10, 6, 1.4); }
    if (t > 2) { for (const [x, y] of [[-14, -20], [-8, -27], [8, -27], [14, -20]]) candle(g, x, y, 8, 3.4); for (const d of [-1, 1]) { flesh(g, [[d * 17, 0], [d * 32, 6], [d * 34, -12]], 5, 3.2); hand(g, C.skin, d * 34, -12, d > 0 ? -1.2 : -1.9, 11, 4, 1, 1.7); } }
    g.restore();
  },
  // Lies along the arm that swings it, with the blade at the far end.
  spade(g, t) {
    line(g, C.woodDark, 6, [-46, 0], [10, 0]); line(g, t > 1 ? BONE : C.woodLight, 2, [-45, -1], [8, -1]); line(g, C.woodDark, 5, [-46, -7], [-46, 7]);
    if (t > 1) for (let i = 0; i < 5; i++) oval(g, BONE_DARK, -38 + i * 10, 0, 2.4, 4);
    if (t < 2) { blob(g, C.ironDark, [[7, -13], [26, -14], [42, -8], [48, 0], [42, 8], [26, 14], [7, 13], [4, 0]]); blob(g, t ? STEEL : C.iron, [[10, -9], [26, -10], [39, -5], [43, 0], [30, 4], [10, 5]]); line(g, C.ironDark, 1.6, [8, 0], [30, 0]); if (t) { blob(g, C.blood, [[48, 0], [38, -10], [31, -4], [36, 2], [30, 9], [42, 8]]); poly(g, C.hole, [[36, 12], [32, 5], [28, 14]]); } else for (const [x, y] of [[16, -6], [27, 5], [34, -3]]) oval(g, "#7a4a2c", x, y, 3, 1.8); return; }
    if (t === 2) { blob(g, BONE_DARK, [[6, -16], [28, -19], [44, -10], [49, 0], [44, 10], [28, 19], [6, 16], [12, 0]]); blob(g, BONE, [[10, -12], [28, -14], [41, -6], [44, 0], [28, 4], [14, 4]]); for (let i = 0; i < 9; i++) { const q = -1.25 + i * 0.31; poly(g, C.tooth, [[30 + Math.cos(q) * 13, Math.sin(q) * 14 - 2], [34 + Math.cos(q) * 16, Math.sin(q) * 21], [30 + Math.cos(q) * 13, Math.sin(q) * 14 + 2]]); } oval(g, C.hole, 21, -6, 4, 3.6); oval(g, C.hole, 21, 6, 4, 3.6); blob(g, C.blood, [[46, -4], [34, -3], [40, 4], [30, 9], [44, 8]]); return; }
    g.scale(0.92, 0.92); blob(g, "#150e10", [[4, -4], [18, -24], [40, -36], [49, -34], [34, -20], [29, 0], [34, 20], [49, 34], [40, 36], [18, 24], [4, 4]]); blob(g, "#4b4048", [[9, -3], [20, -21], [40, -33], [28, -17], [23, 0], [28, 17], [40, 33], [20, 21], [9, 3]]);
    curve(g, "#ffb24a", 2.4, [48, -34], [34, -20], [29, 0], [34, 20], [48, 34]); curve(g, "#fff0bd", 0.9, [47, -33], [33, -19], [28, 0], [33, 19], [47, 33]); skull(g, 11, 6, 1.1, 1.57); for (const [x, y] of [[24, -18], [23, 18]]) { oval(g, C.hole, x, y, 4, 2.6, 0.7); oval(g, "#ffcf6a", x, y, 1.6, 1.4); }
  },
  // Any of these will light you home.
  candles(g, t) {
    if (t === 0) return candle(g, 0, 16, 22, 8);
    // A finger, taken off at the root. It is still crooked, as if it was calling somebody over.
    if (t === 1) {
      poly(g, C.rawDark, [[-10, 15], [-7, 21], [-4, 17], [-1, 23], [3, 17], [6, 20], [5, 12]]); oval(g, C.tooth, -2, 17, 2.6, 2);
      limb(g, C.skinDark, [[-3, 15], [-7, 2]], 9, 8); limb(g, C.skinDark, [[-7, 2], [1, -6]], 8.4, 6.6); limb(g, C.skinDark, [[1, -6], [7, -9]], 6.6, 5); limb(g, C.skin, [[-1, 14], [-5, 2]], 3.6, 3); limb(g, C.skin, [[-5, 1], [2, -5]], 3, 2.4);
      for (const [a, b, c, d] of [[-11, 3, -5, 5], [-11, 0, -6, 1.6], [-1, -8, 2, -4]]) line(g, "#2c1c15", 1, [a, b], [c, d]);
      poly(g, C.tooth, [[4, -12], [9, -13], [12, -10], [8, -8.6]]); drip(g, 3, -5, 9, 2, C.wax); drip(g, -7, 4, 7, 2, C.wax); line(g, "#1a0f0a", 1.2, [6, -11], [6.4, -15]); return flame(g, 6.4, -14, 16, 1);
    }
    if (t === 2) { skull(g, 0, 12, 1.5); poly(g, "#17110f", [[-9, 3], [-6.4, -8], [-7, -17], [-3, -14], [0, -19], [3, -14.6], [7, -20], [6.2, -7], [9, 3]]); line(g, "#4a3b33", 1.8, [3, -1], [3.4, -13]); for (const [x, y, l] of [[-6, -14, 13], [-1, -14, 8], [6, -16, 16]]) drip(g, x, y, l, 2.4, C.raw); line(g, "#1a0f0a", 1.5, [0, -16], [0.4, -22]); return flame(g, 0.4, -21, 21, 2); }
    // The hand of glory.
    flesh(g, [[0, 30], [0, 12]], 13, 11); oval(g, C.skinDark, 0, 5, 12, 11); oval(g, C.skin, 2, 4, 8.6, 8.6); for (const [x, y, x1, y1] of [[-9, 5, -20, -6], [-6, -3, -11, -20], [0, -5, 0, -25], [6, -3, 11, -20], [9, 5, 20, -5]]) { limb(g, C.skinDark, [[x, y], [x1, y1]], 6, 4); limb(g, C.skin, [[x + 1, y], [x1 + 1, y1]], 3, 2); flame(g, x1, y1 - 1, 14, x1 * 0.12); }
    oval(g, C.hole, 1, 5, 5, 4); oval(g, "#fff0bd", 1, 5, 3.4, 2.8); oval(g, "#96200f", 1.6, 5, 1.6); line(g, GOLD_DARK, 4, [-7, 20], [7, 20]); line(g, GOLD, 1.6, [-6, 19], [7, 19]);
  },
  salt(g, t) {
    const grains = (n, w, y, col = "#efe8d4") => { for (let i = 0; i < n; i++) { const q = i * 2.399, k = Math.sqrt(i / n); g.fillStyle = i % 5 ? col : "#a79d86"; g.fillRect(Math.cos(q) * k * w - 1, y + Math.sin(q) * k * w * 0.3 - 1, 2.6, 2); } };
    oval(g, "rgba(235,228,206,.35)", 0, 25, 38, 11); grains(50 + t * 24, 36, 25);
    if (t === 0) { blob(g, C.linenDark, [[-19, 22], [-21, 2], [-9, -8], [-12, -21], [12, -21], [9, -8], [21, 2], [19, 22], [0, 28]]); blob(g, C.linen, [[-4, 22], [-2, 2], [2, -7], [9, -3], [16, 5], [15, 20]]); line(g, C.raw, 3, [-10, -8], [10, -8]); return grains(18, 10, -20); }
    if (t === 1) { blob(g, "#2e2a24", [[-20, 24], [-22, 0], [-14, -12], [14, -12], [22, 0], [20, 24], [0, 29]]); blob(g, "#e9e2cf", [[-16, 20], [-17, 2], [0, -4], [17, 2], [16, 20], [0, 24]]); oval(g, C.skinMid, -5, 9, 5, 6); oval(g, C.hole, -5, 9, 2.4, 3); line(g, C.skinMid, 4, [5, 2], [12, 14]); g.fillStyle = C.brass; g.fillRect(-15, -18, 30, 8); return line(g, "rgba(255,255,255,.5)", 2.4, [15, -1], [15, 17]); }
    if (t === 2) { skull(g, 0, 10, 3); blob(g, "#efe8d4", [[-20, -14], [-10, -28], [4, -31], [16, -24], [21, -13], [0, -9]]); grains(40, 16, -20, "#fff8e4"); for (const x of [-12, 13]) drip(g, x, -10, 13, 3, "#efe8d4"); return; }
    for (const d of [-1, 1]) { blob(g, GOLD_DARK, [[d * 14, 6], [d * 34, -4], [d * 42, -28], [d * 27, -22], [d * 14, -8]]); for (let i = 0; i < 4; i++) line(g, GOLD, 2, [d * 16, 2 - i * 3], [d * (38 - i * 5), -22 + i * 5]); }
    blob(g, GOLD_DARK, [[-15, 28], [-7, 19], [-20, 6], [-20, -14], [20, -14], [20, 6], [7, 19], [15, 28]]); blob(g, GOLD, [[-2, 24], [2, 16], [4, -12], [16, -12], [15, 5], [6, 17], [10, 25]]); blob(g, "#fffbe8", [[-19, -13], [-9, -29], [3, -34], [14, -25], [20, -13], [0, -8]]); pressedFace(g, 0, 2, 1.9, 0, 0.3); spikes(g, "#fff0bd", 9, 8, 15, 1.6, 0.1, 0.5); 
  },
  nails(g, t) {
    if (t === 0) { line(g, C.ironDark, 5, [-19, 0], [12, 0]); poly(g, C.ironDark, [[10, -3], [24, 0], [10, 3]]); line(g, "#b8ab96", 1.5, [-17, -1.2], [16, -0.6]); line(g, C.iron, 5, [-20, -5], [-20, 5]); return oval(g, C.blood, 12, 0, 5, 2); }
    if (t === 1) { poly(g, C.ironDark, [[-24, -4], [14, -4.4], [34, 0], [14, 4.4], [-24, 4]]); poly(g, STEEL, [[-22, -2.6], [13, -2.6], [30, 0], [-22, 0]]); poly(g, C.iron, [[-29, -9], [-22, -7], [-22, 7], [-29, 9]]); return blob(g, C.blood, [[34, 0], [18, -4], [5, -3], [10, 1], [2, 4], [18, 4]]); }
    if (t === 2) { line(g, "#120d0c", 8, [-27, 0], [16, 0]); poly(g, "#120d0c", [[13, -10], [42, 0], [13, 10], [20, 0]]); line(g, "#8a8074", 2, [-26, -2], [34, -1]); for (const x of [-15, -4, 7]) for (const d of [-1, 1]) poly(g, C.iron, [[x, d * 3], [x - 9, d * 11], [x + 4, d * 3]]); skull(g, -30, 5, 0.9, -1.57); return blob(g, C.raw, [[42, 0], [24, -6], [14, -2], [20, 2], [12, 6], [26, 5]]); }
    trail(g, -10, 34, 7); poly(g, GOLD_DARK, [[-24, -6], [16, -7], [46, 0], [16, 7], [-24, 6]]); poly(g, GOLD, [[-22, -4], [16, -5], [43, 0], [-22, 0]]); line(g, "#fff8dc", 1.6, [-18, -2.4], [32, -1]); for (const x of [-10, 2, 14]) { line(g, "#7a1c10", 2, [x, -5], [x + 4, 5]); }
    for (let i = -2; i <= 2; i++) poly(g, GOLD, [[-24, i * 5 - 2.4], [-40 + Math.abs(i) * 4, i * 7.5], [-24, i * 5 + 2.4]]); line(g, GOLD_DARK, 5, [-24, -13], [-24, 13]); for (const y of [-9, 0, 9]) oval(g, "#c0301a", -24, y, 2.4);
  },
  // Pointing right, seen from above. `f` is the half of the beat.
  moths(g, t, f = 0) {
    const s = [1.15, 1.4, 1.8, 2.05][t], k = f ? 0.45 : 1, dark = ["#8f7f62", "#75563c", "#2b2024", "#93a8bd"][t], pale = ["#c4b48e", "#b98a58", "#7d6a5c", "#eef4ff"][t]; g.save(); g.scale(s, s);
    if (t > 2) for (const d of [-1, 1]) curve(g, "#c8d8ee", 1.2, [-5, d * 5 * k], [-16, d * 9 * k], [-22, d * 6 * k]);
    for (const d of [-1, 1]) {
      blob(g, dark, [[2, 0], [-7, d * 15 * k], [7, d * 15 * k], [8, d * 3]]); blob(g, dark, [[0, 0], [-13, d * 9 * k], [-7, d * 11 * k], [0, d * 3]]); blob(g, pale, [[2, d], [-3, d * 11 * k], [5, d * 12 * k], [6, d * 3]]);
      oval(g, C.hole, 1, d * 8 * k, 2.4, 2.2 * k); if (t) oval(g, ["", "#c0301a", "#ffb24a", "#5fb0ff"][t], 1.2, d * 8 * k, 1.3, 1.2 * k); if (t > 1) for (let i = 0; i < 3; i++) line(g, dark, 0.7, [2, d * 2], [-4 + i * 4, d * 11 * k]);
      line(g, dark, 0.8, [6, d], [11, d * 5]); line(g, dark, 0.6, [9, d * 3.4], [10, d * 6]);
    }
    limb(g, "#1d1512", [[-9, 0], [5, 0]], 3, 5); for (let i = 0; i < 3; i++) line(g, pale, 0.8, [-6 + i * 3, -1.6], [-6 + i * 3, 1.6]); oval(g, C.tooth, 6, 0, 3.2, 3); for (const d of [-1, 1]) oval(g, C.hole, 7, d * 1.3, 0.9); if (t > 1) { oval(g, C.tooth, 0, 0, 3.4, 2.8); oval(g, C.hole, 1, -1, 0.9); oval(g, C.hole, 1, 1, 0.9); }
    if (t > 2) curve(g, GOLD, 1.2, [1, -6], [-4, 0], [1, 6]);
    g.restore();
  },
  censer(g, t) {
    const s = [1, 1.15, 1.3, 1.4][t], dark = t > 2 ? GOLD_DARK : t ? C.brassDark : C.ironDark, mid = t > 2 ? GOLD : t ? C.brass : C.iron, pale = t > 2 ? "#fff0bd" : t ? C.brassLight : STEEL; g.save(); g.scale(s, s);
    for (const [x, h] of [[-6, 9], [0, 13], [6, 9]].slice(t ? 0 : 1, t ? 3 : 2)) flame(g, x, -14, h + t * 1.7, x * 0.3);
    if (t > 2) { spikes(g, dark, 12, 14, 24, 2.4); spikes(g, mid, 12, 13, 21, 1.3); }
    if (t === 2) { skull(g, 0, 8, 2.5); blob(g, dark, [[-15, -3], [-13, -13], [0, -18], [13, -13], [15, -3], [0, -7]]); blob(g, mid, [[0, -8], [2, -16], [11, -12], [13, -4]]); oval(g, "#ffb24a", -5, -1.5, 2.2, 2.6); oval(g, "#ffb24a", 6, -1.5, 2.2, 2.6); g.restore(); return; }
    blob(g, dark, [[-15, -2], [-12, -13], [0, -18], [12, -13], [15, -2], [10, 10], [0, 14], [-10, 10]]); blob(g, mid, [[0, 11], [2, -15], [10, -11], [13, -2], [8, 8]]); line(g, dark, 2.6, [-15, -3], [15, -3]); line(g, pale, 1.1, [-13, -4.6], [13, -4.6]);
    for (const x of [-5, 5]) { oval(g, C.hole, x, 3, 2.7, 3.2); oval(g, "#f08a2c", x, 3.6, 1.5, 1.8); } if (t) teeth(g, -7, 7.5, 7, 7.5, 6, 3.4, 1); else line(g, C.hole, 1.4, [-5, 8], [5, 8]); if (t > 2) { oval(g, "#fff0bd", -5, 3.6, 1.4, 1.6); oval(g, "#fff0bd", 5, 3.6, 1.4, 1.6); for (const d of [-1, 1]) chain(g, d * 14, 2, d * 22, 17, 4, GOLD); }
    g.restore();
  },
  // Seen from a little above. `f` is shut.
  traps(g, t, f = 0) {
    const s = [1, 1.12, 1.25, 1.36][t], dark = [C.ironDark, "#241c19", BONE_DARK, "#54130d"][t], mid = [C.iron, C.iron, BONE, "#a3402f"][t], n = [12, 16, 14, 18][t]; g.save(); g.scale(s, s);
    if (f) { oval(g, "#0d0806", 0, 0, 22, 8); for (const d of [-1, 1]) curve(g, dark, 5, [-20, 0], [d * 2 - 4, -24 + d], [20, 0]); curve(g, mid, 2, [-19, -1], [0, -24], [19, -1]); for (let i = 0; i < 8; i++) { const h = Math.sin((i + 0.5) / 8 * 3.14) * 6, x = -14 + i * 4; poly(g, C.tooth, [[x - 2, -5 - h], [x + 2, -5 - h], [x, -14 - h]]); poly(g, C.linen, [[x - 1, -3], [x + 3, -3], [x + 1, -12]]); } blob(g, C.blood, [[-9, -3], [0, -7], [9, -3], [12, 3], [-10, 3]]); g.restore(); return; }
    oval(g, "#0d0806", 0, 1, 23, 12); oval(g, dark, 0, 0, 21, 10.4); if (t > 1) oval(g, mid, 1, -0.6, 19.6, 9.2); oval(g, t > 2 ? "#3a0806" : "#1b130d", 0, 0, 16.5, 7.2);
    if (t > 2) { blob(g, "#7a1c14", [[-9, 3], [-7, -3], [4, -4], [12, 0], [6, 5]]); blob(g, "#c2543f", [[-4, 3], [-2, -2], [6, -2.4], [10, 0.6], [4, 3.4]]); line(g, "#54130d", 1, [-3, 1], [8, 0.4]); } else { oval(g, C.raw, 0, 0, 6 + t, 2.8 + t * 0.4); oval(g, C.rawDark, 1, 0.5, 3.4, 1.5); if (t) hand(g, C.skinMid, 1, 0, -1.4, 10, 4, 1, 1.7); }
    for (let i = 0; i < n; i++) { const q = (i / n) * TAU, x = Math.cos(q) * 19, y = Math.sin(q) * 9, l = [9, 12, 12, 15][t] * (i % 2 && t ? 0.65 : 1); poly(g, C.tooth, [[x - 2.2, y + 1.2], [x + 2.2, y + 1.2], [x * 0.88, y - l]]); if (t === 1 || t > 2) line(g, C.blood, 0.9, [x * 0.88, y - l], [x * 0.92, y - l * 0.5]); }
    if (t < 3) chain(g, 20, 3, 36, 9, 5); if (t > 2) for (const [x, y] of [[-14, 8], [0, 11], [14, 8]]) { oval(g, "#fff0bd", x, y, 2.6, 2); oval(g, C.hole, x, y, 1.1, 1.6); } g.restore();
  },
  thread(g, t) {
    const red = ["#96200f", "#b02a14", "#7a1010", "#e0502a"][t], metal = [STEEL, STEEL, BONE, GOLD][t], dark = [C.ironDark, C.ironDark, BONE_DARK, GOLD_DARK][t], w = [3.4, 4.4, 5.6, 6.6][t];
    curve(g, "#2a0705", 3.4 + t, [-29, -2], [-44, -18], [-20, -34], [8, -24], [-2, -8], [-26, 8], [-38, 28], [-8, 38], [18, 26]); curve(g, red, 1.8 + t * 0.7, [-29, -2], [-44, -18], [-20, -34], [8, -24], [-2, -8], [-26, 8], [-38, 28], [-8, 38], [18, 26]);
    g.save(); g.rotate(0.12); poly(g, dark, [[-34, -w], [-22, -w * 1.2], [14, -w * 0.7], [46, 0], [14, w * 0.7], [-22, w * 1.2], [-34, w]]); poly(g, metal, [[-32, -w * 0.5], [14, -w * 0.3], [42, 0], [-32, w * 0.2]]); oval(g, C.hole, -25, 0, 5, w * 0.45);
    if (t) for (const x of [16, 25]) for (const d of [-1, 1]) poly(g, dark, [[x, d], [x - 8, d * (6 + t)], [x + 4, d]]); g.restore();
    if (t > 1) { blob(g, C.rawDark, [[-4, 26], [4, 14], [13, 18], [22, 14], [28, 26], [13, 42]]); blob(g, C.raw, [[2, 25], [7, 18], [13, 22], [20, 18], [24, 26], [14, 36]]); for (let i = 0; i < 4; i++) line(g, "#e6d8b4", 1.4, [3 + i * 6, 23], [6 + i * 6, 31]); }
    if (t > 2) { oval(g, "#fff0bd", 11, 25, 5, 3.6); oval(g, C.hole, 11, 25, 1.8, 2.8); for (let i = 0; i < 5; i++) line(g, GOLD, 1.3, [13, 16], [13 + (i - 2) * 6, 5 + Math.abs(i - 2) * 2]); }
  },
  // The beam leaves it to the right.
  lens(g, t) {
    const rim = [C.iron, C.brass, C.skinMid, GOLD][t], dark = [C.ironDark, C.brassDark, C.skinDark, GOLD_DARK][t], r = [16, 19, 21, 23][t];
    if (t > 2) { spikes(g, GOLD_DARK, 16, r, 45, 3.4); spikes(g, GOLD, 16, r, 42, 2); spikes(g, "#fff0bd", 8, r, 34, 1.4, 0.2); }
    limb(g, t > 1 ? C.skinDark : C.woodDark, [[-r * 0.7, r * 0.7], [-r - 16, r + 16]], 9, 7); limb(g, t > 1 ? C.skin : C.woodLight, [[-r * 0.7 + 1, r * 0.7 - 1], [-r - 15, r + 14]], 3.4, 2.6);
    oval(g, dark, 0, 0, r + 5); oval(g, rim, 1, -1, r + 3); oval(g, "#1a100a", 0, 0, r); oval(g, "#c97a28", 0, 0, r - 1.5); oval(g, "#ffc766", 3, -3, r * 0.7); oval(g, "#fff3cc", 6, -6, r * 0.36);
    if (t) { oval(g, "#f0e2b4", 0, 1, r * 0.62, r * 0.42); oval(g, t > 1 ? "#96200f" : "#5a3a18", 1, 1, r * 0.34); oval(g, C.hole, 1, 1, r * 0.17); oval(g, "#fff", 4, -2, 2); } if (t === 2) { for (let i = 0; i < 11; i++) { const q = -2.9 + i * 0.265; line(g, "#1a1010", 1.8, [Math.cos(q) * r, Math.sin(q) * r], [Math.cos(q) * (r + 11), Math.sin(q) * (r + 11)]); } for (const x of [-9, 0, 9]) line(g, C.raw, 1, [x, r - 5], [x * 0.6, 7]); }
  },
  birds(g, t, f = 0) {
    const s = [1.15, 1.35, 1.6, 1.9][t], k = f ? 0.5 : 1, lit = ["#f4e8c4", "#efdfb4", "#e6cfa4", "#2a2020"][t], dim = ["#d3bf8d", "#c9b07c", "#a86a50", "#120d0e"][t], edge = t > 2 ? "#ffb24a" : "#3a2413"; g.save(); g.scale(s, s);
    for (const d of [-1, 1]) {
      poly(g, edge, [[6, 0], [-7, d * 16 * k], [-5, d * 5], [-11, d]]); poly(g, d < 0 ? lit : dim, [[4.6, 0], [-6, d * 13.6 * k], [-4, d * 4], [-8, 0]]); if (t > 1) { poly(g, edge, [[-2, d * 5 * k], [-15, d * 13 * k], [-8, d * 4]]); poly(g, d < 0 ? lit : dim, [[-3, d * 5 * k], [-12.5, d * 11 * k], [-7, d * 4]]); }
      const ink = t > 2 ? "#ffb24a" : "#5a3a24"; for (let i = 0; i < (t ? 4 : 2); i++) line(g, ink, 0.7, [2 - i * 2, d * (2.4 + i * 1.6) * k], [-2 - i, d * (6 + i * 1.7) * k]);
    }
    poly(g, edge, [[17, 0], [5, -4], [-16, 0], [5, 4]]); poly(g, t > 2 ? "#3a2a26" : "#fff6da", [[14, 0], [5, -2.4], [-12, 0], [5, 2.4]]); if (t) { poly(g, C.blood, [[17, 0], [9, -2.8], [10, 2.8]]); for (const d of [-1, 1]) oval(g, t > 2 ? "#fff0bd" : C.hole, 6, d * 1.6, 1.1); } if (t > 1) teeth(g, 9, -2.6, 9, 2.8, 4, -4, 0.7);
    g.restore();
  },
  // Points the way it was thrown.
  hooks(g, t) {
    const metal = [C.iron, STEEL, "#8a7f78", GOLD][t], dark = [C.ironDark, C.ironDark, "#17100f", GOLD_DARK][t], w = [6, 7, 8.4, 9.4][t], barb = (d, k = 1) => { curve(g, dark, w, [-6, 0], [22 * k, 0], [40 * k, d * 6], [38 * k, d * 24], [18 * k, d * 27], [9 * k, d * 17]); curve(g, metal, w * 0.42, [-6, -1], [22 * k, -1], [38 * k, d * 6], [36.6 * k, d * 23], [18 * k, d * 25.6]); poly(g, dark, [[14 * k, d * 25], [4 * k, d * 7], [8 * k, d * 24]]); poly(g, metal, [[12 * k, d * 23], [5 * k, d * 10], [9 * k, d * 22]]); };
    chain(g, -44, 0, -10, 0, 9, t > 2 ? GOLD : C.iron); oval(g, dark, -9, 0, 6); oval(g, metal, -9, -0.6, 3.6); oval(g, C.hole, -9, 0, 1.8);
    barb(1, t ? 1 : 0.85); if (t) barb(-1, 0.95); if (t > 1) for (const d of [-1, 1]) for (const [x, y] of [[26, 3], [37, 14]]) poly(g, dark, [[x - 3, d * y], [x + 9, d * (y - 5)], [x + 3, d * (y + 4)]]);
    if (t) blob(g, C.blood, [[15, 22], [22, 26], [32, 24], [36, 16], [30, 22], [22, 23]]); if (t > 1) { blob(g, C.raw, [[2, 12], [12, 8], [16, 17], [10, 27], [2, 22]]); drip(g, 7, 24, 9, 3, C.raw); } if (t > 2) { skull(g, 12, 5, 1.35, 1.57); for (const d of [-1, 1]) oval(g, "#ffb24a", 13, d * 3.4, 1.4); }
  },
  // Up out of the ground, which is at y = 26.
  hands(g, t) {
    const dark = NIGHT, mid = [DUSK, "#3a2f50", "#463862", "#5a4a80"][t], pale = [PLUM, PLUM, "#8a78b4", "#c0b0ea"][t];
    oval(g, "#050308", 0, 27, 24 + t * 6, 7 + t * 1.4); const arm = (x, h, a, len, w) => { limb(g, dark, [[x, 28], [x + a * 9, 28 - h * 0.5], [x + a * 3, 28 - h]], w * 1.35, w); limb(g, mid, [[x + 1, 28], [x + a * 9 + 1, 28 - h * 0.5], [x + a * 3 + 1, 28 - h]], w * 0.7, w * 0.5); oval(g, dark, x + a * 3, 26 - h, w * 0.95, w * 0.9); hand(g, dark, x + a * 3, 27 - h, -1.57 + a * 0.3, len + 2, 5, 1.7, w * 0.42, 0.25 * a); hand(g, pale, x + a * 3 + 0.8, 27 - h, -1.57 + a * 0.3, len, 5, 1.7, w * 0.2, 0.25 * a); };
    if (t === 0) return arm(0, 28, 0.6, 18, 8); if (t === 1) { arm(-13, 24, -0.8, 17, 7.5); return arm(11, 32, 0.8, 19, 8); }
    for (const [x, h, a] of t === 2 ? [[-19, 20, -1], [19, 22, 1]] : [[-29, 18, -1], [29, 18, 1], [-16, 30, -0.7], [17, 31, 0.7]]) arm(x, h, a, 16, 7);
    arm(0, t > 2 ? 38 : 36, 0.3, t > 2 ? 27 : 24, 11); const y = t > 2 ? -11 : -9; oval(g, "#e9e2ff", 2, y, 6.4, 4.8); oval(g, t > 2 ? "#a040ff" : "#96200f", 2.6, y, 3); oval(g, "#000", 2.6, y, 1.3, 2.6); if (t > 2) for (const [x, v] of [[-14, 5], [17, 4], [-28, 14], [29, 14]]) { oval(g, "#e9e2ff", x, v, 3, 2.2); oval(g, "#000", x, v, 1.1, 1.8); }
  },
  // Face on, so it can be turned.
  wheel(g, t) {
    const R = [30, 32, 33, 33][t], rim = [C.wood, C.iron, C.iron, "#d8611e"][t]; if (t > 2) for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU; g.save(); g.rotate(q); flame(g, 0, -R + 3, 15 + (i % 3) * 3, 6); g.restore(); }
    if (t > 1) { spikes(g, C.ironDark, 14, R, R + 13, 3.6); spikes(g, STEEL, 14, R, R + 10, 1.6); }
    g.strokeStyle = C.woodDark; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, R - 3, 0, TAU); g.stroke(); g.strokeStyle = t ? C.wood : C.woodLight; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R - 5, 0, TAU); g.stroke(); if (t) { g.strokeStyle = rim; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, R + 0.6, 0, TAU); g.stroke(); }
    for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, c = Math.cos(q), s = Math.sin(q); line(g, C.woodDark, 6, [c * 6, s * 6], [c * (R - 6), s * (R - 6)]); line(g, C.woodLight, 1.8, [c * 7 - s, s * 7 + c], [c * (R - 7) - s, s * (R - 7) + c]); }
    if (t) { flesh(g, [[-4, 3], [-15, -9], [-20, 8]], 5.6, 3.8); hand(g, C.skin, -20, 8, 1.7, 10, 4, 1, 1.7); flesh(g, [[4, 3], [17, 5], [15, -15]], 5.6, 3.8); hand(g, C.skin, 15, -15, -1.4, 10, 4, 1, 1.7); for (const [x, y] of [[-17, -2], [16, -5]]) line(g, C.linenDark, 3, [x - 5, y], [x + 5, y + 2]); }
    if (t > 1) { flesh(g, [[-3, 6], [-9, 17], [2, 25]], 6, 4); flesh(g, [[3, 6], [12, 16], [7, 26]], 6, 4); } oval(g, C.ironDark, 0, 0, 9.5); oval(g, C.iron, 1, -1, 7); if (t) skull(g, 0, 5, t > 1 ? 1.9 : 1.5); else oval(g, C.hole, 0, 0, 3); if (t > 2) for (const x of [-4, 5]) oval(g, "#ffcf6a", x, -2, 2);
  },
  rod(g, t) {
    const metal = [C.iron, STEEL, BONE, GOLD][t], dark = [C.ironDark, C.ironDark, BONE_DARK, GOLD_DARK][t];
    const fork = (x, y, d, s) => { line(g, "#5a78c8", 5 * s, [x, y], [x + d * 9 * s, y + 9 * s], [x + d * 4 * s, y + 13 * s], [x + d * 15 * s, y + 28 * s]); line(g, COLD, 2 * s, [x, y], [x + d * 9 * s, y + 9 * s], [x + d * 4 * s, y + 13 * s], [x + d * 15 * s, y + 28 * s]); };
    if (t) for (const d of t > 1 ? [-1, 1] : [1]) fork(d * 6, -42, d, t > 1 ? 1.15 : 0.9); if (t > 2) { fork(-14, -20, -1, 1); fork(14, -20, 1, 1); }
    line(g, dark, 6, [0, 44], [0, -34]); line(g, metal, 2.2, [1, 43], [1, -34]); poly(g, metal, [[-3.4, -33], [0, -48], [3.4, -33]]); line(g, dark, 5, [-19, 14], [19, 14]); line(g, metal, 1.8, [-18, 13], [18, 13]); for (const [x, l] of [[-19, "W"], [19, "E"]]) { oval(g, dark, x, 14, 4.4); oval(g, metal, x + 0.5, 13.5, 2.4); }
    // The bird on top was a bird once.
    blob(g, dark, [[-23, -21], [-13, -13], [-4, -12], [8, -13], [13, -23], [18, -30], [24, -25], [20, -18], [17, -4], [6, 4], [-8, 3], [-19, -6], [-28, -8]]); blob(g, metal, [[-19, -17], [-9, -10], [6, -10], [14, -19], [18, -25], [19, -19], [13, -6], [4, 0], [-8, -1]]);
    poly(g, t > 1 ? C.raw : C.rawDark, [[13, -29], [15, -37], [18, -31], [21, -36], [22, -28]]); poly(g, t > 2 ? "#fff0bd" : C.brass, [[23, -26], [31, -23], [23, -21]]); oval(g, C.hole, 19, -25, 2); if (t) oval(g, "#bcd0ff", 19.4, -25, 1); if (t > 1) for (let i = 0; i < 4; i++) curve(g, C.hole, 1.8, [-8 + i * 5, -10], [-6 + i * 5, -5], [-9 + i * 5, -1]); if (t > 2) { oval(g, "rgba(188,208,255,.35)", 0, -14, 34, 26); g.strokeStyle = COLD; g.lineWidth = 1.6; g.beginPath(); g.arc(4, -16, 27, 0, TAU); g.stroke(); }
  },
};

/** What comes off some of them. */
export const bits = {
  clod(g) { blob(g, "#24160e", [[-12, 2], [-8, -8], [3, -9], [12, -3], [10, 7], [-3, 9]]); blob(g, "#5a3d26", [[-5, 0], [-2, -6], [6, -5], [8, 1], [1, 4]]); line(g, BONE, 3, [-9, 6], [4, -3]); oval(g, BONE, 5, -4, 2.4); for (const [x, y] of [[-17, -4], [-19, 5], [-24, 1]]) oval(g, "#3d2818", x, y, 2.6); },
  fire(g, t, f) { for (const [x, h, l] of [[-9, 15, -4], [0, 24, 3], [9, 17, 5]]) flame(g, x, 12, h + (f ? 5 : 0) * (x ? -1 : 1), f ? -l : l); },
  shard(g) { poly(g, C.ironDark, [[-12, -4], [4, -5], [16, 0], [2, 5], [-9, 3]]); poly(g, STEEL, [[-8, -2], [4, -3], [12, 0], [-4, 0.6]]); },
};
