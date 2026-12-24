/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Boss Night: all six of the great ones, one after another, with a short rest and a chest between them.
 * The lamp goes out before each, and when it comes back you are standing wherever that one belongs.
 */
import { drop, dropTallow } from "./combat.js";
import { later, soon } from "./later.js";
import { places } from "./places.js";
import { xpNeed } from "./upgrades.js";

const HOME = { deacon: "yard", ferryman: "fen", overseer: "works", headmaster: "school", render: "yard", morning: "works" };
/** They get worse in order, whichever of them it happens to be. */
const HP = [2200, 6500, 14000, 25000, 60000, 115000], REST = 17, FIRST_LEVELS = 7;
export const RUSH_BOSSES = HP.length;
export const freshRush = (rng) => ({ order: [...rng.shuffle(["deacon", "ferryman", "overseer", "headmaster"]), "render", "morning"], at: 0, rest: 11, up: false, moved: true });
export const rushPlace = (rush) => HOME[rush.order[Math.min(rush.at, HP.length - 1)]];
/** Enough to begin with a weapon that can do something about it. */
export const rushXp = () => Array.from({ length: FIRST_LEVELS }, (_, i) => xpNeed(i + 1)).reduce((a, b) => a + b, 0);
export const rushDone = (run) => run.rush.at >= HP.length;
/** How many come at once. They are only there to be fed on. */
export const rushCrowd = (run) => 24 + run.rush.at * 7;

soon.elsewhere = (run, { place }) => {
  run.place = place; run.near = []; run.nearT = 0; run.floods = []; run.wading = false; run.zones = []; run.hostile = []; run.stoke = -99;
  run.events.push({ t: "elsewhere", place });
};

export function stepRush(run, dt, bossIn) {
  const r = run.rush, p = run.player;
  if (run.bosses.length) { r.up = true; return; }
  if (r.up) {
    r.up = false; r.at++;
    if (rushDone(run)) return;
    r.rest = REST; r.moved = false; run.strikes = []; run.hostile = []; run.pull = null;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; dropTallow(run, p.x + Math.cos(a) * 60, p.y + Math.sin(a) * 60, Math.round(run.need * 0.24)); }
    run.drops.push(drop("broth", p.x + 70, p.y + 20), drop("oil", p.x - 70, p.y + 20));
    run.events.push({ t: "rest", n: r.at, of: HP.length, next: r.order[r.at] });
  }
  r.rest -= dt;
  if (!r.moved && r.rest <= 4) {
    r.moved = true; const place = rushPlace(r);
    if (place !== run.place) { run.gutter = 2; run.events.push({ t: "gutter", dur: 2 }); later(run, 0.9, "elsewhere", { place }); }
  }
  if (r.rest > 0) return;
  bossIn(run, r.order[r.at]);
  const b = run.bosses.at(-1); b.hp = b.maxHp = HP[r.at] * run.night.hp; b.dmg *= 1 + r.at * 0.1; r.up = true;
}
export const homeOf = (boss) => places[HOME[boss]].name;
