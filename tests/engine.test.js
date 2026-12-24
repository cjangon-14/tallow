/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import { swarmTarget } from "../js/engine/director.js";
import test from "node:test";
import assert from "node:assert/strict";
import { goals, reach, unlocked, goalFor } from "../js/goals.js";
import { createRun, step, choose, reroll, closeReliquary, stubsEarned, answer, stayOut, choosePath, STEP } from "../js/engine/world.js";
import { weapons, evolutions, charms, enemies, keepers, omens, nights, chandlery, MAX_LEVEL, FULL, MAX_WEAPONS, MAX_CHARMS, MAX_ENEMIES, NIGHT_LENGTH, BOSS_TIME } from "../js/engine/data.js";
import { applyUpgrade, canEvolve, drawOffers, keepRelics, openReliquary, recalc, upgradePool, xpNeed } from "../js/engine/upgrades.js";
import { spawnEnemy, hurtEnemy, dropTallow, enemyScale, drop } from "../js/engine/combat.js";
import { botInput, botChoice, botAnswer } from "../js/engine/bot.js";
import { relics, rarities, RANKS, rollRelic, passingBy } from "../js/engine/relics.js";
import { places, placeIds, featuresIn, inPool, grate, WADE } from "../js/engine/places.js";
import { useSkill } from "../js/engine/skills.js";
import { happenings } from "../js/engine/happenings.js";
import { dayNumber, dateOf, dailyNight, resultOf, keepDaily, settleDaily, playedDaily, shareText } from "../js/daily.js";
import { pages, TOTAL, record, cleanSeen, foundAll } from "../js/register.js";
import { createGuide, lessons, lessonIds, basics } from "../js/guide.js";
import { mergeSave } from "../js/store.js";
import { lands } from "../js/render/places.js";
import { iconIds } from "../js/icons.js";
import { plot, MAP_RANGE } from "../js/render/minimap.js";
import { createRng } from "../js/engine/rng.js";
import { createGrid } from "../js/engine/grid.js";

const still = { x: 0, y: 0 };
const quietRun = (opts) => { const r = createRun({ place: "yard", ...opts }); r.director.spawnT = r.director.nextScare = r.director.giftT = r.terrorAt = 1e9; return r; };
const run = (r, seconds, input = still) => { for (let i = 0; i < seconds / STEP; i++) step(r, STEP, input); return r; };
function play(r, until) {
  let input = still, n = 0;
  while (r.status !== "dead" && r.status !== "won" && r.t < until) {
    if (r.status !== "play") botAnswer(r);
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
  assert.equal(new Set(Object.values(weapons).map((w) => w.charm)).size, Object.values(charms).filter((c) => !c.lock).length);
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
    assert.ok(r.weapons.length <= MAX_WEAPONS && r.charms.length <= MAX_CHARMS + r.stats.slots + r.weapons.filter((w) => w.evolved || w.level >= MAX_LEVEL).length);
    assert.ok(r.weapons.every((w) => w.level <= (w.evolved ? FULL : MAX_LEVEL)) && r.charms.every((c) => c.level <= MAX_LEVEL));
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

test("a crowned enemy's chest offers three different relics, and two of them are kept", () => {
  for (let seed = 1; seed < 60; seed++) {
    const r = quietRun({ seed }); r.reward = openReliquary(r); r.status = "reliquary"; const ids = r.reward.map((o) => o.id), arms = r.weapons.length;
    assert.equal(new Set(ids).size, 3); assert.ok(r.reward.every((o) => o.kind === "relic")); assert.equal(r.keep, 2); assert.equal(r.relics.length, 0, "nothing is taken before it is chosen");
    for (const bad of [[], [0], [1, 1], [0, 3], [0, 1, 2], [NaN, 0]]) assert.equal(keepRelics(r, bad), false);
    closeReliquary(r); assert.equal(r.status, "reliquary", "it cannot be walked away from");
    assert.equal(keepRelics(r, [2, 0]), true); assert.deepEqual(r.relics.map((x) => x.id), [ids[2], ids[0]]);
    assert.equal(r.status, "play"); assert.equal(r.keep, 0); assert.equal(r.weapons.length, arms); assert.equal(keepRelics(r, [0, 1]), false);
  }
});

test("a weapon that evolves in a chest takes the place of one relic, and a boss's chest gives all three", () => {
  const ripe = () => { const r = quietRun(), w = r.weapons[0]; w.level = MAX_LEVEL; applyUpgrade(r, { kind: "charm", id: weapons[w.id].charm }); return r; };
  let r = ripe(); r.reward = openReliquary(r); r.status = "reliquary"; const kept = r.reward[1].id;
  assert.equal(r.keep, 1); assert.equal(r.reward.length, 4); assert.equal(keepRelics(r, [0, 1]), false); assert.equal(keepRelics(r, [0]), true); assert.deepEqual(r.relics.map((x) => x.id), [kept]);
  r = quietRun(); r.reward = openReliquary(r, "boss"); r.status = "reliquary";
  assert.equal(r.keep, 0); assert.equal(r.relics.length, 3); assert.ok(r.relics.every((x) => ["epic", "legendary"].includes(relics[x.id].rarity))); closeReliquary(r); assert.equal(r.status, "play");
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
  const r = quietRun(); r.player.hp = r.player.maxHp = 1e6; r.t = NIGHT_LENGTH - 0.01; r.director.midBoss = true; r.plan.elites = [];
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

const give = (r, id, n = 1) => applyUpgrade(r, { kind: "relic", id, n });

test("every relic has a known rarity, an icon and an effect on the keeper", () => {
  for (const [id, x] of Object.entries(relics)) {
    assert.ok(rarities[x.rarity] && iconIds.includes(id) && x.text, id);
    const r = quietRun(), before = JSON.stringify([r.stats, r.revives]); give(r, id);
    assert.notEqual(JSON.stringify([r.stats, r.revives]), before, id);
    for (const v of Object.values(r.stats)) assert.ok(Number.isFinite(v), id);
  }
  for (const rank of RANKS) assert.ok(Object.values(relics).some((x) => x.rarity === rank));
});

test("chests: commons are common, bosses never give them, luck helps, and one-offs never repeat", () => {
  const r = quietRun(), tally = (source) => { const c = {}; for (let i = 0; i < 6000; i++) { const k = relics[rollRelic(r, source).id].rarity; c[k] = (c[k] ?? 0) + 1; } return c; };
  const box = tally("poorbox"), boss = tally("boss");
  assert.ok(box.common > box.rare && box.rare > box.epic && box.epic > box.legendary && box.legendary > 0);
  assert.ok(!boss.common && !boss.rare && boss.legendary > 0);
  give(r, "toe", 4); assert.ok(tally("poorbox").legendary > box.legendary);
  for (const id of Object.keys(relics)) if (relics[id].one) give(r, id);
  for (let i = 0; i < 800; i++) { const f = rollRelic(r, "boss"); assert.ok(!relics[f.id].one); assert.equal(f.n, 2, "Grave Robber's Hands finds two"); }
});

test("a poor box opens when it is reached, and a watched one wakes its guards", () => {
  for (const v of [0, 1]) {
    const r = quietRun(); r.weapons = []; r.drops.push({ kind: "poorbox", x: 4, y: 0, px: 4, py: 0, v, age: 0, pull: 0 }); step(r, STEP);
    assert.equal(r.status, "reliquary"); assert.equal(r.reward.length, 1); assert.equal(r.relics.length, 1);
    assert.equal(r.enemies.length > 0, !!v); closeReliquary(r); assert.equal(r.status, "play");
  }
  const r = quietRun(); r.weapons = []; r.plan.elites = []; r.player.hp = r.player.maxHp = 1e6; let heard = 0;
  step(r, STEP); const boxes = () => r.drops.filter((d) => d.kind === "poorbox"), first = boxes(); assert.equal(first.length, 4, "several at once");
  assert.ok(first.every((b) => Math.hypot(b.x, b.y) > r.light), "out in the dark");
  for (let i = 0; i < 150 / STEP; i++) { r.status = "play"; step(r, STEP); heard += r.events.filter((e) => e.t === "box").length; r.events.length = 0; }
  assert.equal(heard, 1); assert.equal(boxes().length, 5, "and never more than five");
  r.player.x = r.player.px = 9000; for (let i = 0; i < 2 / STEP; i++) { r.status = "play"; step(r, STEP); }
  assert.equal(boxes().length, 5); assert.ok(boxes().every((b) => Math.hypot(b.x - r.player.x, b.y - r.player.y) < 2000), "none stranded");
});

test("the relics that change the rules do what they say", () => {
  let r = quietRun(); const w = r.weapons[0]; give(r, "hook"); let e = spawnEnemy(r, "tub", 60, 0); e.hp = e.maxHp * 0.105; hurtEnemy(r, e, e.maxHp * 0.01, 0, 0, w); assert.ok(e.dead);
  const b = spawnEnemy(r, "deacon", 60, 0); b.hp = b.maxHp * 0.05; hurtEnemy(r, b, 1, 0, 0, w); assert.ok(!b.dead);
  r = quietRun(); r.weapons = []; give(r, "thorns"); give(r, "watch"); e = spawnEnemy(r, "tub", 70, 0); step(r, STEP); r.hurtPlayer(5, "kneeler"); assert.ok(e.hp < e.maxHp && e.stun > 0.5);
  r = quietRun(); give(r, "heart"); r.player.hp = -1; step(r, STEP); assert.ok(r.status === "play" && r.player.hp > 0);
  r = quietRun(); give(r, "drinker"); const hit = (oil) => { r.oil = oil; const x = spawnEnemy(r, "tub", 90, 0); hurtEnemy(r, x, 10, 0, 0, r.weapons[0]); return x.maxHp - x.hp; }; assert.ok(hit(0) > hit(r.stats.oilMax) * 1.7);
  r = quietRun(); give(r, "thumb"); give(r, "choir"); r.stats.thumb = 1; for (let i = 0; i < 300; i++) spawnEnemy(r, "chorister", 60 + (i % 20), i / 10); r.grid.rebuild(r.enemies); hurtEnemy(r, r.enemies[0], 1e6); assert.ok(r.kills > 0 && r.chain === 0);
  const poor = quietRun(), rich = quietRun(); poor.t = rich.t = 400; give(rich, "purse", 3); assert.ok(stubsEarned(rich) > stubsEarned(poor));
});

test("the map keeps what is near in place and holds what is far at the edge", () => {
  const near = plot(100, -50), far = plot(5000, 0), rim = plot(MAP_RANGE, 0);
  assert.ok(!near.out && near.x > 0 && near.y < 0); assert.ok(far.out && Math.abs(far.x - rim.x) < 1e-9);
});

test("every place can come up, is drawn, and never starts you in trouble", () => {
  assert.deepEqual([...new Set([0, 1, 2, 3, 4, 5].map((seed) => createRun({ seed }).place))].sort(), [...placeIds].sort());
  for (const id of placeIds) {
    assert.ok(lands[id] && places[id].text);
    if (lands[id].props) for (const k of lands[id].kinds) assert.ok(!k || k === "effigy" || lands[id].props[k], k);
    if (lands[id].flats) for (const k of lands[id].flat) assert.ok(!k || lands[id].flats[k], k);
    for (let seed = 0; seed < 60; seed++) {
      const r = createRun({ seed, place: id }), all = featuresIn(r, -900, -900, 900, 900);
      assert.equal(all.length > 4, id !== "yard"); assert.ok(all.every((f) => Math.hypot(f.x, f.y) > f.r + 60));
      assert.deepEqual(featuresIn(r, -900, -900, 900, 900), all);
    }
  }
});

test("deep water slows you and them; a grate warns, then burns both", () => {
  let r = quietRun({ place: "fen" }); r.weapons = []; const f = featuresIn(r, -900, -900, 900, 900)[0], p = r.player, go = { x: 1, y: 0 };
  step(r, STEP, go); const dry = p.x - p.px; p.x = f.x; p.y = f.y; r.nearT = 0; step(r, STEP, go); step(r, STEP, go);
  assert.ok(r.wading && Math.abs((p.x - p.px) / dry - WADE) < 0.01);
  const e = spawnEnemy(r, "kneeler", f.x + 5, f.y), u = spawnEnemy(r, "under", f.x - 5, f.y); run(r, 0.2); assert.ok(e.wet && !u.wet && !inPool(f, f.x + f.r + 1, f.y));
  r = quietRun({ place: "works" }); r.weapons = []; const v = featuresIn(r, -900, -900, 900, 900)[0]; r.player.x = v.x; r.player.y = v.y; r.player.hp = r.player.maxHp = 1e5; const t = spawnEnemy(r, "tub", v.x + 8, v.y); t.stun = 99;
  let hurt = 0, warned = false; for (let i = 0; i < 9 / STEP; i++) { const { glow, burn } = grate(v, r.clock); if (glow > 0.5 && !burn) warned = true; r.events.length = 0; step(r, STEP); if (r.events.some((x) => x.t === "hurt" && x.by === "vent")) { hurt++; assert.ok(grate(v, r.clock).burn > 0); } }
  assert.ok(warned && hurt > 0 && t.hp < t.maxHp);
});

test("each place always brings its own, and nobody else's", () => {
  for (const id of placeIds) for (let seed = 0; seed < 80; seed++) {
    const types = createRun({ seed, place: id }).plan.joins.map((j) => j.type);
    assert.equal(new Set(types).size, 6); assert.ok(types.every((t) => enemies[t]));
    for (const other of placeIds) for (const t of places[other].own) assert.equal(types.includes(t), other === id, t);
    assert.ok(places[id].own.includes(types[1]));
  }
});

test("the ones that belong to a place attack in their own way", () => {
  for (const [type, dist, sign] of [["saint", 150, "slam"], ["drowned", 90, "grab"], ["stilt", 160, "stab"], ["stoker", 90, "breath"], ["melted", 50, "splat"]]) {
    const r = quietRun({ seed: 5 }); r.weapons = []; r.player.hp = r.player.maxHp = 1e6; const e = spawnEnemy(r, type, dist, 0); e.cd = 0; const seen = new Set(); let held = false;
    for (let i = 0; i < 2 / STEP; i++) { step(r, STEP); for (const x of r.events) seen.add(x.t); r.events.length = 0; held ||= r.snag > 0; }
    assert.ok(seen.has(sign) && seen.has("hurt"), type); assert.equal(held, type === "drowned");
    if (type === "melted") { r.zones.length = 0; hurtEnemy(r, e, 1e6); assert.ok(r.zones.some((z) => z.kind === "wax")); }
  }
});

test("each place sends its own boss half way, and it leaves a chest", () => {
  for (const id of placeIds) {
    const r = quietRun({ place: id }); r.player.hp = r.player.maxHp = 1e6; r.plan.elites = []; r.t = BOSS_TIME - 0.01; r.director.boxT = 1e9; step(r, STEP); step(r, STEP);
    assert.deepEqual(r.bosses.map((b) => b.type), [places[id].boss]);
    hurtEnemy(r, r.bosses[0], 1e9); assert.equal(r.drops.filter((d) => d.kind === "reliquary").length, 1);
  }
});

test("the Ferryman ropes, dives and floods; the Overseer lights every grate at once", () => {
  const watch = (place, type, secs, each) => {
    const r = quietRun({ place }); r.weapons = []; r.player.hp = r.player.maxHp = 1e7; const e = spawnEnemy(r, type, 150, 0), seen = new Set();
    for (let i = 0; i < secs / STEP; i++) { step(r, STEP); r.player.hp = 1e7; for (const x of r.events) seen.add(x.state ?? x.t); r.events.length = 0; each(r, e); }
    return seen;
  };
  let hauled = false, wet = false, under = false, lit = false;
  const f = watch("fen", "ferryman", 26, (r, e) => { hauled ||= !!r.pull; wet ||= r.floods.length > 0 && r.near.length > 0; if (e.hidden) { const hp = e.hp; hurtEnemy(r, e, 50); under ||= e.hp === hp; } });
  for (const s of ["wind", "cast", "sink", "gone", "rise", "call", "flood", "net"]) assert.ok(f.has(s), s);
  assert.ok(hauled && wet && under);
  const o = watch("works", "overseer", 20, (r) => { const all = featuresIn(r, -700, -700, 700, 700), u = r.clock - r.stoke; if (u > 1.7 && u < 2.8) lit = all.length > 3 && all.every((v) => grate(v, r.clock).burn > 0); else if (u > 0.2 && u < 1.5) assert.ok(all.every((v) => grate(v, r.clock).glow > 0 && !grate(v, r.clock).burn)); });
  for (const s of ["breath", "stamp", "slam", "stoke", "charge"]) assert.ok(o.has(s), s);
  assert.ok(lit);
});

test("each keeper's skill does its one thing, then has to wait", () => {
  const start = (keeper) => { const r = quietRun({ keeper }); r.weapons = []; r.plan.joins = []; return r; }, go = { x: 0, y: 0, skill: true };
  let r = start("maud"); r.gutter = 2; const e = spawnEnemy(r, "tub", 120, 0); step(r, STEP); step(r, STEP, go);
  assert.ok(e.stun > 1 && e.hp < e.maxHp && r.gutter === 0); assert.ok(!useSkill(r), "still cooling"); r.enemies = []; r.player.hp = r.player.maxHp = 1e6; run(r, 25); assert.ok(useSkill(r), "ready again");
  r = start("crake"); r.player.fx = 1; r.player.fy = 0; const t = spawnEnemy(r, "tub", 90, 5); r.strikes.push({ x: 60, y: 0, r: 200, t: 0.1, dmg: 50, by: "tub" }); const hp = r.player.hp; step(r, STEP, go); run(r, 0.4);
  assert.ok(r.player.x > 200 && t.hp < t.maxHp && r.player.hp === hp && !r.dash);
  r = start("isolde"); const crowd = [0, 1, 2, 3, 4, 5].map((a) => spawnEnemy(r, "chorister", Math.cos(a) * 160, Math.sin(a) * 160)); step(r, STEP, go); r.hostile.push({ x: 60, y: 0, px: 60, py: 0, vx: -100, vy: 0, r: 7, dmg: 9, life: 3, by: "weeper" });
  const full = r.player.hp; run(r, 3.6); assert.ok(crowd.every((c) => Math.hypot(c.x, c.y) > 100)); assert.equal(r.player.hp, full); r.hurtPlayer(5, "deacon"); assert.ok(r.player.hp < full, "a boss still can"); run(r, 1); assert.ok(!r.ward);
  for (const k of Object.values(keepers)) assert.ok(iconIds.includes(k.skill.id) && k.skill.cd > 5 && k.skill.text);
});

test("the daily night is the same for everyone, changes every day, and counts once", () => {
  assert.equal(dayNumber(new Date(2026, 11, 23, 23, 59)), 1); assert.equal(dayNumber(new Date(2026, 11, 24, 0, 1)), 2); assert.equal(dayNumber(new Date(2027, 0, 1)), 10); assert.equal(dateOf(10), "1 January 2027");
  assert.deepEqual(dailyNight(7), dailyNight(7));
  // The first six nights only knew three places. From the seventh there are four, and nothing before it changes.
  for (const d of [1, 4]) assert.deepEqual(new Set([d, d + 1, d + 2].map((x) => dailyNight(x).place)), new Set(["yard", "fen", "works"]));
  for (const d of [7, 11]) assert.equal(new Set([d, d + 1, d + 2, d + 3].map((x) => dailyNight(x).place)).size, 4);
  // The fair came on the fifteenth.
  for (let d = 15; d < 60; d += 5) assert.equal(new Set([0, 1, 2, 3, 4].map((i) => dailyNight(d + i).place)).size, 5);
  assert.equal(new Set(Array.from({ length: 40 }, (_, i) => dailyNight(i + 1).keeper)).size, 4);
  assert.deepEqual([1, 2].map((d) => dailyNight(d).keeper).filter((k) => k === "ashe"), [], "nights before she came do not change");
  const store = mergeSave({}), day = (n, score) => ({ day: n, score, t: 100, kills: 5, bosses: 0, won: false });
  assert.ok(keepDaily(store, day(4, 100))); assert.ok(!keepDaily(store, day(4, 900))); assert.equal(playedDaily(store, 4).score, 100);
  keepDaily(store, day(5, 50)); assert.equal(store.daily.streak, 2); keepDaily(store, day(9, 70)); assert.equal(store.daily.streak, 1); assert.equal(store.daily.best, 100);
  settleDaily(store, day(9, 400)); assert.equal(playedDaily(store, 9).score, 400); assert.equal(store.daily.best, 400); assert.equal(store.daily.streak, 1); assert.ok(!keepDaily(store, day(9, 999)));
  assert.deepEqual(mergeSave(JSON.parse(JSON.stringify(store))).daily, store.daily); assert.deepEqual(mergeSave({ daily: { nights: [{ day: "x" }, null], streak: -2 } }).daily, { streak: 0, best: 0, nights: [] });
  const r = createRun({ seed: 1 }); r.t = 372; r.kills = 1204; r.status = "dead"; r.bossKills = ["deacon"]; const s = shareText(resultOf(r, 3), "https://example.test/");
  assert.match(s, /daily night 3\n/); assert.equal((s.match(/🕯️/gu) ?? []).length, 6); assert.match(s, /Lasted 6:12/); assert.match(s, /1,204 killed, 1 of 2/);
  const lost = resultOf(r, 3).score; r.status = "won"; r.t = 520; assert.ok(resultOf(r, 3).score > lost + 2000);
});

test("the register holds everything there is, and pays for each new entry once", () => {
  const ids = pages.flatMap((p) => Object.keys(p.lines));
  for (const id of [...Object.keys(enemies), ...Object.keys(relics), ...Object.keys(evolutions), ...Object.keys(places)]) assert.ok(ids.includes(id), id);
  assert.equal(new Set(ids).size, TOTAL); assert.ok(pages.every((p) => Object.values(p.lines).every((l) => l.length > 5)));
  const seen = {}, r = quietRun({ place: "fen" }); r.weapons[0].evolved = "cinderchoir"; r.relics.push({ id: "toe", n: 2 }); hurtEnemy(r, spawnEnemy(r, "drowned", 50, 0), 1e6);
  assert.deepEqual(record(seen, r).sort(), ["cinderchoir", "drowned", "fen", "toe"]); assert.deepEqual(record(seen, r), []); assert.equal(seen.toe, 4); assert.equal(foundAll(seen), 4);
  assert.deepEqual(cleanSeen({ ...seen, nonsense: 4, molar: -1, kneeler: "many" }), seen);
});

test("a grave, a bell and a shrine each give something and take something", () => {
  const at = (kind, opts) => { const r = quietRun(opts); step(r, STEP); r.weapons = []; assert.deepEqual(r.sites.map((s) => s.kind).sort(), ["bell", "grave", "shrine"]); assert.ok(r.sites.every((s) => Math.hypot(s.x, s.y) > 400)); const s = r.sites.find((x) => x.kind === kind); r.player.x = s.x; r.player.y = s.y + 10; r.enemies = []; return [r, s]; };
  let [r, s] = at("shrine"); run(r, 1); assert.ok(!s.used && s.k > 0.4); run(r, 1.2);
  assert.equal(r.status, "levelup"); assert.equal(r.level, 2); assert.ok(r.player.hp < r.player.maxHp * 0.7); assert.equal(r.deeds.shrine, 1);
  [r, s] = at("shrine"); r.player.hp = 20; run(r, 4); assert.ok(!s.used && r.player.hp > 0, "it never kills you");
  [r, s] = at("bell"); r.oil = 10; const e = spawnEnemy(r, "tub", s.x + 200, s.y); run(r, 2.45); assert.ok(s.used && e.stun > 2 && r.oil > 95); const n = r.enemies.length; run(r, 4.2); assert.ok(r.enemies.length > n + 10, "then they come");
  const got = new Set(); for (let seed = 1; seed < 14; seed++) { [r, s] = at("grave", { seed }); run(r, 3.05); assert.ok(s.used); if (r.status === "reliquary") { got.add("relic"); assert.equal(r.relics.length, 1); } else { got.add("fight"); assert.ok(r.enemies.some((x) => x.elite)); } } assert.equal(got.size, 2);
  r.status = "play"; r.enemies = []; r.player.hp = r.player.maxHp = 1e9; s.used = 130; r.player.x += 900; step(r, STEP); assert.equal(r.sites.length, 3); assert.ok(r.sites.filter((x) => x.kind === "grave").every((x) => !x.used), "another one turns up elsewhere");
});

test("a cursed chest shows both sides, can be refused, and never offers the same thing twice", () => {
  const r = quietRun(), curse = () => { r.drops.push(drop("cursebox", r.player.x, r.player.y, 0)); step(r, STEP); };
  curse(); assert.equal(r.status, "bargain"); assert.ok(relics[r.bargain].cost); assert.equal(r.relics.length, 0); answer(r, false); assert.equal(r.status, "play"); assert.equal(r.relics.length, 0);
  const cursed = Object.keys(relics).filter((id) => relics[id].rarity === "cursed"), base = { ...r.stats };
  for (let i = 0; i < cursed.length; i++) { curse(); assert.ok(answer(r, true)); }
  assert.deepEqual(r.relics.map((x) => x.id).sort(), cursed.sort()); assert.equal(r.deeds.curses, cursed.length);
  assert.ok(r.stats.damage > base.damage && r.stats.oilDrain > base.oilDrain * 1.9 && r.stats.hp < base.hp && r.stats.light < base.light && r.stats.taken > 1.3 && r.stats.swarm > 1.3 && r.stats.fever > 1);
  curse(); assert.equal(r.status, "play", "nothing left to offer");
  for (let s = 0; s < 3000; s++) assert.notEqual(relics[rollRelic(r, ["poorbox", "crowned", "boss"][s % 3]).id].rarity, "cursed");
});

test("goals are reached once, and what they unlock only then turns up", () => {
  for (const [id, g] of Object.entries(goals)) assert.ok(g.gives.stubs || keepers[g.gives.keeper]?.goal === id || relics[g.gives.relic]?.lock || charms[g.gives.charm]?.lock, id);
  for (const [id, x] of [...Object.entries(relics), ...Object.entries(charms)]) if (x.lock) assert.ok(goalFor(id), id);
  const store = mergeSave({}), r = quietRun({ keeper: "crake", place: "fen" }); assert.deepEqual(reach(store, r), []);
  r.bossKills = ["ferryman"]; assert.deepEqual(reach(store, r), ["paid"]); assert.deepEqual(reach(store, r), []);
  r.status = "won"; assert.deepEqual(reach(store, r), ["hands"]); assert.deepEqual(store.dawns, ["fen"]); store.dawns.push("yard", "works"); const before = store.stubs; reach(store, r); assert.equal(store.stubs, before + 100);
  assert.deepEqual(unlocked(store.goals).sort(), ["coin", "wick"]); assert.deepEqual(mergeSave(JSON.parse(JSON.stringify(store))).goals.sort(), [...store.goals].sort()); assert.deepEqual(mergeSave({ goals: ["nope", 3], dawns: "x", endless: { t: -4 } }).goals, []);
  const seen = (un) => { const q = quietRun({ unlocked: un }), ids = new Set(); for (let i = 0; i < 6000; i++) ids.add(rollRelic(q, "boss").id); return ids; };
  assert.ok(!seen([]).has("coin") && !seen([]).has("wick")); const open = seen(["coin", "wick"]); assert.ok(open.has("coin") && open.has("wick") && !open.has("mirror"));
  assert.ok(!upgradePool(quietRun()).some((o) => charms[o.id]?.lock)); assert.ok(upgradePool(quietRun({ unlocked: ["penny"] })).some((o) => o.id === "penny"));
  const w = quietRun({ unlocked: ["wick"] }); applyUpgrade(w, { kind: "relic", id: "wick", n: 1 }); w.oil = 1; step(w, STEP); assert.equal(w.oil, 50);
  const c = quietRun(); applyUpgrade(c, { kind: "relic", id: "clapper", n: 1 }); useSkill(c); assert.ok(Math.abs(c.skillT - keepers.maud.skill.cd * 0.8) < 1e-9);
});

test("hints come one at a time, end when the thing is done, and are given once", () => {
  const taught = [], g = createGuide(taught), r = quietRun(), tick = (s, o) => { let line = null; for (let i = 0; i < s * 60; i++) { step(r, STEP, still); line = g.step(r, STEP, o); r.events.length = 0; } return line; };
  r.weapons = []; r.plan.joins = []; r.director.spawnT = 1e9;
  assert.equal(tick(0.5), null); assert.match(tick(1), /WASD/); assert.deepEqual(taught, []);
  for (let i = 0; i < 200; i++) { step(r, STEP, { x: 1, y: 0 }); g.step(r, STEP); } assert.deepEqual(taught, ["move"]); assert.equal(g.current, null);
  r.t = 50; assert.match(tick(1.6, { touch: true }), /round button.*Open the Shutters/); g.hear({ t: "skill" }); tick(3); assert.ok(taught.includes("skill") && g.current !== "skill");
  g.hear({ t: "take", kind: "poorbox" }); assert.ok(taught.includes("box"), "opened before anybody mentioned it"); r.t = 70; tick(6); assert.ok(g.current !== "box");
  const told = []; createGuide(told).hear({ t: "take", kind: "tallow" }); assert.deepEqual(told, [], "walking over some by accident explains nothing");
  const again = createGuide([...lessonIds]); r.player.hp = 5; assert.equal(again.step(r, STEP), null);
  const boss = createGuide([]); spawnEnemy(r, "deacon", 900, 0); assert.equal(boss.step(r, 1), null, "never during a boss");
  const q = quietRun(); q.weapons[0].level = MAX_LEVEL; for (const id of lessonIds) for (const o of [{}, { touch: true, map: true }]) { const l = lessons[id].say(q, o); assert.ok(l.length > 20 && l.length < 175 && !/undefined/.test(l), id); }
  assert.deepEqual(mergeSave({ runs: 4 }).taught, basics); assert.deepEqual(mergeSave({}).taught, []); assert.deepEqual(mergeSave({ runs: 4, taught: ["skill", "x"] }).taught, ["skill"]);
});

test("the first night of all is forgiving, then becomes an ordinary one", () => {
  const a = createRun({ seed: 6, place: "yard", gentle: true }), b = createRun({ seed: 6, place: "yard" });
  const blow = (r, t) => { r.t = t; r.player.hp = 100; r.player.hurtT = 0; r.hurtPlayer(20, "kneeler"); return 100 - r.player.hp; };
  assert.ok(blow(a, 20) < blow(b, 20) * 0.55 && swarmTarget(a) < swarmTarget(b)); assert.equal(blow(a, 241), blow(b, 241)); assert.equal(swarmTarget(a), swarmTarget(b));
  const c = quietRun({ gentle: true }); step(c, STEP); const boxes = c.drops.filter((d) => d.kind === "poorbox"); assert.equal(boxes.length, 4); assert.ok(boxes.some((d) => Math.hypot(d.x, d.y) < 345 && !d.v));
});

test("at level 10 a skill turns into one of two things, once, and each does what it says", () => {
  const with_ = (keeper, path) => { const r = quietRun({ keeper }); r.weapons = []; r.plan.joins = []; r.hapAt = 1e9; r.path = path; step(r, STEP); r.enemies = []; return r; };
  const r = quietRun(); r.level = 9; r.xp = r.need; step(r, STEP); assert.equal(r.status, "levelup"); choose(r, 0); assert.equal(r.status, "path"); assert.ok(!choosePath(r, 5)); assert.ok(choosePath(r, 1)); assert.equal(r.path, "kindle"); assert.ok(!choosePath(r, 0));
  r.xp = r.need; step(r, STEP); choose(r, 0); assert.equal(r.status, "play", "asked only once");
  let q = with_("maud", "linger"); const e = spawnEnemy(q, "tub", 100, 0); q.grid.rebuild(q.enemies); useSkill(q); const hp = e.hp; run(q, 1); assert.ok(e.hp < hp); run(q, 3.5); assert.ok(!q.glow);
  q = with_("maud", "kindle"); q.player.hp = 40; q.oil = 20; useSkill(q); assert.equal(q.player.hp, 58); assert.ok(q.oil > 50);
  q = with_("crake", "again"); assert.ok(useSkill(q)); run(q, 0.5); assert.ok(useSkill(q), "a second time"); run(q, 0.5); assert.ok(!useSkill(q)); q = with_("crake", "again"); useSkill(q); run(q, 4.2); assert.ok(!useSkill(q) && q.skillT > 15, "left too long");
  q = with_("crake", "gather"); q.player.hp = 50; for (let i = 0; i < 20; i++) spawnEnemy(q, "tub", 50 + i * 8, i % 2 * 10); useSkill(q); run(q, 0.4); assert.ok(q.player.hp >= 68 && q.player.hp <= 71, String(q.player.hp));
  q = with_("isolde", "follow"); useSkill(q); run(q, 1, { x: 1, y: 0 }); assert.ok(q.ward.x > 100 && Math.abs(q.ward.x - q.player.x) < 5);
  q = with_("isolde", "toll"); useSkill(q); run(q, 3.9); const t = spawnEnemy(q, "tub", 200, 0); run(q, 0.2); assert.ok(!q.ward && t.stun > 1 && t.hp < t.maxHp);
  for (const k of Object.values(keepers)) assert.equal(k.paths.length, 2);
});

test("each night event starts, does its work, ends, and keeps away from bosses", () => {
  const at = (id) => { const r = quietRun(); r.weapons = []; r.plan.joins = []; r.plan.elites = []; r.t = 125; r.haps = [id]; step(r, STEP); assert.equal(r.hap?.id, id); return r; };
  let r = at("fog"); run(r, 3); assert.ok(r.light < r.stats.light * 0.7); run(r, 26); assert.equal(r.hap, null); run(r, 2); assert.ok(r.light > r.stats.light * 0.7);
  r = at("feast"); r.drops.push(drop("tallow", 0, 0, 1)); const xp = r.xp; step(r, STEP); assert.ok(r.xp - xp > 1.5);
  r = at("rain"); r.player.maxHp = r.player.hp = 1e6; for (let i = 0; i < 30; i++) spawnEnemy(r, "tub", Math.cos(i) * 200, Math.sin(i) * 200, { speed: 0 }); const hurt = r.enemies.reduce((a, e) => a + e.hp, 0); run(r, 12); assert.ok(r.enemies.filter((e) => !e.dead).reduce((a, e) => a + e.hp, 0) < hurt && r.player.hp < 1e6);
  r = at("funeral"); r.player.y += 900; r.player.x += 900; assert.ok(r.enemies.some((e) => e.elite && e.proc)); run(r, 16); assert.ok(!r.enemies.some((e) => e.mourner), "gone if left alone");
  r = at("fog"); spawnEnemy(r, "deacon", 400, 0); step(r, STEP); assert.equal(r.hap, null); r.t = 300; run(r, 1); assert.equal(r.hap, null);
  const seen = new Set(), n = quietRun(); n.weapons = []; n.plan.joins = []; n.plan.elites = []; n.director.midBoss = true; n.player.maxHp = n.player.hp = 1e9; while (n.t < 440) { if (n.status !== "play") botAnswer(n); else step(n, STEP); if (n.hap) seen.add(n.hap.id); } assert.ok(seen.size >= 3, [...seen].join());
  assert.deepEqual(Object.keys(happenings).length, 8);
});

test("what goes past on a chest's reel is real, holds something good, and never touches the night", () => {
  const r = createRun({ seed: 6 }), before = r.rng.state;
  for (const source of ["poorbox", "crowned", "boss"]) for (let i = 0; i < 60; i++) {
    const list = passingBy(r, source, 44), ranks = list.map((id) => relics[id].rarity); assert.equal(list.length, 44); assert.ok(ranks.includes("legendary") && !ranks.includes("cursed")); assert.ok(list.every((id) => !relics[id].lock));
    if (source === "boss") assert.ok(!ranks.includes("common"));
  }
  assert.equal(r.rng.state, before);
});

test("the dead that answer roll call fight their own, cannot be hurt, and lie down when it is over", () => {
  const start = (path = null) => { const r = quietRun({ keeper: "ashe" }); r.weapons = []; r.plan.joins = []; r.hapAt = 1e9; r.path = path; step(r, STEP); r.enemies = []; r.drops = []; return r; };
  let r = start(); for (let i = 0; i < 12; i++) spawnEnemy(r, "chorister", 60 + i * 6, 0); const far = spawnEnemy(r, "tub", 230, 0); r.grid.rebuild(r.enemies);
  assert.ok(useSkill(r)); const called = r.enemies.filter((e) => e.called > 0); assert.equal(called.length, 8); assert.ok(!far.called);
  const hp = called[0].hp; hurtEnemy(r, called[0], 999); assert.equal(called[0].hp, hp, "yours for now");
  run(r, 2); assert.ok(far.hp < far.maxHp || far.dead); assert.ok(called.every((e) => !e.dead)); assert.equal(r.player.hp, r.player.maxHp);
  run(r, 4.5); assert.ok(called.every((e) => e.dead));
  r = start("row"); for (let i = 0; i < 20; i++) spawnEnemy(r, "chorister", 60 + i * 5, 0); r.grid.rebuild(r.enemies); useSkill(r); assert.equal(r.enemies.filter((e) => e.called > 0).length, 14);
  // Nobody to call is not a mistake, and a great one never answers.
  r = start(); const b = spawnEnemy(r, "deacon", 120, 0); r.grid.rebuild(r.enemies); assert.ok(useSkill(r)); assert.ok(!b.called); assert.doesNotThrow(() => run(r, 1));
});

test("paper birds come back, hit harder for whoever they passed, and burn by candlelight", () => {
  const start = () => { const r = quietRun({ keeper: "ashe" }); r.plan.joins = []; r.hapAt = 1e9; r.player.hp = r.player.maxHp = 1e6; step(r, STEP); r.enemies = []; return r; };
  // However many there are and however far off it is, they go to whoever they were thrown at.
  for (const level of [1, 2, 4, 5]) for (const d of [60, 120, 170]) { const r = start(); r.weapons[0].level = level; const e = spawnEnemy(r, "chorister", d, 0); e.hp = e.maxHp = 1e6; for (let i = 0; i < 1.2 / STEP; i++) { e.x = d; e.y = 0; e.stun = 1; step(r, STEP, still); } assert.ok(e.hp <= 1e6 - weapons.birds.levels[level - 1].dmg * 2, `level ${level} at ${d}`); }
  let r = start(); const t = spawnEnemy(r, "tub", 120, 0); t.hp = t.maxHp = 1e6; let most = 0, burned = false, lost = 0, was = t.hp;
  for (let i = 0; i < 3 / STEP; i++) { t.x = 120; t.y = 0; step(r, STEP, still); if (t.hp < was) lost = Math.max(lost, was - t.hp); was = t.hp; for (const b of r.shots) most = Math.max(most, b.dmg); }
  assert.ok(most > weapons.birds.levels[0].dmg * 1.1); assert.ok(lost > weapons.birds.levels[0].dmg, "it is hit again on the way home"); assert.ok(r.shots.length < 6, "they do not pile up");
  r = start(); r.path = "candlelight"; spawnEnemy(r, "tub", 120, 0).hp = 1e6; r.grid.rebuild(r.enemies); useSkill(r); assert.ok(r.alight > 7);
  spawnEnemy(r, "tub", 140, 0).hp = 1e6;
  for (let i = 0; i < 3 / STEP; i++) { step(r, STEP, still); burned ||= r.zones.some((z) => z.kind === "ash"); } assert.ok(burned); run(r, 6); assert.ok(r.alight <= 0);
});

test("the schoolmistress cannot be bought, and turns up when her five letters have been read", () => {
  const store = mergeSave({ stubs: 9999 }), r = quietRun({ place: "fen" }); assert.ok(!store.keepers.includes("ashe")); assert.ok(goals[keepers.ashe.goal].gives.keeper === "ashe");
  for (let i = 1; i < 5; i++) store.seen[`leaf-fen-${i}`] = 1; assert.ok(!reach(store, r).includes("letters"));
  store.seen["leaf-fen-5"] = 1; assert.ok(reach(store, r).includes("letters")); assert.ok(store.keepers.includes("ashe")); assert.deepEqual(unlocked(["letters"]), []);
  store.keeper = "ashe"; const back = mergeSave(JSON.parse(JSON.stringify(store))); assert.equal(back.keeper, "ashe"); assert.equal(back.keepers.filter((k) => k === "ashe").length, 1);
  assert.ok(mergeSave({ seen: store.seen }).keepers.includes("ashe"), "read before she could be met"); assert.ok(!mergeSave({ keepers: ["constructor", "toString"] }).keepers.includes("toString"));
});
