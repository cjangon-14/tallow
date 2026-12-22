import test from "node:test";
import assert from "node:assert/strict";
import { mergeSave, addBest } from "../js/store.js";

test("a damaged save falls back to safe values", () => {
  for (const bad of [null, 5, "x", [], { settings: { volume: "loud", shake: 40 }, stubs: -3, nights: 99, keepers: ["nobody"], best: [null, { t: "a" }] }]) {
    const s = mergeSave(bad);
    assert.ok(s.settings.volume <= 1 && s.settings.shake <= 1);
    assert.ok(s.stubs === 0 && s.nights <= 2 && s.best.length === 0);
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
