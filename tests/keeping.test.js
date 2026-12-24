/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stayOut, STEP } from "../js/engine/world.js";
import { botInput, botAnswer } from "../js/engine/bot.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { placeIds } from "../js/engine/places.js";
import { playable } from "../js/left.js";
import { VERSION } from "../js/version.js";
import { utcDay } from "../js/daily.js";
import { soon, later } from "../js/engine/later.js";

/** One step of a night whose keeper cannot die. Returns what happened in it. */
function go(r) {
  r.player.hp = r.player.maxHp; step(r, STEP, botInput(r));
  const said = JSON.stringify(r.events); r.events.length = 0;
  while (botAnswer(r));
  return said;
}

for (const [i, place] of placeIds.entries()) test(`a night in the ${place} goes on exactly as it would have`, () => {
  const run = createRun({ seed: 77 + i, place, keeper: ["maud", "ashe", "isolde", "crake", "maud"][i], night: i % 3, pal: [null, "dog", "child", "dog", null][i] });
  let checks = 0, biggest = 0;
  for (let k = 0; run.t < 400; k++) {
    go(run);
    if (k % 1700) continue;
    const text = putAway(run), copy = takeUp(text);
    biggest = Math.max(biggest, text.length);
    for (let j = 0; j < 240; j++) assert.equal(go(copy), go(run), `${place} at ${run.t}`);
    assert.equal(putAway(copy), putAway(run)); checks++;
  }
  assert.ok(checks > 8); assert.ok(biggest < 600_000, `${biggest} characters`);
});

test("scares on their way still arrive after a night is taken up", () => {
  const more = { dusk: {}, fright: {}, closer: {}, flick: { dur: 0.3 }, elsewhere: { place: "fen" }, nextparish: {}, waiting: {}, gutter: {}, burst: { face: true }, knock: { a: 1 }, bell: {}, rain: { x: 10, y: 0, r: 46 }, another: { type: "ferryman" }, scorch: { spots: [{ x: 0, y: 0, r: 60 }], x: 0, y: 0, n: 0 }, ring: { w: { id: "bell", level: 4, evolved: null, dealt: 0 }, wide: 1.3 }, swing: { w: { id: "spade", level: 3, evolved: null, dealt: 0 }, a: 1 } };
  assert.deepEqual(Object.keys(soon).sort(), Object.keys(more).sort(), "every kind is tried here");
  for (const what in more) {
    const run = createRun({ seed: 9 }); for (let k = 0; k < 600; k++) go(run);
    later(run, 0.5, what, more[what]);
    const copy = takeUp(putAway(run)); let all = "";
    for (let j = 0; j < 120; j++) { const said = go(run); assert.equal(go(copy), said, what); all += said; }
    if (what === "burst") assert.match(all, /"face"/);
  }
});

test("what points at something points at the same thing afterwards", () => {
  const run = createRun({ seed: 3 }), e = { x: 1, y: 2, hp: 5 };
  run.enemies = [e]; run.bosses = [e]; run.shots = [{ target: e, w: run.weapons[0], hit: new Set([e]), life: Infinity }]; run.player.fx = -0;
  const back = takeUp(putAway(run));
  assert.equal(back.bosses[0], back.enemies[0]); assert.equal(back.shots[0].target, back.enemies[0]); assert.equal(back.shots[0].w, back.weapons[0]);
  assert.ok(back.shots[0].hit.has(back.enemies[0])); assert.equal(back.shots[0].life, Infinity); assert.ok(Object.is(back.player.fx, -0));
});

test("a choice waiting to be made waits with the same offers", () => {
  const run = createRun({ seed: 12 }); run.player.hp = 1e6;
  for (let k = 0; k < 20000 && run.status !== "levelup"; k++) { if (run.status !== "play") botAnswer(run); else step(run, STEP, botInput(run)); }
  assert.equal(run.status, "levelup");
  const back = takeUp(putAway(run)); assert.equal(back.status, "levelup"); assert.deepEqual(back.offers, run.offers);
});

test("staying out after dawn can be put away too", () => {
  const run = createRun({ seed: 4 }); run.t = 480; run.status = "won"; assert.ok(stayOut(run));
  for (let k = 0; k < 900; k++) go(run);
  const back = takeUp(putAway(run)); for (let k = 0; k < 200; k++) assert.equal(go(back), go(run));
});

test("a damaged night is refused", () => {
  const text = putAway(createRun({ seed: 1 }));
  for (const bad of ["", "null", "{}", text.slice(0, -40), '{"rng":1,"run":{"enemies":[]}}']) assert.throws(() => takeUp(bad));
});

test("a night can be carried on by the same version, and a scored one only around its own day", () => {
  const now = Date.now(), today = utcDay(now), [a, b, c] = VERSION.split(".").map(Number), n = (v, about = {}) => ({ v, about });
  assert.ok(playable(n(VERSION), now)); assert.ok(playable(n(`${a}.${b}.${c + 1}`), now)); assert.ok(!playable(n(`${a}.${b + 1}.0`), now)); assert.ok(!playable(null, now));
  for (const [day, ok] of [[today, true], [today + 1, true], [today - 1, true], [today - 2, false]]) assert.equal(playable(n(VERSION, { counts: true, day }), now), ok);
  assert.ok(playable(n(VERSION, { counts: false, day: today - 9 }), now), "a practice night has no deadline");
});
