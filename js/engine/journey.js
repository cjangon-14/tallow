/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * After the first dawn, for anyone who stays out: the same eight minutes again, somewhere else.
 * Each stretch has its own place, its own boss halfway through and Mother Render at the end of it.
 * What you carry comes along. What is out there gets worse the whole time.
 * Once the sun has come up in all five places there is only the road back to the works, and whoever is standing on it.
 */
import { drop } from "./combat.js";
import { enemies } from "./data.js";
import { planNight } from "./director.js";
import { later, soon } from "./later.js";
import { places, placeIds } from "./places.js";
import { heal } from "./vows.js";

const REST = 11, DARK = 3.2;
/** Seconds since this stretch of the night began. On an ordinary night that is the whole night. */
export const legTime = (run) => run.t - run.legAt;

/** The next place: every one of them once before any comes round again, and never the same one twice running. */
function nextPlace(run) {
  if (!run.road.length) {
    // Where it began counts as one of them.
    const left = placeIds.filter((id) => !run.dawned.includes(id));
    run.road = run.rng.shuffle(left.length ? left : [...placeIds]);
    if (run.road[0] === run.place) run.road.push(run.road.shift());
  }
  return run.road.shift();
}

function arrive(run, place) {
  const d = run.director, t = run.t;
  run.last = place === "road";
  run.leg++; run.legAt = t; run.rest = 0; run.place = place;
  run.enemies = []; run.bosses = []; run.hostile = []; run.strikes = []; run.zones = []; run.shots = []; run.floods = []; run.drops = run.drops.filter((x) => x.kind === "reliquary" || x.kind === "unpicker"); run.sites = [];
  for (const x of run.drops) { x.x = x.px = run.player.x + 60; x.y = x.py = run.player.y; }
  run.near = []; run.nearT = 0; run.ring = null; run.chalk = {}; run.wading = false; run.stoke = -99; run.pull = run.hunter = run.double = run.hap = run.ward = run.glow = run.pit = null; run.leaves = []; run.job = run.juggle = run.terror = run.behind = null; run.terrorAt = t + 65; run.jobAt = t + 100; run.stalls = []; run.stalled = false;
  run.hush = run.frenzy = 0; run.hapAt = t + 125; run.huntT = Math.max(run.huntT, 90);
  if (run.last) {
    // Nothing else will come near it.
    run.hapAt = run.huntT = 1e9; run.plan = { joins: [], elites: [], hour: 9 }; d.pending = []; later(run, 7, "waiting");
    run.events.push({ t: "elsewhere", place, leg: run.leg });
    return;
  }
  // Whatever lives here comes first, and by the end of it so has everything else in the parish.
  const plan = planNight(run.rng, place), here = plan.joins.map((j) => j.type), soonest = [7, 18, 42, 75, 110, 150];
  plan.joins.forEach((j, i) => { j.at = t + soonest[i]; });
  run.rng.shuffle(Object.keys(enemies).filter((id) => !enemies[id].boss && !enemies[id].late && !["kneeler", "chorister", ...places.chimney.own, ...here].includes(id))).forEach((type, i) => plan.joins.push({ type, at: t + 170 + i * 20 }));
  // And some who had better things to do before the sun came up. Sooner each time.
  if (!run.tame) ["digger", "verger", "mute"].forEach((type, i) => plan.joins.push({ type, at: t + (30 + i * 50) / Math.min(3, run.leg) }));
  plan.elites = plan.elites.map((at) => at + t);
  run.plan = plan;
  Object.assign(d, { midBoss: false, render: false, extra: false, boxed: false, boxT: 100, curseT: 75, facesAt: d.faces, falsed: false, calm: 4, nextScare: 30, spawnT: 1.5, pending: [], seen: { ...d.seen } });
  run.events.push({ t: "elsewhere", place, leg: run.leg });
}
/** The sun has been up in every one of them tonight. */
export const everywhere = (run) => placeIds.every((id) => run.dawned.includes(id));
soon.nextparish = (run) => arrive(run, everywhere(run) ? "road" : nextPlace(run));

/** The night goes on, on the far side of the dawn. */
export function stayOut(run) {
  if (run.status !== "won" || run.endless || run.climb || run.rush) return false;
  run.endless = true; run.dawnAt = run.t; run.dawnKills = run.kills; run.status = "play"; run.gutter = 0;
  arrive(run, nextPlace(run));
  return true;
}

/** Another dawn: the crowd lies down, there is a chest and something hot, and then the lamp goes out. */
export function stepJourney(run, dt) {
  if (!run.endless || run.last) return;
  if (!run.rest) {
    if (run.bossKills.filter((id) => id === "render").length <= run.dawned.length) return;
    run.dawned.push(run.place); run.rest = REST;
    const p = run.player;
    for (const e of run.enemies) { e.dead = true; run.events.push({ t: "laid", type: e.type, x: e.x, y: e.y, r: e.r, face: e.face }); }
    run.enemies = []; run.bosses = []; run.hostile = []; run.strikes = []; run.pull = null; run.hap = null; run.hunter = null;
    heal(run, p.maxHp * 0.35);
    run.drops.push(drop("reliquary", p.x + 70, p.y, 1), drop("broth", p.x - 60, p.y + 30), drop("oil", p.x - 60, p.y - 30), drop("lure", p.x, p.y + 80));
    run.events.push({ t: "parish", n: run.dawned.length });
    return;
  }
  const was = run.rest; run.rest = Math.max(0.01, run.rest - dt);
  if (was > DARK && run.rest <= DARK) { run.gutter = DARK - 0.6; run.events.push({ t: "gutter", dur: DARK - 0.6 }); later(run, 1.1, "nextparish"); }
}
