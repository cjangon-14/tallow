/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** How each thing moves. Everything reads run.light, so the lamp is always part of the fight. */
import { stepCalled } from "./skills.js";
import { soon, later } from "./later.js";
import { now } from "./happenings.js";
import { spawnEnemy, dropTallow, hurtEnemy, spillWax, eachInCircle, enemyScale } from "./combat.js";
import { WADE, places } from "./places.js";
import { bent } from "./data.js";
import { lantern } from "./pals.js";
import { HALF, THICK, wallAt } from "./climb.js";

const TAU = Math.PI * 2;
const walk = (e, ux, uy, v, dt) => { e.x += ux * v * dt; e.y += uy * v * dt; };

/**
 * Every attack is the same three beats: wind up (you can see it), hit, then rest.
 * Killing or stunning the thing while it winds up calls the blow off.
 */
export const blows = {
  kneeler: { near: 66, wind: 0.65, hit: 0.35, rest: [3, 4.8] },     // coughs up its flame
  chorister: { near: 92, wind: 0.4, hit: 0.3, rest: [2.4, 3.8] },     // drops, then hops with its mouth open
  snuffer: { near: 92, wind: 0.6, hit: 0.4, rest: [2.4, 3.6] },     // rears up and puts the bell over you
  handmaid: { near: 160, wind: 0.68, hit: 0.42, rest: [1.6, 2.6], free: true },
  weeper: { near: 300, wind: 0.7, hit: 0.35, rest: [3, 4.2], free: true },
  tub: { near: 112, wind: 0.95, hit: 0.5, rest: [2.2, 3.4], free: true }, // both fists, all round it
  bearer: { near: 230, wind: 0.85, hit: 0.7, rest: [2.8, 4.2], free: true },  // lowers the coffin and runs
  wife: { near: 330, wind: 1.3, hit: 0.5, rest: [5.5, 7.5], free: true },     // calls three more up out of the ground
  blister: { near: 52, wind: 0.8, hit: 0.2, rest: [1, 1], free: true },       // swells, then does not stop
  saint: { near: 290, wind: 1.05, hit: 0.5, rest: [3.4, 4.8], free: true },   // three stones, on and around you
  drowned: { near: 122, wind: 0.62, hit: 0.35, rest: [2.6, 3.8] },            // takes hold, and you slow
  stilt: { near: 205, wind: 0.75, hit: 0.3, rest: [2.4, 3.6], free: true },   // one long stab
  stoker: { near: 130, wind: 0.8, hit: 0.4, rest: [3, 4.4], free: true },     // a shovel of coals, in a fan
  melted: { near: 78, wind: 0.6, hit: 0.35, rest: [2.6, 3.8] },               // slaps down, and leaves some behind
  sweep: { near: 270, wind: 0.5, hit: 1, rest: [3.2, 5], free: true },        // up out of sight, and down on top of you
  taper: { near: 132, wind: 0.6, hit: 0.35, rest: [2.4, 3.6] },                // lays its whole head down in a line
  dipped: { near: 84, wind: 0.75, hit: 0.35, rest: [2.6, 3.8] },              // falls on you
  usher: { near: 142, wind: 0.68, hit: 0.35, rest: [2.4, 3.6] },               // two strokes of the cane, crossed
  barker: { near: 205, wind: 0.8, hit: 0.45, rest: [3.6, 5], free: true },    // shouts in a line, and everybody near him hurries
  juggler: { near: 270, wind: 0.75, hit: 1, rest: [2.8, 4.2], free: true },   // four clubs, landing one after another
  dunce: { near: 230, wind: 0.95, hit: 0.72, rest: [2.6, 4], free: true },     // turns round, and runs
  cloak: { near: 64, wind: 0.55, hit: 0.35, rest: [2.6, 4] },                  // drops over your head
  verger: { near: 128, wind: 1, hit: 0.4, rest: [1.7, 2.6], free: true },     // brings the staff down in front of it
  digger: { near: 560, wind: 0.7, hit: 0.35, rest: [2.1, 3.1], free: true },  // earth from a long way off, and a hole for anybody who waits
  mute: { near: 74, wind: 0.7, hit: 0.35, rest: [3, 4.4] },                    // lays the wand on your shoulder
};
const CROWD = 4; // how many of the small ones may wind up at once

/** Seconds between one of a juggler's clubs landing and the next. */
const CLUB = 0.26;
const strike = (run, e, o) => run.strikes.push({ src: e, ox: 0, oy: 0, x: e.x, y: e.y, t: e.st, max: e.st, by: e.type, ...o });

/** Seconds in one spot before a Gravedigger starts on the hole. */
export const LINGER = 2.2;
/** How far a Mute's silence reaches. */
export const HUSHED = 120;

const windUp = {
  verger(run, e) { const k = 62; strike(run, e, { ox: e.ax * k, oy: e.ay * k, r: 62 * (e.elite ? 1.2 : 1), dmg: e.dmg, ev: "slam" }); run.events.push({ t: "hoist", x: e.x, y: e.y }); },
  digger(run, e) {
    const p = run.player;
    run.events.push({ t: "spade", x: e.x, y: e.y });
    // Once he has begun it is dug, whatever becomes of him.
    // Two spadefuls where you are and where you are going. If you have not moved for a while, he has had time to measure you.
    const at = (x, y, r, t, ev, k = 1) => run.strikes.push({ x, y, r, t, max: t, dmg: e.dmg * k, by: "digger", ev });
    if (run.stood > LINGER) { at(p.x, p.y, 58, 1.5, "erupt", 1.35); run.events.push({ t: "digs", x: p.x, y: p.y }); }
    else { at(p.x + p.mx * 60, p.y + p.my * 60, 34, 1.4, "erupt"); const q = run.rng.next() * TAU; at(p.x + Math.cos(q) * 80, p.y + Math.sin(q) * 80, 34, 1.65, "erupt"); }
  },
  mute(run, e) { strike(run, e, { a: Math.atan2(e.ay, e.ax), len: 92, w: 11, dmg: e.dmg, ev: "stab" }); },
  kneeler(run, e) { strike(run, e, { a: Math.atan2(e.ay, e.ax), len: 78, w: 13, dmg: e.dmg, ev: "breath" }); },
  chorister() {},
  snuffer(run, e, d) { const k = Math.min(d, 62); strike(run, e, { ox: e.ax * k, oy: e.ay * k, r: 30, dmg: e.dmg, ev: "clamp" }); },
  handmaid(run, e) { run.events.push({ t: "crouch", x: e.x, y: e.y }); },
  weeper(run, e) { run.events.push({ t: "weep", x: e.x, y: e.y }); },
  tub(run, e) { strike(run, e, { r: 80 * (e.elite ? 1.25 : 1), dmg: e.dmg * 0.85, ev: "slam" }); run.events.push({ t: "heave", x: e.x, y: e.y }); },
  bearer(run, e) { strike(run, e, { a: Math.atan2(e.ay, e.ax), len: 285, w: 20, dmg: 0 }); run.events.push({ t: "heave", x: e.x, y: e.y }); },
  wife(run, e) { run.events.push({ t: "beckon", x: e.x, y: e.y }); },
  blister(run, e) { strike(run, e, { r: 66, dmg: e.dmg, ev: "pop" }); run.events.push({ t: "swell", x: e.x, y: e.y }); },
  saint(run, e, d) {
    const q = run.rng.next() * TAU;
    for (const [o, k] of [[0, 0], [q, 74], [q + 2.6, 82]]) strike(run, e, { ox: e.ax * d + Math.cos(o) * k, oy: e.ay * d + Math.sin(o) * k, r: 38, dmg: e.dmg, ev: "slam" });
    run.events.push({ t: "grind", x: e.x, y: e.y });
  },
  drowned(run, e) { strike(run, e, { a: Math.atan2(e.ay, e.ax), len: 136, w: 13, dmg: e.dmg, ev: "grab" }); },
  stilt(run, e) { strike(run, e, { a: Math.atan2(e.ay, e.ax), len: 222, w: 9, dmg: e.dmg, ev: "stab" }); run.events.push({ t: "crouch", x: e.x, y: e.y }); },
  stoker(run, e) { for (const o of [-0.45, 0, 0.45]) strike(run, e, { a: Math.atan2(e.ay, e.ax) + o, len: 142, w: 11, dmg: e.dmg, ev: "breath" }); },
  melted(run, e) { strike(run, e, { ox: e.ax * 44, oy: e.ay * 44, r: 34, dmg: e.dmg, ev: "splat" }); },
  sweep(run, e) { run.events.push({ t: "crouch", x: e.x, y: e.y }); },
  taper(run, e) { strike(run, e, { a: Math.atan2(e.ay, e.ax), len: 142, w: 14, dmg: e.dmg, ev: "breath" }); },
  dipped(run, e) { strike(run, e, { ox: e.ax * 46, oy: e.ay * 46, r: 38, dmg: e.dmg, ev: "slam" }); },
  usher(run, e) { for (const o of [-0.3, 0.3]) strike(run, e, { a: Math.atan2(e.ay, e.ax) + o, len: 156, w: 10, dmg: e.dmg, ev: "stab" }); },
  dunce(run, e) { strike(run, e, { a: Math.atan2(e.ay, e.ax), len: 285, w: 17, dmg: 0 }); run.events.push({ t: "crouch", x: e.x, y: e.y }); },
  barker(run, e) { for (const o of [-0.16, 0.16]) strike(run, e, { a: Math.atan2(e.ay, e.ax) + o, len: 178, w: 13, dmg: e.dmg, ev: "breath" }); run.events.push({ t: "hail", x: e.x, y: e.y }); },
  // Out along a line that goes through you and a little past.
  juggler(run, e, d) { for (let i = 0; i < 4; i++) { const k = d * (0.5 + i * 0.22), t = e.st + i * CLUB, o = (i % 2 ? 1 : -1) * 14; strike(run, e, { ox: e.ax * k - e.ay * o, oy: e.ay * k + e.ax * o, r: 31, dmg: e.dmg, ev: "slam", t, max: t }); } },
  cloak(run, e) { strike(run, e, { ox: e.ax * 34, oy: e.ay * 34, r: 32, dmg: e.dmg, ev: "clamp" }); },
};
const letGo = {
  // It is over you now, wherever you were going.
  sweep(run, e) {
    const p = run.player;
    e.x = e.px = p.x + p.mx * 46; e.y = e.py = p.y + p.my * 46; e.kx = e.ky = 0; e.hidden = true;
    strike(run, e, { r: 40 * (e.elite ? 1.3 : 1), dmg: e.dmg, ev: "slam" });
  },
  melted(run, e) { spillWax(run, e, e.x + e.ax * 44, e.y + e.ay * 44, 26, 2.6); },
  weeper(run, e) {
    e.n = (e.n ?? 0) + 1;
    // Every third time, a spread of three.
    for (const o of e.n % 3 && !e.elite ? [0] : [-0.3, 0, 0.3]) {
      const a = Math.atan2(e.ay, e.ax) + o;
      run.hostile.push({ x: e.x, y: e.y - 14, px: e.x, py: e.y - 14, vx: Math.cos(a) * 122, vy: Math.sin(a) * 122, r: 7, dmg: e.dmg, life: 3.4, by: "weeper" });
    }
    run.events.push({ t: "spit", x: e.x, y: e.y, a: Math.atan2(e.ay, e.ax) });
  },
  wife(run, e) {
    for (let i = 0; i < (e.elite ? 6 : 3); i++) {
      const a = run.rng.next() * TAU, r = run.rng.range(26, 58), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r;
      if (spawnEnemy(run, "kneeler", x, y)) run.events.push({ t: "raise", x, y });
    }
  },
  barker(run, e) { eachInCircle(run, e.x, e.y, 180, (o) => { if (o !== e && !o.boss) o.keen = 3; }); },
  blister(run, e) { e.popped = true; hurtEnemy(run, e, 1e9); },
  chorister(run, e) { run.events.push({ t: "snap", x: e.x, y: e.y }); },
};
const LEAP = { chorister: 270, handmaid: 390, bearer: 400, dunce: 395 };

/** Runs an attack if one is under way or due. Returns true while it has the body. */
function attack(run, e, ux, uy, d, dt) {
  const b = blows[e.type];
  if (!b) return false;
  if (e.state === "wind") {
    if (e.type === "handmaid" || e.type === "weeper") { e.ax = ux; e.ay = uy; }
    if ((e.st -= dt) <= 0) { e.state = "hit"; e.st = e.max = b.hit; letGo[e.type]?.(run, e); }
    return true;
  }
  if (e.state === "hit") {
    if (LEAP[e.type]) walk(e, e.ax, e.ay, LEAP[e.type], dt);
    if ((e.st -= dt) <= 0) { e.state = "walk"; e.cd = run.rng.range(...b.rest); if (e.type === "sweep") { e.hidden = false; e.touchT = 0.5; } }
    return true;
  }
  e.cd = (e.cd ?? (e.type === "digger" ? 0.1 : run.rng.range(0, 0.8))) - dt;
  if (e.state !== "walk" || e.cd > 0 || d > b.near * (e.elite ? 1.2 : 1) || (!b.free && run.winding >= CROWD)) return false;
  if (!b.free) run.winding++;
  e.state = "wind"; e.st = e.max = b.wind * (bent(run, "sudden") ? 0.8 : 1); e.ax = ux; e.ay = uy;
  windUp[e.type](run, e, d);
  return true;
}

/** The light going out over the floor, in five steps so that a crowd does not all fall in the same instant. */
soon.scorch = (run, { spots, x, y, n }) => {
  eachInCircle(run, x, y, (n + 1) * 110, (o, dx, dy) => { if (!o.boss && Math.hypot(dx, dy) >= n * 110 && !spots.some((s) => Math.hypot(o.x - s.x, o.y - s.y) < s.r)) hurtEnemy(run, o, 30 * enemyScale(run), 0, 0, null, true); });
  if (n < 4) later(run, 0.07, "scorch", { spots, x, y, n: n + 1 });
};
/** How much of a Wick has gone, from 0 to 1. */
export const burnt = (e) => Math.min(1, e.age / 15);

/** The bell came down on the lamp. */
export function snuffed(run, e) {
  if (e.state === "flee") return;
  run.oil = Math.max(0, run.oil - 16);
  run.events.push({ t: "snuff" });
  e.state = "flee"; e.st = 1.6; e.touchT = 1; e.cd = 2;
}

const mind = {
  // It does not hurry and it does not go round anything.
  verger(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  digger(run, e, ux, uy, d, v, dt) { const dir = d > 330 ? 1 : d < 250 ? -0.8 : 0, w = e.phase > 5 ? 1 : -1; walk(e, ux * dir - uy * 0.35 * w, uy * dir + ux * 0.35 * w, v, dt); },
  // One of a crowd, a pace behind the front of it.
  mute(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, d < 150 ? v * 0.6 : v, dt); },
  kneeler(run, e, ux, uy, d, v, dt) {
    // They shuffle: a lurch, then a pause.
    walk(e, ux, uy, v * (0.55 + 0.9 * Math.max(0, Math.sin(e.age * 5 + e.phase))), dt);
  },
  chorister(run, e, ux, uy, d, v, dt) {
    const w = Math.sin(e.age * 3 + e.phase) * 0.55;
    walk(e, ux - uy * w, uy + ux * w, v, dt);
  },
  saint(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, d < 120 ? v * 0.4 : v, dt); },
  // Slow on land. In the water it is home.
  drowned(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, e.wet ? (v / WADE) * 2 : v, dt); },
  stilt(run, e, ux, uy, d, v, dt) { const dir = d > 185 ? 1 : d < 130 ? -1 : 0; walk(e, ux * dir - uy * 0.5, uy * dir + ux * 0.5, v, dt); },
  stoker(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  melted(run, e, ux, uy, d, v, dt) {
    walk(e, ux, uy, v, dt);
    if ((e.drip = (e.drip ?? run.rng.range(0.5, 2.5)) - dt) <= 0) { e.drip = 2.3; if (d < 400) spillWax(run, e, e.x, e.y, 15, 2.6); }
  },
  // Round you rather than at you, looking up.
  sweep(run, e, ux, uy, d, v, dt) { const dir = d > 190 ? 1 : d < 110 ? -0.8 : 0, w = e.phase > 5 ? 1 : -1; walk(e, ux * dir - uy * 0.6 * w, uy * dir + ux * 0.6 * w, v, dt); },
  // The lower it burns, the faster it comes.
  taper(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v * (0.7 + 1.5 * burnt(e)), dt); },
  // Slow. The wax makes it whole again, so it has to be put down on dry floor.
  dipped(run, e, ux, uy, d, v, dt) { if (e.wet) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.15 * dt); walk(e, ux, uy, e.wet ? (v / WADE) * 1.8 : v, dt); },
  tub(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  snuffer(run, e, ux, uy, d, v, dt) {
    if (e.state === "flee") {
      if ((e.st -= dt) <= 0) e.state = "walk";
      return walk(e, -ux, -uy, v * 1.5, dt);
    }
    walk(e, ux, uy, v, dt);
  },
  handmaid(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  barker(run, e, ux, uy, d, v, dt) { const dir = d > 170 ? 1 : d < 95 ? -0.8 : 0; walk(e, ux * dir - uy * 0.35, uy * dir + ux * 0.35, v, dt); },
  juggler(run, e, ux, uy, d, v, dt) { const dir = d > 215 ? 1 : d < 150 ? -1 : 0, w = e.phase > 5 ? 1 : -1; walk(e, ux * dir - uy * 0.5 * w, uy * dir + ux * 0.5 * w, v, dt); },
  // It cannot stop and it cannot turn quickly. It goes by, comes round, and goes by again.
  galloper(run, e, ux, uy, d, v, dt) {
    const want = Math.atan2(uy, ux); e.dir ??= want;
    let q = (want - e.dir) % TAU; if (q > Math.PI) q -= TAU; else if (q < -Math.PI) q += TAU;
    const most = (d > 90 ? 1.5 : 0.25) * dt; e.dir += Math.max(-most, Math.min(most, q));
    e.face = Math.cos(e.dir) > 0 ? 1 : -1; walk(e, Math.cos(e.dir), Math.sin(e.dir), v, dt);
  },
  usher(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  // It backs towards you with its face to the wall.
  dunce(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  cloak(run, e, ux, uy, d, v, dt) { const q = Math.sin(e.age * 2.2 + e.phase) * 0.8; walk(e, ux - uy * q, uy + ux * q, v, dt); },
  bearer(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  blister(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  wife(run, e, ux, uy, d, v, dt) {
    const dir = d > 230 ? 1 : d < 170 ? -1 : 0;
    walk(e, ux * dir + uy * 0.3, uy * dir - ux * 0.3, v, dt);
  },
  under(run, e, ux, uy, d, v, dt) {
    // Below ground nothing can touch it, and it can touch nothing. It has to come up.
    e.st -= dt;
    if (e.state === "walk") { e.state = "under"; e.hidden = true; e.st = 0.8; }
    else if (e.state === "under") {
      walk(e, ux, uy, v, dt);
      if (d < 34 && e.st <= 0) { e.state = "rise"; e.st = e.max = 0.8; strike(run, e, { r: 42, dmg: e.dmg, ev: "erupt" }); run.events.push({ t: "dig", x: e.x, y: e.y }); }
    } else if (e.state === "rise") { if (e.st <= 0) { e.state = "up"; e.hidden = false; e.st = e.max = 2.6; e.touchT = 0.5; } }
    else if (e.st <= 0) { e.state = "under"; e.hidden = true; e.st = run.rng.range(1.2, 2.2); }
  },
  still(run, e, ux, uy, d, v, dt) {
    // Watched by the lamp it does not move. The moment it is dark, it runs.
    e.state = e.lit ? "held" : "run";
    if (!e.lit) walk(e, ux, uy, v, dt);
  },
  weeper(run, e, ux, uy, d, v, dt) {
    const want = Math.min(run.light - 30, 185);
    const dir = d > want + 20 ? 1 : d < want - 30 ? -1 : 0;
    walk(e, ux * dir - uy * 0.35, uy * dir + ux * 0.35, v, dt);
  },
};

export function stepEnemies(run, dt) {
  const p = run.player;
  const list = run.enemies;
  const hushed = run.hush > 1.6;             // everything stands and looks at you
  const frenzy = run.frenzy > 0 ? 1.45 : 1;
  run.winding = 0;
  for (const e of list) if (e.state === "wind" && !blows[e.type]?.free) run.winding++;
  for (const e of list) {
    e.px = e.x; e.py = e.y;
    e.age += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.burnT > 0) e.burnT -= dt;
    if (e.saltT > 0) e.saltT -= dt;
    if (e.slow > 0) e.slow -= dt;
    if (e.keen > 0) e.keen -= dt;
    if (e.touchT > 0) e.touchT -= dt;
    e.x += e.kx * dt; e.y += e.ky * dt;
    const f = Math.pow(0.004, dt);
    e.kx *= f; e.ky *= f;
    const dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    e.lit = (d < run.light * 0.98 && run.gutter <= 0) || (run.pal?.id === "child" && run.pal.state === "with" && Math.hypot(e.x - run.pal.x, e.y - run.pal.y) < lantern(run.pal));
    if (Math.abs(dx) > 3 && e.state !== "hit") e.face = dx > 0 ? 1 : -1;
    if (e.boss) { bosses[e.type](run, e, ux, uy, d, dt); touch(run, e, d); continue; }
    if (e.called > 0) { stepCalled(run, e, dt); continue; }
    if (e.plate) {
      e.room = Math.min(e.plate * 0.5, e.room + e.plate * dt);
      // Only what stops everything stops this: the frost, or somebody playing at a stall.
      if (e.steady && e.stun > 0.125) e.stun = 0;
    }
    if (e.type === "mute" && !(e.called > 0) && (e.veilT = (e.veilT ?? 0) - dt) <= 0) { e.veilT = 0.2; eachInCircle(run, e.x, e.y, HUSHED * (e.elite ? 1.3 : 1), (o) => { if (o.type !== "mute") o.veiled = run.t + 0.3; }); }
    if (e.stun > 0) {
      e.stun -= dt;
      if (e.state === "wind") { e.state = "walk"; e.cd = 1; }
      continue;
    }
    if (e.proc) {
      // The procession walks past and does not care, unless something disturbs it.
      e.face = e.proc.x > 0 ? 1 : -1;
      walk(e, e.proc.x, e.proc.y, 46, dt);
      if (e.age > 16) e.proc = null;
      if (d < 60) e.proc = null;
      continue;
    }
    if (hushed) continue;
    const v = e.speed * frenzy * (now(run, "fog") ? 0.68 : 1) * (e.slow > 0 ? 0.5 : 1) * (e.wet ? WADE : 1) * (e.lit ? 1 : 1.2) * (e.rush ? 1.3 : 1) * (e.keen > 0 ? 1.45 : 1);
    if (!attack(run, e, ux, uy, d, dt)) mind[e.type](run, e, ux, uy, d, v, dt);
    touch(run, e, d);
    // Left behind: slip around and come back out of the dark somewhere else.
    if (d > 820) {
      const a = Math.atan2(p.my, p.mx) + run.rng.range(-1.2, 1.2);
      e.x = e.px = p.x + Math.cos(a) * 520; e.y = e.py = p.y + Math.sin(a) * 520;
      e.age = 0;
    }
  }
  separate(run);
}

function touch(run, e, d) {
  if (e.hidden || d > e.r + run.player.r - 2 || e.touchT > 0) return;
  if (e.type === "snuffer") snuffed(run, e);
  run.hurtPlayer(e.dmg, e.type);
}

function separate(run) {
  for (const e of run.enemies) {
    if (e.boss || e.dead || e.hidden) continue;
    let n = 0;
    run.grid.near(e.x, e.y, e.r + 14, (o) => {
      if (o === e || o.boss || o.hidden || n > 5) return;
      const dx = e.x - o.x, dy = e.y - o.y, rr = (e.r + o.r) * 0.86;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr || d2 === 0) return;
      n++;
      const d = Math.sqrt(d2), push = ((rr - d) / d) * 0.35 * (o.mass / (e.mass + o.mass));
      e.x += dx * push; e.y += dy * push;
    });
    for (const b of run.bosses) {
      if (b.dead || b.hidden) continue;
      const dx = e.x - b.x, dy = e.y - b.y, rr = e.r + b.r * 0.8, d = Math.hypot(dx, dy) || 1;
      if (d < rr) { e.x += (dx / d) * (rr - d) * 0.3; e.y += (dy / d) * (rr - d) * 0.3; }
    }
  }
}

/* Bosses ----------------------------------------------------------------- */
const next = (run, e, state, st) => { e.state = state; e.st = st; run.events.push({ t: "bossstate", boss: e.type, state, x: e.x, y: e.y }); };

/** As next, but remembers how long the beat is, so that the drawing can follow it. */
const beat = (run, e, state, st) => { e.max = st; next(run, e, state, st); };
/** Below half health, or from the start on the later nights. */
const angry = (run, e) => e.hp < e.maxHp * 0.5 || bent(run, "angry");
/**
 * What a boss does next. In the second half of the fight there is one more thing in the list, and it is the
 * first thing that happens. Scored nights that began before there was any such thing are left as they were.
 */
function turn(run, e, list, extra, rage) {
  if (rage && !run.tame) { if (e.fresh) { e.fresh = false; return extra; } list = [...list, extra]; }
  return list[(e.n = (e.n ?? -1) + 1) % list.length];
}
const shot = (run, e, x, y, q, v, life, dmg = 11, r = 7) => run.hostile.push({ x, y, px: x, py: y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r, dmg: dmg * run.night.dmg, life, by: e.type });
const ring = (run, e, x, y, r, t, k = 0.9, ev = "slam") => run.strikes.push({ x, y, r, t, max: t, dmg: e.dmg * k, by: e.type, ev });
function raging(run, e) {
  // Long enough to read the name before the first blow.
  if (e.half === undefined) { e.half = false; e.st = 2.2; }
  const on = angry(run, e);
  if (on && !e.half) { e.half = e.fresh = true; run.events.push({ t: "rage", type: e.type, x: e.x, y: e.y }); }
  return on;
}

const bosses = {
  /** Circles at the edge of the light, reaches in, tires, then leaves through the dark. */
  deacon(run, e, ux, uy, d, dt) {
    e.st -= dt;
    const half = angry(run, e), rage = half ? 1.35 : 1;
    if (half && !e.half) { e.half = e.fresh = true; if (e.age > 3) run.events.push({ t: "rage", type: e.type, x: e.x, y: e.y }); }
    if (e.state === "walk") next(run, e, "stalk", 2.4);
    else if (e.state === "stalk") {
      const pull = Math.max(-1, Math.min(1, (d - run.light * 0.95) / 40));
      walk(e, ux * pull - uy * 0.9, uy * pull + ux * 0.9, e.speed * rage, dt);
      if (e.st <= 0) {
        if (d > run.light + 140) return next(run, e, "stalk", 0.8);
        e.n = (e.n ?? 0) + 1;
        if (half && !run.tame && (e.fresh || e.n % 4 === 0)) {
          // Arms out of the dark on every side, one pair after another, and all of them meet where you were.
          e.fresh = false; const p = run.player, q = run.rng.next() * Math.PI;
          for (let i = 0; i < 4; i++) { const b = q + (i * Math.PI) / 4 + (i % 2 ? Math.PI : 0), t = 0.95 + i * 0.34; run.strikes.push({ x: p.x - Math.cos(b) * 310, y: p.y - Math.sin(b) * 310, a: b, len: 620, w: 17, t, max: t, dmg: e.dmg, by: e.type, ev: "strike" }); }
          return next(run, e, "embrace", 2.2);
        }
        if (e.n % 3 === 0) return next(run, e, "sermon", 1.4);
        const a = Math.atan2(uy, ux);
        const arms = half ? [-0.32, 0, 0.32] : [0];
        for (const o of arms) run.strikes.push({ x: e.x, y: e.y, a: a + o, len: 330, w: 19, t: 0.85, max: 0.85, dmg: e.dmg, by: "deacon" });
        e.aim = a;
        next(run, e, "reach", 0.85);
      }
    } else if (e.state === "reach") {
      if (e.st <= 0) next(run, e, "lunge", 0.5);
    } else if (e.state === "lunge") {
      if (d > 70) walk(e, ux, uy, 260, dt);
      if (e.st <= 0) next(run, e, "spent", 2.3 / rage);
    } else if (e.state === "spent") {
      if (e.st <= 0) {
        run.gutter = Math.max(run.gutter, 1.1);
        run.events.push({ t: "gutter", dur: 1.1 });
        e.hidden = true;
        next(run, e, "gone", 0.9);
      }
    } else if (e.state === "gone") {
      if (e.st <= 0) {
        const a = Math.atan2(-uy, -ux) + Math.PI + run.rng.range(-0.8, 0.8);
        e.x = e.px = run.player.x + Math.cos(a) * run.light * 1.05;
        e.y = e.py = run.player.y + Math.sin(a) * run.light * 1.05;
        e.hidden = false;
        next(run, e, "stalk", 1.6 / rage);
      }
    } else if (e.state === "embrace") {
      if (e.st <= 0) next(run, e, "spent", 1.6);
    } else if (e.state === "sermon" && e.st <= 0) {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        spawnEnemy(run, "kneeler", run.player.x + Math.cos(a) * (run.light + 25), run.player.y + Math.sin(a) * (run.light + 25), { rush: true });
      }
      next(run, e, "spent", 2.4);
    }
  },

  /** Stabs with the pole, ropes you in, goes under, and lets the water in behind him. */
  ferryman(run, e, ux, uy, d, dt) {
    const p = run.player, rage = raging(run, e), a = Math.atan2(uy, ux);
    e.st -= dt;
    if (e.state === "walk") {
      walk(e, ux, uy, e.speed * (rage ? 1.3 : 1) * (d > 380 ? 4 : d < 80 ? 0.3 : 1), dt);
      if (e.st > 0 || d > 420) return;
      e.does = turn(run, e, ["pole", "net", "dive", "flood"], "tide", rage);
      if (e.does === "pole") {
        for (const o of rage ? [-0.34, 0, 0.34] : [0]) run.strikes.push({ x: e.x, y: e.y, a: a + o, len: 340, w: 19, t: 0.85, max: 0.85, dmg: e.dmg, by: e.type });
        beat(run, e, "wind", 0.85);
      } else if (e.does === "net") {
        run.strikes.push({ x: e.x, y: e.y, a, len: 330, w: 26, t: 0.95, max: 0.95, dmg: e.dmg * 0.4, by: e.type, ev: "net", pull: true });
        beat(run, e, "cast", 0.95);
      } else if (e.does === "tide") {
        // Two rows of oars coming across, one behind the other, each with a way through.
        const q = run.rng.next() * TAU;
        for (let k = 0; k < 2; k++) { const b = q + k * 1.57, c = Math.cos(b), s = Math.sin(b), way = run.rng.int(9) - 4, far = 340 + k * 130; for (let i = -9; i <= 9; i++) if (Math.abs(i - way) > 1) shot(run, e, p.x - c * far - s * i * 36, p.y - s * far + c * i * 36, b, 128, 6.4); }
        run.events.push({ t: "flood", x: p.x, y: p.y });
        beat(run, e, "cast", 1.4);
      } else beat(run, e, e.does === "dive" ? "sink" : "call", e.does === "dive" ? 0.6 : 0.9);
      return;
    }
    if (e.state === "gone") {
      // Under the ground, water or no water, and right behind you.
      walk(e, ux, uy, Math.min(d * 4, 330), dt);
      if (e.st > 0) return;
      run.strikes.push({ x: e.x, y: e.y, r: 84, t: 0.8, max: 0.8, dmg: e.dmg, by: e.type, ev: "erupt" });
      return beat(run, e, "under", 0.8);
    }
    if (e.st > 0) return;
    const rest = () => beat(run, e, "walk", rage ? 0.9 : 1.6);
    if (e.state === "wind" || e.state === "cast") return beat(run, e, "hit", 0.4);
    // Whoever is still on the rope gets a second one.
    if (e.state === "hit" && e.does === "net" && d < 150) { run.strikes.push({ x: e.x, y: e.y, r: 105, t: 0.9, max: 0.9, dmg: e.dmg, by: e.type, ev: "slam" }); e.does = "slam"; return beat(run, e, "wind", 0.9); }
    if (e.state === "sink") { e.hidden = true; return beat(run, e, "gone", 1.5); }
    if (e.state === "under") {
      e.hidden = false;
      const n = 16, gap = run.rng.int(n);
      for (let i = 0; i < n; i++) if ((i - gap + n) % n > 3) { const q = (i / n) * TAU; run.hostile.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(q) * 118, vy: Math.sin(q) * 118, r: 7, dmg: 11 * run.night.dmg, life: 3, by: e.type }); }
      return beat(run, e, "rise", 0.5);
    }
    if (e.state === "call") {
      const q = run.rng.next() * TAU;
      for (let i = 0; i < (rage ? 4 : 3); i++) {
        const b = q + (i / (rage ? 4 : 3)) * TAU, x = p.x + Math.cos(b) * 125, y = p.y + Math.sin(b) * 105;
        if (run.place === "fen") run.floods.push({ x, y, R: run.rng.range(62, 84), off: i, turn: i & 1, born: run.clock, until: run.clock + 9 });
        for (let j = 0; j < 2; j++) spawnEnemy(run, "drowned", x + j * 20 - 10, y);
      }
      run.nearT = 0; run.events.push({ t: "flood", x: p.x, y: p.y });
    }
    rest();
  },

  /** Canes, sets lines, calls the register, and rings the bell for the end of the day. */
  headmaster(run, e, ux, uy, d, dt) {
    const p = run.player, rage = raging(run, e), a = Math.atan2(uy, ux);
    e.st -= dt;
    if (e.state === "walk") {
      walk(e, ux, uy, e.speed * (rage ? 1.35 : 1) * (d > 380 ? 4 : d < 85 ? 0.3 : 1), dt);
      if (e.st > 0 || d > 420) return;
      e.does = turn(run, e, ["cane", "lines", "call", "ring"], "kept", rage);
      if (e.does === "kept") {
        // Four walls round you. Do not walk into them, and then do not stay in.
        const h = 118, x = p.x, y = p.y;
        for (let i = 0; i < 4; i++) { const b = (i * Math.PI) / 2, c = Math.cos(b), s = Math.sin(b); run.strikes.push({ x: x - c * (h + 24) + s * h, y: y - s * (h + 24) - c * h, a: b, len: (h + 24) * 2, w: 15, t: 1.05, max: 1.05, dmg: e.dmg * 0.9, by: e.type, ev: "strike" }); }
        ring(run, e, x, y, 98, 2.15, 1);
        return beat(run, e, "write", 1.9);
      }
      if (e.does === "cane") {
        // The second lot falls between the first.
        const n = rage ? 5 : 3;
        for (let k = 0; k < 2; k++) for (let i = 0; i < n - k; i++) { const t = 0.85 + k * 0.55; run.strikes.push({ x: e.x, y: e.y, a: a + (i - (n - 1 - k) / 2) * 0.34, len: 350, w: 17, t, max: t, dmg: e.dmg * 0.9, by: e.type, ev: "stab" }); }
        return beat(run, e, "wind", 0.85);
      }
      if (e.does === "lines") {
        // Ruled across the whole room, with space to stand between them.
        const q = run.rng.next() * Math.PI, off = run.rng.range(-0.25, 0.25), GAP = 98;
        for (let set = 0; set < (rage ? 2 : 1); set++) { const b = q + (set * Math.PI) / 2, c = Math.cos(b), n = Math.sin(b), t = 1.2 + set * 0.9; for (let i = -2; i <= 2; i++) { const k = (i + off) * GAP; run.strikes.push({ x: p.x - c * 430 - n * k, y: p.y - n * 430 + c * k, a: b, len: 860, w: 15, t, max: t, dmg: e.dmg * 0.85, by: e.type, ev: "strike" }); } }
        return beat(run, e, "write", 1.2);
      }
      return beat(run, e, e.does, 0.95);
    }
    if (e.st > 0) return;
    if (e.state === "wind") return beat(run, e, "hit", 0.6);
    if (e.state === "call") {
      const q = run.rng.next() * TAU, n = rage ? 8 : 6;
      for (let i = 0; i < n; i++) { const b = q + (i / n) * TAU, o = spawnEnemy(run, ["dunce", "usher", "cloak"][i % 3], p.x + Math.cos(b) * (run.light + 40), p.y + Math.sin(b) * (run.light + 40)); if (o) o.cd = 0.8 + i * 0.2; }
    } else if (e.state === "ring") {
      run.events.push({ t: "schoolbell", x: e.x, y: e.y });
      for (let ring = 0; ring < (rage ? 3 : 2); ring++) { const n = 18, gap = run.rng.int(n), v = 96 + ring * 40; for (let i = 0; i < n; i++) if ((i - gap + n) % n > 3) { const q = (i / n) * TAU + ring * 0.17; run.hostile.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: 7, dmg: 11 * run.night.dmg, life: 4, by: e.type }); } }
    }
    beat(run, e, "walk", rage ? 0.9 : 1.6);
  },

  /** Cracks the whip, throws the knives, hides under one of the cups, and brings everybody in. */
  showman(run, e, ux, uy, d, dt) {
    const p = run.player, rage = raging(run, e), a = Math.atan2(uy, ux);
    e.st -= dt;
    if (e.state === "walk") {
      walk(e, ux, uy, e.speed * (rage ? 1.35 : 1) * (d > 380 ? 4 : d < 95 ? 0.3 : 1), dt);
      if (e.st > 0 || d > 420) return;
      e.does = turn(run, e, ["whip", "knives", "cups", "call"], "waltz", rage);
      if (e.does === "whip") {
        // From one side to the other, a crack at a time.
        const n = rage ? 9 : 7, way = run.rng.chance(0.5) ? 1 : -1;
        for (let i = 0; i < n; i++) { const t = 0.8 + i * 0.13; run.strikes.push({ x: e.x, y: e.y, a: a + (i - (n - 1) / 2) * 0.24 * way, len: 345, w: 16, t, max: t, dmg: e.dmg * 0.9, by: e.type, ev: "strike" }); }
        return beat(run, e, "wind", 0.8);
      }
      if (e.does === "cups") {
        // One where you are, then one on every side of it. He is under one of those.
        const q = run.rng.next() * TAU, n = rage ? 5 : 4; ring(run, e, p.x, p.y, 70, 0.95, 0.9, "clamp");
        for (let i = 0; i < n; i++) ring(run, e, p.x + Math.cos(q + (i / n) * TAU) * 122, p.y + Math.sin(q + (i / n) * TAU) * 122, 60, 1.75, 0.9, "clamp");
        e.to = [p.x + Math.cos(q) * 122, p.y + Math.sin(q) * 122]; e.hidden = true;
        return beat(run, e, "gone", 1.75);
      }
      e.k = 0.55; e.spin = a;
      return beat(run, e, e.does === "knives" ? "throw" : e.does === "waltz" ? "waltz" : "call", e.does === "knives" ? (rage ? 2.3 : 1.7) : e.does === "waltz" ? 3.6 : 0.95);
    }
    if (e.state === "throw" && (e.k -= dt) <= 0) {
      // Every other handful goes on either side of you instead of at you.
      e.k = 0.42; e.odd = !e.odd; for (const o of e.odd ? [-0.44, -0.22, 0, 0.22, 0.44] : [-0.33, -0.11, 0.11, 0.33]) shot(run, e, e.x, e.y - 20, a + o, 165, 3);
      run.events.push({ t: "knives", x: e.x, y: e.y });
    }
    if (e.state === "waltz" && e.st < 3 && (e.k -= dt) <= 0) { e.k = 0.11; e.spin += 0.29; for (let i = 0; i < 3; i++) shot(run, e, e.x, e.y - 10, e.spin + (i / 3) * TAU, 104, 4.2); }
    if (e.st > 0) return;
    if (e.state === "wind") return beat(run, e, "hit", 0.9);
    if (e.state === "gone") { [e.x, e.y] = e.to; e.px = e.x; e.py = e.y; e.hidden = false; return beat(run, e, "hit", 0.7); }
    if (e.state === "call") {
      const q = run.rng.next() * TAU, n = rage ? 8 : 6;
      for (let i = 0; i < n; i++) { const b = q + (i / n) * TAU, o = spawnEnemy(run, places.fair.own[i % 3], p.x + Math.cos(b) * (run.light + 45), p.y + Math.sin(b) * (run.light + 45)); if (o) o.cd = 0.8 + i * 0.2; }
      run.events.push({ t: "rollup", x: e.x, y: e.y });
    }
    beat(run, e, "walk", rage ? 0.9 : 1.6);
  },

  /** Breathes, stamps, then opens every damper in the house and comes through the middle. */
  overseer(run, e, ux, uy, d, dt) {
    const rage = raging(run, e), a = Math.atan2(uy, ux);
    e.st -= dt;
    if (e.state === "walk") {
      walk(e, ux, uy, e.speed * (rage ? 1.35 : 1) * (d > 380 ? 4 : d < 90 ? 0.3 : 1), dt);
      if (e.st > 0 || d > 420) return;
      e.does = turn(run, e, ["breath", "stamp", "stoke"], "coals", rage);
      if (e.does === "coals") {
        // He kicks the fire over. Every third one is meant for you.
        const p = run.player;
        for (let i = 0; i < 15; i++) { const b = run.rng.next() * TAU, far = i % 3 ? run.rng.range(55, 190) : 0; ring(run, e, p.x + p.mx * i * 9 + Math.cos(b) * far, p.y + p.my * i * 9 + Math.sin(b) * far, 34, 0.85 + i * 0.13, 0.75, "erupt"); }
        return beat(run, e, "stamp", 1.5);
      }
      if (e.does === "breath") {
        const n = rage ? 3 : 2;
        for (let i = -n; i <= n; i++) run.strikes.push({ x: e.x, y: e.y, a: a + i * 0.27, len: 262, w: 15, t: 0.95, max: 0.95, dmg: e.dmg * 0.8, by: e.type, ev: "breath" });
        beat(run, e, "wind", 0.95);
      } else if (e.does === "stamp") {
        // Each foot lands further out than the one before.
        const arms = rage ? 6 : 4;
        for (let k = 0; k < arms; k++) for (let i = 0; i < 5; i++) { const q = a + (k / arms) * TAU, r = 66 + i * 58, t = 0.75 + i * 0.17; run.strikes.push({ x: e.x + Math.cos(q) * r, y: e.y + Math.sin(q) * r, r: 29, t, max: t, dmg: e.dmg * 0.75, by: e.type, ev: "slam" }); }
        beat(run, e, "stamp", 0.9);
      } else beat(run, e, "stoke", 1);
      return;
    }
    if (e.state === "charge") walk(e, Math.cos(e.aim), Math.sin(e.aim), 440, dt);
    if (e.st > 0) return;
    if (e.state === "stoke") {
      run.stoke = run.clock; run.nearT = 0; run.events.push({ t: "stoke", x: e.x, y: e.y });
      e.aim = a; run.strikes.push({ x: e.x, y: e.y, a, len: 400, w: 40, t: 1, max: 1, dmg: 0, by: e.type });
      return beat(run, e, "wind", 1);
    }
    if (e.state === "wind") return e.does === "stoke" ? beat(run, e, "charge", 0.85) : beat(run, e, "hit", 0.5);
    beat(run, e, "walk", rage ? 0.9 : 1.6);
  },

  /**
   * Everyone who climbed up before you. Throws out rays, feels about for you with its hands, sings,
   * and opens its eyes: then the only safe place is one that the light does not reach.
   */
  morning(run, e, ux, uy, d, dt) {
    const p = run.player, rage = raging(run, e), a = Math.atan2(uy, ux);
    e.st -= dt;
    if (e.state === "walk") {
      if (d > 120) walk(e, ux, uy, e.speed * (rage ? 1.4 : 1) * (d > 430 ? 4 : 1), dt);
      if (e.st > 0) return;
      e.does = turn(run, e, ["rays", "hands", "noon", "sing"], "wheel", rage);
      if (e.does === "wheel") {
        // One ray after another, all the way round, but for a slice of the dark that it leaves out.
        const n = 22, from = run.rng.int(n), way = run.rng.chance(0.5) ? 1 : -1;
        for (let i = 0; i < n - 4; i++) { const t = 1.05 + i * 0.085; run.strikes.push({ x: e.x, y: e.y, a: ((from + i * way) / n) * TAU, len: 640, w: 18, t, max: t, dmg: e.dmg, by: e.type, ev: "ray" }); }
        return beat(run, e, "wind", 2.3);
      }
      if (e.does === "rays") {
        // Two turns of the wheel. The second falls between the spokes of the first.
        const n = rage ? 9 : 7;
        for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const t = 1.05 + k * 0.85; run.strikes.push({ x: e.x, y: e.y, a: a + ((i + k / 2) / n) * TAU, len: 640, w: 17, t, max: t, dmg: e.dmg, by: e.type, ev: "ray" }); }
        return beat(run, e, "wind", 1.05);
      }
      if (e.does === "hands") { e.k = 0; return beat(run, e, "reach", rage ? 3.3 : 2.5); }
      if (e.does === "sing") return beat(run, e, "sing", 0.9);
      const q = run.rng.next() * TAU, r = rage ? 54 : 64, lid = wallAt(5) + THICK;
      const wide = run.climb ? HALF - 70 : 1e9; // only the chimney has walls
      e.spots = [0, Math.PI * 0.8].map((o) => { const far = run.rng.range(105, 195); return { x: Math.max(-wide, Math.min(wide, p.x + Math.cos(q + o) * far)), y: Math.max(run.climb ? lid + 80 : -1e9, Math.min((run.climb?.wax ?? 1e9) - 80, p.y + Math.sin(q + o) * far)), r }; });
      // A wall can push them into one another. Then the second goes along towards the middle.
      const [one, two] = e.spots; if (Math.hypot(one.x - two.x, one.y - two.y) < r * 2 + 40) { two.x = one.x + (one.x > 0 ? -1 : 1) * (r * 2 + 60); two.y = one.y; }
      run.events.push({ t: "opens", x: e.x, y: e.y });
      return beat(run, e, "noon", rage ? 2.7 : 3.1);
    }
    if (e.state === "reach" && (e.k -= dt) <= 0) {
      e.k = 0.36; run.strikes.push({ x: p.x + p.mx * 38, y: p.y + p.my * 38, r: 40, t: 0.85, max: 0.85, dmg: e.dmg * 0.8, by: e.type, ev: "erupt" });
    }
    if (e.st > 0) return;
    if (e.state === "wind") return beat(run, e, "hit", 0.85);
    if (e.state === "sing") {
      for (let ring = 0; ring < (rage ? 3 : 2); ring++) {
        const n = 22, gap = run.rng.int(n), v = 92 + ring * 38;
        for (let i = 0; i < n; i++) if ((i - gap + n) % n > 3) { const q = (i / n) * TAU + ring * 0.14; run.hostile.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: 8, dmg: 12 * run.night.dmg, life: 5, by: e.type }); }
      }
    } else if (e.state === "noon") {
      const shaded = (o, room) => e.spots.some((s) => Math.hypot(o.x - s.x, o.y - s.y) < s.r + room);
      if (!shaded(p, 6) && !run.dash) run.hurtPlayer(e.dmg * 1.5, "morning");
      // It is not particular about whom it burns.
      later(run, 0.05, "scorch", { spots: e.spots, x: p.x, y: p.y, n: 0 });
      e.spots = null; run.events.push({ t: "noon", x: e.x, y: e.y });
    }
    beat(run, e, "walk", rage ? 1 : 1.7);
  },

  /**
   * It does what you do, because it was you. A long pole for the lamps, embers, and a way of putting the light out
   * so that it can be somewhere else when it comes back.
   */
  before(run, e, ux, uy, d, dt) {
    const p = run.player, rage = raging(run, e), a = Math.atan2(uy, ux);
    e.st -= dt;
    if (e.state === "walk") {
      if (d > 85) walk(e, ux, uy, e.speed * (rage ? 1.35 : 1) * (d > 430 ? 4 : 1), dt);
      if (e.st > 0) return;
      e.does = turn(run, e, ["pole", "lamps", "blow", "embers"], "rounds", rage);
      if (e.does === "pole") {
        // Across you, one side and then the other, and the last one down the middle.
        [-0.5, 0.5, 0].forEach((o, i) => { const t = 0.85 + i * 0.42; run.strikes.push({ x: e.x, y: e.y, a: a + o, len: 330, w: 27, t, max: t, dmg: e.dmg, by: e.type, ev: "strike" }); });
        return beat(run, e, "wind", 1.6);
      }
      if (e.does === "lamps") {
        // They come down round you in the order in which he used to light them.
        const q = run.rng.next() * TAU, x = p.x, y = p.y; for (let i = 0; i < (rage ? 8 : 6); i++) ring(run, e, x + Math.cos(q + i * 1.05) * 88, y + Math.sin(q + i * 1.05) * 80, 50, 0.9 + i * 0.24, 0.85, "splash");
        ring(run, e, x, y, 54, 0.9, 0.85, "splash");
        return beat(run, e, "wind", 1.4);
      }
      if (e.does === "blow") { run.gutter = Math.max(run.gutter, 1.5); run.events.push({ t: "gutter", dur: 1.5 }); e.hidden = true; return beat(run, e, "gone", 1.1); }
      if (e.does === "embers") return beat(run, e, "wind", 0.9);
      // The whole round, all forty, from where it is standing out to the edge of the dark.
      for (let k = 0; k < 3; k++) { const n = 7 + k * 5, r = 105 + k * 100; for (let i = 0; i < n; i++) ring(run, e, e.x + Math.cos(((i + k / 2) / n) * TAU) * r, e.y + Math.sin(((i + k / 2) / n) * TAU) * r * 0.95, 45, 1 + k * 0.5, 0.9, "splash"); }
      return beat(run, e, "wind", 2.1);
    }
    if (e.st > 0) return;
    if (e.state === "gone") {
      // Behind you, whichever way you went.
      const m = Math.hypot(p.mx, p.my), q = m > 0.1 ? Math.atan2(-p.my, -p.mx) : a; e.hidden = false; e.x = e.px = p.x + Math.cos(q) * 150; e.y = e.py = p.y + Math.sin(q) * 150; e.touchT = 0.6;
      ring(run, e, e.x, e.y, 128, 0.85, 1); return beat(run, e, "wind", 0.85);
    }
    if (e.state === "wind" && e.does === "embers") {
      for (let k = 0; k < (rage ? 3 : 2); k++) { const n = 20, gap = run.rng.int(n), v = 100 + k * 40; for (let i = 0; i < n; i++) if ((i - gap + n) % n > 3) shot(run, e, e.x, e.y - 20, (i / n) * TAU + k * 0.15, v, 5, 12, 8); }
      run.events.push({ t: "burst", x: e.x, y: e.y - 40, r: 60 });
    }
    if (e.state === "wind") return beat(run, e, "hit", 0.45);
    beat(run, e, "walk", rage ? 0.9 : 1.5);
  },

  /** Crawls, pours, sings, drags. Below half health she starts pinching the wick. */
  render(run, e, ux, uy, d, dt) {
    e.st -= dt;
    const p = run.player;
    const half = angry(run, e);
    if (half && !e.half) { e.half = e.fresh = true; run.events.push({ t: "phase2", x: e.x, y: e.y }); run.gutter = 1.6; run.events.push({ t: "gutter", dur: 1.6 }); }
    if (e.state === "walk") {
      walk(e, ux, uy, e.speed * (half ? 1.45 : 1) * (d > 420 ? 4 : 1), dt);
      if (e.st <= 0) {
        const does = turn(run, e, ["pour", "sing", "brood", "wind"], "cradle", half);
        next(run, e, does, { pour: 0.7, sing: 0.9, brood: 0.8, wind: 0.95, cradle: 2.1 }[does]);
        if (does === "cradle") {
          // Her hands come down all round you, then closer, then in the middle.
          const x = p.x, y = p.y, q = run.rng.next() * TAU;
          for (const [n, far, r, t] of [[12, 205, 44, 0.95], [8, 118, 40, 1.45], [1, 0, 66, 2.1]]) for (let i = 0; i < n; i++) ring(run, e, x + Math.cos(q + (i / n) * TAU) * far, y + Math.sin(q + (i / n) * TAU) * far, r, t);
        }
        if (e.state === "wind") {
          e.aim = Math.atan2(uy, ux);
          run.strikes.push({ x: e.x, y: e.y, a: e.aim, len: 430, w: 50, t: 0.95, max: 0.95, dmg: 0, by: "render" });
        }
      }
      return;
    }
    if (e.state === "drag") {
      walk(e, Math.cos(e.aim), Math.sin(e.aim), 440, dt);
      if (e.st <= 0) next(run, e, "walk", half ? 1.1 : 1.9);
      return;
    }
    if (e.st > 0) return;
    if (e.state === "pour") {
      const n = half ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const a = run.rng.next() * TAU, r = i === 0 ? 0 : run.rng.range(60, 150);
        run.zones.push({ kind: "wax", x: p.x + p.mx * 40 + Math.cos(a) * r, y: p.y + p.my * 40 + Math.sin(a) * r, r: 44, delay: 0.95, delayMax: 0.95, life: 5, max: 5, tick: 0, dmg: 11 * run.night.dmg, by: "render" });
      }
    } else if (e.state === "sing") {
      for (let ring = 0; ring < (half ? 2 : 1); ring++) {
        const n = 20, gap = run.rng.int(n);
        for (let i = 0; i < n; i++) {
          if ((i - gap + n) % n < 3) continue;
          const a = (i / n) * TAU + ring * 0.15, v = 105 + ring * 42;
          run.hostile.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, dmg: 12 * run.night.dmg, life: 4.5, by: "render" });
        }
      }
    } else if (e.state === "brood") {
      for (let i = 0; i < (half ? 12 : 8); i++) {
        const a = run.rng.next() * TAU;
        spawnEnemy(run, "chorister", e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60);
      }
      dropTallow(run, e.x + ux * 90, e.y + uy * 90, 6);
    } else if (e.state === "wind") return next(run, e, "drag", 0.75);
    next(run, e, "walk", half ? 1.1 : 1.9);
  },
};
