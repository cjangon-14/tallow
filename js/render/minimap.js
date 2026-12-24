/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** A map on a scrap of skin. Whatever is walking shows up on it as blood; whatever is worth having, as gold. */
import { boons } from "../engine/boons.js";
import { grate, turning } from "../engine/places.js";
import { HALF, DOOR, wallAt } from "../engine/climb.js";
import { jobSpots } from "../engine/jobs.js";
import { createRng } from "../engine/rng.js";

const S = 140, C = S / 2, R = 58, RANGE = 640, TAU = Math.PI * 2;
export const MAP_RANGE = RANGE;

/** Where something falls on the map, measured from its middle. `out` means it was pulled in to the edge. */
export function plot(dx, dy) {
  const k = R / RANGE, x = dx * k, y = dy * k, l = Math.hypot(x, y);
  return l <= R ? { x, y, out: false } : { x: (x / l) * R, y: (y / l) * R, out: true };
}

function scrap(k) {
  const c = document.createElement("canvas"); c.width = c.height = S * k;
  const g = c.getContext("2d"), r = createRng(31); g.scale(k, k); g.translate(C, C); g.lineJoin = "round";
  const edge = new Path2D();
  for (let i = 0; i <= 46; i++) { const a = (i / 46) * TAU, d = R + 5 + Math.sin(a * 3 + 1) * 1.6 + (i % 46 ? r.range(-1.8, 1.8) : 0); edge[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d); }
  edge.closePath();
  g.strokeStyle = "#0d0603"; g.lineWidth = 5; g.stroke(edge);
  const f = g.createRadialGradient(-10, -14, 6, 0, 0, R + 6);
  f.addColorStop(0, "#b08a5c"); f.addColorStop(0.65, "#8d6841"); f.addColorStop(1, "#4d3019");
  g.fillStyle = f; g.fill(edge);
  g.save(); g.clip(edge);
  for (let i = 0; i < 260; i++) { g.fillStyle = r.chance(0.6) ? "rgba(50,24,8,.16)" : "rgba(240,206,150,.12)"; g.beginPath(); g.ellipse(r.range(-C, C), r.range(-C, C), r.range(0.4, 2.4), r.range(0.4, 1.4), r.range(0, 3), 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(40,16,6,.34)"; g.lineWidth = 0.8;
  for (let i = 0; i < 7; i++) { const y = r.range(-R, R); g.beginPath(); g.moveTo(-R - 6, y); g.quadraticCurveTo(r.range(-20, 20), y + r.range(-16, 16), R + 6, y + r.range(-9, 9)); g.stroke(); }
  g.restore();
  // Stitched round the outside.
  g.strokeStyle = "#e6d8b4"; g.lineWidth = 1.3; g.lineCap = "round";
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * (R + 1.5), Math.sin(a) * (R + 1.5)); g.lineTo(Math.cos(a + 0.05) * (R + 4), Math.sin(a + 0.05) * (R + 4)); g.stroke(); }
  return c;
}

export function createMinimap(canvas, sprites, settings) {
  const k = Math.min(window.devicePixelRatio || 1, 2) * 1.2, g = canvas.getContext("2d"), back = scrap(k);
  canvas.width = canvas.height = S * k;
  let wait = 0;

  function item(kind, p, h, time) {
    const s = sprites.items[kind] ?? sprites.sites[kind] ?? sprites.errands[kind], n = h / s.h;
    g.globalAlpha = 0.55 + Math.sin(time * 4) * 0.2; g.fillStyle = "#ffd98a"; g.beginPath(); g.arc(p.x, p.y, h * 0.44, 0, TAU); g.fill();
    g.globalAlpha = 1; g.drawImage(s.img ?? s.sets.walk[0], p.x - (s.w / 2) * n, p.y - h * 0.62, s.w * n, h);
  }

  /** Drawn about 20 times a second, which is plenty for something this small. */
  return function draw(run, time, dt) {
    canvas.hidden = !settings.map;
    if (!settings.map || (wait -= dt) > 0) return;
    wait = 0.05;
    const p = run.player, frail = run.gutter > 0 ? 0.45 : 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(back, 0, 0);
    g.setTransform(k, 0, 0, k, C * k, C * k);
    // The reach of the lamp.
    g.fillStyle = "rgba(255,206,120,.26)"; g.strokeStyle = "rgba(60,26,8,.7)"; g.lineWidth = 1;
    g.beginPath(); g.arc(0, 0, (run.light * R) / RANGE, 0, TAU); g.fill(); g.stroke();
    // Deep water, and grates.
    for (const f of run.near) {
      const q = plot(f.x - p.x, f.y - p.y); if (q.out) continue;
      if (f.kind === "round") { const { warn, speed } = turning(f, run.clock); g.strokeStyle = speed ? "#e0452a" : warn ? "#ffc46a" : "rgba(40,16,8,.75)"; g.lineWidth = speed || warn ? 2.4 : 1.6; g.beginPath(); g.arc(q.x, q.y, (f.r * R) / RANGE, 0, TAU); g.moveTo(q.x - 3, q.y); g.lineTo(q.x + 3, q.y); g.moveTo(q.x, q.y - 3); g.lineTo(q.x, q.y + 3); g.stroke(); continue; }
      if (f.kind === "chalk") { if (run.chalk[f.key] > run.clock) continue; g.strokeStyle = "#fbf6e0"; g.lineWidth = 1.6; g.beginPath(); g.arc(q.x, q.y, (f.r * R) / RANGE, 0, TAU); g.stroke(); continue; }
      g.fillStyle = f.kind === "pool" ? "rgba(18,44,42,.55)" : grate(f, run.clock).glow ? "#e0601c" : "rgba(40,16,8,.6)"; g.beginPath(); g.ellipse(q.x, q.y, (f.r * R) / RANGE, (f.r * R * (f.kind === "pool" ? 0.62 : 0.8)) / RANGE, 0, 0, TAU); g.fill();
    }
    if (run.climb) {
      const n = R / RANGE, X = (x) => (x - p.x) * n, Y = (y) => (y - p.y) * n; g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
      g.fillStyle = "rgba(244,206,112,.85)"; g.fillRect(-R, Y(run.climb.wax), R * 2, R * 3);
      g.fillStyle = "rgba(38,16,8,.8)"; g.fillRect(-R, -R, Math.max(0, X(-HALF) + R), R * 2); g.fillRect(X(HALF), -R, R * 2, R * 2);
      for (let k = 0; k <= 5; k++) { const y = Y(wallAt(k)) - 2.5; if (Math.abs(y) > R + 4) continue; for (const [a, b] of k && k <= run.climb.open ? [[-HALF, -DOOR], [DOOR, HALF]] : [[-HALF, HALF]]) g.fillRect(X(a), y, X(b) - X(a), 5); if (k && k === run.climb.open) { g.fillStyle = `rgba(255,236,170,${0.7 + Math.sin(time * 6) * 0.3})`; g.fillRect(X(-DOOR), y - 1, DOOR * 2 * n, 7); g.fillStyle = "rgba(38,16,8,.8)"; } }
      g.restore();
    }
    // The crowd, in one stroke. What is under the ground is not on any map.
    g.globalAlpha = 0.9 * frail; g.fillStyle = "#6a0d07"; g.beginPath();
    for (const e of run.enemies) {
      if (e.boss || e.elite || e.hidden) continue;
      const q = plot(e.x - p.x, e.y - p.y);
      if (q.out) continue;
      const r = e.r > 22 ? 2.8 : 1.9; g.moveTo(q.x + r, q.y); g.arc(q.x, q.y, r, 0, TAU);
    }
    g.fill(); g.globalAlpha = 1;
    for (const d of run.drops) {
      if (d.kind === "tallow") continue;
      const q = plot(d.x - p.x, d.y - p.y), chest = d.kind === "poorbox" || d.kind === "reliquary" || d.kind === "cursebox" || d.kind === "leaf" || d.kind === "oldlamp" || d.kind === "unpicker";
      if (chest) item(d.kind, q, q.out ? 18 : 25, time);
      else if (boons[d.kind]) { const s = 4 + Math.sin(time * 5) * 0.7; g.fillStyle = "#1a0b04"; g.beginPath(); g.arc(q.x, q.y, s + 1.6, 0, TAU); g.fill(); g.fillStyle = `rgb(${boons[d.kind].rgb})`; g.beginPath(); g.arc(q.x, q.y, s, 0, TAU); g.fill(); }
      else if (!q.out) { g.fillStyle = "#1a0b04"; g.fillRect(q.x - 3.2, q.y - 3.2, 6.4, 6.4); g.fillStyle = "#f3cf7a"; g.fillRect(q.x - 2, q.y - 2, 4, 4); }
    }
    if (run.body?.state === "lying") { const q = plot(run.body.x - p.x, run.body.y - p.y), s = sprites.dressed(run.body.keeper, run.body.coat), h = q.out ? 20 : 27, n = h / s.h; g.globalAlpha = 0.5 + Math.sin(time * 3) * 0.2; g.fillStyle = "#c9d6e8"; g.beginPath(); g.arc(q.x, q.y, h * 0.42, 0, TAU); g.fill(); g.globalAlpha = 1; g.drawImage(s.sets.die[1], q.x - (s.w / 2) * n, q.y - h * 0.72, s.w * n, h); }
    if (run.hap?.lamps) for (const l of run.hap.lamps) { const q = plot(l.x - p.x, l.y - p.y); if (!l.lit) { g.fillStyle = "#ffd98a"; g.globalAlpha = 0.6 + Math.sin(time * 5) * 0.25; g.beginPath(); g.arc(q.x, q.y, 9, 0, TAU); g.fill(); g.globalAlpha = 1; } const s = sprites.acts[l.lit ? "lamplit" : "lamp"], h = 24, n = h / s.h; g.drawImage(s.img, q.x - (s.w / 2) * n, q.y - h * 0.62, s.w * n, h); }
    if (run.hap?.id === "cart") { const q = plot(run.hap.x - p.x, run.hap.y - p.y), s = sprites.acts.cart[0], h = 17, n = h / s.h; g.drawImage(s.img, q.x - (s.w / 2) * n, q.y - h * 0.6, s.w * n, h); }
    for (const s of jobSpots(run)) { const q = plot(s.x - p.x, s.y - p.y); item(s.kind, q, q.out ? 20 : 26, time); }
    for (const s of run.stalls) if (s.state !== "shut") { const q = plot(s.x - p.x, s.y - p.y); item(s.kind, q, q.out ? 20 : 27, time); }
    for (const s of run.sites) if (!s.used) { const q = plot(s.x - p.x, s.y - p.y); item(s.kind, q, q.out ? 19 : 27, time); }
    for (const e of run.enemies) {
      if (e.dead || !(e.boss || e.elite)) continue;
      const q = plot(e.x - p.x, e.y - p.y), r = e.boss ? 6.5 : 4;
      g.fillStyle = "#c02313"; g.strokeStyle = "#160503"; g.lineWidth = 1.6; g.beginPath(); g.arc(q.x, q.y, r, 0, TAU); g.fill(); g.stroke();
      // A crown of candles.
      g.strokeStyle = "#ffe3a0"; g.lineWidth = 1.5; g.beginPath(); for (const i of [-1, 0, 1]) { g.moveTo(q.x + i * r * 0.65, q.y - r + 0.5); g.lineTo(q.x + i * r * 0.65, q.y - r - 4 + Math.abs(i)); } g.stroke();
    }
    if (run.pal && run.pal.state !== "lost") { const q = plot(run.pal.x - p.x, run.pal.y - p.y), down = run.pal.state === "down"; g.fillStyle = "#140803"; g.beginPath(); g.arc(q.x, q.y, down ? 6 : 4, 0, TAU); g.fill(); g.fillStyle = down ? "#ff7a4a" : "#a8e07a"; g.beginPath(); g.arc(q.x, q.y, down ? 4 + Math.sin(time * 9) : 2.5, 0, TAU); g.fill(); }
    // It has no blood to show up as.
    if (run.hunter) { const q = plot(run.hunter.x - p.x, run.hunter.y - p.y); g.fillStyle = "#08070c"; g.beginPath(); g.arc(q.x, q.y, 7 + Math.sin(time * 4), 0, TAU); g.fill(); g.fillStyle = "#cfe4ff"; for (const u of [-2, 2]) { g.beginPath(); g.arc(q.x + u, q.y, 1.4, 0, TAU); g.fill(); } }
    // You, facing the way you are going.
    g.save(); g.rotate(Math.atan2(p.fy, p.fx)); g.fillStyle = "#fff4cf"; g.strokeStyle = "#140803"; g.lineWidth = 1.7;
    g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -4); g.lineTo(-2, 0); g.lineTo(-4, 4); g.closePath(); g.stroke(); g.fill(); g.restore();
  };
}
