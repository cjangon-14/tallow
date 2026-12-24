/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createPacer, STEPS, CHOICES, following, skips, dots, startAt } from "../js/pace.js";

/** A screen of `hz`, and a phone that needs cost(step) ms a frame. Frames come on the beat of the screen. */
function play(p, hz, cost, seconds, graphics = "auto") {
  const beat = 1000 / hz, seen = [];
  for (let t = 0; t < seconds * 1000;) { const s = p.step(graphics), whole = Math.floor(cost(s) / beat), part = cost(s) / beat - whole, ms = beat * Math.max(1, whole + (Math.random() < part ? 1 : 0)); t += ms; if (p.tell(ms)) seen.push(p.step(graphics)); }
  return seen;
}

test("a phone that keeps up is left alone, at 60, 120 and 144", () => {
  for (const hz of [60, 120, 144]) { const p = createPacer(); assert.deepEqual(play(p, hz, () => 4, 60), []); assert.equal(p.step("auto"), 0); }
});
test("below 60 it gives up what it has to, and above that only a little sharpness", () => {
  const slow = createPacer(); play(slow, 60, (s) => [48, 38, 29, 20][s], 60); assert.equal(slow.step("auto"), STEPS.length - 1);
  const fast = createPacer(); play(fast, 120, (s) => [15, 11.5, 9, 7][s], 20); assert.equal(fast.step("auto"), 1);
});
test("if less does not help, it goes back to how it was", () => {
  const p = createPacer(); play(p, 60, () => 33, 40); assert.equal(p.step("auto"), 0);
});
test("it goes back up when there is room, and does not swing to and fro", () => {
  const p = createPacer(3); play(p, 60, () => 5, 200); assert.equal(p.step("auto"), 0);
  const q = createPacer(2), moves = play(q, 60, (s) => [30, 24, 10, 6][s], 600); assert.equal(q.step("auto"), 2); assert.ok(moves.length <= 6, `${moves}`);
});
test("a setting that was chosen is what is drawn, whatever the pacer thinks", () => {
  const p = createPacer(3); assert.equal(p.step("high"), 0); assert.equal(p.step("medium"), 2); assert.equal(p.step("low"), 3); assert.equal(p.step("auto"), 3);
  assert.ok(STEPS.every((s, i) => !i || (s.sharp < STEPS[i - 1].sharp && s.fine <= STEPS[i - 1].fine)));
  for (const [key, words] of Object.entries(CHOICES)) { let w = words[0]; for (const _ of words) w = following(key, w); assert.equal(w, words[0]); }
});
test("saving battery draws every second frame at 120, and none are lost at 60", () => {
  const drawn = (hz, gap) => { let last = 0, n = 0; for (let i = 1; i <= hz; i++) { const t = (i * 1000) / hz; if (!skips(t - last, gap)) { n++; last = t; } } return n; };
  assert.equal(drawn(60, 1000 / 60), 60); assert.equal(drawn(120, 1000 / 60), 60); assert.ok(drawn(144, 1000 / 60) <= 72); assert.equal(drawn(60, 1000 / 30), 30); assert.equal(drawn(120, 1000 / 30), 30);
});
test("a screen with few dots keeps enough of them, and weak phones start lower", () => {
  assert.equal(dots(3, 1), 2); assert.equal(dots(2, 0.5), 1); assert.equal(dots(1, 0.5), 0.6); assert.equal(dots(undefined, 1), 1);
  assert.equal(startAt(8, 8), 0); assert.equal(startAt(4, 8), 1); assert.equal(startAt(2, 8), 2);
});
