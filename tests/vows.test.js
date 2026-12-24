/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stubsEarned, stayOut, STEP } from "../js/engine/world.js";
import { keepers, NIGHT_LENGTH, BOSS_TIME } from "../js/engine/data.js";
import { vows, vowIds, vowPay, heal } from "../js/engine/vows.js";
import { spawnEnemy, hurtEnemy, drop } from "../js/engine/combat.js";
import { drawOffers, applyUpgrade, upgradePool } from "../js/engine/upgrades.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { mergeSave, mark, toCode, fromCode } from "../js/store.js";
import { goals, reach } from "../js/goals.js";
import { dailyNight } from "../js/daily.js";
import { iconIds } from "../js/icons.js";

const still = { x: 0, y: 0 };
const quiet = (opts) => { const r = createRun({ place: "yard", ...opts }); r.director.spawnT = r.director.nextScare = r.director.giftT = 1e9; r.plan.joins = []; r.plan.elites = []; r.hapAt = 1e9; r.weapons = []; step(r, STEP, still); r.enemies = []; return r; };
const go = (r, s) => { for (let i = 0; i < s / STEP; i++) { r.player.hp = r.player.maxHp; step(r, STEP, still); } return r; };

test("a night with nothing sworn is exactly the night it always was, and daily nights have no vows", () => {
  const a = createRun({ seed: 9 }), b = createRun({ seed: 9, vows: [] }); assert.deepEqual(a.stats, b.stats); assert.equal(vowPay(undefined), 0);
  for (let d = 1; d < 30; d++) assert.equal(createRun({ ...dailyNight(d), night: 0, meta: {} }).vows.length, 0);
});

test("every vow is drawn, pays, and all of them can be sworn at once", () => {
  for (const [id, v] of Object.entries(vows)) assert.ok(iconIds.includes(v.icon) && v.pay > 0 && v.name && v.text, id);
  const plain = createRun({ seed: 3 }), all = createRun({ seed: 3, vows: vowIds }); for (const r of [plain, all]) { r.t = 400; r.kills = 3000; }
  assert.equal(stubsEarned(all), Math.floor((400 / 9 + 3000 / 45) * (1 + vowPay(vowIds)))); assert.ok(stubsEarned(all) > stubsEarned(plain) * 2);
});

test("Short Wick burns the lamp down for everybody, even for whoever never needed one", () => {
  for (const keeper of ["maud", "yesterday"]) { const r = quiet({ keeper, vows: ["wick"] }), p = quiet({ keeper }); go(r, 20); go(p, 20); assert.ok(r.oil < p.oil - 20, `${keeper} ${r.oil} ${p.oil}`); }
  const r = quiet({ vows: ["wick"] }); applyUpgrade(r, { kind: "relic", id: "wick", n: 1 }); assert.equal(r.stats.keep, 0);
});

test("No Bread closes every way of getting health back, but not of getting back up", () => {
  const r = quiet({ vows: ["bread"], meta: { bandage: 4, relight: 1 } }); r.player.hp = 40; heal(r, 30); applyUpgrade(r, { kind: "gift", id: "broth" }); assert.equal(r.player.hp, 40);
  r.drops.push(drop("broth", r.player.x, r.player.y)); for (let i = 0; i < 300; i++) step(r, STEP, still); assert.equal(r.player.hp, 40);
  while (upgradePool(r).length) applyUpgrade(r, upgradePool(r)[0]); const left = drawOffers(r); assert.ok(left.length === 2 && left.every((o) => o.id !== "broth"));
  r.player.hp = -1; step(r, STEP, still); assert.ok(r.status === "play" && r.player.hp > 0);
  const p = quiet({}); p.player.hp = 40; heal(p, 30); assert.equal(p.player.hp, 70);
});

test("Restless gets some of them up once, against you, and it is never worth farming", () => {
  const r = quiet({ vows: ["restless"] }); for (let i = 0; i < 300; i++) hurtEnemy(r, spawnEnemy(r, "chorister", 300, 0), 1e6);
  const up = r.enemies.filter((e) => e.again); assert.ok(up.length > 45 && up.length < 110, String(up.length)); assert.ok(up.every((e) => !e.called && !e.dead));
  const xp = r.drops.reduce((a, d) => a + (d.kind === "tallow" ? d.v : 0), 0); for (const e of up) hurtEnemy(r, e, 1e6);
  assert.equal(r.enemies.filter((e) => !e.dead).length, 0); assert.equal(r.drops.reduce((a, d) => a + (d.kind === "tallow" ? d.v : 0), 0), xp);
});

test("Two at Once brings a second great one each time, tougher and with nothing on it", () => {
  for (const place of ["yard", "fen", "works"]) {
    const r = quiet({ vows: ["two"], place }); r.t = BOSS_TIME - 0.1; go(r, 1); assert.equal(r.bosses.length, 1); go(r, 7); assert.equal(r.bosses.length, 2); const [a, b] = r.bosses; assert.ok(a.type !== b.type && b.second && !a.second);
    const chests = () => r.drops.filter((d) => d.kind === "reliquary").length, had = chests(); hurtEnemy(r, b, 1e9); assert.equal(chests(), had); hurtEnemy(r, a, 1e9); assert.equal(chests(), had + 1);
  }
  const r = quiet({ vows: ["two"] }); r.director.midBoss = true; r.t = NIGHT_LENGTH; go(r, 8); assert.deepEqual(r.bosses.length, 2); hurtEnemy(r, r.bosses.find((b) => b.type === "render"), 1e9); step(r, STEP, still); assert.equal(r.status, "won"); assert.ok(stayOut(r)); go(r, 2); assert.equal(r.status, "play");
});

test("a sworn night can be put away and taken up without forgetting what was sworn", () => {
  const r = quiet({ vows: ["two", "wick"] }); r.t = BOSS_TIME - 0.1; go(r, 1); const k = takeUp(putAway(r)); assert.deepEqual(k.vows, ["two", "wick"]); go(r, 7); go(k, 7); assert.deepEqual(k.bosses.map((b) => b.type), r.bosses.map((b) => b.type)); assert.equal(k.bosses.length, 2);
});

test("each keeper keeps their hardest mark, saves clean them, and the goals pay once", () => {
  const s = mergeSave({ runs: 3, wins: 1 }), night = (keeper, v, n = 0) => { const r = createRun({ keeper, vows: v, night: n }); r.status = "won"; return r; };
  assert.equal(mark(s, night("maud", [])), false); assert.ok(mark(s, night("maud", ["wick"]))); assert.ok(!mark(s, night("maud", ["wick"]))); assert.ok(mark(s, night("maud", ["wick"], 1))); assert.ok(mark(s, night("maud", ["wick", "two"]))); assert.ok(!mark(s, night("maud", ["bread"], 2)));
  assert.deepEqual(s.marks.maud, { vows: ["wick", "two"], night: 0 }); assert.deepEqual(fromCode(toCode(s)).marks, s.marks);
  assert.deepEqual(mergeSave({ marks: { maud: { vows: ["x", "wick"], night: 99 }, crake: { vows: [] }, nobody: { vows: ["wick"] }, isolde: 4 } }).marks, { maud: { vows: ["wick"], night: 9 } });
  const all = night("maud", vowIds), got = reach(s, all); assert.ok(["oath", "oaths", "five"].every((id) => got.includes(id))); assert.ok(s.panes.includes("martyr")); assert.ok(!reach(s, all).includes("five"));
  assert.ok(mergeSave(s).panes.includes("martyr")); assert.ok(!mergeSave({ panes: ["martyr"] }).panes.includes("martyr"), "not earned"); assert.ok(!goals.everyone.done(all, s)); for (const id of Object.keys(keepers)) mark(s, night(id, ["many"])); assert.ok(goals.everyone.done(all, s));
});
