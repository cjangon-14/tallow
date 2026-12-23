/** The one thing each keeper does on purpose. Everything else they carry works by itself. */
import { keepers, enemies } from "./data.js";
import { eachInCircle, hurtEnemy, enemyScale } from "./combat.js";

export const FLARE = 270, WARD = 125, DASH = { t: 0.36, v: 640, r: 48 };

const use = {
  /** Every shutter on the lamp, thrown open at once. */
  flare(run) {
    const p = run.player;
    run.gutter = 0;
    eachInCircle(run, p.x, p.y, FLARE, (e, dx, dy) => {
      const d = Math.hypot(dx, dy) || 1;
      if (!e.boss) e.stun = Math.max(e.stun, 1.8);
      hurtEnemy(run, e, 40 * enemyScale(run) * run.stats.damage, (dx / d) * 90, (dy / d) * 90);
    });
  },
  /** Straight through, shoulder first. Nothing can hurt him on the way. */
  charge(run) {
    const p = run.player, l = Math.hypot(p.fx, p.fy) || 1;
    run.dash = { x: p.fx / l, y: p.fy / l, t: DASH.t, hit: new Set() };
    run.pull = null; run.snag = 0;
  },
  /** A circle that none of them can hear their way into. */
  silence(run) { run.ward = { x: run.player.x, y: run.player.y, r: WARD, t: 4, max: 4 }; },
};

export const skillOf = (run) => keepers[run.keeper].skill;

export function useSkill(run) {
  if (run.status !== "play" || run.skillT > 0) return false;
  const s = skillOf(run);
  run.skillT = run.skillMax = s.cd * Math.max(0.4, 1 - run.stats.quick);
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
    hurtEnemy(run, e, 75 * enemyScale(run) * run.stats.damage, (-q.y * side + q.x * 0.4) * 420, (q.x * side + q.y * 0.4) * 420);
  });
  if ((q.t -= dt) <= 0) run.dash = null;
  return true;
}

export function stepWard(run, dt) {
  const w = run.ward;
  if (!w) return;
  if ((w.t -= dt) <= 0) { run.ward = null; return; }
  for (const e of run.enemies) {
    if (e.boss || e.dead) continue;
    const dx = e.x - w.x, dy = e.y - w.y, d = Math.hypot(dx, dy) || 1, in_ = w.r + e.r - d;
    if (in_ > 0) { const v = Math.min(in_, 420 * dt); e.x += (dx / d) * v; e.y += (dy / d) * v; }
  }
  for (const b of run.hostile) if (sheltered(run, b.by) && Math.hypot(b.x - w.x, b.y - w.y) < w.r) b.life = 0;
}
