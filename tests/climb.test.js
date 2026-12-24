/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stubsEarned, STEP } from "../js/engine/world.js";
import { botInput, botAnswer } from "../js/engine/bot.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { HALF, DOOR, THICK, FLOORS, OPENS, wallAt, floorOf } from "../js/engine/climb.js";
import { places, placeIds, oldPlaces } from "../js/engine/places.js";
import { enemies, keepers, lastOf } from "../js/engine/data.js";
import { leafIds } from "../js/engine/leaves.js";
import { endingIds, summitIds, reach, way, wayUp } from "../js/goals.js";
import { mergeSave } from "../js/store.js";
import * as text from "../js/text.js";

const start = (seed = 4) => createRun({ seed, place: "chimney" });
const go = (r, input) => { r.player.hp = r.player.maxHp; step(r, STEP, input ?? botInput(r)); while (botAnswer(r)); };

test("nobody ends up in the chimney by chance", () => {
  assert.ok(!placeIds.includes("chimney")); assert.ok(places.chimney);
  for (let seed = 0; seed < 60; seed++) assert.notEqual(createRun({ seed }).place, "chimney");
});

test("the way up wants every dawn and every page", () => {
  const s = mergeSave({}); assert.ok(!wayUp(s));
  s.dawns = [...oldPlaces]; assert.ok(!wayUp(s)); // the school is not on the way up
  for (const id of leafIds.slice(1)) s.seen[id] = 1; assert.ok(!wayUp(s)); assert.equal(way(s).pages, leafIds.length - 1);
  s.seen[leafIds[0]] = 1; assert.ok(wayUp(s));
  s.dawns.pop(); assert.ok(!wayUp(s));
});

test("the hatches open in turn, and a closed one lets nobody through", () => {
  const r = start(), up = { x: 0, y: -1 }, heard = []; r.player.x = r.player.px = 0;
  while (r.t < OPENS[3] + 2) {
    r.enemies.length = 0; go(r, up); for (const e of r.events) if (e.t === "hatch") heard.push(e.n); r.events.length = 0;
    assert.ok(r.player.y >= wallAt(r.climb.open + 1) + THICK - 0.01, `through the lid at ${r.t}`);
  }
  assert.deepEqual(heard, [1, 2, 3, 4]); assert.equal(floorOf(r.player.y), FLOORS);
});

test("walls stop you everywhere but at the gap", () => {
  const r = start(); r.climb.open = 1; r.t = OPENS[0] + 1; r.player.x = r.player.px = DOOR + 90; r.player.y = r.player.py = wallAt(1) + 80;
  for (let i = 0; i < 240; i++) { r.enemies.length = 0; go(r, { x: 0, y: -1 }); } assert.ok(r.player.y >= wallAt(1) + THICK - 0.01);
  for (let i = 0; i < 600; i++) { r.enemies.length = 0; go(r, { x: 1, y: 0 }); } assert.ok(r.player.x <= HALF);
});

test("wax follows the hatches up, hurts, and never reaches the lid", () => {
  const r = start(); r.enemies.length = 0; const first = r.climb.wax;
  for (let i = 0; i < 600; i++) go(r); assert.ok(r.climb.wax < first);
  r.player.y = r.player.py = r.climb.wax + 40; r.player.x = r.player.px = 300; r.player.hp = r.player.maxHp; r.player.inv = 0; const hp = r.player.hp; r.enemies.length = 0;
  for (let i = 0; i < 30; i++) { r.enemies.length = 0; step(r, STEP, { x: 0, y: 0 }); } assert.ok(r.player.hp < hp, "it is hot");
  r.climb.open = FLOORS; r.climb.wax = wallAt(FLOORS) - 240; r.t = 470;
  for (let i = 0; i < 1800; i++) go(r); assert.ok(r.climb.wax > wallAt(FLOORS + 1) + 500);
});

test("a night in the chimney can be put down and taken up, and everything stays indoors", () => {
  const r = start(12); let checks = 0;
  for (let k = 0; r.t < 330; k++) {
    go(r); r.events.length = 0;
    if (k % 2400) continue;
    for (const d of r.drops.filter((x) => x.in)) assert.ok(Math.abs(d.x) <= HALF && d.y > wallAt(r.climb.open + 1), `${d.kind} outside at ${r.t}`);
    for (const s of r.sites) if (s.in) assert.ok(Math.abs(s.x) < HALF);
    const copy = takeUp(putAway(r)); for (let j = 0; j < 120; j++) { go(copy); go(r); copy.events.length = r.events.length = 0; }
    assert.equal(putAway(copy), putAway(r)); checks++;
  }
  assert.ok(checks > 6);
});

test("the last thing in the chimney is the Morning, with two dark places to stand in", () => {
  const r = start(3); assert.equal(lastOf(r), "morning"); r.t = 479.9; r.climb.open = FLOORS; r.climb.wax = wallAt(FLOORS) - 100; r.director.midBoss = true; r.player.x = r.player.px = 0; r.player.y = r.player.py = wallAt(FLOORS) - 300;
  let noon = null; for (let i = 0; i < 60 * 90 && !noon; i++) { go(r); r.weapons = []; const b = r.bosses.find((e) => e.type === "morning"); if (b?.spots) noon = b.spots; r.events.length = 0; }
  assert.equal(noon?.length, 2); for (const s of noon) { assert.ok(Math.abs(s.x) < HALF); assert.ok(s.y > wallAt(FLOORS + 1)); assert.ok(s.r > 30); }
});

test("the two dark places never lie on top of each other, wherever you stand", () => {
  for (let seed = 1; seed <= 24; seed++) {
    const r = start(seed); r.t = 479.9; r.climb.open = FLOORS; r.climb.wax = wallAt(FLOORS) - 240; r.director.midBoss = true; const x = [-500, 0, 500][seed % 3], y = [wallAt(FLOORS + 1) + 60, wallAt(FLOORS) - 260][seed % 2];
    let spots = null; for (let i = 0; i < 60 * 60 && !spots; i++) { r.weapons = []; r.enemies = r.enemies.filter((e) => e.boss); r.player.x = r.player.px = x; r.player.y = r.player.py = y; go(r, { x: 0, y: 0 }); spots = r.bosses.find((b) => b.spots)?.spots; r.events.length = 0; }
    assert.ok(spots, `seed ${seed}`); const [a, b] = spots; assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r + 20, `seed ${seed}`); for (const s of spots) assert.ok(Math.abs(s.x) <= HALF - 60 && s.y > wallAt(FLOORS + 1) + 60);
  }
});

test("both endings are written for everyone, kept, and paid for once", () => {
  for (const id of endingIds) { const e = text.endings[id]; assert.ok(e.title && e.tag && e.under && e.last && e.lines.length); assert.deepEqual(Object.keys(e.keeper).sort(), Object.keys(keepers).sort()); }
  assert.deepEqual(text.summit.asks.map((a) => a[0]).sort(), [...summitIds].sort());
  assert.deepEqual(mergeSave({ endings: ["out", "lit", "out", "constructor", 4] }).endings, ["out", "lit"]); assert.deepEqual(mergeSave({ endings: "lit" }).endings, []);
  const s = mergeSave({}), r = start(); r.status = "won"; r.t = 500;
  assert.ok(reach(s, r).includes("ladder")); assert.ok(!s.dawns.includes("chimney")); assert.ok(!s.goals.includes("both"));
  s.endings = ["lit", "out"]; assert.ok(reach(s, r).includes("both")); assert.ok(s.panes.includes("morning")); assert.equal(reach(s, r).length, 0); assert.ok(stubsEarned(r) >= 0);
});

test("only what belongs in the chimney is in the chimney's list", () => { for (const id of places.chimney.own) { assert.ok(enemies[id]); for (const p of placeIds) assert.ok(!places[p].own.includes(id)); } });
