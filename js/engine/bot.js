/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** A plain autopilot, used by the balance simulator and the ?dev test hook. Not part of the game. */
import { weapons, evolutions } from "./data.js";
import { canEvolve, keepRelics } from "./upgrades.js";
import { choose, closeReliquary, answer, choosePath } from "./world.js";
import { grate, inPool } from "./places.js";
import { HALF, DOOR, THICK, wallAt, floorOf } from "./climb.js";
import { kneeling, CART } from "./happenings.js";
import { jobSpots } from "./jobs.js";
import { needle, STAND } from "./stalls.js";

export function botInput(run, skill = 1) {
  const p = run.player, h = run.hap;
  if (kneeling(run)) return { x: 0, y: 0 };
  // Somebody who has read the card: stands still, faces it, pulls both ways, gives chase.
  const T = run.terror;
  if (T?.id === "listener") return { x: 0, y: 0 };
  if (T?.id === "grip") return { x: Math.floor(T.age * 3.5) % 2 ? 1 : -1, y: 0 };
  const close = run.enemies.filter((e) => Math.abs(e.x - p.x) < 240 && Math.abs(e.y - p.y) < 240);
  const c = run.climb, here = c && floorOf(p.y), shade = run.bosses.find((b) => b.spots)?.spots.reduce((a, s) => (!a || Math.hypot(s.x - p.x, s.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? s : a), null);
  // Through the hatch as soon as there is one: first to the foot of it, and then up.
  const goal = shade && Math.hypot(shade.x - p.x, shade.y - p.y) > shade.r - 22 ? shade : c && here < c.open ? (Math.abs(p.x) < DOOR - 25 ? { x: 0, y: wallAt(here + 1) - 160 } : { x: 0, y: wallAt(here + 1) + 80 }) : null;
  // Whatever it has started, or could start. It stays with the child, and it plays both stalls.
  const errands = jobSpots(run).filter((s) => run.job.state === "on" || Math.hypot(s.x - p.x, s.y - p.y) < 800), kid = run.job?.child;
  if (kid && run.job.state === "on") { errands.length = 0; errands.push({ x: kid.x, y: kid.y, hold: 60 }); }
  if (run.job?.id === "yard" || run.job?.id === "works") { errands.sort((m, n) => Math.hypot(m.x - p.x, m.y - p.y) - Math.hypot(n.x - p.x, n.y - p.y)); errands.length = Math.min(1, errands.length); for (const s of errands) s.hold = 26; }
  for (const s of run.stalls) if (s.state === "on") { errands.length = 0; if (s.head) errands.push({ x: s.head.x, y: s.head.y }); else if (s.kind === "scales") errands.push({ x: s.x, y: s.y, hold: 16 }); break; } else if (s.state === "open" && !run.bosses.length && Math.hypot(s.x - p.x, s.y - p.y) < 900) errands.push({ x: s.x, y: s.y, hold: STAND - 14 });
  let best = null, bs = -Infinity;
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2, still = i === 16;
    const ux = still ? 0 : Math.cos(a), uy = still ? 0 : Math.sin(a);
    let score = still ? -0.2 : (ux * p.fx + uy * p.fy) * 0.35;
    for (const look of [0.25, 0.55]) {
      const x = p.x + ux * run.stats.speed * look, y = p.y + uy * run.stats.speed * look;
      for (const e of close) {
        const d = Math.hypot(e.x - x, e.y - y) - e.r - p.r;
        if (d < 80) score -= (d < 6 ? 9 : 34 / (d + 8)) * (e.boss ? 3 : 1) * skill;
      }
      if (T?.id === "thief") score -= Math.hypot(T.x - x, T.y - y) * 0.12;
      if (T?.id === "tall") { const d = Math.hypot(T.x - p.x, T.y - p.y) || 1; if (!still && ((T.x - p.x) * ux + (T.y - p.y) * uy) / d < -0.15) score -= 8; if (Math.hypot(T.x - x, T.y - y) < 70) score -= 9; }
      // Never mind the rest of them.
      if (run.hunter) { const d = Math.hypot(run.hunter.x - x, run.hunter.y - y); if (d < 210) score -= (4200 / (d + 20)) * 0.5 * skill; }
      for (const b of run.hostile) {
        const d = Math.hypot(b.x + b.vx * look - x, b.y + b.vy * look - y);
        if (d < 34) score -= 6 * skill;
      }
      for (const z of run.zones) if (z.kind === "wax" && Math.hypot(z.x - x, z.y - y) < z.r + 14) score -= 7 * skill;
      for (const f of run.near) {
        if (f.kind === "pool") { if (inPool(f, x, y)) score -= 1.5 * skill; } else if (f.kind === "vent" && Math.hypot(f.x - x, f.y - y) < f.r + 12 && grate(f, run.clock).glow > 0.2) score -= 9 * skill;
      }
      if (h?.id === "cart" && Math.hypot(h.x + Math.cos(h.a) * 98 * look - x, h.y + Math.sin(h.a) * 98 * look - y) < CART + 24) score -= 9 * skill;
      for (const s of run.strikes) {
        const dx = x - s.x, dy = y - s.y;
        if (s.r) { if (Math.hypot(dx, dy) < s.r + 14) score -= 9 * skill; continue; }
        const along = dx * Math.cos(s.a) + dy * Math.sin(s.a), side = Math.abs(-dx * Math.sin(s.a) + dy * Math.cos(s.a));
        if (along > 0 && along < s.len && side < s.w + 16) score -= 12 * skill;
      }
    }
    for (const d of run.drops) {
      const dx = d.x - p.x, dy = d.y - p.y, l = Math.hypot(dx, dy) || 1;
      if (l > (d.kind === "poorbox" || d.kind === "cursebox" ? 900 : 420)) continue;
      const worth = d.kind === "poorbox" ? 60 : d.kind === "tallow" ? 1 + d.v * 0.3 : d.kind === "broth" ? (p.hp < p.maxHp * 0.75 ? 40 : 2) : 26;
      score += ((dx * ux + dy * uy) / l) * worth * (18 / (l + 40));
    }
    for (const s of run.sites) {
      if (s.used || (s.kind === "shrine" && p.hp < p.maxHp * 0.75)) continue;
      const dx = s.x - p.x, dy = s.y - p.y, l = Math.hypot(dx, dy) || 1;
      if (l < 40) { if (still) score += 3; } else if (l < 700) score += ((dx * ux + dy * uy) / l) * 60 * (18 / (l + 40));
    }
    for (const s of errands) { const dx = s.x - p.x, dy = s.y - p.y, l = Math.hypot(dx, dy) || 1; if (s.hold && l < s.hold) { if (still) score += 4; } else score += ((dx * ux + dy * uy) / l) * (run.job?.state === "on" || run.stalls.some((q) => q.state === "on") ? 7 : 60 * (18 / (l + 40))); }
    if (goal) { const dx = goal.x - p.x, dy = goal.y - p.y, l = Math.hypot(dx, dy) || 1; score += ((dx * ux + dy * uy) / l) * (goal === shade ? 26 : 9); }
    else if (shade) score += still ? 14 : 0;
    if (c) {
      const x = p.x + ux * run.stats.speed * 0.4, y = p.y + uy * run.stats.speed * 0.4, lid = wallAt(here + 1) + THICK;
      if (y > c.wax - 40) score -= 16; if (Math.abs(x) > HALF - 40) score -= 5; if (y < lid + 20 && !(here < c.open && Math.abs(x) < DOOR)) score -= 5;
    }
    if (h?.id === "round") for (const s of h.lamps) if (!s.lit) { const dx = s.x - p.x, dy = s.y - p.y, l = Math.hypot(dx, dy) || 1; score += ((dx * ux + dy * uy) / l) * 60 * (18 / (l + 40)); }
    if (score > bs) { bs = score; best = { x: ux, y: uy }; }
  }
  // A crowd, or trouble.
  if (run.stalls.some((s) => s.kind === "scales" && s.state === "on" && s.on)) best.skill = run.stalls.some((s) => s.on && !(s.shown > 0) && s.t > 0.3 && Math.abs(needle(s) - s.gold) < 0.06);
  else if (run.skillT <= 0) best.skill = close.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) < 115).length > 8 || (p.hp < p.maxHp * 0.4 && close.length > 2);
  return best;
}

export function botChoice(run) {
  const value = (o) => {
    if (o.kind === "evolve") return 100;
    if (o.kind === "weapon") return o.level > 1 ? 20 + o.level : run.weapons.length < 4 ? 22 : 8;
    if (o.kind === "charm") return run.weapons.some((w) => weapons[w.id].charm === o.id) && o.level === 1 ? 24 : o.id === "whetstone" || o.id === "bellows" ? 17 : 11;
    return 0;
  };
  let bi = 0;
  run.offers.forEach((o, i) => { if (value(o) > value(run.offers[bi])) bi = i; });
  return bi;
}

/** Answers whatever has stopped the night. Returns false if nothing has. */
export function botAnswer(run) {
  if (run.status === "levelup") return choose(run, botChoice(run));
  if (run.status === "reliquary") return run.keep ? keepRelics(run, [2, 1].slice(0, run.keep)) : (closeReliquary(run), true);
  if (run.status === "path") return choosePath(run, run.seed % 2);
  if (run.status === "bargain") return answer(run, ["oath", "veil", "hunger"].includes(run.bargain));
  return false;
}

export const describeBuild = (run) =>
  run.weapons.map((w) => (w.evolved ? evolutions[w.evolved].name : `${weapons[w.id].name} ${w.level}`) + (canEvolve(run, w) ? "*" : "")).join(", ");
