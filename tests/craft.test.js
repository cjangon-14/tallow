/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, STEP, choose, choosePath } from "../js/engine/world.js";
import { keepers, weapons } from "../js/engine/data.js";
import { spawnEnemy } from "../js/engine/combat.js";
import { useSkill } from "../js/engine/skills.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { STEPS, TOP, COAT, rewards, levelOf, learn, worth, armOf, coatOf, pathsOf, turnedInto } from "../js/engine/craft.js";
import { mergeSave, toCode, fromCode } from "../js/store.js";
import { notes } from "../js/years.js";
import { dailyNight, weeklyNight, weekKey } from "../js/daily.js";

const still = { x: 0, y: 0 };
const quiet = (opts) => { const r = createRun({ place: "yard", ...opts }); r.director.spawnT = r.director.nextScare = r.director.giftT = 1e9; r.plan.joins = []; r.hapAt = r.huntT = r.terrorAt = 1e9; r.weapons = []; step(r, STEP, still); r.enemies = []; r.hostile = []; return r; };
const run = (r, s) => { for (let i = 0; i < s / STEP; i++) step(r, STEP, still); return r; };
const put = (r, x, hp = 1e6) => { const e = spawnEnemy(r, "tub", x, 0); e.hp = e.maxHp = hp; e.speed = 0; r.grid.rebuild(r.enemies); return e; };

test("every keeper has another weapon, a third way for their skill to go, two notes and a coat", () => {
  assert.equal(rewards.length, TOP); for (let i = 1; i < TOP; i++) assert.ok(STEPS[i] > STEPS[i - 1]);
  for (const [id, k] of Object.entries(keepers)) { assert.ok(weapons[k.other] && k.other !== k.weapon, id); assert.ok(k.third.name && k.third.text && !k.paths.some((p) => p.id === k.third.id)); assert.equal(notes[id].length, 2); for (const n of notes[id]) assert.ok(!/[\u2013\u2014]/.test(n)); }
});

test("a keeper learns from a night once, however often it is written down, and is paid for each level", () => {
  const s = mergeSave({}), r = createRun(), paid = {}; r.t = 300; assert.equal(worth(r), 5); assert.deepEqual(learn(s, r, paid), []); learn(s, r, paid); assert.equal(s.craft.maud, 5);
  r.t = 540; r.bossKills = ["a", "b"]; r.status = "won"; assert.deepEqual(learn(s, r, paid), [2]); assert.equal(s.stubs, 40); assert.deepEqual(learn(s, r, paid), []); assert.equal(levelOf(s.craft.maud), 2); assert.equal(s.craft.crake, undefined);
  r.practice = true; assert.equal(worth(r), 0);
});

test("saves keep what was learned, and nothing that was not", () => {
  const s = mergeSave({ craft: { maud: 210, crake: 5, constructor: 9 }, arms: ["maud", "crake", "x"], coats: ["best"], coat: "best" });
  assert.deepEqual([s.craft, s.arms, s.coat], [{ maud: 210, crake: 5 }, ["maud"], "best"]); assert.equal(armOf(s, "maud"), "lens"); assert.equal(armOf(s, "crake"), "spade");
  assert.ok(levelOf(210) >= COAT); assert.deepEqual([coatOf(s, "maud"), coatOf(s, "crake")], ["best", "own"]); assert.deepEqual(fromCode(toCode(s)).craft, s.craft);
  assert.equal(mergeSave({ coats: ["best"], coat: "best" }).coat, "own"); assert.equal(createRun({ arm: "lens" }).weapons[0].id, "lens"); assert.equal(createRun({ arm: "constructor" }).weapons[0].id, "embers");
});

test("scored nights know nothing about it", () => {
  for (const n of [dailyNight(40), weeklyNight(weekKey(40))]) { const r = createRun({ ...n, night: 0, meta: {} }); assert.equal(r.craft, 0); assert.deepEqual(r.carry, []); assert.equal(r.weapons[0].id, keepers[n.keeper].weapon); assert.equal(pathsOf(r).length, 2); }
});

test("a third way opens at level 5, and a second change late in the night at level 10", () => {
  const up = (q, level) => { q.level = level - 1; q.xp = q.need = 1; step(q, STEP, still); assert.equal(q.status, "levelup"); q.xp = 0; choose(q, 0); };
  const r = quiet({ craft: 10 }); up(r, 10); assert.equal(r.status, "path"); assert.equal(pathsOf(r).length, 3); assert.ok(choosePath(r, 2)); assert.equal(r.path, "twice"); run(r, 0.1); assert.equal(r.status, "play");
  up(r, 20); assert.equal(r.status, "path"); assert.deepEqual(pathsOf(r).map((p) => p.id), ["linger", "kindle"]); assert.ok(choosePath(r, 1)); assert.deepEqual(turnedInto(r).map((p) => p.id), ["twice", "kindle"]); run(r, 0.1); assert.equal(r.status, "play");
  assert.equal(takeUp(putAway(r)).also, "kindle"); const low = quiet({ craft: 9 }); low.path = "linger"; up(low, 30); assert.equal(low.status, "play"); assert.equal(pathsOf(quiet({ craft: 4 })).length, 2);
});

test("each third way does what it says", () => {
  const go = (keeper, path) => { const r = quiet({ keeper, craft: 5 }); r.path = path; r.safe = true; return r; };
  let r = go("maud", "twice"), e = put(r, 100); useSkill(r); const once = e.maxHp - e.hp; run(r, 2.2); assert.ok(Math.abs(e.maxHp - e.hp - once * 1.5) < once * 0.1);
  r = go("crake", "slam"); r.player.fx = 1; r.player.fy = 0; e = put(r, 230 + 130); useSkill(r); run(r, 0.6); assert.ok(e.hp < e.maxHp);
  r = go("isolde", "lull"); r.player.hp = 20; r.stats.regen = 0; useSkill(r); run(r, 4.2); assert.ok(r.player.hp > 37 && r.player.hp < 42, String(r.player.hp));
  r = go("ashe", "keptin"); for (let i = 0; i < 12; i++) put(r, 60 + i * 12); useSkill(r); assert.equal(r.enemies.filter((x) => x.called > 0).length, 8); assert.equal(r.enemies.filter((x) => !(x.called > 0) && x.stun >= 3).length, 4);
  const hurt = (path) => { const q = go("judith", path); q.stats.rise = 0; const x = put(q, 235); x.stun = 99; useSkill(q); run(q, 3.4); return x.maxHp - x.hp; }; assert.ok(hurt("lid") > hurt("feeds"));
  r = go("yesterday", "dusk"); e = put(r, 300); useSkill(r); run(r, 4.1); assert.ok(e.stun > 2);
  r = go("tam", "quickhands"); useSkill(r); const t = r.skillT; for (let i = 0; i < 30; i++) r.hostile.push({ x: 10, y: 0, px: 10, py: 0, vx: 0, vy: 0, r: 4, life: 9, dmg: 1, by: "chorister" }); step(r, STEP, still); assert.ok(Math.abs(t - r.skillT - 10) < 0.1, String(t - r.skillT));
});
