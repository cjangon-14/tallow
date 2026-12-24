/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// What came with 2.20: four more things that happen at night, the weekly challenge, Judith's ribbon and controllers.
import test from "node:test";
import assert from "node:assert/strict";
import worker from "../server/worker.js";
import { localBoard } from "../scripts/d1.mjs";
import { createRun, step, STEP } from "../js/engine/world.js";
import { botInput, botAnswer } from "../js/engine/bot.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { happenings, PRAYER, LAMPS } from "../js/engine/happenings.js";
import { spawnEnemy } from "../js/engine/combat.js";
import { newId } from "../js/board.js";
import { utcDay, weekStart, weekKey, weekDays, weeklyNight, keepWeekly, playedWeekly, greatOnes, isWeek, scoreOf, shareText, WEEKLY } from "../js/daily.js";
import { mergeSave, toCode, fromCode } from "../js/store.js";
import { goals, grant, unlocked } from "../js/goals.js";
import { homecoming, told } from "../js/text.js";
import { playable } from "../js/left.js";
import { VERSION } from "../js/version.js";
import { lean, namesFor, nextBox } from "../js/pad.js";

const still = { x: 0, y: 0, skill: false };
/** A night with nothing in it but one happening. */
function night(id) {
  const run = createRun({ seed: 5, place: "yard" }); run.haps = [id]; run.hapAt = 0; run.weapons.length = 0;
  step(run, STEP, still); assert.equal(run.hap?.id, id); run.events.length = 0;
  return run;
}
/** Steps until `stop` says so, with nobody else about, and returns everything that was said. */
function until(run, stop, input = () => still, crowd = false) {
  const said = [];
  for (let i = 0; i < 60 * 60 && !stop(run); i++) { if (!crowd) run.enemies.length = 0; run.strikes.length = 0; step(run, STEP, input(run)); said.push(...run.events); run.events.length = 0; while (botAnswer(run)); }
  return said;
}

test("Evensong warns, hurts whoever moves and heals whoever does not", () => {
  const a = night("prayer"); a.player.hp = 50; a.stats.regen = 0;
  const said = until(a, (r) => !r.hap || r.hap.part === "kneel"); assert.ok(said.some((e) => e.t === "pray")); assert.ok(PRAYER.warn >= 1, "time to stop");
  until(a, (r) => r.hap?.part !== "kneel"); assert.equal(Math.round(a.player.hp), 60);
  const b = night("prayer"); b.stats.regen = 0; until(b, (r) => r.hap.part === "kneel"); const was = b.player.hp;
  until(b, (r) => r.hap?.part !== "kneel", () => ({ x: 1, y: 0, skill: false })); assert.ok(b.player.hp < was);
});

test("everything but the great ones kneels too", () => {
  const r = night("prayer"); until(r, (q) => q.hap.part === "kneel"); const e = spawnEnemy(r, "kneeler", r.player.x + 200, r.player.y); assert.ok(e); step(r, STEP, still); const x = e.x; for (let i = 0; i < 20; i++) step(r, STEP, still); assert.ok(Math.abs(e.x - x) < 1);
});

test("the cart leaves tallow behind it and hurts whoever is in front", () => {
  const r = night("cart"), before = r.drops.length; until(r, (q) => q.t > 5); assert.ok(r.drops.length > before + 4);
  const q = night("cart"), was = q.player.hp; q.stats.regen = 0; q.player.x = q.hap.x + Math.cos(q.hap.a) * 50; q.player.y = q.hap.y + Math.sin(q.hap.a) * 50; until(q, (z) => z.t > 1.5); assert.ok(q.player.hp < was);
});

test("lighting all five lamps pays, and each is counted once", () => {
  const r = night("round"); r.oil = 5; const said = [];
  for (const l of r.hap.lamps) { r.player.x = l.x; r.player.y = l.y; for (let i = 0; i < 3; i++) { r.enemies.length = 0; step(r, STEP, still); said.push(...r.events); r.events.length = 0; } }
  assert.deepEqual(said.filter((e) => e.t === "lamplit").map((e) => e.n), [1, 2, 3, 4, 5].slice(0, LAMPS)); assert.equal(said.filter((e) => e.t === "alllit").length, 1); assert.ok(r.oil > r.stats.oilMax * 0.9); assert.ok(r.drops.some((d) => d.kind === "poorbox"));
});

test("the wind pushes, but never harder than somebody can walk", () => {
  const r = night("wind"), { x, y } = r.player, a = r.hap.a; until(r, (q) => q.t > 4); const went = (r.player.x - x) * Math.cos(a) + (r.player.y - y) * Math.sin(a); assert.ok(went > 40);
  const q = night("wind"), s = { x: q.player.x, y: q.player.y }, b = q.hap.a; until(q, (z) => z.t > 4, () => ({ x: -Math.cos(b), y: -Math.sin(b), skill: false })); assert.ok((q.player.x - s.x) * Math.cos(b) + (q.player.y - s.y) * Math.sin(b) < -40);
});

for (const id of ["prayer", "cart", "round", "wind"]) test(`${happenings[id].name} ends, and can be put away half way through`, () => {
  const a = night(id); for (let i = 0; i < 300; i++) { step(a, STEP, botInput(a)); while (botAnswer(a)); a.player.hp = a.player.maxHp; } a.events.length = 0; assert.equal(a.hap?.id, id);
  const b = takeUp(putAway(a)); for (let i = 0; i < 600; i++) for (const r of [a, b]) { r.events.length = 0; r.player.hp = r.player.maxHp; step(r, STEP, botInput(r)); while (botAnswer(r)); }
  assert.equal(putAway(a), putAway(b)); until(a, (r) => { r.player.hp = r.player.maxHp; return !r.hap; }); assert.equal(a.hap, null);
});

test("what is written over somebody's head is there when it is needed", () => {
  assert.match(told({ t: "pray" })[0], /still/i); assert.equal(told({ t: "amen", got: 0 }), null); assert.match(told({ t: "amen", got: 10 })[0], /10/); assert.equal(told({ t: "lamplit", n: 5, of: 5 }), null); assert.equal(told({ t: "hit" }), null);
});

test("a weekly challenge is the same all week, and different the next", () => {
  const k = weekKey(utcDay()), [from, to] = weekDays(k); assert.ok(isWeek(k)); assert.equal(to - from, 6); for (let d = from; d <= to; d++) assert.equal(weekKey(d), k); assert.equal(weekKey(to + 1), k + 1); assert.equal(weekStart(from), from);
  assert.deepEqual(weeklyNight(k), weeklyNight(k)); const seen = new Set();
  for (let n = 1; n <= 10; n++) { const w = weeklyNight(WEEKLY + n); assert.equal(new Set(w.vows).size, 2); assert.ok(!["judith", "yesterday"].includes(w.keeper)); seen.add(w.vows.join()); createRun({ seed: w.seed, keeper: w.keeper, place: w.place, omen: w.omen, vows: w.vows }); }
  assert.equal(seen.size, 10);
});

test("the best try of the week stands, and the first dawn pays once", () => {
  const s = mergeSave({}), day = WEEKLY + 3, go = (score, won = false) => keepWeekly(s, { day, score, won, t: 100, kills: 1, bosses: 0 });
  assert.deepEqual(go(500), { better: true, first: false }); assert.deepEqual(go(300), { better: false, first: false }); assert.equal(playedWeekly(s, day).score, 500); assert.deepEqual(go(9000, true), { better: true, first: true }); assert.deepEqual(go(9500, true), { better: true, first: false });
  const n = playedWeekly(s, day); assert.equal(n.tries, 4); assert.equal(n.dawn, true); assert.deepEqual(mergeSave(JSON.parse(JSON.stringify(s))).weekly, s.weekly); assert.deepEqual(fromCode(toCode(s)).weekly, s.weekly); assert.match(shareText(n), /weekly challenge 3/); assert.equal(s.daily.nights.length, 0);
});

test("the board keeps the best weekly score, only for the weeks around now, and leaves the daily night alone", async () => {
  const env = localBoard({ ORIGINS: "https://a.test" }), today = utcDay(), key = weekKey(today), id = newId(), later = key > WEEKLY + 8;
  const post = async (o) => { const e = { id, name: "Old Wick", day: key, t: 200, kills: 500, bosses: 0, won: false, ...o }; e.score = scoreOf(e); const r = await worker.fetch(new Request("https://b.test/score", { method: "POST", headers: { Origin: "https://a.test" }, body: JSON.stringify(e) }), env); return { status: r.status, body: await r.json() }; };
  const first = (await post({})).body.rows[0].score, worse = (await post({ t: 100 })).body.rows; assert.equal(worse.length, 1); assert.equal(worse[0].score, first);
  const better = (await post({ t: 400, kills: 900 })).body.rows; assert.equal(better.length, 1); assert.ok(better[0].score > first);
  for (const day of [key - 2, key + 2]) assert.equal((await post({ day })).status, 400); assert.equal((await post({ t: 300, bosses: greatOnes(key) + 1 })).status, 400);
  const d = (await post({ day: today })).body.rows[0].score; assert.equal((await post({ day: today, t: 400 })).body.rows[0].score, d);
  await env.DB.prepare("INSERT INTO entries VALUES (?, 'x', 'Old Wick', 1, 1, 1, 0, 0, 1)").bind(WEEKLY + 1).run(); await env.DB.prepare("INSERT INTO entries VALUES (?, 'y', 'Old Wick', 1, 1, 1, 0, 0, 1)").bind(key + 1).run(); await post({ id: newId() }); await worker.scheduled({}, env);
  const left = (await env.DB.prepare("SELECT DISTINCT day FROM entries WHERE day > 500000 ORDER BY day").all()).results.map((r) => r.day); assert.deepEqual(left, later ? [key, key + 1] : [...new Set([WEEKLY + 1, key])].concat(key + 1));
});

test("a weekly night can be carried on until its week is over", () => {
  const now = Date.now(), today = utcDay(now), at = (day) => now + (day - today) * 864e5, k = weekKey(today), [, to] = weekDays(k), n = { v: VERSION, about: { day: 0, week: k, counts: false } };
  assert.ok(playable(n, at(to))); assert.ok(!playable(n, at(to + 9)));
});

test("going home gives the ribbon once, and is remembered", () => {
  const s = mergeSave({}); assert.equal(s.home, 0); assert.ok(!goals.home.done({}, s)); s.home = 2; s.keepers.push("judith"); assert.ok(goals.home.done({}, s)); grant(s, "home"); assert.deepEqual(unlocked(s.goals), ["ribbon"]); assert.equal(mergeSave(s).home, 2); assert.equal(mergeSave({ home: 9, keepers: ["judith"] }).home, 0); assert.equal(mergeSave({ home: 1 }).home, 0);
  for (const [id] of homecoming.asks) assert.ok(homecoming.after[id].length); assert.equal(homecoming.asks.length, 2);
  const r = createRun({ seed: 3, keeper: "judith", brings: ["ribbon"] }), plain = createRun({ seed: 3, keeper: "judith" }); assert.ok(r.stats.mend > 0); assert.equal(plain.stats.mend, 0);
  for (const q of [r, plain]) { q.player.hp = 20; q.stats.regen = 0; q.xp = q.need; step(q, STEP, still); } assert.equal(Math.round(r.player.hp - plain.player.hp), 12);
});

test("a stick at rest is nothing, and pushed right over is everything", () => {
  assert.deepEqual(lean(0.1, -0.15), { x: 0, y: 0 }); assert.deepEqual(lean(), { x: 0, y: 0 }); assert.equal(lean(1, 0).x, 1); assert.ok(lean(0.5, 0).x > 0.2 && lean(0.5, 0).x < 0.6); const d = lean(0.8, 0.8); assert.ok(Math.hypot(d.x, d.y) <= 1.0001);
  assert.equal(namesFor("DualSense Wireless Controller").a, "Cross"); assert.equal(namesFor("Xbox 360 Controller (XInput STANDARD GAMEPAD)").a, "A");
  // The top button redraws, so it has to be called what is printed on it.
  for (const [id, y, top] of [["Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", "Y", "Y"], ["DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)", "Triangle", "△"], ["Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)", "X", "X"], ["Some other pad", "Y", "Y"]]) { assert.equal(namesFor(id).y, y); assert.equal(namesFor(id).top, top); }
});

test("the menus move to what is next in that direction", () => {
  const box = (left, top, w = 100, h = 40) => ({ left, top, right: left + w, bottom: top + h }), here = box(0, 0), rest = [box(120, 0), box(0, 60), box(240, 0), box(300, 60)];
  assert.equal(nextBox(here, rest, [1, 0]), 0); assert.equal(nextBox(here, rest, [0, 1]), 1); assert.equal(nextBox(here, rest, [-1, 0]), -1); assert.equal(nextBox(rest[2], [here, rest[0]], [-1, 0]), 1);
});
