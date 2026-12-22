/**
 * Every figure in the game, drawn in code once at load and kept as bitmaps.
 * Figures are drawn facing right with the origin between the feet, in world units.
 */
import { createRng } from "../engine/rng.js";

const TAU = Math.PI * 2;
export const INK = "#0b0908";
const C = {
  skin: "#b8a88c", skinDark: "#7d6d58", bruise: "#6f6a5c", wax: "#dcc88e", waxDark: "#a88f58",
  cloth: "#2b2524", clothLight: "#453b37", linen: "#a69c86", linenDark: "#6d6454", blood: "#5e1712",
  brass: "#a07a36", brassDark: "#54401d", hair: "#1c1614", tooth: "#cfc19c", hole: "#070404",
};

/* Drawing helpers --------------------------------------------------------- */
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/** Closed smooth shape through midpoints. */
function blob(g, fill, pts) {
  g.beginPath();
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

/** Tapered limb through joints. */
function limb(g, color, pts, w0, w1 = w0) {
  g.strokeStyle = color;
  g.lineCap = g.lineJoin = "round";
  for (let i = 0; i < pts.length - 1; i++) {
    const steps = 5;
    for (let s = 0; s < steps; s++) {
      const a = s / steps, b = (s + 1) / steps, k = (i + a) / (pts.length - 1);
      g.lineWidth = w0 + (w1 - w0) * k;
      g.beginPath();
      g.moveTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * a, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * a);
      g.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * b, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * b);
      g.stroke();
    }
  }
}
function oval(g, fill, x, y, rx, ry, rot = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); }
function line(g, color, w, ...pts) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); }

/** Long thin fingers from a wrist. */
function hand(g, color, x, y, a, len, n = 4, spread = 0.9, w = 1.3) {
  for (let i = 0; i < n; i++) {
    const b = a + (i / (n - 1) - 0.5) * spread;
    const kx = x + Math.cos(b) * len * 0.55, ky = y + Math.sin(b) * len * 0.55;
    line(g, color, w, [x, y], [kx, ky], [kx + Math.cos(b + 0.35) * len * 0.5, ky + Math.sin(b + 0.35) * len * 0.5]);
  }
}

/** A screaming or sleeping face pressed into something soft. */
function pressedFace(g, x, y, s, rot = 0, open = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  oval(g, "rgba(255,240,200,0.16)", 0, 0, 5, 6.6);
  oval(g, C.hole, -1.9, -1.6, 1.2, 1.5, 0.2); oval(g, C.hole, 1.9, -1.6, 1.2, 1.5, -0.2);
  oval(g, C.hole, 0, 3, 1.5, 0.7 + open * 1.9);
  g.restore();
}

const rand = createRng(77);

/** Shared finish: grime, folds, falling shade, then a dark outline so shapes read on any ground. */
function finish(src, scale, rough = 1) {
  const { width: w, height: h } = src, g = src.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  const fall = g.createLinearGradient(0, 0, 0, h);
  fall.addColorStop(0, "rgba(255,225,160,0.10)"); fall.addColorStop(0.45, "rgba(0,0,0,0)"); fall.addColorStop(1, "rgba(6,3,2,0.62)");
  g.fillStyle = fall; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 170 * rough; i++) {
    const x = rand.next() * w, y = rand.next() * h;
    g.fillStyle = rand.chance(0.6) ? `rgba(8,4,3,${rand.range(0.08, 0.32)})` : `rgba(230,205,150,${rand.range(0.03, 0.12)})`;
    g.fillRect(x, y, rand.range(0.4, 1.5) * scale, rand.range(0.4, 5) * scale);
  }
  g.globalCompositeOperation = "source-over";
  const ink = canvas(w, h), k = ink.getContext("2d");
  k.drawImage(src, 0, 0); k.globalCompositeOperation = "source-in"; k.fillStyle = INK; k.fillRect(0, 0, w, h);
  const out = canvas(w, h), o = out.getContext("2d"), t = scale * 0.9;
  for (const [dx, dy] of [[t, 0], [-t, 0], [0, t], [0, -t], [t, t], [-t, -t], [t, -t], [-t, t]]) o.drawImage(ink, dx, dy);
  o.drawImage(src, 0, 0);
  return out;
}
function flashed(src) {
  const c = canvas(src.width, src.height), g = c.getContext("2d");
  g.drawImage(src, 0, 0); g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(255,214,150,0.5)"; g.fillRect(0, 0, c.width, c.height);
  return c;
}

function figure(scale, w, h, foot, frames, draw, rough) {
  const out = { w, h, foot, frames: [], hot: [] };
  for (let i = 0; i < frames; i++) {
    const c = canvas(w * scale, h * scale), g = c.getContext("2d");
    g.setTransform(scale, 0, 0, scale, (w / 2) * scale, (h - foot) * scale);
    draw(g, (i / frames) * TAU, i);
    const done = finish(c, scale, rough);
    out.frames.push(done); out.hot.push(flashed(done));
  }
  return out;
}

/* The keepers ------------------------------------------------------------- */
function keeper(id) {
  const coat = { maud: "#5a3f2c", crake: "#3f4238", isolde: "#59322f" }[id];
  const dark = { maud: "#35251a", crake: "#262922", isolde: "#371d1c" }[id];
  return (g, p) => {
    const s = Math.sin(p), bob = Math.abs(Math.cos(p)) * 1.6;
    limb(g, "#1d1613", [[-3 - s * 5, 0], [-2, -13]], 5, 6);
    limb(g, "#1d1613", [[3 + s * 5, 0], [2, -13]], 5, 6);
    g.translate(0, -bob);
    blob(g, dark, [[-13 - s, -4], [-9, -24], [-5, -38], [6, -38], [9, -22], [11 - s, -5], [2, -7]]);
    blob(g, coat, [[-10, -7], [-7, -26], [-3, -37], [6, -37], [8, -24], [9, -7], [3, -9]]);
    line(g, "#1a120d", 1.6, [-8, -19], [8, -18]);
    if (id === "crake") {
      blob(g, C.skin, [[-4, -46], [2, -49], [8, -45], [7, -37], [1, -35], [-4, -38]]);
      blob(g, "#8b8474", [[0, -40], [8, -41], [7, -33], [3, -31]]);
      blob(g, "#1d1b17", [[-13, -46], [0, -49], [14, -45], [0, -44]]);
      blob(g, "#1d1b17", [[-6, -47], [-5, -56], [6, -56], [7, -47]]);
      line(g, C.hole, 1.4, [4, -43], [6, -43]);
      line(g, "#5b452d", 2.2, [-14, -2], [-7, -50]); blob(g, "#77756c", [[-10, -50], [-9, -62], [-3, -61], [-4, -49]]);
    } else if (id === "isolde") {
      blob(g, "#7a3b22", [[-8, -38], [-8, -52], [3, -55], [8, -46], [3, -36], [-4, -26], [-10, -24]]);
      blob(g, C.skin, [[-1, -47], [4, -50], [9, -45], [7, -38], [2, -36], [-1, -40]]);
      line(g, "#cfc3a4", 2.6, [-5, -50], [2, -53], [8, -48]);
      oval(g, C.hole, 5.5, -44, 1, 0.8);
      oval(g, C.brass, -9, -17, 3.4, 4); 
    } else {
      blob(g, dark, [[-8, -36], [-9, -50], [0, -56], [9, -49], [9, -38], [2, -33]]);
      blob(g, C.hole, [[1, -47], [6, -49], [9, -43], [7, -37], [2, -38]]);
      blob(g, C.skin, [[3, -45], [7, -46], [9, -42], [6, -38], [3, -39]]);
      line(g, "#b9995c", 1.4, [-8, -37], [2, -34], [9, -38]);
    }
    // Lantern arm, always toward the dark.
    limb(g, coat, [[1, -33], [9, -27], [16, -30]], 5.5, 3.8);
    oval(g, C.skinDark, 16.5, -30, 2.3, 2.3);
    line(g, "#1a1410", 1.2, [17, -30], [17, -25]);
    g.fillStyle = "#231a12"; g.fillRect(13, -25, 8, 11);
    g.fillStyle = "#ffdf8e"; g.fillRect(14.4, -23.4, 5.2, 7.6);
    oval(g, "#fff6cf", 17, -19, 1.5, 2.8);
    g.fillStyle = "#231a12"; g.fillRect(12.2, -26, 9.6, 1.8); g.fillRect(12.2, -14.6, 9.6, 1.8);
  };
}

/* The congregation -------------------------------------------------------- */
// Shuffles on its knees, head thrown back, a taper pushed down its throat.
function kneeler(g, p) {
  const s = Math.sin(p), c = Math.cos(p);
  blob(g, "#1b1615", [[-21 - s * 2, 0], [-16, -9], [-5, -14], [8, -9], [10 + s * 2, 0], [-4, 2]]);
  blob(g, C.cloth, [[-14, -2], [-12, -18], [-9, -31], [-2, -35], [5, -28], [6, -14], [9 + s, -1]]);
  blob(g, C.clothLight, [[-4, -5], [-4, -20], [1, -31], [4, -25], [5, -10], [4, -2]]);
  limb(g, C.skinDark, [[-5, -33], [-8, -39]], 5, 4);
  blob(g, C.skin, [[-17, -43 + c], [-13, -50 + c], [-5, -49 + c], [-2, -43 + c], [-6, -37 + c], [-13, -37 + c]]);
  oval(g, C.hole, -12, -44 + c, 1.8, 1.4, 0.5);
  oval(g, C.hole, -6.5, -48.5 + c, 2.6, 2.4);
  limb(g, C.wax, [[-6.5, -48 + c], [-5.4, -58 + c]], 4.4, 3.6);
  line(g, C.waxDark, 1.6, [-4, -57 + c], [-3.6, -51 + c]);
  line(g, C.waxDark, 1.4, [-7.5, -48 + c], [-10, -43 + c], [-10, -39 + c]);
  blob(g, "#f08a2c", [[-8.4, -60 + c], [-5.2 + s, -71 + c], [-2.6, -60 + c], [-5.4, -57.5 + c]]);
  blob(g, "#fff0bd", [[-6.8, -60 + c], [-5.3 + s * 0.6, -66 + c], [-4, -60 + c], [-5.4, -58.5 + c]]);
  limb(g, C.skinDark, [[0, -29], [7, -22 + s], [13, -31 + s]], 4, 2.6);
  limb(g, C.skin, [[1, -27], [8, -20 + s], [14, -30 + s]], 3.6, 2.4);
  hand(g, C.skin, 14, -31 + s, -1.4, 7, 4, 0.35, 1.5);
  line(g, C.waxDark, 1.6, [11, -26 + s], [15, -25 + s]);
}

// A small robe with no head. The neck is the mouth.
function chorister(g, p) {
  const s = Math.sin(p), c = Math.cos(p);
  limb(g, C.skinDark, [[-3, -9], [-4 - s * 6, 0]], 3, 2); limb(g, C.skinDark, [[3, -9], [4 + s * 6, 0]], 3, 2);
  limb(g, C.skinDark, [[-4, -25], [-10, -14], [-13 - c * 3, -2]], 3, 1.6);
  hand(g, C.skinDark, -13 - c * 3, -3, 1.6, 5, 3, 0.9, 1);
  blob(g, C.blood, [[-9, -5], [-6, -24], [6, -24], [10, -5], [0, -7]]);
  blob(g, C.linen, [[-10, -7], [-7, -20], [-5, -28], [6, -28], [8, -19], [11, -7], [5, -10], [0, -6], [-5, -10]]);
  blob(g, C.blood, [[-4, -28], [4, -28], [3, -18], [0, -12], [-2, -19]]);
  limb(g, C.skin, [[4, -25], [11, -17], [16 + c * 3, -8]], 3.2, 1.6);
  hand(g, C.skin, 16 + c * 3, -8, 1.1, 6, 4, 1, 1.1);
  g.save(); g.translate(1, -30); g.rotate(0.18 + s * 0.12);
  oval(g, C.skinDark, 0, 1, 7.5, 4.6); oval(g, "#8d4a3a", 0, -0.5, 6.4, 3.8); oval(g, C.hole, 0, -0.5, 4.6, 2.5);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; line(g, C.tooth, 1.1, [Math.cos(a) * 6, -0.5 + Math.sin(a) * 3.6], [Math.cos(a) * 5.4, -4.4 + Math.sin(a) * 2.4]); }
  g.restore();
}

// Tall and stooped, a brass snuffer where the head should be. It wants the lamp, not you.
function snuffer(g, p) {
  const s = Math.sin(p), c = Math.cos(p);
  limb(g, "#151110", [[-4, -26], [-6 - s * 6, -13], [-7 - s * 8, 0]], 5, 3);
  limb(g, "#151110", [[1, -26], [3 + s * 5, -13], [2 + s * 8, 0]], 5, 3);
  blob(g, "#1e1918", [[-15, -10], [-13, -34], [-8, -54], [4, -58], [9, -46], [6, -24], [7, -9], [0, -14], [-6, -8]]);
  blob(g, "#332a27", [[-4, -18], [-3, -40], [3, -54], [7, -44], [4, -24]]);
  limb(g, C.skinDark, [[-6, -50], [-15, -36], [-10 + c * 2, -20]], 3.4, 1.8);
  hand(g, C.skinDark, -10 + c * 2, -20, 1.3, 9, 4, 0.8, 1.2);
  g.save(); g.translate(6, -55); g.rotate(0.62 + c * 0.05);
  blob(g, C.brassDark, [[-10, 9], [-8, -2], [-2, -20], [2, -20], [8, -2], [10, 9], [0, 13]]);
  blob(g, C.brass, [[-7, 7], [-5, -3], [-1, -18], [1, -18], [4, -3], [4, 8]]);
  oval(g, C.hole, 0, 10, 9, 3);
  line(g, "#d1a95a", 1, [-4, 2], [-1, -14]);
  oval(g, C.brassDark, 0, -21, 2, 2);
  for (let i = -2; i <= 2; i++) line(g, C.skinDark, 1, [i * 3, 10], [i * 3.4, 14 + Math.abs(i)]);
  g.restore();
  limb(g, C.skin, [[4, -48], [15, -40 + s * 2], [27, -46 + s * 2]], 3.6, 1.7);
  hand(g, C.skin, 27, -46 + s * 2, -0.1, 11, 5, 1, 1.3);
}

// A knot of other people's arms under one head of hair.
function handmaid(g, p, i, crouch = false) {
  const y = crouch ? 7 : 0;
  const legs = [[-1, -30, 0.2], [-0.62, -22, 1.6], [-0.25, -14, 3.2], [0.3, 14, 0.8], [0.62, 23, 2.4], [1, 31, 4]];
  for (const [k, reach, o] of legs) {
    const lift = Math.max(0, Math.sin(p + o)) * 6, x = reach + Math.cos(p + o) * 4;
    const col = k < 0 ? C.skinDark : C.skin;
    limb(g, col, [[k * 9, -20 + y], [k * 24, -34 + y - Math.abs(k) * 4], [x, -lift]], 4.6, 2);
    hand(g, col, x, -lift - 1, reach > 0 ? 0.35 : Math.PI - 0.35, 6, 4, 1.1, 1.2);
  }
  blob(g, C.skinDark, [[-15, -18 + y], [-13, -30 + y], [0, -35 + y], [13, -30 + y], [15, -18 + y], [0, -11 + y]]);
  for (let k = -2; k <= 2; k++) line(g, "#5c4d3f", 1.2, [k * 4 - 2, -31 + y], [k * 5, -15 + y]);
  blob(g, C.hair, [[1, -36 + y], [12, -37 + y], [19, -26 + y], [18, -9 + y], [14, 0], [9, -7 + y], [5, -3], [2, -18 + y]]);
  for (let k = 0; k < 7; k++) line(g, "#0c0807", 1.1, [6 + k * 1.6, -33 + y], [3 + k * 2.6, -2 + Math.sin(p + k) * 2]);
  blob(g, C.skin, [[10, -26 + y], [14, -28 + y], [15, -20 + y], [12, -17 + y]]);
  oval(g, C.hole, 12.6, -24 + y, 1.3, 1.7);
}

// Stands very straight. The head is the wrong way round, and it is pleased.
function still(g, p, i) {
  const tilt = [0, 0.08, 0.25, 0.12][i] ?? 0;
  limb(g, C.skinDark, [[-3, -34], [-4, -17], [-4, 0]], 4.6, 2.8); limb(g, C.skin, [[3, -34], [4, -17], [4, 0]], 4.6, 2.8);
  blob(g, C.skin, [[-7, -32], [-7, -46], [-9, -58], [0, -61], [9, -58], [7, -46], [7, -32], [0, -29]]);
  for (let k = 0; k < 5; k++) { line(g, C.skinDark, 0.9, [-6, -54 + k * 3.4], [-1, -52 + k * 3.4]); line(g, C.skinDark, 0.9, [6, -54 + k * 3.4], [1, -52 + k * 3.4]); }
  limb(g, C.skinDark, [[-8, -57], [-10, -38], [-9, -16]], 3, 1.8); limb(g, C.skin, [[8, -57], [10, -38], [9, -16]], 3, 1.8);
  hand(g, C.skinDark, -9, -16, 1.6, 9, 4, 0.5, 1); hand(g, C.skin, 9, -16, 1.5, 9, 4, 0.5, 1);
  line(g, C.skinDark, 3.4, [0, -60], [3, -65]);
  g.save(); g.translate(5, -68); g.rotate(1.35 + tilt);
  blob(g, "#cbbd9f", [[-7, 5], [-8, -6], [0, -11], [8, -6], [7, 5], [0, 11]]);
  oval(g, C.hole, -3.2, -2, 1.9, 2.1); oval(g, C.hole, 3.2, -2, 1.9, 2.1);
  g.strokeStyle = C.blood; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 6.4, 0.25, Math.PI - 0.25); g.stroke();
  for (let k = 0; k < 7; k++) { const a = 0.4 + k * 0.39; line(g, C.hole, 0.7, [Math.cos(a) * 5.2, Math.sin(a) * 5.2], [Math.cos(a) * 7.6, Math.sin(a) * 7.6]); }
  g.restore();
}

// A bridal veil with something pouring out from under it.
function weeper(g, p) {
  const s = Math.sin(p), c = Math.cos(p);
  g.translate(0, -5 + s * 1.5);
  for (let k = -3; k <= 3; k++) line(g, k % 2 ? C.waxDark : C.wax, 2.2, [k * 3.4, -18], [k * 4 + s * 1.5, -8], [k * 4.3 + c * 2, 2 + (k * k) % 4]);
  blob(g, C.linenDark, [[-14, -10], [-10, -36], [-7, -56], [2, -62], [9, -54], [11, -34], [14, -11], [6, -15], [0, -9], [-7, -15]]);
  blob(g, "#8c836f", [[-7, -16], [-5, -40], [0, -57], [7, -50], [8, -34], [8, -17], [2, -20]]);
  blob(g, C.hole, [[-2, -51], [4, -55], [9, -49], [7, -40], [2, -37], [-2, -42]]);
  oval(g, C.skin, 4, -47, 3.6, 5.4); oval(g, C.hole, 2.6, -48.5, 1.3, 2); oval(g, C.hole, 6, -48.5, 1.2, 2);
  line(g, C.wax, 1.8, [2.6, -47], [2, -34], [3, -24]); line(g, C.wax, 1.8, [6, -47], [7, -36], [6, -27]);
  oval(g, C.hole, 4.4, -43, 1.3, 1.6);
  limb(g, C.skinDark, [[8, -36], [15, -31], [13, -43 + s]], 2.8, 1.5); hand(g, C.skin, 13, -43 + s, -1.8, 7, 4, 0.7, 1);
  for (let k = 0; k < 6; k++) line(g, "rgba(220,210,185,0.35)", 0.7, [-8 + k * 3, -52 + k], [-12 + k * 5, -13]);
}

// They are all in there.
function tub(g, p) {
  const s = Math.sin(p), c = Math.cos(p);
  limb(g, C.skinDark, [[-15, -16], [-18 - s * 3, 0]], 13, 11); limb(g, C.skinDark, [[14, -16], [17 + s * 3, 0]], 13, 11);
  limb(g, C.skinDark, [[-27, -50], [-40, -32], [-38 + c * 2, -14]], 9, 5); hand(g, C.skinDark, -38 + c * 2, -14, 1.5, 9, 4, 0.9, 2.4);
  blob(g, "#9d8b6e", [[-32, -14], [-38, -40], [-26, -66], [0, -72], [26, -66], [39, -40], [33, -14], [0, -5]]);
  blob(g, "#b09c7c", [[-20, -20], [-25, -42], [-14, -60], [6, -64], [24, -54], [28, -36], [20, -18], [0, -12]]);
  pressedFace(g, -13, -44 + s, 1.5, -0.2, 0.7 + s * 0.3); pressedFace(g, 12, -35 - s, 1.8, 0.25, 0.8 - s * 0.3);
  pressedFace(g, -6, -23, 1.2, 0.5, 0.5); pressedFace(g, 24, -53, 1.1, 0.4, 0.9); pressedFace(g, 1, -57 + s, 1, -0.4, 0.4);
  line(g, C.blood, 1.8, [-1, -66], [2, -50], [-2, -34], [2, -12]);
  for (let k = 0; k < 8; k++) line(g, C.hole, 1.1, [-5, -62 + k * 6.4], [5, -60 + k * 6.4]);
  limb(g, C.skin, [[29, -50], [42, -34], [45 + c * 2, -17]], 9, 5); hand(g, C.skin, 45 + c * 2, -17, 1.4, 9, 4, 0.9, 2.4);
  blob(g, C.skin, [[1, -70], [3, -80], [11, -82], [16, -76], [13, -68], [6, -66]]);
  oval(g, C.hole, 8, -76, 1.2, 1.4); oval(g, C.hole, 13, -76, 1, 1.3); line(g, C.hole, 1.2, [7, -71], [13, -71]);
}

/* The Long Deacon --------------------------------------------------------- */
function deacon(pose) {
  return (g, p) => {
    const s = Math.sin(p), c = Math.cos(p);
    const bow = pose === "spent" ? 0.42 : pose === "reach" ? 0.16 : 0.05;
    limb(g, "#100d0d", [[-6, -62], [-9 - s * 6, -30], [-8 - s * 12, 0]], 9, 5); limb(g, "#100d0d", [[5, -62], [9 + s * 6, -30], [8 + s * 12, 0]], 9, 5);
    g.save(); g.translate(0, -58); g.rotate(bow); g.translate(0, 58);
    const arm = (far) => {
      const col = far ? C.skinDark : C.skin, x = far ? -10 : 10;
      if (pose === "reach") { limb(g, col, [[x, -120], [x + 34, -132], [x + 62, -112], [x + 100, -98 + (far ? -14 : 0)]], 6, 2.4); hand(g, col, x + 100, -98 + (far ? -14 : 0), 0.1, 26, 5, 0.9, 2.2); } 
      else { const k = far ? -1 : 1; limb(g, col, [[x, -120], [x + k * 22, -96], [x + k * 14, -62], [x + k * 25 + c * 3, -26]], 6, 2.4); hand(g, col, x + k * 25 + c * 3, -26, 1.5, 24, 5, 0.6, 2); }
    };
    arm(true);
    blob(g, "#141010", [[-20, -14], [-17, -60], [-15, -104], [-12, -128], [0, -134], [13, -128], [15, -104], [16, -60], [21, -14], [8, -24], [0, -12], [-9, -24]]);
    blob(g, "#2a2322", [[-3, -28], [-4, -80], [0, -126], [9, -120], [10, -80], [12, -28]]);
    for (let k = 0; k < 11; k++) oval(g, C.waxDark, 2, -118 + k * 8, 1.3, 1.3);
    blob(g, C.tooth, [[-7, -131], [3, -134], [12, -130], [9, -125], [-5, -125]]);
    // A face that has been allowed to run, like a candle.
    const jaw = pose === "walk" ? 20 : 32;
    blob(g, C.skin, [[-7, -152], [2, -158], [13, -152], [14, -138], [11, -128 + jaw * 0.4], [6, -124 + jaw * 0.55], [0, -128 + jaw * 0.4], [-6, -138]]);
    oval(g, C.hole, 0, -148, 2.8, 4.6, 0.1); oval(g, C.hole, 9, -148, 2.6, 4.6, -0.1);
    blob(g, C.hole, [[0, -139], [5, -141], [10, -139], [9, -130 + jaw * 0.36], [5, -127 + jaw * 0.42], [1, -130 + jaw * 0.36]]);
    for (let k = 0; k < 4; k++) line(g, C.tooth, 1.1, [2 + k * 2, -139], [2 + k * 2, -136]);
    line(g, C.waxDark, 1.6, [0, -143], [-2, -130], [-1, -122]); line(g, C.waxDark, 1.6, [10, -143], [12, -128]);
    blob(g, "#0d0a0a", [[-32, -156], [-10, -163], [4, -165], [20, -162], [39, -154], [12, -156], [-8, -156]]);
    blob(g, "#171212", [[-11, -160], [-9, -174], [4, -178], [15, -173], [16, -159]]);
    arm(false);
    g.restore();
  };
}

/* Mother Render ----------------------------------------------------------- */
function render(open) {
  return (g, p) => {
    const s = Math.sin(p), c = Math.cos(p);
    blob(g, "#8a7142", [[-122, 1], [-112, -9], [-70, -14], [70, -14], [112, -9], [122, 1], [98, 9], [40, 6], [-10, 11], [-60, 6], [-100, 9]]);
    blob(g, C.waxDark, [[-108, 2], [-90, -26 + s * 2], [-74, -62], [-50, -88 + c * 2], [-10, -104], [38, -98], [72, -72], [88, -30], [110, 2], [60, 6], [0, 4], [-60, 7]]);
    blob(g, "#c9b37a", [[-84, -8], [-78, -36], [-56, -64], [-26, -86], [16, -92], [52, -78], [74, -48], [88, -10], [40, -2], [-30, -3]]);
    for (let k = 0; k < 17; k++) { const x = -76 + k * 9.6, top = -28 - Math.sin((k / 16) * Math.PI) * 58; limb(g, k % 2 ? C.wax : C.waxDark, [[x, top], [x + 2, top + 24 + ((k * 7) % 15)]], 6, 3.4); }
    const faces = [[-70, -30, 1.8, -0.4], [-46, -56, 2.3, 0.2], [-24, -28, 2.6, -0.1], [60, -52, 2.1, 0.4], [40, -22, 2.8, 0.1], [74, -20, 1.8, 0.6], [8, -16, 2, -0.5], [-52, -14, 1.7, 0.6]];
    faces.forEach(([x, y, k, r], i) => pressedFace(g, x, y + Math.sin(p + i) * 1.2, k, r, 0.6 + Math.sin(p + i * 2) * 0.4));
    for (const [x, y, h] of [[-62, -72, 18], [-44, -84, 24], [-30, -92, 16], [48, -86, 22], [64, -72, 15], [30, -96, 13]]) { line(g, C.wax, 5, [x, y + 5], [x, y - h]); line(g, INK, 1.2, [x, y - h], [x, y - h - 4]); }
    // The woman herself, from the waist.
    limb(g, C.skinDark, [[-14, -138], [-44, -124 + (open ? -34 : 0)], [-58, -88 + s * 3 + (open ? -74 : 0)]], 10, 5); hand(g, C.skinDark, -58, -88 + s * 3 + (open ? -74 : 0), open ? -1.8 : 2, 20, 5, 1, 2.6);
    blob(g, "#75493a", [[-26, -84], [-19, -112], [-17, -140], [0, -148], [17, -140], [20, -112], [30, -84], [0, -76]]);
    blob(g, "#cdbf9d", [[-15, -88], [-12, -120], [0, -132], [13, -120], [18, -88], [2, -82]]);
    for (let k = 0; k < 5; k++) line(g, C.blood, 2, [-9 + k * 4.5, -112], [-11 + k * 6, -86 + ((k * 5) % 9)]);
    // She has been standing in it so long that it has started to climb.
    for (let k = 0; k < 8; k++) limb(g, k % 2 ? C.wax : "#c9b37a", [[-24 + k * 7, -78], [-20 + k * 6, -92 - ((k * 11) % 17)]], 9, 3);
    limb(g, C.skin, [[14, -138], [46, -126 + (open ? -36 : 0)], [68, -92 + c * 3 + (open ? -76 : 0)]], 10, 5); hand(g, C.skin, 68, -92 + c * 3 + (open ? -76 : 0), open ? -1.2 : 1.2, 21, 5, 1, 2.6);
    blob(g, C.hair, [[-20, -128], [-21, -160], [-10, -180], [8, -182], [22, -166], [22, -132], [14, -146], [0, -138], [-12, -146]]);
    blob(g, "#d6c7a4", [[-11, -148], [-11, -165], [2, -174], [15, -165], [16, -150], [11, -137 + (open ? 8 : 0)], [3, -131 + (open ? 12 : 0)], [-6, -138 + (open ? 8 : 0)]]);
    // Eyes sewn shut, wax still coming through the stitches.
    for (const x of [-4, 9]) { line(g, C.hole, 1.6, [x - 4, -157], [x + 4, -156]); for (let k = -1; k <= 1; k++) line(g, C.hole, 1, [x + k * 2.6, -160], [x + k * 2.6, -153]); line(g, C.wax, 2, [x, -155], [x + 0.6, -142]); }
    if (open) { blob(g, C.hole, [[-4, -147], [3, -150], [10, -147], [9, -128], [3, -122], [-3, -128]]); for (let k = 0; k < 5; k++) { line(g, C.tooth, 1.3, [-3 + k * 3, -148], [-3 + k * 3, -143]); line(g, C.tooth, 1.3, [-1 + k * 2.2, -126], [-1 + k * 2.2, -130]); } }
    else line(g, C.hole, 1.8, [-3, -142], [3, -140], [10, -142]);
    line(g, "#cfc3a4", 3, [-13, -163], [0, -177], [16, -165]);
  };
}

/* Props, pickups, light, faces ------------------------------------------- */
const props = {
  stoneA(g) { blob(g, "#59564c", [[-13, 2], [-13, -26], [-9, -36], [0, -39], [9, -36], [13, -26], [13, 2]]); line(g, "#2c2a25", 1.4, [-6, -27], [6, -27]); line(g, "#2c2a25", 1.4, [0, -33], [0, -18]); line(g, "#2c2a25", 1, [-7, -12], [7, -12]); },
  stoneB(g) { g.rotate(-0.16); blob(g, "#4d4b43", [[-12, 4], [-12, -22], [-13, -30], [12, -30], [13, -22], [12, 4]]); for (let i = 0; i < 4; i++) line(g, "#292822", 1, [-8, -24 + i * 5], [8 - (i * 3) % 5, -24 + i * 5]); },
  cross(g) { line(g, "#33302b", 5, [0, 3], [1, -52]); line(g, "#33302b", 5, [-14, -38], [15, -36]); line(g, "#5b564a", 1.2, [-1, 0], [0, -51]); },
  tree(g) {
    limb(g, "#2b231d", [[0, 4], [-3, -36], [3, -72]], 13, 6);
    for (const b of [[[0, -46], [-22, -72], [-30, -100]], [[2, -60], [22, -82], [26, -112]], [[3, -72], [-4, -96], [2, -124]], [[-14, -64], [-38, -74], [-52, -70]], [[14, -76], [38, -84], [50, -102]]]) { limb(g, "#2b231d", b, 5, 1.4); }
    line(g, "#7a6a4a", 1.4, [-37, -73], [-37, -46]); limb(g, C.linenDark, [[-37, -46], [-37, -32]], 5, 3); // something hung up to dry
  },
  pew(g) { g.fillStyle = "#3a2a1d"; g.fillRect(-32, -30, 64, 7); g.fillRect(-32, -14, 64, 6); for (const x of [-30, 24]) g.fillRect(x, -32, 6, 34); line(g, "#5a432e", 1, [-30, -28], [30, -28]); },
  taper(g) { for (const [x, h] of [[-9, 14], [-2, 24], [6, 17], [12, 9]]) { line(g, C.waxDark, 5, [x, 0], [x, -h]); line(g, INK, 1, [x, -h], [x, -h - 4]); } blob(g, C.waxDark, [[-16, 3], [-10, -3], [12, -3], [18, 3], [0, 6]]); },
  // A mourner made of sacking. It is never quite how you left it.
  effigy0(g) { limb(g, "#3b2d1f", [[0, 2], [0, -54]], 4); blob(g, "#4b4132", [[-13, -6], [-11, -36], [0, -48], [11, -36], [13, -6], [0, -10]]); blob(g, "#7d6e52", [[-7, -46], [-6, -60], [6, -60], [7, -46], [0, -42]]); line(g, "#4b4132", 4, [-22, -34], [22, -34]); },
  effigy1(g) { props.effigy0(g); oval(g, C.hole, -2.6, -53, 1.6, 2); oval(g, C.hole, 3, -53, 1.6, 2); limb(g, C.skinDark, [[22, -34], [31, -44], [37, -38]], 3, 1.4); hand(g, C.skinDark, 37, -38, 0.3, 8, 4, 0.9, 1.1); },
  effigy2(g) { props.effigy1(g); limb(g, C.skinDark, [[-22, -34], [-30, -46], [-24, -56]], 3, 1.4); hand(g, C.skinDark, -24, -56, -1.2, 8, 4, 0.9, 1.1); oval(g, C.hole, 0, -47, 2.6, 3.6); for (let i = -1; i <= 1; i++) line(g, C.tooth, 0.9, [i * 1.6, -50], [i * 1.6, -48]); },
};

const items = {
  tallow(g) { blob(g, C.waxDark, [[-5, 0], [-4, -6], [2, -7], [6, -3], [4, 1], [-1, 2]]); blob(g, C.wax, [[-3, -1], [-2, -5], [2, -5], [4, -2], [1, 0]]); },
  tallowBig(g) { blob(g, C.waxDark, [[-9, 0], [-8, -9], [0, -13], [9, -8], [9, 0], [0, 3]]); blob(g, "#f0dfa6", [[-6, -2], [-5, -8], [0, -10], [6, -6], [5, -1], [0, 1]]); oval(g, C.hole, -1.6, -6, 1, 1.4); oval(g, C.hole, 2.4, -6, 1, 1.4); },
  oil(g) { blob(g, "#4d3517", [[-8, 1], [-9, -12], [-3, -17], [3, -17], [9, -12], [8, 1]]); blob(g, "#c98d2a", [[-6, 0], [-6, -9], [6, -9], [6, 0]]); g.fillStyle = "#2a1c10"; g.fillRect(-3, -23, 6, 7); },
  broth(g) { blob(g, "#4a3427", [[-12, -9], [-8, 1], [8, 1], [12, -9]]); oval(g, "#7c2f1f", 0, -9, 10.5, 3.6); oval(g, C.skin, 3, -9.4, 2.2, 1.3); line(g, "#9b9079", 1.4, [-5, -10], [-12, -20]); },
  // A dead hand with a light in it. The fat knows its own.
  lure(g) { blob(g, C.linenDark, [[-6, 2], [-6, -5], [6, -5], [6, 2]]); blob(g, C.skin, [[-6, -4], [-7, -12], [0, -14], [6, -11], [5, -4]]); for (let i = 0; i < 4; i++) { const x = -5.4 + i * 3.4; limb(g, C.skin, [[x, -11], [x * 1.15, -20 - (i % 3)]], 3, 2); oval(g, "#ffb04a", x * 1.15, -23.5 - (i % 3), 1.2, 2.2); } limb(g, C.skin, [[5, -8], [10, -13]], 3, 2); },
  passing(g) { blob(g, C.brassDark, [[-11, 1], [-7, -8], [-5, -19], [5, -19], [7, -8], [11, 1]]); blob(g, C.brass, [[-6, -1], [-3, -9], [-2, -17], [2, -17], [3, -8], [4, -1]]); oval(g, C.brassDark, 0, 2, 2.6, 2.6); oval(g, C.brassDark, 0, -21, 2.4, 2.4); },
  reliquary(g) { g.fillStyle = "#3d2a18"; g.fillRect(-17, -17, 34, 18); blob(g, "#54391f", [[-18, -16], [-14, -30], [14, -30], [18, -16]]); g.fillStyle = C.brass; g.fillRect(-18, -18, 36, 3); g.fillRect(-14, -28, 3, 29); g.fillRect(11, -28, 3, 29); oval(g, C.tooth, 0, -14, 4.4, 5); oval(g, C.hole, -1.6, -15, 1.1, 1.4); oval(g, C.hole, 1.6, -15, 1.1, 1.4); },
  ember(g) { blob(g, "#a63a12", [[-6, 0], [-3, -5], [4, -4], [6, 1], [1, 5], [-5, 4]]); blob(g, "#ffc45e", [[-3, 0], [0, -3], [3, 0], [0, 3]]); },
  nail(g) { line(g, "#77726a", 2.4, [-13, 0], [9, 0]); line(g, "#b9b2a2", 1, [-12, -0.5], [12, 0]); line(g, "#77726a", 3, [-13, -3], [-13, 3]); },
  moth0(g) { blob(g, "#b8ab8c", [[0, 0], [-4, -9], [6, -8], [4, 0]]); blob(g, "#8e826a", [[0, 0], [-4, 9], [6, 8], [4, 0]]); line(g, "#3a3026", 2, [-5, 0], [5, 0]); },
  moth1(g) { blob(g, "#b8ab8c", [[0, 0], [-3, -4], [5, -4], [4, 0]]); blob(g, "#8e826a", [[0, 0], [-3, 4], [5, 4], [4, 0]]); line(g, "#3a3026", 2, [-5, 0], [5, 0]); },
  candle(g) { line(g, C.waxDark, 5, [0, 8], [0, -5]); line(g, C.wax, 2.4, [-0.6, 7], [-0.6, -5]); blob(g, "#ff9d3a", [[-3, -8], [0, -17], [3, -8], [0, -5]]); blob(g, "#fff0b8", [[-1.5, -8], [0, -13], [1.5, -8], [0, -6]]); },
  waxball(g) { blob(g, C.waxDark, [[-8, 0], [-5, -7], [4, -7], [8, 0], [4, 7], [-5, 6]]); blob(g, C.wax, [[-5, -1], [-2, -5], [3, -4], [4, 1], [-1, 3]]); oval(g, C.hole, 0, 1, 1.6, 2.2); },
};

function soft(size, stops) {
  const c = canvas(size, size), g = c.getContext("2d"), r = size / 2;
  const f = g.createRadialGradient(r, r, 0, r, r, r);
  for (const [k, col] of stops) f.addColorStop(k, col);
  g.fillStyle = f; g.fillRect(0, 0, size, size);
  return c;
}

/** The face. Used large and briefly for a scare, or huge and faint as the watcher. */
function drawFace() {
  const W = 760, H = 980, c = canvas(W, H), g = c.getContext("2d");
  g.translate(W / 2, H / 2);
  const r = createRng(9);
  blob(g, "#120d0b", [[-330, 480], [-300, -260], [-140, -470], [120, -480], [310, -250], [330, 480], [0, 420]]);
  blob(g, "#a79a80", [[-190, -120], [-150, -330], [0, -400], [155, -325], [195, -110], [165, 130], [105, 330], [0, 420], [-110, 330], [-170, 130]]);
  blob(g, "#cabd9f", [[-120, -190], [-60, -340], [60, -340], [130, -190], [90, -60], [0, -20], [-90, -60]]);
  for (const s of [-1, 1]) {
    blob(g, "#5b4a3c", [[s * 20, -150], [s * 80, -230], [s * 165, -170], [s * 160, -60], [s * 90, -10], [s * 30, -60]]);
    oval(g, "#050303", s * 92, -122, 58, 78, s * 0.2);
    oval(g, "#e8dcae", s * 88, -110, 7, 7); oval(g, "#fff", s * 88, -111, 3, 3);
    line(g, "#d9c58d", 13, [s * 96, -50], [s * 108, 90], [s * 98, 200 + s * 30]);
    line(g, "#d9c58d", 8, [s * 66, -48], [s * 60, 40]);
  }
  blob(g, "#4a392e", [[-16, -40], [16, -40], [26, 30], [0, 44], [-26, 30]]);
  blob(g, "#5e1712", [[-118, 70], [0, 40], [118, 70], [128, 220], [70, 372], [0, 396], [-70, 372], [-128, 220]]);
  blob(g, "#050202", [[-100, 86], [0, 60], [100, 86], [108, 220], [58, 350], [0, 372], [-58, 350], [-108, 220]]);
  for (let i = 0; i < 11; i++) {
    const x = -88 + i * 17.6, k = Math.abs(i - 5);
    blob(g, "#b9a878", [[x - 7, 78 + k * 3], [x + 7, 78 + k * 3], [x + r.range(-3, 3), 118 + r.range(0, 34)]]);
    if (i > 1 && i < 9) blob(g, "#a29067", [[x * 0.72 - 6, 366 - k * 7], [x * 0.72 + 6, 366 - k * 7], [x * 0.72 + r.range(-3, 3), 322 - r.range(0, 26)]]);
  }
  for (let i = 0; i < 90; i++) { const x = r.range(-300, 300), side = Math.sign(x); line(g, `rgba(12,8,7,${r.range(0.4, 0.95)})`, r.range(1, 5), [x * 0.6, -430 + Math.abs(x) * 0.3], [x * 0.95 + side * 20, r.range(-160, 60)], [x + r.range(-50, 50), r.range(220, 480)]); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 5200; i++) { g.fillStyle = r.chance(0.65) ? `rgba(6,3,2,${r.range(0.05, 0.3)})` : `rgba(240,225,180,${r.range(0.02, 0.1)})`; g.fillRect(r.next() * W, r.next() * H, r.range(1, 4), r.range(1, 26)); }
  // Smear it sideways, as if it turned too fast.
  const out = canvas(W, H), o = out.getContext("2d");
  for (let y = 0; y < H; y += 4) { const dx = Math.sin(y * 0.021) * 9 + (r.chance(0.09) ? r.range(-46, 46) : 0); o.globalAlpha = 0.45; o.drawImage(c, 0, y, W, 4, dx * 2.2, y, W, 4); o.globalAlpha = 1; o.drawImage(c, 0, y, W, 4, dx, y, W, 4); }
  return out;
}

function groundTile(size) {
  const c = canvas(size, size), g = c.getContext("2d"), r = createRng(4);
  g.fillStyle = "#5c5039"; g.fillRect(0, 0, size, size);
  const wrap = (x, y, m, fn) => { for (const ox of [0, x < m ? size : x > size - m ? -size : null]) for (const oy of [0, y < m ? size : y > size - m ? -size : null]) if (ox !== null && oy !== null) fn(x + ox, y + oy); };
  for (let i = 0; i < 150; i++) { const x = r.next() * size, y = r.next() * size, a = r.range(20, 80), b = a * r.range(0.4, 0.8), t = r.next() * 3, col = r.pick(["rgba(24,18,13,0.16)", "rgba(96,82,56,0.10)", "rgba(32,34,22,0.16)", "rgba(12,9,7,0.14)"]); wrap(x, y, 82, (u, v) => oval(g, col, u, v, a, b, t)); }
  for (let i = 0; i < 1900; i++) { const x = r.next() * size, y = r.next() * size, h = r.range(3, 11), l = r.range(-4, 4), col = r.pick(["rgba(20,16,11,0.55)", "rgba(112,98,64,0.32)", "rgba(66,64,40,0.5)", "rgba(136,118,78,0.2)"]); wrap(x, y, 14, (u, v) => line(g, col, 1, [u, v], [u + l * 0.4, v - h * 0.6], [u + l, v - h])); }
  for (let i = 0; i < 90; i++) { const x = r.next() * size, y = r.next() * size, a = r.range(1.5, 4.5); wrap(x, y, 8, (u, v) => { oval(g, "rgba(10,8,6,0.6)", u + 1, v + 1.4, a, a * 0.7); oval(g, "#5d5545", u, v, a, a * 0.7); }); }
  for (let i = 0; i < 9; i++) { const x = r.next() * size, y = r.next() * size; wrap(x, y, 14, (u, v) => { line(g, "#8d8166", 2, [u - 6, v], [u + 6, v + 3]); oval(g, "#8d8166", u - 6, v, 2, 1.6); oval(g, "#8d8166", u + 6, v + 3, 2, 1.6); }); }
  return c;
}

export function buildSprites(scale) {
  const f = (w, h, foot, n, draw, rough) => figure(scale, w, h, foot, n, draw, rough);
  const one = (w, h, foot, draw) => { const s = f(w, h, foot, 1, draw, 0.2); return { w, h, foot, img: s.frames[0] }; };
  const map = (set, w, h, foot) => Object.fromEntries(Object.entries(set).map(([k, d]) => [k, one(w, h, foot, d)]));
  return {
    scale,
    keepers: Object.fromEntries(["maud", "crake", "isolde"].map((id) => [id, f(60, 78, 6, 6, keeper(id), 0.5)])),
    enemies: {
      kneeler: f(64, 84, 6, 4, kneeler), chorister: f(58, 50, 6, 4, chorister, 0.6), snuffer: f(92, 96, 6, 4, snuffer),
      handmaid: f(96, 62, 8, 4, (g, p, i) => handmaid(g, p, i)), still: f(48, 92, 6, 4, still, 0.6), weeper: f(54, 80, 8, 4, weeper), tub: f(118, 98, 8, 4, tub, 2),
      deacon: f(270, 200, 10, 4, deacon("walk"), 2), render: f(250, 200, 12, 4, render(false), 3),
    },
    poses: {
      handmaidCrouch: f(96, 62, 8, 2, (g, p, i) => handmaid(g, p, i, true)),
      deaconReach: f(300, 200, 10, 2, deacon("reach"), 2), deaconSpent: f(270, 200, 10, 2, deacon("spent"), 2),
      renderOpen: f(250, 226, 12, 2, render(true), 3),
    },
    props: map(props, 130, 140, 10),
    items: map(items, 40, 44, 14),
    light: soft(256, [[0, "rgba(0,0,0,1)"], [0.42, "rgba(0,0,0,0.98)"], [0.66, "rgba(0,0,0,0.72)"], [0.84, "rgba(0,0,0,0.25)"], [1, "rgba(0,0,0,0)"]]),
    warm: soft(256, [[0, "rgba(255,176,84,0.42)"], [0.35, "rgba(224,130,52,0.17)"], [0.75, "rgba(150,70,24,0.05)"], [1, "rgba(0,0,0,0)"]]),
    spark: soft(64, [[0, "rgba(255,226,160,1)"], [0.3, "rgba(255,160,64,0.5)"], [1, "rgba(120,40,0,0)"]]),
    eye: soft(32, [[0, "rgba(255,240,196,1)"], [0.22, "rgba(236,196,120,0.9)"], [0.5, "rgba(170,90,40,0.25)"], [1, "rgba(0,0,0,0)"]]),
    shadow: soft(64, [[0, "rgba(0,0,0,0.72)"], [0.5, "rgba(0,0,0,0.42)"], [1, "rgba(0,0,0,0)"]]),
    stain: (() => { const c = canvas(96, 96), g = c.getContext("2d"), r = createRng(3); g.translate(48, 48); for (let i = 0; i < 16; i++) { const a = r.next() * TAU, d = r.range(0, 28); oval(g, "rgba(38,9,6,0.42)", Math.cos(a) * d, Math.sin(a) * d * 0.6, r.range(3, 15), r.range(2, 8), a); } return c; })(),
    face: drawFace(),
    ground: groundTile(512),
  };
}
