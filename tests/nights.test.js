/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Sending cards away, going back for a lamp, practising, and what is waiting at home. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRun, step, banish, reroll, choose, kept, canBanish, BANISHES, STEP } from "../js/engine/world.js";
import { drawOffers, upgradePool, applyUpgrade } from "../js/engine/upgrades.js";
import { weapons, evolutions, charms, keepers } from "../js/engine/data.js";
import { relics } from "../js/engine/relics.js";
import { record, deadly, pages } from "../js/register.js";
import { homecomings } from "../js/homes.js";
import { mergeSave, toCode, fromCode } from "../js/store.js";
import { putAway, takeUp } from "../js/engine/keeping.js";
import { namesFor } from "../js/pad.js";

const still = { x: 0, y: 0 }, up = (o) => { const r = createRun({ seed: 4, place: "yard", ...o }); r.offers = drawOffers(r); r.status = "levelup"; return r; };

test("a card sent away is gone for the night, and another one takes its place", () => {
  for (let seed = 1; seed < 40; seed++) {
    const r = up({ seed }), i = r.offers.findIndex(canBanish), gone = r.offers[i], others = r.offers.filter((_, k) => k !== i);
    assert.ok(banish(r, i)); assert.equal(r.offers.length, 3); assert.deepEqual(r.offers.filter((_, k) => k !== i), others, "the other two stay where they are");
    assert.equal(new Set(r.offers.map((o) => o.kind + o.id)).size, 3); assert.equal(r.banishes, BANISHES - 1); assert.equal(r.status, "levelup");
    for (let k = 0; k < 25; k++) assert.ok(!drawOffers(r).some((o) => o.kind === gone.kind && o.id === gone.id));
    const back = takeUp(putAway(r)); assert.deepEqual(back.banished, r.banished); assert.equal(back.banishes, 1);
  }
});
test("only so many, only weapons and charms, and never on a scored night already begun", () => {
  const r = up(); while (r.banishes) assert.ok(banish(r, r.offers.findIndex(canBanish))); assert.ok(!banish(r, 0)); assert.ok(choose(r, 0)); assert.ok(!banish(r, 0));
  const s = up(); s.offers[0] = { kind: "evolve", id: "embers" }; s.offers[1] = { kind: "gift", id: "oil" }; assert.ok(!banish(s, 0) && !banish(s, 1) && !banish(s, 9)); assert.equal(s.banishes, BANISHES);
  assert.equal(createRun({ seed: 1, tame: true }).banishes, 0);
});
test("sending an upgrade away does not take an evolution with it, and there is always something left", () => {
  const r = up(); r.weapons[0].level = 5; r.banished = [`weapon:${r.weapons[0].id}`]; applyUpgrade(r, { kind: "charm", id: weapons[r.weapons[0].id].charm }); assert.ok(upgradePool(r).some((o) => o.kind === "evolve"));
  const s = up(); s.banished = [...Object.keys(weapons).map((id) => `weapon:${id}`), ...Object.keys(charms).map((id) => `charm:${id}`)]; s.offers = [{ kind: "charm", id: "rope", level: 1 }, { kind: "gift", id: "oil" }, { kind: "gift", id: "broth" }]; assert.ok(banish(s, 0)); assert.deepEqual(s.offers[0], { kind: "gift", id: "stubs" }); assert.ok(reroll(s)); assert.equal(s.offers.length, 3);
});
test("a lamp is left where you fell, never on top of you and never out of reach, with the best thing you had", () => {
  for (const [x, y] of [[0, 0], [30, -20], [900, 100], [-40000, 9000]]) { const r = createRun({ seed: 2, place: "fen", lamp: { x, y, relic: "heart" } }), d = r.drops.find((q) => q.kind === "oldlamp"), l = Math.hypot(d.x, d.y); assert.ok(l >= 459 && l <= 1501, String(l)); assert.equal(d.v, "heart"); }
  const r = createRun({ seed: 2 }); assert.equal(kept(r), null); const by = (rank) => Object.keys(relics).find((id) => relics[id].rarity === rank); for (const rank of ["common", "epic", "cursed"]) applyUpgrade(r, { kind: "relic", id: by(rank), n: 1 }); assert.equal(kept(r), by("epic"));
});
test("walking up to it gives it back, fills the lamp, and wakes whoever was there", () => {
  for (const relic of ["heart", null, "nonsense"]) {
    const r = createRun({ seed: 3, place: "yard", lamp: { x: 600, y: 0, relic } }); r.oil = 10; const d = r.drops.find((q) => q.kind === "oldlamp"); r.player.x = d.x; r.player.y = d.y; step(r, STEP, still);
    assert.equal(r.status, "reliquary"); assert.equal(r.opened, "oldlamp"); assert.equal(r.relics.length, 1); if (relic === "heart") { assert.equal(r.relics[0].id, "heart"); assert.equal(r.revives, r.stats.revives + 1); }
    assert.ok(r.oil >= r.stats.oilMax - 1 && r.enemies.length > 4); assert.ok(r.events.some((e) => e.t === "oldlamp")); assert.ok(!r.drops.some((q) => q.kind === "oldlamp"));
  }
});
test("practice begins with what was asked for, and can be made safe", () => {
  const ids = Object.keys(weapons), r = createRun({ seed: 1, place: "yard", practice: { weapons: ids.slice(0, 7), how: 2, safe: true } });
  assert.ok(r.practice); assert.deepEqual(r.weapons.map((w) => w.evolved), ids.slice(0, 5).map((id) => weapons[id].evo)); assert.equal(r.events.length, 0); const hp = r.player.hp; r.hurtPlayer(50, "tub"); assert.equal(r.player.hp, hp);
  const s = createRun({ seed: 1, practice: { weapons: [], how: 0 } }); assert.equal(s.weapons[0].id, keepers.maud.weapon); s.hurtPlayer(20, "tub"); assert.ok(s.player.hp < s.player.maxHp);
  assert.deepEqual(createRun({ seed: 1, practice: { weapons: ["nails", "nails", "x"], how: 1 } }).weapons.map((w) => [w.id, w.level, w.evolved]), [["nails", 5, null]]);
});
test("everybody but Judith has somewhere to go, and it is written down once, when they go in", () => {
  assert.deepEqual(Object.keys(homecomings).sort(), Object.keys(keepers).filter((id) => id !== "judith").sort());
  for (const h of Object.values(homecomings)) assert.ok(h.title && h.lines.length === 4 && h.lines.every((l) => l.length > 30 && !/[—–]/.test(l)));
  const r = createRun({ seed: 1, keeper: "crake" }), seen = {}; r.status = "won"; assert.ok(!record(seen, r, {}).includes("home-crake")); r.indoors = true; const noted = {}; assert.ok(record(seen, r, noted).includes("home-crake")); assert.ok(!record(seen, r, noted).includes("home-crake"));
  r.met = { tall: 2 }; record(seen, r, noted); assert.equal(seen.tall, 2);
});
test("the lamp and the deaths survive a save, and rubbish does not", () => {
  const s = mergeSave({ lamp: { place: "yard", x: 12.4, y: -9, relic: "heart" }, deaths: { tub: 3, listener: 1, nobody: 4, weeper: -2 }, settings: { out: true } });
  assert.deepEqual(s.lamp, { place: "yard", x: 12, y: -9, relic: "heart" }); assert.deepEqual(s.deaths, { tub: 3, listener: 1 }); assert.equal(s.settings.out, true); assert.deepEqual(fromCode(toCode(s)).lamp, s.lamp);
  for (const lamp of [{ place: "moon", x: 1, y: 1 }, { place: "yard", x: "a", y: 1 }, 7, null]) assert.equal(mergeSave({ lamp }).lamp, null);
  const cursed = Object.keys(relics).find((id) => relics[id].rarity === "cursed"); for (const relic of [cursed, "toString", 5, null]) assert.equal(mergeSave({ lamp: { place: "yard", x: 1, y: 1, relic } }).lamp.relic, null);
  assert.equal(mergeSave({}).settings.out, false); assert.ok(deadly.every((id) => pages.some((p) => id in p.lines)));
});
test("every controller has a name for the button that sends a card away", () => { assert.equal(namesFor("Xbox 360 Controller").side, "X"); assert.equal(namesFor("DualSense Wireless Controller").side, "□"); assert.equal(namesFor("Nintendo Switch Pro Controller").side, "Y"); assert.ok(evolutions); });
