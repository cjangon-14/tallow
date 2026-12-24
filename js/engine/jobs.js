/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * One thing to be done in each place, for anybody who wants to. It is marked on the map, it starts when you get
 * there, and it pays a relic. Leaving it alone costs nothing.
 */
import { spawnEnemy, eachInCircle } from "./combat.js";
import { rollRelic } from "./relics.js";
import { applyUpgrade } from "./upgrades.js";
import { heal } from "./vows.js";

const TAU = Math.PI * 2;
export const NEAR = 130, FILL = 46, VALVE = 58, WITH = 150, CATCH = 36;
export const jobs = {
  yard: { name: "Put Them Back", text: "Four graves have been left open. Stand beside each one to fill it.", lasts: 60, kind: "open" },
  fen: { name: "The White Posts", text: "Somebody has been moving them. Walk to each one in turn, and be quick.", lasts: 32, kind: "post" },
  works: { name: "Shut the Valve", text: "Stand on the valve until it closes. They will try to stop you.", lasts: 60, kind: "valve" },
  school: { name: "The Long Way Home", text: "A child has been left behind. Stay close, all the way to the school door.", lasts: 75, kind: "small" },
  fair: { name: "Loose Horses", text: "Four of the wooden horses have got away. Walk into each one to catch it.", lasts: 60, kind: "horse" },
};
const POSTS = 8, STEP = 250, WALK = 64, SHUT = 13;

/** Somewhere out of the light, and not on top of anything else worth finding. */
function somewhere(run, near = 430, far = 720) {
  const p = run.player; let x, y;
  for (let tries = 0; tries < 14; tries++) {
    const a = run.rng.next() * TAU, r = run.rng.range(near, far);
    x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r;
    if ([...run.sites, ...run.stalls].every((o) => Math.hypot(o.x - x, o.y - y) > 260)) break;
  }
  return { x, y };
}

const lay = {
  yard: (run, { x, y }) => { const a = run.rng.next() * TAU; return { spots: [0, 1, 2, 3].map((i) => ({ x: x + Math.cos(a + i * 1.57) * 120, y: y + Math.sin(a + i * 1.57) * 105, k: 0, done: false })), beat: 5 }; },
  fen(run, at) {
    const spots = [{ ...at, k: 0, done: false }]; let a = run.rng.next() * TAU;
    while (spots.length < POSTS) { const q = spots.at(-1); a += run.rng.range(-0.95, 0.95); spots.push({ x: q.x + Math.cos(a) * STEP, y: q.y + Math.sin(a) * STEP, k: 0, done: false }); }
    return { spots };
  },
  works: (run, at) => ({ spots: [{ ...at, k: 0, done: false }], beat: 2 }),
  school(run, { x, y }) { const a = run.rng.next() * TAU; return { spots: [{ x: x + Math.cos(a) * 1050, y: y + Math.sin(a) * 1050, k: 0, done: false }], child: { x, y, px: x, py: y, face: 1, moving: false, cry: 0 } }; },
  fair: (run, { x, y }) => ({ spots: [0, 1, 2, 3].map((i) => ({ x, y, px: x, py: y, hx: x + Math.cos(i * 1.57) * 150, hy: y + Math.sin(i * 1.57) * 130, a: run.rng.next() * TAU, way: i % 2 ? 1 : -1, face: 1, k: 0, done: false })) }),
};

const did = (run, j, s) => { s.done = true; run.events.push({ t: "jobstep", id: j.id, x: s.x, y: s.y, n: j.spots.filter((o) => o.done).length, of: j.spots.length }); };
const work = {
  yard(run, j, dt) {
    const p = run.player;
    for (const s of j.spots) {
      if (s.done || Math.hypot(p.x - s.x, p.y - s.y) > FILL) continue;
      if ((s.k += dt / 1.7) >= 1) did(run, j, s); else if (Math.floor(s.k * 4) !== Math.floor((s.k - dt / 1.7) * 4)) run.events.push({ t: "work", kind: "grave", x: s.x, y: s.y });
    }
    // Until they are filled, somebody will keep getting out of them.
    if ((j.beat -= dt) > 0) return;
    j.beat = 4; const open = j.spots.filter((s) => !s.done); if (!open.length) return;
    const s = run.rng.pick(open); if (spawnEnemy(run, "kneeler", s.x, s.y)) run.events.push({ t: "raise", x: s.x, y: s.y });
  },
  fen(run, j) { const p = run.player, s = j.spots.find((o) => !o.done); if (s && Math.hypot(p.x - s.x, p.y - s.y) < 42) did(run, j, s); },
  works(run, j, dt) {
    const p = run.player, s = j.spots[0], on = Math.hypot(p.x - s.x, p.y - s.y) < VALVE;
    s.k = on ? s.k + dt / SHUT : Math.max(0, s.k - dt / 40);
    if (s.k >= 1) return did(run, j, s);
    if ((j.beat -= dt) > 0) return;
    j.beat = 2.6; if (on) run.events.push({ t: "work", kind: "valve", x: s.x, y: s.y });
    const a = run.rng.next() * TAU;
    for (let i = 0; i < 4; i++) spawnEnemy(run, i ? "kneeler" : "chorister", s.x + Math.cos(a + i * 0.25) * (run.light + 70), s.y + Math.sin(a + i * 0.25) * (run.light + 70), { rush: true });
  },
  school(run, j, dt) {
    const p = run.player, c = j.child, s = j.spots[0]; c.px = c.x; c.py = c.y; c.moving = false;
    if (c.cry > 0) { c.cry -= dt; return; }
    // Knocked down, not hurt. Whoever did it is a little ashamed.
    let by = null; eachInCircle(run, c.x, c.y, 8, (e) => { if (!e.hidden && e.stun <= 0 && !e.boss) by = e; });
    if (by) { by.stun = 1.2; c.cry = 1; run.events.push({ t: "cry", x: c.x, y: c.y }); return; }
    if (Math.hypot(p.x - c.x, p.y - c.y) > WITH) return;
    const dx = s.x - c.x, dy = s.y - c.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, WALK * dt);
    c.x += (dx / d) * v; c.y += (dy / d) * v; c.moving = true; if (Math.abs(dx) > 4) c.face = dx > 0 ? 1 : -1;
    s.k = 1 - Math.min(1, d / 1050);
    if (d < 26) did(run, j, s);
  },
  fair(run, j, dt) {
    const p = run.player;
    for (const s of j.spots) {
      if (s.done) continue;
      s.px = s.x; s.py = s.y; s.a += s.way * dt * 1.25;
      s.x = s.hx + Math.cos(s.a) * 135; s.y = s.hy + Math.sin(s.a * 2) * 62;
      if (Math.abs(s.x - s.px) > 0.05) s.face = s.x > s.px ? 1 : -1;
      if (Math.hypot(p.x - s.x, p.y - s.y) < CATCH) did(run, j, s);
    }
  },
};

/** Where there is something to go to, for the map, the arrows and the light. */
export function jobSpots(run) {
  const j = run.job; if (!j) return [];
  const kind = jobs[j.id].kind;
  if (j.id === "school") return j.state === "on" && Math.hypot(run.player.x - j.child.x, run.player.y - j.child.y) < WITH ? [{ x: j.spots[0].x, y: j.spots[0].y, kind: "door" }] : [{ x: j.child.x, y: j.child.y, kind }];
  if (j.id === "fen") { const s = j.spots.find((o) => !o.done); return s ? [{ x: s.x, y: s.y, kind }] : []; }
  return j.spots.filter((s) => !s.done).map((s) => ({ x: s.x, y: s.y, kind }));
}

const start = (run, id) => ({ id, state: "wait", left: jobs[id].lasts, seen: false, ...lay[id](run, somewhere(run)) });

/** What somebody gives you for your trouble. The chest screen shows it. */
export function pay(run, opened, source = "crowned") {
  const found = rollRelic(run, source);
  applyUpgrade(run, found);
  run.reward = [found]; run.opened = opened; run.great = source === "boss"; run.status = "reliquary";
  run.events.push({ t: "reliquary" });
}

export function stepJob(run, dt) {
  if (run.climb || run.rush || run.tame || run.rest || run.last) return;
  const j = run.job, p = run.player;
  if (!j) {
    if (run.t < run.jobAt || run.bosses.length || !jobs[run.place]) return;
    run.jobAt = 1e9; run.job = start(run, run.place); run.events.push({ t: "jobseen", id: run.place });
    return;
  }
  const at = j.child ?? j.spots[0], d = Math.hypot(p.x - at.x, p.y - at.y);
  if (j.state === "wait") {
    if (d > 1700) run.job = start(run, j.id);
    else if (d < NEAR || j.spots.some((s) => !j.child && j.id !== "fen" && Math.hypot(p.x - s.x, p.y - s.y) < NEAR)) { j.state = "on"; run.events.push({ t: "job", id: j.id }); }
    return;
  }
  work[j.id](run, j, dt);
  if (j.spots.every((s) => s.done)) {
    run.job = null; run.deeds.jobs++; heal(run, 20); run.oil = Math.min(run.stats.oilMax, run.oil + run.stats.oilMax / 2);
    run.events.push({ t: "jobdone", id: j.id, x: p.x, y: p.y });
    return pay(run, "job");
  }
  if ((j.left -= dt) <= 0) { run.job = null; run.events.push({ t: "joblost", id: j.id }); }
}
