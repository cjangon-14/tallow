/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// What came with 3.8.0: who comes out after the first dawn, the unpicker, and a button for the scales.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stayOut, unpick, hurtPlayer, STEP } from "../js/engine/world.js";
import { spawnEnemy, hurtEnemy, UNPICK } from "../js/engine/combat.js";
import { applyUpgrade, upgradePool } from "../js/engine/upgrades.js";
import { enemies, weapons, MAX_LEVEL } from "../js/engine/data.js";
import { needle } from "../js/engine/stalls.js";
import { deadly, pages } from "../js/register.js";
import * as text from "../js/text.js";

const still = { x: 0, y: 0 }, late = Object.keys(enemies).filter((id) => enemies[id].late);
/** A night with nobody in it and nothing to say. */
function quiet(o = {}) { const r = createRun({ seed: 7, place: "yard", ...o }); r.weapons = []; r.player.hp = r.player.maxHp = 1e6; r.director.calm = 1e9; r.director.nextScare = r.terrorAt = r.hapAt = r.huntT = r.jobAt = 1e9; r.director.spawnT = 1e9; r.director.giftT = r.director.boonT = 1e9; return r; }
const go = (r, s, input = still) => { const seen = []; for (let i = 0; i < s * 60 && r.status === "play"; i++) { step(r, STEP, input); seen.push(...r.events); r.events.length = 0; } return seen; };

test("the late ones are described everywhere, and never come on an ordinary or a scored night", () => {
  assert.deepEqual(late.sort(), ["digger", "mute", "verger"]);
  for (const id of late) { assert.ok(text.arrivals[id] && text.bestiary.some((b) => b[0] === id) && deadly.includes(id) && pages.find((p) => p.id === "dead").lines[id]); assert.notEqual(text.deathLine(id), text.deathLine("fever")); }
  for (let seed = 0; seed < 30; seed++) assert.ok(!createRun({ seed }).plan.joins.some((j) => enemies[j.type].late));
  for (const tame of [false, true]) { const r = createRun({ seed: 3, tame, place: "yard" }); r.t = 485; r.status = "won"; r.dawned.push("yard"); assert.ok(stayOut(r)); assert.equal(late.every((id) => r.plan.joins.some((j) => j.type === id)), !tame); assert.equal(late.some((id) => r.plan.joins.some((j) => j.type === id)), !tame); }
});

test("an Iron Verger takes six seconds however hard it is hit, and is not moved or stunned", () => {
  const r = quiet(), e = spawnEnemy(r, "verger", 300, 0); let n = 0;
  hurtEnemy(r, e, 1e9, 9000, 0); assert.ok(!e.dead); e.stun = 3;
  while (!e.dead && n < 60 * 20) { hurtEnemy(r, e, 1e9); r.enemies = r.enemies.filter((x) => !x.dead); step(r, STEP, { x: -1, y: 0 }); r.events.length = 0; n++; }
  assert.ok(n > 60 * 4.5 && n < 60 * 7, `${(n / 60).toFixed(1)} seconds`);
  const f = spawnEnemy(quiet(), "verger", 300, 0); hurtEnemy(r, f, 1, 600, 0); assert.ok(f.kx < 12);
});

test("a Gravedigger digs under whoever stands still, even if he does not live to see it, and moving is enough", () => {
  for (const moves of [false, true]) {
    const r = quiet(), hp = r.player.hp; r.stood = moves ? 0 : 5; const e = spawnEnemy(r, "digger", 300, 0); let seen = [];
    for (let i = 0; i < 60 && !r.strikes.length; i++) seen = seen.concat(go(r, STEP)); assert.ok(r.strikes.length); e.dead = true;
    assert.equal(seen.some((x) => x.t === "digs"), !moves);
    go(r, 2.2, moves ? { x: 0, y: 1 } : still); assert.equal(r.player.hp < hp - 1, !moves);
  }
});

test("whoever walks beside a Mute is hard to hurt until it is dead", () => {
  const r = quiet(), m = spawnEnemy(r, "mute", 300, 0), k = spawnEnemy(r, "tub", 340, 0), far = spawnEnemy(r, "tub", -300, 0); go(r, 0.4);
  const lose = (e) => { const was = e.hp; hurtEnemy(r, e, 10, 500, 0); return was - e.hp; }; assert.ok(Math.abs(lose(k) - 3) < 0.01); assert.equal(k.kx < 5, true); assert.equal(Math.round(lose(far)), 10);
  hurtEnemy(r, m, 1e9); go(r, 0.4); assert.equal(Math.round(lose(k)), 10);
});

test("no single blow from a late one takes a whole bar", () => { const r = quiet(); r.player.maxHp = r.player.hp = 100; hurtPlayer(r, 1e6, "verger"); assert.ok(Math.abs(r.player.hp - 45) < 0.01); });

test("cutting a charm out empties the pocket and leaves whatever has evolved alone", () => {
  const r = quiet(); for (let i = 0; i < MAX_LEVEL; i++) applyUpgrade(r, { kind: "weapon", id: "embers" }); const id = weapons.embers.charm; for (let i = 0; i < 3; i++) applyUpgrade(r, { kind: "charm", id });
  const with3 = r.stats.haste; assert.equal(unpick(r, id), false, "not without an unpicker");
  r.unpickers = 1; assert.equal(unpick(r, "nothing"), false); applyUpgrade(r, { kind: "evolve", id: "embers" }); assert.ok(unpick(r, id));
  assert.equal(r.unpickers, 0); assert.equal(r.charms.length, 0); assert.ok(r.stats.haste < with3); assert.ok(r.weapons[0].evolved); assert.ok(upgradePool(r).some((o) => o.kind === "charm" && o.id === id && o.level === 1)); assert.equal(unpick(r, id), false);
});

test("unpickers are rare, never on a scored night already under way, and at most one between dawns", () => {
  assert.ok(1 - (1 - UNPICK.crowned) ** 5 * (1 - UNPICK.boss) < 0.3);
  const found = (tame) => { let n = 0; for (let seed = 0; seed < 40; seed++) { const r = quiet({ seed, tame }); for (let i = 0; i < 60; i++) { const e = spawnEnemy(r, "kneeler", 200, 0, { elite: true }); hurtEnemy(r, e, 1e9); } const got = r.drops.filter((d) => d.kind === "unpicker").length; assert.ok(got <= 1); n += got; } return n; };
  assert.equal(found(true), 0); assert.ok(found(false) > 20);
  const r = quiet(); r.drops.push({ kind: "unpicker", x: 0, y: 0, px: 0, py: 0, v: 0, age: 0, pull: 0 }); go(r, 0.1); assert.equal(r.unpickers, 1);
});

test("on the scales the skill button stops the needle, and the skill is kept for later", () => {
  const r = quiet({ place: "fair" }); go(r, 0.1); const s = r.stalls.find((x) => x.kind === "scales"); r.stalls = [s]; r.sites = []; r.jobAt = 1e9; Object.assign(r.player, { x: s.x, y: s.y, px: s.x, py: s.y }); go(r, 3.2); assert.equal(s.state, "on");
  for (let i = 0; i < 60 * 40 && s.state === "on"; i++) { const now = s.on && !(s.shown > 0) && s.t > 0.3 && Math.abs(needle(s) - s.gold) < 0.03; step(r, STEP, { x: 0, y: 0, skill: now }); r.events.length = 0; assert.equal(r.skillT, 0); }
  assert.equal(r.deeds.scales, 1); assert.equal(s.won, 3); assert.equal(r.status, "reliquary");
});

test("the help page can name wherever an enemy is found", async () => {
  const { places } = await import("../js/engine/places.js"), { readFile } = await import("node:fs/promises"), ui = await readFile(new URL("../js/ui.js", import.meta.url), "utf8");
  for (const [id, , , where] of text.bestiary) assert.ok(!where || where === "late" || places[where], id);
  assert.ok(ui.includes("places[where] ?"), "late is not a place, so it must be looked up first");
});
