/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// What came with 3.2: pairs, mastery, the One Before, Boss Night, companions and the Board School.
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stubsEarned, STEP } from "../js/engine/world.js";
import { botInput, botAnswer } from "../js/engine/bot.js";
import { spawnEnemy, hurtEnemy } from "../js/engine/combat.js";
import { weapons, enemies, keepers } from "../js/engine/data.js";
import { pairs, pairIds, pairOf, partnerOf, match } from "../js/engine/pairs.js";
import { RANKS, rankOf, bonusOf, ranksOf, practise } from "../js/engine/mastery.js";
import { REACH, dread } from "../js/engine/hunter.js";
import { pals, palIds, WAITS } from "../js/engine/pals.js";
import { RUSH_BOSSES, rushDone } from "../js/engine/bossnight.js";
import { places, placeIds, featuresIn } from "../js/engine/places.js";
import { rushKey, rushNight, rushKeepers, rushScore, resultOf, keepWeekly, playedWeekly, isWeek, isRush, isLong, weekKey, weekDays, weekNumber, shareText, dayNumber, utcDay } from "../js/daily.js";
import { goals, goalIds, reach } from "../js/goals.js";
import { mergeSave } from "../js/store.js";
import { record } from "../js/register.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import * as text from "../js/text.js";
import worker from "../server/worker.js";
import { localBoard } from "../scripts/d1.mjs";
import { newId } from "../js/board.js";

const idle = { x: 0, y: 0 };
/** Steps with nobody coming, so only the thing being looked at happens. */
const quiet = (r, secs, input = idle) => { const said = []; for (let i = 0; i < secs / STEP; i++) { r.enemies = []; r.bosses = []; r.player.hp = r.player.maxHp; if (r.status === "levelup") botAnswer(r); else step(r, STEP, input); said.push(...r.events); r.events.length = 0; } return said; };

test("every weapon has exactly one partner, and holding both is noticed once", () => {
  assert.equal(pairIds.length, 8); for (const id of Object.keys(weapons)) { assert.ok(pairOf(id), id); assert.equal(partnerOf(partnerOf(id)), id); }
  const r = createRun({ seed: 1 }), [a, b] = pairs.underbell.of; r.weapons = [a, b].map((id) => ({ id, level: 1, t: 0, dealt: 0, kills: 0, rank: 0, evolved: null })); match(r); match(r);
  assert.deepEqual(r.pairs, ["underbell"]); assert.equal(r.events.filter((e) => e.t === "pair").length, 1);
  for (const p of Object.values(pairs)) { assert.ok(!/[<>&]/.test(p.name + p.text + p.line + p.full.name + p.full.text)); assert.ok(p.full.text.length <= 75, p.full.text); }
});

test("practice adds up once, never twice, and makes a weapon hit harder", () => {
  assert.deepEqual([0, RANKS[0].at - 1, RANKS[0].at, RANKS[2].at].map(rankOf), [0, 0, 1, 3]);
  const counts = { rod: RANKS[0].at - 5 }, told = {}, run = { weapons: [{ id: "rod", kills: 3 }] };
  assert.deepEqual(practise(counts, run, told), []); assert.deepEqual(practise(counts, run, told), []); assert.equal(counts.rod, RANKS[0].at - 2);
  run.weapons[0].kills = 9; assert.deepEqual(practise(counts, run, told), ["rod"]); assert.equal(counts.rod, RANKS[0].at + 4);
  const hit = (mastery) => { const r = createRun({ seed: 2, mastery }), e = spawnEnemy(r, "tub", 50, 0), w = r.weapons[0], was = e.hp; r.rng.chance = () => false; hurtEnemy(r, e, 10, 0, 0, w); return was - e.hp; };
  const id = keepers.maud.weapon; assert.ok(Math.abs(hit({ [id]: 3 }) / hit({}) - 1 - bonusOf(3)) < 0.03);
  assert.deepEqual(mergeSave({ mastery: { rod: 12.6, nonsense: 4, bell: "x" } }).mastery, { rod: 12 }); assert.equal(ranksOf({ rod: 2500 }).rod, 2);
});

test("the One Before follows, cannot be hurt, dims the lamp and gives up", () => {
  const r = createRun({ seed: 3 }); r.huntT = 0; r.director.nextScare = 1e9; let e = quiet(r, 0.1); assert.ok(r.hunter && e.some((x) => x.t === "hunter")); assert.ok(!r.enemies.includes(r.hunter));
  const from = Math.hypot(r.hunter.x - r.player.x, r.hunter.y - r.player.y); quiet(r, 1); assert.ok(Math.hypot(r.hunter.x - r.player.x, r.hunter.y - r.player.y) < from);
  const full = r.light; r.hunter.x = r.player.x + 60; r.hunter.y = r.player.y; assert.ok(dread(r) > 0.9); r.hunter.age = 0; quiet(r, 0.2); assert.ok(r.light < full * 0.9);
  r.hunter.left = 0.1; e = quiet(r, 0.3); assert.ok(!r.hunter && e.some((x) => x.t === "unhunted")); assert.equal(r.deeds.outwalked, 1);
});
test("being caught costs a good deal but never comes on a first night, on the ladder or on Boss Night", () => {
  const r = createRun({ seed: 3 }); r.huntT = 0; quiet(r, 0.1); r.hunter.age = 5; r.hunter.x = r.player.x + REACH - 5; r.hunter.y = r.player.y; r.enemies = []; r.oil = 90; const hp = r.player.hp; step(r, STEP, idle);
  assert.ok(r.player.hp < hp * 0.75 && r.player.hp > 0); assert.ok(r.oil <= 12 && !r.hunter && r.huntT > 60);
  for (const o of [{ gentle: true }, { place: "chimney" }, { rush: true }]) { const q = createRun({ seed: 4, ...o }); q.huntT = 0; quiet(q, 0.5); assert.equal(q.hunter, null); }
});

test("the dog digs things up, and a companion can be saved or lost", () => {
  const r = createRun({ seed: 5, pal: "dog" }); r.director.nextScare = 1e9; let e = quiet(r, 60); assert.ok(e.filter((x) => x.t === "dug").length >= 2);
  const fall = (run) => { run.pal.hp = 1; run.pal.hurtT = 0; run.enemies = []; run.pal.x = run.player.x + 200; run.pal.y = run.player.y; run.pal.state = "with"; const f = spawnEnemy(run, "kneeler", run.pal.x, run.pal.y); f.age = 5; step(run, STEP, idle); assert.equal(run.pal.state, "down"); };
  const kid = createRun({ seed: 5, pal: "child" }); kid.director.nextScare = 1e9; fall(kid); kid.pal.x = kid.player.x; kid.pal.y = kid.player.y; e = quiet(kid, 1.6); assert.ok(e.some((x) => x.t === "palup")); assert.equal(kid.pal.state, "with");
  const paid = (run) => { run.status = "won"; const n = stubsEarned(run); run.status = "play"; return n; }, safe = paid(kid); fall(kid); e = quiet(kid, WAITS + 0.5); assert.ok(e.some((x) => x.t === "pallost")); assert.equal(kid.pal.state, "lost"); assert.ok(paid(kid) < safe);
  assert.equal(mergeSave({ pal: "dog" }).pal, ""); assert.equal(mergeSave({ pal: "dog", wins: 1 }).pal, "dog"); assert.equal(mergeSave({ pal: "child", wins: 1 }).pal, "");
  for (const id of palIds) { assert.ok(text.lost[id]); assert.ok(pals[id].how); }
});

test("nothing small crosses a chalk ring until it is rubbed out", () => {
  const r = createRun({ seed: 6, place: "school" }); r.director.nextScare = 1e9; let f = null; for (let x = 0; x < 4000 && !f; x += 400) f = featuresIn(r, x, 0, x + 600, 600)[0]; assert.equal(f.kind, "chalk");
  Object.assign(r.player, { x: f.x, y: f.y, px: f.x, py: f.y }); let said = quiet(r, 1); assert.ok(r.ring && said.some((e) => e.t === "ringed"));
  const e = spawnEnemy(r, "usher", f.x + 20, f.y); step(r, STEP, idle); assert.ok(Math.hypot(e.x - f.x, e.y - f.y) >= f.r - 1);
  said = quiet(r, 4); assert.ok(said.some((x) => x.t === "rubbed")); assert.equal(r.ring, null); quiet(r, 5); assert.equal(r.ring, null, "not again straight away");
});

test("the school has its own dead, its own boss, and words for all of it", () => {
  assert.ok(placeIds.includes("school")); for (const id of [...places.school.own, "headmaster"]) { assert.ok(enemies[id]); assert.ok(text.deathLine(id) !== text.deathLine("fever"), id); }
  assert.ok(text.bossCards.headmaster && text.rages.headmaster && text.openings.school); for (const id of places.school.own) assert.ok(text.arrivals[id] && text.bestiary.some((b) => b[0] === id));
});

test("Boss Night is the same for everyone all week, and all six come in turn", () => {
  const key = rushKey(dayNumber()), n = rushNight(key, "crake"); assert.ok(isRush(key) && isLong(key) && !isWeek(key)); assert.equal(weekNumber(key), weekNumber(weekKey(dayNumber()))); assert.deepEqual(weekDays(key), weekDays(weekKey(dayNumber())));
  assert.equal(n.seed, rushNight(key, "maud").seed); assert.equal(rushNight(key, "judith").keeper, "maud"); assert.equal(rushKeepers.length, 4);
  const run = createRun({ ...n, night: 0, meta: {} }), seen = []; assert.deepEqual(createRun({ ...n, keeper: "maud" }).rush.order, run.rush.order); assert.equal(new Set(run.rush.order).size, RUSH_BOSSES);
  for (let i = 0; run.t < 400 && !["won", "dead"].includes(run.status); i++) { if (run.status !== "play") { botAnswer(run); continue; } run.player.hp = run.player.maxHp; for (const b of run.bosses) { if (!seen.includes(b.type)) { seen.push(b.type); const back = takeUp(putAway(run)); assert.deepEqual(back.rush, run.rush); } if (b.age > 4) hurtEnemy(run, b, 1e6, 0, 0); } step(run, STEP, botInput(run)); run.events.length = 0; }
  assert.deepEqual(seen, run.rush.order); assert.ok(rushDone(run)); assert.equal(run.status, "won");
  const s = mergeSave({}), won = resultOf(run, key); assert.equal(won.bosses, 6); assert.ok(Math.abs(won.score - rushScore(won)) <= 8); assert.match(shareText(won, ""), /Boss Night/);
  assert.ok(keepWeekly(s, won)); assert.equal(playedWeekly(s, key).tries, 1); assert.equal(s.weekly.nights.length, 0); assert.deepEqual(mergeSave(JSON.parse(JSON.stringify(s))).rush, s.rush);
  const got = goalIds.filter((id) => goals[id].rush); assert.deepEqual(got, ["six"]); const reached = reach(s, run); assert.deepEqual(reached.map((g) => g.id ?? g), ["six"]); record(s, run); assert.ok(!placeIds.some((id) => s.seen[id])); assert.equal(s.dawns.length, 0);
});

test("the board takes a Boss Night score, keeps the best, and refuses an impossible one", async () => {
  const env = localBoard({ ORIGINS: "https://a.test" }), key = rushKey(utcDay()), id = newId();
  const post = async (e) => { const r = await worker.fetch(new Request("https://b.test/score", { method: "POST", headers: { Origin: "https://a.test", "Content-Type": "application/json" }, body: JSON.stringify({ id, name: "Old Wick", day: key, ...e, score: rushScore(e) }) }), env); return [r.status, r.ok ? await r.json() : null]; };
  const a = { t: 200, kills: 300, bosses: 2, won: false }, b = { t: 420, kills: 900, bosses: 6, won: true };
  assert.equal((await post(a))[0], 200); const [, up] = await post(b); assert.equal(up.rows[0].score, rushScore(b)); const [, same] = await post(a); assert.equal(same.rows[0].score, rushScore(b));
  for (const bad of [{ ...b, bosses: 5 }, { ...a, bosses: 6 }, { ...b, t: 30 }]) assert.notEqual((await post(bad))[0], 200);
});
