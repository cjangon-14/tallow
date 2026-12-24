/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The seven who carry the lamp. Feet at 0, facing right, about sixty tall.
 * Each has a build, a walk and an outline of their own, so that they can be told apart by shape alone.
 */
import { coats } from "../engine/data.js";
import { TAU, C, blob, poly, oval, line, curve, limb, hand } from "./draw.js";

/** Cloth lit from the right, dark at the back. */
const lit = (g, x0, x1, ...cols) => { const f = g.createLinearGradient(x0, 0, x1, 0); cols.forEach((c, i) => f.addColorStop(i / (cols.length - 1), c)); return f; };
const fold = (g, dark, light, ...pts) => { curve(g, dark, 1.5, ...pts); if (light) curve(g, light, 0.7, ...pts.map(([x, y]) => [x + 1.2, y])); };
const eye = (g, x, y, w, h, col) => { oval(g, "rgba(30,10,8,.5)", x - 0.2, y + 0.2, w + 1.1, h + 1.1); oval(g, C.hole, x, y, w, h); oval(g, col, x + w * 0.3, y, w * 0.4); };

function legs(g, s, c, idle, { cloth = ["#17100d", "#2f231c"], boot = ["#0f0a08", "#33271f"], w = 5.6, gap = 2.4, reach = 9, bare = null }) {
  for (const d of [-1, 1]) {
    const k = s * d, lift = idle ? 0 : Math.max(0, c * d) * 4.5, x = d * gap + k * reach, knee = [d * gap + k * reach * 0.6 + 1.2 + lift * 0.5, -10 - lift * 0.5], col = d < 0 ? cloth[0] : cloth[1];
    limb(g, cloth[0], [[d * gap * 0.8, -21], knee, [x, -4 - lift]], w, w * 0.74); limb(g, col, [[d * gap * 0.8 + 0.8, -21], [knee[0] + 0.9, knee[1]], [x + 0.6, -4 - lift]], w * 0.5, w * 0.36);
    g.save(); g.translate(x, -lift); g.rotate(lift * 0.07);
    if (bare) { blob(g, bare[0], [[-3, 1], [-2.4, -5], [2, -5], [4, -2], [7.6, -0.6], [7.4, 1.2]]); blob(g, bare[1], [[0, 0], [0.6, -4.4], [2, -4], [4, -1.6], [6.6, -0.2]]); for (let i = 0; i < 3; i++) line(g, bare[0], 0.6, [5 + i * 0.9, -0.8 + i * 0.4], [5.6 + i * 0.9, 0.8]); }
    else { blob(g, boot[0], [[-3.8, 1], [-3.8, -8], [3, -8], [3.4, -3.4], [8.6, -2.6], [8.8, 1.2]]); blob(g, boot[1], [[-0.4, -1], [0, -7], [2.4, -7], [2.8, -3], [6.6, -1.8], [6, -0.4]]); line(g, "#060403", 1.5, [-3.6, 1], [8.2, 1.1]); line(g, "#060403", 0.8, [-3.4, -5], [3, -4.8]); }
    g.restore();
  }
}

/** A closed hand round something: four fingers over the top of it, and the thumb across. `a` turns it; at 0 it holds a bar that lies flat. */
function fist(g, x, y, [dark, light], k = 1, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k);
  blob(g, dark, [[-5.4, -2.6], [-3.6, -4.8], [3.6, -4.9], [5.3, -2.6], [5, 2], [2.6, 3.4], [-2.8, 3.4], [-5.2, 2]]);
  blob(g, light, [[-4.6, -2.6], [-3, -4.2], [3.2, -4.3], [4.6, -2.4], [3.4, -0.4], [-3.6, -0.4]]);
  for (let i = 0; i < 4; i++) { const u = -3.6 + i * 2.35; line(g, light, 1.75, [u, -1.4], [u + 0.1, 1.7 - Math.abs(i - 1.4) * 0.35]); }
  for (let i = 0; i < 3; i++) line(g, dark, 0.55, [-2.4 + i * 2.35, -2.6], [-2.4 + i * 2.35, 2]);
  g.restore();
}

/** The near arm, and the lamp at the end of it. Always held toward the dark. */
function carry(g, s, p, idle, [dark, mid, light], { from = [1, -36], elbow = [9, -26], cuff = null, skin = [C.skinDark, C.skin], w = 7.4 } = {}) {
  const wrist = [15.4, -33];
  limb(g, dark, [from, elbow, wrist], w, w * 0.72); limb(g, mid, [[from[0] + 0.6, from[1] - 0.6], [elbow[0] + 0.3, elbow[1] - 1], [wrist[0] - 0.6, wrist[1] - 0.5]], w * 0.62, w * 0.44); curve(g, light, 1.1, [from[0] + 2, from[1] - 2], [elbow[0] + 0.6, elbow[1] - 3], [wrist[0] - 1, wrist[1] - 1.8]);
  for (const k of [0.36, 0.7]) line(g, dark, 0.8, [elbow[0] + (wrist[0] - elbow[0]) * k, elbow[1] + (wrist[1] - elbow[1]) * k - 2.4], [elbow[0] + (wrist[0] - elbow[0]) * k + 1.4, elbow[1] + (wrist[1] - elbow[1]) * k + 1.6]);
  if (cuff) line(g, cuff, 2.4, [14.2, -35.8], [16.2, -30.2]);
  const sw = idle ? Math.sin(p) * 0.05 : s * 0.16;
  g.save(); g.translate(20.2, -32.6); g.rotate(sw);
  // A ring big enough to put a hand through.
  curve(g, C.ironDark, 2.2, [-5.4, 9.6], [-5.8, 1.4], [-3, -1], [3, -1], [5.8, 1.4], [5.4, 9.6]); curve(g, C.iron, 1, [-5, 9.6], [-5.3, 1.8], [-2.8, -0.8], [3, -0.8], [5.4, 1.8], [5, 9.6]);
  g.translate(0, 3.4);
  poly(g, C.ironDark, [[-2.2, 3.6], [-1.6, 1.4], [1.6, 1.4], [2.2, 3.6]]); poly(g, C.ironDark, [[-7, 8], [-3.4, 3.4], [3.4, 3.4], [7, 8]]); poly(g, C.iron, [[1, 7.2], [1, 4.2], [3, 4.2], [5.2, 7.2]]);
  const f = g.createRadialGradient(0, 14, 0.5, 0, 13, 8); f.addColorStop(0, "#fffbe2"); f.addColorStop(0.4, "#ffd77e"); f.addColorStop(1, "#d98a34"); g.fillStyle = f; g.fillRect(-5.4, 8, 10.8, 12);
  g.fillStyle = "#b9742c"; g.fillRect(-5.4, 17.4, 10.8, 2.6); oval(g, C.wax, 0, 17.6, 2.4, 1.2); blob(g, "#fffef0", [[-1.9, 16.8], [-1.6, 13], [0.2, 9.4], [1.8, 13], [1.9, 16.8]]);
  for (const x of [-5.6, 5.6]) line(g, C.ironDark, 1.7, [x, 8], [x, 20]); line(g, "rgba(40,24,14,.75)", 0.7, [0, 8], [0, 11]); line(g, "rgba(40,24,14,.75)", 0.8, [-5, 13.4], [-2.6, 13.4]); line(g, "rgba(40,24,14,.75)", 0.8, [2.6, 13.4], [5, 13.4]);
  poly(g, C.ironDark, [[-7.4, 20], [7.4, 20], [5.8, 23.4], [-5.8, 23.4]]); line(g, C.iron, 0.9, [0, 21], [6, 21]);
  g.restore();
  // Fingers over the ring, so that it is really being held.
  limb(g, skin[0], [wrist, [18.4, -33.4]], 4.2, 4.2); fist(g, 20.2, -33, skin, 0.94);
}

const draw = {
  /** The lamplighter. Nineteen years of weather, and the pole still on her back. */
  maud(g, { s, c, p, idle }) {
    const K = ["#24170f", "#583a25", "#8f6640"], wind = idle ? Math.sin(p) * 1.4 : s * 3;
    line(g, C.woodDark, 3, [-18, -5], [-7, -76]); line(g, C.woodLight, 1, [-17.2, -6], [-6.2, -75]); curve(g, C.iron, 2, [-7, -75], [-7, -86], [1, -86], [1, -79]); line(g, C.linenDark, 2.6, [-7, -77], [-6.4, -83]); for (const y of [-68, -64]) line(g, C.brassDark, 3.6, [-9.4 - (y + 68) * 0.16, y], [-7.4 - (y + 68) * 0.16, y - 1]);
    // The end of a scarf that somebody made for her.
    curve(g, "#7d5418", 4.6, [-6, -43], [-15 - wind, -42], [-20 - wind * 1.4, -35 + c * 2], [-27 - wind, -37 + c * 3]); curve(g, "#b98431", 2, [-6, -44], [-15 - wind, -43], [-20 - wind * 1.4, -36 + c * 2], [-26 - wind, -38 + c * 3]);
    legs(g, s, c, idle, {});
    poly(g, lit(g, -14, 13, "#1b110b", "#472e1d", K[1], "#7a5434"), [[-14 - s * 2, -6], [-11, -24], [-8, -42], [7, -43], [10.5, -24], [14 - s * 1.5, -7], [10, -10], [7.6, -4], [3, -10], [0, -3], [-4, -10], [-9, -3]]);
    for (const x of [-7, -2, 7]) fold(g, "#1f140d", x > 0 ? "#8a6040" : null, [x * 0.7, -26], [x, -17], [x * 1.3 - s, -8]);
    line(g, "#150d08", 2.8, [-10, -23], [10.4, -22]); g.fillStyle = C.brass; g.fillRect(3.4, -24.4, 3.6, 3.8); g.fillStyle = "#150d08"; g.fillRect(4.6, -23.3, 1.3, 1.6);
    // Oil can, wick, and the snuffer she never uses.
    blob(g, C.ironDark, [[-12, -11], [-11.6, -20], [-5.4, -20], [-5, -11]]); blob(g, C.iron, [[-8, -12], [-8, -19], [-5.8, -19], [-5.8, -12]]); line(g, C.iron, 1.2, [-11, -20], [-14.4, -25]);
    oval(g, C.linen, 1.4, -18.6, 2.7, 2.3); for (const x of [0.2, 1.6, 3]) line(g, C.linenDark, 0.5, [x, -20.4], [x, -16.8]);
    // Two capes, both hers.
    poly(g, lit(g, -14, 13, "#24170f", "#523522", "#7d5636"), [[-14, -27], [-10.5, -44], [7, -45], [13, -28], [9, -30.5], [5.6, -26], [1, -30.5], [-3.4, -26], [-8.6, -30.5]]);
    poly(g, lit(g, -13, 12, "#2c1c12", "#64432a", "#95693f"), [[-12.6, -35], [-9, -47], [6, -48], [11.4, -36], [7.6, -38.6], [3.4, -34], [-1.6, -38.6], [-6.6, -34]]);
    // The hood, and most of a face.
    blob(g, lit(g, -15, 12, "#1c120b", "#4d3220", "#8a6040"), [[-9, -40], [-13.5, -52], [-15.6, -67], [-3, -68], [9, -65], [13.4, -53], [10, -41], [2, -38]]); fold(g, "#1f140d", null, [-13, -64], [-8, -54], [-7, -43]); fold(g, "#2a1b11", null, [-5, -66], [-1, -60], [-1, -50]);
    blob(g, "#070404", [[0, -56], [6, -62.5], [12.6, -56], [12.6, -46], [7, -40], [0, -44]]);
    blob(g, lit(g, 1, 12, "#5b4636", "#a58b6c", "#cbb491"), [[2, -55], [6.6, -59.6], [11.4, -56], [12, -50.6], [10, -43.6], [6.4, -41.4], [2.6, -45]]); poly(g, "#d6bf9b", [[11, -53], [13.6, -48.8], [10.8, -48]]); blob(g, "rgba(60,30,20,.5)", [[4, -48], [7, -48.6], [8, -45], [5.6, -43.6]]);
    eye(g, 8.8, -52.6, 1.7, 1.4, "#ffd98c"); line(g, "#4a382b", 1.1, [6.4, -55.2], [10.8, -54.8]); line(g, "#3a1a14", 1.1, [8.2, -45.6], [11.2, -46]); curve(g, "#a9a08d", 1.1, [3, -58.6], [4.6, -52], [2.8, -45]); curve(g, "#8a8272", 0.9, [4.4, -59.6], [6, -55], [4.6, -49]);
    blob(g, "#7d5418", [[-8, -41], [-5, -46.4], [3, -43], [11, -45], [11.6, -40], [4, -36.4], [-5, -37]]); curve(g, "#c08c38", 1.8, [-5, -43.6], [3, -39.8], [10.4, -42.4]); for (const x of [-2, 2, 6]) line(g, "#54370f", 0.7, [x, -42], [x - 0.8, -38.4]);
    carry(g, s, p, idle, K, { cuff: "#1c110a" });
  },

  /** The sexton. Twice as wide as anyone needs to be, and he leans into it. */
  crake(g, { s, c, p, idle }) {
    const K = ["#191d16", "#3d4433", "#6f775a"];
    // The spade has buried most of the parish.
    line(g, C.woodDark, 3.8, [-23, 0], [-13, -62]); line(g, C.woodLight, 1.3, [-22, -1], [-12.2, -60]); line(g, C.woodDark, 3.4, [-28, 0], [-18, 1.4]); blob(g, C.ironDark, [[-20, -58], [-20.6, -76], [-13, -86], [-4.6, -75], [-6.6, -57]]); blob(g, C.iron, [[-13, -60], [-13, -80], [-7, -74], [-8.4, -60]]); line(g, C.stoneLight, 0.9, [-12, -83], [-6, -75]); blob(g, "#3a2616", [[-19, -77], [-13, -85], [-8, -79], [-11, -73], [-15, -75]]); line(g, C.blood, 1.6, [-15, -74], [-15.4, -66]);
    legs(g, s, c, idle, { w: 7.6, gap: 4.4, reach: 7.6, boot: ["#14100b", "#4a3a26"] }); for (const d of [-1, 1]) oval(g, "#5a4326", d * 4.4 + s * d * 7.6 + 2, -1.2, 5, 1.6);
    poly(g, lit(g, -19, 17, "#10130d", "#2c3225", K[1], "#5d654c"), [[-18 - s * 1.6, -5], [-17, -26], [-14, -44], [9, -46], [15.6, -28], [16 - s, -6], [11, -9], [8, -4], [2, -9], [-3, -3.4], [-8, -9], [-13, -3.4]]);
    for (const x of [-11, -4, 10]) fold(g, "#14170f", x > 0 ? "#79815f" : null, [x * 0.8, -27], [x, -17], [x * 1.16 - s, -8]);
    line(g, "#14170f", 1.1, [4, -43], [5.4, -24], [5, -9]); for (const y of [-38, -31]) oval(g, C.linenMid, 7.6, y, 1.2); for (const [x, y, a, b] of [[-9, -9, 5, 2.4], [6, -12, 4, 2], [-13, -17, 2.6, 2]]) oval(g, "rgba(84,60,32,.75)", x, y, a, b, 0.2);
    // Rope for lowering. It comes back up lighter.
    line(g, "#0f0b07", 3.4, [-16.4, -24], [15, -23]); for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? "#a08a5c" : "#6d5b38"; g.lineWidth = 1.7; g.beginPath(); g.ellipse(-10.5, -17.5, 5.6 - i * 0.9, 7.4 - i * 1.3, 0.15, 0, TAU); g.stroke(); } line(g, "#a08a5c", 1.5, [-7, -12], [-5.6, -5]);
    // Shoulders like a door.
    blob(g, lit(g, -20, 16, "#171b13", "#363d2d", "#6a7255"), [[-20, -31], [-18, -46], [-7, -52], [7, -51], [15, -43], [13, -33], [0, -37], [-12, -29]]); for (let i = 0; i < 4; i++) line(g, C.linenDark, 0.9, [-13 + i * 3, -36.5 - i * 0.7], [-12 + i * 3, -33.8 - i * 0.8]);
    limb(g, K[0], [[-14, -42], [-21, -31], [-17, -26]], 8.4, 6.4); limb(g, K[1], [[-14, -43], [-20.4, -32], [-17, -27]], 4.6, 3.4); fist(g, -19.4, -25.4, [C.skinDark, "#bd9d80"], 1.12, 1.42);
    // Sunk between them, a face he has mostly given up on.
    blob(g, lit(g, -4, 14, "#4c3b2e", "#94795f", "#c3a585"), [[-4, -47], [-2, -58], [7, -60], [13, -55], [13, -46], [6, -42]]); blob(g, "#b98d70", [[11, -54], [16.4, -50.4], [15.4, -47], [10.6, -47.6]]); oval(g, "rgba(150,52,34,.5)", 14.4, -48.8, 1.7, 1.3);
    eye(g, 9.4, -53.4, 1.8, 1.4, "#f0d9a4"); line(g, "#a39b88", 2.2, [6.4, -56], [12, -55.4]); line(g, C.raw, 1.2, [4, -58], [6, -50]); for (const y of [-56, -53.6, -51.4]) line(g, "#d0a58c", 0.7, [3.2 + (y + 56) * 0.2, y], [6 + (y + 56) * 0.2, y - 0.8]);
    blob(g, lit(g, -4, 15, "#4d483e", "#8f8878", "#c9c2ad"), [[-4, -49], [3, -47.6], [9, -48.6], [15.6, -46.6], [15, -36], [9.6, -25 + s * 0.5], [4, -29], [-1, -36]]); for (let i = 0; i < 8; i++) curve(g, i % 2 ? "#e0d9c4" : "#5f594d", 0.9, [-1 + i * 1.9, -46], [0.6 + i * 1.6, -38], [3.4 + i * 0.95, -29.6 + (i % 3) * 1.4]); line(g, "#2a1712", 1.4, [9.4, -45.6], [13.8, -45.8]); poly(g, "#5a4326", [[3, -35], [5.4, -36], [5, -32.4]]);
    blob(g, "#0e0c09", [[-13, -56], [-4, -60.6], [8, -60.4], [21, -55], [8, -56.6]]); blob(g, lit(g, -8, 11, "#12100c", "#2b2620", "#4d463a"), [[-7, -57], [-7.6, -69], [-1, -73], [4, -70], [10, -72], [10.6, -57.4]]); line(g, "#5a1a12", 2.6, [-6.6, -60], [10, -60]); line(g, "#0b0907", 0.9, [2, -71], [1.4, -63]); poly(g, C.linen, [[5, -61], [9.4, -66], [11, -64.6], [7.4, -60]]);
    carry(g, s, p, idle, K, { from: [4, -42], elbow: [11.6, -29], w: 9, skin: [C.skinDark, "#b08f70"] });
  },

  /** The bell-ringer. All tendon and hair, with the thing that deafened her strapped to her back. */
  isolde(g, { s, c, p, idle }) {
    const K = ["#2a100f", "#6a2c29", "#a5584a"], sway = idle ? Math.sin(p) * 0.03 : s * 0.09, fly = idle ? Math.sin(p) : s * 2;
    legs(g, s, c, idle, { cloth: ["#6a5240", "#b89a7c"], w: 4.4, gap: 1.9, reach: 11, bare: ["#7a604b", "#c0a283"] }); for (const d of [-1, 1]) { const x = d * 1.9 + s * d * 11; for (let i = 0; i < 3; i++) line(g, i % 2 ? C.linenDark : C.linen, 1.5, [x - 2.4, -5.6 - i * 2 - (idle ? 0 : Math.max(0, c * d) * 4.5)], [x + 2.6, -6.4 - i * 2 - (idle ? 0 : Math.max(0, c * d) * 4.5)]); }
    // A skirt for climbing in.
    poly(g, lit(g, -12, 11, "#1b0c0b", "#4a201d", "#7d3a32"), [[-11 - s * 2.4, -11], [-6, -26], [5, -27], [11 - s * 2, -13], [7, -15], [5.4, -10], [1.4, -15], [-1.4, -8], [-5, -14], [-8, -7]]); for (const x of [-4, 1, 5]) fold(g, "#1d0c0b", x > 0 ? "#96483c" : null, [x * 0.6, -25], [x, -19], [x * 1.5 - s, -13]);
    // The bell. Bronze, cracked, and it wants to swing.
    g.save(); g.translate(-11, -52); g.rotate(0.3 + sway); line(g, C.woodDark, 4, [-8, 0], [9, 0]); line(g, C.woodLight, 1.2, [-7, -0.8], [8, -0.8]); curve(g, "#8a672c", 2, [-3, 1], [-3, -4], [0, -5], [3, -4], [3, 1]);
    const bell = (w, h) => { g.beginPath(); g.moveTo(-5 * w, 2); g.bezierCurveTo(-10 * w, 4, -8 * w, 16 * h, -10.4 * w, 21 * h); g.quadraticCurveTo(-12 * w, 25.4 * h, -16 * w, 28 * h); g.lineTo(16 * w, 28 * h); g.quadraticCurveTo(12 * w, 25.4 * h, 10.4 * w, 21 * h); g.bezierCurveTo(8 * w, 16 * h, 10 * w, 4, 5 * w, 2); g.closePath(); };
    bell(1, 1); g.fillStyle = lit(g, -15, 15, "#5a3f17", "#a67a2e", "#f2ce74", "#c4933c", "#8a6526"); g.fill(); for (const [y, w] of [[7, 8.4], [9.4, 8.6], [21, 10.4], [23.6, 11.6]]) curve(g, "#4a3312", 1, [-w, y], [0, y + 2.2], [w, y]); oval(g, "#120b05", 0, 28, 15.4, 3.4); oval(g, "#6d4f1e", 0, 28.6, 12.6, 2); oval(g, "#0b0603", 0, 28.2, 12.4, 2.2); line(g, C.ironDark, 1.6, [0, 26], [Math.sin(p) * 4, 30]); oval(g, C.ironDark, Math.sin(p) * 4, 31, 3.2, 3); oval(g, C.iron, Math.sin(p) * 4 + 0.8, 30.2, 1.2);
    line(g, "#1a1006", 1.3, [-9, 25], [-5.6, 18], [-7.6, 13], [-4, 9]); g.restore();
    poly(g, lit(g, -9, 9, "#280f0e", "#5f2825", "#994d40"), [[-7.6, -24], [-8, -43], [5, -44.6], [8, -36], [6.6, -24], [0, -22]]); line(g, "#240d0c", 1, [3.6, -43], [4.4, -24]); for (const y of [-39, -34.6, -30]) line(g, C.brass, 1, [2.6, y], [5.6, y - 0.4]);
    line(g, "#140a07", 2.6, [-7, -42], [7, -27]); line(g, "#140a07", 2.2, [6.6, -42], [-7, -29]); for (const y of [-25.6, -23, -20.4]) { line(g, "#6d5933", 2.3, [-7.4, y], [6.8, y - 0.8]); line(g, "#b09762", 0.8, [-6, y - 0.6], [6, y - 1.3]); }
    // The rest of the rope, hung where she can reach it.
    for (let i = 0; i < 3; i++) { g.strokeStyle = i % 2 ? "#b09762" : "#6d5933"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(-2.4 - s * 0.6, -15, 3.8 - i * 0.9, 6.4 - i * 1.3, 0.1, 0, TAU); g.stroke(); } line(g, "#b09762", 1.3, [-1, -10], [0.6 - s, -4.6]); for (const q of [-1, 0.4, 1.8]) line(g, "#8c7748", 0.6, [0.6 - s, -4.6], [0.6 - s + q, -2.4]);
    // Hair to her waist, and there was more.
    blob(g, lit(g, -18, 9, "#2a0f08", "#6b2d17", "#a9502b"), [[-6, -40], [-9, -55], [-1, -65], [9, -61], [8, -53], [0, -50], [-4, -40], [-9, -29], [-17 - fly * 1.6, -26 + c], [-15 - fly, -38]]); for (let i = 0; i < 7; i++) curve(g, i % 2 ? "#cb6d3a" : "#3b150a", 0.9, [-3 + i * 1.5, -62.6], [-7.4 + i * 0.8, -51], [-9 + i * 0.7 - fly * 0.5, -40], [-15 + i * 1.1 - fly * 1.3, -28 + (i % 3)]);
    line(g, "#86694f", 4.4, [1.4, -49], [0.6, -43]); blob(g, lit(g, -1, 11, "#7a5e4a", "#c4a486", "#e2c8a6"), [[-1, -57], [4, -62], [9.6, -59], [10.6, -53], [8.6, -47.6], [4.6, -45.8], [0.4, -49]]); poly(g, "#e6cdac", [[9.8, -56.6], [12.2, -52.6], [9.8, -51.8]]);
    eye(g, 7.6, -56, 1.8, 1.7, "#f6e2b0"); line(g, "#4e1f10", 1, [5.4, -59.4], [9.8, -58.6]); line(g, "#4c1a14", 1.1, [6.6, -49.6], [9.6, -50]); for (const [x, y] of [[4, -53.6], [6, -53], [3.6, -51.6]]) oval(g, "#8e5a3c", x, y, 0.45);
    // Cloth over the ears. It has not helped.
    curve(g, C.linenDark, 2.9, [-6.6, -57], [2, -61.4], [10, -59.4]); curve(g, C.linen, 1.8, [-6.4, -57.4], [2, -61.8], [9.8, -59.8]); poly(g, C.linen, [[-6, -57.6], [-12 - fly * 0.7, -55], [-13 - fly, -50 + c], [-9.6, -54]]); line(g, C.linen, 2.9, [0, -60], [0, -47.6]); line(g, C.linenDark, 0.7, [1.4, -59], [1.4, -48.4]); oval(g, C.blood, -0.2, -54.6, 2, 2.9); oval(g, "#9a2416", 0.2, -55, 1, 1.5); line(g, "#8e1d12", 1.2, [0, -52], [1.4, -45], [1, -40]);
    carry(g, s, p, idle, K, { from: [1, -39], elbow: [8.6, -28], w: 5.8, cuff: C.linen, skin: ["#8a6b53", "#d3b594"] });
  },

  /** The schoolmistress. Everything about her is upright, and slightly too long. */
  ashe(g, { s, c, p, idle }) {
    const K = ["#10151b", "#2f3a47", "#667786"], turn = idle ? Math.sin(p) * 0.5 : s;
    // They follow her. She folds a new one for each night.
    for (const [i, x, y] of [[0, -20, -58], [1, -26, -40], [2, 22, -84]]) { const q = p + i * 2.1, bx = x + Math.cos(q) * 2, by = y + Math.sin(q) * 2.4, f = 3 + Math.sin(p * 2 + i) * 2.4; poly(g, C.linenMid, [[bx - 4, by], [bx + 0.6, by - 1.4], [bx - 2, by - 3 - f]]); poly(g, "#e6dab4", [[bx - 5, by + 1], [bx + 5, by - 1.6], [bx + 1, by + 1.8]]); poly(g, C.linen, [[bx - 2, by], [bx + 2, by - 0.8], [bx + 0.4, by - 2 - f]]); line(g, C.rawDark, 0.5, [bx - 2.6, by + 0.7], [bx + 2, by - 0.2]); }
    for (const d of [-1, 1]) { const x = d * 2.4 + s * d * 5.4; blob(g, "#0a0807", [[x - 3, 1.2], [x - 2, -5], [x + 3, -5], [x + 7.6, -0.8], [x + 7, 1.2]]); }
    // Skirts to the ground, stiff as a board.
    poly(g, lit(g, -17, 13, "#0a0e13", "#1f2832", K[1], "#506070"), [[-17 - s * 1.4, -2], [-15, -18], [-9, -31], [-4.4, -37], [5, -37], [8.6, -22], [13 - s, -3], [9, -5], [5, -1.6], [0, -4.6], [-5, -1], [-11, -4.6]]);
    for (const x of [-9, -4, 2, 7]) fold(g, "#0c1116", x > 0 ? "#6d7f8f" : "#35414e", [x * 0.5, -34], [x * 0.9, -20], [x * 1.4 - s, -5]); curve(g, "#0c1116", 2, [-15.6 - s, -7], [-2, -5.6], [12 - s, -7.6]); blob(g, "#141b22", [[-13, -27], [-11, -36], [-3, -37], [-3, -28], [-9, -22]]);
    poly(g, lit(g, -9, 9, "#121820", "#303c49", "#6b7d8d"), [[-5.6, -36], [-9, -52], [-4, -57], [5, -57], [8.4, -50], [5.4, -36]]); line(g, "#0c1116", 1, [2.6, -56], [2.2, -37]); for (let i = 0; i < 6; i++) oval(g, C.linen, 2.5, -53.4 + i * 3.1, 0.75); line(g, C.brassDark, 1.6, [-5.6, -36.6], [5.6, -36.6]); curve(g, C.brass, 0.8, [3, -36], [6, -30], [3.4, -26]); oval(g, C.brass, 3.4, -25, 1.5);
    // The register, held shut against her side. It pushes.
    g.save(); g.translate(-9, -34); g.rotate(0.2 + turn * 0.02); poly(g, "#1c0806", [[-7, 8], [-7, -8], [5, -9], [6, 7.6]]); poly(g, "#7d251b", [[-6, 7], [-6, -7], [4, -8], [4.6, 6.6]]); poly(g, C.linen, [[4, -7.4], [6, -7], [6.6, 6.4], [4.6, 6.4]]); poly(g, C.brass, [[-6, -7], [-2.8, -7.2], [-6, -4]]); poly(g, C.brass, [[-6, 7], [-3, 6.8], [-6, 4]]); for (const y of [-3.4, -0.8]) line(g, C.brass, 0.9, [-3.4, y], [1.8, y - 0.2]); line(g, C.linen, 1, [2, 7], [2.6, 12]); g.restore(); limb(g, K[0], [[-6.4, -52], [-15, -42.5], [-9.4, -31.6]], 5.6, 4.4); limb(g, K[1], [[-6.4, -53], [-14.4, -43], [-9.4, -32.6]], 2.9, 2.2); line(g, "#ece0bc", 1.7, [-11.6, -31.6], [-8, -29.8]); limb(g, "#6f5a47", [[-9.4, -30.4], [-7.6, -28]], 3.4, 3.2); fist(g, -6, -26.6, ["#6f5a47", "#d9c39f"], 0.86, 0.3);
    // Her neck has been let out, and the collar with it.
    limb(g, "#8b7560", [[0, -56], [2.4, -67]], 5.4, 4.6); limb(g, "#c4ad8c", [[1.4, -56], [3.6, -67]], 2.2, 2); poly(g, K[0], [[-5, -55], [-3, -61.6], [5.6, -61], [6, -55], [0, -53]]); line(g, "#ece0bc", 1.8, [-3.2, -61.8], [5.6, -61.2]); oval(g, "#7d1a12", 4.6, -57.4, 1.6); oval(g, "#d4553f", 5, -57.8, 0.6);
    blob(g, "#191613", [[-5, -66], [-6.6, -77], [1, -84], [9, -80], [9, -73], [2, -70]]); blob(g, lit(g, 0, 11, "#7d6753", "#c0a888", "#ddc8a4"), [[-0.4, -75], [4, -80], [9.6, -77], [10.6, -71], [8, -65], [4.6, -63], [0, -67]]); poly(g, "#e3cfab", [[9.8, -75], [12.6, -70.4], [9.8, -69.8]]);
    oval(g, "#191613", -7.6, -80, 5.4, 5); oval(g, "#5d564c", -8.6, -81.6, 2.8, 2); line(g, C.brass, 1, [-13, -84], [-3, -76]); blob(g, lit(g, -7, 10, "#191613", "#38322b", "#6d655a"), [[-5, -72], [-6, -80], [1, -86], [9, -83], [10, -78], [3, -79], [-1, -73]]); for (let i = 0; i < 4; i++) curve(g, i % 2 ? "#928979" : "#1d1916", 0.8, [8 - i * 2, -83], [2 - i, -83.4], [-3 - i * 0.6, -77 + i]); curve(g, "#38322b", 1, [-3, -73], [-5 - turn, -65], [-3.4 - turn, -57]);
    // One glass is whole. There is something behind the other.
    oval(g, "#0b0806", 7.8, -73.4, 3.3, 3.2); oval(g, "#f7e6ae", 7.8, -73.4, 2.4, 2.3); oval(g, C.hole, 8.6, -73.2, 0.9); line(g, "#7a6236", 0.7, [6, -75], [8, -73.4], [7.4, -71.4]); line(g, C.brass, 1, [4.6, -73.8], [-2, -75]); line(g, "#2b1a14", 0.9, [5, -78], [9.8, -77]); line(g, "#32120e", 1.2, [6, -66.8], [9.6, -66.6]); for (let i = 0; i < 4; i++) line(g, "#1d0c09", 0.7, [6.3 + i, -68], [6.4 + i, -65.4]);
    carry(g, s, p, idle, K, { from: [4, -52], elbow: [10, -38], w: 5.6, cuff: "#ece0bc", skin: ["#8b7560", "#d6c09c"] });
  },

  /** Judith. She was buried in her good dress, and she has walked home in it. */
  judith(g, { s, c, p, idle }) {
    const pale = ["#6f7465", "#b3b79f", "#dcdfc6"], K = ["#59564a", "#a19b84", "#dcd5b8"], fly = idle ? Math.sin(p) * 0.8 : s * 2;
    // What she is lying on when she is lying down still comes with her.
    const drag = s * 1.2; poly(g, lit(g, -38, -4, "#4a4536", "#7d765f", "#9d9679"), [[-5, -14], [-13, -10], [-20, -4.6 - c * 0.6], [-27, -3.4], [-32 - drag, -4.4], [-30 - drag, -1.8], [-38 - drag, -0.6], [-31 - drag, 0.4], [-33 - drag, 2], [-22, 1.6], [-19, 2.4], [-14, 1], [-5, 1]]); for (const [a, b] of [[-9, -29], [-8, -25]]) curve(g, "#4a4536", 0.9, [a, -8], [a - 8, -3], [b - drag, -1.4 + (a + 9)]); oval(g, "rgba(58,38,20,.7)", -20, -0.6, 5, 1.5);
    legs(g, s, c, idle, { cloth: [pale[0], pale[1]], w: 4, gap: 2, reach: 8, bare: [pale[0], pale[2]] });
    poly(g, lit(g, -17, 15, "#3f3b30", "#7c7662", K[1], K[2]), [[-16 - s * 2.6, -7], [-9, -27], [-6, -40], [5, -41], [8, -27], [15 - s * 2, -9], [11.6, -11], [10, -5], [6, -10], [3, -3.6], [-1, -10], [-4, -4], [-8, -10], [-11.6, -4]]);
    for (const x of [-7, -2, 4, 9]) fold(g, "#5d5847", x > 0 ? "#f0eacf" : null, [x * 0.5, -30], [x * 0.9, -20], [x * 1.4 - s, -10]);
    // The earth has not come out.
    for (const [x, y, a, b] of [[-9, -9, 6, 3.6], [1, -8, 5, 3], [9.4, -11, 4, 3], [-3, -18, 3, 2], [5, -24, 2, 1.5]]) oval(g, "rgba(58,38,20,.72)", x - s, y, a, b, 0.25); for (let i = 0; i < 6; i++) oval(g, "#33210f", -12 + i * 4.6 - s, -5 - (i % 3) * 2.6, 1);
    line(g, "#4c4636", 2.6, [-7, -27.4], [8, -28]); line(g, "#8e866c", 1, [-6, -28], [8, -28.6]); poly(g, lit(g, -8, 9, "#6d6856", "#b8b196", "#e8e1c4"), [[-8, -28], [-9, -42], [-3, -45], [5, -45], [8.4, -40], [8, -28]]); for (let i = 0; i < 4; i++) line(g, "#7a735c", 0.9, [-4, -40 + i * 3], [6, -40.8 + i * 3]); for (const [x, d] of [[-3, 1], [2, -1], [6, 1]]) curve(g, "#efe8cd", 1.6, [x - 2, -44], [x, -41.6 + d * 0.4], [x + 2, -44]);
    // Two of the nails came up with her.
    for (const [x, y, a] of [[-3.6, -34, 0.5], [3.4, -31.6, -0.4]]) { oval(g, "#5e130c", x, y + 0.6, 2.2, 1.7); line(g, C.ironDark, 2, [x, y], [x - Math.sin(a) * 5, y - 5]); line(g, "#8d8478", 2.4, [x - Math.sin(a) * 5 - 1.8, y - 5], [x - Math.sin(a) * 5 + 1.8, y - 5.4]); line(g, C.blood, 1, [x, y + 1], [x + 0.4, y + 7]); }
    // This hand did the digging. There is not much left of it.
    limb(g, K[0], [[-6, -41], [-12, -31]], 5, 5.6); limb(g, K[1], [[-6, -42], [-11.4, -32]], 2.6, 3); poly(g, K[0], [[-15, -31], [-9, -30], [-10, -26], [-12, -29], [-14, -25]]); line(g, C.linen, 1.8, [-12, -29], [-12.6 - fly * 0.5, -21]); line(g, C.linenMid, 0.9, [-11, -29], [-11.4 - fly * 0.5, -21]); for (let i = 0; i < 4; i++) line(g, i % 2 ? C.linen : C.tooth, 1.1, [-12.6 - fly * 0.5, -21], [-15 + i * 1.7 - fly * 0.6, -17], [-15.4 + i * 1.9 - fly * 0.6, -12.6 - (i % 2)]);
    limb(g, pale[0], [[0.6, -44], [2.6, -50]], 4.4, 4); g.save(); g.translate(2, -48); g.rotate(0.16 + (idle ? Math.sin(p) * 0.03 : 0));
    // Hair first and last. It kept growing.
    blob(g, lit(g, -14, 10, "#050404", "#17120f", "#2f2721"), [[-3, 2], [-9, -8], [-6, -18], [4, -20], [10, -13], [8, -4], [0, 0], [-3, 12], [-5, 26 + s], [-13 - fly, 24], [-11, 8]]);
    blob(g, lit(g, -1, 10, "#7b8070", "#bcc0a8", "#e2e5cd"), [[-0.6, -10], [4, -15], [9, -12], [10.2, -6], [7.6, 0], [4, 2], [0, -2]]); poly(g, "#e4e7d0", [[9.4, -9.6], [11.8, -5.8], [9.4, -5]]); oval(g, "rgba(70,62,72,.7)", 7, -8.6, 3.2, 3); oval(g, C.hole, 7.2, -8.6, 2.2, 2.1); oval(g, "#eef6d2", 7.8, -8.6, 0.95); line(g, "#4a2a2c", 1.2, [5.4, -1.8], [9.4, -2.4]); line(g, "#33210f", 1.1, [8, -2], [8.4, 1.6]); for (const [x, y] of [[3, -4], [4.4, -2.6]]) oval(g, "#5b4227", x, y, 0.9, 0.7);
    curve(g, "#565b52", 0.6, [2, -12], [3.4, -9], [2.4, -6]); curve(g, "#565b52", 0.6, [3.4, -9], [5, -7.4], [4.6, -5]);
    blob(g, lit(g, -8, 9, "#090706", "#1d1713", "#40362d"), [[-6, -6], [-7, -16], [2, -21], [10, -16], [9, -12], [3.6, -13], [1, -6], [0.6, 6], [-3, 14 + s], [-6, 6]]); for (let i = 0; i < 6; i++) curve(g, i % 2 ? "#5a4d41" : "#0a0807", 0.8, [6 - i * 1.7, -18], [0.4 - i, -11], [-1 - i * 0.8, 2], [-2.4 - i * 1.4 - fly * 0.4, 14 + (i % 3) * 3]); for (const [a, b] of [[3, 8], [5.4, 3]]) curve(g, "#120e0b", 0.8, [a + 1, -15], [a + 1.6, -6], [a - 1, b]);
    // Her father tied this.
    const flap = Math.abs(s) * 1.6; for (const d of [-1, 1]) { poly(g, "#a8905c", [[-6, -14], [-6 + d * 7, -19 + flap], [-6 + d * 6.4, -10.6]]); poly(g, "#e6d3a0", [[-6, -14.4], [-6 + d * 5.8, -17.6 + flap], [-6 + d * 5, -13]]); } line(g, "#c9b27c", 1.8, [-6.6, -13], [-9 - fly * 0.6, -5]); line(g, "#a8905c", 1.6, [-5.4, -13], [-5.6 - fly * 0.4, -4.4]); oval(g, "#e6d3a0", -6, -14, 1.7);
    g.restore();
    // They were in there with her.
    for (const [i, x, y] of [[0, -19, -54], [1, 15, -64], [2, -22, -34]]) { const q = p + i * 2.3, mx = x + Math.sin(q) * 3, my = y + Math.cos(q * 1 + i) * 2.4, f = 1.4 + Math.abs(Math.sin(p * 2 + i)) * 2.6; for (const d of [-1, 1]) { blob(g, "#7b6c50", [[mx, my], [mx + d * f * 1.6, my - 4], [mx + d * f * 1.9, my], [mx + d * f, my + 2.6]]); oval(g, "#d8c79a", mx + d * f, my - 1.2, f * 0.32, 0.9); } line(g, "#1d150e", 1.3, [mx, my - 2], [mx, my + 2.6]); }
    carry(g, s, p, idle, K, { from: [1, -41], elbow: [9, -29], w: 5.4, skin: pale });
  },

  /** What is left of the sun. It is holding the shape of a person out of habit. */
  yesterday(g, { s, c, p, idle }) {
    const lean = idle ? Math.sin(p) * 1.6 : -4 - s * 1.6, run = "#f0cd80";
    // It leaves some of itself behind at every step.
    oval(g, "#7a5520", -2, 0, 17, 3.2); oval(g, "#c1903f", -1, -0.6, 14, 2.3); oval(g, "#e9c578", 3, -1, 7, 1.3); oval(g, "#a87a31", -22 - s, 0.4, 5, 1.4); oval(g, "#a87a31", -30, 0.8, 2.6, 0.9);
    for (const d of [-1, 1]) { const k = s * d, lift = idle ? 0 : Math.max(0, c * d) * 3.4, x = d * 3 + k * 8; limb(g, "#80591f", [[d * 2.4, -20], [d * 3 + k * 5 + 1, -10 - lift * 0.5], [x, -2 - lift]], 7, 8.4); limb(g, d < 0 ? "#b98a3c" : "#e0b562", [[d * 2.4 + 1, -20], [d * 3 + k * 5 + 2, -10 - lift * 0.5], [x + 1, -3 - lift]], 3.4, 4.4); blob(g, d < 0 ? "#94692a" : "#c89744", [[x - 5, 1 - lift * 0.6], [x - 4, -5 - lift], [x + 4, -5 - lift], [x + 8, 0 - lift * 0.6], [x + 2, 2 - lift * 0.4]]); }
    // Lit from the inside. The ribs show.
    const f = g.createRadialGradient(3, -36, 1, 1, -31, 24); f.addColorStop(0, "#fff6cf"); f.addColorStop(0.28, "#ffd070"); f.addColorStop(0.62, "#c98a34"); f.addColorStop(1, "#6d461a");
    blob(g, f, [[-14 - s, -5], [-12, -22], [-11, -40], [-6, -48], [5, -48.6], [11, -41], [11, -24], [13 - s, -7], [7, -10], [2, -4], [-4, -10], [-9, -3]]);
    for (let i = 0; i < 4; i++) { curve(g, "rgba(120,62,16,.62)", 1.5, [2.4, -41 + i * 4.2], [8 - i * 0.6, -41.6 + i * 4.2], [9 - i * 0.8, -36.6 + i * 4]); curve(g, "rgba(100,52,14,.62)", 1.5, [1, -41 + i * 4.2], [-6 + i * 0.4, -41 + i * 4.2], [-7.6 + i * 0.6, -36 + i * 4]); } line(g, "rgba(120,62,16,.55)", 1.7, [1.7, -43], [1.7, -24]); oval(g, "#fffbe4", 4, -36, 2.4, 3);
    // Everything it wore has run together.
    for (const [x, y, l, w] of [[-12, -30, 17, 3.6], [-7.6, -22, 15, 3.2], [-3, -18, 9, 2.8], [6.6, -20, 13, 3.2], [11, -32, 14, 3.4]]) { limb(g, "#a4742c", [[x, y], [x + 0.4, y + l]], w * 0.8, w); limb(g, run, [[x + 0.6, y], [x + 1, y + l]], w * 0.34, w * 0.5); oval(g, run, x + 0.5, y + l, w * 0.5, w * 0.66); }
    limb(g, "#80591f", [[-9, -42], [-15, -31], [-13, -21]], 6, 4.6); limb(g, "#d9ac58", [[-9, -43], [-14.4, -32], [-13, -23]], 3, 2.2); for (let i = 0; i < 3; i++) { line(g, "#c1903f", 1.9, [-13, -21], [-15 + i * 2.2, -15]); line(g, run, 1, [-15 + i * 2.2, -15], [-15 + i * 2.2, -11.6 + (i % 2) * 2.4]); }
    // A head, going the way of the rest.
    limb(g, "#a4742c", [[1, -46], [2, -52]], 7, 6); blob(g, lit(g, -9, 12, "#6d461a", "#c18f3f", "#f3d38a", "#ffe9b0"), [[-8, -48], [-9, -60], [-4, -68], [5, -69], [11, -62], [11.6, -53], [7, -45], [0, -44]]); blob(g, "#ffeebb", [[5.6, -48], [6, -64], [8.6, -62], [9.4, -52]]);
    for (const [x, w] of [[3, 2.3], [8.8, 2]]) { oval(g, "#7a3f10", x, -57, w + 1, 3.6); oval(g, "#1a0803", x, -57, w, 2.8); oval(g, "#ffb347", x + 0.3, -56.4, w * 0.5, 1.4); oval(g, "#fff3c4", x + 0.4, -56.2, w * 0.2, 0.6); curve(g, "#9a6824", 1.9, [x, -53.6], [x + 0.6, -48], [x - 0.2, -41]); curve(g, "#ffe7a6", 0.9, [x + 0.8, -53], [x + 1.4, -48], [x + 0.6, -41.6]); } blob(g, "#1a0803", [[4.6, -49.6], [6.6, -52], [8.4, -49.6], [8, -45.6], [5.2, -45.6]]);
    for (const [x, l] of [[-8, 9], [-5, 14], [-1, 6]]) { limb(g, "#b5853a", [[x, -62], [x - 0.4, -62 + l]], 2.4, 3); oval(g, "#e3bd6c", x - 0.2, -62 + l, 1.3, 1.9); } oval(g, "#d9ac58", 1, -68, 7.6, 2.6); oval(g, "#fff0bd", 2, -68.4, 5, 1.5);
    line(g, "#1a0f0a", 1.8, [1.4, -68], [2.2, -74]);
    blob(g, "#b8400f", [[-5, -71], [-5 + lean * 0.4, -79], [1.6 + lean, -90 - c], [8 + lean * 0.4, -79], [8.6, -71], [1.8, -68.6]]); blob(g, "#f6962f", [[-3.6, -71], [-3 + lean * 0.4, -78], [1.8 + lean * 0.9, -86.6 - c], [6.4 + lean * 0.4, -78], [7, -71], [1.8, -69]]); blob(g, "#fff3c4", [[-0.8, -71.4], [0.6 + lean * 0.3, -77], [2 + lean * 0.6, -81], [4 + lean * 0.3, -77], [4.6, -71.4], [2, -69.8]]);
    // No lamp. It never needed one.
    limb(g, "#80591f", [[6, -42], [13, -33], [20, -35]], 6.4, 4.6); limb(g, "#e6bd6a", [[6.6, -43], [13, -34.6], [20, -36]], 3.4, 2.4); for (const [x, l] of [[10, 6], [15, 8]]) { limb(g, "#c1903f", [[x, -34], [x, -34 + l]], 2, 2.4); oval(g, run, x, -34 + l, 1.2, 1.6); } hand(g, "#c1903f", 20, -35, -0.1, 7, 4, 1.1, 1.7, -0.5);
    const y = -43 + Math.sin(p) * 1.2; for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU + p * 0.11, l = i % 2 ? 9.6 : 8; poly(g, "#e2701f", [[24 + Math.cos(q - 0.3) * 5, y + Math.sin(q - 0.3) * 5], [24 + Math.cos(q) * l, y + Math.sin(q) * l], [24 + Math.cos(q + 0.3) * 5, y + Math.sin(q + 0.3) * 5]]); } oval(g, "#f9a53c", 24, y, 5.8); oval(g, "#ffe08c", 24.4, y - 0.4, 4.2); oval(g, "#fffdf0", 24.8, y - 0.8, 2.3);
  },

  /** The juggler's boy. All elbows, in a jacket that was cut down from somebody's costume. */
  tam(g, { s, c, p, idle }) {
    const K = ["#1c2f2d", "#35625c", "#5f978d"];
    // Four clubs in a sling, and one that does not match.
    for (const [x, a, r] of [[-15, -0.42, 0], [-12, -0.24, 1], [-9, -0.05, 0], [-17, -0.62, 1]]) { g.save(); g.translate(x, -40); g.rotate(a); limb(g, C.woodDark, [[0, 10], [0, -4]], 2.6, 4); blob(g, "#0f0a08", [[-4.6, -3], [-4, -17], [0, -20], [4, -17], [4.6, -3]]); blob(g, r ? "#a8392a" : "#d9caa0", [[-3, -4], [-2.8, -16], [0, -18], [2.8, -16], [3, -4]]); line(g, r ? "#d9caa0" : "#a8392a", 1.6, [-3.4, -9], [3.4, -9]); g.restore(); }
    legs(g, s, c, idle, { cloth: ["#2b1712", "#7a2c22"], boot: ["#0f0a08", "#4a3524"], w: 5, gap: 2.8, reach: 11 }); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) poly(g, "#cdbd92", [[d * 3 + s * d * 6 - 1.4, -13 - i * 5], [d * 3 + s * d * 6 + 0.6, -15.6 - i * 5], [d * 3 + s * d * 6 + 2.4, -13 - i * 5], [d * 3 + s * d * 6 + 0.6, -10.4 - i * 5]]);
    // Tails that were made for a taller man.
    poly(g, lit(g, -13, 12, "#142220", K[0], K[1]), [[-11 - s * 2.4, -9], [-9, -24], [6, -24], [8, -17], [1, -18], [-3 - s, -7], [-7, -14]]);
    blob(g, lit(g, -12, 12, K[0], K[1], K[2]), [[-10, -20], [-10.6, -34], [-7, -45], [6, -46], [10, -36], [9.4, -20], [0, -18]]);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) { const x = -3 + i * 6 + (r % 2) * 3, y = -24 - r * 5.4; poly(g, (r + i) % 2 ? "#b8432f" : "#d9b45a", [[x, y - 3.4], [x + 2, y], [x, y + 3.4], [x - 2, y]]); }
    line(g, "#0f0a08", 2.6, [-10, -21], [9.6, -21]); fold(g, "#142220", null, [-8, -40], [-7, -30], [-9, -22]); oval(g, "#d9b45a", 8, -26, 1.1); oval(g, "#d9b45a", 8.4, -32, 1.1);
    // The far hand always has one in the air.
    const t = idle ? p : p * 0.5, hy = -34 + Math.sin(t) * 2; limb(g, K[0], [[-7, -42], [-16, -36], [-19, hy]], 5.4, 4.2); limb(g, K[1], [[-7, -43], [-15.6, -37], [-18.6, hy]], 3, 2.4); hand(g, "#c9a585", -19, hy, -1.7, 6, 4, 0.9, 1.5, 0.3);
    { const k = Math.abs(Math.sin(t)); g.save(); g.translate(-19, hy - 13 - k * 15); g.rotate(t * 2); limb(g, C.woodDark, [[0, 9], [0, 1]], 2.4, 3.6); blob(g, "#0f0a08", [[-4, 2], [-3.4, -9], [0, -12], [3.4, -9], [4, 2]]); blob(g, "#d9caa0", [[-2.8, 1], [-2.4, -8.6], [0, -10], [2.4, -8.6], [2.8, 1]]); line(g, "#a8392a", 1.6, [-3, -4], [3, -4]); g.restore(); }
    // A ruff, gone soft, and an old bruise under one eye.
    for (let i = 0; i < 9; i++) { const q = (i / 8) * Math.PI; oval(g, i % 2 ? "#e4d9ba" : "#a89b7c", 1 + Math.cos(q) * 10, -45 + Math.sin(q) * 3.4, 2.8, 2.6); }
    blob(g, "#6b4f3b", [[-7, -48], [-8, -58], [0, -64], [9, -60], [10, -50], [4, -45]]); blob(g, lit(g, -4, 11, "#8d6c53", "#c9a585", "#e3c6a2"), [[-3, -48], [-4, -57], [2, -61], [9, -58], [10, -51], [5, -46]]); poly(g, "#e3c6a2", [[9, -55], [12, -52], [9, -51]]);
    eye(g, 6.4, -54.4, 1.7, 1.7, "#ffe2a0"); oval(g, "rgba(92,52,92,.5)", 6, -51.8, 2.2, 1.1); line(g, "#5a3424", 1.1, [4, -57.4], [8.4, -57.8]); curve(g, "#7a2c22", 1.2, [5.4, -49], [8, -48], [10, -49.6]);
    for (let i = 0; i < 5; i++) curve(g, i % 2 ? "#b0673a" : "#6d3a20", 2.8, [-3 + i * 1.6, -62], [-7 + i * 0.8, -58 + i], [-8 + i * 0.7, -50 + i * 1.6]);
    // One horn of the cap is missing. He has never said how.
    blob(g, "#4a1410", [[-9, -58], [-8, -66], [1, -70], [9, -65], [10, -59], [0, -62]]); blob(g, "#a8392a", [[0, -61], [0, -68], [6, -67], [9, -61]]); limb(g, "#4a1410", [[-5, -66], [-14, -72], [-19 - s * 2, -64 + c]], 7, 3); limb(g, "#a8392a", [[-5, -67], [-13, -72.6], [-18 - s * 2, -65 + c]], 3, 1.6); oval(g, "#d9b45a", -19.4 - s * 2, -62.4 + c, 2.3); line(g, "#d9b45a", 1.6, [-8.4, -59.4], [0, -62.4], [9.8, -59.8]);
    carry(g, s, p, idle, K, { from: [2, -40], elbow: [9.6, -30], w: 6, cuff: "#d9b45a", skin: ["#8d6c53", "#c9a585"] });
  },
};

export const keeperIds = Object.keys(draw);
/** What of each of them is cloth, and so can be another colour. Yesterday has none, and takes the dye itself. */
const cloth = {
  maud: "24170f 583a25 8f6640 1b110b 472e1d 7a5434 523522 7d5636 2c1c12 64432a 95693f 1c120b 4d3220 8a6040 1f140d 2a1b11",
  crake: "191d16 3d4433 6f775a 10130d 2c3225 5d654c 171b13 363d2d 6a7255 14170f 79815f",
  isolde: "2a100f 6a2c29 a5584a 1b0c0b 4a201d 7d3a32 280f0e 5f2825 994d40 240d0c 1d0c0b 96483c",
  ashe: "10151b 2f3a47 667786 0a0e13 1f2832 506070 141b22 121820 303c49 6b7d8d 0c1116 6d7f8f 35414e",
  judith: "59564a a19b84 dcd5b8 3f3b30 7c7662 5d5847 4a4536 7d765f 9d9679 6d6856 b8b196 e8e1c4 4c4636 8e866c",
  tam: "1c2f2d 35625c 5f978d 142220",
  yesterday: "7a5520 c1903f e9c578 a87a31 80591f b98a3c e0b562 94692a c89744 6d461a a4742c d9ac58 c18f3f f3d38a b5853a e3bd6c e6bd6a",
};
/** The same drawing board, with some of the paints swapped. Light stays light and dark stays dark. */
function dyed(g, id, rgb) {
  const part = new Set(cloth[id].split(" ")), all = [...part].map(bright), top = Math.max(...all);
  const dye = (c) => { if (typeof c !== "string" || !part.has(c.slice(1))) return c; const k = 0.1 + 0.98 * Math.pow(bright(c.slice(1)) / top, 0.9); return `rgb(${rgb.map((v) => Math.round(Math.min(255, v * k))).join(",")})`; };
  return new Proxy(g, {
    get(o, key) {
      const v = o[key];
      if (key === "createLinearGradient") return (...at) => { const f = o.createLinearGradient(...at), add = f.addColorStop.bind(f); f.addColorStop = (k, c) => add(k, dye(c)); return f; };
      return typeof v === "function" ? v.bind(o) : v;
    },
    set(o, key, v) { o[key] = key === "fillStyle" || key === "strokeStyle" ? dye(v) : v; return true; },
  });
}
const bright = (hex) => { const n = parseInt(hex, 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); };

export const keeper = (id, coat = "own") => (g, q) => { const rgb = coats[coat]?.dyes?.[id] ?? coats[coat]?.rgb; return paint(id)(rgb ? dyed(g, id, rgb) : g, q); };
const paint = (id) => (g, { p, idle }) => {
  const s = idle ? 0 : Math.sin(p), c = idle ? 0 : Math.cos(p);
  // Crake lands heavily. Isolde hardly lands at all.
  g.translate(0, -(idle ? Math.sin(p) * 0.5 + 0.5 : Math.abs(c) * { crake: 1.2, isolde: 2.8, ashe: 0.7, yesterday: 0.8, tam: 3.2 }[id] || (idle ? 0 : Math.abs(c) * 1.8)));
  draw[id](g, { s, c, p, idle });
};
