/** Things that happen to the whole night at once. Each is announced, lasts a while, and gives as well as takes. */
import { soon, later } from "./later.js";
import { NIGHT_LENGTH, BOSS_TIME } from "./data.js";
import { spawnEnemy, eachInCircle, hurtEnemy, enemyScale, drop } from "./combat.js";

const TAU = Math.PI * 2;
export const happenings = {
  fog: { name: "Fog", text: "Your light is short. They are slow, and somebody has dropped things.", lasts: 28 },
  feast: { name: "The Hungry Minute", text: "More of them, and all of them richer.", lasts: 25 },
  rain: { name: "Hot Tallow", text: "It is falling on everybody. Watch the ground.", lasts: 18 },
  funeral: { name: "A Funeral", text: "Let it pass, or rob the one with the crown.", lasts: 15 },
};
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
};

/** Not while one of the great ones is here, or about to be. */
const clear = (run) => !run.bosses.length && (run.endless ? run.director.bossT > 25 : Math.abs(run.t - BOSS_TIME + 16) > 18 && run.t < NIGHT_LENGTH - 34);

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
  if (run.t < run.hapAt || !clear(run)) return;
  if (!run.haps.length) run.haps = run.rng.shuffle(Object.keys(happenings).filter((id) => id !== run.lastHap));
  const id = run.haps.shift();
  run.lastHap = id;
  run.hap = { id, t: happenings[id].lasts, max: happenings[id].lasts, beat: 1.2 };
  starts[id]?.(run);
  run.events.push({ t: "hap", id });
}
