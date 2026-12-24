/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The ones that take something away: that each does what its card says, and that doing what it says is enough. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRun, step, STEP } from "../js/engine/world.js";
import { begin, terrors, REACHES, PULLS } from "../js/engine/terrors.js";
import { fright, FRIGHTS } from "../js/engine/director.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { terrors as T } from "../js/engine/terrors.js";
import * as text from "../js/text.js";

const still = { x: 0, y: 0 };
const quiet = (o) => { const r = createRun({ seed: 7, place: "yard", ...o }), d = r.director; d.spawnT = d.nextScare = d.giftT = d.boonT = 1e9; r.hapAt = r.huntT = r.terrorAt = r.jobAt = 1e9; r.plan.joins = []; r.plan.elites = []; r.sites = []; step(r, STEP, still); r.enemies = []; return r; };
const go = (r, s, input = still) => { const all = []; for (let i = 0; i < s * 60; i++) { step(r, STEP, typeof input === "function" ? input(r, i) : input); all.push(...r.events); r.events.length = 0; } return all; };
const got = (e, t) => e.find((x) => x.t === t);

test("the Listener never touches anybody who stands still, and nothing you carry strikes", () => {
  for (let seed = 1; seed < 12; seed++) {
    const r = quiet({ seed }); r.weapons = [{ id: "bell", level: 3, t: 0, angle: 0, evolved: null, dealt: 0, kills: 0, rank: 0 }]; begin(r, "listener"); const hp = r.player.hp, e = go(r, terrors.listener.lasts + 0.2);
    assert.equal(r.player.hp, hp); assert.ok(got(e, "terrorend").good); assert.ok(!got(e, "toll")); assert.ok(e.some((x) => x.t === "click"));
  }
});
test("the Listener comes to footsteps, and it has a face of its own", () => {
  const r = quiet(), hp = r.player.hp; begin(r, "listener"); const e = go(r, 9, (q, i) => ({ x: Math.floor(i / 20) % 2 ? 1 : -1, y: 0 }));
  assert.ok(r.player.hp < hp); assert.equal(got(e, "face").kind, "listener"); assert.equal(got(e, "terrorend").good, false); assert.equal(r.terror, null);
});
test("reaching the light ends it early and fills the lamp", () => {
  const r = quiet(); begin(r, "listener"); r.player.x = r.terror.light.x; r.player.y = r.terror.light.y; const e = go(r, 0.1); assert.ok(got(e, "terrorend").good); assert.ok(r.oil > r.stats.oilMax * 0.98);
});
test("the Tall One only moves when your back is turned", () => {
  const r = quiet(), hp = r.player.hp; r.player.fx = 1; r.player.fy = 0; begin(r, "tall"); go(r, 2); const x = r.terror.x; go(r, 3); assert.ok(r.terror.x >= x - 1, "watched, it does not come"); assert.equal(r.player.hp, hp);
  r.player.fx = -1; const e = go(r, 9); assert.ok(r.player.hp < hp); assert.equal(got(e, "face").kind, "tall");
  const s = quiet(); s.player.fx = 1; s.player.fy = 0; begin(s, "tall"); assert.ok(got(go(s, 17), "terrorend").good, "and it goes away in the end");
});
test("the hands hold you, and pulling both ways gets you free", () => {
  const r = quiet(), hp = r.player.hp; begin(r, "grip"); const x = r.player.x; let e = go(r, 0.5, { x: 1, y: 0 }); assert.equal(r.player.x, x, "you cannot walk");
  e = go(r, 3, (q, i) => ({ x: Math.floor(i / 12) % 2 ? 1 : -1, y: 0 })); assert.ok(got(e, "terrorend").good); assert.equal(r.player.hp, hp); assert.ok(e.filter((q) => q.t === "pull").length >= PULLS);
  const s = quiet(); begin(s, "grip"); e = go(s, 6); assert.equal(got(e, "face").kind, "hand"); assert.ok(s.player.hp < s.player.maxHp && s.player.hp > 0);
});
test("the thief can be caught, and leaves you nearly in the dark if it is not", () => {
  const r = quiet(); begin(r, "thief"); const e = go(r, 23, (q) => { const h = q.terror; if (!h) return still; const x = h.x - q.player.x, y = h.y - q.player.y, l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; }); assert.ok(got(e, "terrorend").good);
  const s = quiet(); begin(s, "thief"); go(s, 1); assert.ok(s.light < s.stats.light * 0.6); const f = go(s, 22); assert.equal(got(f, "terrorend").good, false); assert.ok(s.oil < s.stats.oilMax * 0.1);
});
test("none of them comes on a first night, to a scored night already begun, or beside a boss", () => {
  for (const o of [{ gentle: true }, { tame: true }, { rush: true }, { place: "chimney" }]) { const r = createRun({ seed: 3, ...o }); r.terrorAt = 0; r.player.hp = r.player.maxHp = 1e6; const e = go(r, 20); assert.ok(!got(e, "terror"), JSON.stringify(o)); }
  const r = quiet(); begin(r, "tall"); r.bosses.push({ dead: false }); r.bosses.length = 1; r.enemies = []; step(r, STEP, still); assert.equal(r.terror, null);
});
test("one at a time, all four before any comes back, and a night can be put away in the middle", () => {
  const r = quiet(); r.terrorAt = 0; const seen = []; for (let k = 0; k < 4; k++) { r.director.pending = []; const e = go(r, 0.1); seen.push(got(e, "terror").id); const back = takeUp(putAway(r)); assert.deepEqual(back.terror, r.terror); r.terror = null; r.terrorAt = 0; } assert.equal(new Set(seen).size, 4);
  for (const id of Object.keys(T)) { assert.ok(text.dreadful.after[id], id); if (id !== "thief") assert.ok(text.deaths?.[id] ?? true); assert.ok(REACHES[id] || id === "grip"); }
});
test("every way of looking is used before any of them is used again", () => {
  const r = quiet(), kinds = []; for (let i = 0; i < FRIGHTS.length * 2; i++) { fright(r); kinds.push(r.events.pop().kind); }
  assert.equal(new Set(kinds.slice(0, FRIGHTS.length)).size, FRIGHTS.length); assert.equal(new Set(kinds.slice(FRIGHTS.length)).size, FRIGHTS.length);
});
test("somebody behind you only shows their face if you turn round", () => {
  const start = () => { const r = quiet(), p = r.player; p.fx = 1; p.fy = 0; r.behind = { x: p.x - 60, y: p.y, px: p.x, py: p.y, fx: 1, fy: 0, age: 0 }; return r; };
  let e = go(start(), 10, { x: 1, y: 0 }); assert.ok(got(e, "unbehind") && !got(e, "face"));
  const r = start(), hp = r.player.hp; go(r, 2, { x: 1, y: 0 }); e = go(r, 0.2, { x: -1, y: 0 }); assert.ok(got(e, "face") && got(e, "turned")); assert.equal(r.player.hp, hp, "it is only a fright");
});
