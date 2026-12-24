/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Damage, deaths, drops and the automatic weapons. */
import { enemies as DEFS, MAX_ENEMIES, lastOf } from "./data.js";
import { heal, sworn } from "./vows.js";
import { weaponStats, lookOf } from "./upgrades.js";
import { soon, later } from "./later.js";
import { bonusOf } from "./mastery.js";

const TAU = Math.PI * 2;
const MAX_R = 42; // largest non-boss radius, for grid lookups
const MAX_DROPS = 260;
/** How often a great one or a crowned one is carrying an unpicker: about one night in four has one. */
export const UNPICK = { boss: 0.12, crowned: 0.03 };
/** How much of a blow gets through to whoever is walking beside a Mute. */
export const VEIL = 0.3;
const UNEVEN = ["tub", "blister", "under", "melted", "sweep"];

/** Minutes spent out after a dawn that should have been the end of it. */
const WORSE = 1.24;                          // how much stronger they get with each of them
export const past = (run) => (run.endless ? (run.t - run.dawnAt) / 60 : 0);

export function enemyScale(run) {
  const m = Math.min(run.t, 600) / 60;
  return (1 + 0.28 * m + 0.068 * m * m + 0.015 * m * m * m) * run.night.hp * Math.pow(WORSE, past(run));
}

export function spawnEnemy(run, type, x, y, extra = {}) {
  const def = DEFS[type];
  if (!def.boss && !extra.elite && run.enemies.length >= MAX_ENEMIES) return null;
  const k = extra.elite ? 1.5 : 1;
  const hp = def.boss ? def.hp * run.night.hp * (run.endless ? 2 * Math.pow(WORSE, past(run)) : 1) : def.hp * enemyScale(run) * (extra.elite ? 14 : 1);
  const e = {
    id: ++run.nextId, type, x, y, px: x, py: y, hp, maxHp: hp,
    speed: def.speed * run.night.speed * Math.min(1.4, 1 + 0.02 * past(run)) * run.rng.range(0.9, 1.1) * (extra.elite ? 0.95 : 1),
    dmg: def.dmg * run.night.dmg * (1 + 0.05 * Math.min(10, run.t / 60)) * Math.pow(1.11, past(run)) * (extra.elite ? 1.4 : 1), r: def.r * k,
    mass: def.mass * (extra.elite ? 6 : 1), kx: 0, ky: 0, stun: 0, slow: 0, flash: 0, age: 0,
    state: "walk", st: 0, face: 1, burnT: 0, phase: run.rng.next() * 10, boss: !!def.boss,
    lit: false, dead: false, ...extra,
  };
  if (def.plate) { e.plate = hp / def.plate; e.steady = !!def.steady; e.room = e.plate * 0.5; }
  run.enemies.push(e);
  if (def.boss) run.bosses.push(e);
  return e;
}

/** Calls fn for each living enemy whose body touches the circle. */
export function eachInCircle(run, x, y, r, fn) {
  run.grid.near(x, y, r + MAX_R, (e) => {
    if (e.dead || e.boss || e.called > 0) return;
    const dx = e.x - x, dy = e.y - y, rr = r + e.r;
    if (dx * dx + dy * dy < rr * rr) fn(e, dx, dy);
  });
  for (const e of run.bosses) {
    const dx = e.x - x, dy = e.y - y, rr = r + e.r;
    if (!e.dead && !e.hidden && dx * dx + dy * dy < rr * rr) fn(e, dx, dy);
  }
}

export function nearestEnemy(run, x, y, range, skip) {
  let best = null, bd = range * range;
  for (const e of run.enemies) {
    if (e.dead || e.proc || e.hidden || e.called > 0 || (skip && skip.has(e.id))) continue;
    const reach = e.boss ? e.r : 0;
    const dx = e.x - x, dy = e.y - y;
    const d = Math.max(0, Math.hypot(dx, dy) - reach) ** 2;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}

export function hurtEnemy(run, e, amount, kx = 0, ky = 0, weapon = null, quiet = false) {
  if (e.dead || e.hidden || e.called > 0) return;
  if (weapon?.rank) amount *= 1 + bonusOf(weapon.rank);
  const crit = weapon && run.stats.crit > 0 && run.rng.chance(run.stats.crit);
  if (crit) amount *= 2;
  if (weapon && run.stats.drink) amount *= 1 + run.stats.drink * (1 - run.oil / run.stats.oilMax);
  if (weapon && e.soreT > 0) amount *= 1 + e.sore;
  // Somebody walking beside a Mute is let off most of it, and is not moved.
  if (e.veiled > run.t && !e.boss) { amount *= VEIL; kx = ky = 0; }
  // Iron. So much of it gives way in a second, and no more.
  if (e.plate) { if (e.room <= 0) { if (!quiet && !(e.rangT > run.t)) { e.rangT = run.t + 0.35; run.events.push({ t: "clank", x: e.x, y: e.y }); } return; } amount = Math.min(amount, e.room); e.room -= amount; }
  const dealt = Math.min(e.hp, amount);
  e.hp -= amount;
  if (weapon && !e.boss && e.hp < e.maxHp * run.stats.cull) e.hp = 0;
  if (!quiet) e.flash = 0.12;
  e.proc = null;
  if (weapon) weapon.dealt += dealt;
  e.kx += kx / e.mass;
  e.ky += ky / e.mass;
  if (e.hp <= 0) { killEnemy(run, e); if (weapon) { weapon.kills = (weapon.kills ?? 0) + 1; after(run, e, weapon); } }
  else if (!quiet) run.events.push({ t: "hit", x: e.x, y: e.y, crit });
}

/** Some weapons have a use for whoever they have just killed. */
function after(run, e, w) {
  const s = weaponStats(w);
  if (s.nurse) heal(run, s.nurse);
  if (s.hatch && run.shots.length < 60 && run.rng.chance(s.hatch)) shoot(run, w, s, e.x, e.y, run.rng.next() * TAU, "moth", { r: 9, turn: 5 });
  if (s.reach2 && !(w.passT > run.t) && run.rng.chance(s.reach2)) { w.passT = run.t + 0.2; const next = nearestEnemy(run, e.x, e.y, 120); if (next) reachUp(run, w, s, next.x, next.y); }
}

/** Fire or an open wound. It goes on for three seconds, and a worse one takes the place of a lesser one. */
export function wound(run, e, s, w) {
  const dps = (s.burn ?? s.bleed) * run.stats.damage;
  if (e.dead || !(dps > 0) || (e.woundT > 0 && e.wound > dps * 1.01)) return;
  e.wound = dps; e.woundT = 3; e.woundBy = w; e.red = !s.burn; e.woundN ??= 0.4;
}
function stepWounds(run, dt) {
  for (const e of run.enemies) {
    if (e.soreT > 0) e.soreT -= dt;
    if (!(e.woundT > 0) || e.dead) continue;
    e.woundT -= dt; e.woundN -= dt;
    if (e.woundN <= 0) { e.woundN = 0.4; hurtEnemy(run, e, e.wound * 0.4, 0, 0, e.woundBy, true); }
    if (e.woundT <= 0) e.woundBy = null;
  }
}

function killEnemy(run, e) {
  e.dead = true;
  run.kills++;
  run.tally[e.type] = (run.tally[e.type] ?? 0) + 1;
  const def = DEFS[e.type];
  run.events.push({ t: "die", type: e.type, x: e.x, y: e.y, r: e.r, face: e.face, elite: !!e.elite, boss: e.boss });
  if (def.xp && !e.risen && !e.again) dropTallow(run, e.x, e.y, def.xp * (e.elite ? 6 : 1));
  if ((e.elite && !e.bare) || (e.boss && e.type !== lastOf(run) && !e.second)) run.drops.push(drop("reliquary", e.x, e.y, e.boss ? 1 : 0));
  // Once in a long while, something to unpick a coat with. Never two between one dawn and the next.
  if (!run.tame && run.cutLeg !== run.leg && ((e.elite && !e.bare) || (e.boss && e.type !== lastOf(run) && !e.second)) && run.rng.chance(e.boss ? UNPICK.boss : UNPICK.crowned)) { run.cutLeg = run.leg; run.drops.push(drop("unpicker", e.x + 34, e.y + 10)); }
  if (run.boons.thirst > 0) heal(run, 0.5);
  relicDeaths(run, e);
  // Judith's own. It stands up where it fell, and does not stand up twice.
  if (run.stats.rise && !e.boss && !e.elite && !e.risen && run.enemies.length < 300 && run.rng.chance(run.stats.rise)) { const up = spawnEnemy(run, e.type, e.x, e.y, { risen: true, called: 5, calledMax: 5, hitT: 0.3, face: e.face }); if (up) run.events.push({ t: "raise", x: e.x, y: e.y }); }
  // Under a vow, some of them are not finished. Whatever bursts, hides or splits stays down.
  if (sworn(run, "restless") && !e.boss && !e.elite && !e.risen && !e.again && !UNEVEN.includes(e.type) && run.rng.chance(0.25)) { const up = spawnEnemy(run, e.type, e.x, e.y, { again: true, stun: 1.1, face: e.face }); if (up) { up.hp *= 0.6; run.events.push({ t: "raise", x: e.x, y: e.y }); } }
  if (e.type === "tub") {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + e.phase;
      const c = spawnEnemy(run, "chorister", e.x + Math.cos(a) * 14, e.y + Math.sin(a) * 14);
      if (c) { c.kx = Math.cos(a) * 160; c.ky = Math.sin(a) * 160; }
    }
  }
  // What is left of it is still hot.
  if (e.type === "melted") spillWax(run, e, e.x, e.y, 34 * (e.elite ? 1.5 : 1), 3.4);
  if (e.type === "blister") {
    // It goes off either way. Put down early, it goes off among its own.
    if (!e.popped) run.events.push({ t: "pop", x: e.x, y: e.y, r: 66 });
    const hurt = 26 * enemyScale(run);
    eachInCircle(run, e.x, e.y, 66, (o, dx, dy) => hurtEnemy(run, o, hurt, dx * 3, dy * 3));
  }
  if (e.boss) run.bossKills.push(e.type);
}

/** What relics do when something is put down. Deaths they cause can set off more, but only so deep. */
function relicDeaths(run, e) {
  const s = run.stats, p = run.player;
  if (s.fed && run.kills % 25 === 0) heal(run, s.fed);
  if (run.chain >= 3) return;
  run.chain++;
  if (s.thumb && run.rng.chance(s.thumb)) {
    run.events.push({ t: "burst", x: e.x, y: e.y, r: 58 });
    const hurt = 14 * enemyScale(run);
    eachInCircle(run, e.x, e.y, 58, (o, dx, dy) => hurtEnemy(run, o, hurt, dx * 2, dy * 2));
  }
  if (s.choir && run.kills % 40 === 0) {
    run.events.push({ t: "toll", x: p.x, y: p.y, r: 240, big: true });
    const hurt = 26 * enemyScale(run);
    eachInCircle(run, p.x, p.y, 240, (o, dx, dy) => { const d = Math.hypot(dx, dy) || 1; hurtEnemy(run, o, hurt, (dx / d) * 150, (dy / d) * 150); });
  }
  run.chain--;
}

export function spillWax(run, e, x, y, r, life) {
  if (run.zones.length > 90) return;
  run.zones.push({ kind: "wax", x, y, r, life, max: life, delay: 0.35, delayMax: 0.35, dmg: e.dmg * 0.7, by: e.type, tick: 0 });
}

export const drop = (kind, x, y, v = 0) => ({ kind, x, y, px: x, py: y, v, age: 0, pull: 0 });

export function dropTallow(run, x, y, v) {
  // When the ground is full, fold new tallow into a piece that is already there.
  if (run.drops.length >= MAX_DROPS) {
    const pieces = run.drops.filter((d) => d.kind === "tallow");
    if (pieces.length) { run.rng.pick(pieces).v += v; return; }
  }
  run.drops.push(drop("tallow", x, y, v));
}

/* Weapons ---------------------------------------------------------------- */
/** Whether two weapons that go together are both being carried. See pairs.js. */
const paired = (run, id) => run.pairs.includes(id);
/** Both halves evolved, so the pair does more. */
const bound = (run, id) => run.bound.includes(id);
const other = (run, id) => run.weapons.find((w) => w.id === id);
function shoot(run, w, s, x, y, a, kind, extra) {
  run.shots.push({
    kind, x, y, px: x, py: y, vx: Math.cos(a) * s.speed, vy: Math.sin(a) * s.speed,
    dmg: s.dmg * run.stats.damage, pierce: s.pierce, life: s.life ?? 1.1, r: 7, hit: new Set(), w, a, ...extra,
  });
}

const fire = {
  embers(run, w, s) {
    const p = run.player, first = nearestEnemy(run, p.x, p.y, run.light + 70);
    if (!first) return false;
    const a = Math.atan2(first.y - p.y, first.x - p.x);
    for (let i = 0; i < s.count; i++) {
      shoot(run, w, s, p.x, p.y, a + (i - (s.count - 1) / 2) * 0.17, "ember", { burst: s.burst ?? 0, split: s.split ?? 0 });
    }
    run.events.push({ t: "throw" });
  },
  bell(run, w, s) {
    const p = run.player;
    if (!nearestEnemy(run, p.x, p.y, s.radius * run.stats.area)) return false;
    w.rung = (w.rung ?? 0) + 1;
    const great = s.great && w.rung % s.great === 0;
    ring(run, w, s, great ? 1.5 : 1, great ? 1.8 : 1);
    if (s.echo) later(run, 0.32, "ring", { w, wide: 1.3 });
  },
  spade(run, w, s) {
    const p = run.player, reach = s.reach * run.stats.area;
    const target = nearestEnemy(run, p.x, p.y, reach + 10);
    if (!target) return false;
    const a = Math.atan2(target.y - p.y, target.x - p.x);
    swing(run, w, s, a);
    if (paired(run, "saltedearth")) { const o = other(run, "salt"), q = weaponStats(o), all = bound(run, "saltedearth"), life = all ? 2.6 : 1.6; for (const d of all ? [-0.9, 0, 0.9] : [0]) run.zones.push({ kind: "salt", x: p.x + Math.cos(a + d) * reach * 0.8, y: p.y + Math.sin(a + d) * reach * 0.8, r: q.radius * 0.7 * run.stats.area, life, max: life, dps: q.dps * run.stats.damage, tick: 0, w: o, sore: q.sore ?? 0, pop: 0 }); }
    if (s.both) later(run, 0.16, "swing", { w, a: a + Math.PI });
  },
  salt(run, w, s) {
    const p = run.player;
    for (let i = 0; i < s.count; i++) {
      const near = run.enemies.filter((e) => !e.dead && !e.proc && !e.hidden && Math.hypot(e.x - p.x, e.y - p.y) < run.light + 20);
      const a = run.rng.next() * TAU, d = run.rng.range(30, 120);
      const at = near.length ? run.rng.pick(near) : { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
      run.zones.push({ kind: "salt", x: at.x, y: at.y, r: s.radius * run.stats.area, life: s.life, max: s.life, dps: s.dps * run.stats.damage, tick: 0, w, sore: s.sore ?? 0, pop: s.pop ?? 0 });
    }
    run.events.push({ t: "salt" });
  },
  nails(run, w, s) {
    const p = run.player;
    if (!nearestEnemy(run, p.x, p.y, 480)) return false;
    const base = Math.atan2(p.fy, p.fx);
    for (let i = 0; i < s.count; i++) {
      const a = s.ring ? base + (i / s.count) * TAU : base + (i - (s.count - 1) / 2) * 0.13;
      shoot(run, w, s, p.x, p.y, a, "nail", { pin: s.pin ?? 0, skip: s.skip ?? 0 });
    }
    for (let i = 0; i < (s.rear ?? 0); i++) shoot(run, w, s, p.x, p.y, base + Math.PI + (i - (s.rear - 1) / 2) * 0.2, "nail", { pin: s.pin ?? 0, skip: s.skip ?? 0 });
    run.events.push({ t: "nails" });
  },
  moths(run, w, s) {
    const p = run.player;
    if (!nearestEnemy(run, p.x, p.y, 420)) return false;
    for (let i = 0; i < s.count; i++) shoot(run, w, s, p.x, p.y, run.rng.next() * TAU, "moth", { r: 9, turn: 5 });
    run.events.push({ t: "moths" });
  },
  censer(run, w, s) {
    const p = run.player, first = nearestEnemy(run, p.x, p.y, run.light + 60);
    if (!first) return false;
    const a = Math.atan2(first.y - p.y, first.x - p.x);
    for (let i = 0; i < s.count; i++) shoot(run, w, s, p.x, p.y, a + (i / s.count) * TAU, "censer", { r: s.size * run.stats.area, back: s.life, life: 4, pierce: 1e9, speed: s.speed, trail: s.trail, trailT: 0, links: s.links ?? 0, linkT: 0 });
    run.events.push({ t: "fling" });
  },
  hooks(run, w, s) {
    const p = run.player, first = nearestEnemy(run, p.x, p.y, run.light + 60);
    if (!first) return false;
    const a = Math.atan2(first.y - p.y, first.x - p.x);
    for (let i = 0; i < s.count; i++) shoot(run, w, s, p.x, p.y, a + (s.ring ? (i / s.count) * TAU : (i - (s.count - 1) / 2) * 0.55), "hook", { r: s.size * run.stats.area, back: s.life, life: 4, pierce: 1e9, speed: s.speed, caught: [], grab: s.grab, slam: s.slam ?? 0 });
    run.events.push({ t: "hooks" });
  },
  hands(run, w, s) {
    const p = run.player, L = run.light + 40, near = run.enemies.filter((e) => !e.dead && !e.proc && !e.hidden && !(e.called > 0) && Math.hypot(e.x - p.x, e.y - p.y) < L + e.r);
    if (!near.length) return false;
    // It likes the edge of the light best.
    for (let i = 0; i < s.count; i++) { const a = run.rng.pick(near), b = run.rng.pick(near), far = Math.hypot(a.x - p.x, a.y - p.y) > Math.hypot(b.x - p.x, b.y - p.y) ? a : b; reachUp(run, w, s, far.x, far.y); }
    run.events.push({ t: "reach", x: p.x, y: p.y });
  },
  wheel(run, w, s) {
    const p = run.player, first = nearestEnemy(run, p.x, p.y, run.light + 60);
    if (!first) return false;
    const a = Math.atan2(first.y - p.y, first.x - p.x);
    for (let i = 0; i < s.count; i++) shoot(run, w, s, p.x, p.y, a + (i / s.count) * TAU, "wheel", { r: s.size * run.stats.area, pierce: 1e9, speed: s.speed, roll: 0.45, trail: s.trail, trailT: 0, faster: s.runaway ?? 0 });
    run.events.push({ t: "wheel" });
  },
  rod(run, w, s) {
    const p = run.player, range = s.range * run.stats.area, struck = new Set();
    const near = run.enemies.filter((e) => !e.dead && !e.proc && !e.hidden && !(e.called > 0) && Math.hypot(e.x - p.x, e.y - p.y) < range + e.r).sort((a, b) => b.hp - a.hp || a.id - b.id).slice(0, s.count);
    if (!near.length) return false;
    const hit = s.dmg * run.stats.damage;
    for (const e of near) {
      const pts = [[e.x, e.y]]; struck.add(e.id);
      if (s.stun && !e.boss) e.stun = Math.max(e.stun, s.stun);
      hurtEnemy(run, e, hit, 0, 0, w);
      if (s.boom) eachInCircle(run, e.x, e.y, s.boom * run.stats.area, (o, dx, dy) => { if (o === e) return; if (!o.boss) o.stun = Math.max(o.stun, s.stun * 0.6); hurtEnemy(run, o, hit * 0.45, dx, dy, w); });
      let from = e;
      for (let i = 0; i < (s.fork ?? 0); i++) { const o = nearestEnemy(run, from.x, from.y, 110 * run.stats.area, struck); if (!o) break; struck.add(o.id); pts.push([o.x, o.y]); hurtEnemy(run, o, hit * 0.5, 0, 0, w); from = o; }
      run.events.push({ t: "bolt", x: e.x, y: e.y, pts, r: (s.boom ?? 0) * run.stats.area, k: lookOf(w.level, w.evolved) });
    }
    // Along the thread, from one stitch to the next.
    if (paired(run, "livethread")) {
      const sewn = run.enemies.filter((e) => !e.dead && !e.hidden && e.sewnT > run.t && !struck.has(e.id)).slice(0, bound(run, "livethread") ? 24 : 12), pts = [];
      for (const e of sewn) { pts.push([e.x, e.y]); if (!e.boss) e.stun = Math.max(e.stun, 0.25); hurtEnemy(run, e, hit * (bound(run, "livethread") ? 1 : 0.5), 0, 0, w); }
      if (pts.length) run.events.push({ t: "bolt", x: near[0].x, y: near[0].y, pts: [[near[0].x, near[0].y], ...pts], r: 0, k: lookOf(w.level, w.evolved), along: true });
    }
  },
  birds(run, w, s) {
    const p = run.player, first = nearestEnemy(run, p.x, p.y, run.light + 60);
    if (!first) return false;
    const a = Math.atan2(first.y - p.y, first.x - p.x), hot = run.alight > 0 || paired(run, "smokedpaper"), far = Math.hypot(first.x - p.x, first.y - p.y) || 1;
    for (let i = 0; i < s.count; i++) {
      const at = s.ring ? (i / s.count) * TAU : (i - (s.count - 1) / 2) * 0.32;
      // Thrown wide, they bend back in and cross on whoever they were meant for.
      const curl = s.ring || !at ? (i % 2 ? 1 : -1) * (s.ring ? 1.3 : 0.5) : -Math.sign(at) * Math.min(4, (2 * Math.abs(at) * s.speed) / far);
      shoot(run, w, s, p.x, p.y, a + at, "bird", { r: 9 * run.stats.area, dmg: s.dmg * run.stats.damage * (hot ? (bound(run, "smokedpaper") ? 1.85 : 1.5) : 1), pierce: 1e9, life: 4, home: s.out, curl, speed: s.speed, hot, trailT: 0.1, again: s.again ?? 0, swell: s.swell ?? 0, out: s.out });
    }
    run.events.push({ t: "birds" });
  },
  traps(run, w, s) {
    const p = run.player;
    for (let i = 0; i < s.count; i++) {
      // Set where the crowd is coming from, if there is one.
      const near = nearestEnemy(run, p.x, p.y, run.light + 40);
      const a = near ? Math.atan2(near.y - p.y, near.x - p.x) + run.rng.range(-0.8, 0.8) : run.rng.next() * TAU, d = run.rng.range(45, 120);
      run.zones.push({ kind: "trap", x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: s.radius * run.stats.area, life: s.life, max: s.life, arm: 0.35, armMax: 0.35, bites: s.bites, dmg: s.dmg * run.stats.damage, hold: s.hold, w, bait: s.bait ?? 0, shards: s.shards ?? 0 });
    }
    run.events.push({ t: "settrap" });
  },
  thread(run, w, s) {
    const p = run.player, sewn = new Set(), pts = [[p.x, p.y - 14]]; let last = null;
    let from = p, reach = s.range * run.stats.area;
    for (let i = 0; i < s.hops; i++) {
      const e = nearestEnemy(run, from.x, from.y, reach, sewn);
      if (!e) break;
      sewn.add(e.id); pts.push([e.x, e.y - 14]); e.sewnT = run.t + 5;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      // Pulled tight along the thread, towards the body before it.
      const tx = from === p ? -dx * 0.2 : from.x - e.x, ty = from === p ? -dy * 0.2 : from.y - e.y, l = Math.hypot(tx, ty) || 1;
      hurtEnemy(run, e, s.dmg * run.stats.damage, s.pull ? (tx / l) * s.pull : (-dx / d) * 40, s.pull ? (ty / l) * s.pull : (-dy / d) * 40, w);
      wound(run, e, s, w);
      if (s.knot && !e.boss) e.stun = Math.max(e.stun, s.knot);
      last = from = e; reach = s.hop * run.stats.area;
    }
    if (pts.length < 2) return false;
    if (s.cut) hurtEnemy(run, last, s.dmg * run.stats.damage * (s.cut - 1), 0, 0, w);
    run.events.push({ t: "stitch", pts, k: lookOf(w.level, w.evolved), cut: !!s.cut });
  },
};

function ring(run, w, s, wide, hard) {
  const p = run.player, r = s.radius * run.stats.area * wide, heard = [];
  eachInCircle(run, p.x, p.y, r, (e, dx, dy) => {
    heard.push(e);
    const d = Math.hypot(dx, dy) || 1;
    if (s.stun && !e.boss) e.stun = Math.max(e.stun, s.stun);
    hurtEnemy(run, e, s.dmg * run.stats.damage * hard, (dx / d) * s.knock, (dy / d) * s.knock, w);
  });
  run.events.push({ t: "toll", x: p.x, y: p.y, r, big: hard > 1 || !!w.evolved, bell: lookOf(w.level, w.evolved) });
  if (paired(run, "underbell")) { const o = other(run, "hands"), q = weaponStats(o), up = heard.filter((e) => !e.dead); for (let i = 0, most = bound(run, "underbell") ? 10 : 3; i < most && up.length; i++) { const e = up.splice(run.rng.int(up.length), 1)[0]; reachUp(run, o, q, e.x, e.y); } }
}
soon.ring = (run, { w, wide }) => { const s = weaponStats(w); ring(run, w, s, wide, s.echo); };

function swing(run, w, s, a) {
  const p = run.player, reach = s.reach * run.stats.area;
  let hits = 0;
  eachInCircle(run, p.x, p.y, reach, (e, dx, dy) => {
    let da = Math.abs(Math.atan2(dy, dx) - a) % TAU;
    if (da > Math.PI) da = TAU - da;
    const d = Math.hypot(dx, dy) || 1;
    if (da > s.arc / 2 + e.r / d) return;
    hits++;
    hurtEnemy(run, e, s.dmg * run.stats.damage, (dx / d) * s.knock, (dy / d) * s.knock, w);
    if (s.finish && !e.dead && !e.boss && e.hp < e.maxHp * s.finish) hurtEnemy(run, e, e.hp + 1, 0, 0, w);
  });
  if (s.leech && hits) heal(run, s.leech);
  for (let i = 0; i < (s.clods ?? 0); i++) shoot(run, w, { speed: 330, dmg: s.dmg * 0.35, pierce: 2, life: 0.6 }, p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 20, a + (s.arc > 6 ? (i / s.clods) * TAU : (i - (s.clods - 1) / 2) * 0.32), "clod");
  run.events.push({ t: "swing", a, arc: Math.min(s.arc, TAU), reach, k: lookOf(w.level, w.evolved) });
}
soon.swing = (run, { w, a }) => { const s = weaponStats(w); if (s.reach) swing(run, w, s, a); };

/** An arm out of the ground, a moment after you see where. An empty lamp makes it stronger. */
function reachUp(run, w, s, x, y) {
  const power = 1 + (1 - run.oil / run.stats.oilMax) * s.dark;
  run.zones.push({ kind: "hands", x, y, r: s.radius * run.stats.area, delay: 0.38, delayMax: 0.38, life: 0.55, max: 0.55, dmg: s.dmg * run.stats.damage * power, hold: s.hold ?? 0, w });
}

/** Where every candle is. The drawing asks as well, so that what burns is what you see. */
export function candleSpots(run, w, s) {
  const p = run.player, k = w.flareT > 0 ? Math.sin(Math.min(1, w.flareT / 1.3) * Math.PI) * s.flare : 0, R = s.radius * run.stats.area * (1 + k), out = [];
  for (let i = 0; i < s.count; i++) { const a = w.angle + (i / s.count) * TAU; out.push([p.x + Math.cos(a) * R, p.y + Math.sin(a) * R]); }
  for (let i = 0; i < (s.outer ?? 0); i++) { const a = -w.angle * 0.7 + (i / s.outer) * TAU; out.push([p.x + Math.cos(a) * R * 1.55, p.y + Math.sin(a) * R * 1.55]); }
  return out;
}

export function stepWeapons(run, dt) {
  const p = run.player;
  stepWounds(run, dt);
  for (const w of run.weapons) {
    const s = weaponStats(w);
    if (w.id === "candles") {
      w.angle += s.spin * dt * run.stats.haste;
      if (s.flare) { w.flareT = (w.flareT ?? 4.5) - dt; if (w.flareT <= -3.2) w.flareT = 1.3; }
      for (const [x, y] of candleSpots(run, w, s)) {
        eachInCircle(run, x, y, 13, (e, dx, dy) => {
          if (e.burnT > 0) return;
          e.burnT = 0.4;
          if (paired(run, "undertheglass")) { const all = bound(run, "undertheglass"); e.sore = Math.max(e.soreT > 0 ? e.sore : 0, all ? 0.5 : 0.33); e.soreT = all ? 5 : 3; }
          hurtEnemy(run, e, s.dmg * run.stats.damage, dx * 4, dy * 4, w); if (s.burn) wound(run, e, s, w);
        });
      }
      continue;
    }
    if (w.id === "lens") {
      w.angle = (w.angle + s.spin * dt) % TAU;
      if ((w.t -= dt * run.stats.haste) > 0) continue;
      w.t = 0.16;
      const len = s.len * run.stats.area, wide = s.width * run.stats.area;
      for (let i = 0; i < s.count; i++) {
        const a = w.angle + (i / s.count) * TAU, c = Math.cos(a), n = Math.sin(a);
        for (const e of run.enemies) {
          if (e.dead || e.hidden || e.called > 0) continue;
          const dx = e.x - p.x, dy = e.y - p.y, along = dx * c + dy * n;
          if (along < 0 || along > len + e.r || Math.abs(dy * c - dx * n) > wide * (0.35 + 0.65 * along / len) + e.r) continue;
          if (s.focus) { e.hot = run.t - (e.hotAt ?? -9) < 2 ? Math.min(1 / s.focus, (e.hot ?? 0) + 1) : 0; e.hotAt = run.t; }
          hurtEnemy(run, e, s.dmg * run.stats.damage * (s.focus ? 1 + e.hot * s.focus : 1), c * 12, n * 12, w); if (s.burn) wound(run, e, s, w);
        }
      }
      continue;
    }
    if (s.aura) {
      w.auraT = (w.auraT ?? 0) - dt;
      if (w.auraT <= 0) {
        w.auraT = 0.25;
        eachInCircle(run, p.x, p.y, s.aura * run.stats.area, (e) => { e.slow = 0.4; if (s.sore) { e.sore = s.sore; e.soreT = 0.5; } if (e.saltT > 0) return; e.saltT = 0.24; hurtEnemy(run, e, s.dps * run.stats.damage * 0.25, 0, 0, w); });
      }
    }
    w.t -= dt * run.stats.haste;
    if (w.t > 0) continue;
    if (fire[w.id](run, w, s) === false) { w.t = 0.1; continue; }
    // Second Tongue: the same blow again, a moment later.
    const again = !w.echoed && run.stats.echo > 0 && run.rng.chance(run.stats.echo);
    w.echoed = again;
    w.t = again ? Math.min(0.12, s.cd) : s.cd;
  }
}

export function stepShots(run, dt) {
  const list = run.shots, more = [], studs = [], fires = paired(run, "burningmoths") ? weaponStats(other(run, "embers")) : null;
  if (fires) { const m = other(run, "moths"); m.popT = Math.max(0, (m.popT ?? 0) - dt); }
  for (const b of list) {
    b.px = b.x; b.py = b.y;
    b.life -= dt;
    if (b.turn) {
      b.seek = (b.seek ?? 0) - dt;
      if (b.seek <= 0 || !b.target || b.target.dead) {
        b.target = nearestEnemy(run, b.x, b.y, 300, b.hit);
        b.seek = 0.3;
      }
      if (b.target) {
        const want = Math.atan2(b.target.y - b.y, b.target.x - b.x);
        let d = (want - b.a) % TAU;
        if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
        b.a += Math.max(-b.turn * dt, Math.min(b.turn * dt, d));
      }
      b.a += Math.sin(b.life * 14) * 0.06;
      const sp = Math.hypot(b.vx, b.vy);
      b.vx = Math.cos(b.a) * sp; b.vy = Math.sin(b.a) * sp;
    }
    if (b.back !== undefined) {
      // Out on the chain, a moment at full stretch, then home to your hand.
      const p = run.player, was = b.back;
      b.back -= dt * 1.7;
      if (was > 0 && b.back <= 0) b.hit.clear();
      const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1, v = b.speed * Math.min(1, Math.abs(b.back) * 1.7 + 0.12);
      if (b.back > 0) { b.vx = Math.cos(b.a) * v; b.vy = Math.sin(b.a) * v; }
      else { b.vx = (dx / d) * v; b.vy = (dy / d) * v; if (d < 18) b.life = 0; }
      if (b.caught) drag(run, b);
      if (b.links && (b.linkT -= dt) <= 0) { b.linkT = 0.25; for (let i = 1; i < 6; i++) eachInCircle(run, p.x + (b.x - p.x) * i / 6, p.y + (b.y - p.y) * i / 6, 14, (e) => { if (e.linkT > run.t) return; e.linkT = run.t + 0.24; hurtEnemy(run, e, b.links * run.stats.damage, 0, 0, b.w); }); }
      if (b.trail && (b.trailT -= dt) <= 0) { b.trailT = 0.13; run.zones.push({ kind: "ash", x: b.x, y: b.y, r: b.r * 0.95, life: 1.5, max: 1.5, dps: b.trail * run.stats.damage, tick: 0, w: b.w }); }
    }
    if (b.home !== undefined) {
      const p = run.player, was = b.home;
      // Back through the last body it passed, and then to the hand that threw it.
      if (b.mark && b.home <= 0 && (b.home < -0.6 || Math.hypot(b.mark.x - b.x, b.mark.y - b.y) < 22)) b.mark = null;
      const to = b.mark ?? p, dx = to.x - b.x, dy = to.y - b.y;
      b.home -= dt;
      // It counts whoever it passed on the way out, and is angrier on the way back.
      if (was > 0 && b.home <= 0) { b.dmg *= 1 + 0.12 * Math.min(8, b.hit.size); b.hit.clear(); }
      if (b.home > 0) b.a += b.curl * dt;
      else {
        let d = (Math.atan2(dy, dx) - b.a) % TAU;
        if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
        const most = (7 - b.home * 12) * dt;
        b.a += Math.max(-most, Math.min(most, d));
        if (!b.mark && Math.hypot(dx, dy) < 20) { if (b.again-- > 0) { b.home = b.out; b.hit.clear(); b.a = run.rng.next() * TAU; const t = nearestEnemy(run, b.x, b.y, 240); if (t) b.a = Math.atan2(t.y - b.y, t.x - b.x); } else b.life = 0; }
      }
      b.vx = Math.cos(b.a) * b.speed; b.vy = Math.sin(b.a) * b.speed;
      if (b.hot && (b.trailT -= dt) <= 0) { const wide = bound(run, "smokedpaper"); b.trailT = 0.22; run.zones.push({ kind: "ash", x: b.x, y: b.y, r: (wide ? 27 : 20) * run.stats.area, life: 1.4, max: 1.4, dps: (wide ? 32 : 16) * enemyScale(run) * run.stats.damage, tick: 0, w: b.w }); }
    }
    if (b.roll !== undefined) {
      const p = run.player, dx = b.x - p.x, dy = b.y - p.y, far = Math.hypot(dx, dy) || 1;
      if ((b.roll -= dt) <= 0) { b.roll = 0.45; b.hit.clear(); }
      // The dark sends it back, more or less through you.
      if (far > Math.min(270, Math.max(150, run.light * 0.95)) && b.vx * dx + b.vy * dy > 0) { b.a = Math.atan2(-dy, -dx) + run.rng.range(-0.7, 0.7); b.turned = true; }
      b.vx = Math.cos(b.a) * b.speed; b.vy = Math.sin(b.a) * b.speed;
      if (paired(run, "studdedwheel") && (b.studT = (b.studT ?? 0.2) - dt) <= 0) { b.studT = 0.34; const o = other(run, "nails"), q = weaponStats(o); const all = bound(run, "studdedwheel"); for (const d of all ? [-1.5, -0.5, 0.5, 1.5] : [-1, 1]) if (list.length + studs.length < 170) studs.push([o, { speed: q.speed ?? 420, dmg: q.dmg * (all ? 0.8 : 0.6), pierce: all ? 3 : 1, life: 0.4 }, b.x, b.y, b.a + d * Math.PI / 2]); }
      if (b.trail && (b.trailT -= dt) <= 0) { b.trailT = 0.2; run.zones.push({ kind: "ash", x: b.x, y: b.y, r: b.r * 0.8, life: 1.4, max: 1.4, dps: b.trail * run.stats.damage, tick: 0, w: b.w }); }
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.life <= 0) continue;
    eachInCircle(run, b.x, b.y, b.r, (e) => {
      if (b.life <= 0 || b.hit.has(e.id)) return;
      b.hit.add(e.id);
      if (b.home > 0) b.mark = { x: e.x, y: e.y };
      if (b.burst) {
        const r = b.burst * run.stats.area;
        const s = weaponStats(b.w);
        eachInCircle(run, b.x, b.y, r, (o, dx, dy) => { hurtEnemy(run, o, b.dmg, dx * 2, dy * 2, b.w); if (s.burn) wound(run, o, s, b.w); });
        run.events.push({ t: "burst", x: b.x, y: b.y, r });
        b.life = 0;
        return;
      }
      hurtEnemy(run, e, b.dmg, b.vx * 0.16, b.vy * 0.16, b.w);
      const s = b.w && b.kind !== "clod" && b.kind !== "shard" ? weaponStats(b.w) : null;
      if (s && (s.burn || s.bleed)) wound(run, e, s, b.w);
      if (fires && b.kind === "moth") wound(run, e, { burn: Math.max(fires.burn ?? 0, fires.dmg * 0.6) }, b.w);
      // Only what a moth kills itself, and not too many at once. What dies in the fire does not burst in its turn.
      if (fires && b.kind === "moth" && e.dead && !(b.w.popT > 0) && bound(run, "burningmoths")) {
        b.w.popT = 0.4;
        const r = 56 * run.stats.area; run.events.push({ t: "burst", x: e.x, y: e.y, r });
        eachInCircle(run, e.x, e.y, r, (o, dx, dy) => { hurtEnemy(run, o, fires.dmg * 0.6 * run.stats.damage, dx * 2, dy * 2, b.w); wound(run, o, { burn: Math.max(fires.burn ?? 0, fires.dmg * 0.6) }, b.w); });
      }
      if (b.pin && !e.boss) e.stun = Math.max(e.stun, b.pin);
      if (b.caught && !e.boss && !e.elite && !e.dead && b.caught.length < b.grab) b.caught.push(e);
      if (b.faster && b.speed < 420) { b.speed *= 1 + b.faster; b.dmg *= 1 + b.faster * 0.5; }
      if (b.swell && b.r < 22) { b.r *= 1 + b.swell; b.dmg *= 1 + b.swell * 0.5; }
      if (s?.glut && b.kind === "moth" && (b.fed = (b.fed ?? 0) + 1) <= 4) { b.r *= 1.12; b.dmg *= 1 + s.glut; }
      if (b.split && list.length + more.length < 160) { for (const d of [-1, 1]) more.push([b, Math.atan2(b.vy, b.vx) + d * 0.6]); b.split = 0; }
      if (b.pierce-- <= 0) {
        const to = b.skip > 0 && nearestEnemy(run, b.x, b.y, 190, b.hit);
        if (to) { const v = Math.hypot(b.vx, b.vy), a = Math.atan2(to.y - b.y, to.x - b.x); b.skip--; b.pierce = 1; b.life = 0.7; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; } else b.life = 0;
      }
      // Moths may chew the same large body again.
      if (b.turn && e.boss) b.hit.delete(e.id);
    });
  }
  run.shots = [...run.shots, ...more.map(([b, a]) => { const v = Math.hypot(b.vx, b.vy); return { ...b, px: b.x, py: b.y, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: b.dmg * 0.6, life: 0.45, pierce: 0, small: true, hit: new Set(b.hit) }; })].filter((b) => b.life > 0);
  for (const [o, s, x, y, a] of studs) shoot(run, o, s, x, y, a, "nail", { small: true });
}

/** Whatever is on the hook comes along with it, and is let go in front of you. */
function drag(run, b) {
  const p = run.player; if (b.back > 0) return;
  const home = Math.hypot(b.x - p.x, b.y - p.y) < 58;
  for (const [i, e] of b.caught.entries()) { if (e.dead) continue; e.stun = Math.max(e.stun, 0.55); const a = i * 2.4, k = 6 + Math.sqrt(i) * 11; if (!home) { e.x = b.x + Math.cos(a) * k; e.y = b.y + Math.sin(a) * k; } }
  if (!home) return;
  if (b.slam && b.caught.length) {
    const r = b.slam * run.stats.area; run.events.push({ t: "thud", x: b.x, y: b.y, r });
    eachInCircle(run, b.x, b.y, r, (e, dx, dy) => { if (!e.boss) e.stun = Math.max(e.stun, 0.6); hurtEnemy(run, e, b.dmg * 1.2, dx * 2, dy * 2, b.w); });
  }
  // Let go over a trap that was not there a moment ago.
  if (b.caught.length && paired(run, "meatrow")) { const o = other(run, "traps"), q = weaponStats(o); const all = bound(run, "meatrow"); for (let i = 0; i < (all ? 3 : 1); i++) run.zones.push({ kind: "trap", x: b.x + (all ? Math.cos(i * 2.1) * 26 : 0), y: b.y + (all ? Math.sin(i * 2.1) * 26 : 0), r: q.radius * run.stats.area, life: 1.5, max: 1.5, arm: 0.12 + i * 0.15, armMax: 0.12 + i * 0.15, bites: 1, dmg: q.dmg * run.stats.damage, hold: q.hold, w: o, bait: 0, shards: 0 }); }
  b.caught = []; b.slam = 0; b.grab = 0;
}

export function stepZones(run, dt) {
  for (const z of run.zones) {
    if (z.delay > 0) {
      z.delay -= dt;
      if (z.delay > 0) continue;
      if (z.kind !== "hands") { run.events.push({ t: "splash", x: z.x, y: z.y }); continue; }
      eachInCircle(run, z.x, z.y, z.r, (e, dx, dy) => { if (z.hold && !e.boss) e.stun = Math.max(e.stun, z.hold); hurtEnemy(run, e, z.dmg, -dx * 2, -dy * 2, z.w); });
      run.events.push({ t: "grab", x: z.x, y: z.y, r: z.r });
      continue;
    }
    z.life -= dt;
    if (z.kind === "hands") continue;
    if (z.pop && z.life <= 0) { eachInCircle(run, z.x, z.y, z.r * 1.15, (e, dx, dy) => hurtEnemy(run, e, z.dps * z.pop, dx * 2, dy * 2, z.w)); run.events.push({ t: "saltburst", x: z.x, y: z.y, r: z.r * 1.15 }); continue; }
    if (z.kind === "trap") {
      if (z.arm > 0) { z.arm -= dt; continue; }
      if (z.bait) eachInCircle(run, z.x, z.y, z.bait, (e, dx, dy) => { if (e.boss) return; const d = Math.hypot(dx, dy) || 1; e.x -= (dx / d) * 34 * dt; e.y -= (dy / d) * 34 * dt; });
      let bit = false;
      eachInCircle(run, z.x, z.y, z.r * 0.4, (e) => { if (!e.hidden) bit = true; });
      if (!bit) continue;
      eachInCircle(run, z.x, z.y, z.r, (e, dx, dy) => { if (!e.boss) e.stun = Math.max(e.stun, z.hold); hurtEnemy(run, e, z.dmg, -dx * 2, -dy * 2, z.w); });
      run.events.push({ t: "jaws", x: z.x, y: z.y, r: z.r, k: lookOf(z.w.level, z.w.evolved) });
      for (let i = 0; i < z.shards; i++) shoot(run, z.w, { speed: 400, dmg: z.dmg * 0.3 / run.stats.damage, pierce: 2, life: 0.5 }, z.x, z.y, (i / z.shards) * TAU + z.x, "shard");
      z.arm = z.armMax = 0.8;
      if (--z.bites <= 0) z.life = 0;
      continue;
    }
    z.tick -= dt;
    if (z.tick > 0) continue;
    z.tick = 0.25;
    // Crossing two patches at once is no worse than crossing one.
    if (z.kind !== "wax") eachInCircle(run, z.x, z.y, z.r, (e) => { if (z.kind === "salt") { e.slow = 0.35; if (z.sore) { e.sore = z.sore; e.soreT = 0.5; } } if (e.saltT > 0) return; e.saltT = 0.24; hurtEnemy(run, e, z.dps * 0.25, 0, 0, z.w); });
    else if (Math.hypot(run.player.x - z.x, run.player.y - z.y) < z.r + 4) run.hurtPlayer(z.dmg, z.by);
  }
  run.zones = run.zones.filter((z) => z.life > 0);
}
