/** Shared drawing tools: soft shapes, limbs, hands, and the engraved finish every figure gets. */
import { createRng } from "../engine/rng.js";

export const TAU = Math.PI * 2;
export const INK = "#0b0706";
export const C = {
  skin: "#bdab8c", skinMid: "#94806a", skinDark: "#6a5848", raw: "#8a3226", rawDark: "#4e140f",
  wax: "#e0cc92", waxMid: "#b89d62", waxDark: "#7d6539", cloth: "#2a2221", clothLight: "#463936", clothDark: "#171110",
  linen: "#b3a68a", linenMid: "#8a7e67", linenDark: "#5b5143", blood: "#6e160f", brass: "#b0863a", brassLight: "#e0ba66", brassDark: "#573f1c",
  iron: "#6b6259", ironDark: "#38312c", hair: "#1a1211", tooth: "#dccb9e", hole: "#070303", stone: "#6c675c", stoneDark: "#45413a", stoneLight: "#8d8776",
  wood: "#5a4029", woodDark: "#332316", woodLight: "#7d5c3c", flame: "#f08a2c", hot: "#fff0bd",
};

export const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** Closed smooth shape through midpoints. */
export function blob(g, fill, pts) {
  const n = pts.length;
  g.beginPath(); g.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]));
  g.closePath(); g.fillStyle = fill; g.fill();
}
/** Closed shape with hard corners, for torn cloth and cut stone. */
export function poly(g, fill, pts) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = fill; g.fill(); }
export function oval(g, fill, x, y, rx, ry = rx, rot = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); g.fill(); }
export function line(g, color, w, ...pts) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); }
/** Open smooth line. */
export function curve(g, color, w, ...pts) {
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], ...(i === pts.length - 2 ? pts[i + 1] : mid(pts[i], pts[i + 1])));
  g.stroke();
}
export function limb(g, color, pts, w0, w1 = w0) {
  g.strokeStyle = color; g.lineCap = g.lineJoin = "round";
  for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < 5; s++) {
    const a = s / 5, b = (s + 1) / 5, [p, q] = [pts[i], pts[i + 1]];
    g.lineWidth = w0 + (w1 - w0) * ((i + a) / (pts.length - 1));
    g.beginPath(); g.moveTo(p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a); g.lineTo(p[0] + (q[0] - p[0]) * b, p[1] + (q[1] - p[1]) * b); g.stroke();
  }
}
/** A starved arm or leg: dark underside, pale upper edge, and a knot at each joint. */
export function flesh(g, pts, w0, w1 = w0, dark = C.skinDark, light = C.skin) {
  limb(g, dark, pts, w0, w1);
  limb(g, light, pts.map(([x, y]) => [x + w0 * 0.14, y - w0 * 0.14]), w0 * 0.56, w1 * 0.5);
  for (const [x, y] of pts.slice(1, -1)) { oval(g, light, x, y, w0 * 0.56, w0 * 0.5); oval(g, dark, x - w0 * 0.12, y + w0 * 0.2, w0 * 0.22, w0 * 0.14); }
}
/** Long fingers from a wrist, with nails. */
export function hand(g, color, x, y, a, len, n = 4, spread = 0.9, w = 1.3, curl = 0.35) {
  oval(g, color, x + Math.cos(a) * len * 0.16, y + Math.sin(a) * len * 0.16, w * 1.9, w * 1.5, a);
  for (let i = 0; i < n; i++) {
    const b = a + (i / Math.max(1, n - 1) - 0.5) * spread, l = len * (i === 0 || i === n - 1 ? 0.82 : 1);
    const k = [x + Math.cos(b) * l * 0.55, y + Math.sin(b) * l * 0.55], e = [k[0] + Math.cos(b + curl) * l * 0.5, k[1] + Math.sin(b + curl) * l * 0.5];
    line(g, color, w, [x, y], k, e); line(g, C.rawDark, w * 0.55, e, [e[0] + Math.cos(b + curl) * w * 1.1, e[1] + Math.sin(b + curl) * w * 1.1]);
  }
}
/** A screaming or sleeping face pressed into something soft. */
export function pressedFace(g, x, y, s, rot = 0, open = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  oval(g, "rgba(40,18,8,0.35)", 0.6, 1, 6, 7.8); oval(g, "rgba(255,240,200,0.24)", 0, 0, 5, 6.6);
  oval(g, C.hole, -1.9, -1.6, 1.3, 1.6, 0.25); oval(g, C.hole, 1.9, -1.6, 1.3, 1.6, -0.25);
  oval(g, C.hole, 0, 3, 1.5, 0.7 + open * 2);
  line(g, "rgba(60,30,14,0.6)", 0.7, [-3.4, -4], [-1, -3.4]); line(g, "rgba(60,30,14,0.6)", 0.7, [3.4, -4], [1, -3.4]);
  g.restore();
}
export function teeth(g, x0, y0, x1, y1, n, len, w = 1.1) {
  const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, l = len * (0.7 + ((i * 7) % 4) * 0.15); poly(g, C.tooth, [[x - Math.cos(a - Math.PI / 2) * w, y - Math.sin(a - Math.PI / 2) * w], [x + Math.cos(a - Math.PI / 2) * w, y + Math.sin(a - Math.PI / 2) * w], [x + Math.cos(a) * l, y + Math.sin(a) * l]]); }
}
export function flame(g, x, y, h, lean = 0) {
  blob(g, "#c4501c", [[x - h * 0.3, y], [x - h * 0.24 + lean * 0.4, y - h * 0.5], [x + lean, y - h * 1.1], [x + h * 0.26 + lean * 0.4, y - h * 0.48], [x + h * 0.3, y], [x, y + h * 0.14]]);
  blob(g, C.flame, [[x - h * 0.22, y], [x + lean * 0.8, y - h * 0.86], [x + h * 0.22, y], [x, y + h * 0.1]]);
  blob(g, C.hot, [[x - h * 0.12, y], [x + lean * 0.5, y - h * 0.5], [x + h * 0.12, y], [x, y + h * 0.06]]);
}
export function candle(g, x, y, h, w = 3, lit = true, lean = 0) {
  line(g, C.waxMid, w, [x, y], [x, y - h]); line(g, C.wax, w * 0.45, [x + w * 0.16, y - 1], [x + w * 0.16, y - h]);
  line(g, C.waxMid, w * 0.4, [x - w * 0.5, y - h * 0.9], [x - w * 0.6, y - h * 0.4]); oval(g, C.wax, x, y - h, w * 0.52, w * 0.28);
  if (lit) flame(g, x, y - h - 1, w * 2.6, lean); else line(g, "#1a0f0a", 0.9, [x, y - h], [x + 0.6, y - h - 2.4]);
}

const rand = createRng(77);

/**
 * The finish. Figures face right, and they always face you, and you hold the lamp:
 * so the right edge catches warm light and the back falls into hatched shadow.
 */
export function finish(src, scale, rough = 1, front = 1) {
  const { width: w, height: h } = src, g = src.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  const shape = canvas(w, h), sg = shape.getContext("2d"); sg.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-atop";
  const fall = g.createLinearGradient(0, 0, 0, h); fall.addColorStop(0, "rgba(255,226,166,0.12)"); fall.addColorStop(0.4, "rgba(0,0,0,0)"); fall.addColorStop(1, "rgba(6,2,2,0.6)");
  g.fillStyle = fall; g.fillRect(0, 0, w, h);
  const side = g.createLinearGradient(w * 0.12, 0, w * 0.88, 0); side.addColorStop(0, `rgba(10,3,6,${0.55 * front})`); side.addColorStop(0.5, "rgba(10,3,6,0.05)"); side.addColorStop(1, `rgba(255,186,104,${0.2 * front})`);
  g.fillStyle = side; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90 * rough; i++) { g.fillStyle = rand.chance(0.6) ? `rgba(12,4,3,${rand.range(0.08, 0.3)})` : `rgba(236,210,154,${rand.range(0.03, 0.12)})`; g.fillRect(rand.next() * w, rand.next() * h, rand.range(0.4, 1.6) * scale, rand.range(0.4, 4) * scale); }
  // Engraver's hatching, thick at the back and gone by the lit side.
  g.lineCap = "round"; g.lineWidth = 0.55 * scale; g.strokeStyle = "rgba(9,4,3,0.5)"; g.beginPath();
  const n = Math.round((w * h) / (scale * scale) / 34 * rough ** 0.3);
  for (let i = 0; i < n; i++) { const k = rand.next(), x = (front ? k * k : k) * w * 0.8, y = rand.next() * h, l = rand.range(2, 5.5) * scale; g.moveTo(x, y); g.lineTo(x + l * 0.75, y - l * 0.6); }
  g.stroke();
  // Roundness: the side away from the lamp falls off in two soft steps, and the side towards it has a sheen, because it is all tallow underneath.
  const turn = (dx, dy, col, k) => { const t = canvas(w, h), q = t.getContext("2d"); q.drawImage(shape, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = col; q.fillRect(0, 0, w, h); q.globalCompositeOperation = "destination-out"; q.drawImage(shape, dx * scale, dy * scale); g.globalAlpha = k; g.drawImage(t, 0, 0); g.globalAlpha = 1; };
  turn(2.6, -2.4, "#0b0406", 0.42); turn(5.6, -4.6, "#160709", 0.26); if (front) turn(-3.4, 2.6, "#ffd9a0", 0.13);
  // Rim of lamplight.
  const rim = canvas(w, h), r = rim.getContext("2d"); r.drawImage(shape, 0, 0); r.globalCompositeOperation = "source-in"; r.fillStyle = "#ffcf8a"; r.fillRect(0, 0, w, h);
  r.globalCompositeOperation = "destination-out"; r.drawImage(shape, (front ? -1.5 : -0.5) * scale, 1.1 * scale);
  g.globalAlpha = 0.5; g.drawImage(rim, 0, 0); g.globalAlpha = 1;
  // Ink outline, a little uneven.
  sg.globalCompositeOperation = "source-in"; sg.fillStyle = INK; sg.fillRect(0, 0, w, h);
  const out = canvas(w, h), o = out.getContext("2d"), t = scale;
  for (const [dx, dy] of [[0.8, 0], [-1.25, 0], [0, 1.2], [0, -0.75], [0.6, 0.8], [-1, -0.6], [0.6, -0.6], [-0.9, 0.9]]) o.drawImage(shape, dx * t, dy * t);
  o.drawImage(src, 0, 0);
  return out;
}

/** Everything here is made of tallow. k runs from 0 (standing) to 1 (a puddle). */
export function melt(src, k, foot, scale, seed) {
  const { width: w, height: h } = src, c = canvas(w, h), g = c.getContext("2d"), r = createRng(seed), base = h - foot * scale;
  // Runs down in broad drips, some ahead of the rest.
  const q = r.next() * 9, drip = (x) => Math.sin(x * 9 + q) * 0.16 + Math.sin(x * 23 + q * 2) * 0.12 + Math.sin(x * 47 + q * 3) * 0.05;
  const step = Math.max(1, Math.round(scale)), pool = Math.min(1, k * 1.5);
  oval(g, "rgba(10,5,3,0.75)", w / 2, base, w * 0.4 * pool, 6.5 * scale * pool); oval(g, C.waxDark, w / 2, base - scale * 0.5, w * 0.37 * pool, 5.4 * scale * pool); oval(g, C.waxMid, w / 2 + w * 0.04, base - scale, w * 0.27 * pool, 3.6 * scale * pool);
  for (let x = 0; x < w; x += step) {
    const drop = Math.max(0, Math.min(0.97, k * (1 + drip(x / w)))), dx = w / 2 + (x - w / 2) * (1 + k * 0.32), top = base * drop;
    g.drawImage(src, x, 0, step, h, dx, top, step * (1 + k * 0.4) + 1, h - top - (h - base) * drop);
  }
  g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(150,118,62,${k * 0.5})`; g.fillRect(0, 0, w, h); g.fillStyle = `rgba(40,12,6,${k * 0.25})`; g.fillRect(0, 0, w, h);
  return c;
}
