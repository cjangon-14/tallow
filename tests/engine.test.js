import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, choose, reroll, closeReliquary, stubsEarned, STEP } from "../js/engine/world.js";
import { weapons, evolutions, charms, enemies, keepers, omens, nights, chandlery, MAX_LEVEL, MAX_WEAPONS, MAX_CHARMS, MAX_ENEMIES, NIGHT_LENGTH } from "../js/engine/data.js";
import { applyUpgrade, canEvolve, drawOffers, openReliquary, recalc, upgradePool, xpNeed } from "../js/engine/upgrades.js";
import { spawnEnemy, hurtEnemy, dropTallow, enemyScale } from "../js/engine/combat.js";
import { botInput, botChoice } from "../js/engine/bot.js";
import { createRng } from "../js/engine/rng.js";
import { createGrid } from "../js/engine/grid.js";

const still = { x: 0, y: 0 };
const quietRun = (opts) => { const r = createRun(opts); r.director.spawnT = r.director.nextScare = r.director.giftT = 1e9; return r; };
const run = (r, seconds, input = still) => { for (let i = 0; i < seconds / STEP; i++) step(r, STEP, input); return r; };
function play(r, until) {
  let input = still, n = 0;
  while (r.status !== "dead" && r.status !== "won" && r.t < until) {
    if (r.status === "levelup") choose(r, botChoice(r));
    else if (r.status === "reliquary") closeReliquary(r);
    else { if (n++ % 8 === 0) input = botInput(r); step(r, STEP, input); }
    r.events.length = 0;
  }
  return r;
}

test("the same seed gives the same night", () => {
  const a = play(createRun({ seed: 42 }), 60), b = play(createRun({ seed: 42 }), 60), c = play(createRun({ seed: 43 }), 60);
  assert.deepEqual([a.kills, a.player.x, a.enemies.length], [b.kills, b.player.x, b.enemies.length]);
  assert.notEqual(a.player.x, c.player.x);
});

test("content tables refer to things that exist", () => {
  for (const [id, w] of Object.entries(weapons)) {
    assert.equal(w.levels.length, MAX_LEVEL, id); assert.equal(w.up.length, MAX_LEVEL, id);
    assert.ok(charms[w.charm], id); assert.equal(evolutions[w.evo].from, id);
  }
  assert.equal(new Set(Object.values(weapons).map((w) => w.charm)).size, Object.keys(charms).length);
  for (const k of Object.values(keepers)) assert.ok(weapons[k.weapon]);
});

test("diagonal movement is no faster, and a bad input cannot break the position", () => {
  const a = run(quietRun(), 1, { x: 1, y: 0 }), b = run(quietRun(), 1, { x: 1, y: 1 });
  assert.ok(Math.abs(a.player.x - Math.hypot(b.player.x, b.player.y)) < 0.01);
  step(a, STEP, { x: NaN, y: 1 }); step(a, STEP, { x: Infinity, y: 0 });
  assert.ok(Number.isFinite(a.player.x) && Number.isFinite(a.player.y));
});

test("the lamp burns down, shrinks the light, and tallow feeds both lamp and level", () => {
  const r = quietRun(), before = r.light;
  run(r, 45);
  assert.ok(r.oil < 10 && r.light < before * 0.75);
  const oil = r.oil;
  dropTallow(r, r.player.x, r.player.y, 3); step(r, STEP);
  assert.ok(r.oil > oil); assert.equal(r.xp, 3);
});

test("levelling pauses the night until a choice is made, and redraws run out", () => {
  const r = quietRun();
  dropTallow(r, 0, 0, xpNeed(1)); step(r, STEP);
  assert.equal(r.status, "levelup"); assert.equal(r.offers.length, 3);
  const t = r.t; step(r, STEP); assert.equal(r.t, t);
  assert.equal(reroll(r), true); assert.equal(reroll(r), false);
  assert.equal(choose(r, 9), false); assert.equal(choose(r, 0), true); assert.equal(r.status, "play");
});

test("offers never repeat, never exceed the slots, and fall back to gifts when all is maxed", () => {
  const r = quietRun({ seed: 3 });
  for (let i = 0; i < 200; i++) {
    const offers = drawOffers(r);
    assert.equal(new Set(offers.map((o) => o.kind + o.id)).size, 3);
    applyUpgrade(r, offers[0]);
    assert.ok(r.weapons.length <= MAX_WEAPONS && r.charms.length <= MAX_CHARMS + r.stats.slots);
    assert.ok(r.weapons.every((w) => w.level <= MAX_LEVEL) && r.charms.every((c) => c.level <= MAX_LEVEL));
  }
  assert.ok(upgradePool(r).length === 0 || drawOffers(r).length === 3);
});

test("a weapon is anointed only at full level with its own charm, and a reliquary does it at once", () => {
  const r = quietRun(), w = r.weapons[0];
  w.level = MAX_LEVEL; assert.equal(canEvolve(r, w), false);
  applyUpgrade(r, { kind: "charm", id: "rope" }); assert.equal(canEvolve(r, w), false);
  applyUpgrade(r, { kind: "charm", id: weapons[w.id].charm }); assert.equal(canEvolve(r, w), true);
  assert.equal(openReliquary(r)[0].kind, "evolve"); assert.equal(w.evolved, "cinderchoir"); assert.equal(canEvolve(r, w), false);
});

test("every weapon, plain and anointed, damages what is near it", () => {
  for (const id of Object.keys(weapons)) for (const evolved of [null, weapons[id].evo]) {
    const r = quietRun({ seed: 8 });
    r.weapons = []; applyUpgrade(r, { kind: "weapon", id }); r.weapons[0].evolved = evolved; recalc(r);
    r.player.hp = r.player.maxHp = 1e6;
    for (let i = 0; i < 12; i++) { const e = spawnEnemy(r, "tub", Math.cos(i) * 85, Math.sin(i) * 85); e.hp = 1e6; }
    run(r, 6, { x: 0.2, y: 0 });
    assert.ok(r.weapons[0].dealt > 60, `${evolved ?? id} dealt ${r.weapons[0].dealt}`);
  }
});

test("overlapping salt does not stack", () => {
  const dealt = (n) => { const r = quietRun(); r.weapons[0].t = 1e9; const e = spawnEnemy(r, "tub", 300, 0); e.hp = 1e6; e.stun = 99; for (let i = 0; i < n; i++) r.zones.push({ kind: "salt", x: 300, y: 0, r: 60, life: 3, max: 3, dps: 40, tick: 0, w: r.weapons[0] }); run(r, 2); return r.weapons[0].dealt; };
  assert.ok(Math.abs(dealt(4) - dealt(1)) < 21);
});

test("Stillfolk hold in the light and run in the dark", () => {
  const r = quietRun(); r.weapons[0].t = 1e9;
  const near = spawnEnemy(r, "still", 120, 0), far = spawnEnemy(r, "still", -400, 0);
  run(r, 0.5);
  assert.equal(near.x, 120); assert.ok(far.x > -360);
  r.gutter = 1; run(r, 0.5); assert.ok(near.x < 100);
});

test("a hush stops them, a snuffer steals oil, a procession ignores you until touched", () => {
  const r = quietRun(); r.weapons[0].t = 1e9;
  const k = spawnEnemy(r, "kneeler", 300, 0); r.hush = 6; run(r, 1); assert.equal(k.x, 300);
  r.hush = 0; const oil = r.oil; spawnEnemy(r, "snuffer", 5, 0); step(r, STEP); assert.ok(r.oil < oil - 15);
  const p = spawnEnemy(r, "kneeler", 0, 300, { proc: { x: 1, y: 0 } }); run(r, 1); assert.ok(p.x > 40 && Math.abs(p.y - 300) < 1);
  hurtEnemy(r, p, 1); assert.equal(p.proc, null);
});

/** One enemy beside the player, stepped until its blow lands. */
function duel(type, dist, act) {
  const run = quietRun({ seed: 3 }); run.weapons = [];
  const e = spawnEnemy(run, type, dist, 0); e.cd = 0;
  const seen = [];
  for (let i = 0; i < 150; i++) { act?.(run, e, i); step(run, STEP, { x: 0, y: 0 }); seen.push(...run.events.filter((v) => v.x === undefined || v.by === undefined || v.by === type).map((v) => v.t)); run.events.length = 0; run.enemies = run.enemies.filter((o) => o === e); if (seen.includes("hurt")) break; }
  return { run, e, seen };
}

test("every attack winds up first, lands if you stand still, and is called off if the attacker is stopped", () => {
  for (const [type, dist, sign] of [["kneeler", 55, "breath"], ["snuffer", 60, "clamp"], ["tub", 70, "slam"], ["chorister", 70, "snap"], ["weeper", 150, "spit"], ["blister", 40, "pop"]]) {
    let wound = 0;
    const { seen } = duel(type, dist, (run, e) => { if (e.state === "wind") wound++; });
    assert.ok(wound >= 20, `${type} gives at least a third of a second of warning`);
    assert.ok(seen.includes(sign) && seen.includes("hurt"), `${type} lands: ${seen}`);
    const stopped = duel(type, dist, (run, e) => { if (e.state === "wind") e.stun = 9; });
    assert.ok(!stopped.seen.includes(sign) && !stopped.seen.includes("hurt"), `${type} is called off`);
  }
});

test("a Pallbearer runs you down, a Candlewife calls three Kneelers, and Underfolk are only reachable above ground", () => {
  let { seen } = duel("bearer", 160); assert.ok(seen.includes("hurt"));
  let r = quietRun({ seed: 5 }); r.weapons = []; const w = spawnEnemy(r, "wife", 200, 0); w.cd = 0; r.player.hp = r.player.maxHp = 1e6;
  run(r, 1.6); assert.equal(r.enemies.filter((e) => e.type === "kneeler").length, 3);
  r = quietRun({ seed: 5 }); r.weapons = []; r.player.hp = r.player.maxHp = 1e6; const u = spawnEnemy(r, "under", 150, 0);
  step(r, STEP); hurtEnemy(r, u, 10); assert.ok(u.hidden && u.hp === u.maxHp, "safe below");
  let up = false; for (let i = 0; i < 400 && !up; i++) { step(r, STEP); up = u.state === "up"; }
  assert.ok(up && !u.hidden && r.player.hp < 1e6); hurtEnemy(r, u, 10); assert.ok(u.hp < u.maxHp);
});

test("a Blister put down early hurts the others and not you", () => {
  const r = quietRun(); r.weapons = []; const b = spawnEnemy(r, "blister", 60, 0), k = spawnEnemy(r, "tub", 90, 0), hp = r.player.hp;
  step(r, STEP); hurtEnemy(r, b, 1e6); assert.ok(k.hp < k.maxHp); run(r, 0.1); assert.ok(r.player.hp >= hp);
});

test("the new charms do what they say, and the Second Drawer holds one more", () => {
  const r = quietRun(), base = { ...r.stats };
  for (const id of ["tin", "shroud", "eye", "prayer"]) applyUpgrade(r, { kind: "charm", id });
  assert.ok(r.stats.oilDrain < base.oilDrain && r.stats.taken < 1 && r.stats.crit > 0 && r.stats.xp > 1);
  const full = (meta) => { const q = quietRun({ meta }); for (const id of Object.keys(charms).slice(0, MAX_CHARMS)) applyUpgrade(q, { kind: "charm", id }); return upgradePool(q).some((o) => o.kind === "charm" && o.level === 1); };
  assert.equal(full({}), false); assert.equal(full({ drawer: 1 }), true);
});

test("damage respects the moment of mercy, relight works once, then the run ends", () => {
  const r = quietRun({ meta: { relight: 1 } });
  r.hurtPlayer(10, "tub"); r.hurtPlayer(10, "tub"); assert.equal(r.player.hp, r.player.maxHp - 10);
  r.player.hurtT = 0; r.hurtPlayer(9999, "tub"); step(r, STEP); assert.equal(r.status, "play"); assert.ok(r.player.hp > 0);
  r.player.hurtT = 0; r.hurtPlayer(9999, "tub"); step(r, STEP); assert.equal(r.status, "dead"); assert.equal(r.by, "tub");
});

test("bosses arrive on time and killing Mother Render wins", () => {
  const r = quietRun(); r.player.hp = r.player.maxHp = 1e6; r.t = NIGHT_LENGTH - 0.01; r.director.deacon = true; r.plan.elites = [];
  step(r, STEP);
  const boss = r.bosses[0]; assert.equal(boss.type, "render");
  hurtEnemy(r, boss, 1e9); step(r, STEP);
  assert.equal(r.status, "won"); assert.ok(stubsEarned(r) > 40);
});

test("the crowd and the tallow on the ground stay within their limits", () => {
  const r = quietRun();
  for (let i = 0; i < 900; i++) { spawnEnemy(r, "chorister", 500 + i, 0); dropTallow(r, 900, i * 30, 1); }
  assert.ok(r.enemies.length <= MAX_ENEMIES); assert.ok(r.drops.length <= 260);
  assert.equal(r.drops.reduce((a, d) => a + d.v, 0), 900);
});

test("later nights are harder and permanent upgrades help", () => {
  assert.ok(enemyScale(createRun({ night: 2 })) > enemyScale(createRun({ night: 0 })));
  const all = Object.fromEntries(Object.entries(chandlery).map(([id, c]) => [id, c.max]));
  const plain = createRun().stats, best = createRun({ meta: all }).stats;
  assert.ok(best.hp > plain.hp && best.damage > plain.damage && best.light > plain.light && best.oilDrain < plain.oilDrain && best.oilDrain > 0);
});

test("every keeper, omen and night can be played for two minutes without a bad number", () => {
  const ids = Object.keys(omens);
  ids.forEach((omen, i) => {
    const r = play(createRun({ seed: 20 + i, omen, keeper: Object.keys(keepers)[i % 3], night: i % nights.length }), 120);
    for (const e of r.enemies) assert.ok(Number.isFinite(e.x) && Number.isFinite(e.hp) && enemies[e.type], omen);
    assert.ok(Number.isFinite(r.player.x) && Number.isFinite(r.oil) && Number.isFinite(r.light), omen);
  });
});

test("random stays in range and the grid finds exactly what is near", () => {
  const rng = createRng(1); for (let i = 0; i < 1000; i++) { const v = rng.next(); assert.ok(v >= 0 && v < 1); }
  const pts = Array.from({ length: 400 }, () => ({ x: rng.range(-900, 900), y: rng.range(-900, 900) })), g = createGrid(); g.rebuild(pts);
  const found = new Set(); let calls = 0; g.near(30, -40, 200, (p) => { calls++; found.add(p); });
  assert.equal(calls, found.size);
  for (const p of pts) if (Math.hypot(p.x - 30, p.y + 40) < 200) assert.ok(found.has(p));
});
