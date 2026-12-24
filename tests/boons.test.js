/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, STEP } from "../js/engine/world.js";
import { boons, boonIds, boonsFor } from "../js/engine/boons.js";
import { charms, tell, weapons, evolutions, chandlery } from "../js/engine/data.js";
import { relics } from "../js/engine/relics.js";
import { drop, spawnEnemy, hurtEnemy } from "../js/engine/combat.js";
import { applyUpgrade } from "../js/engine/upgrades.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { pickups, picked } from "../js/text.js";
import { iconIds } from "../js/icons.js";

const still = { x: 0, y: 0 };
const quiet = (opts) => { const r = createRun({ place: "yard", ...opts }); const d = r.director; d.spawnT = d.nextScare = d.giftT = d.boonT = 1e9; r.plan.joins = []; r.plan.elites = []; r.hapAt = 1e9; r.weapons = []; step(r, STEP, still); r.enemies = []; r.drops = []; return r; };
const go = (r, s, input = still) => { const said = []; for (let i = 0; i < Math.round(s / STEP); i++) { r.player.hp = Math.max(r.player.hp, 50); step(r, STEP, input); said.push(...r.events.splice(0)); } return said; };
const give = (r, kind) => { r.drops.push(drop(kind, r.player.x, r.player.y)); return go(r, STEP * 2); };

test("each short-lived one doubles what it says, for as long as it says, and then lets go", () => {
  for (const [id, stat] of [["fury", "damage"], ["swift", "speed"], ["wise", "xp"], ["flurry", "haste"], ["reach", "area"]]) {
    const r = quiet({}), was = r.stats[stat]; give(r, id); assert.equal(r.stats[stat], was * 2);
    // Growing stronger in the meantime must not lose it or double it again.
    applyUpgrade(r, { kind: "relic", id: "dirt", n: 1 }); assert.equal(r.stats[stat], was * 2);
    go(r, boons[id].lasts / 2); give(r, id); assert.equal(r.stats[stat], was * 2, "a second one starts the time again");
    go(r, boons[id].lasts - 1); assert.equal(r.stats[stat], was * 2); const said = go(r, 1.2); assert.equal(r.stats[stat], was); assert.ok(said.some((e) => e.t === "boonend" && e.id === id));
  }
});

test("half the skill cooldown really is half, also for a skill that is already resting", () => {
  const wait = (rush) => { const r = quiet({}); step(r, STEP, { ...still, skill: true }); if (rush) give(r, "rush"); let t = 0; while (r.skillT > 0 && t < 99) { go(r, STEP); t += STEP; } return t; };
  assert.ok(Math.abs(wait(true) / wait(false) - 0.5) < 0.01);
});

test("every one of them turns up in a night, a walk away, and never pile up", () => {
  const r = createRun({ seed: 4 }), seen = new Set(); r.weapons = [];
  for (let i = 0; i < 420 / STEP; i++) { r.player.hp = 100; r.enemies.length = 0; step(r, STEP, still); r.events.length = 0; if (r.status !== "play") r.status = "play"; const lying = r.drops.filter((d) => boons[d.kind]); assert.ok(lying.length <= 2); for (const d of lying) { if (!seen.has(d.kind)) assert.ok(Math.hypot(d.x - r.player.x, d.y - r.player.y) > 180); seen.add(d.kind); } if (lying.length > 1) r.drops = r.drops.filter((d) => !boons[d.kind]); }
  assert.deepEqual([...seen].sort(), [...boonIds].sort());
});

test("a night put away with one running takes it up with the same time left", () => {
  const r = quiet({}); give(r, "fury"); go(r, 3); const k = takeUp(putAway(r)); assert.deepEqual(k.boons, r.boons); go(k, 10); go(r, 10); assert.equal(k.stats.damage, r.stats.damage); assert.deepEqual(k.boons, {});
});

test("everything picked up says what it did, and says so truthfully", () => {
  for (const id of boonIds) { assert.ok(iconIds.includes(id) && pickups[id]); assert.match(picked({ kind: id }, {})[1], new RegExp(`${boons[id].lasts} seconds`)); }
  for (const kind of ["oil", "lure", "passing"]) assert.ok(pickups[kind] && picked({ kind }, {}).length === 3);
  const broth = (hp, opts) => { const r = quiet(opts); r.player.hp = hp; r.drops.push(drop("broth", 0, 0)); step(r, STEP, still); const e = r.events.find((x) => x.t === "take"); return picked(e, r); };
  assert.equal(broth(50, {})[0], "+28 health"); assert.equal(broth(90, {})[0], "+10 health"); assert.match(broth(100, {})[1], /full health/); assert.match(broth(50, { vows: ["bread"] })[1], /No Bread/);
  assert.equal(picked({ kind: "tallow" }, {}), null);
});

test("descriptions carry real numbers that match the rules", () => {
  assert.equal(tell(charms.rope.text, 3, 2).match(/20 → 30%/)?.[0], "20 → 30%"); assert.match(tell(charms.rosary.text, 2), /\+32 max health, and heals 30 health/);
  for (const [id, k] of [["bellows", 100], ["rope", 100], ["whetstone", 100], ["eye", 100], ["prayer", 100], ["chalk", 100], ["penny", 100], ["knife", 100], ["shroud", -100]]) assert.equal(Number(charms[id].text.match(/\{([\d.]+)\}/)[1]), Math.round(charms[id].step * k), id);
  for (const x of [...Object.values(charms), ...Object.values(relics), ...Object.values(chandlery)]) assert.doesNotMatch(tell(x.text), /[{}]|areas? (is|are)|better things|a little/i, x.name);
  for (const w of Object.values(weapons)) assert.ok(evolutions[w.evo] && charms[w.charm]);
});

test("a shield takes three blows and no more, and none of them hurt", () => {
  const r = quiet({}), hit = () => { r.player.hurtT = 0; r.hurtPlayer(10, "kneeler"); return r.events.splice(0); };
  give(r, "shield"); r.player.hp = 90; r.stats.regen = 0; for (const left of [2, 1, 0]) assert.equal(hit().find((e) => e.t === "blocked").left, left); assert.equal(r.player.hp, 90); assert.ok(!r.boons.shield); hit(); assert.ok(r.player.hp < 90);
  give(r, "shield"); hit(); give(r, "shield"); assert.equal(r.guard, 3); go(r, boons.shield.lasts + 0.1); assert.ok(!r.boons.shield);
});
test("life steal heals for what is put down, and is never found by somebody who swore to No Bread", () => {
  const r = quiet({}); give(r, "thirst"); r.stats.regen = 0; r.player.hp = 60; for (let i = 0; i < 10; i++) hurtEnemy(r, spawnEnemy(r, "kneeler", 300, 0), 9999); assert.equal(r.player.hp, 65);
  assert.ok(!boonsFor({ vows: ["bread"] }).includes("thirst")); assert.equal(boonsFor({ vows: [] }).length, boonIds.length);
});
test("a freeze stops everything but the great ones, and then lets go", () => {
  const r = quiet({}); give(r, "freeze"); const e = spawnEnemy(r, "kneeler", 300, 0); go(r, STEP * 2); const x = e.x; go(r, 2); assert.ok(Math.abs(e.x - x) < 1); go(r, 5); assert.ok(e.dead || Math.abs(e.x - x) > 20);
});
