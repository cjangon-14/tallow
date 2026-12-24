/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Shared drawing tools: soft shapes, limbs, hands, and the engraved finish every figure gets. */
import { createRng } from "../engine/rng.js";

export const TAU = Math.PI * 2;
export const INK = "#0b0706";
const EDGE = "rgba(16,8,7,0.86)";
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
/** A starved arm or leg: an inked edge so it stands clear of the body, a dark underside, a pale upper edge, a tendon, and a raw knot at each joint. */
export function flesh(g, pts, w0, w1 = w0, dark = C.skinDark, light = C.skin) {
  limb(g, EDGE, pts, w0 + 1.7, w1 + 1.7);
  limb(g, dark, pts, w0, w1);
  limb(g, light, pts.map(([x, y]) => [x + w0 * 0.12, y - w0 * 0.12]), w0 * 0.62, w1 * 0.56);
  limb(g, "rgba(255,238,196,0.34)", pts.map(([x, y]) => [x + w0 * 0.22, y - w0 * 0.24]), w0 * 0.2, w1 * 0.18);
  for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i], pts[i + 1]], at = (k, o) => [p[0] + (q[0] - p[0]) * k - w0 * o, p[1] + (q[1] - p[1]) * k + w0 * o]; line(g, "rgba(34,14,10,0.42)", Math.max(0.35, w0 * 0.11), at(0.2, 0.06), at(0.74, 0.1)); }
  for (const [x, y] of pts.slice(1, -1)) {
    oval(g, dark, x, y, w0 * 0.62, w0 * 0.58); oval(g, light, x + w0 * 0.08, y - w0 * 0.1, w0 * 0.48, w0 * 0.42);
    oval(g, "rgba(120,44,30,0.34)", x, y + w0 * 0.06, w0 * 0.4, w0 * 0.32); oval(g, dark, x - w0 * 0.16, y + w0 * 0.24, w0 * 0.24, w0 * 0.13);
  }
}
/** Long fingers from a wrist, inked apart from each other, with sore knuckles and nails. */
export function hand(g, color, x, y, a, len, n = 4, spread = 0.9, w = 1.3, curl = 0.35) {
  const bones = Array.from({ length: n }, (_, i) => {
    const b = a + (i / Math.max(1, n - 1) - 0.5) * spread, l = len * (i === 0 || i === n - 1 ? 0.82 : 1);
    const k = [x + Math.cos(b) * l * 0.55, y + Math.sin(b) * l * 0.55]; return { b, k, e: [k[0] + Math.cos(b + curl) * l * 0.5, k[1] + Math.sin(b + curl) * l * 0.5] };
  });
  oval(g, EDGE, x + Math.cos(a) * len * 0.16, y + Math.sin(a) * len * 0.16, w * 1.9 + 0.7, w * 1.5 + 0.7, a);
  for (const { k, e } of bones) line(g, EDGE, w + 1.1, [x, y], k, e);
  oval(g, color, x + Math.cos(a) * len * 0.16, y + Math.sin(a) * len * 0.16, w * 1.9, w * 1.5, a);
  for (const { b, k, e } of bones) {
    line(g, color, w, [x, y], k, e); oval(g, color, ...k, w * 0.62); oval(g, "rgba(120,44,30,0.4)", ...k, w * 0.4);
    line(g, C.rawDark, w * 0.55, e, [e[0] + Math.cos(b + curl) * w * 1.1, e[1] + Math.sin(b + curl) * w * 1.1]);
  }
}
/** What starving does to a face. Drawn before the eyes: bruised sockets, a brow above them, cheeks fallen in, holes for a nose, and cracks where the wax has dried. */
export function gaunt(g, eyes, { cheeks = [], nose, cracks = [] } = {}) {
  const was = g.globalCompositeOperation; g.globalCompositeOperation = "source-atop"; // only ever on the head, never past the edge of it
  for (const [x, y, r] of eyes) { oval(g, "rgba(74,26,30,0.36)", x, y + r * 0.35, r * 2, r * 2.1); oval(g, "rgba(26,8,12,0.5)", x, y + r * 0.1, r * 1.45, r * 1.5); curve(g, "rgba(255,238,200,0.4)", r * 0.34, [x - r * 1.6, y - r * 0.9], [x, y - r * 1.95], [x + r * 1.5, y - r * 0.8]); }
  for (const [x, y, r, q = 0.4] of cheeks) { oval(g, "rgba(66,28,24,0.4)", x, y, r * 0.75, r * 1.5, q); oval(g, "rgba(26,10,10,0.38)", x, y + r * 0.2, r * 0.42, r, q); }
  if (nose) { const [x, y, r] = nose; oval(g, C.hole, x - r * 0.5, y, r * 0.42, r * 0.8, 0.35); oval(g, C.hole, x + r * 0.5, y, r * 0.42, r * 0.8, -0.35); }
  for (const pts of cracks) { line(g, "rgba(24,10,8,0.7)", 0.6, ...pts); line(g, "rgba(255,238,200,0.22)", 0.45, ...pts.map(([x, y]) => [x + 0.6, y + 0.3])); }
  g.globalCompositeOperation = was;
}
/** Cloth hanging in folds: each one is a dark line with the light caught along one side of it. */
export function folds(g, lines, w = 1.6, light = "rgba(214,180,134,0.17)", dark = "rgba(6,2,3,0.52)") {
  const was = g.globalCompositeOperation; g.globalCompositeOperation = "source-atop";
  for (const pts of lines) { curve(g, dark, w, ...pts); curve(g, light, w * 0.7, ...pts.map(([x, y]) => [x + w * 0.85, y])); }
  g.globalCompositeOperation = was;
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
/** Every flame drawn since the last figure was finished, in pixels, so that it can light whatever is holding it. */
let burning = [];
export function flame(g, x, y, h, lean = 0) {
  const m = g.getTransform(); burning.push([m.a * x + m.c * (y - h * 0.45) + m.e, m.b * x + m.d * (y - h * 0.45) + m.f, h * Math.hypot(m.a, m.b)]);
  // Torn into tongues, each a wide foot, a waist and a point. Never one smooth shape: on a candle that looks like something else.
  const tongue = (col, dx, r, tx, up) => { const a = x + dx * h, w = r * h, u = x + tx * h, v = y - up * h; g.fillStyle = col; g.beginPath(); g.moveTo(a, y + h * 0.05); g.bezierCurveTo(a - w * 1.5, y, a - w, y - up * h * 0.5, u, v); g.bezierCurveTo(u + w * 0.3, v + up * h * 0.4, a + w * 1.6, y - h * 0.2, a, y + h * 0.05); g.fill(); }, l = lean / h;
  tongue("#a83a0c", -0.05, 0.2, -0.26 + l * 0.4, 0.62); tongue("#c2480f", 0.1, 0.2, 0.32 + l * 0.6, 0.8); tongue("#d2581a", 0.02, 0.25, l, 1.12);
  tongue(C.flame, 0.02, 0.17, l * 0.7, 0.8); tongue(C.hot, 0.03, 0.1, l * 0.4, 0.45);
}
/** Burned down unevenly, wider at the foot, with the flame standing clear of it on a black wick. */
export function candle(g, x, y, h, w = 3, lit = true, lean = 0) {
  const r = w * 0.5, top = y - h, side = Math.round(x) % 2 ? 1 : -1, wk = Math.max(1.6, w * 0.42);
  poly(g, C.waxMid, [[x - r * 1.25, y], [x - r * 0.95, y - h * 0.5], [x - r, top + (side > 0 ? 0 : r * 0.7)], [x - r * 0.2, top + r * 0.5], [x + r, top + (side > 0 ? r * 0.7 : 0)], [x + r * 0.9, y - h * 0.45], [x + r * 1.25, y]]);
  line(g, C.wax, w * 0.4, [x + w * 0.16, y - 1], [x + w * 0.16, top + r]);
  line(g, C.waxMid, w * 0.4, [x - r * side * -1.05, top + r * 0.6], [x + r * side * 1.25, y - h * 0.4]); line(g, C.waxMid, w * 0.32, [x - r * side, top + r], [x - r * side * 1.15, y - h * 0.62]);
  line(g, "#1a0f0a", Math.max(0.8, w * 0.16), [x, top + r * 0.6], [x + (lit ? 0 : 0.6), top - wk]);
  if (lit) flame(g, x, top - wk, w * 2.5, lean);
}

const rand = createRng(77);

/** Working canvases, used again for every figure: making new ones is most of the cost of finishing one. */
const bench = {};
function scratch(name, w, h) {
  const c = (bench[name] ??= canvas(1, 1)), W = Math.ceil(w), H = Math.ceil(h), g = c.getContext("2d");
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height);
  return [c, g];
}
/** The same picture out of focus, at half the size, since nothing in it is sharp. Made by shrinking it, because not every browser can blur a canvas. */
function blurred(src, r, name) {
  const { width: w, height: h } = src, k = 1 / Math.max(1, r), sw = Math.ceil(w * k), sh = Math.ceil(h * k), [a, g] = scratch(name + "small", sw + 2, sh + 2); g.imageSmoothingQuality = "high";
  g.drawImage(src, 1, 1, sw, sh);
  const [b, q] = scratch(name, w / 2, h / 2), sx = w / 2 / sw, sy = h / 2 / sh; q.imageSmoothingQuality = "high"; q.globalAlpha = 0.25; q.globalCompositeOperation = "lighter";
  for (const [x, y] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) q.drawImage(a, 0, 0, sw + 2, sh + 2, (x - 1) * sx, (y - 1) * sy, (sw + 2) * sx, (sh + 2) * sy);
  return b;
}

/** One big plate of engraver's lines, cut once. Every figure is printed from a different part of it. */
let plates = {};
function hatching(scale) {
  if (plates[scale]) return plates[scale];
  const w = 520 * scale, h = 520 * scale, c = canvas(w, h), k = c.getContext("2d"), gap = 2.1 * scale; k.strokeStyle = "#080304"; k.lineCap = "round"; k.beginPath();
  for (let d = -h; d < w; d += gap) for (let y = rand.next() * 6 * scale; y < h;) { const l = rand.range(4, 11) * scale, x = d + y * 0.8; if (x > -l && x < w) { k.moveTo(x, h - y); k.lineTo(x + l * 0.8, h - y - l); } y += l + rand.range(1, 4) * scale; }
  k.lineWidth = 0.6 * scale; k.stroke(); plates = { [scale]: c }; return c;
}

/**
 * The finish. Figures face right, and they always face you, and you hold the lamp:
 * so the right side catches warm light and the back rolls away into engraved shadow.
 */
export function finish(src, scale, rough = 1, front = 1) {
  // Something lying flat has no far side to be in shadow, and only the thinnest edge.
  const flat = front < 0; if (flat) front = 0;
  const { width: w, height: h } = src, g = src.getContext("2d"), fires = burning; burning = [];
  g.setTransform(1, 0, 0, 1, 0, 0);
  const shape = canvas(w, h), sg = shape.getContext("2d"); sg.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-atop";
  // Old and dirty all over: stains with soft edges, then pores.
  for (let i = 0; i < 9 * rough; i++) { const x = rand.next() * w, y = rand.next() * h, r = rand.range(3, 11) * scale, d = g.createRadialGradient(x, y, 0, x, y, r), c = rand.pick(["58,20,12", "30,26,14", "20,10,12"]); d.addColorStop(0, `rgba(${c},${rand.range(0.1, 0.26)})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 70 * rough; i++) { g.fillStyle = rand.chance(0.65) ? `rgba(12,4,3,${rand.range(0.1, 0.32)})` : `rgba(240,216,164,${rand.range(0.06, 0.18)})`; const s = rand.range(0.3, 0.9) * scale; g.fillRect(rand.next() * w, rand.next() * h, s, s); }
  const fall = g.createLinearGradient(0, 0, 0, h); fall.addColorStop(0, "rgba(255,226,166,0.08)"); fall.addColorStop(0.4, "rgba(0,0,0,0)"); fall.addColorStop(1, "rgba(6,2,2,0.62)");
  if (!flat) { g.fillStyle = fall; g.fillRect(0, 0, w, h); }
  const side = g.createLinearGradient(w * 0.12, 0, w * 0.88, 0); side.addColorStop(0, `rgba(8,3,7,${0.5 * front})`); side.addColorStop(0.5, "rgba(10,3,6,0.04)"); side.addColorStop(1, `rgba(255,186,104,${0.14 * front})`);
  g.fillStyle = side; g.fillRect(0, 0, w, h);
  // Whatever part of the figure is turned from the lamp: the shape, less the same shape out of focus and moved towards the light.
  const turned = (from, dx, dy, color, name = "turned") => { const { width: a, height: b } = from, u = (scale * a) / w, [t, q] = scratch(name, a, b); q.fillStyle = color; q.fillRect(0, 0, a, b); q.globalCompositeOperation = "destination-out"; q.drawImage(from, dx * u, dy * u); return t; };
  const near = blurred(shape, 2.6 * scale, "near"), wide = blurred(shape, 6 * scale, "wide"), back = turned(wide, front ? 4.6 : 2, -3, "#0a0408", "back");
  g.globalAlpha = flat ? 0.3 : 0.72; g.drawImage(back, 0, 0, w, h); g.globalAlpha = flat ? 0.3 : 0.5; g.drawImage(turned(near, 1.6, -1.4, "#0a0408"), 0, 0, w, h); g.globalAlpha = 1;
  // Engraver's lines, cut only where there is shadow to cut them in.
  const [cuts, k] = scratch("cuts", w, h), plate = hatching(scale); k.drawImage(plate, rand.next() * (w - plate.width), rand.next() * (h - plate.height));
  k.globalCompositeOperation = "destination-in"; k.drawImage(back, 0, 0, w, h);
  g.globalAlpha = flat ? 0.3 : 0.75; g.drawImage(cuts, 0, 0); g.globalAlpha = 1;
  // The lamp on the near edge, soft, and then a hard thin rim.
  if (front) { g.globalAlpha = 0.34; g.drawImage(turned(near, -2.2, 1.6, "#ffbe72"), 0, 0, w, h); }
  g.globalAlpha = 0.5; g.drawImage(turned(shape, front ? -1 : -0.5, 0.8, "#ffd596", "rim"), 0, 0); g.globalAlpha = 1;
  // Its own candles light it too, and are never themselves in shadow.
  const glow = (x, y, r, stops) => { const d = g.createRadialGradient(x, y, 0, x, y, r); for (const [o, c] of stops) d.addColorStop(o, c); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const each = Math.min(1, 1.5 / Math.max(1, fires.length) + 0.12);
  if (fires.length) for (const [x, y, r] of fires) { glow(x, y, Math.min(r * 3.4, 46 * scale), [[0, `rgba(255,168,76,${0.28 * each})`], [0.4, `rgba(236,120,44,${0.13 * each})`], [1, "rgba(200,70,20,0)"]]); glow(x, y + r * 0.2, r * 0.5, [[0, `rgba(255,238,176,${0.14 + 0.24 * each})`], [1, "rgba(255,170,60,0)"]]); }
  // Ink outline, heavier underneath and behind, as if the pen was pressed there.
  sg.globalCompositeOperation = "source-in"; sg.fillStyle = INK; sg.fillRect(0, 0, w, h);
  const out = canvas(w, h), o = out.getContext("2d"), t = scale * (flat ? 0.45 : 1); if (flat) o.globalAlpha = 0.3;
  for (const [dx, dy] of [[0.7, 0], [-1.35, 0], [0, 1.25], [0, -0.7], [0.5, 0.9], [-1, -0.6], [0.5, -0.5], [-1, 0.95]]) o.drawImage(shape, dx * t, dy * t);
  o.globalAlpha = 1; o.drawImage(src, 0, 0);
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
