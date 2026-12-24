/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// What came with 3.6.0: the road at the end of five dawns, jobs, stalls, the juggler's boy and companions that learn.
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stayOut, STEP } from "../js/engine/world.js";
import { placeIds, places } from "../js/engine/places.js";
import { jobs, jobSpots, stepJob } from "../js/engine/jobs.js";
import { stalls, needle } from "../js/engine/stalls.js";
import { spawnEnemy } from "../js/engine/combat.js";
import { keepers } from "../js/engine/data.js";
import { freshPal, palRank, lantern, learns, HOMES, pals } from "../js/engine/pals.js";
import { everywhere } from "../js/engine/journey.js";
import { waitsFor, drawOffers, applyUpgrade } from "../js/engine/upgrades.js";
import { botInput, botAnswer } from "../js/engine/bot.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { goals, reach, endingIds, summitIds, wayUp } from "../js/goals.js";
import { mergeSave, toCode, fromCode } from "../js/store.js";
import { dailyNight, weeklyNight, rushNight } from "../js/daily.js";
import { record } from "../js/register.js";
import { story } from "../js/story.js";
import * as text from "../js/text.js";

const still = { x: 0, y: 0 };
const quiet = (o) => { const r = createRun({ seed: 11, ...o }); r.director.spawnT = 1e9; r.plan.joins = []; r.plan.elites = []; r.sites = []; r.weapons = []; r.hapAt = 1e9; r.huntT = 1e9; r.player.maxHp = r.player.hp = 1e9; return r; };
const go = (r, s, move = () => still, each = () => {}) => { for (let i = 0; i < s * 60; i++) { while (botAnswer(r)); r.player.hp = r.player.maxHp; step(r, STEP, move(r)); for (const e of r.events) each(e); r.events.length = 0; } };
const near = (r, x, y) => { r.player.x = r.player.px = x; r.player.y = r.player.py = y; };
/** Up to the moment a job is waiting. */
const ready = (place) => { const r = quiet({ place }); r.t = r.jobAt; step(r, STEP, still); r.events.length = 0; assert.equal(r.job.id, place); return r; };

test("five different dawns in one night lead to the road, wherever it began", () => {
  for (let seed = 1; seed < 9; seed++) {
    const r = quiet({ seed, place: placeIds[seed % 5] }); r.bossKills.push("render"); r.status = "won"; assert.ok(stayOut(r)); const been = [r.dawned[0]];
    for (let i = 0; i < 4; i++) { go(r, 13); assert.ok(!r.last && !been.includes(r.place), `${r.place} came twice`); been.push(r.place); r.bossKills.push("render"); go(r, 1); }
    assert.ok(everywhere(r)); go(r, 13); assert.equal(r.place, "road"); assert.ok(r.last && !r.sites.length && !r.job);
  }
});

test("the One Before waits on the road, can be hurt there, and its end is an ending", () => {
  const r = quiet({ place: "yard" }); r.status = "won"; stayOut(r); r.dawned = [...placeIds]; r.rest = 5; r.bossKills.push("render", "render", "render", "render", "render"); go(r, 17);
  const b = r.bosses[0]; assert.equal(b?.type, "before"); assert.equal(r.bosses.length, 1); assert.equal(r.hunter, null);
  const seen = new Set(); go(r, 40, () => still, (e) => seen.add(e.t)); assert.ok(b.hp > 0 && !r.bosses.some((x) => x.type !== "before"));
  const copy = takeUp(putAway(r)); assert.ok(copy.last); go(copy, 2); go(r, 2); assert.equal(putAway(copy), putAway(r));
  while (b.hidden) go(r, 0.1); b.hp = 0.5; r.weapons = [{ id: "bell", level: 5, evolved: null, t: 0, dealt: 0 }]; near(r, b.x + 40, b.y);
  for (let i = 0; i < 900 && r.status === "play"; i++) go(r, 1 / 60); assert.equal(r.status, "won");
  const s = mergeSave({}); assert.ok(reach(s, r).includes("walk")); assert.ok(s.coats.includes("before")); assert.ok(record(s.seen, r).includes("road"));
  assert.ok(!goals.walk.done({ status: "won" }, s), "an ordinary dawn is not it");
});

test("the third ending does not count towards the two at the top of the chimney", () => {
  assert.deepEqual(endingIds, [...summitIds, "met"]); const s = mergeSave({ endings: ["lit", "met"] }); assert.deepEqual(s.endings, ["lit", "met"]); assert.ok(!goals.both.done({}, s)); s.endings.push("out"); assert.ok(goals.both.done({}, s));
  assert.ok(text.bossCards.before && text.rages.before && text.openings.road);
});

test("there is a job in every place, it starts when you get there, and leaving it costs nothing", () => {
  assert.deepEqual(Object.keys(jobs).sort(), [...placeIds].sort());
  for (const place of placeIds) {
    const r = ready(place), at = jobSpots(r)[0]; assert.ok(text.errands.seen[place] && text.errands.done[place] && text.errands.lost[place]);
    go(r, 5); assert.equal(r.job.state, "wait"); assert.equal(r.job.left, jobs[place].lasts, "the clock waits for you");
    near(r, at.x + 60, at.y); go(r, 0.1); assert.equal(r.job.state, "on"); near(r, at.x + 3000, at.y);
    const copy = takeUp(putAway(r)); go(copy, 1); go(r, 1); assert.equal(putAway(copy), putAway(r), place);
    const said = []; go(r, jobs[place].lasts + 2, () => still, (e) => said.push(e.t)); assert.ok(said.includes("joblost")); assert.equal(r.job, null); assert.equal(r.deeds.jobs, 0); assert.equal(r.relics.length, 0);
  }
});

test("doing a job pays one relic and half a lamp, and does not count as opening a box", () => {
  for (const place of placeIds) {
    const r = ready(place); r.oil = 10; let done = 0;
    for (let i = 0; i < 60 * 80 && r.status === "play" && r.job; i++) {
      const j = r.job, s = j.child ? { x: j.child.x + 30, y: j.child.y } : jobSpots(r)[0]; near(r, s.x, s.y);
      r.player.hp = r.player.maxHp; for (const e of r.enemies) e.stun = 9; step(r, STEP, still); r.events.length = 0;
    }
    if (r.status === "reliquary") done = 1; assert.equal(done, 1, place); assert.equal(r.opened, "job"); assert.equal(r.reward.length, 1); assert.equal(r.relics.length, 1); assert.equal(r.deeds.jobs, 1); assert.equal(r.deeds.boxes, 0); assert.ok(r.oil > 40);
  }
});

test("scored nights already under way, Boss Night and the chimney have none of it", () => {
  for (const o of [{ tame: true, place: "fair" }, { place: "chimney" }]) { const r = quiet(o); r.jobAt = 0; go(r, 3); assert.equal(r.job, null); assert.equal(r.stalls.length, 0); }
  for (const make of [() => dailyNight(4), () => weeklyNight(1), () => rushNight(1, "maud")]) { let n; try { n = make(); } catch { continue; } if (n?.tame) { const r = createRun({ ...n, meta: {} }); r.jobAt = 0; stepJob(r, 1); assert.equal(r.job, null); } }
});

test("the stalls are only at the fair, everybody stops to watch, and a good score pays", () => {
  const no = quiet({ place: "yard" }); go(no, 1); assert.equal(no.stalls.length, 0);
  for (const kind of Object.keys(stalls)) {
    const r = quiet({ place: "fair" }); go(r, 0.1); assert.equal(r.stalls.length, 2); const s = r.stalls.find((x) => x.kind === kind); r.stalls = [s]; r.jobAt = 1e9;
    near(r, s.x, s.y); go(r, 3.2); assert.equal(s.state, "on"); const e = spawnEnemy(r, "kneeler", s.x + 200, s.y); go(r, 0.2); const was = e.x; go(r, 0.5); assert.ok(Math.abs(e.x - was) < 2, "it is watching");
    for (let i = 0; i < 60 * 50 && r.status === "play" && s.state === "on"; i++) {
      if (kind === "shy") { if (s.head) near(r, s.head.x, s.head.y); } else near(r, s.on && s.t > 0.3 && Math.abs(needle(s) - s.gold) < 0.04 ? s.x + 120 : s.x, s.y);
      step(r, STEP, still); r.events.length = 0;
    }
    assert.equal(r.status, "reliquary", kind); assert.equal(r.opened, "stall"); assert.equal(s.state, "shut"); assert.equal(r.deeds[kind], 1); assert.equal(r.deeds.boxes, 0);
  }
});

test("losing at a stall opens it again a little later", () => {
  const r = quiet({ place: "fair" }); go(r, 0.1); const s = r.stalls.find((x) => x.kind === "shy"); r.stalls = [s]; r.jobAt = 1e9; near(r, s.x, s.y); go(r, 3.2); near(r, s.x, s.y - 160); go(r, 30);
  assert.equal(s.state, "shut"); assert.equal(r.relics.length, 0); assert.equal(r.deeds.shy, 0); go(r, 42); assert.equal(s.state, "open");
});

test("Tam is won at both stalls, and is never one of the keepers a scored night uses", () => {
  const s = mergeSave({}); assert.ok(!goals.stalls.done({ deeds: { shy: 1, scales: 0 } }, s)); assert.ok(goals.stalls.done({ deeds: { shy: 1, scales: 2 } }, s)); assert.equal(goals.stalls.gives.keeper, "tam"); assert.equal(Object.keys(keepers).at(-1), "tam");
  for (let d = 1; d < 60; d++) assert.notEqual(dailyNight(d).keeper, "tam");
});

test("Tam catches what comes at him and throws it back", () => {
  const cast = (path) => { const r = quiet({ keeper: "tam", place: "yard" }); r.path = path; const e = spawnEnemy(r, "tub", r.player.x + 200, r.player.y); e.hp = e.maxHp = 1e5; r.skillT = 0; step(r, STEP, { ...still, skill: true }); return [r, e]; };
  const [r, e] = cast("encore"); assert.ok(r.juggle && r.juggle.max === 4); const n = r.juggle.n;
  r.hostile.push({ x: r.player.x + 30, y: r.player.y, px: 0, py: 0, vx: 0, vy: 0, r: 5, dmg: 50, life: 3, by: "weeper" }); const hp = r.player.hp; step(r, STEP, still); assert.equal(r.player.hp, hp); assert.ok(r.juggle.n > n);
  const copy = takeUp(putAway(r)); for (let i = 0; i < 260; i++) { step(r, STEP, still); step(copy, STEP, still); } assert.equal(r.juggle, null); assert.ok(e.hp < e.maxHp); assert.equal(putAway(copy), putAway(r));
  assert.equal(cast(null)[0].juggle.max, 2);
});

test("companions learn at two, five and ten nights, and it is kept with the save", () => {
  assert.deepEqual([0, 1, 2, 4, 5, 9, 10, 99].map(palRank), [0, 0, 1, 1, 2, 2, 3, 3]);
  for (const id of Object.keys(pals)) { assert.equal(learns[id].length, HOMES.length); assert.ok(freshPal(id, 3).maxHp > freshPal(id).maxHp); } assert.ok(lantern(freshPal("child", 3)) > lantern(freshPal("child")));
  const s = mergeSave({ friends: { dog: 5.7, cat: 9, child: -2 }, jobs: ["fen", "moon"] }); assert.deepEqual(s.friends, { dog: 5 }); assert.deepEqual(s.jobs, ["fen"]); const back = fromCode(toCode(s)); assert.deepEqual(back.friends, s.friends); assert.deepEqual(back.jobs, s.jobs);
  assert.ok(!goals.friend.done({}, s)); s.friends.dog = 10; assert.ok(goals.friend.done({}, s)); assert.deepEqual(mergeSave({}).friends, {});
});

test("the pages keep to who is speaking, and to one set of facts", () => {
  const of = (...keys) => Object.entries(story).filter(([id]) => keys.some((k) => id.startsWith(`leaf-${k}`))).map(([, p]) => p.join(" ")).join(" "), old = /\b(hath|dost|thou|teacheth|payeth|maketh|walketh|readeth|goeth)\b/;
  for (const who of ["yard", "deacon", "ferryman", "overseer", "render"]) assert.match(of(who), old, who);
  // The people from outside do not talk like that, and one of them says so.
  for (const who of ["school", "headmaster", "fair", "last"]) assert.doesNotMatch(of(who), old, who);
  assert.match(of("works-1"), /1692/); assert.match(of("yard-3"), /eleven/); assert.match(of("fen-5"), /eleven children/); assert.match(of("school-5"), /twelfth/);
  assert.match(text.endings.out.last, /smoke/); assert.ok(places.road && wayUp(mergeSave({})) === false);
});

test("a full weapon always gets the charm it needs, and then its evolution, however full the pockets are", () => {
  const build = (o) => { const r = createRun({ seed: 4, ...o }); r.weapons = [{ id: "moths", level: 5, evolved: "dustsaint", dealt: 0 }, { id: "embers", level: 5, evolved: null, dealt: 0 }, { id: "bell", level: 2, evolved: null, dealt: 0 }]; r.charms = ["rosary", "rope", "boots", "tin", "eye"].map((id) => ({ id, level: 1 })); return r; };
  const r = build(); assert.equal(waitsFor(r, r.weapons[1]), "bellows"); assert.equal(waitsFor(r, r.weapons[2]), null);
  for (let i = 0; i < 60; i++) { const o = drawOffers(r); assert.equal(o.length, 3); assert.equal(new Set(o.map((x) => x.kind + x.id)).size, 3); assert.ok(o.some((x) => x.id === "bellows"), "the charm is there every time"); }
  applyUpgrade(r, { kind: "charm", id: "bellows" }); assert.equal(waitsFor(r, r.weapons[1]), null);
  for (let i = 0; i < 60; i++) assert.ok(drawOffers(r).some((x) => x.kind === "evolve" && x.id === "embers"));
  applyUpgrade(r, { kind: "evolve", id: "embers" }); assert.ok(r.pairs.includes("burningmoths") && r.bound.includes("burningmoths"), "and the pair grows");
  const old = build({ tame: true }); for (let i = 0; i < 60; i++) assert.ok(!drawOffers(old).some((x) => x.id === "bellows"));
});
