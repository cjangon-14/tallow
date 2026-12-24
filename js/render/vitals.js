/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The two things keeping you alive: a heart that drains, and a lantern with the fat burning down in it. */
import { createRng } from "../engine/rng.js";

const W = 196, H = 122, TAU = Math.PI * 2;
const layer = (k, fn) => { const c = document.createElement("canvas"); c.width = W * k; c.height = H * k; const g = c.getContext("2d"); g.scale(k, k); g.lineJoin = g.lineCap = "round"; fn(g); return c; };

const BODY = "M42 34C24 26 9 40 11 62C13 84 32 100 53 111C69 101 84 82 82 58C80 38 62 28 48 35Z";
const TUBES = [["M46 40C40 18 50 9 61 13C71 17 68 30 64 38", 13], ["M33 40C32 30 27 23 19 18", 10], ["M70 44C72 34 76 28 84 25", 8], ["M55 12L58 4M64 15L71 8", 5]];
const VEINS = "M46 40C40 56 47 68 40 84M44 58C34 60 30 66 22 66M43 72C52 76 54 84 60 92M58 40C66 52 62 62 72 72M65 56C60 62 58 66 58 74M32 44C27 50 24 54 17 56";

function heart(g, live) {
  const ink = "#120705", body = new Path2D(BODY), r = createRng(9);
  for (const [d, w] of TUBES) { const p = new Path2D(d); g.strokeStyle = ink; g.lineWidth = w + 4; g.stroke(p); g.strokeStyle = live ? "#7d1c12" : "#40322a"; g.lineWidth = w; g.stroke(p); g.strokeStyle = live ? "#b8492f" : "#5c4a3d"; g.lineWidth = w * 0.25; g.stroke(p); }
  // Where it was cut out.
  for (const [x, y, s, a] of [[18, 17, 5, 0.6], [85, 24.500, 4, -0.4], [58.500, 3.500, 2.700, 0.3], [71.500, 7.500, 2.700, 0.7]]) { g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, s + 1.6, s + 0.4, a, 0, TAU); g.fill(); g.fillStyle = live ? "#3d0805" : "#1f1612"; g.beginPath(); g.ellipse(x, y, s * 0.72, s * 0.5, a, 0, TAU); g.fill(); }
  g.strokeStyle = ink; g.lineWidth = 5; g.stroke(body);
  const f = g.createRadialGradient(34, 52, 4, 46, 66, 52);
  for (const [k, c] of live ? [[0, "#c23a22"], [0.45, "#8a1b10"], [1, "#3d0906"]] : [[0, "#67564a"], [0.5, "#44372f"], [1, "#221915"]]) f.addColorStop(k, c);
  g.fillStyle = f; g.fill(body);
  g.save(); g.clip(body);
  // Muscle fibre, then a rind of fat along the top.
  for (let i = 0; i < 120; i++) { const x = r.range(8, 84), y = r.range(32, 108), l = r.range(5, 15); g.strokeStyle = r.chance(0.6) ? "rgba(20,4,2,.34)" : live ? "rgba(224,104,70,.24)" : "rgba(150,130,112,.2)"; g.lineWidth = r.range(0.6, 1.5); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y + l * 0.2, x + l * 0.7, y + l); g.stroke(); }
  for (let i = 0; i < 24; i++) { g.fillStyle = live ? "rgba(214,172,92,.6)" : "rgba(112,98,78,.55)"; g.beginPath(); g.ellipse(24 + i * 2.1 + r.range(-3, 3), 38 + Math.sin(i * 0.5) * 3 + r.range(-3, 4), r.range(1.5, 4), r.range(1.5, 3), r.next() * 3, 0, TAU); g.fill(); }
  g.restore();
  const v = new Path2D(VEINS);
  g.strokeStyle = "rgba(12,4,6,.8)"; g.lineWidth = 3.4; g.stroke(v); g.strokeStyle = live ? "#6a3a52" : "#3a302e"; g.lineWidth = 1.9; g.stroke(v);
  if (live) { g.strokeStyle = "rgba(255,206,170,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(19, 52); g.quadraticCurveTo(21, 44, 28, 42); g.stroke(); }
}

const GX = 124, GY = 38, GW = 44, GH = 58, MID = GX + GW / 2;
function glass(g) { g.fillStyle = "#0d0907"; g.fillRect(GX, GY, GW, GH); }
function frame(g) {
  const iron = (d, w) => { const p = new Path2D(d); g.strokeStyle = "#0d0806"; g.lineWidth = w + 3; g.stroke(p); g.strokeStyle = "#5b5048"; g.lineWidth = w; g.stroke(p); g.strokeStyle = "rgba(170,150,122,.5)"; g.lineWidth = w * 0.3; g.stroke(p); };
  iron(`M${MID - 11} 22C${MID - 16} 2 ${MID + 16} 2 ${MID + 11} 22`, 2.6);
  for (const d of [`M${GX - 7} 38L${MID - 9} 20H${MID + 9}L${GX + GW + 7} 38Z`, `M${GX - 9} 97H${GX + GW + 9}L${GX + GW + 4} 109H${GX - 4}Z`]) { const p = new Path2D(d); const f = g.createLinearGradient(GX, 0, GX + GW, 0); f.addColorStop(0, "#2a221d"); f.addColorStop(0.35, "#6e6156"); f.addColorStop(1, "#2a221d"); g.fillStyle = f; g.fill(p); g.strokeStyle = "#0d0806"; g.lineWidth = 2.6; g.stroke(p); }
  iron(`M${GX} 40V96`, 3); iron(`M${GX + GW} 40V96`, 3); iron(`M${GX + 1} 88H${GX + GW - 1}`, 0.9);
  // Smears on the glass, from the inside.
  g.strokeStyle = "rgba(220,205,160,.13)"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(GX + 8 + i * 5, 52 + i * 2); g.lineTo(GX + 10 + i * 5, 64 + i * 3); } g.stroke();
  const r = createRng(4); for (let i = 0; i < 46; i++) { g.fillStyle = r.chance(0.5) ? "rgba(122,60,26,.55)" : "rgba(8,5,4,.5)"; g.beginPath(); g.arc(GX - 6 + r.next() * (GW + 12), r.chance(0.5) ? r.range(23, 37) : r.range(98, 108), r.range(0.5, 1.5), 0, TAU); g.fill(); }
}

export function createVitals(canvas, settings) {
  let k = 0, dead, live, back, front, beat = 0, hurt = 0, lastHp = null, drips = [], said = "";
  const g = canvas.getContext("2d"), rng = createRng(77);
  function build() { k = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); canvas.width = W * k; canvas.height = H * k; dead = layer(k, (c) => heart(c, false)); live = layer(k, (c) => heart(c, true)); back = layer(k, glass); front = layer(k, frame); }
  let since = 1;
  /** Drawn about 30 times a second, which is plenty for a heart and a flame. */
  return function draw(run, t, dt) {
    if ((since += dt) < 0.031) return;
    dt = Math.min(since, 0.1); since = 0;
    if (k !== Math.min(3, Math.max(1, window.devicePixelRatio || 1))) build();
    const p = run.player, hp = Math.max(0, Math.min(1, p.hp / p.maxHp)), oil = Math.max(0, Math.min(1, run.oil / run.stats.oilMax)), low = run.oil < 25;
    if (lastHp !== null && p.hp < lastHp - 0.5) hurt = 1; lastHp = p.hp; hurt = Math.max(0, hurt - dt * 3);
    beat = (beat + dt * (0.95 + (1 - hp) * 1.25)) % 1;
    const thump = Math.exp(-(((beat - 0.08) / 0.05) ** 2)) + 0.6 * Math.exp(-(((beat - 0.28) / 0.05) ** 2)), s = 1 + thump * 0.045 + hurt * 0.06;
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    // Heart, filled from the bottom.
    g.save(); g.translate(47, 66); g.scale(s, s); g.translate(-47, -66);
    g.drawImage(dead, 0, 0, W, H);
    const top = 112 - hp * 111;
    g.save(); g.beginPath(); g.moveTo(-4, H); g.lineTo(-4, top); for (let x = -4; x <= 100; x += 8) g.lineTo(x, top + (hp < 1 ? Math.sin(x * 0.16 + t * 2) * 1.6 : 0)); g.lineTo(100, H); g.closePath(); g.clip(); g.drawImage(live, 0, 0, W, H); g.restore();
    g.restore();
    if (hp < 0.4 && drips.length < 3 && rng.chance(dt * 1.6)) drips.push({ x: 53 + rng.range(-5, 4), y: 108, v: 0 });
    for (const d of drips) { d.v += dt * 34; d.y += d.v * dt; g.fillStyle = "#8a1b10"; g.beginPath(); g.ellipse(d.x, d.y, 1.8, 2.6, 0, 0, TAU); g.fill(); }
    drips = drips.filter((d) => d.y < H + 4);
    g.font = '27px "Pirata One", serif'; g.textAlign = "center"; g.lineWidth = 5; g.lineJoin = "round"; g.strokeStyle = "rgba(14,4,3,.88)"; g.fillStyle = "#f3e4bd";
    const n = `${Math.max(0, Math.ceil(p.hp))}`.replaceAll("0", "O"); g.strokeText(n, 47, 79); g.fillText(n, 47, 79);
    // Lantern.
    const wob = settings.flashes ? Math.sin(t * 9) * 0.5 + Math.sin(t * 23) * 0.3 : 0, size = (0.42 + oil * 0.58) * (low ? 0.86 + wob * 0.16 : 1 + wob * 0.04);
    g.drawImage(back, 0, 0, W, H);
    g.save(); g.beginPath(); g.rect(GX, GY, GW, GH); g.clip();
    const surf = GY + GH - 3 - oil * 31, gl = g.createRadialGradient(MID, surf - 10, 0, MID, surf - 10, 46 * size); gl.addColorStop(0, `rgba(255,178,74,${0.35 + oil * 0.35})`); gl.addColorStop(1, "rgba(190,74,16,0)"); g.fillStyle = gl; g.fillRect(GX, GY, GW, GH);
    const fat = g.createLinearGradient(0, surf, 0, GY + GH); fat.addColorStop(0, low ? "#a8683a" : "#e6cf8f"); fat.addColorStop(1, "#7a4a1c"); g.fillStyle = fat; g.beginPath(); g.moveTo(GX, GY + GH); g.lineTo(GX, surf); for (let x = 0; x <= GW; x += 4) g.lineTo(GX + x, surf + Math.sin(x * 0.35 + t * 1.7) * 0.8); g.lineTo(GX + GW, GY + GH); g.fill();
    g.strokeStyle = "#1a0f08"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(MID, surf + 5); g.lineTo(MID + 0.8, surf - 4); g.stroke();
    const y = surf - 3, fl = (h, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(MID + wob * 2, y - h); g.bezierCurveTo(MID + w * 0.5, y - h * 0.55, MID + w, y - h * 0.35, MID + w * 0.6, y); g.quadraticCurveTo(MID, y + 3, MID - w * 0.6, y); g.bezierCurveTo(MID - w, y - h * 0.35, MID - w * 0.5, y - h * 0.55, MID + wob * 2, y - h); g.fill(); };
    if (oil > 0) { fl(25 * size, 9 * size, low ? "#c4501c" : "#e2772a"); fl(15 * size, 5 * size, "#ffe2a0"); }
    g.restore(); g.drawImage(front, 0, 0, W, H);
    const line = `Health ${Math.ceil((hp * 100) / 10) * 10} percent, lamp ${Math.ceil(oil * 10) * 10} percent`;
    if (line !== said) canvas.setAttribute("aria-label", (said = line));
  };
}
