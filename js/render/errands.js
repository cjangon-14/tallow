/** What the jobs and the two stalls look like, and the road that everything goes back to. */
import { TAU, C, INK, blob, poly, oval, line, curve, limb, flesh, hand, teeth, flame, candle } from "./draw.js";
import { props as yard, flats as yardFlats, skull } from "./scenery.js";
import { before } from "./school.js";

const RED = "#8f2a20", RED_DARK = "#4a1410", CREAM = "#d2c296", CREAM_DARK = "#8b7c5a", GILT = "#c9983f", TEAL = "#2d5753";
const shade = (g, w) => oval(g, "#0a0807", 0, 2, w, w * 0.18);

/* Things to be done -------------------------------------------------------- */
export const errands = {
  // It was dug from below.
  open(g) {
    blob(g, "#2b1c10", [[-42, 6], [-36, -12], [0, -19], [36, -13], [42, 5], [30, 18], [-28, 18]]); blob(g, "#5a4128", [[-39, 2], [-32, -12], [0, -17], [33, -12], [39, 2], [28, 14], [-26, 14]]);
    poly(g, "#050303", [[-27, -8], [24, -10], [29, 7], [-31, 9]]); poly(g, "#1c110a", [[-27, -8], [24, -10], [22, -5], [-24, -3]]);
    for (const [x, l, a] of [[-15, 15, -1.8], [13, 19, -1.35]]) { flesh(g, [[x, 5], [x + 1, -l]], 4.4, 3); hand(g, C.skin, x + 1, -l, a, 9, 5, 0.9, 1.5); }
    for (let i = 0; i < 12; i++) oval(g, i % 2 ? "#79593a" : "#38261a", Math.sin(i * 2.4) * 36, 11 + Math.cos(i * 1.7) * 4, 3.2, 2);
  },
  // Patted down flat, and somebody has taken their hat off.
  filled(g) { blob(g, "#23160d", [[-34, 6], [-28, -7], [0, -14], [28, -8], [34, 6], [0, 14]]); blob(g, "#5d432a", [[-29, 3], [-22, -7], [2, -12], [24, -6], [29, 4], [0, 10]]); for (let i = 0; i < 10; i++) oval(g, i % 2 ? "#79593a" : "#38261a", Math.sin(i * 2.4) * 22, Math.cos(i * 1.7) * 6, 2.8, 1.8); line(g, C.woodDark, 5, [-2, -8], [0, -40]); line(g, C.wood, 2.6, [-1.4, -9], [0.6, -39]); line(g, C.woodDark, 5, [-10, -29], [11, -31]); line(g, C.wood, 2.6, [-9, -29.4], [10, -31]); },
  // White once. There are buttons down the front of it.
  post(g) {
    shade(g, 18); limb(g, "#4e4a40", [[0, 3], [2, -62]], 16, 12); limb(g, "#cfc9b4", [[-1, 1], [1, -61]], 11, 8); limb(g, "#f0ebd8", [[2, 0], [3.6, -60]], 4, 3); blob(g, "#8d8775", [[-7, -58], [-5, -68], [3, -72], [10, -66], [10, -58]]); blob(g, "#d8d2be", [[-2, -60], [-1, -67], [4, -70], [8, -65], [8, -60]]);
    for (let i = 0; i < 4; i++) { oval(g, "#26221b", 2.4, -48 + i * 11, 2); oval(g, "#7d7462", 2.8, -48.4 + i * 11, 0.9); } line(g, "#6d1712", 2.4, [-6, -54], [9, -56]); curve(g, "#8d8775", 1.2, [-4, -30], [0, -20], [-3, -8]);
  },
  // The pipe under it goes a long way down.
  valve(g) {
    oval(g, "#0c0705", 0, 6, 46, 14); blob(g, C.ironDark, [[-38, 6], [-34, -8], [0, -14], [34, -8], [38, 6], [0, 16]]); blob(g, C.iron, [[-20, 2], [-14, -8], [8, -10], [26, -6], [28, 2], [4, 8]]); for (const x of [-28, -10, 10, 28]) oval(g, "#0c0806", x, 7 - Math.abs(x) * 0.12, 2.2, 1.6);
    limb(g, C.ironDark, [[0, 0], [0, -34]], 13, 10); limb(g, C.iron, [[2, -2], [2, -33]], 5, 4);
    g.save(); g.translate(0, -42); g.scale(1, 0.62); g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke(); g.strokeStyle = "#a83222"; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#e0664a"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 26, -2.4, -0.4); g.stroke(); for (let i = 0; i < 5; i++) { const q = (i / 5) * TAU + 0.3; line(g, INK, 7, [0, 0], [Math.cos(q) * 23, Math.sin(q) * 23]); line(g, "#a83222", 4, [0, 0], [Math.cos(q) * 23, Math.sin(q) * 23]); } oval(g, C.brass, 0, 0, 6); g.restore();
    // It has burned everybody who ever touched it.
    hand(g, C.skinMid, 19, -48, -2.5, 9, 4, 0.8, 1.6, 0.6);
  },
  // There is a light on, and nobody has hung their coat up yet.
  door(g) {
    shade(g, 36); poly(g, "#2f1c17", [[-34, 3], [-34, -74], [0, -98], [34, -74], [34, 3]]); for (let y = 0; y < 8; y++) for (const x of [-30, 25]) { g.fillStyle = (y + (x > 0)) % 2 ? "#6d4436" : "#57342a"; g.fillRect(x, -8 - y * 9, 8, 7); }
    poly(g, "#1a100b", [[-21, 3], [-21, -62], [0, -76], [21, -62], [21, 3]]); poly(g, "#f0b257", [[-17, 2], [-17, -60], [0, -71], [17, -60], [17, 2]]); poly(g, "#ffe2a0", [[-8, 2], [-8, -56], [0, -63], [9, -56], [9, 2]]); poly(g, C.woodDark, [[17, 2], [17, -60], [34, -55], [34, 7]]); poly(g, C.wood, [[20, 2], [20, -56], [31, -52], [31, 5]]); oval(g, C.brass, 23, -26, 1.8);
    poly(g, "#1b130d", [[-20, -84], [20, -84], [18, -74], [-18, -74]]); g.fillStyle = CREAM; g.font = "bold 8px Georgia, serif"; g.textAlign = "center"; g.fillText("SCHOOL", 0, -76);
  },
  // Ten heads, and none of them is a coconut.
  shy(g) {
    shade(g, 54); for (const x of [-48, 48]) { limb(g, C.woodDark, [[x, 4], [x * 0.96, -84]], 7, 6); line(g, C.wood, 2, [x + 1, 2], [x * 0.96 + 1, -83]); }
    poly(g, "#1b100b", [[-46, 0], [-46, -72], [46, -72], [46, 0]]); for (let r = 0; r < 2; r++) { g.fillStyle = C.woodDark; g.fillRect(-46, -26 - r * 24, 92, 5); g.fillStyle = C.wood; g.fillRect(-46, -26 - r * 24, 92, 2); for (let i = 0; i < 4; i++) { line(g, C.ironDark, 3, [-31 + i * 21, -26 - r * 24], [-31 + i * 21, -32 - r * 24]); if (r !== 1 || i !== 2) skull(g, -31 + i * 21, -38 - r * 24, 0.72, (i - 1.5) * 0.14); } }
    poly(g, RED_DARK, [[-48, 4], [-46, -18], [46, -18], [48, 4]]); for (let i = 0; i < 8; i++) poly(g, i % 2 ? CREAM_DARK : RED, [[-46 + i * 11.5, 3], [-45 + i * 11.3, -16], [-34 + i * 11.3, -16], [-34.5 + i * 11.5, 3]]);
    for (let i = 0; i < 9; i++) { const x = -54 + i * 12; blob(g, i % 2 ? CREAM : RED, [[x, -92], [x + 12, -92], [x + 12, -72], [x + 6, -64], [x, -72]]); } line(g, GILT, 2.4, [-55, -92], [55, -92]); candle(g, -50, -92, 9, 3); candle(g, 50, -92, 9, 3);
  },
  // He does not guess. He has never once been wrong.
  scales(g) {
    shade(g, 46); poly(g, C.woodDark, [[-44, 8], [-38, -6], [38, -6], [44, 8]]); poly(g, C.wood, [[-40, 5], [-35, -4], [35, -4], [40, 5]]); for (let i = 0; i < 5; i++) line(g, C.woodDark, 1.4, [-28 + i * 14, -4], [-31 + i * 15.5, 5]); line(g, C.brass, 2, [-43, 8], [43, 8]);
    for (const x of [-34, 34]) { limb(g, C.ironDark, [[x, -4], [x * 0.9, -68]], 6, 5); line(g, C.iron, 1.8, [x + 1, -5], [x * 0.9 + 1, -67]); } curve(g, C.ironDark, 6, [-31, -66], [0, -86], [31, -66]); curve(g, C.iron, 1.8, [-31, -67], [0, -87], [31, -67]);
    // Weights, and something else that was used for one.
    for (const [x, k] of [[-22, 1], [-10, 0.7]]) { blob(g, C.ironDark, [[x - 6 * k, -6], [x - 5 * k, -16 * k - 4], [x + 5 * k, -16 * k - 4], [x + 6 * k, -6]]); oval(g, C.iron, x, -17 * k - 5, 2.6 * k); } skull(g, 22, -14, 0.8, 0.3);
    candle(g, 0, -86, 8, 3); poly(g, CREAM_DARK, [[-15, -76], [15, -76], [13, -64], [-13, -64]]); g.fillStyle = "#3a1a10"; g.font = "bold 7px Georgia, serif"; g.textAlign = "center"; g.fillText("WEIGHT", 0, -67.5);
  },
  // It is pleased to have been picked.
  head(g) { oval(g, "#120b08", 0, 3, 15, 5); line(g, C.woodDark, 6, [0, 4], [0, -12]); line(g, C.wood, 2.4, [1, 3], [1, -12]); skull(g, 0, -24, 1.7); poly(g, RED, [[-14, -33], [0, -58], [14, -34]]); poly(g, CREAM, [[-9, -41], [-5, -48], [6, -48], [10, -41]]); oval(g, GILT, 0, -58, 3); teeth(g, -7, -15, 8, -15, 6, 3, 1); },
  // Carved out of one piece, and lighter than it looks.
  club(g) { g.rotate(0.6); limb(g, C.woodDark, [[0, 14], [0, 2]], 4, 6); blob(g, INK, [[-7, 4], [-6, -14], [0, -19], [6, -14], [7, 4]]); blob(g, CREAM, [[-5, 3], [-4.6, -13], [0, -16], [4.6, -13], [5, 3]]); poly(g, RED, [[-5, -3], [5, -3], [4.8, -9], [-4.8, -9]]); },
};

/** The one who was left behind. The coat was bought to last. */
export function small(g, { p }) {
  const s = Math.sin(p), b = Math.abs(Math.cos(p)) * 1.3;
  for (const d of [-1, 1]) { line(g, "#b9ab8a", 3.2, [d * 3, -12], [d * 3 + s * d * 4.4, -4]); blob(g, "#17110d", [[d * 3 + s * d * 4.4 - 3, 0], [d * 3 + s * d * 4.4 - 2, -5], [d * 3 + s * d * 4.4 + 2, -5], [d * 3 + s * d * 4.4 + 6.4, -1], [d * 3 + s * d * 4.4 + 5, 0.6]]); }
  blob(g, "#4b2f1c", [[-12, -8 - b], [-10, -26 - b], [-5, -34 - b], [6, -34 - b], [10, -25 - b], [12, -8 - b], [0, -5 - b]]); blob(g, "#8a5c36", [[1, -9 - b], [2, -26 - b], [1, -32 - b], [6, -32 - b], [9, -24 - b], [10, -9 - b]]); for (let i = 0; i < 3; i++) oval(g, C.brass, 3, -14 - i * 6 - b, 1.2);
  // Mittens, on a string through the sleeves.
  for (const d of [-1, 1]) { limb(g, d < 0 ? "#3a2415" : "#8a5c36", [[d * 7, -31 - b], [d * 12, -21 - b], [d * 11 + s * d * 3, -14 - b]], 5, 4.4); oval(g, "#a8402e", d * 11 + s * d * 3, -12 - b, 3.2, 3.6); }
  curve(g, "#d8d0b8", 4.4, [-6, -35 - b], [1, -31.6 - b], [8, -35 - b]);
  const x = 1, y = -43 - b; blob(g, C.skinDark, [[x - 8.6, y + 4], [x - 9.4, y - 5], [x, y - 11], [x + 9, y - 6], [x + 8.6, y + 4], [x, y + 9]]); blob(g, "#dcc9a6", [[x - 3, y + 4], [x - 3, y - 5], [x + 3, y - 8], [x + 8.6, y - 4], [x + 8, y + 3], [x + 3, y + 8]]);
  blob(g, "#2f3b2f", [[x - 11, y - 3], [x - 10, y - 12], [x, y - 16], [x + 9, y - 12], [x + 14, y - 5], [x + 8, y - 5]]); line(g, "#5d6f58", 1.6, [x - 8, y - 6], [x + 12, y - 5.6]); for (const u of [2, 6.6]) { oval(g, "#0b0706", x + u, y - 0.6, 1.7, 2.1); oval(g, "#fff0bd", x + u + 0.5, y - 1.2, 0.7); } line(g, C.rawDark, 1, [x + 3, y + 5], [x + 6, y + 5]);
}

/** One of the good ones, off the outside row. It has never bitten anybody. */
export function horse(g, { p }) {
  const up = Math.sin(p) * 5 - 5, k = Math.cos(p) * 0.12; g.save(); g.translate(0, up); g.rotate(k);
  line(g, C.brassDark, 4.4, [0, -74], [0, 4 - up]); line(g, "#ffe39a", 1.6, [1, -73], [1, 3 - up]);
  for (const [x, d] of [[-17, 1], [15, -1], [-20, -1], [18, 1]]) { const s = Math.sin(p + d) * 8; limb(g, "#8d8775", [[x, -26], [x + s * 0.6, -14], [x + s * 1.4, -4]], 6, 4); limb(g, "#f0ebd8", [[x + 1, -26], [x + s * 0.6 + 1, -14], [x + s * 1.4 + 1, -5]], 3, 2.2); oval(g, GILT, x + s * 1.4, -3, 3.6, 2.4); }
  blob(g, "#8d8775", [[-26, -26], [-28, -39], [-12, -43], [8, -41], [22, -45], [25, -32], [14, -22], [-10, -21]]); blob(g, "#f4efdc", [[-22, -29], [-23, -38], [-8, -41], [10, -39], [21, -42], [22, -32], [10, -26], [-10, -25]]);
  blob(g, "#8d8775", [[13, -34], [14, -52], [22, -66], [31, -63], [27, -46], [26, -32]]); blob(g, "#f4efdc", [[17, -36], [18, -52], [24, -63], [29, -60], [25, -46], [23, -34]]); blob(g, "#8d8775", [[21, -56], [21, -67], [29, -71], [38, -63], [44, -54], [40, -48], [30, -52]]); blob(g, "#f4efdc", [[24, -58], [25, -66], [30, -68], [37, -61], [42, -54], [38, -51], [30, -55]]);
  oval(g, "#1a100c", 31, -61, 2.2, 2.4); oval(g, "#fff", 31.6, -61.8, 0.8); curve(g, "#8d3a2c", 1.4, [36, -53], [39, -51.6], [42, -53]); poly(g, "#8d8775", [[24, -67], [23, -76], [29, -69]]);
  for (let i = 0; i < 6; i++) curve(g, i % 2 ? GILT : "#ffe39a", 3.6, [23 - i * 2.2, -67 + i * 5], [15 - i * 2, -65 + i * 5 + Math.cos(p) * 2], [13 - i * 2, -57 + i * 5]); curve(g, GILT, 5, [-25, -36], [-36, -33 + Math.cos(p) * 5], [-37, -17 + Math.cos(p) * 6]);
  poly(g, TEAL, [[-13, -45], [6, -43], [8, -31], [-3, -28], [-15, -32]]); line(g, GILT, 1.6, [-14, -33], [-3, -29], [7.6, -32]); poly(g, RED, [[-10, -50], [3, -49], [5, -42], [-12, -44]]); curve(g, RED, 1.8, [22, -59], [30, -55], [41, -57]);
  g.restore();
}

/** Closer than you have ever let it get, and standing up straight. */
export function lastOne(g, q) { g.scale(1.42, 1.42); g.rotate((q.a ?? 0) * 0.13 - (q.w ?? 0) * 0.12); before(g, q); if (q.w > 0.3) { g.globalAlpha = Math.min(1, q.w); flame(g, 33, -50, 17, 0.1); g.globalAlpha = 1; } }

/* The road ----------------------------------------------------------------- */
export const props = {
  effigy0: yard.effigy0, effigy1: yard.effigy1, effigy2: yard.effigy2,
  // Forty of them, and she did every one.
  lamppost(g) { shade(g, 16); limb(g, C.ironDark, [[0, 4], [0, -98]], 9, 6); line(g, C.iron, 1.8, [1.6, 2], [1.6, -97]); blob(g, C.ironDark, [[-10, 4], [-7, -10], [7, -10], [10, 4]]); line(g, C.ironDark, 4, [-13, -84], [13, -84]); poly(g, C.ironDark, [[-9, -98], [9, -98], [13, -122], [-13, -122]]); poly(g, "#1a1a1d", [[-6.6, -100], [6.6, -100], [10, -120], [-10, -120]]); line(g, "#565a60", 1.2, [4, -102], [7, -118]); poly(g, C.ironDark, [[-15, -122], [0, -136], [15, -122]]); line(g, "#0a0808", 1.4, [0, -101], [0, -108]); },
  // Out, and the ladder is still up against it.
  ladder(g) { props.lamppost(g); for (const x of [14, 26]) { line(g, C.woodDark, 5, [x + 10, 4], [x - 9, -92]); line(g, C.wood, 2, [x + 11, 3], [x - 8, -91]); } for (let i = 0; i < 8; i++) line(g, C.wood, 2.6, [22 - i * 2.3, -6 - i * 11], [35 - i * 2.4, -6 - i * 11]); curve(g, "#5d6f7a", 5, [8, -58], [2, -44], [7, -30]); },
  // A lamp for everybody who had this job. None of them has a name on it.
  lanterns(g) { shade(g, 46); for (let i = 0; i < 9; i++) { const x = -40 + (i % 5) * 19 + (i > 4 ? 9 : 0), y = i > 4 ? 3 : -8, k = i > 4 ? 1.1 : 0.95; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(((i * 7) % 5 - 2) * 0.08); curve(g, C.ironDark, 2, [-5, -18], [0, -29], [5, -18]); poly(g, C.ironDark, [[-7, 0], [7, 0], [6, -19], [0, -23], [-6, -19]]); poly(g, i === 6 ? "#7a4a1c" : "#17171a", [[-4.6, -3], [4.6, -3], [4, -16], [-4, -16]]); line(g, C.iron, 1, [-5.6, -18], [5.6, -18]); g.restore(); } },
  milestone(g) { shade(g, 24); blob(g, "#2f332b", [[-19, 4], [-20, -34], [-12, -48], [12, -48], [20, -34], [19, 4]]); blob(g, "#6a6a5c", [[-12, 2], [-13, -34], [-6, -43], [10, -43], [16, -33], [15, 2]]); g.fillStyle = "#24241d"; g.font = "bold 9px Georgia, serif"; g.textAlign = "center"; g.fillText("WORKS", 1, -28); g.fillText("0", 1, -15); },
  // Set down neatly, at the side, in pairs.
  boots(g) { shade(g, 42); for (let i = 0; i < 5; i++) for (const d of [0, 7]) { const x = -36 + i * 17 + d, y = (i % 2) * 4 - 2; blob(g, "#0f0a08", [[x - 4, y + 1], [x - 4, y - 14], [x + 3, y - 14], [x + 3.6, y - 5], [x + 9, y - 3], [x + 9, y + 2]]); blob(g, "#4a372a", [[x - 1, y], [x - 1, y - 12], [x + 2, y - 12], [x + 2.4, y - 4], [x + 6, y - 2.4]]); } },
  stile(g) { shade(g, 46); for (const x of [-40, 0, 40]) { limb(g, C.woodDark, [[x, 4], [x + 1, -52]], 9, 7); limb(g, C.wood, [[x + 1.6, 2], [x + 2.4, -51]], 3, 2.4); } for (const y of [-14, -30, -45]) { line(g, C.woodDark, 6, [-46, y], [46, y - 2]); line(g, C.wood, 2, [-45, y - 1], [45, y - 3]); } curve(g, "#6d4a30", 5, [16, -46], [12, -28], [18, -12]); },
};
export const flats = {
  ruts(g) { for (const y of [-12, 12]) { curve(g, "rgba(8,7,9,.6)", 6, [-54, y], [-10, y - 4], [54, y + 1]); curve(g, "rgba(150,142,140,.18)", 1.6, [-54, y - 4], [-10, y - 8], [54, y - 3]); } },
  stubs(g) { for (let i = 0; i < 9; i++) { const x = Math.sin(i * 2.4) * 40, y = Math.cos(i * 1.9) * 16; oval(g, "#0f0a07", x, y + 2, 6, 3); blob(g, C.waxDark, [[x - 4, y + 2], [x - 3, y - 6], [x + 3, y - 6], [x + 4, y + 2]]); oval(g, C.wax, x, y - 5, 2.6, 1.3); line(g, "#0a0605", 1, [x, y - 5], [x + 0.6, y - 8]); } },
  bones: yardFlats.bones,
};
