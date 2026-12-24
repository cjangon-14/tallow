/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** What the helpless ones look like, and every face that fills the screen. */
import { createRng } from "../engine/rng.js";
import { TAU, C, canvas, blob, poly, oval, line, curve, limb, flesh, hand, teeth, flame, gaunt, folds } from "./draw.js";

const PALE = "#b9ac90", PALE_DARK = "#6f6350", BLACK = "#0c0909", GUM = "#5e1712";

/* In the night ------------------------------------------------------------ */
/** It gave up its eyes a long time ago, and everything else grew round the ears. */
export function listener(g, { p }) {
  const s = Math.sin(p), c = Math.cos(p);
  oval(g, "#0a0807", 0, 2, 62, 9);
  flesh(g, [[-34, -46], [-48 - s * 5, -20], [-54 - s * 11, 2]], 8, 4); flesh(g, [[-22, -40], [-30 + s * 6, -18], [-26 + s * 10, 3]], 8, 4);
  blob(g, "#4f4538", [[-48, -44], [-38, -78], [-4, -92], [28, -76], [32, -52], [6, -38], [-24, -34]]); blob(g, PALE_DARK, [[-40, -52], [-30, -76], [-2, -87], [22, -72], [22, -58], [-6, -48]]);
  for (let i = 0; i < 9; i++) { const x = -36 + i * 6.6; curve(g, "#2b241c", 1.6, [x, -46 - Math.sin(i / 8 * 3.1) * 8], [x + 3, -62 - Math.sin(i / 8 * 3.1) * 12], [x + 1, -72 - Math.sin(i / 8 * 3.1) * 14]); oval(g, PALE, x + 1, -74 - Math.sin(i / 8 * 3.1) * 14, 2.6, 2.2); }
  flesh(g, [[22, -62], [46 + c * 6, -34], [54 + c * 12, 1]], 8, 4); hand(g, C.skin, 54 + c * 12, 0, 0.3, 15, 5, 1.2, 1.8);
  flesh(g, [[12, -58], [26 - c * 6, -28], [22 - c * 12, 3]], 8, 4); hand(g, C.skinMid, 22 - c * 12, 2, 0.3, 14, 5, 1.2, 1.8);
  // The neck goes out, and the head turns over to listen.
  g.save(); g.translate(44, -78 + s * 3); g.rotate(-0.32 + s * 0.16); limb(g, PALE_DARK, [[-26, 10], [-8, 2]], 17, 14);
  blob(g, PALE_DARK, [[-20, -2], [-12, -22], [12, -26], [34, -12], [36, 8], [16, 20], [-8, 16]]); blob(g, PALE, [[-10, -8], [-4, -21], [12, -23], [30, -11], [28, -2], [6, 0]]);
  for (const [x, y, k] of [[-14, -14, 1.25], [-4, 16, 0.8]]) { blob(g, "#7c5a4a", [[x, y + 6 * k], [x - 16 * k, y + 2], [x - 20 * k, y - 16 * k], [x - 6 * k, y - 22 * k], [x + 5 * k, y - 6 * k]]); curve(g, "#2d1510", 2.2 * k, [x - 1, y + 2 * k], [x - 13 * k, y - 2 * k], [x - 12 * k, y - 14 * k], [x - 5 * k, y - 15 * k]); }
  blob(g, GUM, [[12, -8], [38, -10], [43, 2], [36, 14], [12, 9]]); blob(g, "#050202", [[14, -5], [36, -7], [40, 2], [34, 11], [14, 6]]); teeth(g, 14, -7, 38, -8, 9, 7, 1.3); teeth(g, 36, 12, 14, 8, 8, 6, 1.2);
  // Where the eyes were, somebody has sewn it shut.
  line(g, "#2b1712", 1.8, [4, -16], [22, -18]); for (let i = 0; i < 5; i++) line(g, "#2b1712", 1.2, [5 + i * 4, -19.5], [7 + i * 4, -13.5]);
  g.restore();
}

/** You could mistake it for a lamp post. */
export function tall(g, { p }) {
  const s = Math.sin(p), c = Math.cos(p), top = -206 + s * 2;
  oval(g, "#0a0807", 0, 2, 26, 6);
  limb(g, BLACK, [[-5, -96], [-10 - s * 9, -48], [-8 - s * 15, 0]], 9, 5); limb(g, "#17110f", [[6, -96], [12 + s * 9, -48], [9 + s * 15, 0]], 9, 5);
  blob(g, BLACK, [[-17, -88], [-14, -168], [-7, -188], [9, -188], [15, -168], [19, -84], [12, -66], [2, -78], [-9, -64]]); blob(g, "#241a18", [[4, -90], [4, -180], [11, -180], [13, -92]]);
  for (let i = 0; i < 6; i++) oval(g, "#5b4d33", 1.5, -172 + i * 14, 1.6);
  for (const [d, k] of [[-1, s], [1, c]]) { limb(g, d < 0 ? BLACK : "#1b1412", [[d * 12, -176], [d * (23 + k * 3), -124], [d * (20 + k * 6), -72]], 7, 4.5); hand(g, PALE, d * (20 + k * 6), -72, 1.57 - d * 0.1, 31, 5, 0.55, 1.7, -d * 0.12); }
  folds(g, [[[-8, -180], [-11, -130], [-10, -80]], [[6, -170], [8, -130], [7, -84]]], 2);
  // It has practised.
  g.save(); g.translate(2, top); g.rotate(0.12 + s * 0.05); line(g, PALE_DARK, 6, [-1, 22], [0, 8]); blob(g, "#8f8268", [[-12, -8], [-9, -20], [2, -24], [12, -18], [14, -4], [8, 15], [0, 19], [-8, 14]]); blob(g, "#cfc2a2", [[-6, -8], [-4, -18], [4, -21], [11, -15], [12, -4], [6, 11], [-2, 13]]);
  gaunt(g, [[-3, -7, 3.2], [7, -8, 3]], { cheeks: [[-7, 2, 2.8]], cracks: [[[1, -22], [2.4, -19], [1, -16]]] });
  oval(g, "#060303", -3, -7, 3.2, 3.8); oval(g, "#060303", 7, -8, 3.2, 3.8); oval(g, "#f4e8bd", -2.6, -6.6, 0.9); oval(g, "#f4e8bd", 7.4, -7.6, 0.9);
  blob(g, "#1a0605", [[-10, 0], [1, 6], [13, -1], [9, 10], [1, 13], [-6, 10]]); teeth(g, -9, 1, 1, 6, 6, 4, 0.8); teeth(g, 1, 6, 12, 0, 6, 4, 0.8);
  poly(g, BLACK, [[-17, -18], [18, -22], [18, -18], [-16, -14]]); poly(g, BLACK, [[-10, -17], [-9, -44], [9, -46], [11, -20]]); g.restore();
}

/** Small, and pleased with itself. The light is coming from what it is carrying. */
export function thief(g, { p }) {
  const s = Math.sin(p), c = Math.cos(p), y = -Math.abs(c) * 4;
  oval(g, "#0a0807", 0, 2, 20, 4); g.translate(0, y);
  flesh(g, [[-4, -24], [-12 - s * 9, -12], [-10 - s * 15, 0 - y]], 5, 3); flesh(g, [[4, -24], [9 + s * 9, -12], [8 + s * 15, 0 - y]], 5, 3);
  blob(g, "#3d342b", [[-14, -20], [-13, -40], [0, -48], [12, -40], [12, -22], [2, -14]]); blob(g, "#5d5040", [[-3, -22], [0, -44], [9, -39], [9, -23]]); for (let i = 0; i < 5; i++) line(g, "#231c16", 1.2, [-10 + i * 5, -18], [-12 + i * 5, -10 - (i % 2) * 3]);
  blob(g, PALE_DARK, [[-13, -50], [-12, -68], [2, -75], [16, -66], [16, -50], [3, -42]]); blob(g, "#d2c5a4", [[-2, -52], [0, -68], [8, -70], [14, -62], [13, -51], [5, -46]]);
  gaunt(g, [[2, -59, 3.2], [11, -59, 3]], { cheeks: [[-6, -53, 2.4]], cracks: [[[6, -73], [7.4, -70], [6, -67.6]]] });
  oval(g, "#070303", 2, -59, 3.4, 4); oval(g, "#070303", 11, -59, 3.2, 4); oval(g, "#ffd98a", 3, -58, 1.3); oval(g, "#ffd98a", 11.6, -58, 1.3); blob(g, "#250806", [[-5, -53], [6, -50], [16, -54], [12, -46], [4, -44]]); teeth(g, -4, -52, 15, -53, 9, 3.4, 0.7);
  for (let i = 0; i < 7; i++) line(g, C.hair, 1.4, [-8 + i * 3, -70], [-15 + i * 3, -58 - (i % 3) * 4]);
  flesh(g, [[8, -36], [22, -40], [29, -50]], 4.4, 3); line(g, C.iron, 1.6, [24, -50], [34, -50]); poly(g, C.ironDark, [[23, -47], [35, -47], [36, -28], [22, -28]]); poly(g, "#ffd27a", [[25, -45], [33, -45], [34, -30], [24, -30]]); flame(g, 29, -31, 9, -s * 2);
}

/** They have been under there long enough to want company. */
export function grip(g) {
  blob(g, "#2b1c10", [[-46, 6], [-36, -8], [0, -13], [36, -9], [46, 5], [28, 17], [-28, 17]]); blob(g, "#070404", [[-34, 4], [-24, -6], [2, -9], [26, -6], [34, 4], [16, 11], [-18, 11]]);
  for (const [x, y, tx, ty, a] of [[-32, 4, -13, -25, 0.3], [-19, 9, -7, -12, 0.1], [31, 4, 13, -27, 2.9], [20, 9, 8, -13, 3.1], [-5, 11, -3, -32, -1.2], [8, 11, 6, -22, -1.9]]) { flesh(g, [[x, y], [(x + tx) / 2 + (x < 0 ? -5 : 5), (y + ty) / 2 - 4], [tx, ty]], 5.6, 3.6); hand(g, C.skin, tx, ty, a, 11, 5, 0.9, 1.6, a > 1.5 ? -0.4 : 0.4); }
}

/* Filling the screen ------------------------------------------------------ */
const W = 760, H = 980;
/** Grain, scratches, and a smear to the side, as if it moved while you were looking. */
function finished(c, seed, smear = 1, low = true) {
  const g = c.getContext("2d"), r = createRng(seed); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop";
  if (low) {
    // A lamp held low and to one side. Whatever it does not reach is left to you.
    const f = g.createRadialGradient(W * 0.6, H * 0.6, 60, W * 0.5, H * 0.52, W * 0.62); f.addColorStop(0, "rgba(255,190,110,.14)"); f.addColorStop(0.42, "rgba(20,8,4,.12)"); f.addColorStop(0.75, "rgba(8,4,3,.72)"); f.addColorStop(1, "rgba(5,3,3,.97)"); g.fillStyle = f; g.fillRect(0, 0, W, H);
    const s = g.createLinearGradient(0, 0, W, 0); s.addColorStop(0, "rgba(4,2,3,.9)"); s.addColorStop(0.3, "rgba(4,2,3,.62)"); s.addColorStop(0.52, "rgba(4,2,3,0)"); g.fillStyle = s; g.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 4200; i++) { g.fillStyle = r.chance(0.68) ? `rgba(6,3,2,${r.range(0.05, 0.3)})` : `rgba(240,225,180,${r.range(0.02, 0.1)})`; g.fillRect(r.next() * W, r.next() * H, r.range(1, 4), r.range(1, 26)); }
  const out = canvas(W, H), o = out.getContext("2d");
  for (let y = 0; y < H; y += 4) { const dx = (Math.sin(y * 0.019 + seed) * 7 + (r.chance(0.07) ? r.range(-40, 40) : 0)) * smear; o.globalAlpha = 0.4; o.drawImage(c, 0, y, W, 4, dx * 2.2, y, W, 4); o.globalAlpha = 1; o.drawImage(c, 0, y, W, 4, dx, y, W, 4); }
  return out;
}
const fangs = (g, r, y, n, wide, long, up, col = "#c2b283") => { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n * 2 - 1, x = k * wide, b = y + (up ? 1 : -1) * k * k * long * 0.5, l = long * r.range(0.6, 1.1) * (1 - Math.abs(k) * 0.35); blob(g, col, [[x - wide / n * 0.86, b], [x + wide / n * 0.86, b], [x + r.range(-4, 4), b + (up ? l : -l)]]); } };
const strands = (g, r, n, len, col = "12,8,7") => { for (let i = 0; i < n; i++) { const x = r.range(-300, 300); line(g, `rgba(${col},${r.range(0.5, 0.98)})`, r.range(2, 8), [x * 0.55, -470], [x * 0.98, r.range(-220, 0)], [x + r.range(-50, 50), len + r.range(-120, 120)]); } };

const pictures = {
  // Flat against the glass, and dragging.
  hand(g, r) {
    limb(g, "#4b3d31", [[30, 640], [16, 330], [0, 150]], 180, 130); limb(g, "#8f7f66", [[44, 640], [30, 330], [14, 160]], 96, 70);
    blob(g, "#75664f", [[-150, 120], [-168, -20], [-90, -110], [70, -118], [150, -40], [140, 130], [60, 220], [-70, 215]]); blob(g, "#b5a585", [[-104, 90], [-120, -10], [-60, -78], [60, -84], [112, -20], [100, 100], [30, 160], [-50, 150]]);
    for (const [x, y, a, l] of [[-132, -40, -2.02, 250], [-62, -96, -1.72, 330], [20, -110, -1.52, 350], [98, -76, -1.28, 300], [138, 70, -0.6, 200]]) {
      const m = [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5], e = [x + Math.cos(a + 0.06) * l, y + Math.sin(a + 0.06) * l]; limb(g, "#75664f", [[x, y], m, e], 62, 38); limb(g, "#b5a585", [[x + 5, y], [m[0] + 5, m[1]], e], 38, 22);
      oval(g, "#cbbb98", e[0], e[1], 26, 31, a + 1.57); oval(g, "#d8caa6", m[0] + 4, m[1], 24, 20); for (let i = -1; i < 2; i++) line(g, "#54432f", 3, [m[0] - 18, m[1] + i * 9], [m[0] + 20, m[1] + i * 9 - 3]);
      blob(g, "#2a0d09", [[e[0] - 16, e[1] - 14], [e[0], e[1] - 50 - r.range(0, 22)], [e[0] + 16, e[1] - 14], [e[0], e[1] + 2]]);
    }
    for (const q of [[[-104, 40], [-20, -10], [96, -30]], [[-96, 96], [0, 50], [100, 20]], [[-40, -70], [-70, 20], [-20, 140]]]) curve(g, "#4b3826", 7, ...q);
    for (let i = 0; i < 60; i++) oval(g, `rgba(96,20,12,${r.range(0.2, 0.7)})`, r.range(-160, 160), r.range(-380, 200), r.range(2, 16), r.range(3, 34));
  },
  // Upside down. She has been up there the whole time.
  hang(g, r) {
    g.rotate(Math.PI); g.translate(0, 40);
    strands(g, r, 70, 620); blob(g, "#756753", [[-150, -150], [-120, -320], [0, -380], [125, -315], [155, -140], [130, 120], [70, 300], [0, 350], [-75, 300], [-135, 110]]); blob(g, "#c6b997", [[-104, -170], [-70, -320], [40, -340], [118, -200], [100, -20], [60, 60], [-50, 60], [-96, -30]]);
    for (const s of [-1, 1]) { oval(g, "#3a2a20", s * 70, -120, 58, 66, s * 0.2); oval(g, "#e9e2c9", s * 68, -116, 40, 46); for (let i = 0; i < 9; i++) line(g, "rgba(130,24,16,.7)", 2.4, [s * 68 + Math.cos(i * 0.7) * 38, -116 + Math.sin(i * 0.7) * 43], [s * 68 + Math.cos(i * 0.7 + 0.2) * 17, -116 + Math.sin(i * 0.7) * 17]); oval(g, "#060303", s * 66, -112, 9, 10); }
    blob(g, "#46362a", [[-14, -60], [14, -60], [24, 24], [0, 38], [-24, 24]]); blob(g, "#4a0f0b", [[-104, 86], [0, 116], [104, 84], [86, 210], [0, 256], [-88, 208]]); blob(g, "#050202", [[-88, 102], [0, 130], [88, 100], [70, 196], [0, 232], [-72, 194]]); fangs(g, r, 112, 13, 84, 38, true); fangs(g, r, 224, 11, 68, 30, false);
    strands(g, r, 26, 60);
  },
  // Not one face. Whatever this is, it has kept all of theirs.
  eyes(g, r) {
    blob(g, "#0c0807", [[-380, 490], [-380, -490], [380, -490], [380, 490]]);
    for (let i = 0; i < 74; i++) { const y = -450 + (i % 11) * 90 + r.range(-24, 24), x = -340 + Math.floor(i / 11) * 112 + r.range(-34, 34) + (i % 2) * 34, k = r.range(0.55, 1.5), a = r.range(-0.5, 0.5); g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); blob(g, "#4f3b2f", [[-46, 0], [0, -34], [46, 0], [0, 32]]); blob(g, "#d9cfae", [[-38, 0], [0, -25], [38, 0], [0, 23]]); for (let j = 0; j < 6; j++) line(g, "rgba(128,24,16,.6)", 1.6, [Math.cos(j) * 34, Math.sin(j) * 12], [Math.cos(j) * 17, Math.sin(j) * 9]); oval(g, i % 4 ? "#6d5422" : "#3e4a44", -x * 0.02, -y * 0.012, 15); oval(g, "#040202", -x * 0.02, -y * 0.012, 7.5, 11); oval(g, "#fff7dd", -x * 0.02 + 5, -y * 0.012 - 5, 2.6); g.restore(); }
  },
  // Wax, pressed up close, with the mouth still open under it.
  press(g, r) {
    blob(g, "#241a14", [[-340, 480], [-300, -240], [-120, -470], [130, -470], [300, -240], [340, 480]]); blob(g, "#a38f62", [[-230, 40], [-210, -260], [-60, -410], [80, -405], [220, -240], [232, 60], [170, 330], [0, 430], [-170, 330]]); blob(g, "#dbc990", [[-150, -20], [-150, -240], [-20, -360], [110, -320], [170, -130], [130, 30], [0, 60]]);
    for (const s of [-1, 1]) { blob(g, "#7d6539", [[s * 26, -130], [s * 96, -200], [s * 168, -140], [s * 150, -40], [s * 80, -10], [s * 28, -60]]); blob(g, "#2c1c10", [[s * 44, -112], [s * 96, -160], [s * 140, -116], [s * 124, -52], [s * 78, -36], [s * 44, -66]]); curve(g, "#e6d7a2", 9, [s * 38, -92], [s * 92, -104], [s * 146, -90]); }
    blob(g, "#8d7747", [[-44, -30], [0, -110], [44, -30], [50, 44], [0, 62], [-50, 44]]); blob(g, "#5d4522", [[-128, 130], [0, 92], [128, 130], [120, 290], [0, 370], [-120, 290]]); blob(g, "#0a0503", [[-96, 148], [0, 118], [96, 148], [90, 270], [0, 334], [-90, 270]]);
    for (let i = 0; i < 9; i++) { const x = -90 + i * 22; limb(g, "#c9b478", [[x, 116 + Math.abs(i - 4) * 4], [x + r.range(-6, 6), 200], [x + r.range(-10, 10), 322 - Math.abs(i - 4) * 9]], r.range(5, 13), r.range(3, 7)); }
    for (let i = 0; i < 24; i++) { const x = r.range(-215, 215), y = r.range(-300, 220), l = r.range(40, 210); limb(g, `rgba(230,214,160,${r.range(0.3, 0.8)})`, [[x, y], [x + r.range(-6, 6), y + l]], r.range(5, 14), 4); oval(g, "rgba(238,224,176,.7)", x, y + l, 7, 11); }
  },
  // Somebody has lit it.
  wick(g, r) {
    blob(g, "#140c08", [[-300, 490], [-250, -120], [-120, -300], [120, -300], [250, -120], [300, 490]]); blob(g, "#8d6b36", [[-172, 20], [-150, -190], [0, -260], [152, -188], [174, 24], [120, 260], [0, 330], [-122, 256]]); blob(g, "#f0cf86", [[-110, -60], [-100, -190], [0, -238], [104, -188], [112, -50], [60, 20], [-60, 20]]);
    for (const s of [-1, 1]) { oval(g, "#1c0b05", s * 72, -52, 47, 54); flame(g, s * 72, -30, 62, s * 6); limb(g, "#f3dda0", [[s * 70, 8], [s * 78, 120], [s * 74, 230]], 17, 9); oval(g, "#f3dda0", s * 74, 236, 12, 17); }
    blob(g, "#5b2c12", [[-16, -20], [16, -20], [22, 42], [-22, 42]]); blob(g, "#2c0c05", [[-102, 96], [0, 70], [102, 96], [84, 236], [0, 276], [-84, 236]]); blob(g, "#ff9b36", [[-60, 210], [-40, 130], [0, 110], [40, 130], [60, 210], [0, 244]]); blob(g, "#fff0bd", [[-26, 216], [-16, 160], [0, 140], [16, 160], [26, 216], [0, 232]]); fangs(g, r, 88, 11, 88, 34, true, "#d9c58d"); fangs(g, r, 252, 9, 66, 24, false, "#d9c58d");
    line(g, "#1a0f0a", 20, [0, -236], [6, -300]); flame(g, 6, -290, 128, 16); for (let i = 0; i < 26; i++) oval(g, `rgba(255,190,90,${r.range(0.2, 0.8)})`, r.range(-280, 280), r.range(-460, 60), r.range(1.5, 5));
  },
  // The hat brim goes past both sides of the screen.
  tall(g, r) {
    blob(g, "#070505", [[-380, 490], [-330, 120], [-150, 40], [150, 40], [330, 120], [380, 490]]); blob(g, "#87795e", [[-168, -120], [-140, -330], [0, -390], [145, -325], [172, -110], [150, 150], [70, 330], [0, 360], [-74, 325], [-154, 140]]); blob(g, "#d6caaa", [[-110, -160], [-80, -330], [50, -350], [130, -220], [120, -60], [40, -10], [-70, -20]]);
    for (const s of [-1, 1]) { oval(g, "#1a100c", s * 74, -128, 50, 60); oval(g, "#030202", s * 74, -124, 40, 50); oval(g, "#fdf3cf", s * 70, -120, 8); curve(g, "#54432f", 5, [s * 130, -30], [s * 156, 60], [s * 120, 170]); }
    // From one ear to the other, and round.
    blob(g, "#3c0c08", [[-172, -20], [-90, 70], [0, 96], [92, 68], [174, -26], [140, 150], [60, 240], [0, 254], [-62, 240], [-142, 150]]); blob(g, "#060202", [[-156, 10], [-86, 88], [0, 112], [88, 86], [158, 6], [126, 142], [54, 218], [0, 230], [-56, 218], [-128, 142]]);
    for (let i = 0; i < 25; i++) { const k = i / 12 - 1, x = k * 148, y = 108 - k * k * 88, y2 = 226 - k * k * 116; blob(g, "#d2c391", [[x - 7, y], [x + 7, y], [x + 1, y + 40 - Math.abs(k) * 12]]); if (i % 2) blob(g, "#b5a676", [[x - 7, y2], [x + 7, y2], [x, y2 - 34 + Math.abs(k) * 12]]); }
    poly(g, "#050404", [[-380, -300], [380, -340], [380, -272], [-380, -232]]); poly(g, "#050404", [[-190, -290], [-170, -490], [176, -490], [196, -310]]); poly(g, "#2a1110", [[-190, -318], [-184, -368], [186, -388], [194, -336]]);
  },
  // All it ever needed was for you to make a sound.
  listener(g, r) {
    blob(g, "#120c0a", [[-380, 490], [-360, -300], [-100, -490], [120, -490], [370, -290], [380, 490]]);
    for (const s of [-1, 1]) { blob(g, "#6b4a3c", [[s * 170, 90], [s * 236, 60], [s * 262, -90], [s * 300, -330], [s * 226, -240], [s * 150, -170]]); curve(g, "#2d1510", 16, [s * 196, 30], [s * 238, -60], [s * 256, -200], [s * 214, -170], [s * 204, -70]); }
    blob(g, "#8b7b60", [[-210, 40], [-190, -250], [0, -370], [195, -245], [212, 44], [180, 330], [0, 460], [-182, 328]]); blob(g, "#c9bb98", [[-140, -130], [-110, -280], [30, -330], [150, -230], [150, -120], [0, -80]]);
    for (const s of [-1, 1]) { curve(g, "#54432f", 26, [s * 34, -150], [s * 96, -176], [s * 158, -146]); line(g, "#2b1712", 6, [s * 34, -148], [s * 98, -160], [s * 156, -144]); for (let i = 0; i < 6; i++) line(g, "#1b0d0a", 6, [s * (42 + i * 21), -184 + Math.abs(i - 2.5) * 4], [s * (50 + i * 21), -118 - Math.abs(i - 2.5) * 4]); }
    blob(g, "#5e1712", [[-190, 20], [0, -56], [190, 20], [196, 210], [110, 400], [0, 446], [-112, 400], [-196, 210]]); blob(g, "#2b0705", [[-160, 34], [0, -30], [160, 34], [166, 206], [92, 372], [0, 410], [-94, 372], [-166, 206]]); blob(g, "#030101", [[-104, 90], [0, 50], [104, 90], [108, 206], [60, 310], [0, 340], [-62, 310], [-108, 206]]);
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 26 - ring * 5; i++) { const a = i / (26 - ring * 5) * TAU + ring * 0.2, k = 1 - ring * 0.23, x = Math.cos(a) * 168 * k, y = 186 + Math.sin(a) * 212 * k, q = 58 - ring * 13; blob(g, ["#d2c391", "#a99666", "#75653f"][ring], [[x - Math.sin(a) * 13, y + Math.cos(a) * 13], [x + Math.sin(a) * 13, y - Math.cos(a) * 13], [x - Math.cos(a) * q, y - Math.sin(a) * q * 1.1]]); }
  },
};
const made = {};
/** One of the pictures. Drawn once, a little before it could be needed. */
export function fright(id) {
  if (!pictures[id]) return null;
  if (!made[id]) { const c = canvas(W, H), g = c.getContext("2d"); g.translate(W / 2, H / 2); pictures[id](g, createRng(id.length * 31 + 5)); made[id] = finished(c, id.length + 3, id === "eyes" ? 0.4 : 1, id !== "eyes" && id !== "wick"); }
  return made[id];
}
export const frightIds = Object.keys(pictures);
