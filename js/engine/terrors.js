/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The ones that take something away from you: the light and your weapons, your back, your feet, or the lamp
 * itself. None of them can be hurt, and none of them is part of the crowd. Each says once what to do about it,
 * and doing it is always enough.
 */
import { hurtEnemy, eachInCircle, enemyScale } from "./combat.js";
import { BOSS_TIME, NIGHT_LENGTH } from "./data.js";
import { ease } from "./director.js";

const TAU = Math.PI * 2;
export const terrors = {
  listener: { name: "The Listener", text: "It cannot see you. It can hear you walk. Stand still, or creep to the light.", lasts: 15 },
  tall: { name: "The Tall One", text: "It only moves when your back is turned. Do not walk away from it.", lasts: 16 },
  grip: { name: "Something Has Your Feet", text: "Pull left and right until it lets go.", lasts: 5 },
  thief: { name: "It Has Your Lamp", text: "Run after it and take the lamp back.", lasts: 22 },
};
export const REACHES = { listener: 34, tall: 32, thief: 36 }, PULLS = 6;
export const during = (run, id) => run.terror?.id === id;
/** Nothing you carry will strike while it is listening. */
export const silent = (run) => during(run, "listener");
/** What is left of the light while this goes on. */
export const dimmed = (run) => (silent(run) ? 0.17 : during(run, "thief") ? 0.34 : 1);

const away = (run, a, r) => ({ x: run.player.x + Math.cos(a) * r, y: run.player.y + Math.sin(a) * r });
const starts = {
  listener(run, h) {
    const a = run.rng.next() * TAU, way = a + Math.PI + run.rng.range(-0.8, 0.8);
    Object.assign(h, away(run, a, 330), { ear: away(run, a + 1.2, 150), heard: 0, still: 0, click: 0.4 });
    h.light = away(run, way, 300);
    run.oil = Math.min(run.oil, run.stats.oilMax * 0.5);
  },
  // In front of you, so that you have been told.
  tall(run, h) { const p = run.player; Object.assign(h, away(run, Math.atan2(p.fy, p.fx) + run.rng.range(-0.4, 0.4), run.light + 90), { seen: true, step: 0 }); },
  grip(run, h) { const p = run.player; Object.assign(h, { x: p.x, y: p.y, n: 0, lx: 0, ly: 0 }); },
  thief(run, h) { const a = run.rng.next() * TAU; Object.assign(h, away(run, a, 46), { a, wob: run.rng.next() * 9, step: 0 }); run.oil = Math.max(run.oil, run.stats.oilMax * 0.4); },
};

/** It got you. How that looks depends on which of them it was. */
function taken(run, h, share, kind) {
  const p = run.player; p.hurtT = 0;
  run.hurtPlayer(p.maxHp * share * ease(run, 0.5), h.id);
  run.gutter = Math.max(run.gutter, 1.2);
  run.events.push({ t: "taken", id: h.id, x: h.x, y: h.y }, { t: "face", kind });
  over(run, h, false);
}
function over(run, h, good) {
  run.terror = null; run.terrorAt = run.t + run.rng.range(62, 92); run.director.calm = 4;
  run.director.nextScare = Math.max(run.director.nextScare, 12);
  if (good) run.deeds.terrors = (run.deeds.terrors ?? 0) + 1;
  run.events.push({ t: "terrorend", id: h.id, good, x: h.x, y: h.y });
}

const steps = {
  listener(run, h, dt) {
    const p = run.player, dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy) || 1;
    // The rest of them know better than to move.
    for (const e of run.enemies) if (!e.boss) e.stun = Math.max(e.stun, 0.12);
    h.still = p.moving || run.dash ? 0 : h.still + dt;
    if (h.age > 2.4 && h.still < 0.12) { h.heard = 1.1; h.ear = { x: p.x, y: p.y }; }
    else if ((h.heard -= dt) <= 0) {
      // It never quite knows. It goes past, or stands beside you for a while, or tries over there.
      const ex = h.ear.x - h.x, ey = h.ear.y - h.y;
      if (Math.hypot(ex, ey) < 14 || h.heard < -5) { h.ear = away(run, run.rng.next() * TAU, run.rng.range(44, 190)); h.heard = 0; }
    }
    const ex = h.ear.x - h.x, ey = h.ear.y - h.y, l = Math.hypot(ex, ey) || 1, v = h.heard > 0 ? 205 : 58;
    if (h.age > 1.2) { const m = Math.min(l, v * dt); h.x += (ex / l) * m; h.y += (ey / l) * m; if (Math.abs(ex) > 3) h.face = ex > 0 ? 1 : -1; }
    if ((h.click -= dt) <= 0) { h.click = h.heard > 0 ? 0.24 : 0.85; run.events.push({ t: "click", x: h.x, y: h.y, near: Math.max(0, 1 - d / 330), sure: h.heard > 0 }); }
    if (d < REACHES.listener && h.heard > 0.6) return taken(run, h, 0.34, "listener");
    if (Math.hypot(p.x - h.light.x, p.y - h.light.y) < 30) { run.oil = run.stats.oilMax; return over(run, h, true); }
    if (h.left <= 0) over(run, h, true);
  },
  tall(run, h, dt) {
    const p = run.player, dx = h.x - p.x, dy = h.y - p.y, d = Math.hypot(dx, dy) || 1;
    // Sideways still counts as watching it, so there is always somewhere to go.
    const seen = (dx * p.fx + dy * p.fy) / d > -0.35;
    if (seen !== h.seen) { h.seen = seen; run.events.push({ t: seen ? "watched" : "unwatched", x: h.x, y: h.y }); }
    h.face = dx < 0 ? 1 : -1;
    if (!seen && h.age > 1.6) {
      const v = d > 420 ? 420 : 165; h.x -= (dx / d) * v * dt; h.y -= (dy / d) * v * dt;
      if ((h.step -= dt) <= 0) { h.step = 0.13; run.events.push({ t: "scuttle", x: h.x, y: h.y }); }
    }
    // Looked at for long enough, it thinks better of it.
    else if (seen && d < 300) { h.x += (dx / d) * 26 * dt; h.y += (dy / d) * 26 * dt; }
    if (d < REACHES.tall && h.age > 1.6 && !run.dash) return taken(run, h, 0.32, "tall");
    if (h.left <= 0) over(run, h, true);
  },
  grip(run, h, dt) {
    const p = run.player; h.x = p.x; h.y = p.y;
    if (p.mx || p.my) {
      if (p.mx * h.lx + p.my * h.ly <= 0) { h.n++; h.lx = p.mx; h.ly = p.my; run.events.push({ t: "pull", x: p.x, y: p.y, n: h.n, of: PULLS }); }
    }
    // They wait to see whether you will get up.
    eachInCircle(run, p.x, p.y, 230, (e) => { if (!e.boss) e.slow = Math.max(e.slow, 0.15); });
    if (h.n > PULLS || run.dash) { eachInCircle(run, p.x, p.y, 120, (e, ex, ey) => { const l = Math.hypot(ex, ey) || 1; hurtEnemy(run, e, 20 * enemyScale(run), (ex / l) * 260, (ey / l) * 260); }); return over(run, h, true); }
    if (h.left <= 0) taken(run, h, 0.22, "hand");
  },
  thief(run, h, dt) {
    const p = run.player, dx = h.x - p.x, dy = h.y - p.y, d = Math.hypot(dx, dy) || 1;
    // Round in a wide curve, looking back, and never so far that you could not follow.
    const v = run.stats.speed * (h.age < 0.9 ? 1.7 : d > 300 ? 0.45 : h.left < 9 ? 0.62 : 0.8), want = Math.atan2(dy, dx) + Math.sin(h.age * 0.9 + h.wob) * 0.9;
    h.a += Math.atan2(Math.sin(want - h.a), Math.cos(want - h.a)) * Math.min(1, dt * 3);
    h.x += Math.cos(h.a) * v * dt; h.y += Math.sin(h.a) * v * dt; h.face = Math.cos(h.a) > 0 ? 1 : -1;
    if ((h.step -= dt) <= 0) { h.step = 0.95; run.events.push({ t: "giggle", x: h.x, y: h.y }); }
    if (d < REACHES.thief && h.age > 1) {
      run.oil = run.stats.oilMax;
      eachInCircle(run, p.x, p.y, 210, (e, ex, ey) => { const l = Math.hypot(ex, ey) || 1; if (!e.boss) e.stun = Math.max(e.stun, 1.2); hurtEnemy(run, e, 40 * enemyScale(run), (ex / l) * 240, (ey / l) * 240); });
      return over(run, h, true);
    }
    if (h.left <= 0) { run.oil = Math.min(run.oil, run.stats.oilMax * 0.08); over(run, h, false); }
  },
};

/** Whether anything of the kind may start. One at a time, never near one of the great ones, never on a first night. */
const clear = (run) => { const now = run.t - run.legAt; return !run.bosses.length && !run.hap && !run.hunter && !run.double && run.hush <= 0 && run.gutter <= 0 && !run.behind && run.job?.state !== "on" && !run.stalls.some((s) => s.state === "on") && !run.director.pending.length && Math.abs(now - BOSS_TIME + 10) > 14 && now < NIGHT_LENGTH - 26; };

export function stepTerrors(run, dt) {
  if (run.tame || run.gentle || run.climb || run.rush || run.last) return;
  let h = run.terror;
  if (!h) {
    if (run.rest || run.t < run.terrorAt || !clear(run)) return;
    if (!run.terrorBag.length) run.terrorBag = run.rng.shuffle(Object.keys(terrors).filter((id) => id !== run.lastTerror));
    begin(run, run.terrorBag.shift());
    return;
  }
  h.px = h.x; h.py = h.y; h.age += dt; h.left -= dt;
  if (run.bosses.length || run.rest) return over(run, h, true);
  steps[h.id](run, h, dt);
}
export function begin(run, id) {
  const h = { id, x: 0, y: 0, age: 0, left: terrors[id].lasts, face: 1 };
  run.terror = h; run.lastTerror = id; run.met[id] = (run.met[id] ?? 0) + 1; starts[id](run, h); h.px = h.x; h.py = h.y;
  run.events.push({ t: "terror", id, x: h.x, y: h.y });
}
