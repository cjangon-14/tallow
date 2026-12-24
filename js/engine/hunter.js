/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The One Before: whoever carried this lamp until you did. It cannot be hurt, and it is not one of the
 * crowd, so no weapon ever looks at it. It walks after you for half a minute, the lamp sinks as it comes
 * closer, and nothing else will stand near it. Keep away for long enough and it gives up.
 */
import { drop } from "./combat.js";
import { ease } from "./director.js";
import { bent } from "./data.js";

const TAU = Math.PI * 2;
export const FIRST = 285, STAYS = 32, REACH = 30;
/** How close it is, from 0 to 1. The lamp and the sound both follow this. */
export const dread = (run) => { const h = run.hunter; return h ? Math.max(0, Math.min(1, 1 - (Math.hypot(h.x - run.player.x, h.y - run.player.y) - 50) / 250)) : 0; };

export function stepHunter(run, dt) {
  const p = run.player, h = run.hunter;
  if (run.climb || run.rush || run.last) return;
  if (!h) {
    // It has manners. It never comes while one of the great ones is about, and never on anybody's first night.
    if (run.gentle || run.terror || run.behind || run.bosses.length || run.hush > 0 || run.gutter > 0 || (run.huntT -= dt) > 0) return;
    const a = Math.atan2(-p.fy, -p.fx) + run.rng.range(-0.7, 0.7), r = run.light + 130;
    run.hunter = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, px: p.x + Math.cos(a) * r, py: p.y + Math.sin(a) * r, left: STAYS, age: 0, face: 1, foot: 0 };
    run.events.push({ t: "hunter", a });
    return;
  }
  h.px = h.x; h.py = h.y; h.age += dt;
  const dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy) || 1;
  if (Math.abs(dx) > 3) h.face = dx > 0 ? 1 : -1;
  // One of the great ones coming, or the end of its patience.
  if ((h.left -= dt) <= 0 || run.bosses.length) {
    run.hunter = null; run.huntT = bent(run, "hunted") ? 60 : run.endless ? 80 : 105; run.events.push({ t: "unhunted", x: h.x, y: h.y });
    if (!run.bosses.length) { run.deeds.outwalked = (run.deeds.outwalked ?? 0) + 1; run.drops.push(drop("oil", h.x, h.y)); }
    return;
  }
  // A little slower than anybody in good shoes. Quicker in the dark, and it never falls far behind.
  const v = (bent(run, "hunted") ? 1.12 : 1) * (92 + Math.min(20, h.age * 0.7)) * (run.gutter > 0 ? 1.3 : 1) * (d > 430 ? 2.6 : 1);
  h.x += (dx / d) * Math.min(d, v * dt); h.y += (dy / d) * Math.min(d, v * dt);
  if ((h.foot -= dt) <= 0) { h.foot = 0.62 - dread(run) * 0.16; run.events.push({ t: "tread", x: h.x, y: h.y, near: dread(run) }); }
  // They know who it is. They would rather not.
  run.grid.near(h.x, h.y, 90, (e) => { if (e.boss || e.dead) return; const ex = e.x - h.x, ey = e.y - h.y, l = Math.hypot(ex, ey) || 1; if (l < 82) { e.x += (ex / l) * 90 * dt; e.y += (ey / l) * 90 * dt; } });
  if (d > REACH || run.dash || h.age < 1) return;
  p.hurtT = 0; run.hunter = null; run.huntT = 120;
  run.hurtPlayer(p.maxHp * 0.38 * ease(run, 0.5), "before");
  run.oil = Math.min(run.oil, 12); run.gutter = Math.max(run.gutter, 1.6);
  run.events.push({ t: "caught", x: h.x, y: h.y });
}

/** Somebody walking just behind you. If you turn round while they are there, you will see who it is. */
export const BEHIND = 9;
export function stepBehind(run, dt) {
  const b = run.behind, p = run.player;
  if (!b) return;
  b.age += dt; b.px = b.x; b.py = b.y;
  // They keep to where your back was, so walking on is all you have to do.
  const k = Math.min(1, dt * 5); b.x += (p.x - b.fx * 30 - b.x) * k; b.y += (p.y - b.fy * 30 - b.y) * k;
  const turned = p.fx * b.fx + p.fy * b.fy < -0.35;
  if (!turned) { const n = Math.hypot(b.fx + (p.fx - b.fx) * dt * 3, b.fy + (p.fy - b.fy) * dt * 3) || 1; b.fx = (b.fx + (p.fx - b.fx) * dt * 3) / n; b.fy = (b.fy + (p.fy - b.fy) * dt * 3) / n; }
  if (turned && b.age > 1.4) { run.behind = null; run.events.push({ t: "face", kind: "press" }, { t: "turned" }); return; }
  if (b.age > BEHIND || run.bosses.length) { run.behind = null; run.events.push({ t: "unbehind", x: b.x, y: b.y }); }
}

/** Somebody at the edge of the light with your face and your coat. It stands there until you go and look. */
export function stepDouble(run, dt) {
  const b = run.double, p = run.player;
  if (!b) return;
  const d = Math.hypot(b.x - p.x, b.y - p.y);
  b.face = p.x > b.x ? 1 : -1; b.age += dt;
  if ((b.left -= dt) > 0 && d > 78 && !run.bosses.length) return;
  run.double = null; run.events.push({ t: "undouble", x: b.x, y: b.y, near: d <= 78 });
}
export function seeDouble(run) {
  const p = run.player, a = p.moving ? Math.atan2(p.fy, p.fx) + run.rng.range(-0.5, 0.5) : run.rng.next() * TAU, r = run.light * 0.86;
  run.double = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, left: 8, age: 0, face: 1 };
  run.events.push({ t: "double", a });
}
