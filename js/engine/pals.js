/**
 * Somebody to go with you. They follow, they help, and they can be lost: put down, they wait where they
 * fell for a little while, and only you can pick them up again. Never on a daily night or in anything scored.
 */
import { eachInCircle, hurtEnemy, enemyScale, nearestEnemy, drop, dropTallow } from "./combat.js";
import { boonsFor } from "./boons.js";

export const pals = {
  dog: { name: "Button", role: "The school dog", text: "Digs things up for you, and bites what comes close", how: "See the dawn once, anywhere", hp: 70, speed: 210, has: (s) => s.wins > 0 },
  child: { name: "Wren", role: "The twelfth child", text: "Carries a second lantern. Whatever stands in its light is slowed and burned, and your oil lasts longer", how: "See the dawn in the Board School", hp: 60, speed: 165, has: (s) => s.dawns.includes("school") },
};
export const palIds = Object.keys(pals);
export const LANTERN = 112, WAITS = 16;
export const freshPal = (id) => ({ id, x: -30, y: 14, px: -30, py: 14, hp: pals[id].hp, maxHp: pals[id].hp, state: "with", face: 1, moving: false, hurtT: 0, safeT: 0, biteT: 0, digT: 18, st: 0, n: 0, up: 0 });

function go(q, x, y, v, dt) {
  const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy);
  q.moving = d > 3;
  if (q.moving) { const m = Math.min(d, v * dt); q.x += (dx / d) * m; q.y += (dy / d) * m; if (Math.abs(dx) > 2) q.face = dx > 0 ? 1 : -1; }
  return d;
}
/** What the dog has found. Every fifth time it is a chest. */
function digUp(run, q) {
  q.n++;
  if (q.n % 5 === 0) run.drops.push(drop("poorbox", q.x + 12, q.y));
  else if (q.n % 5 === 2) run.drops.push(drop(run.rng.pick(boonsFor(run)), q.x + 12, q.y));
  else if (q.n % 5 === 4 || run.oil < 40) run.drops.push(drop("oil", q.x + 12, q.y));
  else for (let i = 0; i < 4; i++) dropTallow(run, q.x + run.rng.range(-16, 16), q.y + run.rng.range(-10, 10), Math.max(1, Math.round(run.need * 0.07)));
  run.events.push({ t: "dug", x: q.x, y: q.y });
}

export function stepPal(run, dt) {
  const q = run.pal, p = run.player;
  if (!q || q.state === "lost") return;
  const def = pals[q.id];
  q.px = q.x; q.py = q.y; q.moving = false;
  if (q.hurtT > 0) q.hurtT -= dt;
  const d = Math.hypot(p.x - q.x, p.y - q.y);
  if (q.state === "down") {
    // Stand beside them. Nothing touches them while they are down.
    q.up = d < 40 ? q.up + dt : Math.max(0, q.up - dt);
    if (q.up >= 1.2) { q.state = "with"; q.hp = q.maxHp * 0.6; q.hurtT = 2.5; q.up = 0; run.events.push({ t: "palup", id: q.id, x: q.x, y: q.y }); }
    else if ((q.st -= dt) <= 0) { q.state = "lost"; run.events.push({ t: "pallost", id: q.id }); }
    return;
  }
  if (d > 900) { q.x = q.px = p.x - p.fx * 40; q.y = q.py = p.y - p.fy * 40; q.state = "with"; }
  if ((q.safeT += dt) > 5) q.hp = Math.min(q.maxHp, q.hp + q.maxHp * 0.04 * dt);

  if (q.id === "dog") {
    if (q.state === "with" && (q.digT -= dt) <= 0 && !run.bosses.length) { const a = run.rng.next() * Math.PI * 2, r = run.rng.range(90, 170); q.state = "off"; q.tx = p.x + Math.cos(a) * r; q.ty = p.y + Math.sin(a) * r; q.st = 4; run.events.push({ t: "sniff", x: q.x, y: q.y }); }
    if (q.state === "off") { q.st -= dt; if (go(q, q.tx, q.ty, def.speed, dt) < 6 || q.st <= 0) { q.state = "dig"; q.st = 1.3; } }
    else if (q.state === "dig") { if ((q.st -= dt) <= 0) { digUp(run, q); q.state = "with"; q.digT = run.rng.range(21, 27); } }
    else {
      const e = nearestEnemy(run, q.x, q.y, 74);
      if (e && d < 170) { go(q, e.x, e.y, def.speed, dt); if ((q.biteT -= dt) <= 0 && Math.hypot(e.x - q.x, e.y - q.y) < e.r + 16) { q.biteT = 0.6; if (!e.boss) e.stun = Math.max(e.stun, 0.35); hurtEnemy(run, e, 17 * enemyScale(run) * run.stats.damage, 0, 0); run.events.push({ t: "bite", x: e.x, y: e.y }); } }
      else if (d > 44) go(q, p.x - p.fx * 34, p.y - p.fy * 26 + 6, d > 130 ? def.speed * 1.3 : def.speed, dt);
    }
  } else {
    if (d > 46) go(q, p.x - p.fx * 38, p.y - p.fy * 30 + 8, d > 150 ? def.speed * 1.5 : def.speed, dt);
    if ((q.biteT -= dt) <= 0) { q.biteT = 0.25; eachInCircle(run, q.x, q.y, LANTERN, (e) => { e.slow = Math.max(e.slow, 0.4); hurtEnemy(run, e, 1.5 * enemyScale(run) * run.stats.damage, 0, 0, null, true); }); }
  }
  if (q.hurtT > 0) return;
  let by = null;
  eachInCircle(run, q.x, q.y, 9, (e) => { if (!e.hidden && e.stun <= 0) by = e; });
  if (!by) return;
  q.hurtT = 1; q.safeT = 0; q.hp -= Math.min(16, by.dmg * 0.55);
  run.events.push({ t: "palhurt", id: q.id, x: q.x, y: q.y });
  if (q.hp <= 0) { q.state = "down"; q.st = WAITS; q.up = 0; run.events.push({ t: "paldown", id: q.id, x: q.x, y: q.y }); }
}
