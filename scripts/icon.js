/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The app icon, drawn with the same tools as everything else, in a square of 108 with everything that matters within 33 of the middle. */
import { C, canvas, blob, poly, oval, line, curve, limb, hand, teeth, flame, finish } from "../js/render/draw.js";

const wax = (g, list, col = C.wax) => { for (const [x, y, l, w = 3] of list) { limb(g, col, [[x, y], [x + 0.5, y + l * 0.6], [x + 0.2, y + l]], w, w * 0.62); oval(g, col, x + 0.2, y + l, w * 0.46, w * 0.62); } };

export const looks = {
  // Somebody's head, used as a candle. It has burned down as far as the eyes.
  head(g) {
    blob(g, C.waxDark, [[29, 47], [33, 38], [44, 34], [56, 36], [68, 33], [77, 41], [80, 54], [75, 66], [71, 72], [70, 86], [60, 95], [49, 94], [40, 85], [37, 71], [31, 64]]);
    blob(g, C.waxMid, [[35, 48], [39, 39], [48, 37], [57, 39], [69, 36], [76, 44], [77, 55], [72, 65], [68, 71], [67, 84], [58, 92], [48, 89], [43, 72], [37, 62]]);
    blob(g, C.wax, [[54, 41], [68, 38], [75, 46], [75, 55], [70, 60], [64, 53], [58, 52]]); blob(g, C.wax, [[58, 66], [67, 65], [65, 72], [61, 72]]);
    // The bowl it burned.
    blob(g, "#5a2410", [[40, 38], [47, 34.5], [56, 36.6], [65, 34.4], [70, 38], [62, 41.4], [50, 41.8]]); blob(g, "#e08a34", [[46, 38.4], [54, 37], [64, 37.4], [61, 40.2], [51, 40.6]]);
    blob(g, C.waxDark, [[33, 52], [41, 46], [51, 49.6], [52.6, 59], [46, 69], [38, 67]]); blob(g, C.hole, [[35.6, 54], [42, 49.6], [49.6, 52], [50.4, 60], [45.6, 67.4], [39, 65]]); blob(g, C.waxDark, [[57, 51], [66, 45.6], [75, 51], [73.6, 60], [65, 62.6], [57.4, 59]]); blob(g, C.hole, [[58.6, 53], [66, 49.6], [72.6, 53], [71, 58.6], [65, 60.4], [59, 58]]);
    // The brow has slid over one of them.
    blob(g, C.wax, [[56, 47], [66, 43.6], [76, 49], [75, 53.4], [66, 51], [58, 54]]); oval(g, "#ffcf7a", 44.6, 60.6, 0.95); oval(g, "#ffcf7a", 66, 56, 0.8); wax(g, [[37.4, 47, 11, 3], [47.6, 48.4, 8, 2.4]], C.waxMid);
    blob(g, C.hole, [[54.4, 60], [51.6, 66], [51, 70], [54, 68.6], [57.4, 70], [57, 65]]);
    // The mouth has come open, further than it should.
    blob(g, C.hole, [[42.6, 76], [47, 73], [55, 72.4], [63, 73], [67, 76], [65.6, 85], [59, 91], [50, 90], [44.4, 85]]);
    for (const [x, y, l, w, c] of [[45.6, 75, 5, 2.6, C.waxMid], [49.6, 73.6, 6.6, 3.2, C.tooth], [54, 73, 5.4, 3.4, C.tooth], [58.6, 73, 7.4, 3.2, C.tooth], [63, 74.2, 4, 2.6, C.waxMid]]) { limb(g, "#6d5732", [[x, y], [x - 0.3, y + l + 0.6]], w + 0.9, w * 0.5); limb(g, c, [[x, y], [x - 0.3, y + l]], w, w * 0.4); }
    for (const [x, y, l, w] of [[48.4, 88.4, 5, 2.8], [53, 90, 4, 3], [57.6, 89.6, 6, 2.8], [62, 87, 4, 2.4]]) { limb(g, "#6d5732", [[x, y], [x + 0.4, y - l]], w + 0.8, w * 0.5); limb(g, C.waxMid, [[x, y], [x + 0.4, y - l]], w, w * 0.4); }
    wax(g, [[32, 45, 20, 4.4], [39.6, 41, 9, 3.4], [51.8, 41, 14, 3.4], [76.4, 44, 25, 4.6], [62.6, 40.6, 7, 3]]); wax(g, [[77.4, 45, 20, 1.6], [52.6, 42, 9, 1.2]], "#f3e3b2");
    line(g, "#1a0f0a", 2.2, [55, 39], [54.4, 32.4]); flame(g, 54.6, 34, 21, 1.5);
  },
  // It has found the lamp.
  mouth(g) {
    blob(g, C.skinDark, [[17, 52], [23, 37], [33, 24], [46, 24], [57, 18], [72, 23], [85, 35], [92, 53], [84, 69], [81, 82], [63, 87], [54, 94], [40, 87], [25, 80], [22, 66]]); blob(g, C.skinMid, [[56, 21], [71, 26], [83, 38], [89, 54], [82, 66], [79, 52], [71, 36], [57, 28]]);
    for (let i = 0; i < 26; i++) { const a = i * 0.2417 + ((i * 5) % 3) * 0.05, r = 34 + ((i * 7) % 3); curve(g, i % 3 ? "rgba(26,10,8,.75)" : "rgba(222,190,140,.32)", i % 3 ? 1.5 : 0.9, [55 + Math.cos(a) * 28, 54 + Math.sin(a) * 25], [55 + Math.cos(a + 0.07) * 33, 54 + Math.sin(a + 0.07) * 30], [55 + Math.cos(a) * r, 54 + Math.sin(a) * r * 0.86]); }
    blob(g, C.rawDark, [[25, 51], [31, 36], [44, 31], [55, 25], [69, 30], [80, 38], [84, 53], [77, 67], [70, 79], [54, 83], [37, 77], [29, 66]]); blob(g, C.raw, [[56, 27], [69, 32], [79, 40], [82, 52], [78, 53], [70, 39], [56, 31]]);
    blob(g, "#080202", [[30, 51], [38, 38], [55, 33], [72, 38], [79, 52], [73, 68], [55, 77], [37, 69]]);
    const row = (n, r0, r1, a0, a1, w) => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / (n - 1), k = 1 + ((i * 7) % 3) * 0.09, x = 55 + Math.cos(a) * r0, y = 54 + Math.sin(a) * r0 * 0.88, u = 55 + Math.cos(a + 0.05) * r1 * k, v = 54 + Math.sin(a + 0.05) * r1 * 0.88 * k, p = [-Math.sin(a) * w, Math.cos(a) * w]; poly(g, "#7a6238", [[x - p[0] * 1.25, y - p[1] * 1.25], [u, v], [x + p[0] * 1.25, y + p[1] * 1.25]]); poly(g, i % 4 === 2 ? C.waxMid : C.tooth, [[x - p[0], y - p[1]], [u, v], [x + p[0] * 0.8, y + p[1] * 0.8]]); } };
    row(9, 28, 16, Math.PI * 1.07, Math.PI * 1.93, 3); row(8, 28, 17, Math.PI * 0.1, Math.PI * 0.9, 3);
    limb(g, C.raw, [[40, 72], [50, 70], [58, 66]], 7, 4);
    blob(g, C.waxDark, [[48, 73], [49.6, 62], [55, 60.6], [61.6, 62.6], [63, 73], [55, 75]]); blob(g, C.wax, [[54, 73], [54, 62.6], [59.6, 63], [61, 72]]); wax(g, [[50.4, 63, 6, 2.6]]); line(g, "#1a0f0a", 1.8, [55.4, 63], [55, 57.6]); flame(g, 55, 59, 21, -1.5);
    wax(g, [[37, 78, 9, 2.2], [70, 76, 11, 2.4]], C.rawDark);
  },
  // Somebody else is holding it.
  lamp(g) {
    curve(g, C.ironDark, 4, [42, 32], [41, 17], [54, 15], [67, 17], [66, 32]); curve(g, C.iron, 1.5, [44, 30], [44, 19], [55, 17], [64, 19], [65, 30]);
    poly(g, C.ironDark, [[33, 41], [46, 28], [63, 28], [76, 41]]); poly(g, C.iron, [[52, 40], [55, 29], [62, 29], [73, 40]]); poly(g, C.ironDark, [[31, 40], [77, 40], [77, 45], [31, 45]]);
    poly(g, "#2a130a", [[35, 45], [73, 45], [75, 80], [33, 80]]); const f = g.createRadialGradient(54, 64, 2, 54, 64, 26); f.addColorStop(0, "#ffc765"); f.addColorStop(0.45, "#c0591c"); f.addColorStop(1, "#33120a"); g.fillStyle = f; g.fillRect(36, 45, 36, 35);
    blob(g, C.waxDark, [[44, 80], [45, 70], [54, 68], [64, 71], [65, 80]]); blob(g, C.wax, [[53, 80], [53, 70], [61, 71.6], [63, 80]]); line(g, "#1a0f0a", 1.8, [54.6, 71], [54, 65.6]); flame(g, 54, 67, 21, 1);
    for (const x of [35, 73]) line(g, C.ironDark, 4, [x, 44], [x + (x < 50 ? -1 : 1), 81]); line(g, C.iron, 1.3, [74, 46], [75, 79]); poly(g, C.ironDark, [[29, 80], [79, 80], [82, 88], [26, 88]]); poly(g, C.iron, [[54, 81], [77, 81], [79, 85], [54, 85]]);
    for (const [x, y, a, l, c] of [[20, 70, -0.2, 27, C.skinMid], [88, 57, Math.PI + 0.24, 25, C.skin]]) { limb(g, C.skinDark, [[x < 50 ? -26 : 134, y + 66], [x < 50 ? 6 : 102, y + 22], [x, y + 2]], 10, 7); hand(g, C.skinDark, x, y + 1.4, a, l, 5, 0.95, 4.4, 0.32); hand(g, c, x, y, a, l, 5, 0.95, 3, 0.32); }
  },
};
/** The ground behind it: black, with whatever light the flame gives. */
export function behind(g, size) { const k = size / 108; g.fillStyle = "#090506"; g.fillRect(0, 0, size, size); const f = g.createRadialGradient(54 * k, 42 * k, 0, 54 * k, 48 * k, 62 * k); f.addColorStop(0, "rgba(186,74,24,.85)"); f.addColorStop(0.4, "rgba(96,26,14,.7)"); f.addColorStop(0.8, "rgba(28,8,8,.5)"); f.addColorStop(1, "rgba(9,5,6,0)"); g.fillStyle = f; g.fillRect(0, 0, size, size); }
/** Only the drawing. A smaller `zoom` leaves room for a phone to cut a shape out of it, and whatever comes in from the side still reaches the edge. */
export function front(name, size, zoom = 1) {
  // Drawn with room to spare and then cut, or the cut edge would be lit as if it were the edge of something.
  const pad = Math.round(size * 0.12), wide = size + pad * 2, c = canvas(wide, wide), g = c.getContext("2d"), k = (size / 108) * zoom, out = canvas(size, size);
  g.translate(wide / 2, wide / 2); g.scale(k, k); g.translate(-54, -54); looks[name](g);
  out.getContext("2d").drawImage(finish(c, k * 0.9, 1.4), -pad, -pad); return out;
}
/** The whole square. */
export function icon(name, size, zoom = 1) { const c = canvas(size, size), g = c.getContext("2d"); behind(g, size); g.drawImage(front(name, size, zoom), 0, 0); return c; }
