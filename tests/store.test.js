/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import { goalIds } from "../js/goals.js";
import { placeIds } from "../js/engine/places.js";
import { chandlery } from "../js/engine/data.js";
import test from "node:test";
import assert from "node:assert/strict";
import { mergeSave, addBest, toCode, fromCode } from "../js/store.js";

test("a damaged save falls back to safe values", () => {
  for (const bad of [null, 5, "x", [], { settings: { volume: "loud", shake: 40 }, stubs: -3, nights: 99, keepers: ["nobody"], best: [null, { t: "a" }] }]) {
    const s = mergeSave(bad);
    assert.ok(s.settings.volume <= 1 && s.settings.shake <= 1);
    assert.ok(s.stubs === 0 && s.nights <= 9 && s.best.length === 0);
    assert.deepEqual(s.keepers, ["maud"]);
  }
});

test("a good save survives a round trip", () => {
  const s = mergeSave({ settings: { scares: false, volume: 0.2 }, stubs: 90, meta: { coat: 2 }, keepers: ["maud", "crake"], keeper: "crake", nights: 1, best: [{ t: 10, kills: 3, won: false, night: 0 }] });
  assert.deepEqual(mergeSave(JSON.parse(JSON.stringify(s))), s);
  assert.equal(s.settings.scares, false); assert.equal(s.keeper, "crake");
});

test("best nights: dawn beats dusk, longer beats shorter, five are kept", () => {
  const st = { best: [] }, e = (t, won = false) => ({ t, won, kills: 1, night: 0 });
  assert.equal(addBest(st, e(100)), 0); assert.equal(addBest(st, e(200)), 0); assert.equal(addBest(st, e(550, true)), 0); assert.equal(addBest(st, e(470)), 1);
  addBest(st, e(5)); assert.equal(addBest(st, e(1)), -1); assert.equal(st.best.length, 5);
});

test("a progress code moves everything but the settings, and a damaged one is refused", () => {
  const s = mergeSave({ settings: { volume: 0.1 }, stubs: 321, meta: { coat: 1 }, keepers: ["maud", "isolde"], keeper: "isolde", nights: 2, runs: 9, wins: 3, best: [{ t: 480, kills: 900, won: true, night: 1, keeper: "isolde" }] });
  const { settings, cloud, ...rest } = s, code = toCode(s);
  assert.deepEqual(fromCode(code), rest);
  assert.deepEqual(fromCode(`  ${code.slice(0, 30)}\n${code.slice(30)} `), rest, "line breaks from pasting are fine");
  for (const bad of ["", "hello", null, code.slice(0, -9), code.replace(".", ".A"), code.toLowerCase()]) assert.equal(fromCode(bad), null);
});

test("upgrades cannot go past their limit or be invented", () => {
  assert.deepEqual(Object.keys(mergeSave({ meta: { nonsense: 4, constructor: 2 } }).meta), []);
  assert.ok(mergeSave({ meta: { coat: 99 } }).meta.coat < 99);
});

test("the same progress makes the same code, before and after the page is loaded again", () => {
  const s = mergeSave({ runs: 3 }); s.taught = ["sites", "move", "box"]; s.goals = [...goalIds].reverse().slice(0, 4); s.dawns = [...placeIds].reverse(); s.daily.nights = [{ won: true, t: 500, day: 2, kills: 5, score: 9, bosses: 2 }];
  s.meta = Object.fromEntries(Object.keys(chandlery).reverse().map((k) => [k, 1]));
  assert.equal(toCode(mergeSave(JSON.parse(JSON.stringify(s)))), toCode(s)); assert.equal(toCode({ ...mergeSave({}), ...fromCode(toCode(s)) }), toCode(s));
});

test("the joystick is one of the two there are", () => {
  assert.equal(mergeSave({ settings: { stick: "locked", lefty: true } }).settings.stick, "locked"); const odd = mergeSave({ settings: { stick: "sideways", lefty: "yes" } }).settings; assert.equal(odd.stick, "dynamic"); assert.equal(odd.lefty, false);
});

test("graphics and smoothness are one of the words there are, and older saves get the first", () => {
  const s = mergeSave({ settings: { graphics: "low", smooth: "save" } }).settings; assert.equal(s.graphics, "low"); assert.equal(s.smooth, "save");
  const odd = mergeSave({ settings: { graphics: "locked", smooth: "auto", stick: "low" } }).settings; assert.equal(odd.graphics, "auto"); assert.equal(odd.smooth, "full"); assert.equal(odd.stick, "dynamic");
  assert.equal(mergeSave({ settings: { volume: 0.4 } }).settings.graphics, "auto");
});

test("pickups climb without ever running out of notes, and rows of kills are marked", async () => {
  const { climb, marks } = await import("../js/impacts.js"); for (let n = 1; n < 11; n++) assert.ok(climb(n) > climb(n - 1)); for (let n = 0; n < 500; n++) assert.ok(climb(n) >= 1 && climb(n) <= 4);
  assert.deepEqual([...Array(301).keys()].filter(marks), [10, 25, 50, 100, 200, 300]);
});

test("the notes last read are remembered, and every version in the changelog can be read in the game", async () => {
  const { news } = await import("../js/news.js"), { VERSION } = await import("../js/version.js");
  assert.equal(mergeSave({ news: "3.2.0" }).news, "3.2.0"); for (const bad of [undefined, 3, "<b>", "3.2"]) assert.equal(mergeSave({ news: bad }).news, "");
  assert.equal(news[0].v, VERSION); assert.equal(new Set(news.map((n) => n.v)).size, news.length); assert.ok(news.every((n) => n.date && n.lines.length));
});
