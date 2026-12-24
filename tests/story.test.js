/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, STEP } from "../js/engine/world.js";
import { botAnswer } from "../js/engine/bot.js";
import { allLeaves, schoolIds, leafIds, lying, carried, LAST } from "../js/engine/leaves.js";
import { placeIds, places } from "../js/engine/places.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { record, cleanSeen } from "../js/register.js";
import { goals, reach } from "../js/goals.js";
import { mergeSave } from "../js/store.js";
import { bossCards, inShort, pickups } from "../js/text.js";
import { story } from "../js/story.js";

const go = (r) => { r.player.hp = r.player.maxHp; step(r, STEP, { x: 0, y: 0 }); r.events.length = 0; while (botAnswer(r)); };

test("every page is written, and every page can be found somewhere", () => {
  assert.deepEqual(Object.keys(story).sort(), [...allLeaves].sort()); assert.equal(leafIds.length, 20); assert.equal(schoolIds.length, 6);
  for (const [title, words] of Object.values(story)) { assert.ok(title.length > 5 && words.length > 80); assert.ok(!/[<>&—]/.test(title + words)); }
  assert.ok(placeIds.every((p) => lying(p).every((id) => allLeaves.includes(id)) && places[p].name)); assert.ok(Object.keys(bossCards).every((b) => ["morning", "before"].includes(b) || allLeaves.includes(carried(b))));
});

test("two pages turn up in a night, in order, and none once they have been read", () => {
  const all = lying("yard"), r = createRun({ seed: 5, place: "yard", leaves: all.slice(1) }), found = [];
  for (let k = 0; r.t < 420; k++) { go(r); const d = r.drops.find((x) => x.kind === "leaf"); if (d) { assert.ok(r.drops.filter((x) => x.kind === "leaf").length === 1); found.push([d.v, Math.round(r.t)]); r.player.x = d.x; r.player.y = d.y; go(r); } }
  assert.deepEqual(r.read, all.slice(1, 3)); assert.ok(found[0][1] >= 40 && found[1][1] > found[0][1] + 100, JSON.stringify(found));
  const none = createRun({ seed: 5, place: "yard" }); while (none.t < 200) go(none); assert.ok(!none.drops.some((d) => d.kind === "leaf"));
});

test("a page left far behind comes after you, and is kept with a night that is put away", () => {
  const r = createRun({ seed: 8, place: "fen", leaves: lying("fen") }); while (!r.drops.some((d) => d.kind === "leaf")) go(r);
  r.player.x += 5000; go(r); go(r); const d = r.drops.filter((x) => x.kind === "leaf"); assert.equal(d.length, 1); assert.ok(Math.hypot(d[0].x - r.player.x, d[0].y - r.player.y) < 800);
  r.read = ["leaf-fen-1"]; const back = takeUp(putAway(r)); assert.deepEqual([back.read, back.leaves, back.leafT], [r.read, r.leaves, r.leafT]);
});

test("pages are written down once, and the last needs all the others and a dawn", () => {
  const store = mergeSave({}), r = createRun({ seed: 1, place: "yard" }), noted = {}; r.read = ["leaf-yard-1"]; r.bossKills = ["deacon", "deacon"];
  const fresh = record(store.seen, r, noted); assert.ok(fresh.includes("leaf-yard-1") && fresh.includes("leaf-deacon")); assert.deepEqual(record(store.seen, r, noted), []);
  for (const id of leafIds) if (id !== LAST) store.seen[id] ??= 1; record(store.seen, r, noted); assert.ok(!store.seen[LAST], "not in the dark"); reach(store, r); assert.ok(!store.goals.includes("book"));
  r.status = "won"; assert.deepEqual(record(store.seen, r, noted), [LAST]); reach(store, r); assert.ok(store.goals.includes("book") && goals.book.gives.stubs);
  assert.deepEqual(cleanSeen(JSON.parse(JSON.stringify(store.seen))), store.seen);
  const old = createRun({ seed: 2 }); delete old.read; assert.doesNotThrow(() => record({}, old), "a night from before there were pages");
});

test("everything on the ground has a short line for small screens", () => { assert.deepEqual(Object.keys(inShort).sort(), Object.keys(pickups).sort()); for (const l of Object.values(inShort)) assert.ok(l.length <= 19, l); });
