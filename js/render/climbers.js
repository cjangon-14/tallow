/** Everything that is only inside the chimney: who lives in it, what they have left there, the bricks and the wax. */
import { TAU, C, canvas, blob, poly, oval, line, curve, limb, flesh, hand, pressedFace, teeth, flame, gaunt } from "./draw.js";
import { skull, bone, props as yard, flats as yardFlats } from "./scenery.js";
import { createRng } from "../engine/rng.js";

const mix = (a, b, k) => a + (b - a) * k;
const SOOT = "#120e0d", SOOT_MID = "#2e2624", SOOT_LIGHT = "#54483f", BRICK = "#5a362b", BRICK_DARK = "#24140f";

/** Sent up with a brush. After a while there was no telling where one stopped and the other began. */
export function sweep(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), low = w * (1 - a) * 8, up = a * 10;
  // Folded up like something that lives in a corner.
  for (const d of [-1, 1]) { const x = d * 19 + s * d * 5; flesh(g, [[d * 5 - 2, -17 + low * 0.5 - up], [d * 20, -31 + low + c * d * 3 - up], [x, -Math.max(0, c * d) * 5]], 4.6, 3, SOOT, d > 0 ? SOOT_LIGHT : SOOT_MID); hand(g, d > 0 ? SOOT_LIGHT : SOOT_MID, x, -Math.max(0, c * d) * 5, d > 0 ? 0.2 : 2.9, 8, 4, 0.9, 1.5, 0); }
  g.save(); g.translate(0, -15 + low * 0.6 - up); g.rotate(0.5 - w * 0.2 + s * 0.05);
  blob(g, SOOT, [[-11, 6], [-14, -8], [-7, -21], [5, -23], [11, -12], [9, 4], [0, 9]]); blob(g, SOOT_MID, [[-3, 4], [-6, -9], [-1, -20], [7, -17], [9, -7], [5, 4]]);
  for (let i = 0; i < 5; i++) { oval(g, SOOT_LIGHT, -9 + i * 1.8, -1 - i * 4.4, 2.2, 1.6, -0.6); curve(g, "#6d5d50", 1.2, [-7 + i * 2, -3 - i * 4], [1 + i, -1 - i * 4], [7, -5 - i * 3.2]); }
  g.restore();
  for (const d of [-1, 1]) { const x = 15 + d * 9 + s * -d * 7, y = -Math.max(0, -c * d) * 5 - w * (1 - a) * 3; flesh(g, [[5 + d * 3, -33 + low - up], [18 + d * 5, -27 + low * 0.4 - up], [x, y]], 4, 2.7, SOOT, d > 0 ? SOOT_LIGHT : SOOT_MID); hand(g, d > 0 ? "#6d5d50" : SOOT_MID, x, y, 0.35, 11, 5, 1, 1.5, -0.1); }
  // The brush, and a face in the middle of it.
  g.save(); g.translate(10, -42 + low * 1.1 - up * 1.3); g.rotate(s * 0.07 - w * 0.35);
  for (let i = 0; i < 40; i++) { const q = (i / 40) * TAU, r = 16 + ((i * 7) % 5) * 1.5, k = Math.sin(q * 3 + p) * 1.4; curve(g, i % 3 ? (i % 2 ? "#0b0807" : "#34261c") : "#6b5138", i % 3 ? 1.9 : 1.1, [Math.cos(q) * 6, Math.sin(q) * 6], [Math.cos(q + 0.1) * r * 0.7, Math.sin(q + 0.1) * r * 0.7], [Math.cos(q + 0.05) * r + k, Math.sin(q + 0.05) * r]); }
  blob(g, C.skinDark, [[-8, 1], [-7, -8], [0, -10], [8, -7], [9, 2], [5, 9], [-3, 9]]); blob(g, C.skinMid, [[-3, 1], [-3, -6], [2, -8], [7, -5], [7, 2], [3, 7]]);
  for (const x of [-2, 5.5]) { oval(g, C.hole, x, -2.4, 2.8, 3.1); oval(g, "#f0e2b4", x + 0.4, -2.4, 1.15); }
  oval(g, C.hole, 2, 4.4, 4, 1.8 + w * 2 + a * 2.6); teeth(g, -1.6, 3, 5.6, 3, 5, 2.6, 0.7); for (const x of [-4, 3, 7]) line(g, SOOT, 1.3, [x, -7], [x + 0.6, 4]);
  g.restore();
}

/** Plaited, dipped once, and lit at the top. */
export function wick(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), back = w * (1 - a), lean = -back * 13 + a * 26 + s * 3, topX = 3 + lean, topY = -84 + a * 18;
  oval(g, C.waxDark, 0, 0, 13, 4); oval(g, C.waxMid, 1, -0.6, 9, 2.4);
  for (const d of [-1, 1]) flesh(g, [[d * 2, -30], [d * 6 + s * d * 5, -15], [d * 4 + s * d * 10, -Math.max(0, c * d) * 5]], 4, 2.6, "#1b1310", d > 0 ? "#7c6a50" : "#4a3c2f");
  // Three strands, going round one another all the way up.
  const at = (k, o) => [mix(0, topX, k * k) + Math.sin(k * 15 + o) * (6.2 - k * 2.2), mix(-26, topY, k)];
  for (const [o, dark, light] of [[0, "#1b1310", "#5b4a38"], [2.1, "#221814", "#94806a"], [4.2, "#150f0c", "#bfa77a"]]) { const pts = Array.from({ length: 22 }, (_, i) => at(i / 21, o)); line(g, dark, 6.6, ...pts); line(g, light, 2.7, ...pts); }
  for (const [k, x] of [[0.28, -1], [0.52, 1.5]]) { const [, y] = at(k, 0), mx = mix(0, topX, k * k) + x; oval(g, "#1b1310", mx, y, 6, 6.6); pressedFace(g, mx, y, 0.92, x * 0.12, 1); }
  // It still has its arms, more or less.
  for (const d of [-1, 1]) { const e = [topX * 0.5 + d * mix(17, 13, back) + a * 17, -50 + s * d * 4 - back * 24 + a * 9]; flesh(g, [[topX * 0.45 + d * 5, -62], [topX * 0.45 + d * 15, -57 - back * 9], e], 3.4, 2.2, "#1b1310", d > 0 ? "#94806a" : "#5b4a38"); hand(g, d > 0 ? "#94806a" : "#5b4a38", ...e, 1.2 - back * 2.2 - a * 0.8, 11, 4, 0.9, 1.4); }
  for (const [x, l] of [[-5, 22], [4, 30], [7, 15]]) { limb(g, C.wax, [[topX + x * 0.6, topY + 5], [topX * 0.8 + x, topY + 5 + l]], 3.6, 2.2); oval(g, C.wax, topX * 0.8 + x, topY + 6 + l, 1.9, 2.8); }
  blob(g, C.waxMid, [[topX - 8, topY + 8], [topX - 8, topY - 2], [topX, topY - 5], [topX + 8, topY - 2], [topX + 8, topY + 8], [topX, topY + 11]]); for (const x of [-3, 3]) oval(g, C.hole, topX + x, topY + 3, 1.7, 2.3); oval(g, C.hole, topX + 0.4, topY + 8, 1.7, 1.3 + w * 1.6);
  flame(g, topX, topY - 3, 25 + s * 2 + w * 13 + a * 8, s * 4 - a * 10); flame(g, topX - 7, topY, 10 + c * 2, -3); flame(g, topX + 7, topY, 11 - c * 2, 3);
}

/** Forty coats. Hung up by the hair between each one. */
/* Old wax, dirtier than a candle. */
const WD = "#6b5630", WM = "#a98f5b", WL = "#d3c08a";
const drip = (g, x, y, l, w, col = WL) => { limb(g, col, [[x, y], [x + 0.4, y + l]], w, w * 0.6); oval(g, col, x + 0.4, y + l, w * 0.62, w * 0.9); };
const rings = (g) => { for (let i = 0; i < 3; i++) { const y = -8 - i * 9, x = 23.4 - i * 1.2; curve(g, "rgba(62,42,16,.7)", 1.7, [-x, y - 2], [0, y + 5], [x, y - 2]); curve(g, "rgba(255,240,200,.4)", 0.9, [-x * 0.5, y + 3], [4, y + 6.2], [x, y - 0.4]); } };
// The hair it was held by.
const hanging = (g, s, x, y, n = 8, h = 22) => { for (let i = 0; i < n; i++) curve(g, C.hair, 1.6, [x - 6 + i * 12 / n, y + 3], [x - 2 + i * 0.6 + s, y - h * 0.5], [x + 1 + i * 0.4 + s * 3, y - h - (i % 3) * 3]); line(g, C.linenDark, 2.8, [x - 2.4 + s, y - h * 0.5], [x + 4 + s, y - h * 0.5 - 1]); };
/** Whoever it is never got out. The wax goes in when it breathes. */
export function dipped(g, { p, w, a }) {
  const s = Math.sin(p), c = Math.cos(p), up = w * (1 - a);
  g.save(); g.translate(0, -2); g.rotate(s * 0.05 - up * 0.2 + a * 0.6); g.scale(1, 1 + up * 0.05 - a * 0.05);
  const suck = (1 + s) * 0.5, j = up * 4 + a * 6;
  oval(g, WD, 0, 1, 27, 5.6); blob(g, WD, [[-24, 3], [-23, -18], [-20, -40], [-17, -62], [-9, -78], [3, -83], [14, -77], [18, -60], [19, -40], [24, -17], [25, 3], [0, 8]]); blob(g, WM, [[-14, 3], [-13, -20], [-11, -44], [-8, -66], [1, -80], [11, -73], [14, -56], [15, -40], [20, -17], [20, 3], [4, 6]]);
  // Where one coat stopped and the next went over it.
  rings(g);
  // Hands, from the inside, pushing.
  for (const [x, y, r] of [[-12, -26, -1.9], [9, -20, -1.2]]) { oval(g, "rgba(56,30,14,.4)", x, y - 5, 8, 9); g.globalAlpha = 0.85; hand(g, WL, x, y, r, 13, 5, 0.9, 2.2, 0.1); g.globalAlpha = 1; }
  // The face, as wide as the candle, with the wax drawn tight over it.
  blob(g, WL, [[-12, -48], [-13, -62], [-6, -75], [4, -78], [12, -72], [15, -60], [13, -46], [8, -34 + j], [1, -31 + j], [-7, -36 + j]]);
  // No eyes, only where the wax has been sucked into the sockets.
  gaunt(g, [[-4.6, -59, 3.4], [8, -59, 3.2]], { cheeks: [[-9, -45, 4], [12, -45, 3, -0.3]] }); for (const [x, d] of [[-4.6, -1], [8, 1]]) { blob(g, "#5b4322", [[x + d * 5.4, -55], [x + d * 4, -62], [x - d * 1.6, -66], [x - d * 4, -61], [x - d * 2.4, -54], [x + d * 2, -51]]); blob(g, "#1d0e06", [[x + d * 4, -55], [x + d * 2.6, -60], [x - d * 1.2, -63], [x - d * 2.6, -60], [x - d * 1.4, -55], [x + d * 1.6, -53]]); oval(g, "#e8b060", x + 0.3, -57.6, 0.7); for (const k of [-1, 0, 1]) curve(g, "rgba(62,36,14,.55)", 0.8, [x + k * 2 - d, -65], [x + k * 3, -69], [x + k * 3.4 + 1, -74]); }
  blob(g, "rgba(70,40,18,.7)", [[0.6, -54], [2.4, -58], [4, -54], [3.4, -51], [1, -51]]);
  const my = -43 + j * 0.4, mh = 9.4 + j; oval(g, "#1a0b05", 2, my + 1, 6.4, mh); oval(g, "rgba(150,118,66,.55)", 2, my + 1, 5.2 - suck, mh - 1.8); oval(g, "#120704", 2.2, my + 2, 3 + suck, (mh - 3) * (0.6 + suck * 0.3)); for (const x of [-2, 0.6, 3.4, 6]) curve(g, WL, 1.1, [x, my - mh + 2], [x * 0.7 + 0.8, my + 1], [x, my + mh - 1]);
  for (const [x0, y0, x1, y1] of [[-12, -66, -7, -62], [15, -66, 11, -62], [-11, -38, -5, -41], [13, -37, 8.4, -40], [-9, -44, -5, -43], [13, -44, 9, -43], [2, -30 + j, 2, -34 + j]]) line(g, "rgba(62,36,14,.6)", 0.9, [x0, y0], [x1, y1]); for (const x of [-3, 1, 5]) line(g, "rgba(255,244,214,.45)", 0.7, [x, my - mh + 1], [x * 0.7 + 1, my - 2]);
  // One arm has come through.
  const e = [mix(27, 41, a) - up * 4, mix(-22, -12, a) - up * 42 + c * 2]; blob(g, "#2a160c", [[12, -30], [14, -37], [20, -35], [21, -26], [15, -23]]); flesh(g, [[16, -31], [27, -33 - up * 16], e], 5.2, 3, "#54463a", "#a08d74"); hand(g, "#a08d74", ...e, 1 - up * 2.2, 16, 5, 0.8, 1.8, 0.45); for (const [x, y, l] of [[14, -27, 9], [18, -26, 6], [-19, -34, 14], [-15, -10, 8], [17, -14, 10]]) drip(g, x, y, l, 2.6);
  hanging(g, s, 3, -80, 8, 22);
  g.restore();
}

/** Everyone who climbed up before. o.o opens its eyes, o.m puts its arms out. */
export function morning(g, { p, w, a, o = 0, m = 0 }) {
  const s = Math.sin(p), c = Math.cos(p), back = w * (1 - a), out = Math.max(back * 0.6, a, m, o * 0.8), hx = 4 + s * 2, hy = -196 + c * 2 - out * 6;
  oval(g, C.waxDark, 0, 1, 96, 15); oval(g, C.waxMid, 5, -1, 82, 10);
  // Its rays are arms. All of them were somebody's right hand.
  const ray = (i, n, near) => { const q = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * TAU * 0.86 + Math.sin(p + i * 1.7) * 0.05, r0 = 40, r1 = (near ? 84 : 98) + out * 20 + ((i * 5) % 4) * 6, bend = q + (i % 2 ? 0.2 : -0.2) * (1 - out * 0.7), x = hx, y = hy; const e = [x + Math.cos(q) * r1, y + Math.sin(q) * r1]; flesh(g, [[x + Math.cos(q) * r0, y + Math.sin(q) * r0], [x + Math.cos(bend) * (r0 + r1) * 0.5, y + Math.sin(bend) * (r0 + r1) * 0.5], e], near ? 9 : 7.5, 4, C.waxDark, near ? C.wax : C.waxMid); hand(g, near ? C.wax : C.waxMid, ...e, q, 17 + out * 5, 5, 0.9 + out * 0.5, 2.3, 0.3 - out * 0.3); if (out > 0.3 && near) flame(g, e[0] + Math.cos(q) * 19, e[1] + Math.sin(q) * 19 + 4, 9 + out * 6, s * 2); };
  for (let i = 0; i < 13; i++) ray(i, 13, false);
  // The stack of them, holding each other up.
  blob(g, C.waxDark, [[-78, 4], [-70, -30], [-50, -74], [-40, -120], [-34, -166], [0, -182], [38, -166], [46, -120], [56, -72], [76, -28], [84, 4], [0, 14]]);
  blob(g, C.waxMid, [[-48, 2], [-44, -34], [-28, -80], [-20, -126], [-14, -164], [10, -174], [34, -158], [40, -116], [48, -70], [64, -28], [70, 2], [10, 9]]);
  blob(g, C.wax, [[26, -4], [24, -44], [22, -92], [24, -140], [30, -150], [35, -112], [42, -68], [54, -28], [56, -4]]);
  for (const [x, y, z, r] of [[-42, -26, 2, -0.3], [-10, -22, 2.3, 0.1], [28, -26, 2.2, 0.2], [58, -20, 1.6, 0.4], [-34, -62, 1.8, 0.2], [2, -64, 2.2, -0.1], [36, -66, 1.8, 0.2], [-22, -100, 1.8, -0.2], [14, -104, 2, 0.1], [-14, -136, 1.6, 0.2], [20, -138, 1.7, -0.15]]) { const t = Math.sin(p + x) * 1.6; oval(g, "rgba(70,44,18,.5)", x, y + t, 7.4 * z, 9 * z); pressedFace(g, x, y + t, z, r, 0.4 + out * 0.9); if (o > 0.3) for (const d of [-1.9, 1.9]) oval(g, "#ffe9a8", x + d * z, y + t - 1.6 * z, 0.8 * z); }
  for (const [x0, y0, x1, y1, q] of [[-56, -34, -84, -14, 2.8], [-40, -84, -68, -62, 2.7], [56, -40, 84, -22, 0.5], [44, -90, 70, -70, 0.5], [-20, -48, 10, -44, 0.2], [30, -84, 4, -80, 3.2]]) { const t = Math.sin(p * 1.3 + y0) * 4; flesh(g, [[x0, y0], [(x0 + x1) / 2, y0 - 8 + t], [x1, y1 + t]], 7.5, 4.4, C.waxDark, C.skin); hand(g, C.skin, x1, y1 + t, q, 14, 5, 1, 2); }
  for (let i = 0; i < 13; i++) { const x = -60 + i * 10.4, y = -30 - Math.abs(Math.sin(i * 1.9)) * 70, l = 18 + ((i * 7) % 16); limb(g, i % 2 ? C.wax : C.waxMid, [[x, y], [x + s, y + l]], 4, 5.4); oval(g, i % 2 ? C.wax : C.waxMid, x + s, y + l + 1, 3, 4.2); }
  for (let i = 0; i < 12; i++) ray(i, 12, true);
  // The face. It is a kind one.
  g.save(); g.translate(hx, hy); g.rotate(s * 0.03);
  for (let i = 0; i < 26; i++) { const q = (i / 26) * TAU, r = 58 + (i % 2) * 9 + out * 8; flame(g, Math.cos(q) * r, Math.sin(q) * r + 6, 11 + (i % 3) * 3 + out * 7 + Math.sin(p * 2 + i) * 2, Math.cos(q) * 8); }
  oval(g, "#5d3d18", 0, 0, 60, 60); oval(g, C.waxDark, 0, 0, 56, 56); oval(g, "#cba765", 2, -1, 51, 51); oval(g, C.wax, 5, -4, 43, 43); g.globalAlpha = 0.6; oval(g, "#fff0bd", 12, -13, 24, 22); g.globalAlpha = 1;
  for (const d of [-1, 1]) {
    const x = 3 + d * 19; oval(g, "rgba(96,60,24,.65)", x, -8, 13, 10);
    if (o > 0.15) { oval(g, "#3a1608", x, -7, 11, 3 + o * 8); oval(g, "#ffb545", x, -7, 9, 2 + o * 6.4); oval(g, "#fffbe6", x, -7, 5.6, 1 + o * 5); } else { curve(g, "#3a2412", 3, [x - 10, -8], [x, -1], [x + 10, -8]); for (let i = -2; i <= 2; i++) line(g, "#3a2412", 1.4, [x + i * 4, -4 + (2 - Math.abs(i))], [x + i * 5, 1 + (2 - Math.abs(i))]); }
    curve(g, "#7d5a28", 2.6, [x - 12, -22 - o * 5], [x, -27 - o * 6], [x + 11, -21 - o * 5]); limb(g, C.wax, [[x, 4], [x + d, 24]], 4.4, 3.2); oval(g, C.wax, x + d, 26, 3, 4);
  }
  curve(g, "#7d5a28", 3, [3, -8], [8, 8], [0, 11]);
  if (out > 0.3) { oval(g, "#2a0f06", 3, 28, 13, 5 + out * 9); oval(g, "#c9641c", 3, 31, 8, 2 + out * 5); teeth(g, -8, 23, 14, 23, 7, 5, 1.2); } else curve(g, "#4a2a12", 3, [-13, 24], [3, 33], [20, 23]);
  for (const [x, y, q] of [[-44, 26, -0.6], [-46, -22, 0.5], [40, 34, 2.4]]) hand(g, C.waxDark, x, y, q, 13, 5, 0.9, 1.8);
  g.restore();
}

/* What stands about -------------------------------------------------------- */
const heap = (g, w) => { oval(g, "#0b0706", 0, 2, w, w * 0.2); };
export const props = {
  effigy0: yard.effigy0, effigy1: yard.effigy1, effigy2: yard.effigy2,
  // It goes up. The hands are helping.
  ladder(g) { heap(g, 26); for (const x of [-15, 15]) { limb(g, C.woodDark, [[x, 3], [x * 0.8, -112]], 7, 5.5); line(g, C.wood, 2.2, [x + 1.4, 1], [x * 0.8 + 1.4, -111]); } for (let i = 0; i < 8; i++) { const y = -9 - i * 13.4, x = 15 - i * 0.4; if (i === 4) { line(g, C.woodDark, 4.4, [-x, y], [-3, y + 7]); continue; } line(g, C.woodDark, 5, [-x, y], [x, y + 1]); line(g, C.woodLight, 1.4, [-x, y - 1], [x, y]); }
    for (const [x, y, q] of [[-7, -36, 1.4], [8, -89, 1.6], [6, -22, 1.5]]) hand(g, C.skinMid, x, y - 3, q, 10, 5, 0.7, 1.7, 0.3); for (const x of [-15, 14]) for (let i = 0; i < 3; i++) curve(g, C.linenDark, 2.2, [x - 5, -58 + i * 4], [x, -55 + i * 4], [x + 5, -59 + i * 4]); },
  // The flue was measured for him in the spring.
  stuck(g) { heap(g, 44); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const u = -42 + x * 17 + (y % 2) * 8, v = -10 - y * 10.6; if ((y > 1 && y < 6 && x > 0 && x < 4) || (y === 7 && x % 2)) continue; g.fillStyle = BRICK_DARK; g.fillRect(u - 1, v - 1, 17, 11); g.fillStyle = (x * 3 + y) % 4 ? BRICK : "#6e4636"; g.fillRect(u + 0.6, v + 0.6, 14, 7.6); }
    blob(g, C.hole, [[-26, -22], [-28, -52], [-14, -68], [16, -68], [28, -52], [26, -22], [0, -15]]); blob(g, SOOT_MID, [[-15, -20], [-16, -42], [0, -52], [16, -42], [15, -20]]); g.save(); g.translate(1, -50); g.rotate(0.35); oval(g, C.skinDark, 0, 0, 9.5, 11.5); oval(g, C.skinMid, 1.6, -0.6, 7, 9.5); for (const x of [-2, 5]) { oval(g, C.hole, x, -2, 2.4, 2.8); } oval(g, C.hole, 1.6, 5, 2.6, 3.4); g.restore();
    flesh(g, [[-10, -40], [-24, -34], [-30, -14]], 5, 3.4, SOOT, C.skinMid); hand(g, C.skinMid, -30, -14, 1.7, 12, 5, 0.9, 1.7); flesh(g, [[11, -42], [23, -56], [21, -76]], 5, 3.4, SOOT, C.skinMid); hand(g, C.skinMid, 21, -76, -1.5, 12, 5, 1.1, 1.7); },
  // Her best ones. They are not for sale.
  tapers(g) { heap(g, 46); [[-33, 58, 13], [-12, 84, 15], [13, 70, 14], [35, 48, 12]].forEach(([x, h, w], i) => { blob(g, C.waxDark, [[x - w, 2], [x - w * 0.8, -h * 0.5], [x - w * 0.5, -h], [x + w * 0.5, -h], [x + w * 0.8, -h * 0.5], [x + w, 2]]); blob(g, C.waxMid, [[x - w * 0.3, 0], [x - w * 0.2, -h * 0.5], [x, -h * 0.97], [x + w * 0.45, -h * 0.9], [x + w * 0.7, -h * 0.4], [x + w * 0.8, 0]]); pressedFace(g, x + 1, -h * 0.66, 1.1 + (i % 2) * 0.2, (i - 1.5) * 0.08, i % 2); if (i % 2) hand(g, C.wax, x, -h * 0.36, 1.6, 9, 5, 0.8, 1.5); line(g, "#17100c", 2, [x, -h], [x + 1, -h - 6]); if (i !== 2) flame(g, x + 1, -h - 6, 11 + i, i - 1); }); },
  // Wound off by the yard. It is all one length of hair.
  spool(g) { heap(g, 42); for (const x of [-34, 32]) { limb(g, C.woodDark, [[x - 7, 3], [x, -42]], 6, 6); limb(g, C.woodDark, [[x + 7, 3], [x, -42]], 6, 6); } oval(g, C.woodDark, -26, -42, 9, 30); oval(g, C.wood, -25, -42, 6, 25); g.fillStyle = "#17100d"; g.fillRect(-24, -64, 48, 44); for (let i = 0; i < 12; i++) curve(g, i % 3 ? (i % 2 ? "#2b1d16" : "#3d2a1d") : "#6b4d30", 2.6, [-22 + i * 4, -64], [-19 + i * 4, -42], [-22 + i * 4, -20]); oval(g, C.woodDark, 26, -42, 10, 31); oval(g, C.wood, 27, -42, 7, 26); for (let i = 0; i < 5; i++) line(g, C.woodDark, 1.4, [27, -42], [27 + Math.cos(i * 1.26) * 7, -42 + Math.sin(i * 1.26) * 25]); curve(g, "#2b1d16", 3, [8, -20], [16, -4], [38, 4], [54, -2]); curve(g, "#6b4d30", 1.2, [8, -20], [16, -5], [38, 3], [54, -3]); limb(g, C.ironDark, [[34, -42], [46, -42], [46, -56]], 4, 4); hand(g, C.skinMid, 46, -56, 0.4, 9, 5, 0.6, 1.7, 0.9); },
  // Six pairs of boots, and six brushes. Nobody has come back down for them.
  brushes(g) { heap(g, 40); [[-28, -0.2], [-14, -0.05], [2, 0.08], [18, 0.2]].forEach(([x, t], i) => { const h = 74 + (i % 3) * 9, tx = x + Math.sin(t) * h, ty = -Math.cos(t) * h; line(g, C.woodDark, 4.6, [x, 0], [tx, ty]); line(g, C.woodLight, 1.4, [x + 1, 0], [tx + 1, ty]); for (let k = 0; k < 22; k++) { const q = (k / 22) * TAU; line(g, k % 3 ? "#0d0908" : "#4a3526", 1.5, [tx, ty], [tx + Math.cos(q) * 12, ty + Math.sin(q) * 10]); } oval(g, "#0d0908", tx, ty, 4); }); for (const [x, d] of [[-34, 1], [-20, 1], [10, -1], [27, 1]]) { blob(g, "#0f0b0a", [[x - 5, 3], [x - 5, -13], [x + 3, -13], [x + 3, -5], [x + 11 * d, -3], [x + 11 * d, 3]]); line(g, "#4a3c33", 1, [x - 3, -12], [x + 1, -12]); } },
  // Lowered to see whether the air was good.
  cage(g) { heap(g, 30); line(g, C.ironDark, 3, [0, -122], [0, -88]); for (let i = 0; i < 6; i++) oval(g, i % 2 ? C.iron : C.ironDark, 0, -120 + i * 6, 2, 3.2); blob(g, "#17120f", [[-24, -14], [-27, -58], [-14, -84], [14, -84], [27, -58], [24, -14]]); skull(g, 2, -52, 1.15, 0.2); flesh(g, [[-4, -40], [-14, -28], [-6, -18]], 4, 3); hand(g, C.skin, 25, -40, 0.3, 11, 5, 1, 1.6); flesh(g, [[6, -38], [16, -44], [25, -40]], 4, 3); for (let i = -2; i <= 2; i++) curve(g, C.iron, 2.6, [i * 6, -86], [i * 14, -60], [i * 12, -12]); for (const [y, x] of [[-14, 25], [-40, 28], [-64, 25]]) curve(g, C.ironDark, 4, [-x, y], [0, y + 6], [x, y]); oval(g, C.ironDark, 0, -10, 25, 5); },
};
export const flats = {
  grating(g) { oval(g, "#070403", 0, 0, 41, 24); for (let i = -4; i <= 4; i++) { const y = Math.sqrt(1 - (i / 4.6) ** 2) * 23; line(g, C.ironDark, 4.4, [i * 8.8, -y], [i * 8.8, y]); line(g, C.iron, 1.2, [i * 8.8 + 1, -y], [i * 8.8 + 1, y]); } oval(g, "#e8a04a", -13, 3, 1.6); oval(g, "#e8a04a", -5, 3, 1.6); },
  soot(g) { blob(g, "rgba(6,4,4,.85)", [[-44, 3], [-26, -13], [0, -11], [22, -18], [44, -4], [30, 13], [4, 11], [-20, 18]]); for (const [x, y, q] of [[-14, -2, -0.5], [15, 1, -0.3]]) { oval(g, "#54483f", x, y, 5, 3.4, q); for (let i = 0; i < 5; i++) line(g, "#54483f", 1.6, [x, y], [x + Math.cos(q - 0.8 + i * 0.34) * 11, y + Math.sin(q - 0.8 + i * 0.34) * 8]); } },
  brush(g) { g.rotate(-0.3); line(g, C.woodDark, 4.6, [-42, 7], [14, 0]); line(g, C.wood, 1.7, [-42, 6], [14, -1]); for (let i = 0; i < 24; i++) { const q = (i / 24) * TAU; curve(g, i % 3 ? "#0d0908" : "#4a3526", 1.7, [22, -1], [22 + Math.cos(q) * 9, -1 + Math.sin(q) * 6], [22 + Math.cos(q + 0.1) * 17, -1 + Math.sin(q + 0.1) * 11]); } },
  tally(g) { for (let i = 0; i < 4; i++) { const x = -36 + i * 19; for (let k = 0; k < 4; k++) line(g, "rgba(214,196,158,.6)", 1.5, [x + k * 3.4, -9 + (k % 2)], [x + k * 3.4 - 1, 8]); line(g, "rgba(214,196,158,.6)", 1.5, [x - 3, 6], [x + 13, -7]); } bone(g, 24, 15, 0.3, 14); },
  bones: yardFlats.bones, roots: yardFlats.roots,
};

/** Flagstones that have had four hundred years of soot on them. */
export const flagFloor = (g, r, size) => {
  const n = 6, h = size / n;
  for (let y = 0; y < n; y++) for (let x = -1; x < 5; x++) {
    const w = size / 5, u = x * w + (y % 2) * w * 0.5, v = y * h;
    g.fillStyle = r.chance(0.55) ? `rgba(5,3,3,${r.range(0.08, 0.38)})` : `rgba(190,150,116,${r.range(0.02, 0.08)})`;
    for (const o of [0, size]) { g.fillRect(u + o, v, w, h); }
    for (const o of [0, size]) { g.strokeStyle = "rgba(5,3,2,.6)"; g.lineWidth = 2.4; g.strokeRect(u + o, v, w, h); g.strokeStyle = "rgba(200,166,126,.13)"; g.lineWidth = 1; g.beginPath(); g.moveTo(u + o + 3, v + h - 3); g.lineTo(u + o + 3, v + 3); g.lineTo(u + o + w - 3, v + 3); g.stroke(); }
  }
};

/** A piece of the wall that joins up with itself. */
export function brickTile(size) {
  const c = canvas(size, size), g = c.getContext("2d"), r = createRng(23), rows = 12, h = size / rows, w = size / 6;
  g.fillStyle = "#0d0705"; g.fillRect(0, 0, size, size);
  for (let y = 0; y < rows; y++) for (let x = -1; x < 6; x++) {
    const u = x * w + (y % 2) * w * 0.5, v = y * h, col = r.pick(["#4a2b22", "#54322680", "#3e241d", "#5d3a2d", "#46291f"]).slice(0, 7);
    for (const o of x < 0 || u + w > size ? [0, x < 0 ? size : -size] : [0]) { g.fillStyle = col; g.fillRect(u + o + 1.5, v + 1.5, w - 3, h - 3); g.fillStyle = "rgba(230,180,130,.13)"; g.fillRect(u + o + 1.5, v + 1.5, w - 3, 1.6); g.fillStyle = "rgba(4,2,2,.4)"; g.fillRect(u + o + 1.5, v + h - 5, w - 3, 3.4); }
  }
  for (let i = 0; i < 26; i++) { g.globalAlpha = r.range(0.1, 0.4); oval(g, "#050303", r.next() * size, r.next() * size, r.range(8, 34), r.range(5, 20)); }
  // Some of them pushed their faces into it while it was wet.
  g.globalAlpha = 0.75; for (const [x, y, z, q] of [[0.24, 0.3, 1.7, 0.2], [0.72, 0.74, 1.5, -0.3]]) pressedFace(g, x * size, y * size, z, q, 1); g.globalAlpha = 1;
  return c;
}

/** Hot wax, with everybody in it. Also joins up with itself. */
export function waxTile(size) {
  const c = canvas(size, size), g = c.getContext("2d"), r = createRng(41);
  g.fillStyle = "#b08f4f"; g.fillRect(0, 0, size, size);
  const wrap = (x, y, m, fn) => { for (const ox of [0, x < m ? size : x > size - m ? -size : null]) for (const oy of [0, y < m ? size : y > size - m ? -size : null]) if (ox !== null && oy !== null) { g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } };
  for (let i = 0; i < 34; i++) { const a = r.range(18, 54), col = r.pick(["rgba(224,204,146,.3)", "rgba(124,90,40,.3)", "rgba(240,176,84,.22)"]), q = r.next() * 3; wrap(r.next() * size, r.next() * size, 58, () => oval(g, col, 0, 0, a, a * 0.36, q * 0.2)); }
  for (const [x, y, z, q] of [[0.2, 0.24, 2.5, 0.3], [0.68, 0.14, 2, -0.5], [0.46, 0.55, 2.8, 0.1], [0.86, 0.6, 2.2, 0.7], [0.16, 0.8, 2.1, -0.3], [0.66, 0.88, 2.5, 0.2]]) wrap(x * size, y * size, 40, () => { oval(g, "rgba(232,212,154,.75)", 0, 0, 9 * z, 11 * z, q); pressedFace(g, 0, 0, z, q, 1); });
  for (const [x, y, q] of [[0.36, 0.3, -1.2], [0.06, 0.52, -1.8], [0.82, 0.36, -1.5], [0.38, 0.86, -1.4], [0.9, 0.9, -1.9]]) wrap(x * size, y * size, 40, () => hand(g, "#e8d49a", 0, 0, q, 25, 5, 1.1, 3.4));
  for (let i = 0; i < 30; i++) { const a = r.range(2, 7); wrap(r.next() * size, r.next() * size, 10, () => { oval(g, "rgba(86,56,20,.6)", 0, 0.8, a, a * 0.7); oval(g, "rgba(250,228,166,.85)", 0, 0, a * 0.8, a * 0.52); }); }
  return c;
}
