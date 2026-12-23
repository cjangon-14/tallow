/** Damage, deaths, drops and the automatic weapons. */
import { enemies as DEFS, MAX_ENEMIES, lastOf } from "./data.js";
import { heal, sworn } from "./vows.js";
import { weaponStats } from "./upgrades.js";

const TAU = Math.PI * 2;
const MAX_R = 42; // largest non-boss radius, for grid lookups
const MAX_DROPS = 260;
const UNEVEN = ["tub", "blister", "under", "melted", "sweep"];

/** Minutes spent out after a dawn that should have been the end of it. */
export const past = (run) => (run.endless ? (run.t - run.dawnAt) / 60 : 0);

export function enemyScale(run) {
  const m = Math.min(run.t, 600) / 60;
  return (1 + 0.28 * m + 0.068 * m * m + 0.015 * m * m * m) * run.night.hp * Math.pow(1.45, past(run));
}

export function spawnEnemy(run, type, x, y, extra = {}) {
  const def = DEFS[type];
  if (!def.boss && !extra.elite && run.enemies.length >= MAX_ENEMIES) return null;
  const k = extra.elite ? 1.5 : 1;
  const hp = def.boss ? def.hp * run.night.hp * (run.endless ? 2 * Math.pow(1.45, past(run)) : 1) : def.hp * enemyScale(run) * (extra.elite ? 14 : 1);
  const e = {
    id: ++run.nextId, type, x, y, px: x, py: y, hp, maxHp: hp,
    speed: def.speed * run.night.speed * Math.min(1.45, 1 + 0.05 * past(run)) * run.rng.range(0.9, 1.1) * (extra.elite ? 0.95 : 1),
    dmg: def.dmg * run.night.dmg * (1 + 0.05 * Math.min(10, run.t / 60)) * Math.pow(1.45, past(run)) * (extra.elite ? 1.4 : 1), r: def.r * k,
    mass: def.mass * (extra.elite ? 6 : 1), kx: 0, ky: 0, stun: 0, slow: 0, flash: 0, age: 0,
    state: "walk", st: 0, face: 1, burnT: 0, phase: run.rng.next() * 10, boss: !!def.boss,
    lit: false, dead: false, ...extra,
  };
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
  const crit = weapon && run.stats.crit > 0 && run.rng.chance(run.stats.crit);
  if (crit) amount *= 2;
  if (weapon && run.stats.drink) amount *= 1 + run.stats.drink * (1 - run.oil / run.stats.oilMax);
  const dealt = Math.min(e.hp, amount);
  e.hp -= amount;
  if (weapon && !e.boss && e.hp < e.maxHp * run.stats.cull) e.hp = 0;
  if (!quiet) e.flash = 0.12;
  e.proc = null;
  if (weapon) weapon.dealt += dealt;
  e.kx += kx / e.mass;
  e.ky += ky / e.mass;
  if (e.hp <= 0) killEnemy(run, e);
  else if (!quiet) run.events.push({ t: "hit", x: e.x, y: e.y, crit });
}

function killEnemy(run, e) {
  e.dead = true;
  run.kills++;
  run.tally[e.type] = (run.tally[e.type] ?? 0) + 1;
  const def = DEFS[e.type];
  run.events.push({ t: "die", type: e.type, x: e.x, y: e.y, r: e.r, face: e.face, elite: !!e.elite, boss: e.boss });
  if (def.xp && !e.risen && !e.again) dropTallow(run, e.x, e.y, def.xp * (e.elite ? 6 : 1));
  if (e.elite || (e.boss && e.type !== lastOf(run) && !e.second)) run.drops.push(drop("reliquary", e.x, e.y, e.boss ? 1 : 0));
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
      shoot(run, w, s, p.x, p.y, a + (i - (s.count - 1) / 2) * 0.17, "ember", { burst: s.burst ?? 0 });
    }
    run.events.push({ t: "throw" });
  },
  bell(run, w, s) {
    const p = run.player, r = s.radius * run.stats.area;
    if (!nearestEnemy(run, p.x, p.y, r)) return false;
    eachInCircle(run, p.x, p.y, r, (e, dx, dy) => {
      const d = Math.hypot(dx, dy) || 1;
      if (s.stun && !e.boss) e.stun = Math.max(e.stun, s.stun);
      hurtEnemy(run, e, s.dmg * run.stats.damage, (dx / d) * s.knock, (dy / d) * s.knock, w);
    });
    run.events.push({ t: "toll", x: p.x, y: p.y, r, big: !!s.stun });
  },
  spade(run, w, s) {
    const p = run.player, reach = s.reach * run.stats.area;
    const target = nearestEnemy(run, p.x, p.y, reach + 10);
    if (!target) return false;
    const a = Math.atan2(target.y - p.y, target.x - p.x);
    let hits = 0;
    eachInCircle(run, p.x, p.y, reach, (e, dx, dy) => {
      let da = Math.abs(Math.atan2(dy, dx) - a) % TAU;
      if (da > Math.PI) da = TAU - da;
      const d = Math.hypot(dx, dy) || 1;
      if (da > s.arc / 2 + e.r / d) return;
      hits++;
      hurtEnemy(run, e, s.dmg * run.stats.damage, (dx / d) * s.knock, (dy / d) * s.knock, w);
    });
    if (s.leech && hits) heal(run, s.leech);
    run.events.push({ t: "swing", a, arc: Math.min(s.arc, TAU), reach });
  },
  salt(run, w, s) {
    const p = run.player;
    for (let i = 0; i < s.count; i++) {
      const near = run.enemies.filter((e) => !e.dead && !e.proc && !e.hidden && Math.hypot(e.x - p.x, e.y - p.y) < run.light + 20);
      const a = run.rng.next() * TAU, d = run.rng.range(30, 120);
      const at = near.length ? run.rng.pick(near) : { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
      run.zones.push({ kind: "salt", x: at.x, y: at.y, r: s.radius * run.stats.area, life: s.life, max: s.life, dps: s.dps * run.stats.damage, tick: 0, w });
    }
    run.events.push({ t: "salt" });
  },
  nails(run, w, s) {
    const p = run.player;
    if (!nearestEnemy(run, p.x, p.y, 480)) return false;
    const base = Math.atan2(p.fy, p.fx);
    for (let i = 0; i < s.count; i++) {
      const a = s.ring ? base + (i / s.count) * TAU : base + (i - (s.count - 1) / 2) * 0.13;
      shoot(run, w, s, p.x, p.y, a, "nail");
    }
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
    for (let i = 0; i < s.count; i++) shoot(run, w, s, p.x, p.y, a + (i / s.count) * TAU, "censer", { r: s.size * run.stats.area, back: s.life, life: 4, pierce: 1e9, speed: s.speed, trail: s.trail, trailT: 0 });
    run.events.push({ t: "fling" });
  },
  birds(run, w, s) {
    const p = run.player, first = nearestEnemy(run, p.x, p.y, run.light + 60);
    if (!first) return false;
    const a = Math.atan2(first.y - p.y, first.x - p.x), hot = run.alight > 0, far = Math.hypot(first.x - p.x, first.y - p.y) || 1;
    for (let i = 0; i < s.count; i++) {
      const at = s.ring ? (i / s.count) * TAU : (i - (s.count - 1) / 2) * 0.32;
      // Thrown wide, they bend back in and cross on whoever they were meant for.
      const curl = s.ring || !at ? (i % 2 ? 1 : -1) * (s.ring ? 1.3 : 0.5) : -Math.sign(at) * Math.min(4, (2 * Math.abs(at) * s.speed) / far);
      shoot(run, w, s, p.x, p.y, a + at, "bird", { r: 9 * run.stats.area, dmg: s.dmg * run.stats.damage * (hot ? 1.5 : 1), pierce: 1e9, life: 4, home: s.out, curl, speed: s.speed, hot, trailT: 0.1 });
    }
    run.events.push({ t: "birds" });
  },
  traps(run, w, s) {
    const p = run.player;
    for (let i = 0; i < s.count; i++) {
      // Set where the crowd is coming from, if there is one.
      const near = nearestEnemy(run, p.x, p.y, run.light + 40);
      const a = near ? Math.atan2(near.y - p.y, near.x - p.x) + run.rng.range(-0.8, 0.8) : run.rng.next() * TAU, d = run.rng.range(45, 120);
      run.zones.push({ kind: "trap", x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: s.radius * run.stats.area, life: s.life, max: s.life, arm: 0.35, armMax: 0.35, bites: s.bites, dmg: s.dmg * run.stats.damage, hold: s.hold, w });
    }
    run.events.push({ t: "settrap" });
  },
  thread(run, w, s) {
    const p = run.player, sewn = new Set(), pts = [[p.x, p.y - 14]];
    let from = p, reach = s.range * run.stats.area;
    for (let i = 0; i < s.hops; i++) {
      const e = nearestEnemy(run, from.x, from.y, reach, sewn);
      if (!e) break;
      sewn.add(e.id); pts.push([e.x, e.y - 14]);
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      // Pulled tight along the thread, towards the body before it.
      const tx = from === p ? -dx * 0.2 : from.x - e.x, ty = from === p ? -dy * 0.2 : from.y - e.y, l = Math.hypot(tx, ty) || 1;
      hurtEnemy(run, e, s.dmg * run.stats.damage, s.pull ? (tx / l) * s.pull : (-dx / d) * 40, s.pull ? (ty / l) * s.pull : (-dy / d) * 40, w);
      from = e; reach = s.hop * run.stats.area;
    }
    if (pts.length < 2) return false;
    run.events.push({ t: "stitch", pts });
  },
};

export function stepWeapons(run, dt) {
  const p = run.player;
  for (const w of run.weapons) {
    const s = weaponStats(w);
    if (w.id === "candles") {
      w.angle += s.spin * dt * run.stats.haste;
      const R = s.radius * run.stats.area;
      for (let i = 0; i < s.count; i++) {
        const a = w.angle + (i / s.count) * TAU;
        eachInCircle(run, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, 13, (e, dx, dy) => {
          if (e.burnT > 0) return;
          e.burnT = 0.4;
          hurtEnemy(run, e, s.dmg * run.stats.damage, dx * 4, dy * 4, w);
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
          hurtEnemy(run, e, s.dmg * run.stats.damage, c * 12, n * 12, w);
        }
      }
      continue;
    }
    if (s.aura) {
      w.auraT = (w.auraT ?? 0) - dt;
      if (w.auraT <= 0) {
        w.auraT = 0.25;
        eachInCircle(run, p.x, p.y, s.aura * run.stats.area, (e) => { e.slow = 0.4; if (e.saltT > 0) return; e.saltT = 0.24; hurtEnemy(run, e, s.dps * run.stats.damage * 0.25, 0, 0, w); });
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
  const list = run.shots;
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
        if (!b.mark && Math.hypot(dx, dy) < 20) b.life = 0;
      }
      b.vx = Math.cos(b.a) * b.speed; b.vy = Math.sin(b.a) * b.speed;
      if (b.hot && (b.trailT -= dt) <= 0) { b.trailT = 0.22; run.zones.push({ kind: "ash", x: b.x, y: b.y, r: 20 * run.stats.area, life: 1.4, max: 1.4, dps: 16 * enemyScale(run) * run.stats.damage, tick: 0, w: b.w }); }
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.life <= 0) continue;
    eachInCircle(run, b.x, b.y, b.r, (e) => {
      if (b.life <= 0 || b.hit.has(e.id)) return;
      b.hit.add(e.id);
      if (b.home > 0) b.mark = { x: e.x, y: e.y };
      if (b.burst) {
        const r = b.burst * run.stats.area;
        eachInCircle(run, b.x, b.y, r, (o, dx, dy) => hurtEnemy(run, o, b.dmg, dx * 2, dy * 2, b.w));
        run.events.push({ t: "burst", x: b.x, y: b.y, r });
        b.life = 0;
        return;
      }
      hurtEnemy(run, e, b.dmg, b.vx * 0.16, b.vy * 0.16, b.w);
      if (b.pierce-- <= 0) b.life = 0;
      // Moths may chew the same large body again.
      if (b.turn && e.boss) b.hit.delete(e.id);
    });
  }
  run.shots = list.filter((b) => b.life > 0);
}

export function stepZones(run, dt) {
  for (const z of run.zones) {
    if (z.delay > 0) {
      z.delay -= dt;
      if (z.delay <= 0) run.events.push({ t: "splash", x: z.x, y: z.y });
      continue;
    }
    z.life -= dt;
    if (z.kind === "trap") {
      if (z.arm > 0) { z.arm -= dt; continue; }
      let bit = false;
      eachInCircle(run, z.x, z.y, z.r * 0.4, (e) => { if (!e.hidden) bit = true; });
      if (!bit) continue;
      eachInCircle(run, z.x, z.y, z.r, (e, dx, dy) => { if (!e.boss) e.stun = Math.max(e.stun, z.hold); hurtEnemy(run, e, z.dmg, -dx * 2, -dy * 2, z.w); });
      run.events.push({ t: "jaws", x: z.x, y: z.y, r: z.r });
      z.arm = z.armMax = 0.8;
      if (--z.bites <= 0) z.life = 0;
      continue;
    }
    z.tick -= dt;
    if (z.tick > 0) continue;
    z.tick = 0.25;
    // Crossing two patches at once is no worse than crossing one.
    if (z.kind !== "wax") eachInCircle(run, z.x, z.y, z.r, (e) => { if (z.kind === "salt") e.slow = 0.35; if (e.saltT > 0) return; e.saltT = 0.24; hurtEnemy(run, e, z.dps * 0.25, 0, 0, z.w); });
    else if (Math.hypot(run.player.x - z.x, run.player.y - z.y) < z.r + 4) run.hurtPlayer(z.dmg, z.by);
  }
  run.zones = run.zones.filter((z) => z.life > 0);
}
