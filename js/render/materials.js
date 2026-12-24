/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Leather, skin and iron for the menus, painted in code at the size they are needed.
 * Any element with data-mat="leather" or "skin" gets its own torn, stained piece.
 */
import { createRng } from "../engine/rng.js";
import { have } from "../ready.js";

const TAU = Math.PI * 2;
const make = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const SIZE = 512;

/** Draws fn at every wrapped position, so the tile repeats without a seam. */
function wrapped(g, x, y, reach, fn) {
  for (const ox of [-SIZE, 0, SIZE]) for (const oy of [-SIZE, 0, SIZE]) {
    if (x + ox < -reach || x + ox > SIZE + reach || y + oy < -reach || y + oy > SIZE + reach) continue;
    g.save(); g.translate(x + ox, y + oy); fn(g); g.restore();
  }
}
const oval = (g, fill, rx, ry, rot = 0, x = 0, y = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };

function wander(g, r, steps, stride, bend) {
  let a = r.next() * TAU, x = 0, y = 0;
  g.beginPath(); g.moveTo(0, 0);
  for (let i = 0; i < steps; i++) { a += r.range(-bend, bend); x += Math.cos(a) * stride; y += Math.sin(a) * stride; g.lineTo(x, y); }
}

function leatherTile() {
  const c = make(SIZE, SIZE), g = c.getContext("2d"), r = createRng(21);
  g.fillStyle = "#35210f"; g.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 60; i++) { const q = r.range(30, 100), col = r.pick(["rgba(12,6,3,.2)", "rgba(94,56,24,.13)", "rgba(20,8,5,.18)", "rgba(74,26,14,.13)"]), rot = r.next() * 3; wrapped(g, r.next() * SIZE, r.next() * SIZE, 100, (k) => oval(k, col, q, q * 0.55, rot)); }
  // Grain: thousands of small raised cells, each lit on one side.
  for (let i = 0; i < 9000; i++) { const s = r.range(1, 3.1), rot = r.next() * 3; wrapped(g, r.next() * SIZE, r.next() * SIZE, 4, (k) => { oval(k, "rgba(8,4,2,.3)", s, s * 0.8, rot, 0.6, 0.8); oval(k, "rgba(140,92,48,.12)", s * 0.7, s * 0.55, rot, -0.3, -0.4); }); }
  // Creases where it has been folded and worn pale.
  for (let i = 0; i < 26; i++) {
    const n = r.int(14) + 8, seed = r.int(1e6);
    wrapped(g, r.next() * SIZE, r.next() * SIZE, 190, (k) => { for (const [dx, col, w] of [[1.2, "rgba(6,3,2,.55)", 1.8], [0, "rgba(176,122,68,.26)", 1]]) { k.save(); k.translate(dx, dx); wander(k, createRng(seed), n, 12, 0.36); k.strokeStyle = col; k.lineWidth = w; k.stroke(); k.restore(); } });
  }
  for (let i = 0; i < 70; i++) { const a = r.next() * TAU, l = r.range(6, 34), x = Math.cos(a) * l, y = Math.sin(a) * l; wrapped(g, r.next() * SIZE, r.next() * SIZE, 36, (k) => { k.strokeStyle = "rgba(196,150,94,.17)"; k.lineWidth = 0.8; k.beginPath(); k.moveTo(0, 0); k.lineTo(x, y); k.stroke(); }); }
  return c;
}

function skinTile() {
  const c = make(SIZE, SIZE), g = c.getContext("2d"), r = createRng(88);
  g.fillStyle = "#b79a6c"; g.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 80; i++) { const q = r.range(20, 90), col = r.pick(["rgba(96,58,28,.10)", "rgba(222,196,146,.13)", "rgba(120,50,34,.07)", "rgba(70,62,30,.09)"]), rot = r.next() * 3; wrapped(g, r.next() * SIZE, r.next() * SIZE, 92, (k) => oval(k, col, q, q * 0.6, rot)); }
  // Veins.
  for (let i = 0; i < 15; i++) { const seed = r.int(1e6), n = r.int(16) + 10; wrapped(g, r.next() * SIZE, r.next() * SIZE, 210, (k) => { const q = createRng(seed); wander(k, q, n, 8, 0.5); k.strokeStyle = "rgba(84,46,58,.2)"; k.lineWidth = 1.7; k.stroke(); }); }
  for (let i = 0; i < 3600; i++) { const s = r.range(0.4, 1.3); wrapped(g, r.next() * SIZE, r.next() * SIZE, 2, (k) => oval(k, r.chance(0.7) ? "rgba(74,42,18,.22)" : "rgba(240,220,178,.2)", s, s)); }
  // Fine wrinkles.
  for (let i = 0; i < 130; i++) { const seed = r.int(1e6), n = r.int(7) + 3; wrapped(g, r.next() * SIZE, r.next() * SIZE, 60, (k) => { wander(k, createRng(seed), n, 6, 0.3); k.strokeStyle = "rgba(78,48,22,.19)"; k.lineWidth = 0.8; k.stroke(); }); }
  for (let i = 0; i < 16; i++) { const q = r.range(1.5, 4.5); wrapped(g, r.next() * SIZE, r.next() * SIZE, 6, (k) => oval(k, "rgba(66,32,16,.4)", q, q * 0.8)); }
  return c;
}

let tiles = null;
export const drawTiles = () => ({ leather: leatherTile(), skin: skinTile() });
const getTiles = () => (tiles ??= have("tiles", drawTiles));

/** A ragged closed outline just inside the box. */
function outline(r, x, y, w, h, rough, bite) {
  const pts = [], stride = 7;
  let drift = 0;
  const side = (n, fn) => { for (let i = 0; i < n; i++) { drift = drift * 0.8 + r.range(-rough, rough) * 0.5; const b = r.chance(bite) ? r.range(3, 9) : 0; pts.push(fn(i / n, Math.abs(drift) + b)); } };
  const nx = Math.max(4, Math.round(w / stride)), ny = Math.max(4, Math.round(h / stride)), cut = Math.min(9, h / 5);
  const round = (t, n) => Math.max(0, cut - Math.min(t, 1 - t) * n * stride) * 0.7;
  side(nx, (t, d) => [x + t * w, y + d + round(t, nx)]);
  side(ny, (t, d) => [x + w - d - round(t, ny), y + t * h]);
  side(nx, (t, d) => [x + w - t * w, y + h - d - round(t, nx)]);
  side(ny, (t, d) => [x + d + round(t, ny), y + h - t * h]);
  const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath();
  return p;
}

function nail(g, x, y, s) {
  oval(g, "rgba(0,0,0,.55)", s * 1.25, s * 1.15, 0, x + s * 0.35, y + s * 0.6);
  oval(g, "#191412", s, s * 0.94, 0, x, y);
  const f = g.createRadialGradient(x - s * 0.35, y - s * 0.4, 0, x, y, s); f.addColorStop(0, "#8d8273"); f.addColorStop(0.45, "#4a4038"); f.addColorStop(1, "#1d1714");
  oval(g, f, s * 0.86, s * 0.8, 0, x, y);
}

function blood(g, r, x, y, s) {
  for (let i = 0; i < 11; i++) { const a = r.next() * TAU, d = s * Math.pow(r.next(), 1.7) * 1.5; oval(g, `rgba(74,10,6,${r.range(0.2, 0.5)})`, s * r.range(0.07, 0.42), s * r.range(0.07, 0.36), a, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8); }
}

export function paint(kind, w, h, seed, { nails = false, stitch = false, scale = 1, gore = 0, pad = 10 } = {}) {
  const c = make((w + pad * 2) * scale, (h + pad * 2) * scale), g = c.getContext("2d"), r = createRng(seed);
  g.scale(scale, scale); g.translate(pad, pad);
  const skin = kind === "skin", shape = outline(r, 0, 0, w, h, skin ? 3 : 2.2, skin ? 0.07 : 0.025);
  g.save(); g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 9 * scale; g.shadowOffsetY = 4 * scale; g.fillStyle = skin ? "#8d7048" : "#23150b"; g.fill(shape); g.restore();
  g.save(); g.clip(shape);
  g.save(); g.translate(-r.int(400), -r.int(400)); g.fillStyle = g.createPattern(getTiles()[kind], "repeat"); g.fillRect(0, 0, w + 900, h + 900); g.restore();
  const v = g.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.2, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  v.addColorStop(0, skin ? "rgba(255,228,170,.13)" : "rgba(170,108,50,.13)"); v.addColorStop(1, skin ? "rgba(52,24,8,.46)" : "rgba(5,2,1,.7)");
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  if (gore) for (let i = 0; i < gore; i++) blood(g, r, r.chance(0.5) ? r.range(0, 22) : w - r.range(0, 22), h - r.range(0, 16), r.range(10, 22));
  // Edges: burnt dark inward, with a thin worn rim.
  for (const [lw, a] of [[26, 0.13], [14, 0.2], [7, 0.32], [3, 0.5]]) { g.strokeStyle = `rgba(${skin ? "44,18,6" : "4,2,1"},${a})`; g.lineWidth = lw; g.stroke(shape); }
  g.restore();
  g.strokeStyle = skin ? "rgba(222,190,132,.32)" : "rgba(150,100,54,.42)"; g.lineWidth = 0.9; g.stroke(shape);
  if (stitch) {
    const m = stitch, gap = 15;
    const run = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(l / gap), ux = (x1 - x0) / l, uy = (y1 - y0) / l; for (let i = 0; i < n; i++) { if (r.chance(0.045)) continue; const s = (i + 0.2) * (l / n), e = s + gap * 0.58, j = r.range(-1.1, 1.1); const a = [x0 + ux * s - uy * j, y0 + uy * s + ux * j], b = [x0 + ux * e + uy * j, y0 + uy * e - ux * j]; g.lineCap = "round"; g.strokeStyle = "rgba(0,0,0,.7)"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(a[0], a[1] + 1.4); g.lineTo(b[0], b[1] + 1.4); g.stroke(); g.strokeStyle = r.chance(0.12) ? "#6d2417" : "#a98d5c"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); oval(g, "#060302", 1.6, 1.6, 0, ...a); oval(g, "#060302", 1.6, 1.6, 0, ...b); } };
    run(m, m, w - m, m); run(w - m, m, w - m, h - m); run(w - m, h - m, m, h - m); run(m, h - m, m, m);
  }
  if (nails) { const i = 13; nail(g, i + r.range(-2, 3), i + r.range(-1, 3), 5); nail(g, w - i + r.range(-3, 2), i + r.range(-1, 3), 5); if (nails > 2) { nail(g, i, h - i, 5); nail(g, w - i, h - i, 5); } }
  return c;
}

const hash = (s) => { let h = 7; for (const ch of s) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };

/** Lines every data-mat element inside root with its own piece of material. */
export function dress(root) {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  root.querySelectorAll("[data-mat]").forEach((el, i) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    // Too tall to paint in one piece. The plain hide will do.
    el.classList.toggle("tall", h > 2600);
    if (!w || !h || h > 2600) return;
    const old = el.querySelector(":scope > .mat");
    if (old && old.dataset.size === `${w}x${h}`) return;
    old?.remove();
    const kind = el.dataset.mat, big = kind === "leather" && h > 120;
    const c = paint(kind, w, h, hash(el.dataset.do ?? "") + i * 97 + 3, { scale, stitch: big ? 15 : kind === "leather" ? 6 : false, nails: el.dataset.nails ? Number(el.dataset.nails) : false, gore: kind === "skin" && h > 90 ? 1 + (i % 3) : 0 });
    c.className = "mat"; c.dataset.size = `${w}x${h}`; c.setAttribute("aria-hidden", "true");
    c.style.width = `${w + 20}px`; c.style.height = `${h + 20}px`;
    el.prepend(c);
  });
}

/** Textures the stylesheet uses directly, as custom properties. */
export async function publishTextures() {
  const url = (c, type) => new Promise((ok) => c.toBlob((b) => ok(`url(${URL.createObjectURL(b)})`), type, 0.86));
  const set = (k, v) => document.documentElement.style.setProperty(k, v);
  set("--leather", await url(getTiles().leather, "image/jpeg"));
  set("--patch", await url(paint("leather", 60, 60, 5, { scale: 2, stitch: 6, pad: 3 }), "image/png"));
  set("--strip", await url(paint("leather", 560, 26, 8, { scale: 2, pad: 3 }), "image/png"));
}

/** The title: set in blackletter, then left near a fire. Drips start wherever a letter really ends. */
export function drawWordmark(canvas) {
  const W = 1240, H = 520, g = canvas.getContext("2d", { willReadFrequently: true }), r = createRng(12);
  canvas.width = W; canvas.height = H;
  g.font = '400 400px "Pirata One", serif'; g.textBaseline = "alphabetic";
  const word = "Tallow", tw = g.measureText(word).width, x = (W - tw) / 2, y = 352;
  g.fillStyle = "#dcc88e"; g.fillText(word, x, y);
  const px = g.getImageData(0, 0, W, H).data, solid = (u, v) => px[(v * W + u) * 4 + 3] > 128;
  for (let u = 20; u < W - 20; u += 6 + r.int(17)) {
    let v = H - 1; while (v > 0 && !solid(u, v)) v--;
    if (v < 120 || !solid(u - 4, v - 5) || !solid(u + 4, v - 5)) continue;
    const len = r.chance(0.3) ? r.range(60, 150) : r.range(12, 48), wd = r.range(4, 9);
    g.beginPath(); g.moveTo(u - wd * 1.7, v - 5); g.quadraticCurveTo(u - wd * 0.6, v, u - wd * 0.5, v + len * 0.5); g.lineTo(u - wd * 0.62, v + len - wd); g.arc(u, v + len - wd * 0.6, wd * 0.72, Math.PI, 0, true); g.lineTo(u + wd * 0.5, v + len * 0.5); g.quadraticCurveTo(u + wd * 0.6, v, u + wd * 1.7, v - 5); g.closePath(); g.fill();
  }
  g.globalCompositeOperation = "source-atop";
  const f = g.createLinearGradient(0, 60, 0, H); f.addColorStop(0, "rgba(255,240,196,.45)"); f.addColorStop(0.4, "rgba(0,0,0,0)"); f.addColorStop(0.72, "rgba(110,54,18,.42)"); f.addColorStop(1, "rgba(80,14,8,.9)");
  g.fillStyle = f; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r.chance(0.75) ? `rgba(40,20,8,${r.range(0.1, 0.45)})` : "rgba(255,244,210,.2)"; g.fillRect(r.next() * W, r.next() * H, r.range(1, 4), r.range(1, 12)); }
  g.globalCompositeOperation = "source-over";
  // The two l's are candles. Report where their flames belong, as fractions.
  return [2, 3].map((n) => { const a = x + g.measureText(word.slice(0, n)).width, b = x + g.measureText(word.slice(0, n + 1)).width, u = Math.round((a + b) / 2); let best = u, top = H; for (let q = Math.round(a); q < b; q += 2) { let v = 0; while (v < H && !solid(q, v)) v++; if (v < top - 2) { top = v; best = q; } } return [(best / W) * 100, (top / H) * 100]; });
}
