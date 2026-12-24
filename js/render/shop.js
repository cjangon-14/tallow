/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Inside the Chandlery: Amos Candler, his counter, and what hangs from the ceiling. Drawn once for each colour of lamp. */
import { createRng } from "../engine/rng.js";
import { TAU, C, canvas, blob, poly, oval, line, curve, limb, hand, candle, pressedFace, finish } from "./draw.js";
import { bone, skull } from "./scenery.js";
import { keeper } from "./keepers.js";

export const SHOP = { w: 1000, h: 340 };
/** The part of the window with a face in it. */
export const SHOPGLASS = { x: 599, y: 85, w: 90, h: 56.25 };
/** Where the flames go, as shares of the picture, so that the page can make them move. */
export const shopFlames = [[0.076, 0.6], [0.118, 0.665], [0.925, 0.62], [0.4, 0.094, 0.8], [0.411, 0.118, 0.7], [0.5, 0.085, 0.8], [0.472, 0.248, 0.62]];
/** And his good eye, which follows whoever is in the shop. */
export const shopEye = [0.4335, 0.267];

const done = new Map();
/** `owed`: Judith is in the shop. `given`: her father is not wearing her ribbon any more. */
export function drawShop(rgb, owed, given = false) {
  const key = `${rgb}|${owed}|${given}`;
  if (!done.has(key)) { done.clear(); done.set(key, paint(rgb, owed, given)); }
  return done.get(key);
}

/** Judith, on this side of the counter, looking up at him. */
export function drawVisitor(g) {
  const k = 1.6, z = 3.5, c = canvas(300 * k, 330 * k), a = c.getContext("2d"); a.scale(k, k); a.translate(150, 322); a.scale(z, z); keeper("judith")(a, { p: 0.6, idle: true });
  g.drawImage(finish(c, k, 0.8, 0), 262 - 150, 54, 300, 330);
}

function paint(rgb, owed, given) {
  const { w, h } = SHOP, k = 1.6, c = canvas(w * k, h * k), g = c.getContext("2d"), r = createRng(77);
  g.scale(k, k);
  // Boards, black with years of smoke.
  g.fillStyle = "#1a100a"; g.fillRect(0, 0, w, h);
  for (let x = -6; x < w; x += 38) { g.fillStyle = ["#24170e", "#1f140c", "#2a1b10"][r.int(3)]; g.fillRect(x, 0, 36, h); for (let i = 0; i < 3; i++) curve(g, "rgba(0,0,0,.35)", 1, [x + r.range(4, 32), 0], [x + r.range(4, 32), h * 0.5], [x + r.range(4, 32), h]); }
  const inked = (draw) => { const l = canvas(w * k, h * k), a = l.getContext("2d"); a.scale(k, k); draw(a); g.drawImage(finish(l, k, 0.5, 0), 0, 0, w, h); };
  g.fillStyle = "rgba(0,0,0,.45)"; for (const [x, y, z] of [[26, 92, 262], [26, 176, 262], [716, 92, 258], [716, 176, 258]]) g.fillRect(x, y - 58, z, 58);
  inked((g) => {
  shelf(g, r, 26, 92, 262); shelf(g, r, 26, 176, 262, true); shelf(g, r, 716, 92, 258, true); shelf(g, r, 716, 176, 258);
  window_(g);
  // Dipped in pairs, and hung up to harden. They are not all candles.
  line(g, C.woodDark, 7, [0, 12], [w, 9]); line(g, C.woodLight, 1.2, [0, 9], [w, 6]);
  for (let x = 18; x < w; x += r.range(15, 26)) {
    if (x > 405 && x < 600) continue;
    const l = r.range(26, 58), n = r.next(); line(g, C.linenDark, 1, [x, 9], [x, 20]);
    if (n < 0.13) { limb(g, C.skinMid, [[x, 20], [x + 1, 20 + l]], 6, 5); hand(g, C.skin, x + 1, 20 + l, Math.PI / 2, 13, 4, 0.8, 1.7); }
    else { limb(g, C.waxDark, [[x, 20], [x, 20 + l]], 7.4, 8.4); limb(g, C.wax, [[x + 1, 21], [x + 1, 18 + l]], 3.4, 4); if (n > 0.86) pressedFace(g, x, 12 + l, 0.62, 0, 1); }
  }
  });
  chandler(g, k, given);
  // The counter, cut by a great many knives.
  g.fillStyle = "#160c06"; g.fillRect(0, 262, w, h); g.fillStyle = C.wood; g.fillRect(0, 250, w, 19); g.fillStyle = C.woodLight; g.fillRect(0, 250, w, 3); g.fillStyle = "#1c110a"; g.fillRect(0, 269, w, 5);
  for (let x = 8; x < w; x += 124) { g.fillStyle = "#2b1b10"; g.fillRect(x, 280, 112, 70); g.strokeStyle = "#4a301c"; g.lineWidth = 1.5; g.strokeRect(x + 5, 285, 102, 60); }
  for (let i = 0; i < 46; i++) { const x = r.next() * w; line(g, "rgba(20,8,3,.55)", 1, [x, 254 + r.next() * 11], [x + r.range(-16, 16), 254 + r.next() * 11]); }
  for (const x of [148, 610, 868]) { oval(g, "rgba(90,14,8,.55)", x, 259, 24, 4); curve(g, "rgba(90,14,8,.6)", 3, [x + 8, 262], [x + 9, 276], [x + 8, 292]); }
  inked((g) => {
  scales(g, 238, 250); candle(g, 76, 252, 46, 9, false); candle(g, 118, 252, 24, 8, false); candle(g, 925, 252, 38, 9, false);
  // The book he writes in. He has never once had to look anything up.
  poly(g, "#3a120c", [[640, 254], [648, 236], [746, 236], [756, 254]]); poly(g, C.linen, [[646, 251], [653, 238], [697, 240], [696, 252]]); poly(g, "#cbb98f", [[698, 252], [699, 240], [742, 238], [750, 251]]); for (let i = 0; i < 4; i++) { line(g, "#5b3a20", 1, [656 + i, 241 + i * 2.6], [690, 242 + i * 2.6]); line(g, "#5b3a20", 1, [704, 242 + i * 2.6], [738 - i * 4, 241 + i * 2.6]); }
  lamp(g, 810, 251, rgb);
  if (owed) { cup(g, 604, 251); cup(g, 628, 252); } else cup(g, 616, 252);
  });
  // His light, and then yours.
  g.globalCompositeOperation = "lighter";
  for (const [x, y, z, [a, b, d], s] of [[95, 200, 230, [255, 160, 70], 0.34], [925, 205, 200, [255, 160, 70], 0.3], [480, 160, 240, [255, 150, 70], 0.16], [810, 214, 250, rgb, 0.36]]) { const f = g.createRadialGradient(x, y, 4, x, y, z); f.addColorStop(0, `rgba(${a},${b},${d},${s})`); f.addColorStop(0.45, `rgba(${a},${b},${d},${s * 0.3})`); f.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = f; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = "source-over";
  const v = g.createRadialGradient(w / 2, h * 0.55, h * 0.5, w / 2, h * 0.5, w * 0.62); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(3,1,0,.86)"); g.fillStyle = v; g.fillRect(0, 0, w, h);
  return c;
}

function shelf(g, r, x, y, w, odd) {
  for (let q = x + 14; q < x + w - 12;) {
    const n = r.int(odd ? 7 : 5), m = q + 10;
    if (n < 2) { const l = r.range(16, 40); candle(g, m, y, l, r.range(4, 7), false); q += 20; }
    else if (n === 2) { g.fillStyle = "rgba(150,140,104,.55)"; g.fillRect(m - 10, y - 30, 22, 30); g.fillStyle = r.chance(0.5) ? "#b08a3a" : "#7c2a1c"; g.fillRect(m - 8, y - 20, 18, 18); oval(g, C.tooth, m + 1, y - 11, 4.6); oval(g, C.hole, m + 2, y - 11, 1.9); g.fillStyle = C.woodDark; g.fillRect(m - 11, y - 34, 24, 5); q += 32; }
    else if (n === 3) { for (let i = 0; i < 3; i++) { g.fillStyle = ["#4a1a14", "#2f3a30", "#5a4526"][i]; g.fillRect(m - 9 + i * 7, y - 34 + i * 3, 6.4, 34 - i * 3); g.fillStyle = C.brass; g.fillRect(m - 8 + i * 7, y - 28 + i * 3, 4.4, 1.5); } q += 30; }
    else if (n === 4) { blob(g, C.ironDark, [[m - 12, y - 4], [m - 11, y - 20], [m + 11, y - 20], [m + 12, y - 4], [m, y + 1]]); blob(g, C.iron, [[m, y - 5], [m + 1, y - 18], [m + 9, y - 18], [m + 10, y - 5]]); q += 32; }
    else if (n === 5) { skull(g, m, y - 6, 1.05, 0.1); q += 28; }
    else { bone(g, m, y - 6, 1.35, 22); bone(g, m + 7, y - 5, 1.8, 20); q += 26; }
  }
  g.fillStyle = "#0c0603"; g.fillRect(x - 6, y + 6, w + 12, 4); g.fillStyle = C.wood; g.fillRect(x - 6, y, w + 12, 7); g.fillStyle = C.woodLight; g.fillRect(x - 6, y, w + 12, 1.6);
  for (const e of [x + 10, x + w - 16]) poly(g, C.ironDark, [[e, y + 7], [e + 6, y + 7], [e + 3, y + 22]]);
}

/** There is somebody at the window. There usually is. */
function window_(g) {
  g.fillStyle = "#0a0503"; g.fillRect(596, 52, 96, 112); g.fillStyle = "#0b1517"; g.fillRect(602, 58, 84, 100);
  blob(g, "#26302e", [[622, 158], [626, 118], [636, 98], [650, 98], [662, 118], [668, 158]]); blob(g, "#59625a", [[633, 126], [633, 106], [643, 97], [654, 106], [653, 126], [643, 136]]); oval(g, "#060808", 638.5, 113, 3, 3.8); oval(g, "#060808", 648.5, 113, 3, 3.8); oval(g, "#060808", 643.5, 126, 3, 5.4);
  hand(g, "#59625a", 668, 140, -1.3, 15, 4, 0.9, 2); g.fillStyle = C.woodDark; g.fillRect(641, 56, 5, 104); g.fillRect(600, 104, 88, 5); g.strokeStyle = C.wood; g.lineWidth = 6; g.strokeRect(599, 55, 90, 106);
}

/** Amos Candler. A big, kind man. He has asked after your family. */
function chandler(g, k, given) {
  const c = canvas(320 * k, 268 * k), a = c.getContext("2d"); a.scale(k, k); a.translate(160, 4); amos(a, given);
  g.drawImage(finish(c, k, 1.5, 0), 452 - 160, -4, 320, 268);
}
const glow = (g, x, y, r, ...cols) => { const f = g.createRadialGradient(x, y, 0, x, y, r); cols.forEach((c, i) => f.addColorStop(i / (cols.length - 1), c)); return f; };
/** A shape, and then things painted on it that stop at its edge. */
function mass(g, fill, pts, on) { blob(g, fill, pts); if (!on) return; g.save(); g.clip(); on(); g.restore(); }

function amos(g, given) {
  // A shirt that was white for his wedding.
  mass(g, glow(g, 6, 176, 128, "#a89878", "#7a6b51", "#3b3021"), [[-122, 268], [-120, 206], [-104, 160], [-62, 138], [0, 130], [62, 138], [104, 160], [120, 206], [122, 268]], () => {
    for (let x = -112; x < 116; x += 13) curve(g, "rgba(58,40,24,.4)", 1.7, [x * 0.62, 132], [x * 0.94, 176], [x, 268]);
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) curve(g, "rgba(30,18,10,.45)", 3, [d * (64 + i * 9), 152 + i * 7], [d * (74 + i * 8), 184 + i * 6], [d * (66 + i * 12), 214 + i * 8]);
  });
  // The leather has soaked up more than wax.
  mass(g, glow(g, 8, 184, 92, "#7a4c2c", "#4e2e1a", "#25140b"), [[-62, 270], [-58, 196], [-44, 158], [-34, 150], [34, 150], [46, 158], [60, 196], [64, 270]], () => {
    for (const [x, y, a, b, q] of [[-26, 206, 20, 12, 0.5], [18, 232, 28, 15, -0.2], [36, 190, 9, 6, 0.4]]) { oval(g, "rgba(70,10,6,.62)", x, y, a, b, q); oval(g, "rgba(112,22,14,.5)", x + 3, y - 2, a * 0.6, b * 0.5, q); }
    for (const x of [-20, -14, 26]) curve(g, "rgba(84,12,8,.7)", 2.4, [x, 210], [x + 1, 232], [x - 1, 262]);
    for (const [x, l] of [[-46, 40], [-38, 62], [8, 24], [50, 44]]) { line(g, C.waxDark, 5, [x, 152], [x + 1, 152 + l]); line(g, C.wax, 2, [x + 1, 152], [x + 2, 150 + l]); oval(g, C.wax, x + 1, 153 + l, 3, 4.4); }
    for (const q of [[-50, 176, -40, 240], [44, 170, 52, 230], [-8, 168, 2, 250]]) curve(g, "rgba(16,7,3,.6)", 2, [q[0], q[1]], [q[0] + 8, (q[1] + q[3]) / 2], [q[2], q[3]]);
  });
  curve(g, "rgba(190,146,92,.65)", 1.1, [-41, 160], [-54, 198], [-58, 264]); curve(g, "rgba(190,146,92,.65)", 1.1, [43, 160], [56, 198], [60, 264]);
  // The pocket: trimmers, a ladle, and a comb with some hair still in it.
  line(g, C.ironDark, 5, [-14, 206], [-20, 180]); line(g, C.iron, 2, [-13, 206], [-19, 181]); for (const x of [-25, -14]) { g.strokeStyle = C.iron; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 174, 5, 7, x < -20 ? -0.4 : 0.3, 0, TAU); g.stroke(); }
  line(g, C.woodDark, 6, [4, 208], [6, 172]); line(g, C.woodLight, 2, [5, 206], [7, 173]); poly(g, C.tooth, [[13, 206], [13, 184], [28, 184], [28, 206]]); for (let x = 15; x < 28; x += 3) line(g, "#4a3420", 1, [x, 190], [x, 206]); curve(g, "#120c09", 1.1, [14, 190], [24, 196], [31, 186], [36, 200]); curve(g, "#120c09", 1, [16, 194], [28, 192], [30, 204]);
  poly(g, "#3a2113", [[-32, 200], [34, 200], [30, 238], [-28, 238]]); poly(g, "#5a3620", [[-28, 204], [30, 204], [28, 212], [-26, 212]]); for (let x = -28; x < 32; x += 5) line(g, "#a8804c", 1, [x, 202.6], [x + 2.4, 202.6]);
  for (const d of [-1, 1]) { poly(g, "#3a2113", [[d * 34, 156], [d * 44, 160], [d * 42, 134], [d * 30, 134]]); oval(g, C.brass, d * 38, 160, 4.4); oval(g, C.brassLight, d * 38 + 1, 159, 1.8); }
  // Hers. She had two, and she was wearing the other.
  if (!given) for (const d of [-1, 1]) { poly(g, "#a8905c", [[46, 180], [46 + d * 14, 172], [46 + d * 13, 189]]); poly(g, "#e6d3a0", [[46, 179], [46 + d * 11, 174.6], [46 + d * 9, 183]]); poly(g, d < 0 ? "#c9b27c" : "#a8905c", [[46, 181], [46 + d * 8, 199], [46 + d * 2, 197]]); } if (!given) oval(g, "#f0e0b4", 46, 180, 3.4, 3);
  // No neck to speak of. A neckerchief instead.
  blob(g, "#2c0d09", [[-46, 146], [-34, 128], [34, 128], [46, 146], [22, 160], [0, 166], [-22, 160]]); blob(g, "#6a2016", [[-38, 145], [-26, 134], [30, 134], [40, 146], [18, 156], [2, 160], [-18, 154]]); poly(g, "#55180f", [[-4, 154], [8, 154], [20, 178], [6, 172], [-6, 182]]); for (const [x, y] of [[-26, 144], [-12, 151], [14, 151], [28, 144]]) oval(g, C.linen, x, y, 1.6);
  head(g);
  // One hand flat on the counter, dipped to the second knuckle. He says it keeps them warm.
  arm(g, [[-100, 168], [-126, 214], [-84, 249]]); const flat = [[-58, 238], [-50, 244], [-50, 251], [-58, 257], [-70, 259]];
  blob(g, C.skinDark, [[-92, 260], [-90, 238], [-74, 234], [-62, 240], [-62, 256], [-76, 262]]); blob(g, glow(g, -74, 242, 20, "#d3b68f", "#a0805f", "#6a5040"), [[-88, 256], [-86, 240], [-74, 237], [-64, 242], [-65, 254], [-76, 258]]);
  flat.forEach(([x, y], i) => { const from = [-74 + i * 1.4, 242 + i * 3.4]; limb(g, C.skinDark, [from, [x, y]], 9, 7.6); limb(g, "#b89872", [[from[0], from[1] - 1.4], [x, y - 1.4]], 5, 4); const t = [x + 10 - i * 1.2, y + 2 + i * 0.4]; limb(g, C.waxDark, [[x - 1, y], t], 8.6, 8); limb(g, C.wax, [[x, y - 1.4], [t[0], t[1] - 1.4]], 4.6, 4); oval(g, "#fff3c8", t[0] + 1, t[1] - 2, 1.8, 1.1); });
  // And one holding up tonight's. Fresh this morning.
  arm(g, [[100, 168], [131, 216], [92, 206]]); for (const [x, l, face] of [[70, 40, 1], [86, 34, 0]]) { curve(g, C.linen, 1.6, [84, 200], [x + 2, 200], [x, 212]); limb(g, C.waxDark, [[x, 214], [x, 214 + l]], 12, 14); limb(g, C.waxMid, [[x + 1, 214], [x + 1, 213 + l]], 8, 9.6); limb(g, C.wax, [[x + 2.6, 215], [x + 2.8, 211 + l]], 3.4, 4); if (face) pressedFace(g, x + 0.6, 232, 0.94, 0.06, 1); oval(g, C.wax, x, 222 + l, 2.6, 4); }
  blob(g, C.skinDark, [[78, 210], [76, 196], [88, 188], [104, 194], [106, 210], [92, 216]]); blob(g, glow(g, 90, 198, 18, "#d3b68f", "#a0805f", "#6a5040"), [[80, 208], [79, 197], [89, 191], [101, 196], [102, 208], [92, 212]]); for (let i = 0; i < 4; i++) { const y = 194 + i * 5.4; limb(g, C.skinDark, [[94, y], [79 - i, y + 1]], 7.4, 6.4); limb(g, "#c3a37c", [[93, y - 1], [79 - i, y]], 4, 3.4); oval(g, C.wax, 76 - i, y + 0.6, 3.6, 3); }
}

/** Rolled sleeve, and a forearm that lifts kettles of fat. */
function arm(g, [a, b, c]) {
  const d = Math.sign(a[0]);
  limb(g, "#2b2117", [a, b], 48, 38); limb(g, "#6f6149", [[a[0] - d * 3, a[1]], [b[0] - d * 3, b[1] - 4]], 34, 25); limb(g, "#95866a", [[a[0] - d * 7, a[1] + 2], [b[0] - d * 8, b[1] - 10]], 14, 10); for (let i = 0; i < 3; i++) curve(g, "rgba(34,22,12,.55)", 2.4, [a[0] + d * 12, a[1] + 12 + i * 12], [a[0] - d * 4, a[1] + 18 + i * 12], [a[0] - d * 14, a[1] + 12 + i * 13]);
  limb(g, C.skinDark, [b, c], 31, 21); limb(g, "#a98a68", [[b[0] - d * 2, b[1] - 3], [c[0], c[1] - 3]], 21, 14); limb(g, "#cdb08a", [[b[0] - d * 5, b[1] - 7], [c[0], c[1] - 6]], 8, 5);
  for (const k of [0.3, 0.52, 0.74]) { const x = b[0] + (c[0] - b[0]) * k, y = b[1] + (c[1] - b[1]) * k; oval(g, "rgba(122,44,30,.62)", x, y + 2, 6 - k * 3, 2.6, 0.5); for (let i = 0; i < 4; i++) line(g, "rgba(50,34,24,.6)", 0.8, [x - 5 + i * 3, y - 6], [x - 7 + i * 3, y - 1]); }
  line(g, "#4b3f2d", 13, [b[0] - 11, b[1] - 9 * d * Math.sign(c[1] - b[1] || 1) - 2], [b[0] + 11, b[1] + 6 * d * Math.sign(c[1] - b[1] || 1) - 2]); line(g, "#8d7e62", 4.4, [b[0] - 11, b[1] - 9 * d * Math.sign(c[1] - b[1] || 1) - 4], [b[0] + 10, b[1] + 6 * d * Math.sign(c[1] - b[1] || 1) - 4]);
}

function head(g) {
  for (const d of [-1, 1]) { blob(g, "#7d5f48", [[d * 42, 78], [d * 58, 72], [d * 61, 92], [d * 52, 106], [d * 42, 104]]); curve(g, "#4b2f22", 2.6, [d * 47, 82], [d * 55, 82], [d * 52, 98]); }
  mass(g, glow(g, -8, 100, 62, "#dcbd94", "#b3916d", "#6d503d", "#46302a"), [[-38, 56], [-47, 84], [-55, 114], [-45, 142], [-22, 155], [0, 158], [22, 155], [45, 142], [55, 114], [47, 84], [38, 56], [0, 44]], () => {
    for (const d of [-1, 1]) { oval(g, "rgba(150,44,26,.34)", d * 30, 110, 15, 11); for (let i = 0; i < 6; i++) curve(g, "rgba(128,30,20,.5)", 0.8, [d * (22 + i * 3), 104 + (i % 3) * 4], [d * (26 + i * 3), 108 + (i % 2) * 3], [d * (25 + i * 3.4), 114]); curve(g, "rgba(54,30,20,.7)", 2.6, [d * 13, 104], [d * 30, 112], [d * 37, 132]); }
    curve(g, "rgba(48,26,18,.8)", 3.4, [-36, 143], [0, 156], [36, 143]); for (const y of [62, 67.5, 73]) curve(g, "rgba(70,42,28,.6)", 1.7, [-28, y + 2], [-12, y - 2], [0, y + 1.6], [14, y - 2], [28, y + 2]);
  });
  // Grey whiskers, well kept. The wax does that.
  for (const d of [-1, 1]) { blob(g, "#4f493f", [[d * 41, 76], [d * 55, 84], [d * 62, 116], [d * 53, 146], [d * 36, 149], [d * 31, 134], [d * 40, 116], [d * 38, 96]]); for (let i = 0; i < 15; i++) { const k = i / 14, x = d * (43 + Math.sin(k * 3) * 6), y = 80 + k * 56; curve(g, ["#b8b09b", "#837b6b", "#d8d0ba"][i % 3], 1.5, [x - d * 4, y], [x + d * 4, y + 4], [x + d * (5 + (i % 4) * 1.6), y + 13]); curve(g, ["#6d6658", "#a39b87"][i % 2], 1.2, [x - d * 6, y + 6], [x - d * 4, y + 12], [x - d * (8 - k * 2), y + 17]); } }
  // The one that still works.
  oval(g, "#3a211a", -19, 90, 15, 13); oval(g, "#5d3a2c", -19, 92, 13, 11); oval(g, C.hole, -19, 90, 10.6, 9.4); oval(g, "#d9cda6", -19, 90.4, 9.2, 8.2); for (const q of [2.6, 3.4, 4, 0.4, 5.6]) line(g, "rgba(150,30,20,.7)", 0.7, [-19 + Math.cos(q) * 9, 90.4 + Math.sin(q) * 8], [-19 + Math.cos(q + 0.2) * 5, 90.4 + Math.sin(q + 0.2) * 4.4]);
  curve(g, "#7d5a43", 5, [-31, 86], [-19, 78.6], [-7, 88]); curve(g, "#b8946f", 1.8, [-30, 84], [-19, 77], [-8, 86]); curve(g, "#4b2d21", 2, [-30, 100], [-18, 106], [-7, 99]); curve(g, "#4b2d21", 1.5, [-28, 105], [-17, 111], [-6, 104]);
  // The other went in the winter. A socket is a good place to stand a candle.
  oval(g, "#2a120c", 20, 90, 15, 13.6); oval(g, C.hole, 20, 91, 11.4, 10.4); blob(g, "#120a06", [[8, 80], [13, 56], [20, 46], [27, 58], [31, 80], [20, 76]]); g.globalAlpha = 0.5; blob(g, "#120a06", [[4, 84], [10, 54], [21, 44], [32, 58], [36, 84], [20, 74]]); g.globalAlpha = 1;
  blob(g, C.waxDark, [[8, 96], [13, 91], [27, 91], [33, 97], [31, 108], [29, 128], [24, 134], [21, 116], [16, 110], [13, 121], [10, 112]]); blob(g, C.waxMid, [[11, 98], [15, 93], [27, 93], [31, 98], [28, 110], [26, 128], [23, 112], [16, 106], [13, 114]]); curve(g, C.wax, 3, [26, 97], [28, 110], [26, 126]); curve(g, C.wax, 2, [14, 98], [13, 108], [12, 114]); oval(g, C.wax, 25, 131, 3, 4.6); line(g, C.waxMid, 10, [20, 95], [20, 88]); line(g, C.wax, 4, [22, 95], [22, 88]); oval(g, C.wax, 20, 86.6, 5, 2); line(g, "#140b07", 1.6, [20, 86], [20, 82]);
  // Brows like two moths.
  for (let i = 0; i < 12; i++) curve(g, i % 3 ? "#8d8574" : "#c9c1ab", 1.7, [-34 + i * 2.4, 78 - Math.sin(i / 3.6) * 3], [-33 + i * 2.5, 74 - Math.sin(i / 3.6) * 4], [-37 + i * 2.7, 71 - (i % 3) * 1.6]); for (let i = 0; i < 5; i++) curve(g, i % 2 ? "#5d5648" : "#8d8574", 1.7, [30 + i * 2, 78 + i], [32 + i * 2, 74 + i], [36 + i * 2, 71 + i * 1.4]);
  blob(g, "#7d4d38", [[-13, 113], [-12, 100], [-5, 84], [5, 84], [11, 100], [14, 113], [0, 120]]); blob(g, glow(g, -2, 107, 15, "#e3b48c", "#b57f60", "#8a5440"), [[-10, 112], [-9, 101], [-3, 86], [3, 86], [8, 101], [11, 112], [0, 117]]); for (const d of [-1, 1]) oval(g, "#2e120c", d * 6, 114.4, 3.4, 2.2, d * -0.3); oval(g, "#ffe2bf", -3, 104, 2.6, 3.4); curve(g, "rgba(130,30,22,.7)", 0.8, [4, 104], [8, 107], [6, 111]);
  // All his own teeth, and some to spare.
  mass(g, "#160505", [[-37, 119], [-22, 124], [0, 126.6], [22, 124], [37, 118], [31, 137], [16, 145], [0, 146.6], [-16, 145], [-31, 137]], () => {
    curve(g, "#7a2a22", 5, [-36, 120], [-20, 125.6], [0, 128], [20, 125.6], [36, 119]);
    for (let i = 0; i < 17; i++) { const x = -34 + i * 4.25, q = 1 - (x / 37) ** 2, top = 121 + q * 6, l = 5.4 + q * 2 + (i % 3) * 0.6, gold = i === 11; g.fillStyle = gold ? C.brassLight : ["#d8c795", "#c9b480", "#e6d8ae"][i % 3]; g.beginPath(); g.roundRect(x - 1.9, top, 3.8, l, 1.5); g.fill(); g.fillStyle = "rgba(90,58,24,.5)"; g.fillRect(x - 1.7, top, 3.4, 1.4); }
    for (let i = 0; i < 14; i++) { const x = -26 + i * 4, q = 1 - (x / 34) ** 2; g.fillStyle = ["#a8925f", "#bda673"][i % 2]; g.beginPath(); g.roundRect(x - 1.7, 135.4 + q * 2.4, 3.4, 8, 1.4); g.fill(); }
  });
  curve(g, "#7d4d38", 2.6, [-39, 117], [-20, 123.4], [0, 125.6], [20, 123.4], [39, 116]); curve(g, "#8f6048", 3, [-29, 139], [-14, 147.4], [0, 149], [14, 147.4], [29, 139]); for (const d of [-1, 1]) curve(g, "#3f2218", 2.6, [d * 36, 110], [d * 41, 117], [d * 38, 124]);
  // The hat. Three on the brim leave both hands free, and it has all run together since.
  blob(g, "#080504", [[-66, 60], [-46, 48], [0, 44], [46, 48], [66, 58], [40, 66], [0, 62], [-40, 67]]); blob(g, "#2b201a", [[-60, 57], [-44, 50], [0, 47], [46, 50], [60, 56], [36, 60], [0, 56], [-36, 61]]);
  mass(g, glow(g, -8, 34, 48, "#4d3d33", "#2c211b", "#120c09"), [[-36, 54], [-39, 24], [-36, 6], [-16, 10], [4, 3], [30, 9], [38, 4], [40, 28], [37, 54], [0, 58]], () => { line(g, "#5e1a12", 11, [-42, 47], [0, 51], [42, 47]); line(g, "#8a3022", 2.4, [-42, 44], [0, 48], [42, 44]); curve(g, "rgba(0,0,0,.6)", 3, [-22, 6], [-16, 22], [-22, 38]); curve(g, "rgba(0,0,0,.5)", 2.4, [20, 6], [16, 18], [22, 34]); });
  poly(g, C.linen, [[8, 52], [12, 34], [25, 37], [21, 54]]); line(g, "#5d3a20", 1.2, [13.4, 39], [21.6, 41]); line(g, "#5d3a20", 1.2, [12.4, 43.4], [20.6, 45.4]);
  for (const [x, l] of [[-54, 14], [-48, 24], [-41, 12], [-34, 17], [36, 10], [43, 20], [50, 27], [56, 12]]) { limb(g, C.waxDark, [[x, 56], [x, 56 + l]], 5, 4); limb(g, C.wax, [[x + 1, 56], [x + 1, 55 + l]], 2, 1.8); oval(g, C.wax, x + 0.4, 57 + l, 2.3, 3.4); }
  blob(g, C.waxDark, [[-60, 58], [-56, 48], [-38, 47], [-32, 57], [-46, 62]]); blob(g, C.wax, [[-54, 55], [-50, 49], [-40, 49], [-37, 55]]); blob(g, C.waxDark, [[32, 57], [38, 47], [56, 48], [61, 57], [46, 62]]); blob(g, C.wax, [[40, 55], [44, 49], [53, 50], [56, 55]]);
  for (const [x, l, w] of [[-52, 18, 8], [-41, 10, 7], [48, 21, 8]]) candle(g, x, 51, l, w, false);
}

function scales(g, x, y) {
  line(g, C.brassDark, 7, [x - 20, y], [x + 20, y]); line(g, C.brass, 5, [x, y], [x, y - 66]); line(g, C.brass, 3.4, [x - 42, y - 52], [x + 42, y - 68]); oval(g, C.brassLight, x, y - 61, 4.4);
  for (const [d, t] of [[-1, -52], [1, -68]]) { for (const e of [-13, 13]) line(g, C.brassDark, 1, [x + d * 42, y + t], [x + d * 42 + e, y + t + 32]); blob(g, C.brass, [[x + d * 42 - 17, y + t + 31], [x + d * 42 + 17, y + t + 31], [x + d * 42 + 9, y + t + 40], [x + d * 42 - 9, y + t + 40]]); }
  // Stubs on one side. On the other, whatever a stub is worth.
  for (let i = 0; i < 3; i++) candle(g, x - 50 + i * 8, y - 21, 7 + i * 3, 3, false); oval(g, C.raw, x + 42, y - 40, 8, 5); oval(g, "#b34a38", x + 44, y - 42, 3.6, 2);
}

function lamp(g, x, y, rgb) {
  const col = `rgb(${rgb})`, pale = `rgb(${rgb.map((v) => Math.round(v + (255 - v) * 0.7))})`;
  curve(g, C.iron, 3, [x - 15, y - 60], [x, y - 86], [x + 15, y - 60]); poly(g, C.ironDark, [[x - 22, y - 50], [x - 11, y - 65], [x + 11, y - 65], [x + 22, y - 50]]); g.fillStyle = col; g.fillRect(x - 17, y - 50, 34, 42); oval(g, pale, x, y - 26, 7, 14); g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x - 17, y - 17, 34, 9);
  for (const e of [-18, 0, 18]) line(g, C.ironDark, e ? 4.5 : 2, [x + e, y - 50], [x + e, y - 8]); poly(g, C.ironDark, [[x - 23, y - 9], [x + 23, y - 9], [x + 18, y + 1], [x - 18, y + 1]]);
}
const cup = (g, x, y) => { blob(g, "#7e8a86", [[x - 9, y - 17], [x + 9, y - 17], [x + 7, y - 1], [x - 7, y - 1]]); blob(g, "#a9b3ab", [[x + 1, y - 15], [x + 7, y - 15], [x + 6, y - 3], [x + 1, y - 3]]); oval(g, "#2a1a10", x, y - 16.5, 7.6, 2.2); g.strokeStyle = "#7e8a86"; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x - 10, y - 10, 4.4, 5, 0, 0, TAU); g.stroke(); };
