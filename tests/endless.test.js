/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRun, step, stubsEarned, stayOut, STEP } from "../js/engine/world.js";
import { enemies, MAX_ENEMIES } from "../js/engine/data.js";
import { enemyScale } from "../js/engine/combat.js";
import { botInput, botAnswer } from "../js/engine/bot.js";
import { places, placeIds } from "../js/engine/places.js";

const still = { x: 0, y: 0 };
test("after dawn the night can go on, harder every minute, in every place", () => {
  for (const place of placeIds) {
    const r = createRun({ seed: 9, place }); assert.ok(!stayOut(r), "not before dawn"); r.t = 500; r.director.midBoss = r.director.render = true; r.status = "won"; r.dawned = [place]; r.bossKills = [places[place].boss, "render"]; r.plan.elites = [];
    const stubs = stubsEarned(r), hp = enemyScale(r); assert.ok(stayOut(r)); assert.ok(!stayOut(r)); assert.equal(stubsEarned(r), stubs);
    r.player.maxHp = 1e9; const great = new Set(); let tick = 0;
    while (r.t < 500 + 260) { if (r.status !== "play") botAnswer(r); else { step(r, STEP, tick++ % 8 ? still : botInput(r)); r.player.hp = r.player.maxHp = 1e9; } for (const b of r.bosses) { great.add(b.type); b.hp -= b.maxHp / 1500; } r.events.length = 0; assert.ok(r.enemies.length <= MAX_ENEMIES + 40); }
    // The time can run out on a level or a chest. That is not the same as dying.
    while (botAnswer(r));
    assert.ok(great.size >= 1 && great.has(places[r.place].boss), `${place} ${[...great]}`); assert.ok(enemyScale(r) > hp * 1.8); assert.equal(r.status, "play"); assert.ok(Object.keys(enemies).filter((id) => !enemies[id].boss).every((id) => ["kneeler", "chorister", ...places.chimney.own].includes(id) || r.plan.joins.some((j) => j.type === id)));
  }
});
