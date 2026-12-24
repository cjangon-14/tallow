/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, STEP } from "../js/engine/world.js";
import { spawnEnemy, candleSpots } from "../js/engine/combat.js";
import { weapons, evolutions, charms, second, secondText, FULL, MAX_LEVEL } from "../js/engine/data.js";
import { weaponStats, lookOf, recalc, upgradePool, applyUpgrade } from "../js/engine/upgrades.js";
import { pairs, match } from "../js/engine/pairs.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { arms } from "../js/render/arms.js";
import { iconIds } from "../js/icons.js";

const at = (id, level) => ({ id, level, t: 0, angle: 0, evolved: level > MAX_LEVEL ? weapons[id].evo : null, dealt: 0 });
/** A night with one weapon in it and nobody coming. */
function hold(id, level, seed = 5) {
  const r = createRun({ seed, place: "yard" }), d = r.director;
  d.spawnT = d.nextScare = d.giftT = d.boonT = r.hapAt = 1e9; r.plan.joins = []; r.plan.elites = []; r.sites = [];
  r.weapons = [at(id, level)]; recalc(r); r.stats.crit = 0; r.need = 1e9; r.enemies.length = 0; r.drops.length = 0;
  return r;
}
const put = (r, x, y, hp = 1e6) => { const e = spawnEnemy(r, "tub", x, y); e.hp = e.maxHp = hp; e.speed = 0; return e; };
function go(r, seconds, each) { const seen = []; for (let i = 0; i < seconds / STEP; i++) { r.player.hp = r.player.maxHp; r.t = 60; step(r, STEP, { x: 0, y: 0 }); seen.push(...r.events); r.events.length = 0; each?.(r); } return seen; }

test("every part of every bar has a name, a line and its own drawing", () => {
  for (const [id, w] of Object.entries(weapons)) {
    assert.equal(typeof arms[id], "function", id); assert.ok(iconIds.includes(id), id); assert.ok(iconIds.includes(w.charm), w.charm); assert.ok(charms[w.charm]);
    const names = w.up.slice(1).map((u) => u[0]); assert.equal(new Set(names).size, MAX_LEVEL - 1, id);
    for (const [name, line] of w.up.slice(1)) { assert.ok(name.length <= 22, name); assert.ok(line.length <= 80, line); assert.doesNotMatch(name + line, /[<>&—]/); }
    second.forEach((_, i) => assert.ok(secondText(w.evo, i)?.length > 5, `${w.evo} ${i}`));
    // Two steps are never the same thing with bigger numbers all the way up.
    const kinds = w.levels.map((l) => Object.keys(l).length); assert.ok(kinds.at(-1) > kinds[0], `${id} learns something`);
  }
  assert.deepEqual([lookOf(1), lookOf(2), lookOf(3), lookOf(4), lookOf(5), lookOf(5, "x"), lookOf(10, "x")], [0, 0, 1, 1, 2, 3, 3]);
});

test("the second bar keeps making an evolved weapon stronger, and then stops", () => {
  for (const id of Object.keys(weapons)) {
    const power = (n) => { const s = weaponStats(at(id, n)); return ((s.dmg ?? s.dps) * (s.count ?? s.hops ?? 1)) / (s.cd ?? 1 / s.spin); };
    const plain = weaponStats({ ...at(id, MAX_LEVEL), evolved: weapons[id].evo }); assert.equal(plain, evolutions[weapons[id].evo].stats);
    for (let n = MAX_LEVEL + 1; n <= FULL; n++) assert.notDeepEqual(weaponStats(at(id, n)), weaponStats({ ...at(id, n - 1), evolved: weapons[id].evo }), `${id} ${n}`);
    assert.ok(power(FULL) > power(MAX_LEVEL + 1) * 1.8, id);
  }
  const r = hold("embers", MAX_LEVEL); r.weapons[0].evolved = "cinderchoir";
  for (let n = MAX_LEVEL; n < FULL; n++) { const o = upgradePool(r).find((x) => x.kind === "weapon" && x.id === "embers"); assert.equal(o.level, n + 1); applyUpgrade(r, o); }
  assert.equal(r.weapons[0].level, FULL); assert.ok(!upgradePool(r).some((x) => x.id === "embers"));
});

test("a pair grows once both halves have evolved, and every one of them does more damage for it", () => {
  for (const [id, p] of Object.entries(pairs)) {
    const night = (grown) => {
      const r = hold(p.of[0], MAX_LEVEL); r.weapons.push(at(p.of[1], MAX_LEVEL)); r.weapons.forEach((w) => { w.evolved = null; }); match(r); assert.deepEqual(r.bound, [], id);
      applyUpgrade(r, { kind: "evolve", id: p.of[0] }); assert.deepEqual(r.bound, [], `${id} needs both`); applyUpgrade(r, { kind: "evolve", id: p.of[1] }); assert.deepEqual(r.bound, [id]); match(r);
      assert.equal(r.events.filter((e) => e.t === "bound").length, 1); if (!grown) r.bound = []; r.stats.crit = 0;
      // A crowd that stands where it is put, some of it weak enough to fall.
      for (let i = 0; i < 40; i++) put(r, Math.cos(i * 2.4) * (30 + i * 3), Math.sin(i * 2.4) * (30 + i * 3), i % 2 ? 1e6 : 200);
      go(r, 12, () => { while (r.enemies.length < 40) { const a = r.rng.next() * 6.28, d = r.rng.range(40, 150); put(r, Math.cos(a) * d, Math.sin(a) * d, 200); } });
      assert.ok(r.zones.length < 320 && r.shots.length < 200, id); return r.weapons.reduce((n, w) => n + w.dealt, 0);
    };
    const more = night(true) / night(false); if (process.env.SHOW) console.log(id, more.toFixed(2)); assert.ok(more > 1.02 && more < 1.6, `${id} ${more}`);
  }
});

test("fire and open wounds go on for three seconds and do not pile up", () => {
  for (const [id, level] of [["embers", 3], ["thread", 3]]) {
    const r = hold(id, level), e = put(r, 60, 0); go(r, 1); assert.ok(e.woundT > 0, id); r.weapons = []; r.shots = []; r.weapons = [at("salt", 1)]; r.weapons[0].t = 1e9;
    const before = e.hp, dps = e.wound; go(r, 4); const lost = before - e.hp;
    assert.ok(lost > dps && lost < dps * 3.3, `${id} lost ${lost} at ${dps}`); assert.ok(!(e.woundT > 0));
  }
});

test("bell: the ring is answered, and every third one is enormous", () => {
  const r = hold("bell", 5), e = put(r, 60, 0), rings = go(r, 8, () => { e.x = 60; e.y = 0; }).filter((x) => x.t === "toll");
  assert.ok(rings.length >= 8); const wide = Math.max(...rings.map((x) => x.r)), least = Math.min(...rings.map((x) => x.r)); assert.ok(wide > least * 1.45);
  assert.equal(new Set(rings.map((x) => Math.round(x.r))).size, 3, "plain, answered and enormous");
});

test("spade: swings behind, throws earth, and finishes what is nearly gone", () => {
  const r = hold("spade", 5), front = put(r, 50, 0), back = put(r, -70, 0), weak = put(r, 40, 20); weak.maxHp = 1e7; weak.hp = 1.9e6;
  let clods = 0; go(r, 0.5, () => { clods = Math.max(clods, r.shots.filter((b) => b.kind === "clod").length); });
  assert.ok(front.hp < 1e6 && back.hp < 1e6); assert.ok(weak.dead); assert.ok(clods >= 3);
});

test("candles: a second ring, and what is drawn is what burns", () => {
  const r = hold("candles", 5), w = r.weapons[0], spots = candleSpots(r, w, weaponStats(w)); assert.equal(spots.length, 10);
  const far = spots.map(([x, y]) => Math.hypot(x, y)); assert.ok(Math.max(...far) > Math.min(...far) * 1.5);
  let reach = 0; go(r, 6, () => { reach = Math.max(reach, ...candleSpots(r, w, weaponStats(w)).map(([x, y]) => Math.hypot(x - r.player.x, y - r.player.y))); }); assert.ok(reach > Math.max(...far) * 1.6, "it swings out");
});

test("salt: whoever stands in it is hurt more by everything, and it bursts at the end", () => {
  const r = hold("salt", 5), e = put(r, 30, 0); const seen = go(r, 6, () => { e.x = 30; e.y = 0; }); assert.ok(seen.some((x) => x.t === "saltburst")); assert.equal(e.sore, 0.3);
});

test("nails: pinned, fired behind, and never without end", () => {
  const r = hold("nails", 5), e = put(r, 60, 0); let most = 0, behind = false; go(r, 5, () => { most = Math.max(most, r.shots.length); behind ||= r.shots.some((b) => b.vx * r.player.fx + b.vy * r.player.fy < -100); });
  assert.ok(behind); assert.ok(most < 60); assert.ok(e.hp < 1e6);
});

test("moths and hands bring more of themselves, but only so many", () => {
  for (const id of ["moths", "hands"]) {
    const r = hold(id, FULL); let shots = 0, zones = 0;
    go(r, 6, () => { while (r.enemies.length < 60) put(r, (r.rng.next() - 0.5) * 300, (r.rng.next() - 0.5) * 300, 5); shots = Math.max(shots, r.shots.length); zones = Math.max(zones, r.zones.length); r.drops.length = 0; });
    assert.ok(shots < 100 && zones < 60, `${id} ${shots} ${zones}`);
  }
});

test("hands pull harder in the dark", () => {
  const dealt = (oil) => { const r = hold("hands", 1); put(r, 40, 0); r.oil = r.stats.oilMax * oil; go(r, 8, () => { r.oil = r.stats.oilMax * oil; }); return r.weapons[0].dealt; };
  assert.ok(dealt(0.05) > dealt(1) * 1.7);
});

test("hooks bring back what they catch, and nothing that is too big", () => {
  const r = hold("hooks", 1), e = put(r, 150, 0); go(r, 1.9); assert.ok(Math.hypot(e.x - r.player.x, e.y - r.player.y) < 90, `left at ${e.x}`);
  const q = hold("hooks", 5), big = spawnEnemy(q, "tub", 150, 0); big.hp = big.maxHp = 1e6; big.speed = 0; big.elite = true; let caught = false; const seen = go(q, 3, () => { caught ||= q.shots.some((b) => b.caught?.includes(big)); });
  assert.ok(!caught); assert.ok(big.hp < 1e6); assert.ok(!seen.some((x) => x.t === "thud"), "nothing caught, nothing slammed");
});

test("the wheel turns back at the edge of the light, wherever the keeper goes", () => {
  const r = hold("wheel", FULL), e = put(r, 90, 0); let far = 0; go(r, 8, () => { for (const b of r.shots) far = Math.max(far, Math.hypot(b.x - r.player.x, b.y - r.player.y)); }); assert.ok(far > 100 && far < 330, `${far}`); assert.ok(e.hp < 1e6);
});

test("the rod strikes the strongest, and jumps from there", () => {
  const r = hold("rod", 3); for (let i = 0; i < 6; i++) put(r, 40 + i * 12, 30, 1000); const big = put(r, -90, 0, 90000); r.weapons[0].t = 0;
  const b = go(r, 0.1).find((x) => x.t === "bolt"); assert.ok(b); assert.deepEqual([b.x, b.y].map(Math.round), [Math.round(big.x), Math.round(big.y)]); assert.ok(go(r, 3).some((x) => x.t === "bolt" && x.pts.length > 2));
});

test("traps draw them in, and burst", () => {
  const r = hold("traps", 5); r.zones.length = 0; const e = put(r, 40, 0); let shards = 0; go(r, 4, () => { shards = Math.max(shards, r.shots.filter((b) => b.kind === "shard").length); }); assert.ok(shards >= 7); assert.ok(e.hp < 1e6);
});

test("a night with any weapon in the air is put away and taken up exactly", () => {
  for (const id of Object.keys(weapons)) for (const level of [MAX_LEVEL, FULL - 1]) {
    const r = hold(id, level, 11); for (let i = 0; i < 25; i++) put(r, Math.cos(i * 2.4) * (50 + i * 5), Math.sin(i * 2.4) * (50 + i * 5), 400);
    for (let i = 0; i < 170; i++) { r.player.hp = r.player.maxHp; step(r, STEP, { x: 0.5, y: 0 }); } r.events.length = 0;
    const copy = takeUp(putAway(r)); for (let i = 0; i < 90; i++) { step(r, STEP, { x: 0, y: 1 }); step(copy, STEP, { x: 0, y: 1 }); } assert.equal(putAway(copy), putAway(r), `${id} ${level}`);
  }
});
