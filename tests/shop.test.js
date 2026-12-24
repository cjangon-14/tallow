/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, choose, STEP } from "../js/engine/world.js";
import { openBox, waitingToday, along, BOXES, UNDER } from "../js/box.js";
import { chandlery, shelves, wares, panes, trails, kit, KIT_TOP, kitCost, takesOf, spentOn, upgradeCost, keepers } from "../js/engine/data.js";
import { spawnEnemy, hurtEnemy } from "../js/engine/combat.js";
import { useSkill } from "../js/engine/skills.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { mergeSave, toCode, fromCode } from "../js/store.js";
import { goals, reach, nearly } from "../js/goals.js";
import { dailyNight } from "../js/daily.js";
import { iconIds } from "../js/icons.js";

const still = { x: 0, y: 0 };
const quiet = (opts) => { const r = createRun({ place: "yard", ...opts }); r.director.spawnT = r.director.nextScare = r.director.giftT = 1e9; r.plan.joins = []; r.hapAt = 1e9; r.weapons = []; step(r, STEP, still); r.enemies = []; return r; };
const run = (r, s) => { for (let i = 0; i < s / STEP; i++) step(r, STEP, still); return r; };

test("everything bought before the shop was rebuilt is still there, at the same level", () => {
  const old = { coat: 5, coals: 4, glass: 3, reservoir: 2, soles: 1, ledger: 4, dice: 3, hook: 2, bandage: 1, needle: 4, drawer: 1, relight: 1 };
  const s = mergeSave({ stubs: 77, runs: 9, meta: old, keepers: ["maud", "crake"], keeper: "crake" });
  assert.deepEqual(s.meta, old); assert.equal(s.stubs, 77); assert.equal(s.keeper, "crake"); assert.deepEqual([s.tonight, s.panes, s.pane], [[], ["amber"], "amber"]);
});

test("the shop's goods are all drawn, shelved and do something, and returning them pays what they cost", () => {
  const plain = createRun().stats;
  for (const [id, g] of Object.entries(chandlery)) { assert.ok(shelves[g.shelf] && iconIds.includes(g.icon), id); assert.notDeepEqual(createRun({ meta: { [id]: 1 } }).stats, plain, id); }
  for (const [id, w] of Object.entries(wares)) assert.ok(iconIds.includes(w.icon) && w.cost > 0, id);
  assert.equal(spentOn({}), 0); assert.equal(spentOn({ coat: 3 }), upgradeCost("coat", 0) + upgradeCost("coat", 1) + upgradeCost("coat", 2));
});

test("what is packed for a night changes that night, and saves keep only real things", () => {
  const a = createRun({ seed: 4 }), b = createRun({ seed: 4, tonight: ["loaf", "sack", "key", "blessed", "flask", "scales", "supper"] });
  assert.equal(b.player.hp, a.player.hp + 40); assert.equal(b.weapons.length, 2); assert.notEqual(b.weapons[0].id, b.weapons[1].id); assert.ok(b.relics.length === 1); assert.ok(b.revives >= 1 && b.stats.oilDrain < a.stats.oilDrain && b.stats.luck > a.stats.luck && b.stats.swarm > 1);
  for (let seed = 0; seed < 60; seed++) assert.ok(Number.isInteger(createRun({ seed, tonight: ["key"] }).revives));
  const s = mergeSave({ tonight: ["key", "nonsense", "key"], panes: ["blood", "constructor"], pane: "blood" }); assert.deepEqual([s.tonight, s.panes, s.pane], [["key"], ["amber", "blood"], "blood"]);
  assert.equal(mergeSave({ pane: "bone" }).pane, "amber", "not paid for"); const back = fromCode(toCode(s)); assert.deepEqual([back.tonight, back.pane], [["key"], "blood"]); assert.ok(panes.amber.cost === 0);
});

test("the two strongest keepers are earned, never sold, and never sent out on a daily night", () => {
  const store = mergeSave({ stubs: 99999 }), r = createRun({ keeper: "crake", place: "yard", night: 2 });
  r.status = "won"; assert.ok(reach(store, r).includes("dug") && store.keepers.includes("judith")); assert.ok(!goals.dug.done(createRun({ keeper: "crake", place: "yard", night: 2 })));
  assert.equal(nearly("book", store), "0 of 20"); assert.ok(mergeSave({ goals: ["book"] }).keepers.includes("yesterday"), "had already read everything");
  for (let d = 1; d < 400; d++) assert.ok(!keepers[dailyNight(d).keeper].mighty);
});

test("Judith gets back up, some of what she puts down follows her, and her grave swallows the rest", () => {
  let r = quiet({ keeper: "judith" }); assert.equal(r.revives, 2); r.player.hp = -5; step(r, STEP, still); assert.ok(r.status === "play" && r.revives === 1 && r.player.hp > 0);
  r = quiet({ keeper: "judith" }); for (let i = 0; i < 200; i++) hurtEnemy(r, spawnEnemy(r, "chorister", 100, 0), 1e6); const up = r.enemies.filter((e) => e.risen); assert.ok(up.length > 8 && up.length < 45, String(up.length));
  for (const e of up) { e.called = 0; hurtEnemy(r, e, 1e6); } assert.ok(r.enemies.filter((e) => e.risen).length === up.length, "nobody stands up twice");
  r = quiet({ keeper: "judith" }); r.stats.rise = 0; r.path = "feeds"; r.player.hp = 30; const near = [80, 120, 160].map((x) => spawnEnemy(r, "kneeler", x, 0)), far = spawnEnemy(r, "kneeler", 600, 0); r.grid.rebuild(r.enemies); assert.ok(useSkill(r)); run(r, 2); assert.ok(near.every((e) => e.dead) && !far.dead); assert.ok(r.player.hp > 30); run(r, 1.5); assert.equal(r.pit, null);
});

test("Yesterday's lamp never burns down, burns what stands in it, and nothing hurts on one good day", () => {
  let r = quiet({ keeper: "yesterday" }); const e = spawnEnemy(r, "tub", 120, 0); e.speed = 0; run(r, 4); assert.equal(r.oil, r.stats.oilMax); assert.ok(e.hp < e.maxHp);
  r = quiet({ keeper: "yesterday" }); r.path = "golden"; const t = spawnEnemy(r, "tub", 500, 0); t.stun = 99; r.grid.rebuild(r.enemies); useSkill(r); const hp = r.player.hp; r.hurtPlayer(50, "tub"); assert.equal(r.player.hp, hp); run(r, 1); assert.ok(t.hp < t.maxHp);
  const kept = takeUp(putAway(r)); assert.deepEqual(kept.sun, r.sun); run(r, 3.5); assert.equal(r.sun, null); r.player.hurtT = 0; r.hurtPlayer(50, "tub"); assert.ok(r.player.hp < hp);
});

test("what goes in a pocket gives and takes, costs more each time, and is never sold back or carried for nothing", () => {
  const plain = createRun().stats;
  for (const [id, k] of Object.entries(kit)) {
    assert.ok(iconIds.includes(k.icon) && k.takes.length === KIT_TOP - 1, id); assert.ok(kitCost(id, 0) < kitCost(id, 1) && kitCost(id, 1) < kitCost(id, 2), id);
    const [a, b, c] = [1, 2, 3].map((n) => createRun({ carry: [{ id, n }] }).stats); assert.notDeepEqual(a, b, id); assert.notDeepEqual(b, c, id); assert.ok(k.start || JSON.stringify(c) !== JSON.stringify(plain), id); assert.equal(takesOf(id, 3), null);
  }
  const r = createRun({ carry: [{ id: "primer", n: 3 }] }); let picks = 0; for (let i = 0; i < 9 && (step(r, STEP, still), r.status === "levelup"); i++) { choose(r, 0); picks++; } assert.equal(picks, 3);
  const s = mergeSave({ kit: { taper: 2, briar: 99, constructor: 1 }, carry: ["taper", "briar", "rope"], pockets: 7 }); assert.deepEqual([s.kit, s.carry, s.pockets], [{ briar: 3, taper: 2 }, ["taper"], 1]);
  const two = mergeSave({ kit: { taper: 2, briar: 3 }, carry: ["taper", "briar"], pockets: 2 }); assert.deepEqual(fromCode(toCode(two)).carry, ["taper", "briar"]);
});

test("a day has one parish box, a missed day costs nothing, and each full row has something under it", () => {
  const s = mergeSave({}), won = { status: "won", t: 500 };
  assert.equal(openBox(s, { status: "dead", t: 100 }, 5), null); assert.equal(openBox(s, { ...won, practice: true }, 5), null);
  assert.deepEqual(openBox(s, { status: "dead", t: 200 }, 5), { at: 1, stubs: BOXES[0], under: null }); assert.equal(openBox(s, won, 5), null); assert.equal(openBox(s, won, 4), null, "not by turning the clock back a day");
  assert.equal(openBox(s, won, 30).at, 2, "weeks later it is still the second"); for (let d = 31; d < 35; d++) openBox(s, won, d);
  assert.equal(along(s.box, 35), 6); assert.equal(openBox(s, won, 35).under.id, "tithe"); assert.ok(s.panes.includes("tithe")); assert.deepEqual([along(s.box, 35), along(s.box, 36)], [7, 0]);
  const back = mergeSave(JSON.parse(JSON.stringify(s))); assert.ok(back.panes.includes("tithe")); assert.deepEqual(back.box, s.box); assert.ok(!mergeSave({ panes: ["tithe"], box: { last: 3, n: 6 } }).panes.includes("tithe"), "not earned");
  for (const u of UNDER) assert.ok({ pane: panes, trail: trails }[u.kind][u.id].card); assert.ok(waitingToday({ last: 9000, n: 1 }, 40), "a clock that was once wrong");
});
