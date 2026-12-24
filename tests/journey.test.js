/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stayOut, STEP } from "../js/engine/world.js";
import { nights, bent, enemies, coats, trails, NIGHT_LENGTH, BOSS_TIME } from "../js/engine/data.js";
import { spawnEnemy } from "../js/engine/combat.js";
import { places, placeIds, firstFour, turning, featuresIn } from "../js/engine/places.js";
import { botInput, botAnswer } from "../js/engine/bot.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { goals, reach, grant } from "../js/goals.js";
import { mergeSave } from "../js/store.js";
import { dailyNight, weeklyNight, rushNight, WEEKLY, RUSH } from "../js/daily.js";
import { story } from "../js/story.js";
import { fairIds, leafIds } from "../js/engine/leaves.js";
import * as text from "../js/text.js";

const still = { x: 0, y: 0 };
/** Nobody comes unless they are sent for, and nobody dies. */
const quiet = (o) => { const r = createRun({ seed: 11, ...o }); r.director.spawnT = 1e9; r.plan.joins = []; r.plan.elites = []; r.sites = []; r.weapons = []; r.hapAt = 1e9; r.huntT = 1e9; r.player.maxHp = r.player.hp = 1e9; return r; };
const run = (r, s, each = () => {}, move = () => still) => { for (let i = 0; i < s * 60; i++) { while (botAnswer(r)); r.player.hp = r.player.maxHp = 1e9; step(r, STEP, move(r)); for (const e of r.events) each(e); r.events.length = 0; } };

test("ten nights, each keeping every rule before it and adding one", () => {
  assert.equal(nights.length, 10);
  nights.forEach((n, i) => { assert.equal(n.rules.length, Math.max(0, i - 2)); if (i) { const b = nights[i - 1]; assert.ok(n.hp > b.hp && n.dmg >= b.dmg && n.stubs > b.stubs); assert.deepEqual(n.rules.slice(0, b.rules.length), b.rules); } });
  const crown = (night) => { const r = quiet({ night }); r.plan.elites = [1]; run(r, 2); return r.enemies.filter((e) => e.elite); };
  assert.equal(crown(2).length, 1); const two = crown(3); assert.equal(two.length, 2); assert.equal(two.filter((e) => e.bare).length, 1, "one chest between them");
  assert.ok(createRun({ seed: 1, night: 4 }).huntT < createRun({ seed: 1, night: 3 }).huntT);
  const third = quiet({ night: 8 }); third.t = 359.5; third.director.midBoss = true; run(third, 2); assert.equal(third.bosses.length, 1); assert.notEqual(third.bosses[0].type, places[third.place].boss);
  const plain = quiet({ night: 7 }); plain.t = 359.5; plain.director.midBoss = true; run(plain, 2); assert.equal(plain.bosses.length, 0);
  const last = quiet({ night: 9 }); last.t = NIGHT_LENGTH - 0.5; last.director.midBoss = last.director.extra = true; run(last, 20); assert.ok(last.bosses.length >= 2);
  assert.ok(!bent(createRun({ seed: 1 }), "crowns"));
  assert.equal(mergeSave({ nights: 40 }).nights, 9); assert.equal(mergeSave({ nights: 6 }).nights, 6);
});

test("every boss does something new in the second half of the fight, and not before", () => {
  const extra = { deacon: "embrace", ferryman: "cast", headmaster: "write", overseer: "stamp", showman: "waltz", morning: "wind", render: "cradle" };
  for (const type of Object.keys(extra)) {
    const seen = (o, half) => { const r = quiet({ place: type === "showman" ? "fair" : "yard", ...o }), b = spawnEnemy(r, type, 150, 0), did = new Set(), states = new Set(); b.hp = b.maxHp * (half ? 0.4 : 1); run(r, 26, (e) => e.t === "bossstate" && states.add(e.state), () => { did.add(b.does); b.hp = b.maxHp * (half ? 0.4 : 1); return still; }); return { did, states, b }; };
    const late = seen({}, true), early = seen({}, false), old = seen({ tame: true }, true), all = seen({ night: 5 }, false), news = { ferryman: "tide", headmaster: "kept", overseer: "coals", morning: "wheel", showman: "waltz" }[type];
    const has = (x) => (news ? x.did.has(news) : x.states.has(extra[type]));
    assert.ok(has(late), `${type} late`); assert.ok(!has(early), `${type} early`); assert.ok(!has(old), `${type} on a night already begun`); assert.ok(has(all), `${type} on the sixth night`);
  }
});

test("roundabouts creak, turn, carry you and throw the rest", () => {
  const r = quiet({ place: "fair" }), f = featuresIn(r, -3000, -3000, 3000, 3000)[0]; assert.ok(f && f.kind === "round");
  let warned = turning(f, 0).warn > 0 || turning(f, 0).speed > 0, spun = false, was = turning(f, 0).a;
  for (let t = 0; t < 40; t += STEP) { const q = turning(f, t); if (q.speed > 0.5) { assert.ok(warned, "never without a warning"); spun = true; } if (q.warn > 0.5) warned = true; assert.ok(q.a >= was - 1e-9 && q.a - was < 0.1, "never jumps"); was = q.a; }
  assert.ok(spun);
  const p = r.player; p.x = p.px = f.x + 20; p.y = p.py = f.y; r.nearT = 0; while (turning(f, r.clock).speed < 0.05) run(r, 0.1);
  const o = spawnEnemy(r, "kneeler", f.x - 40, f.y), x = p.x, e0 = o.hp; run(r, 2.5, (e) => assert.notEqual(e.by, "round")); assert.ok(Math.hypot(p.x - x, p.y - f.y) > 10, "carried"); assert.ok(o.hp < e0 || o.dead);
});

test("the fair has its own three, a boss and six pages, and none of it is needed for the first story", () => {
  assert.deepEqual(placeIds, [...firstFour, "fair"]); assert.equal(fairIds.length, 6); for (const id of fairIds) { assert.ok(story[id]); assert.ok(!leafIds.includes(id)); }
  for (const id of places.fair.own) assert.ok(enemies[id] && text.arrivals[id] && text.bestiary.some((b) => b[0] === id && b[3] === "fair"));
  assert.ok(text.bossCards.showman && text.rages.showman && text.openings.fair);
  // A crowd near a barker hurries, and gallopers go by.
  const r = quiet({ place: "fair" }); spawnEnemy(r, "barker", 150, 0); const k = spawnEnemy(r, "kneeler", 170, 30); let keen = 0; run(r, 8, () => {}, () => { keen = Math.max(keen, k.keen ?? 0); return still; }); assert.ok(keen > 2);
  const g = quiet({ place: "fair" }), h = spawnEnemy(g, "galloper", 220, 10); let left = false, back = 0; run(g, 12, () => {}, () => { const d = h.x - g.player.x; if (d < -60) left = true; if (left && d > 60) back++; return still; }); assert.ok(left && back, "past, and round again");
  const j = quiet({ place: "fair" }); spawnEnemy(j, "juggler", 180, 0); const at = []; run(j, 6, () => {}, () => { for (const s of j.strikes) if (s.by === "juggler" && !at.includes(s)) at.push(s); return still; }); assert.ok(at.length >= 4); assert.ok(at[3].max > at[0].max + 0.5, "one after another");
});

test("after dawn it is the same eight minutes in a new place, as often as you can", () => {
  const r = createRun({ seed: 21, place: "yard" }); r.t = 500; r.status = "won"; r.dawned = ["yard"]; r.bossKills = ["deacon", "render"]; assert.ok(stayOut(r));
  const been = [r.place], cards = []; assert.notEqual(r.place, "yard"); r.player.maxHp = r.player.hp = 1e9;
  for (let leg = 0; leg < 3; leg++) {
    const from = r.legAt, great = new Set(); let packed = false;
    // Most of the waiting is left out. The two bosses are not.
    for (const at of [BOSS_TIME - 1, NIGHT_LENGTH - 1]) { r.t = from + at; r.enemies = []; r.bosses = []; run(r, 5, (e) => { if (e.t === "boss") great.add(e.type); }); for (const b of r.bosses) b.hp = 1; r.stats.damage = 1e4; r.weapons[0].cd = 0; run(r, 3, (e) => cards.push(e.t), (q) => { for (const b of q.bosses) { b.x = q.player.x + 40; b.y = q.player.y; } return still; }); }
    assert.deepEqual([...great], [places[been.at(-1)].boss, "render"], `leg ${leg}`);
    assert.ok(r.rest > 0 || r.legAt > from, "a rest first"); assert.equal(r.dawned.length, leg + 2);
    if (leg === 1) { const { night } = JSON.parse(JSON.stringify({ night: putAway(r) })); const b = takeUp(night); assert.deepEqual([b.place, b.leg, b.rest, b.road, b.dawned], [r.place, r.leg, r.rest, r.road, r.dawned]); packed = true; }
    run(r, 14); assert.notEqual(r.place, been.at(-1), "somewhere else"); assert.ok(r.legAt > from); assert.equal(r.rest, 0); been.push(r.place);
    assert.ok(packed || leg !== 1); assert.ok(r.enemies.every((e) => Number.isFinite(e.x)));
  }
  assert.equal(new Set(["yard", ...been]).size >= 4, true); assert.ok(!been.includes("chimney")); assert.ok(cards.includes("parish"));
  const s = mergeSave({}); reach(s, r); assert.deepEqual([...s.dawns].sort(), [...new Set(r.dawned)].sort(), "only where the sun came up"); assert.ok(s.goals.includes("twice") && s.trails.includes("stars"));
});

test("scored nights that had already begun are left alone", () => {
  for (let d = 1; d < 15; d++) assert.notEqual(dailyNight(d).place, "fair"); assert.ok(Array.from({ length: 5 }, (_, i) => dailyNight(15 + i).place).includes("fair"));
  assert.deepEqual([1, 2, 3, 4].map((d) => dailyNight(d).tame), [true, true, true, false]);
  assert.deepEqual([1, 2].map((n) => [weeklyNight(WEEKLY + n).tame, rushNight(RUSH + n).tame]), [[true, true], [false, false]]);
  for (let n = 1; n < 5; n++) assert.notEqual(weeklyNight(WEEKLY + n).place, "fair");
});

test("coats and trails are bought or earned, and change nothing else", () => {
  const s = mergeSave({ coats: ["choir", "ember", "constructor"], coat: "ember", trails: ["ash"], trail: "ash" });
  assert.deepEqual([s.coats, s.coat, s.trails, s.trail], [["own", "choir"], "own", ["none", "ash"], "ash"]);
  assert.deepEqual([mergeSave({}).coat, mergeSave({}).trail], ["own", "none"]);
  grant(s, "tenth"); assert.ok(s.coats.includes("ember")); s.coat = "ember"; assert.equal(mergeSave(JSON.parse(JSON.stringify(s))).coat, "ember");
  for (const list of [coats, trails]) for (const [id, x] of Object.entries(list)) { assert.ok(x.name && x.text); assert.ok(x.goal ? goals[x.goal].gives.coat === id || goals[x.goal].gives.trail === id : x.card > 0 || x.best || x.cost >= 0); }
});
