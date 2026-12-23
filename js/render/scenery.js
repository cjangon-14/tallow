/** The keepers, the churchyard, and what is left lying in it. */
import { createRng } from "../engine/rng.js";
import { TAU, C, INK, canvas, blob, poly, oval, line, curve, limb, flesh, hand, pressedFace, teeth, flame, candle } from "./draw.js";

/* The churchyard ---------------------------------------------------------- */
export const skull = (g, x, y, z, rot = 0, col = C.skinMid) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); blob(g, col, [[-6, 0], [-7, -8], [0, -13], [7, -8], [6, 0], [3, 2], [3, 5], [-3, 5], [-3, 2]]); blob(g, C.tooth, [[1, -2], [0, -10], [5, -8], [5, -1]]); oval(g, C.hole, -2.6, -3.5, 2, 2.2); oval(g, C.hole, 2.8, -3.5, 1.9, 2.2); poly(g, C.hole, [[0, -1], [-1, 1], [1.2, 1]]); for (let i = -2; i <= 2; i++) line(g, C.hole, 0.7, [i * 1.2, 2.5], [i * 1.2, 5]); g.restore(); };
export const bone = (g, x, y, a, l, w = 2.2) => { g.save(); g.translate(x, y); g.rotate(a); line(g, C.linenMid, w, [-l / 2, 0], [l / 2, 0]); for (const e of [-1, 1]) for (const f of [-1, 1]) oval(g, C.linenMid, (e * l) / 2, f * w * 0.55, w * 0.75); line(g, C.linen, w * 0.35, [-l / 2, -w * 0.25], [l / 2, -w * 0.25]); g.restore(); };
const dirt = (g, w, h = 5) => { oval(g, "#1d150f", 0, 2, w, h); for (let i = 0; i < 9; i++) oval(g, i % 2 ? "#33271b" : "#271c13", -w * 0.8 + i * w * 0.2, 1 + ((i * 3) % 4) - 1, w * 0.17, h * 0.5); };
const slab = (g, pts, lit) => { poly(g, C.stoneDark, pts.map(([x, y]) => [x - 3, y + 1])); poly(g, C.stone, pts); poly(g, C.stoneLight, lit); };
const moss = (g, r, n, x, y, w, h) => { for (let i = 0; i < n; i++) oval(g, i % 3 ? "#39402a" : "#59603a", x + r.next() * w, y + r.next() * h, r.range(1, 3.4), r.range(0.8, 2)); };

export const props = {
  stoneA(g) { const r = createRng(2); dirt(g, 21); blob(g, C.stoneDark, [[-18, 3], [-18, -30], [-13, -46], [-2, -51], [11, -46], [15, -30], [15, 3]]); blob(g, C.stone, [[-14, 3], [-14, -30], [-9, -44], [1, -49], [13, -44], [17, -30], [17, 3]]); blob(g, C.stoneLight, [[8, 0], [9, -30], [7, -42], [13, -36], [15, -20], [14, 0]]);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) curve(g, C.stoneDark, 1.3, [1 + d * 5, -31 + i], [1 + d * (9 + i), -37 + i * 3], [1 + d * (12 - i), -31 + i * 4]); skull(g, 1, -31, 0.85, 0, C.stoneLight); for (let i = 0; i < 3; i++) line(g, "#2f2c26", 1.1, [-8, -18 + i * 5], [i === 2 ? 3 : 10, -18 + i * 5]); line(g, INK, 1.4, [16, -39], [9, -30], [12, -23], [6, -13]); moss(g, r, 12, -15, -8, 20, 10); },
  stoneB(g) { const r = createRng(5); dirt(g, 22); g.rotate(-0.2); slab(g, [[-14, 5], [-15, -31], [-9, -38], [3, -33], [8, -41], [14, -35], [14, 5]], [[7, 3], [6, -32], [9, -38], [12, -34], [12, 3]]); for (let i = 0; i < 5; i++) line(g, "#2f2c26", 1.1, [-10, -27 + i * 5], [8 - ((i * 5) % 9), -27 + i * 5]); for (let i = 0; i < 4; i++) line(g, C.rawDark, 1.3, [-7 + i * 3.4, -20], [-9 + i * 3.4, -4]); moss(g, r, 14, -14, -5, 26, 9); },
  // Somebody tried to leave.
  grave(g) { oval(g, "#17100c", 0, -2, 42, 15); oval(g, "#030202", 1, -3, 34, 10.5); for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU; oval(g, i % 2 ? "#3b2d1f" : "#291e14", Math.cos(q) * 40, -2 + Math.sin(q) * 13, 7, 4); } poly(g, C.woodDark, [[-22, -2], [-14, -9], [20, -5], [16, 2]]); line(g, C.woodLight, 1, [-18, -4], [17, -2]); flesh(g, [[14, -3], [18, -17], [11, -27]], 4, 2.6); hand(g, C.skin, 11, -27, -1.9, 9, 5, 1.3, 1.6); for (let i = 0; i < 4; i++) line(g, C.rawDark, 1, [-12 + i * 4, -6], [-9 + i * 4, -1]); skull(g, -34, -9, 0.7, -0.4); },
  cross(g) { dirt(g, 15); line(g, C.woodDark, 7, [0, 3], [1, -64]); line(g, C.wood, 3.5, [1.5, 0], [2.5, -63]); line(g, C.woodDark, 6, [-20, -46], [22, -43]); line(g, C.wood, 2.8, [-19, -47], [21, -44]);
    // Ribs, wired on.
    for (let i = 0; i < 5; i++) for (const d of [-1, 1]) curve(g, C.linenMid, 1.7, [1, -40 + i * 4], [1 + d * (10 - i), -42 + i * 4], [1 + d * (7 - i * 0.6), -34 + i * 4]); line(g, C.linen, 2.2, [1, -42], [1, -20]); skull(g, 2, -49, 0.95, 0.25); limb(g, C.linenMid, [[-3, -41], [-19, -45]], 2.2, 1.6); limb(g, C.linenMid, [[5, -41], [21, -43]], 2.2, 1.6); for (const x of [-15, 16, 1]) { oval(g, C.ironDark, x, -45, 2.4); line(g, C.iron, 0.9, [x - 3, -47], [x + 3, -42]); } hand(g, C.linenMid, 21, -43, 1.5, 6, 4, 0.8, 1); hand(g, C.linenMid, -19, -45, 1.7, 6, 4, 0.8, 1); },
  tree(g) { for (const b of [[[-4, -4], [-18, 0], [-32, 6]], [[4, -4], [16, 2], [34, 4]], [[0, -2], [4, 5], [-6, 9]]]) limb(g, "#1c1410", b, 8, 2);
    limb(g, "#1c1410", [[0, 4], [-5, -36], [4, -74]], 19, 9); limb(g, "#3b2c22", [[3, 2], [-1, -36], [6, -72]], 7, 3);
    for (const b of [[[-3, -46], [-24, -70], [-34, -104]], [[2, -60], [26, -80], [28, -116]], [[4, -74], [-6, -98], [3, -126]], [[-16, -62], [-42, -70], [-60, -62]], [[17, -74], [42, -80], [58, -102]], [[-28, -84], [-44, -98], [-46, -114]], [[27, -92], [40, -106], [40, -122]], [[-3, -92], [-16, -108], [-14, -124]]]) { limb(g, "#1c1410", b, 7, 1.6); line(g, "#3b2c22", 1, ...b.map(([x, y]) => [x + 1, y - 1])); }
    for (const [x, y] of [[-34, -104], [28, -116], [3, -126], [58, -102], [-46, -114]]) hand(g, "#1c1410", x, y, -Math.PI / 2 + x * 0.008, 13, 4, 1.3, 1.5);
    // The bark has grown around someone.
    blob(g, "#120b08", [[-9, -28], [-7, -47], [3, -50], [9, -42], [8, -27], [0, -20]]); blob(g, C.skinDark, [[-5, -30], [-4, -44], [3, -46], [6, -38], [5, -28], [0, -24]]); oval(g, C.hole, -1.5, -39, 1.7, 2.4); oval(g, C.hole, 3.5, -39, 1.5, 2.3); oval(g, C.hole, 1, -31, 2.2, 4); for (const y of [-46, -35, -25]) curve(g, "#2b1f18", 2.2, [-9, y], [0, y + 4], [9, y - 1]);
    // Bells and bones, hung to warn the living.
    for (const [x, y, l] of [[-54, -64, 20], [-30, -86, 26], [44, -84, 24]]) line(g, C.linenDark, 0.9, [x, y], [x, y + l]); blob(g, C.brassDark, [[-60, -36], [-57, -45], [-51, -45], [-48, -36]]); oval(g, C.brass, -53, -40, 2, 3); bone(g, -30, -57, 1.3, 12); bone(g, -29, -58, 1.9, 10); skull(g, 44, -54, 0.6, 0.1); },
  pew(g) { g.rotate(-0.06); g.fillStyle = C.woodDark; g.fillRect(-37, -36, 74, 10); g.fillRect(-37, -17, 74, 8); g.fillStyle = C.wood; g.fillRect(-36, -36, 72, 5); g.fillRect(-36, -17, 72, 4); for (const x of [-37, 29]) { g.fillStyle = C.woodDark; g.fillRect(x, -41, 9, 44); g.fillStyle = C.wood; g.fillRect(x + 4, -41, 4, 44); oval(g, C.woodDark, x + 4.5, -41, 6, 4); } poly(g, "#0c0705", [[2, -37], [8, -37], [12, -26], [5, -26]]); poly(g, C.woodLight, [[-3, -37], [2, -37], [5, -30]]); for (let i = 0; i < 5; i++) line(g, C.rawDark, 1.2, [-26 + i * 3.5, -34], [-28 + i * 3.5, -27]); blob(g, C.clothDark, [[-22, -14], [-16, -20], [-6, -18], [-4, -8], [-12, -4], [-24, -5]]); skull(g, 19, -20, 0.75, -0.3); candle(g, -30, -42, 9, 3.5, false); candle(g, -25, -36, 6, 3, false); },
  taper(g) { blob(g, C.waxDark, [[-24, 5], [-16, -5], [14, -5], [25, 5], [0, 9]]); skull(g, -1, -7, 1.35); for (const [x, y, h, w] of [[-14, 0, 14, 5], [13, 0, 20, 6], [-1, -23, 13, 5], [20, 3, 9, 4.5], [-20, 4, 8, 4], [6, 4, 10, 4.5]]) candle(g, x, y, h, w, false); for (const x of [-6, 5, 8]) curve(g, C.waxMid, 2.2, [x * 0.4, -22], [x, -14], [x * 1.1, -5]); },
  fence(g) { line(g, C.ironDark, 3, [-40, -32], [40, -34]); line(g, C.ironDark, 3, [-40, -9], [40, -8]); for (let i = 0; i < 7; i++) { const x = -36 + i * 12, t = i === 4 ? 14 : 0, y = -46 + (i % 2) * 2 + t * 1.5; line(g, C.ironDark, 3, [x + t * 0.3, 3], [x + t, y]); line(g, C.iron, 1, [x + 0.8, 2], [x + t + 0.8, y]); poly(g, C.ironDark, [[x + t - 3.5, y + 1], [x + t, y - 9], [x + t + 3.5, y + 1]]); } skull(g, -24, -49, 0.8, 0.15); line(g, C.blood, 1.6, [-24, -45], [-23, -28]); for (let i = 0; i < 4; i++) curve(g, "#2b3020", 1.4, [-40 + i * 24, 3], [-34 + i * 22, -14], [-42 + i * 25, -30]); },
  // She used to look the other way.
  angel(g) { dirt(g, 24); poly(g, C.stoneDark, [[-20, 3], [-17, -14], [16, -14], [19, 3]]); poly(g, C.stone, [[-8, 2], [-7, -13], [15, -13], [17, 2]]); for (const d of [-1, 1]) for (let i = 0; i < 6; i++) limb(g, i % 2 ? C.stoneDark : C.stone, [[d * 6, -54], [d * (18 + i * 2), -74 + i * 8], [d * (22 - i * 2.2), -46 + i * 7]], 5, 2);
    poly(g, C.stoneDark, [[-13, -12], [-10, -44], [-7, -60], [6, -60], [10, -44], [13, -12]]); blob(g, C.stone, [[-4, -13], [-3, -44], [0, -58], [8, -56], [9, -40], [11, -13]]); for (const x of [-5, 0, 6]) curve(g, C.stoneDark, 1.2, [x * 0.6, -44], [x, -28], [x * 1.2, -13]);
    blob(g, C.stone, [[-8, -61], [-8, -74], [0, -79], [8, -74], [8, -61], [0, -56]]); blob(g, C.stoneLight, [[1, -60], [1, -75], [6, -72], [6, -61]]); limb(g, C.stoneLight, [[-8, -53], [-13, -61], [-4, -68]], 4.5, 3); limb(g, C.stoneLight, [[9, -53], [14, -60], [6, -68]], 4.5, 3); hand(g, C.stoneLight, -4, -68, -0.3, 7, 4, 0.6, 1.9); hand(g, C.stoneLight, 6, -68, Math.PI + 0.3, 6, 3, 0.9, 1.9); for (const x of [-2.5, 3.5]) curve(g, C.rawDark, 1.7, [x, -65], [x - 0.5, -56], [x + 1, -45]); oval(g, C.hole, 0.5, -61, 2.4, 1.6); },
  coffin(g) { g.rotate(0.08); poly(g, "#120b07", [[-15, 4], [-20, -34], [-11, -60], [12, -60], [20, -34], [16, 4]]); poly(g, "#0a0504", [[-11, 1], [-15, -34], [-8, -55], [9, -55], [15, -34], [12, 1]]); blob(g, C.linenDark, [[-8, 0], [-9, -30], [-5, -44], [7, -44], [10, -30], [9, 0]]); for (let i = 0; i < 6; i++) line(g, C.linen, 1.3, [-8, -5 - i * 6], [9, -9 - i * 6]); skull(g, 1, -43, 0.95, -0.15); poly(g, C.woodDark, [[13, 6], [25, -30], [32, -54], [37, -50], [36, -26], [26, 8]]); line(g, C.woodLight, 1.2, [17, 4], [34, -50]); for (let i = 0; i < 4; i++) line(g, C.linen, 1, [21 + i * 2.5, -16 - i * 6], [27 + i * 2, -12 - i * 6]); },
  // A mourner made of sacking. It is never quite how you left it.
  effigy0(g) { dirt(g, 12); limb(g, C.woodDark, [[0, 3], [0, -60]], 5); line(g, C.woodDark, 4.5, [-27, -41], [27, -39]); poly(g, "#3a3024", [[-17, -4], [-14, -40], [-6, -51], [7, -51], [15, -39], [18, -5], [12, -11], [7, -4], [1, -12], [-5, -4], [-11, -11]]); poly(g, "#5a4c38", [[2, -14], [3, -46], [9, -46], [13, -36], [14, -12], [8, -15]]); for (const d of [-1, 1]) { poly(g, "#3a3024", [[d * 10, -46], [d * 28, -44], [d * 30, -33], [d * 24, -36], [d * 19, -31], [d * 12, -36]]); for (let i = -1; i <= 1; i++) line(g, "#8d7748", 0.9, [d * 27, -40], [d * 34, -40 + i * 3]); }
    blob(g, "#6d5d43", [[-9, -50], [-9, -66], [0, -72], [9, -66], [9, -51], [0, -46]]); blob(g, "#8f7c5a", [[2, -52], [2, -67], [7, -64], [7, -53]]); line(g, C.linenDark, 2.2, [-7, -50], [8, -50]); for (const x of [-3.5, 4]) { line(g, INK, 1.3, [x - 1.7, -62], [x + 1.7, -59]); line(g, INK, 1.3, [x + 1.7, -62], [x - 1.7, -59]); } line(g, INK, 1, [-4, -54.5], [5, -54.5]); for (let i = 0; i < 4; i++) line(g, INK, 0.8, [-3 + i * 2.3, -56], [-3 + i * 2.3, -53]); },
  effigy1(g) { props.effigy0(g); for (const x of [-3.5, 4]) { oval(g, C.hole, x, -60.5, 2.6, 3); oval(g, C.skin, x + 0.4, -60.3, 1.2); oval(g, C.hole, x + 0.6, -60.3, 0.6); } flesh(g, [[26, -39], [37, -50], [45, -41]], 3.6, 2); hand(g, C.skin, 45, -41, 0.3, 10, 5, 1.1, 1.4); },
  effigy2(g) { props.effigy1(g); flesh(g, [[-26, -40], [-36, -54], [-28, -67]], 3.6, 2); hand(g, C.skin, -28, -67, -1.2, 10, 5, 1.1, 1.4); blob(g, C.hole, [[-6, -55], [1, -57], [8, -55], [6, -46], [1, -43], [-4, -46]]); teeth(g, -5, -55, 7, -55, 6, 4, 0.9); teeth(g, 6, -46.5, -3, -46.5, 4, 3, 0.9); blob(g, C.blood, [[-4, -45], [6, -45], [4, -28], [1, -20], [-2, -30]]); },
};

/** Years of weather on anything left standing out: grime run down it, pale scratches, lichen, and mud at the foot. */
export function weather(g, r, wet) {
  const was = g.globalCompositeOperation; g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 26; i++) { const x = r.range(-62, 62), y = r.range(-120, -14), l = r.range(8, 34); curve(g, `rgba(9,6,5,${r.range(0.14, 0.4)})`, r.range(0.7, 2.2), [x, y], [x + r.range(-1.5, 1.5), y + l * 0.5], [x + r.range(-1, 1), y + l]); }
  for (let i = 0; i < 16; i++) { const x = r.range(-60, 60), y = r.range(-120, 0), a = r.next() * TAU, l = r.range(2, 6); line(g, "rgba(226,206,164,0.2)", 0.6, [x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]); }
  if (wet) for (let i = 0; i < 16; i++) { const x = r.range(-55, 55), y = r.range(-70, 0); for (let k = 0; k < 6; k++) oval(g, k % 3 ? "rgba(58,66,40,0.6)" : "rgba(104,108,70,0.5)", x + r.range(-4, 4), y + r.range(-3, 3), r.range(0.7, 2.1), r.range(0.5, 1.4)); }
  for (let i = 0; i < 18; i++) oval(g, "rgba(20,13,8,0.5)", r.range(-60, 60), r.range(-7, 4), r.range(2, 7), r.range(1, 3));
  g.globalCompositeOperation = was;
}
/** Grass come up round the bottom of it. */
export const tufts = (g, r, cols = ["rgba(15,11,7,0.8)", "rgba(118,102,66,0.6)", "rgba(52,52,32,0.8)", "rgba(142,122,80,0.4)"]) => { for (let n = 0; n < 7; n++) { const x = r.range(-27, 27), y = r.range(2, 6); for (let i = 0; i < 6; i++) { const l = r.range(-5, 5), h = r.range(4, 11); curve(g, r.pick(cols), 1, [x + i - 3, y], [x + i - 3 + l * 0.2, y - h * 0.7], [x + i - 3 + l, y - h]); } } };

/* Blood that has been there a while, laid down here and there instead of being part of the floor. */
const dried = (g, r, x, y, a, squash = 0.55) => { const pts = Array.from({ length: 14 }, (_, k) => { const q = (k / 14) * TAU, l = a * r.range(0.72, 1.18); return [x + Math.cos(q) * l, y + Math.sin(q) * l * squash]; }); blob(g, "rgba(30,6,4,0.42)", pts); blob(g, "rgba(74,12,8,0.36)", pts.map(([u, v]) => [x + (u - x) * 0.8, y + (v - y) * 0.76])); };
const spots = (g, r, n, w, h) => { for (let i = 0; i < n; i++) { const q = r.next() * TAU, d = Math.sqrt(r.next()); oval(g, "rgba(52,8,5,0.5)", Math.cos(q) * w * d, Math.sin(q) * h * d, r.range(0.6, 2.6), r.range(0.5, 1.6), q); } };
const palm = (g, x, y, q, k) => { g.save(); g.translate(x, y); g.rotate(q); g.scale(k, k); oval(g, "rgba(66,10,7,0.62)", 0, 0, 4.4, 3.8); for (let i = 0; i < 5; i++) { const a = -0.75 + i * 0.36; line(g, "rgba(66,10,7,0.62)", 1.9, [Math.cos(a) * 5, Math.sin(a) * 5], [Math.cos(a) * (i ? 11 : 8), Math.sin(a) * (i ? 11 : 8)]); } g.restore(); };
export const gore = {
  pool(g) { const r = createRng(7); dried(g, r, -6, 0, 26); dried(g, r, 14, 7, 14); spots(g, r, 34, 50, 30); blob(g, "rgba(120,24,14,0.24)", [[-16, -5], [-6, -9], [6, -6], [2, 0], [-10, 1]]); },
  // Pulled along, and still trying to hold on.
  drag(g) { const r = createRng(12); g.rotate(-0.22); for (let i = 0; i < 13; i++) { const y = -9 + i * 1.5; curve(g, `rgba(54,9,6,${r.range(0.16, 0.4)})`, r.range(1.5, 4), [-52 + r.range(0, 14), y], [0, y + r.range(-3, 3)], [30 + r.range(0, 18), y * 0.7]); } dried(g, r, -36, 0, 13); spots(g, r, 14, 52, 20); for (const [x, y, q] of [[6, -17, 3], [24, 14, 3.3], [40, -13, 2.8]]) palm(g, x, y, q, 0.9); },
  // Whoever it was got this far on their hands.
  crawl(g) { const r = createRng(21); g.rotate(0.3); for (let i = 0; i < 6; i++) palm(g, -46 + i * 18, i % 2 ? 9 : -8, r.range(-0.2, 0.2), 1.1 - i * 0.03); curve(g, "rgba(48,8,5,0.3)", 5, [-52, 1], [-6, 3], [38, -1]); spots(g, r, 12, 50, 14); },
};

/* Lying flat, under everything: [w, h, draw] ------------------------------ */
export const flats = {
  slabs(g) { for (const [x, y, w, h, q] of [[-30, -8, 30, 20, 0.05], [4, -12, 34, 22, -0.06], [-24, 16, 36, 20, -0.04], [16, 14, 26, 20, 0.1]]) { g.save(); g.translate(x, y); g.rotate(q); poly(g, "#1a140f", [[-1, 2], [w, 1], [w + 1, h], [1, h + 1]]); poly(g, "#4b4539", [[0, 0], [w - 2, 1], [w - 1, h - 3], [w * 0.5, h - 2], [2, h - 3]]); line(g, "#665e4e", 1, [2, 1.5], [w - 4, 2]); line(g, "#1a140f", 1, [w * 0.3, 1], [w * 0.45, h * 0.5], [w * 0.36, h - 3]); g.restore(); } },
  bones(g) { for (const [x, y, a, l] of [[-14, 0, 0.3, 20], [6, 8, -0.7, 17], [12, -8, 1.1, 14], [-4, -10, 2.5, 11]]) bone(g, x, y, a, l, 2.6); for (let i = 0; i < 5; i++) curve(g, C.linenMid, 1.7, [-22 + i * 5, 14], [-28 + i * 6, 5], [-18 + i * 5, -2]); skull(g, 22, 8, 0.85, 0.9); },
  roots(g) { for (const b of [[[-46, 8], [-14, -4], [12, 7], [46, -2]], [[-14, -4], [2, -18], [24, -20]], [[12, 7], [22, 18], [40, 20]]]) { curve(g, "#140d09", 6, ...b); curve(g, "#33251a", 3, ...b.map(([x, y]) => [x, y - 1])); } },
  book(g) { g.rotate(-0.3); poly(g, "#2d1310", [[-16, -9], [16, -10], [17, 10], [-15, 11]]); poly(g, C.linenMid, [[-14, -8], [0, -6], [0, 9], [-13, 9]]); poly(g, C.linen, [[0, -6], [14, -9], [15, 8], [0, 9]]); for (let i = 0; i < 5; i++) { line(g, C.linenDark, 0.8, [-12, -4 + i * 2.6], [-2, -3 + i * 2.6]); line(g, C.linenDark, 0.8, [2, -3 + i * 2.6], [13, -5 + i * 2.6]); } blob(g, C.blood, [[2, 0], [8, -5], [13, 1], [8, 7], [4, 5]]); },
  wreath(g) { for (let i = 0; i < 22; i++) { const q = (i / 22) * TAU; oval(g, i % 2 ? "#272a1a" : "#3a3a22", Math.cos(q) * 15, Math.sin(q) * 10, 4, 2, q); } for (let i = 0; i < 5; i++) { const q = i * 1.3; oval(g, C.blood, Math.cos(q) * 15, Math.sin(q) * 10, 3); oval(g, C.raw, Math.cos(q) * 15 + 0.6, Math.sin(q) * 10 - 0.6, 1.3); } line(g, C.linenMid, 2, [4, 10], [9, 20]); line(g, C.linenMid, 2, [3, 10], [0, 21]); },
};

/* What is left lying about ------------------------------------------------ */
export const items = {
  // Rendered fat. Now and then there is a fingernail in it.
  tallow(g) { blob(g, C.waxDark, [[-7, 1], [-6, -6], [0, -9], [6, -5], [7, 1], [0, 3]]); blob(g, C.wax, [[-3, -1], [-3, -6], [1, -8], [5, -4], [4, 0]]); oval(g, "#fff3c8", 2, -5, 1.5, 1); poly(g, C.raw, [[-4, -1], [-2, -4], [0, -1]]); },
  tallowBig(g) { blob(g, C.waxDark, [[-12, 1], [-11, -11], [0, -17], [11, -10], [12, 1], [0, 4]]); blob(g, C.wax, [[-7, -2], [-6, -11], [1, -15], [9, -8], [8, -1], [0, 1]]); pressedFace(g, 0.5, -7, 0.95, 0.1, 1); oval(g, "#fff3c8", 6, -9, 1.7, 1.1); curve(g, C.waxMid, 2, [-8, -6], [-9, 0], [-7, 3]); },
  oil(g) { blob(g, "#2b2519", [[-11, 1], [-11, -16], [-5, -22], [5, -22], [11, -16], [11, 1]]); blob(g, "#d39a36", [[-8, -1], [-8, -13], [0, -15], [8, -13], [8, -1]]); oval(g, C.tooth, 1, -7, 4.6); oval(g, "#56643f", 2, -7, 2.4); oval(g, C.hole, 2.2, -7, 1.2); for (const a of [-2.5, 2.4, 1.2]) line(g, C.blood, 0.7, [1 + Math.cos(a) * 4.3, -7 + Math.sin(a) * 4.3], [1 + Math.cos(a) * 2.6, -7 + Math.sin(a) * 2.6]); g.fillStyle = C.woodDark; g.fillRect(-5, -28, 10, 7); g.fillStyle = C.wood; g.fillRect(-1, -28, 5, 7); line(g, "#e9e0bd", 1.3, [8, -15], [8.5, -4]); },
  broth(g) { bone(g, -5, -16, -1.9, 15, 2.2); bone(g, 2, -17, -1.25, 13, 2); blob(g, C.ironDark, [[-16, -11], [-11, 1], [-5, 3], [5, 3], [11, 1], [16, -11]]); blob(g, C.iron, [[0, -9], [14, -10], [9, 0], [2, 1]]); oval(g, C.ironDark, 0, -11, 15.5, 5); oval(g, "#8f2618", 0, -11, 13, 3.6); oval(g, C.tooth, 6, -12, 3.2, 2.6); oval(g, C.hole, 6.6, -12.3, 1.2); oval(g, "#c8553a", -5, -10.5, 3, 1); },
  // Straight off the block, and still hot.
  fury(g) { g.save(); g.translate(0, -16); g.rotate(-0.5); poly(g, C.woodDark, [[-3.5, 4], [3.5, 4], [4.5, 20], [-4.5, 20]]); poly(g, C.wood, [[0, 5], [3, 5], [3.6, 18], [0, 18]]); poly(g, C.ironDark, [[-6, 5], [6, 5], [15, -20], [-9, -22], [-11, -4]]); poly(g, "#a79c88", [[-4, 3], [4, 3], [11, -17], [-6, -19], [-7, -4]]); poly(g, "#d8cfb8", [[-9, -20], [-6, -20], [-6, -4], [-10, -4]]); oval(g, C.hole, 7, -14, 1.8); blob(g, C.blood, [[-10, -19], [-3, -20], [0, -11], [-4, -7], [-7, 0], [-10, -5]]); g.restore(); flame(g, 6, -34, 11); flame(g, -9, -32, 8); flame(g, 14, -26, 7); },
  // Whoever was in it has kept going.
  swift(g) { for (const [y, l] of [[-22, 20], [-15, 17], [-9, 12]]) line(g, C.linenMid, 3.2, [-5, y + 3], [-5 - l, y - 6]); for (const [y, l] of [[-22, 20], [-15, 17], [-9, 12]]) line(g, C.tooth, 1.5, [-6, y + 2], [-4 - l, y - 6]); blob(g, C.woodDark, [[-7, 3], [-8, -27], [6, -29], [7, -12], [19, -7], [20, 3]]); blob(g, "#7d5533", [[-3, -1], [-4, -24], [3, -25], [4, -9], [15, -5], [16, -1]]); line(g, C.ironDark, 2.6, [-8, 3], [20, 3]); oval(g, C.raw, -1, -28, 6, 2.4); oval(g, C.tooth, -1, -30, 2.8, 3.6); for (const y of [-20, -15, -10]) line(g, C.linenMid, 1.3, [0, y], [6, y + 1.5]); },
  // It reads back.
  wise(g) { blob(g, "#2e1a3c", [[-20, 2], [-21, -17], [0, -13], [21, -17], [20, 2], [0, 6]]); poly(g, "#d9c491", [[-18, -1], [-19, -19], [-8, -21], [0, -16], [0, 3]]); poly(g, "#f1e2b4", [[18, -1], [19, -19], [8, -21], [0, -16], [0, 3]]); for (let i = 0; i < 4; i++) { line(g, "#5b3a20", 1, [-16, -16 + i * 4], [-4, -14 + i * 4]); line(g, "#5b3a20", 1, [16, -16 + i * 4], [4, -14 + i * 4]); } oval(g, C.tooth, 0, -28, 9, 6); oval(g, "#8b4fc0", 0, -28, 4.4); oval(g, C.hole, 0, -28, 2.2); oval(g, "#fff", 1.4, -29.6, 1); for (const x of [-6, 0, 6]) line(g, INK, 1.2, [x, -34], [x * 1.4, -38]); },
  // Two cleavers that have not finished with each other.
  flurry(g) { for (const d of [-1, 1]) { g.save(); g.translate(d * 3, -15); g.rotate(d * 0.62); line(g, INK, 6, [0, 4], [0, 19]); line(g, C.wood, 3.6, [0, 4], [0, 18]); poly(g, C.ironDark, [[-6, 5], [6, 5], [8, -17], [0, -23], [-7, -15]]); poly(g, "#b3a791", [[-3.5, 3], [3.5, 3], [5, -15], [0, -19], [-4, -13]]); blob(g, C.blood, [[-5, -14], [0, -19], [2, -10], [-1, -5], [-4, -2]]); g.restore(); } for (const [x, y] of [[-23, -22], [-25, -14], [23, -22], [25, -14]]) line(g, "#ffd08a", 1.6, [x, y], [x * 0.78, y + 2]); },
  // It is further away than its arm is long.
  reach(g) { limb(g, C.skinMid, [[0, 4], [2, -8], [-1, -20]], 11, 7); line(g, C.linenDark, 8, [-3, 3], [4, 2]); hand(g, C.skin, -1, -20, -1.57, 21, 5, 1.1, 2.6); oval(g, INK, -1, -21, 4.4); oval(g, "#f4c65e", -1, -21, 3); oval(g, C.hole, -1, -21, 1.3); },
  // The lid. Nobody has asked for it back.
  shield(g) { poly(g, C.woodDark, [[-9, 4], [-15, -22], [-8, -36], [8, -36], [15, -22], [9, 4]]); poly(g, C.wood, [[-6, 1], [-11, -22], [-6, -33], [6, -33], [11, -22], [6, 1]]); line(g, "#8a6038", 1.4, [-3, -31], [-4, 0]); line(g, "#8a6038", 1.4, [4, -31], [3, 0]); line(g, INK, 6, [0, -30], [0, -7]); line(g, INK, 6, [-7, -23], [7, -23]); line(g, "#c9ccd0", 3.4, [0, -29], [0, -8]); line(g, "#c9ccd0", 3.4, [-6, -23], [6, -23]); for (const [x, y] of [[-8, -33], [8, -33], [-7, 1], [7, 1]]) oval(g, C.iron, x, y, 1.6); },
  // Still beating, and it has teeth now.
  thirst(g) { blob(g, C.blood, [[0, 4], [-16, -11], [-17, -24], [-8, -29], [0, -22], [8, -29], [17, -24], [16, -11]]); blob(g, C.raw, [[0, 0], [-12, -12], [-13, -22], [-7, -25], [0, -18], [7, -25], [13, -21], [11, -12]]); oval(g, C.hole, 0, -12, 9, 4.6); teeth(g, -8, -14, 8, -14, 6, 5, 1); teeth(g, 7, -9.6, -7, -9.6, 5, 4, 1); limb(g, C.blood, [[-4, -25], [-5, -33], [-1, -36]], 5, 4); limb(g, C.raw, [[6, -26], [8, -33]], 4, 3); oval(g, "#f0a090", -8, -20, 2, 3); },
  // Whoever it was had time to close their eyes.
  freeze(g) { poly(g, "#3f6f80", [[-17, 4], [-19, -14], [-9, -33], [8, -35], [19, -17], [16, 4]]); poly(g, "#8fc4d2", [[-13, 1], [-15, -14], [-7, -29], [6, -31], [15, -16], [12, 1]]); oval(g, "#cfe9ec", 0, -15, 7.5, 10); line(g, "#4d7280", 1.6, [-5, -16], [-1.5, -15]); line(g, "#4d7280", 1.6, [1.5, -15], [5, -16]); oval(g, "#33525e", 0, -9, 1.8, 2.4); poly(g, "rgba(255,255,255,.65)", [[-13, -14], [-6, -27], [-3, -27], [-10, -10]]); line(g, "#e9fbff", 1.4, [8, -29], [12, -17]); for (const [x, y] of [[-20, -26], [18, -30], [21, -6]]) { line(g, "#dff8ff", 1.4, [x - 3, y], [x + 3, y]); line(g, "#dff8ff", 1.4, [x, y - 3], [x, y + 3]); } },
  // Not sand.
  rush(g) { for (const y of [2, -34]) { g.fillStyle = C.woodDark; g.fillRect(-14, y - 4, 28, 6); g.fillStyle = C.wood; g.fillRect(-12, y - 3, 24, 2); } for (const x of [-11, 9]) { g.fillStyle = C.linenMid; g.fillRect(x, -32, 2.6, 31); } poly(g, "#51727f", [[-8, -32], [8, -32], [2, -17], [8, -2], [-8, -2], [-2, -17]]); poly(g, "#a9cfd8", [[-6, -31], [-3, -31], [0, -18], [-4, -4], [-6, -4], [-1.5, -17]]); poly(g, C.raw, [[-5, -26], [5, -26], [0.6, -18], [-0.6, -18]]); poly(g, C.blood, [[-7, -2], [-3, -8], [3, -8], [7, -2]]); line(g, C.raw, 1.2, [0, -18], [0, -7]); },
  // A dead hand with a light in it. The fat knows its own.
  lure(g) { blob(g, C.linenDark, [[-8, 3], [-7, -6], [7, -6], [8, 3]]); line(g, C.blood, 2, [-6, -5], [6, -5]); blob(g, C.skinMid, [[-8, -5], [-9, -15], [0, -18], [8, -14], [7, -5]]); blob(g, C.skin, [[0, -6], [0, -15], [6, -13], [5, -6]]); for (let i = 0; i < 4; i++) { const x = -6.5 + i * 4.2; limb(g, C.skinMid, [[x, -14], [x * 1.2, -25 - (i % 3) * 1.5]], 3.7, 2.5); line(g, C.skin, 1.1, [x + 0.6, -15], [x * 1.2 + 0.5, -24]); flame(g, x * 1.2, -27 - (i % 3) * 1.5, 5); } limb(g, C.skinMid, [[7, -10], [13, -17]], 3.7, 2.5); flame(g, 13.5, -19, 5); },
  passing(g) { blob(g, C.brassDark, [[-16, 2], [-10, -10], [-8, -24], [8, -24], [10, -10], [16, 2]]); blob(g, C.brass, [[-4, 0], [-1, -10], [0, -22], [6, -22], [8, -9], [12, 0]]); line(g, C.brassLight, 1.4, [6, -5], [4, -20]); blob(g, C.hole, [[-7, -2], [-4, -11], [4, -11], [7, -2], [0, 1]]); teeth(g, -5, -9.5, 5, -9.5, 5, 4, 0.9); teeth(g, 6, -1, -5, -1, 5, 4, 0.9); oval(g, C.raw, 0, 3, 3, 4); oval(g, C.brassDark, 0, -26, 3.5); line(g, INK, 1.3, [-6, -22], [-3, -17], [-6, -13]); },
  // Torn out of something, and written on in a hurry.
  leaf(g) {
    g.save(); g.translate(0, -13); g.rotate(-0.16);
    poly(g, "#3a2413", [[-13, -15], [11, -17], [15, 13], [-10, 17]]); poly(g, "#d9c491", [[-12, -15], [-3, -13], [2, -17], [10, -15], [12, -4], [10, 2], [13, 12], [4, 14], [-1, 11], [-10, 15], [-9, 3], [-12, -3]]);
    poly(g, "#f1e2b4", [[-9, -11], [6, -12], [7, 0], [-8, 2]]); for (let i = 0; i < 7; i++) line(g, "#5b3a20", 1.2, [-8, -10 + i * 3.3], [i === 6 ? 0 : 7 - (i % 3) * 2.5, -10.6 + i * 3.3]);
    oval(g, C.blood, 6, 9, 4, 3); oval(g, C.blood, 10, 4, 1.4, 1.4); g.restore();
  },
  // For the poor of the parish. Something behind the slot is looking out.
  poorbox(g) {
    poly(g, C.woodDark, [[-19, 3], [-18, -19], [18, -19], [19, 3]]); poly(g, C.wood, [[-3, 2], [-2, -18], [15, -18], [16, 2]]); line(g, C.woodDark, 1, [-17, -8], [17, -8]);
    blob(g, C.woodDark, [[-21, -18], [-18, -30], [0, -35], [18, -30], [21, -18]]); blob(g, C.wood, [[-1, -20], [1, -32], [14, -29], [17, -20]]);
    for (const x of [-15, 11]) { g.fillStyle = C.ironDark; g.fillRect(x, -32, 4.5, 35); g.fillStyle = C.iron; g.fillRect(x + 2.5, -31, 1.2, 33); }
    g.fillStyle = C.ironDark; g.fillRect(-21, -20, 42, 4); oval(g, C.hole, -1.5, -26, 8, 3); oval(g, C.tooth, 0, -26, 2.7); oval(g, C.hole, 0.7, -26, 1.2);
    blob(g, C.brassDark, [[-6, -16], [5, -16], [6, -5], [0, -1], [-6, -5]]); blob(g, C.brass, [[-1, -15], [4, -15], [4, -6], [0, -3]]); oval(g, C.hole, 0, -11, 1.8); line(g, C.hole, 1.6, [0, -10], [0, -6]);
    curve(g, C.blood, 2, [-8, -23], [-9, -16], [-8, -9]);
  },
  // For taking out stitches. It is very sharp, and somebody has been taking out their own.
  unpicker(g) { oval(g, "rgba(0,0,0,.4)", 0, 3, 17, 4); g.save(); g.translate(0, -13); g.rotate(0.62); limb(g, C.woodDark, [[0, 21], [0, 3]], 8.5, 7); limb(g, C.raw, [[0.6, 20], [0.6, 4]], 5, 4); for (const y of [7, 12, 17]) line(g, C.woodDark, 1.2, [-3, y], [3.6, y]); line(g, C.brass, 6, [0, 2], [0, -1]); line(g, C.ironDark, 4.6, [0, -2], [0, -11]); line(g, "#d8d0bd", 2.2, [0.5, -2], [0.5, -11]); curve(g, C.ironDark, 4.4, [0, -10], [0, -17], [6, -24]); curve(g, "#eee6d2", 2, [0.4, -10], [0.6, -17], [6, -23.4]); curve(g, C.ironDark, 4, [0, -10], [-3, -14], [-7, -15]); oval(g, "#b3231a", -7, -15.5, 2.8); g.restore(); curve(g, "#e8dfc4", 1.4, [12, -30], [20, -20], [9, -9], [17, 0], [6, 5]); },
  // The one you had last time. Whoever dropped it has not quite let go.
  oldlamp(g) {
    blob(g, C.skinDark ?? C.skinMid, [[-30, 5], [-16, -2], [-2, 1], [-4, 7], [-18, 9]]); blob(g, C.skinMid, [[-26, 3], [-14, -1], [-3, 1], [-12, 5]]); line(g, C.linenDark, 9, [-32, 5], [-24, 4]);
    for (let i = 0; i < 4; i++) line(g, C.skinMid, 2.6, [-7, -1 + i * 2], [4, -5 + i * 2.6]);
    poly(g, C.ironDark, [[-9, 3], [-11, -22], [0, -31], [11, -22], [9, 3]]); poly(g, "#7a4a12", [[-7, 0], [-8, -20], [8, -20], [7, 0]]); flame(g, 0, -3, 13, 0); curve(g, C.ironDark, 2.6, [-9, -24], [0, -44], [9, -24]); for (const x of [-7.5, 0, 7.5]) line(g, C.ironDark, 1.7, [x, 1], [x * 0.95, -21]); g.fillStyle = C.ironDark; g.fillRect(-12, 1, 24, 4); line(g, C.iron, 1.2, [-9, -23], [0, -30]);
    oval(g, C.blood, 14, 7, 7, 2.4); oval(g, C.blood, 23, 5, 2.4, 1);
  },
  // The same box, and somebody has nailed it shut from the outside.
  cursebox(g) {
    poly(g, "#160b0b", [[-19, 3], [-18, -19], [18, -19], [19, 3]]); poly(g, "#2e1414", [[-3, 2], [-2, -18], [15, -18], [16, 2]]);
    blob(g, "#160b0b", [[-22, -18], [-19, -31], [0, -37], [19, -31], [22, -18]]); blob(g, "#3a1716", [[-1, -20], [1, -34], [15, -30], [18, -20]]);
    oval(g, C.hole, 0, -10, 12, 7); for (let i = 0; i < 5; i++) { poly(g, C.tooth, [[-10 + i * 4.2, -16], [-6.4 + i * 4.2, -16], [-8.2 + i * 4.2, -10]]); poly(g, C.tooth, [[-9 + i * 4, -4], [-5.6 + i * 4, -4], [-7.3 + i * 4, -9.5]]); }
    curve(g, C.ironDark, 4, [-20, -28], [0, -20], [20, -4]); curve(g, C.iron, 1.4, [-20, -29], [0, -21], [20, -5]); curve(g, C.ironDark, 4, [20, -28], [0, -21], [-20, -4]); curve(g, C.iron, 1.4, [20, -29], [0, -22], [-20, -5]);
    oval(g, "#c2301a", 0, -21, 4.6); oval(g, C.hole, 0, -21, 1.6, 3.4);
    for (const x of [-13, 12]) line(g, C.iron, 2.2, [x, -36], [x, -29]);
  },
  reliquary(g) { g.fillStyle = C.woodDark; g.fillRect(-22, -20, 44, 22); g.fillStyle = C.wood; g.fillRect(2, -19, 19, 20); blob(g, C.woodDark, [[-24, -18], [-19, -37], [0, -41], [19, -37], [24, -18]]); blob(g, C.wood, [[0, -20], [2, -36], [15, -34], [19, -20]]); g.fillStyle = C.brassDark; g.fillRect(-23, -22, 46, 4); g.fillStyle = C.brass; for (const x of [-18, 14]) g.fillRect(x, -36, 4, 38); g.fillRect(-22, -21, 44, 1.8); oval(g, C.hole, 0, -14, 10, 11); skull(g, 0, -11, 1.15); for (const x of [-20, 0, 20]) candle(g, x, -36 - (x ? 0 : 1), 5, 3); },
  ember(g) { oval(g, "#7d210b", -2, 0, 8, 5.5); blob(g, "#d8551a", [[-7, 0], [-3, -5], [4, -5], [8, 0], [4, 5], [-4, 5]]); blob(g, "#ffd27a", [[-1, 0], [2, -3.5], [6, 0], [2, 3.5]]); oval(g, "#5a1407", 0.5, -1.5, 1.1, 1.5); oval(g, "#5a1407", 0.5, 2, 1.1, 1.3); },
  nail(g) { line(g, C.ironDark, 4, [-14, 0], [8, 0]); poly(g, C.ironDark, [[6, -2.2], [17, 0], [6, 2.2]]); line(g, "#b8ab96", 1.2, [-13, -1], [12, -0.5]); line(g, C.iron, 4, [-15, -4], [-15, 4]); oval(g, C.blood, 8, 0, 4, 1.7); },
  moth0(g) { for (const d of [-1, 1]) { blob(g, "#8f7f62", [[2, 0], [-6, d * 14], [6, d * 14], [7, d * 3]]); blob(g, "#c4b48e", [[2, d], [-2, d * 10], [4, d * 11], [5, d * 3]]); oval(g, C.hole, 0.5, d * 8, 1.5); blob(g, "#75674f", [[0, 0], [-10, d * 8], [-4, d * 9]]); } line(g, "#2d231b", 3.5, [-7, 0], [4, 0]); oval(g, C.tooth, 5.5, 0, 2.6, 2.3); oval(g, C.hole, 6.3, -1, 0.7); oval(g, C.hole, 6.3, 1, 0.7); },
  moth1(g) { for (const d of [-1, 1]) { blob(g, "#8f7f62", [[2, 0], [-6, d * 6], [6, d * 6], [7, d * 2]]); blob(g, "#c4b48e", [[2, d], [-2, d * 4.5], [4, d * 5], [5, d * 2]]); } line(g, "#2d231b", 3.5, [-7, 0], [4, 0]); oval(g, C.tooth, 5.5, 0, 2.6, 2.3); oval(g, C.hole, 6.3, -1, 0.7); oval(g, C.hole, 6.3, 1, 0.7); },
  // Folded small. You can still read some of the names.
  bird0(g) { for (const d of [-1, 1]) { poly(g, "#3a2413", [[5, 0], [-7, d * 14], [-5, d * 4], [-9, d]]); poly(g, d < 0 ? "#f4e8c4" : "#d3bf8d", [[4, 0], [-6, d * 12], [-4, d * 3.5], [-7, 0]]); line(g, "#7a5a3a", 0.8, [-1, d * 4], [-4, d * 8.5]); line(g, "#7a5a3a", 0.8, [1, d * 3], [-2, d * 7]); } poly(g, "#3a2413", [[14, 0], [4, -3.4], [-14, 0], [4, 3.4]]); poly(g, "#fff6da", [[12, 0], [4, -2], [-11, 0], [4, 2]]); oval(g, C.blood, 7, 0, 1.4); },
  bird1(g) { for (const d of [-1, 1]) { poly(g, "#3a2413", [[5, 0], [-3, d * 7.5], [-6, d * 3], [-9, d]]); poly(g, d < 0 ? "#f4e8c4" : "#d3bf8d", [[4, 0], [-3, d * 6], [-5, d * 2.5], [-7, 0]]); line(g, "#7a5a3a", 0.8, [0, d * 2.4], [-3, d * 4.6]); } poly(g, "#3a2413", [[14, 0], [4, -3.4], [-14, 0], [4, 3.4]]); poly(g, "#fff6da", [[12, 0], [4, -2], [-11, 0], [4, 2]]); oval(g, C.blood, 7, 0, 1.4); },
  candle(g) { candle(g, 0, 9, 15, 6); },
  censer(g) { flame(g, -3, -14, 8, -1); flame(g, 4, -14, 7, 1); blob(g, C.brassDark, [[-14, -2], [-11, -13], [0, -17], [11, -13], [14, -2], [9, 9], [0, 13], [-9, 9]]); blob(g, C.brass, [[0, 10], [2, -14], [9, -11], [12, -2], [8, 7]]); line(g, C.brassDark, 2.4, [-14, -3], [14, -3]); line(g, C.brassLight, 1, [-12, -4.5], [12, -4.5]); oval(g, C.hole, -4.5, 3, 2.4, 2.9); oval(g, C.hole, 4.5, 3, 2.4, 2.9); oval(g, "#f08a2c", -4.5, 3.5, 1.3, 1.6); oval(g, "#f08a2c", 4.5, 3.5, 1.3, 1.6); teeth(g, -5, 7.5, 5, 7.5, 4, 2.6, 0.9); },
  trap(g) { oval(g, "#0d0806", 0, 0, 20, 10); oval(g, C.ironDark, 0, 0, 18.5, 8.8); oval(g, "#1b130d", 0, 0, 15, 6.3); oval(g, C.raw, 0, 0, 5, 2.4); oval(g, C.rawDark, 0.8, 0.4, 3, 1.3); for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU, x = Math.cos(q) * 17, y = Math.sin(q) * 7.6; poly(g, C.tooth, [[x - 2, y + 1], [x + 2, y + 1], [x * 0.92, y - 8]]); } line(g, C.iron, 2, [17, 1], [23, 4]); oval(g, C.iron, 23, 4, 2); },
  trapshut(g) { oval(g, "#0d0806", 0, 0, 20, 8); for (const d of [-1, 1]) curve(g, C.ironDark, 4, [-18, 0], [d * 2 - 4, -20 + d], [18, 0]); curve(g, C.iron, 1.4, [-17, -1], [0, -20], [17, -1]); for (let i = 0; i < 7; i++) poly(g, C.tooth, [[-13 + i * 4.3 - 1.8, -5 - Math.sin((i + 0.5) / 7 * 3.14) * 5], [-13 + i * 4.3 + 1.8, -5 - Math.sin((i + 0.5) / 7 * 3.14) * 5], [-13 + i * 4.3, -13 - Math.sin((i + 0.5) / 7 * 3.14) * 5]]); for (let i = 0; i < 6; i++) poly(g, C.linen, [[-11 + i * 4.3 - 1.8, -3], [-11 + i * 4.3 + 1.8, -3], [-11 + i * 4.3, -11]]); blob(g, C.blood, [[-8, -3], [0, -6], [8, -3], [10, 3], [-9, 3]]); },
  // Red, so it is never mistaken for something to pick up.
  waxball(g) { blob(g, "#7a150c", [[-15, 0], [-6, -9], [6, -9], [12, 0], [6, 9], [-6, 9]]); blob(g, "#c9341c", [[-8, 0], [-3, -7], [6, -7], [10, 0], [6, 7], [-3, 7]]); oval(g, C.hole, 0, -2.5, 1.7, 2.2); oval(g, C.hole, 5.5, -2.5, 1.6, 2.2); oval(g, C.hole, 2.8, 3.6, 2.2, 2.8); line(g, "#ffb08a", 1.6, [5, -7], [9, -3]); },
};

/* Places worth walking to -------------------------------------------------- */
export const sites = {
  grave(g) {
    blob(g, "#1c120b", [[-38, 8], [-30, -8], [0, -13], [32, -8], [38, 8], [0, 18]]); blob(g, "#4a3622", [[-32, 5], [-22, -9], [2, -13], [26, -7], [32, 5], [0, 13]]); for (let i = 0; i < 16; i++) oval(g, i % 2 ? "#6b5030" : "#2a1c11", Math.sin(i * 2.4) * 27, Math.cos(i * 1.7) * 8, 3.4, 2);
    blob(g, "#26231f", [[-17, -10], [-18, -44], [-8, -57], [9, -57], [18, -44], [17, -10]]); blob(g, "#6a6358", [[-13, -12], [-13, -43], [-6, -52], [8, -52], [13, -43], [12, -12]]); skull(g, 0, -36, 1); line(g, "#3a352e", 1.6, [-8, -24], [8, -24]); line(g, "#3a352e", 1.6, [-6, -19], [6, -19]);
    limb(g, C.skinMid, [[14, 6], [19, -7]], 5, 3.6); for (let i = 0; i < 4; i++) line(g, C.skinMid, 2.6, [18 + i * 1.6, -7], [14 + i * 4.4, -17 + Math.abs(i - 1.5) * 2]);
    line(g, INK, 5, [30, -40], [35, 4]); line(g, C.wood, 3, [30, -40], [35, 4]); blob(g, C.ironDark, [[29, 0], [41, -2], [42, 13], [36, 18], [31, 13]]);
  },
  bell(g) {
    for (const x of [-27, 27]) { line(g, INK, 8, [x, 10], [x * 0.72, -62]); line(g, C.wood, 5, [x, 9], [x * 0.72, -61]); }
    line(g, INK, 9, [-28, -61], [28, -61]); line(g, C.woodDark, 6, [-28, -61], [28, -61]);
    blob(g, C.brassDark, [[-25, -8], [-15, -22], [-13, -46], [0, -57], [13, -46], [15, -22], [25, -8]]); blob(g, C.brass, [[-4, -10], [-1, -24], [0, -51], [9, -44], [11, -22], [18, -10]]); line(g, C.brassLight, 1.8, [8, -20], [6, -42]);
    blob(g, C.hole, [[-12, -12], [-8, -29], [8, -29], [12, -12], [0, -7]]); teeth(g, -8, -27, 8, -27, 6, 5, 1); teeth(g, 9, -12, -9, -12, 6, 5, 1); oval(g, C.raw, 0, -5, 4.5, 6);
    curve(g, C.linenMid, 2, [16, -58], [22, -30], [19, 2]); oval(g, C.linenMid, 19, 4, 3, 4);
  },
  shrine(g) {
    blob(g, "#1a1712", [[-32, 10], [-29, -4], [29, -4], [32, 10], [0, 15]]); poly(g, "#5d564b", [[-27, 7], [-24, -6], [24, -6], [27, 7]]);
    blob(g, C.waxDark, [[-20, -2], [-17, -34], [-11, -56], [0, -64], [11, -56], [17, -34], [20, -2]]); blob(g, C.wax, [[-8, -4], [-7, -36], [0, -59], [9, -52], [13, -32], [14, -4]]);
    pressedFace(g, 0, -44, 1.5, 0, 1); limb(g, C.waxMid, [[-14, -26], [-4, -18]], 6, 4.4); limb(g, C.wax, [[14, -26], [4, -18]], 6, 4.4); blob(g, C.hole, [[-9, -18], [9, -18], [6, -10], [-6, -10]]); oval(g, C.blood, 0, -17, 8, 2.4);
    for (const [x, y, h] of [[-26, -2, 13], [-19, 5, 9], [19, 5, 10], [26, -2, 14]]) candle(g, x, y, h, 5);
  },
};

/* Things that turn up for a minute and go again --------------------------- */
export const acts = {
  // One of the forty. Somebody has been round and put it out.
  lamp(g) { lamppost(g, false); },
  lamplit(g) { lamppost(g, true); },
  // From the works, loaded past the boards. It has no horse, and nobody has remarked on it. Faces right.
  cart(g, { p = 0 } = {}) {
    for (const x of [-30, 27]) { wheel(g, x + 5, -15, 14, p, "#120b07", "#2a1a10"); }
    line(g, C.woodDark, 6, [38, -20], [70, -10]); line(g, C.wood, 2.4, [38, -21], [69, -11.4]); line(g, C.woodDark, 5, [66, -18], [71, -2]);
    // Under the sheet, and not quite under it.
    for (const [x, y, a] of [[-34, -56, -2.2], [-6, -66, -1.5], [22, -58, -1]]) { limb(g, C.skinMid, [[x, y + 14], [x, y]], 6, 4.4); hand(g, C.skin, x, y, a, 12, 4, 0.8, 1.8); }
    blob(g, C.waxDark, [[-46, -30], [-42, -54], [-24, -62], [-8, -56], [6, -66], [26, -58], [42, -50], [46, -30]]); blob(g, C.wax, [[-30, -34], [-26, -52], [-10, -52], [4, -60], [24, -53], [38, -46], [40, -33]]);
    pressedFace(g, -16, -44, 1.15, -0.2, 1); pressedFace(g, 20, -44, 1.25, 0.18, 1);
    poly(g, C.linenDark, [[-48, -36], [-44, -58], [-28, -64], [-30, -46], [-36, -34]]); curve(g, C.linenMid, 1.6, [-45, -56], [-36, -58], [-31, -46]);
    poly(g, C.woodDark, [[-50, -36], [48, -36], [43, -14], [-45, -14]]); poly(g, C.wood, [[-46, -34], [45, -34], [43, -27], [-45, -27]]); poly(g, "#4a301c", [[-45, -25], [43, -25], [41, -17], [-43, -17]]);
    for (const x of [-44, -14, 14, 40]) { g.fillStyle = C.ironDark; g.fillRect(x - 2, -38, 5, 25); g.fillStyle = C.iron; g.fillRect(x + 1, -37, 1.4, 22); }
    // It has been running over for miles.
    for (const [x, l] of [[-38, 26], [-24, 14], [-4, 30], [10, 17], [30, 24]]) { limb(g, C.waxDark, [[x, -36], [x, -36 + l]], 5, 4); limb(g, C.wax, [[x + 1, -36], [x + 1, -37 + l]], 2.2, 2); oval(g, C.wax, x + 0.4, -35 + l, 2.8, 4); }
    for (const x of [-30, 27]) wheel(g, x, -13, 15, p, C.woodDark, "#8a6038");
    curve(g, C.iron, 1.8, [44, -36], [50, -44], [54, -40]); flame(g, 54, -30, 9, -2); g.fillStyle = "rgba(255,190,90,.35)"; g.fillRect(48, -40, 12, 14); for (const x of [48, 60]) line(g, C.ironDark, 1.6, [x, -41], [x, -26]); line(g, C.ironDark, 3, [47, -41], [61, -41]); line(g, C.ironDark, 3, [47, -25], [61, -25]);
  },
};
function wheel(g, x, y, r, p, rim, wood) {
  g.save(); g.translate(x, y); g.rotate(p); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; line(g, INK, 4, [-Math.cos(a) * r, -Math.sin(a) * r], [Math.cos(a) * r, Math.sin(a) * r]); line(g, wood, 2, [-Math.cos(a) * r, -Math.sin(a) * r], [Math.cos(a) * r, Math.sin(a) * r]); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = rim === C.woodDark ? C.wood : rim; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); oval(g, C.ironDark, 0, 0, 4); oval(g, C.iron, 1, -1, 1.8); g.restore();
}
function lamppost(g, lit) {
  blob(g, "#0f0b08", [[-14, 5], [-9, -5], [9, -5], [14, 5], [0, 9]]); poly(g, C.ironDark, [[-7, 0], [-4, -14], [4, -14], [7, 0]]); line(g, INK, 7, [0, -10], [0, -60]); line(g, C.ironDark, 5, [0, -10], [0, -60]); line(g, C.iron, 1.5, [1.4, -12], [1.4, -58]);
  line(g, C.ironDark, 3.4, [-11, -54], [11, -54]); for (const x of [-11, 11]) oval(g, C.iron, x, -54, 2.2);
  if (lit) { const f = g.createRadialGradient(0, -74, 1, 0, -74, 17); f.addColorStop(0, "#fffbe2"); f.addColorStop(0.45, "#ffd77e"); f.addColorStop(1, "#d98a34"); g.fillStyle = f; } else g.fillStyle = "#15100c";
  g.beginPath(); g.moveTo(-8, -61); g.lineTo(8, -61); g.lineTo(13, -84); g.lineTo(-13, -84); g.fill();
  if (lit) flame(g, 0, -63, 15); else { line(g, "#4b4338", 1, [-7, -80], [-3, -68]); line(g, C.waxDark, 5, [0, -62], [0, -68]); line(g, "#2b1a12", 1.4, [0, -68], [1.6, -73]); curve(g, "rgba(150,146,132,.6)", 1.6, [1.6, -74], [-2, -79], [3, -83]); }
  for (const [a, b] of [[-8, -13], [8, 13], [0, 0]]) line(g, C.ironDark, a ? 2.6 : 1.4, [a, -61], [b, -84]); poly(g, INK, [[-17, -83], [-6, -97], [6, -97], [17, -83]]); poly(g, C.iron, [[1, -85], [2, -95], [5, -95], [13, -85]]); line(g, C.ironDark, 3, [0, -97], [0, -102]); line(g, C.ironDark, 3.4, [-9, -61], [9, -61]);
}

/* The ground -------------------------------------------------------------- */
/** Trodden earth from tiled value noise: no two square feet alike, and no seam. */
/** A tile of ground that repeats without a seam. `look` recolours it and can lay a floor over the top. */
/** Patches of worse dark, on a different measure from the ground, so that the same yard never comes round twice. */
export function murk(size = 192) {
  const c = canvas(size, size), g = c.getContext("2d"), r = createRng(31);
  for (let i = 0; i < 26; i++) { const x = r.next() * size, y = r.next() * size, a = r.range(16, 46), dark = i % 3; for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, a), col = dark ? "6,4,5" : "190,160,110"; q.addColorStop(0, `rgba(${col},${dark ? 0.34 : 0.07})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x + ox - a, y + oy - a, a * 2, a * 2); } }
  return c;
}

export function groundTile(size, look = {}) {
  const { seed = 4, rgb = [92, 78, 56], blood: gore = 1, blades = 1500, grass = ["rgba(15,11,7,0.6)", "rgba(118,102,66,0.3)", "rgba(52,52,32,0.55)", "rgba(142,122,80,0.2)"], stones = 80, leaves = 26, cracks = 26, floor } = look;
  const c = canvas(size, size), g = c.getContext("2d"), r = createRng(seed), img = g.createImageData(size, size), d = img.data;
  const layers = [[4, 0.42], [9, 0.26], [23, 0.18], [64, 0.14]].map(([n, a]) => ({ n, a, v: Float32Array.from({ length: n * n }, () => r.next()) })), ease = (t) => t * t * (3 - 2 * t);
  const wet = { n: 6, v: Float32Array.from({ length: 36 }, () => r.next()) };
  const high = new Float32Array(size * size);
  const at = ({ n, v }, x, y) => { const fx = (x / size) * n, fy = (y / size) * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = ease(fx - ix), ty = ease(fy - iy), a = v[(iy % n) * n + (ix % n)], b = v[(iy % n) * n + ((ix + 1) % n)], e = v[((iy + 1) % n) * n + (ix % n)], f = v[((iy + 1) % n) * n + ((ix + 1) % n)]; return a + (b - a) * tx + (e - a) * ty + (a - b - e + f) * tx * ty; };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let v = 0; for (const l of layers) v += at(l, x, y) * l.a; high[y * size + x] = v; const m = at(wet, x, y), k = 0.42 + v * 0.95 + (r.next() - 0.5) * 0.09, blood = Math.min(0.44, Math.max(0, m * 0.72 + at(layers[2], x, y) * 0.17 + at(layers[3], x, y) * 0.19 - 0.76) * 3) * Math.min(1.25, gore) * 0.3, i = (y * size + x) * 4; d[i] = rgb[0] * k * (1 - blood * 0.62); d[i + 1] = rgb[1] * k * Math.max(0.2, 1 - blood * 1.6); d[i + 2] = rgb[2] * k * Math.max(0.2, 1 - blood * 1.4); d[i + 3] = 255; }
  // The lie of the land: every rise catches a little light on one side and loses it on the other.
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = high[y * size + x], e = high[y * size + ((x + 3) % size)], s = high[((y + 3) % size) * size + x], k = 1 + Math.max(-0.3, Math.min(0.24, (v - e) * 1.5 + (s - v) * 1.1)), i = (y * size + x) * 4; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  g.putImageData(img, 0, 0);
  const wrap = (x, y, m, fn) => { for (const ox of [0, x < m ? size : x > size - m ? -size : null]) for (const oy of [0, y < m ? size : y > size - m ? -size : null]) if (ox !== null && oy !== null) fn(x + ox, y + oy); };
  floor?.(g, r, size, wrap);
  for (let i = 0; i < cracks; i++) { const x = r.next() * size, y = r.next() * size, pts = [[0, 0]]; let a = r.next() * TAU; for (let k = 0; k < 6; k++) { a += r.range(-0.8, 0.8); pts.push([pts[k][0] + Math.cos(a) * 11, pts[k][1] + Math.sin(a) * 8]); } wrap(x, y, 70, (u, v) => { line(g, "rgba(12,7,4,0.55)", 1.3, ...pts.map(([p, q]) => [u + p, v + q])); line(g, "rgba(160,136,92,0.13)", 0.8, ...pts.map(([p, q]) => [u + p + 1, v + q + 1.2])); }); }
  for (let i = 0; i < blades; i++) { const x = r.next() * size, y = r.next() * size, h = r.range(3, 10), l = r.range(-5, 5), col = r.pick(grass); wrap(x, y, 14, (u, v) => curve(g, col, 1, [u, v], [u + l * 0.2, v - h * 0.7], [u + l, v - h])); }
  for (let i = 0; i < stones; i++) { const x = r.next() * size, y = r.next() * size, a = r.range(1.4, 4.4); wrap(x, y, 8, (u, v) => { oval(g, "rgba(8,5,4,0.7)", u - 0.8, v + 1.3, a * 1.1, a * 0.75); oval(g, "#5a5142", u, v, a, a * 0.66); oval(g, "#7b705a", u + a * 0.25, v - a * 0.2, a * 0.4, a * 0.22); }); }
  for (let i = 0; i < leaves; i++) { const x = r.next() * size, y = r.next() * size, a = r.next() * TAU; wrap(x, y, 10, (u, v) => { oval(g, r.chance(0.5) ? "#3b2415" : "#4a2f18", u, v, 4, 1.8, a); line(g, "#1d120b", 0.6, [u - Math.cos(a) * 4, v - Math.sin(a) * 4], [u + Math.cos(a) * 4, v + Math.sin(a) * 4]); }); }
  // Tallow, wherever somebody stood too long with a candle. It never quite washes out.
  for (let i = 0; i < 4; i++) {
    const x = r.next() * size, y = r.next() * size, n = r.range(5, 12), q = r.next() * 9, stub = i % 3 === 0, pts = Array.from({ length: 9 }, (_, k) => { const b = (k / 9) * TAU, l = n * (1 + Math.sin(b * 3 + q) * 0.28); return [Math.cos(b) * l * 1.4, Math.sin(b) * l * 0.72]; });
    wrap(x, y, 30, (u, v) => { g.globalAlpha = 0.34; blob(g, "#1a100a", pts.map(([p, o]) => [u + p * 1.08, v + o * 1.1 + 1.2])); g.globalAlpha = 0.3; blob(g, C.waxMid, pts.map(([p, o]) => [u + p, v + o])); g.globalAlpha = 0.26; blob(g, C.wax, pts.map(([p, o]) => [u + p * 0.6 + 1.5, v + o * 0.55 - 0.8])); g.globalAlpha = 0.75; if (stub) candle(g, u, v, 4 + n * 0.3, 3.4, false); g.globalAlpha = 1; });
  }
  for (let i = 0; i < 3; i++) { const x = r.next() * size, y = r.next() * size, a = r.next() * 3; wrap(x, y, 14, (u, v) => bone(g, u, v, a, 11, 1.7)); }
  return c;
}
