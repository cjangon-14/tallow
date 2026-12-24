/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The one thing each keeper does on purpose. Everything else they carry works by itself. */
import { heal } from "./vows.js";
import { keepers, enemies } from "./data.js";
import { turned, pathsOf } from "./craft.js";
import { eachInCircle, hurtEnemy, nearestEnemy, enemyScale } from "./combat.js";

export const FLARE = 270, WARD = 125, DASH = { t: 0.36, v: 640, r: 48 }, CALL = { r: 280, t: 6, n: 8, dmg: 22, last: 120 }, PIT = 215, SUN = 620, ACT = { r: 115, t: 2, long: 4, n: 8, most: 26, far: 440, dmg: 55 };

/** The light itself. The second time it is half of what it was. */
function flash(run, k) {
  const p = run.player;
  eachInCircle(run, p.x, p.y, FLARE, (e, dx, dy) => {
    const d = Math.hypot(dx, dy) || 1;
    if (!e.boss) e.stun = Math.max(e.stun, 1.8 * k);
    hurtEnemy(run, e, 40 * k * enemyScale(run) * run.stats.damage, (dx / d) * 90 * k, (dy / d) * 90 * k);
  });
}
/** Everything around a point, struck and thrown outwards. */
function strike(run, x, y, r, dmg, push, stun) {
  eachInCircle(run, x, y, r, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; if (!e.boss) e.stun = Math.max(e.stun, stun); hurtEnemy(run, e, dmg * enemyScale(run) * run.stats.damage, (dx / d) * push, (dy / d) * push); });
}

const use = {
  /** Every shutter on the lamp, thrown open at once. */
  flare(run) {
    const p = run.player;
    run.gutter = 0;
    flash(run, 1);
    if (turned(run, "twice")) run.relit = 2;
    if (turned(run, "linger")) run.glow = { x: p.x, y: p.y, r: 165, t: 4, max: 4, beat: 0 };
    if (turned(run, "kindle")) { heal(run, 18); run.oil = Math.min(run.stats.oilMax, run.oil + run.stats.oilMax / 3); }
  },
  /** Straight through, shoulder first. Nothing can hurt him on the way. */
  charge(run) {
    const p = run.player, l = Math.hypot(p.fx, p.fy) || 1;
    run.dash = { x: p.fx / l, y: p.fy / l, t: DASH.t, hit: new Set(), fed: 0 };
    run.pull = null; run.snag = 0;
  },
  /** A circle that none of them can hear their way into. */
  silence(run) { run.ward = { x: run.player.x, y: run.player.y, r: WARD, t: 4, max: 4 }; },
  /** She reads out the names. Whoever is nearest answers. */
  rollcall(run) {
    const p = run.player, near = [];
    eachInCircle(run, p.x, p.y, CALL.r, (e, dx, dy) => { if (!e.boss && !e.proc) near.push([dx * dx + dy * dy, e]); });
    near.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id);
    for (const [, e] of near.slice(0, turned(run, "row") ? 14 : CALL.n)) { e.called = e.calledMax = CALL.t; e.stun = 0; e.state = "walk"; e.hitT = 0.2; }
    if (turned(run, "candlelight")) run.alight = 8;
    if (turned(run, "keptin")) for (const [, e] of near) if (!(e.called > 0)) e.stun = Math.max(e.stun, 3);
  },
  /** Her own grave. There is plenty of room in it. */
  pit(run) { const t = turned(run, "hungry") ? 6.4 : 3.2; run.pit = { x: run.player.x, y: run.player.y, r: PIT, t, max: t, beat: 0, fed: 0 }; },
  /** One more day, a very short one. */
  daybreak(run) { const t = turned(run, "noon") ? 7 : 4; run.sun = { t, max: t, beat: 0 }; run.gutter = 0; },
  /** He has never been able to let anything hit the floor. */
  catch(run) { const t = turned(run, "encore") ? ACT.long : ACT.t; run.juggle = { t, max: t, n: ACT.n }; run.pull = null; run.snag = 0; },
};

/** One of the dead that has answered to its name. It goes for its own, and lies down when the time is up. */
export function stepCalled(run, e, dt) {
  const p = run.player, foe = nearestEnemy(run, e.x, e.y, 420), to = foe ?? p, hard = (turned(run, "row") ? 2 : 1) * enemyScale(run) * run.stats.damage;
  const dx = to.x - e.x, dy = to.y - e.y, d = Math.hypot(dx, dy) || 1, gap = foe ? e.r + foe.r : 70;
  if (d > gap) { const v = Math.min(d - gap, Math.max(130, e.speed * 1.6) * dt); e.x += (dx / d) * v; e.y += (dy / d) * v; }
  if (Math.abs(dx) > 3) e.face = dx > 0 ? 1 : -1;
  if (foe && (e.hitT -= dt) <= 0 && d < gap + 10) {
    e.hitT = 0.5;
    if (!foe.boss) foe.stun = Math.max(foe.stun, 0.35);
    hurtEnemy(run, foe, CALL.dmg * hard * (foe.boss ? 0.5 : 1), (dx / d) * 60, (dy / d) * 60);
  }
  if ((e.called -= dt) > 0 && Math.hypot(p.x - e.x, p.y - e.y) < 760) return;
  e.called = 0; e.cd = 1;
  hurtEnemy(run, e, CALL.last * enemyScale(run) * run.stats.damage);
}

export const skillOf = (run) => keepers[run.keeper].skill;

export function useSkill(run) {
  if (run.status !== "play" || run.skillT > 0) return false;
  const s = skillOf(run);
  const rest = s.cd * Math.max(0.4, 1 - run.stats.quick);
  // A second charge has to be taken soon, or it is lost and the rest begins.
  if (turned(run, "again") && !run.second) { run.second = 4; run.skillT = 0.45; run.skillMax = rest; }
  else { run.second = 0; run.skillT = run.skillMax = rest; }
  use[s.id](run);
  run.events.push({ t: "skill", id: s.id, x: run.player.x, y: run.player.y });
  return true;
}

/** Nothing outside a silence can reach whoever is in it, unless it is one of the great ones. */
export const sheltered = (run, by) => !!run.ward && !!enemies[by] && !enemies[by].boss && Math.hypot(run.player.x - run.ward.x, run.player.y - run.ward.y) < run.ward.r;

/** Moves whoever is charging. Returns true while the charge has the body. */
export function stepDash(run, dt) {
  const q = run.dash, p = run.player;
  if (!q) return false;
  p.x += q.x * DASH.v * dt; p.y += q.y * DASH.v * dt;
  p.hurtT = Math.max(p.hurtT, 0.25);
  eachInCircle(run, p.x, p.y, DASH.r, (e, dx, dy) => {
    if (q.hit.has(e.id)) return;
    q.hit.add(e.id);
    // Aside, not ahead, or he would only be pushing them along.
    const side = Math.sign(q.x * dy - q.y * dx) || 1;
    if (!e.boss) e.stun = Math.max(e.stun, 0.7);
    if (turned(run, "gather") && q.fed < 20) { q.fed += 2; heal(run, 2); }
    hurtEnemy(run, e, 75 * enemyScale(run) * run.stats.damage, (-q.y * side + q.x * 0.4) * 420, (q.x * side + q.y * 0.4) * 420);
  });
  if ((q.t -= dt) <= 0) {
    run.dash = null;
    if (turned(run, "slam")) { run.events.push({ t: "burst", x: p.x, y: p.y, r: 170 }); strike(run, p.x, p.y, 170, 85, 240, 1.2); }
  }
  return true;
}

export function stepWard(run, dt) {
  const w = run.ward;
  if (!w) return;
  if (turned(run, "follow")) { w.x = run.player.x; w.y = run.player.y; }
  if (turned(run, "lull") && Math.hypot(run.player.x - w.x, run.player.y - w.y) < w.r) heal(run, 5 * dt);
  if ((w.t -= dt) <= 0) {
    run.ward = null;
    if (!turned(run, "toll")) return;
    run.events.push({ t: "toll", x: w.x, y: w.y, r: 250, big: true });
    eachInCircle(run, w.x, w.y, 250, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; if (!e.boss) e.stun = Math.max(e.stun, 1.5); hurtEnemy(run, e, 55 * enemyScale(run) * run.stats.damage, (dx / d) * 160, (dy / d) * 160); });
    return;
  }
  for (const e of run.enemies) {
    if (e.boss || e.dead) continue;
    const dx = e.x - w.x, dy = e.y - w.y, d = Math.hypot(dx, dy) || 1, in_ = w.r + e.r - d;
    if (in_ > 0) { const v = Math.min(in_, 420 * dt); e.x += (dx / d) * v; e.y += (dy / d) * v; }
  }
  for (const b of run.hostile) if (sheltered(run, b.by) && Math.hypot(b.x - w.x, b.y - w.y) < w.r) b.life = 0;
}

/** Light left behind, and a second charge nobody took. */
export function stepPaths(run, dt) {
  if (run.alight > 0) run.alight -= dt;
  const p = run.player, hard = enemyScale(run) * run.stats.damage;
  if (run.stats.smoulder && (run.smoulderT -= dt) <= 0) { run.smoulderT = 0.4; eachInCircle(run, p.x, p.y, run.light * 0.95, (e) => hurtEnemy(run, e, 4 * run.stats.smoulder * hard, 0, 0, null, true)); }
  if (run.relit > 0 && (run.relit -= dt) <= 0) { flash(run, 0.5); run.events.push({ t: "skill", id: "flare", x: p.x, y: p.y }); }
  if (run.sun) {
    if ((run.sun.beat -= dt) <= 0) { run.sun.beat = 0.5; eachInCircle(run, p.x, p.y, SUN, (e) => { e.slow = Math.max(e.slow, 0.8); hurtEnemy(run, e, 15 * hard, 0, 0, null, true); }); }
    if ((run.sun.t -= dt) <= 0) {
      run.sun = null;
      if (turned(run, "dusk")) { run.events.push({ t: "toll", x: p.x, y: p.y, r: 420, big: true }); eachInCircle(run, p.x, p.y, SUN, (e) => { if (!e.boss) e.stun = Math.max(e.stun, 2.5); }); }
    }
  }
  if (run.pit) stepPit(run, run.pit, dt, hard);
  if (run.juggle) stepJuggle(run, run.juggle, dt, hard);
  if (run.second > 0 && (run.second -= dt) <= 0) { run.second = 0; run.skillT = run.skillMax; }
  const g = run.glow;
  if (!g) return;
  if ((g.beat -= dt) <= 0) { g.beat = 0.4; eachInCircle(run, g.x, g.y, g.r, (e) => { e.slow = Math.max(e.slow, 0.45); hurtEnemy(run, e, 9 * enemyScale(run) * run.stats.damage); }); }
  if ((g.t -= dt) <= 0) run.glow = null;
}

function stepJuggle(run, j, dt, hard) {
  const p = run.player;
  for (const b of run.hostile) if (b.life > 0 && Math.hypot(b.x - p.x, b.y - p.y) < ACT.r) { b.life = 0; j.n++; if (turned(run, "quickhands") && (j.saved = (j.saved ?? 0) + 0.5) <= 10) run.skillT = Math.max(0, run.skillT - 0.5); run.events.push({ t: "catch", x: b.x, y: b.y, n: j.n }); }
  if ((j.t -= dt) > 0) return;
  run.juggle = null;
  const near = run.enemies.filter((e) => !e.dead && !e.hidden && !(e.called > 0) && Math.hypot(e.x - p.x, e.y - p.y) < ACT.far + (e.boss ? e.r : 0)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y) || a.id - b.id);
  const list = [];
  for (let i = 0, k = 0; i < Math.min(ACT.most, j.n) && near.some((e) => !e.dead); i++) {
    while (near[k % near.length].dead) k++;
    const e = near[k++ % near.length], d = Math.hypot(e.x - p.x, e.y - p.y) || 1; list.push([e.x, e.y]);
    hurtEnemy(run, e, ACT.dmg * hard, ((e.x - p.x) / d) * 150, ((e.y - p.y) / d) * 150);
    if (!turned(run, "torches")) continue;
    if (i < 10) run.events.push({ t: "burst", x: e.x, y: e.y, r: 62 });
    eachInCircle(run, e.x, e.y, 62, (o) => { if (o !== e) hurtEnemy(run, o, ACT.dmg * 0.4 * hard, 0, 0, null, true); });
  }
  run.events.push({ t: "thrown", x: p.x, y: p.y, list, lit: turned(run, "torches") });
}

function stepPit(run, h, dt, hard) {
  const p = run.player, bite = (h.beat -= dt) <= 0;
  if (bite) h.beat = 0.25;
  const feed = () => { if (turned(run, "feeds") && h.fed < 40) { h.fed += 2; heal(run, 2); } };
  for (const e of [...run.enemies]) {
    if (e.dead || e.hidden || e.called > 0) continue;
    const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (d > h.r + e.r) continue;
    if (bite) hurtEnemy(run, e, (e.boss ? 24 : 12) * hard, 0, 0, null, true);
    if (e.dead) feed();
    if (e.boss || e.dead) continue;
    const v = Math.min(d, (e.elite ? 90 : 210) * dt); e.x += (dx / d) * v; e.y += (dy / d) * v;
    if (d > 26) continue;
    hurtEnemy(run, e, 260 * hard, 0, 0, null, true);
    if (e.dead) feed();
  }
  if ((h.t -= dt) > 0) return;
  run.pit = null;
  if (turned(run, "lid")) { run.events.push({ t: "burst", x: h.x, y: h.y, r: 230 }); strike(run, h.x, h.y, 230, 110, 260, 0.8); }
}

export function choosePath(run, i) {
  const path = pathsOf(run)[i];
  if (run.status !== "path" || !path) return false;
  run[run.path ? "also" : "path"] = path.id; run.status = "play"; run.skillT = 0;
  run.events.push({ t: "path", id: path.id });
  return true;
}
