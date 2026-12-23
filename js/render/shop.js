/** Inside the Chandlery: Amos Candler, his counter, and what hangs from the ceiling. Drawn once for each colour of lamp. */
import { createRng } from "../engine/rng.js";
import { TAU, C, canvas, blob, poly, oval, line, curve, limb, hand, teeth, candle, pressedFace } from "./draw.js";
import { bone, skull } from "./scenery.js";

export const SHOP = { w: 1000, h: 340 };
/** Where the flames go, as shares of the picture, so that the page can make them move. */
export const shopFlames = [[0.076, 0.6], [0.118, 0.665], [0.925, 0.62]];

const done = new Map();
export function drawShop(rgb, owed) {
  const key = `${rgb}|${owed}`;
  if (!done.has(key)) { done.clear(); done.set(key, paint(rgb, owed)); }
  return done.get(key);
}

function paint(rgb, owed) {
  const { w, h } = SHOP, k = 1.6, c = canvas(w * k, h * k), g = c.getContext("2d"), r = createRng(77);
  g.scale(k, k);
  // Boards, black with years of smoke.
  g.fillStyle = "#1a100a"; g.fillRect(0, 0, w, h);
  for (let x = -6; x < w; x += 38) { g.fillStyle = ["#24170e", "#1f140c", "#2a1b10"][r.int(3)]; g.fillRect(x, 0, 36, h); for (let i = 0; i < 3; i++) curve(g, "rgba(0,0,0,.35)", 1, [x + r.range(4, 32), 0], [x + r.range(4, 32), h * 0.5], [x + r.range(4, 32), h]); }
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
  chandler(g);
  // The counter, cut by a great many knives.
  g.fillStyle = "#160c06"; g.fillRect(0, 262, w, h); g.fillStyle = C.wood; g.fillRect(0, 250, w, 19); g.fillStyle = C.woodLight; g.fillRect(0, 250, w, 3); g.fillStyle = "#1c110a"; g.fillRect(0, 269, w, 5);
  for (let x = 8; x < w; x += 124) { g.fillStyle = "#2b1b10"; g.fillRect(x, 280, 112, 70); g.strokeStyle = "#4a301c"; g.lineWidth = 1.5; g.strokeRect(x + 5, 285, 102, 60); }
  for (let i = 0; i < 46; i++) { const x = r.next() * w; line(g, "rgba(20,8,3,.55)", 1, [x, 254 + r.next() * 11], [x + r.range(-16, 16), 254 + r.next() * 11]); }
  for (const x of [148, 610, 868]) { oval(g, "rgba(90,14,8,.55)", x, 259, 24, 4); curve(g, "rgba(90,14,8,.6)", 3, [x + 8, 262], [x + 9, 276], [x + 8, 292]); }
  scales(g, 238, 250); candle(g, 76, 252, 46, 9, false); candle(g, 118, 252, 24, 8, false); candle(g, 925, 252, 38, 9, false);
  // The book he writes in. He has never once had to look anything up.
  poly(g, "#3a120c", [[640, 254], [648, 236], [746, 236], [756, 254]]); poly(g, C.linen, [[646, 251], [653, 238], [697, 240], [696, 252]]); poly(g, "#cbb98f", [[698, 252], [699, 240], [742, 238], [750, 251]]); for (let i = 0; i < 4; i++) { line(g, "#5b3a20", 1, [656 + i, 241 + i * 2.6], [690, 242 + i * 2.6]); line(g, "#5b3a20", 1, [704, 242 + i * 2.6], [738 - i * 4, 241 + i * 2.6]); }
  lamp(g, 810, 251, rgb);
  if (owed) { cup(g, 548, 251); cup(g, 578, 252); } else cup(g, 562, 252);
  // His light, and then yours.
  g.globalCompositeOperation = "lighter";
  for (const [x, y, z, [a, b, d], s] of [[95, 200, 230, [255, 160, 70], 0.34], [925, 205, 200, [255, 160, 70], 0.3], [480, 160, 240, [255, 150, 70], 0.16], [810, 214, 250, rgb, 0.36]]) { const f = g.createRadialGradient(x, y, 4, x, y, z); f.addColorStop(0, `rgba(${a},${b},${d},${s})`); f.addColorStop(0.45, `rgba(${a},${b},${d},${s * 0.3})`); f.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = f; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = "source-over";
  const v = g.createRadialGradient(w / 2, h * 0.55, h * 0.5, w / 2, h * 0.5, w * 0.62); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(3,1,0,.86)"); g.fillStyle = v; g.fillRect(0, 0, w, h);
  return c;
}

function shelf(g, r, x, y, w, odd) {
  g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(x, y - 58, w, 58);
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
function chandler(g) {
  g.save(); g.translate(452, 0);
  blob(g, "#120b08", [[-112, 262], [-104, 180], [-62, 138], [0, 126], [62, 138], [104, 180], [114, 262]]); blob(g, "#4b3a2a", [[-98, 262], [-90, 186], [-52, 148], [0, 138], [56, 148], [94, 186], [100, 262]]); blob(g, "#6a543c", [[30, 260], [40, 176], [62, 156], [88, 190], [92, 258]]);
  // An apron that has been everywhere he has.
  poly(g, "#8b7a5a", [[-48, 262], [-44, 168], [-30, 150], [32, 150], [46, 168], [52, 262]]); poly(g, "#a8966f", [[4, 262], [6, 158], [28, 154], [40, 170], [44, 262]]); for (const [x, y, a, b] of [[-20, 196, 17, 11], [16, 226, 22, 13], [-30, 240, 12, 9]]) oval(g, "rgba(104,20,12,.66)", x, y, a, b, 0.3); for (const x of [-34, -6, 24]) curve(g, "rgba(60,40,20,.55)", 1.6, [x, 170], [x + 4, 212], [x - 2, 260]);
  line(g, "#5d4c36", 5, [-32, 152], [-20, 128]); line(g, "#5d4c36", 5, [34, 152], [22, 128]);
  // Neck, jowls, and a smile that has been there a while.
  blob(g, C.skinDark, [[-30, 146], [-34, 112], [34, 112], [30, 146], [0, 156]]);
  blob(g, C.skinMid, [[-44, 118], [-46, 74], [-30, 44], [0, 36], [30, 44], [46, 74], [44, 118], [24, 140], [-24, 140]]); blob(g, C.skin, [[4, 130], [8, 50], [28, 52], [40, 78], [38, 114], [22, 132]]);
  for (const d of [-1, 1]) { blob(g, C.skinMid, [[d * 42, 78], [d * 55, 74], [d * 56, 94], [d * 43, 100]]); oval(g, C.rawDark, d * 48, 87, 3, 5); }
  oval(g, C.hole, -17, 84, 10, 9); oval(g, C.hole, 18, 84, 10, 9); oval(g, C.tooth, -16.5, 85, 6.6, 6.2); oval(g, "#2f3a2a", -15.5, 85.5, 3.2); oval(g, C.hole, -15.2, 85.5, 1.6);
  // He lost the other one years ago, and made himself a new one.
  oval(g, C.wax, 18, 85, 7.4, 7); oval(g, "#fff3c8", 20, 82.6, 2.2, 1.7); curve(g, C.waxMid, 3, [20, 91], [23, 104], [21, 116]); oval(g, C.wax, 21, 117, 2.6, 3.4);
  curve(g, C.skinDark, 4, [-29, 70], [-17, 64], [-6, 71]); curve(g, C.skinDark, 4, [7, 71], [18, 64], [30, 70]); blob(g, C.skinDark, [[-8, 104], [-5, 88], [3, 86], [9, 104], [0, 109]]); oval(g, C.skin, 2, 100, 4.4, 5);
  blob(g, C.hole, [[-29, 112], [-14, 119], [0, 121], [15, 119], [30, 111], [19, 132], [0, 137], [-18, 132]]); teeth(g, -25, 114.5, 0, 120.5, 7, 7, 2); teeth(g, 0, 120.5, 26, 114.5, 7, 7, 2); curve(g, C.rawDark, 2, [-34, 107], [-29, 112], [-31, 118]); curve(g, C.rawDark, 2, [35, 106], [30, 111], [32, 117]);
  // Candles on the hat brim leave both hands free.
  blob(g, "#17100c", [[-62, 54], [-34, 40], [34, 40], [62, 54], [0, 60]]); blob(g, "#241912", [[-34, 48], [-32, 16], [0, 10], [32, 16], [34, 48]]); line(g, "#5a1710", 5, [-33, 45], [33, 45]);
  for (const x of [-45, 44]) candle(g, x, 50, 15, 5, true);
  // Every finger has been dipped. He says it keeps them warm.
  for (const d of [-1, 1]) { limb(g, "#3b2d20", [[d * 88, 178], [d * 112, 222], [d * 76, 248]], 30, 20); limb(g, "#5b4732", [[d * 90, 182], [d * 110, 220], [d * 78, 244]], 16, 11); hand(g, C.skinMid, d * 74, 247, d < 0 ? 0.1 : Math.PI - 0.1, 25, 4, 0.62, 5.4, d < 0 ? 0.16 : -0.16); for (let i = 0; i < 4; i++) { const a = (d < 0 ? 0.1 : Math.PI - 0.1) + (i / 3 - 0.5) * 0.62; oval(g, C.wax, d * 74 + Math.cos(a) * 24, 247 + Math.sin(a) * 22, 4.2, 3.2, a); } }
  g.restore();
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
