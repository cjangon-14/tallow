/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, STEP } from "../js/engine/world.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { inPool, featuresIn } from "../js/engine/places.js";
import { leaveBody, layBody, wakeBody, cleanBody, bodyShows } from "../js/ghost.js";
import { mergeSave } from "../js/store.js";
import { body as words } from "../js/text.js";

const still = { x: 0, y: 0, skill: false };
const old = { day: 4, x: 600, y: -200, keeper: "maud", coat: "own", held: ["bell", "embers"] };
const night = (place = "fen", seed = 5) => { const r = createRun({ seed, place, meta: {} }); r.daily = 5; return r; };

test("where you fell on a daily night is written down with what you had", () => {
  const r = night(); r.player.x = 120.4; r.player.y = -90.6;
  assert.deepEqual(leaveBody(r), { day: 5, x: 120, y: -91, keeper: r.keeper, coat: "own", held: [r.weapons[0].id] });
});
test("it lies in a later daily night only, near enough to find, out of the water and clear of anything else", () => {
  for (const [day, daily] of [[5, 5], [6, 5], [4, 0]]) { const r = night(); r.daily = daily; assert.ok(!layBody(r, { ...old, day })); assert.equal(r.body, undefined); }
  for (const place of ["yard", "fen", "works", "school", "fair"]) for (let seed = 1; seed < 9; seed++) for (const [x, y] of [[0, 0], [600, -200], [-90000, 40]]) {
    const r = night(place, seed); assert.ok(layBody(r, { ...old, x, y }));
    for (let i = 0; i < 20; i++) { step(r, STEP, still); wakeBody(r, STEP); }
    const b = r.body, d = Math.hypot(b.x, b.y); assert.ok(d > 400 && d < 1110, `${place} ${d}`);
    assert.ok([...r.sites, ...r.stalls].every((s) => Math.hypot(s.x - b.x, s.y - b.y) > 125), place);
    assert.ok(!featuresIn(r, b.x - 400, b.y - 400, b.x + 400, b.y + 400).some((f) => f.kind === "pool" && inPool(f, b.x, b.y)), place);
  }
});
test("it gets up, says one thing and goes, and only once", () => {
  const r = night(); layBody(r, old); r.body.laid = true; const said = [];
  for (let i = 0; i < 60; i++) said.push(wakeBody(r, STEP)); assert.ok(said.every((s) => !s)); assert.equal(bodyShows(r.body).up, 0);
  r.player.x = r.body.x + 40; r.player.y = r.body.y; for (let i = 0; i < 15 / STEP; i++) said.push(wakeBody(r, STEP));
  assert.deepEqual(said.filter(Boolean), ["found", "speaks", "goes"]); assert.equal(r.body.state, "gone"); assert.equal(bodyShows(r.body).there, 0);
});
test("a scored night is the same with it as without it", () => {
  const go = (withIt) => { const r = night("yard", 9); if (withIt) layBody(r, { ...old, x: 420, y: 0 }); for (let i = 0; i < 40 / STEP && r.status === "play"; i++) { step(r, STEP, { x: 1, y: 0, skill: false }); if (withIt) wakeBody(r, STEP); r.events.length = 0; } return [r.t, r.kills, r.xp, r.player.hp, r.player.x, r.enemies.length, r.rng.state, r.status]; };
  assert.deepEqual(go(true), go(false));
});
test("it is put away with the night and comes back, and a broken one in a save is dropped", () => {
  const r = night(); layBody(r, old); assert.deepEqual(takeUp(putAway(r)).body, r.body);
  assert.deepEqual(mergeSave({ body: old }).body, old); assert.equal(mergeSave({}).body, null);
  for (const bad of [null, 3, {}, { ...old, day: 0 }, { ...old, x: NaN }, { ...old, keeper: "constructor" }, { ...old, held: "bell" }]) assert.equal(cleanBody(bad), null);
  assert.deepEqual(cleanBody({ ...old, coat: "nonsense", held: ["bell", "toString", 4] }), { ...old, held: ["bell"] });
});
test("the words for it", () => {
  assert.match(words.start(1)[1], /last night/); assert.match(words.start(3)[1], /3 nights ago/); assert.equal(words.found(), "It is you.");
  for (const s of [...words.says, ...words.start(2), words.found("Handbell")]) assert.ok(!/[–—]/.test(s));
});
