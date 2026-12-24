/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Things that happen to the whole night at once. Each is announced, lasts a while, and gives as well as takes. */
import { soon, later } from "./later.js";
import { NIGHT_LENGTH, BOSS_TIME } from "./data.js";
import { boonsFor } from "./boons.js";
import { heal } from "./vows.js";
import { spawnEnemy, eachInCircle, hurtEnemy, enemyScale, drop, dropTallow } from "./combat.js";

const TAU = Math.PI * 2;
export const happenings = {
  fog: { name: "Fog", text: "You cannot see as far, and they are slower. Look for things somebody has dropped.", lasts: 28 },
  feast: { name: "The Hungry Minute", text: "More of them come, and every one gives more XP.", lasts: 25 },
  rain: { name: "Hot Tallow", text: "It is falling on everybody. Watch the ground.", lasts: 18 },
  funeral: { name: "A Funeral", text: "Let it pass, or rob the one with the crown.", lasts: 15 },
  prayer: { name: "Evensong", text: "When the bell rings, stand still. So will all of them.", lasts: 27 },
  cart: { name: "The Works Cart", text: "It is spilling tallow. Follow it, and do not get in front of it.", lasts: 20 },
  round: { name: "Forty Lamps", text: "Five street lamps nearby have gone out. Walk up to each one to light it.", lasts: 45 },
  wind: { name: "A Cold Wind", text: "It pushes everything one way, and brings the tallow to you.", lasts: 24 },
};
/** Evensong goes round and round: walk, a warning, and then the bell. */
export const PRAYER = { walk: 3.4, warn: 1.1, kneel: 1.2 };
export const kneeling = (run) => (now(run, "prayer") && run.hap.part === "kneel");
/** These need more room than there is inside a chimney. */
const WIDE = ["funeral", "cart", "round"];
export const LAMPS = 5, CART = 40;
export const now = (run, id) => run.hap?.id === id;

const starts = {
  fog(run) {
    const p = run.player, a = run.rng.next() * TAU;
    ["oil", "broth", "lure"].forEach((kind, i) => run.drops.push(drop(kind, p.x + Math.cos(a + i * 2.1) * 300, p.y + Math.sin(a + i * 2.1) * 300)));
  },
  funeral(run) {
    const p = run.player, a = run.rng.next() * TAU, dir = { x: Math.cos(a), y: Math.sin(a) }, off = Math.min(run.light, 230) * 0.8;
    const at = (along, side) => [p.x + dir.x * along - dir.y * (off + side), p.y + dir.y * along + dir.x * (off + side)];
    for (let i = 0; i < 12; i++) { const e = spawnEnemy(run, "kneeler", ...at(-300 - (i >> 1) * 38 - (i > 5 ? 70 : 0), i % 2 ? 24 : -24), { proc: dir }); if (e) e.mourner = true; }
    spawnEnemy(run, "bearer", ...at(-440, 0), { proc: dir, elite: true, mourner: true });
  },
  prayer(run, h) { h.part = "walk"; h.left = 3.8; },
  // Out of the dark on one side, past you, and away into the dark on the other.
  cart(run, h) {
    const p = run.player, a = run.rng.next() * TAU, side = run.rng.chance(0.5) ? 1 : -1, off = 95 * side;
    Object.assign(h, { a, x: p.x - Math.cos(a) * 430 - Math.sin(a) * off, y: p.y - Math.sin(a) * 430 + Math.cos(a) * off, spill: 0, n: 0 });
  },
  round(run, h) {
    const p = run.player, a = run.rng.next() * TAU;
    h.lamps = Array.from({ length: LAMPS }, (_, i) => { const q = a + (i / LAMPS) * TAU + run.rng.range(-0.3, 0.3), r = run.rng.range(250, 480); return { x: p.x + Math.cos(q) * r, y: p.y + Math.sin(q) * r, lit: 0 }; });
  },
  wind(run, h) { h.a = run.rng.next() * TAU; h.turn = 8; h.force = 0; },
};
soon.rain = (run, { x, y, r }) => eachInCircle(run, x, y, r, (e, dx, dy) => hurtEnemy(run, e, 38 * enemyScale(run), dx * 2, dy * 2));
const steps = {
  rain(run, h, dt) {
    if ((h.beat -= dt) > 0) return;
    h.beat = 0.3;
    // One in four is meant for you, so standing still is never safe.
    const p = run.player, a = run.rng.next() * TAU, near = (h.n = (h.n ?? 0) + 1) % 4 === 0, d = Math.sqrt(run.rng.next()) * (near ? 25 : 330), x = p.x + p.mx * 90 + Math.cos(a) * d, y = p.y + p.my * 90 + Math.sin(a) * d, r = 46;
    run.strikes.push({ x, y, a: 0, r, t: 1.1, max: 1.1, dmg: 12 * run.night.dmg, by: "rain", ev: "splash" });
    // It does not care whose side anybody is on.
    later(run, 1.1, "rain", { x, y, r });
  },
  prayer(run, h, dt) {
    const p = run.player;
    if (h.part === "kneel") {
      eachInCircle(run, p.x, p.y, 620, (e) => { if (!e.boss) e.stun = Math.max(e.stun, 0.12); });
      // A moment's grace, for feet that were already on their way down.
      if (p.moving && h.left < PRAYER.kneel - 0.25) { h.broke = true; run.hurtPlayer(11 * run.night.dmg, "prayer"); }
    }
    if ((h.left -= dt) > 0) return;
    if (h.part === "walk") { h.part = "warn"; h.left = PRAYER.warn; h.broke = false; run.events.push({ t: "pray" }); }
    else if (h.part === "warn") { h.part = "kneel"; h.left = PRAYER.kneel; run.events.push({ t: "kneel", x: p.x, y: p.y, r: 460, big: true }); }
    else { h.part = "walk"; h.left = PRAYER.walk; if (!h.broke) { const was = p.hp; heal(run, 10); run.events.push({ t: "amen", got: Math.round(p.hp - was) }); } }
  },
  cart(run, h, dt) {
    const p = run.player, v = 98, wob = Math.sin(h.t * 0.9) * 0.3;
    h.x += Math.cos(h.a + wob) * v * dt; h.y += Math.sin(h.a + wob) * v * dt;
    // It does not stop for anybody.
    if ((h.beat -= dt) <= 0) { h.beat = 0.25; eachInCircle(run, h.x, h.y, CART, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; hurtEnemy(run, e, 26 * enemyScale(run), (dx / d) * 260, (dy / d) * 260); }); }
    if (Math.hypot(p.x - h.x, p.y - h.y) < CART + p.r - 8) run.hurtPlayer(16 * run.night.dmg, "cart");
    if ((h.spill -= dt) > 0) return;
    h.spill = 0.4; h.n++;
    const back = h.a + Math.PI + run.rng.range(-0.5, 0.5), x = h.x + Math.cos(back) * 50, y = h.y + Math.sin(back) * 50;
    if (h.n % 16 === 0) run.drops.push(drop(run.rng.pick(["oil", "broth"]), x, y)); else dropTallow(run, x, y, 2 + Math.floor(run.t / 90));
    run.events.push({ t: "spill", x, y });
  },
  round(run, h) {
    const p = run.player;
    for (const l of h.lamps) {
      if (l.lit || Math.hypot(p.x - l.x, p.y - l.y) > 36) continue;
      l.lit = 1; const n = h.lamps.filter((o) => o.lit).length;
      run.oil = Math.min(run.stats.oilMax, run.oil + run.stats.oilMax * 0.2);
      eachInCircle(run, l.x, l.y, 150, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; if (!e.boss) e.stun = Math.max(e.stun, 1); hurtEnemy(run, e, 30 * enemyScale(run), (dx / d) * 240, (dy / d) * 240); });
      run.events.push({ t: "lamplit", x: l.x, y: l.y, n, of: LAMPS });
      if (n < LAMPS) continue;
      // What the parish pays its lamplighters.
      const a = Math.atan2(p.my, p.mx), at = (o, r) => [p.x + Math.cos(a + o) * r, p.y + Math.sin(a + o) * r];
      run.drops.push(drop("poorbox", ...at(-0.5, 120)), drop(run.rng.pick(boonsFor(run)), ...at(0.5, 120)));
      run.oil = run.stats.oilMax; h.t = Math.min(h.t, 3); run.events.push({ t: "alllit" });
    }
  },
  wind(run, h, dt) {
    const p = run.player;
    if ((h.turn -= dt) <= 0) { h.turn = 8; h.a += run.rng.pick([-1, 1]) * run.rng.range(1.2, 2.4); h.force = 0; run.events.push({ t: "gust", a: h.a }); }
    // It gets up slowly, so there is time to lean the other way.
    h.force = Math.min(1, h.force + dt * 0.7);
    const x = Math.cos(h.a) * dt * h.force, y = Math.sin(h.a) * dt * h.force;
    if (!run.dash) { p.x += x * 42; p.y += y * 42; }
    for (const e of run.enemies) if (!e.boss) { const k = 58 / Math.max(1, e.mass); e.x += x * k; e.y += y * k; }
    for (const d of run.drops) if (d.kind === "tallow" && !d.pull) { const dx = p.x - d.x, dy = p.y - d.y, l = Math.hypot(dx, dy); if (l < 520 && l > 1) { d.x += (dx / l) * 95 * dt * h.force; d.y += (dy / l) * 95 * dt * h.force; } }
  },
};

/** Not while one of the great ones is here, or about to be. */
const clear = (run) => !run.bosses.length && (!run.rest && Math.abs(run.t - run.legAt - BOSS_TIME + 16) > 18 && run.t - run.legAt < NIGHT_LENGTH - 34);

export function stepHappenings(run, dt) {
  const h = run.hap;
  if (h) {
    steps[h.id]?.(run, h, dt);
    if ((h.t -= dt) > 0 && !run.bosses.length) return;
    // Whoever was not disturbed has gone where they were going.
    if (h.id === "funeral") for (const e of run.enemies) if (e.mourner && e.proc) e.dead = true;
    run.hap = null; run.hapAt = run.t + 80;
    run.events.push({ t: "haps-end", id: h.id });
    return;
  }
  if (run.t < run.hapAt || run.terror || !clear(run)) return;
  if (!run.haps.length) run.haps = run.rng.shuffle(Object.keys(happenings).filter((id) => id !== run.lastHap && !(run.climb && WIDE.includes(id))));
  const id = run.haps.shift();
  run.lastHap = id;
  run.hap = { id, t: happenings[id].lasts, max: happenings[id].lasts, beat: 1.2 };
  starts[id]?.(run, run.hap);
  run.events.push({ t: "hap", id });
}
