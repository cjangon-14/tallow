/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * One run of Tallow. Pure rules: no DOM, no audio, no wall-clock time.
 * Call step() with a fixed dt and read run.events for anything worth showing.
 *
 *   run.status: "play" | "levelup" | "reliquary" | "bargain" | "path" | "dead" | "won"
 */
import { createRng } from "./rng.js";
import { createGrid } from "./grid.js";
import { kit, enemies, keepers, nights, omens, weapons, PATH_LEVEL, MAX_LEVEL, MAX_WEAPONS, lastOf, bent } from "./data.js";
import { boons, blessed, HITS } from "./boons.js";
import { heal, vowPay } from "./vows.js";
import { rollRelic, relics, RANKS } from "./relics.js";
import { recalc, drawOffers, drawAnother, applyUpgrade, openReliquary, openPoorBox, offerCurse, answer, xpNeed } from "./upgrades.js";
import { stepWeapons, stepShots, stepZones, hurtEnemy, eachInCircle, enemyScale, drop } from "./combat.js";
import { stepEnemies, snuffed } from "./ai.js";
import { planNight, createDirector, stepDirector, wakeGuards, ease } from "./director.js";
import { stayOut, stepJourney } from "./journey.js";
import { stepSites } from "./sites.js";
import { stepJob } from "./jobs.js";
import { stepStalls, weigh } from "./stalls.js";
import { stepLeaves, readLeaf, freshLeaves } from "./leaves.js";
import { stepHappenings, now } from "./happenings.js";
import { stepHunter, stepDouble, stepBehind, dread, FIRST } from "./hunter.js";
import { stepTerrors, silent, dimmed, during } from "./terrors.js";
import { stepPal, freshPal, sparing } from "./pals.js";
import { freshRush, rushPlace, rushXp, rushDone } from "./bossnight.js";
import { useSkill, stepDash, stepWard, stepPaths, choosePath, sheltered } from "./skills.js";
import { stepPlace, placeIds, WADE } from "./places.js";
import { freshClimb } from "./climb.js";
import { turned, isArm, BOTH, BOTH_AT } from "./craft.js";

export { answer, stayOut, choosePath };
export const STEP = 1 / 60;

export function createRun({ seed = 1, keeper = "maud", night = 0, meta = {}, omen = null, unlocked = [], tonight = [], brings = [], vows = [], gentle = false, mastery = {}, pal = null, palRank = 0, rush = false, tame = false, leaves = [], lamp = null, practice = null, craft = 0, arm = null, carry = [], place = placeIds[(seed >>> 0) % placeIds.length] } = {}) {
  const rng = createRng(seed), nightOf = rush ? freshRush(rng) : null;
  if (rush) place = rushPlace(nightOf);
  const run = {
    seed, rng, keeper, place, rush: nightOf, pal: pal && freshPal(pal, palRank), hunter: null, huntT: FIRST + (seed % 40), double: null, behind: null, terror: null, terrorAt: 150 + (seed % 30), terrorBag: [], lastTerror: null, ring: null, chalk: {}, climb: place === "chimney" ? freshClimb() : null, near: [], nearT: 0, beat: 0, wading: false, snag: 0, pull: null, skillT: 0, skillMax: 1, path: null, also: null, craft, relit: 0, carry, second: 0, glow: null, alight: 0, pit: null, sun: null, smoulderT: 0, tonight, vows: [...vows], boons: {}, guard: 0, hap: null, haps: [], hapAt: 125, lastHap: null, unlocked, gentle, sites: [], bargain: null, endless: false, dawnAt: 0, leg: 0, legAt: 0, rest: 0, road: [], dawned: [], dawnKills: 0, last: false, job: null, jobAt: gentle ? 175 : 100, stalls: [], stalled: false, juggle: null, tame, hurtAt: 0, stood: 0, stoodX: 0, stoodY: 0,
    deeds: { boxes: 0, curses: 0, grave: 0, bell: 0, shrine: 0, unhurt: 0, jobs: 0, shy: 0, scales: 0 }, dash: null, ward: null, tally: {}, floods: [], stoke: -99, nightIndex: night, night: nights[night], meta, omen,
    status: "play", t: 0, clock: 0, kills: 0, level: 1, xp: 0, need: xpNeed(1), nextId: 0,
    player: { x: 0, y: 0, px: 0, py: 0, r: 11, fx: 1, fy: 0, mx: 0, my: 0, hurtT: 0, hp: undefined, maxHp: undefined, moving: false },
    weapons: [], pairs: [], bound: [], banishes: 0, banished: [], unpickers: 0, cutLeg: -1, met: {}, mastery, charms: [], relics: [], chain: 0, opened: null, enemies: [], bosses: [], shots: [], hostile: [], zones: [], strikes: [], drops: [],
    bossKills: [], events: [], offers: [], reward: [], keep: 0, oil: 100, light: 205, gutter: 0, hush: 0, frenzy: 0,
    ...freshLeaves(leaves), bonusStubs: 0, by: null, grid: createGrid(), plan: planNight(rng, place), director: createDirector(),
  };
  run.hurtPlayer = (amount, by) => hurtPlayer(run, amount, by);
  if (bent(run, "hunted")) run.huntT *= 0.5;
  const own = isArm(arm) ? arm : keepers[keeper].weapon;
  applyUpgrade(run, { kind: "weapon", id: own });
  if (omen && omens[omen].mods.extraWeapon) {
    applyUpgrade(run, { kind: "weapon", id: rng.pick(Object.keys(weapons).filter((w) => w !== own)) });
  }
  if (tonight.includes("sack")) applyUpgrade(run, { kind: "weapon", id: rng.pick(Object.keys(weapons).filter((id) => !run.weapons.some((w) => w.id === id))) });
  run.oil = run.stats.oilMax;
  run.rerolls = run.stats.rerolls; run.banishes = tame ? 0 : BANISHES;
  run.revives = run.stats.revives;
  // Whatever a keeper never goes out without.
  for (const id of brings) applyUpgrade(run, { kind: "relic", id, n: 1 });
  if (tonight.includes("key")) applyUpgrade(run, rollRelic(run, "crowned"));
  for (const c of carry) if (kit[c.id].start) run.xp += Array.from({ length: kit[c.id].start }, (_, i) => xpNeed(i + 1)).reduce((a, b) => a + b, 0);
  if (rush) { run.xp = rushXp(); run.hapAt = 1e9; }
  if (lamp) leaveLamp(run, lamp);
  if (practice) rehearse(run, practice);
  return run;
}
/** Cards that can be sent away for the rest of a night. */
export const BANISHES = 2;

/** Your lamp, still burning where you fell the last time you were here. Never on top of you, and never too far to walk. */
export function leaveLamp(run, { x, y, relic }) {
  const l = Math.hypot(x, y), d = Math.min(1500, Math.max(460, l)), [ux, uy] = l > 1 ? [x / l, y / l] : [1, 0];
  run.drops.push(drop("oldlamp", ux * d, uy * d, relic && relics[relic] ? relic : null));
}
/** The best thing somebody was carrying. That is what stays with the lamp. Nothing cursed does. */
export const kept = (run) => [...run.relics].filter((r) => relics[r.id].rarity !== "cursed").sort((a, b) => RANKS.indexOf(relics[b.id].rarity) - RANKS.indexOf(relics[a.id].rarity))[0]?.id ?? null;

/** A practice night begins with whatever was asked for, as strong as was asked for. `how` is 0 for new, 1 for a full bar, 2 for evolved. */
function rehearse(run, { weapons: list = [], how = 0, safe = false }) {
  const chosen = [...new Set(list)].filter((id) => weapons[id]).slice(0, MAX_WEAPONS);
  run.practice = true; run.safe = !!safe;
  if (chosen.length) { run.weapons = []; run.pairs = []; run.bound = []; }
  for (const id of chosen) for (let i = 0; i < (how ? MAX_LEVEL : 1); i++) applyUpgrade(run, { kind: "weapon", id });
  if (how === 2) for (const id of chosen) applyUpgrade(run, { kind: "evolve", id });
  run.events.length = 0;
}

export function step(run, dt, input = { x: 0, y: 0 }) {
  if (run.status !== "play") return;
  run.clock += dt;
  run.t += dt;
  if (run.skillT > 0 && (run.skillT -= dt * (blessed(run, "rush") ? 2 : 1)) <= 0) { run.skillT = 0; run.events.push({ t: "skillready" }); }
  if (input.skill && !weigh(run)) useSkill(run);
  stepBoons(run, dt);
  movePlayer(run, dt, input);
  stepLamp(run, dt);
  run.grid.rebuild(run.enemies);
  stepPlace(run, dt);
  stepDirector(run, dt);
  stepEnemies(run, dt);
  stepWard(run, dt);
  stepPaths(run, dt);
  stepHappenings(run, dt);
  stepHunter(run, dt);
  stepDouble(run, dt);
  stepBehind(run, dt);
  stepTerrors(run, dt);
  stepPal(run, dt);
  run.grid.rebuild(run.enemies);
  if (!silent(run)) stepWeapons(run, dt);
  stepShots(run, dt);
  stepZones(run, dt);
  stepHostile(run, dt);
  run.enemies = run.enemies.filter((e) => !e.dead);
  if (run.bosses.some((b) => b.dead)) run.bosses = run.bosses.filter((b) => !b.dead);
  stepJourney(run, dt);
  stepLeaves(run, dt);
  stepDrops(run, dt);
  if (run.status === "play" && !run.rush && !run.last) stepSites(run, dt);
  if (run.status === "play") stepJob(run, dt);
  if (run.status === "play") stepStalls(run, dt);
  run.deeds.unhurt = Math.max(run.deeds.unhurt, run.t - run.hurtAt);

  if (run.player.hp <= 0) return fall(run);
  if (!run.endless && (run.rush ? run.bossKills.length && rushDone(run) : run.bossKills.includes(lastOf(run)))) {
    run.status = "won"; run.dawned.push(run.place);
    run.events.push({ t: "won" });
    return;
  }
  // It was only ever going to stop for somebody who had stayed out as long as it had.
  if (run.last && run.bossKills.includes("before")) { run.status = "won"; run.events.push({ t: "won" }); return; }
  if (run.status === "play") levelCheck(run);
}

function movePlayer(run, dt, input) {
  const p = run.player, s = run.stats;
  p.px = p.x; p.py = p.y;
  let { x, y } = input;
  // A bad value here would poison the position for the rest of the run.
  if (!Number.isFinite(x) || !Number.isFinite(y)) x = y = 0;
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  p.moving = l > 0.08;
  p.mx = p.moving ? x : 0; p.my = p.moving ? y : 0;
  if (stepDash(run, dt)) { /* the charge decides where he goes */ }
  else if (p.moving && during(run, "grip")) { p.fx = x / Math.min(1, l); p.fy = y / Math.min(1, l); }
  else if (p.moving) {
    if (run.snag > 0) { x *= 0.5; y *= 0.5; }
    if (run.wading) { x *= WADE; y *= WADE; }
    p.x += x * s.speed * dt; p.y += y * s.speed * dt;
    p.fx = x / Math.min(1, l); p.fy = y / Math.min(1, l);
  }
  // How long since you were anywhere else.
  if (Math.hypot(p.x - run.stoodX, p.y - run.stoodY) > 46) { run.stood = 0; run.stoodX = p.x; run.stoodY = p.y; } else run.stood += dt;
  // On the end of his rope: it stops short of him, which leaves a moment to get clear.
  if (run.pull) {
    const dx = run.pull.x - p.x, dy = run.pull.y - p.y, l = Math.hypot(dx, dy);
    if (l > 95) { const v = Math.min(l - 95, 340 * dt); p.x += (dx / l) * v; p.y += (dy / l) * v; }
    if (l <= 95 || (run.pull.t -= dt) <= 0) run.pull = null;
  }
  if (run.snag > 0) run.snag -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  heal(run, s.regen * dt);
  if (s.fever && p.hp > p.maxHp / 2) p.hp -= s.fever * dt;
}

/** Each runs out by itself. The stats are worked out again when one does. */
function stepBoons(run, dt) {
  for (const id of Object.keys(run.boons)) if ((run.boons[id] -= dt) <= 0) { delete run.boons[id]; recalc(run); run.events.push({ t: "boonend", id }); }
  // The great ones only wade through it.
  if (blessed(run, "freeze")) for (const e of run.enemies) if (e.boss) e.slow = Math.max(e.slow, 0.1); else e.stun = Math.max(e.stun, 0.1);
}

function stepLamp(run, dt) {
  const s = run.stats;
  run.oil = Math.max(s.keep * s.oilMax, run.oil - s.oilDrain * sparing(run) * dt);
  run.gutter = Math.max(0, run.gutter - dt);
  run.hush = Math.max(0, run.hush - dt);
  run.frenzy = Math.max(0, run.frenzy - dt);
  const full = s.light * (0.5 + 0.5 * Math.pow(run.oil / s.oilMax, 0.6));
  const want = run.gutter > 0 ? full * 0.3 : (now(run, "fog") ? full * 0.62 : full) * (1 - 0.38 * dread(run)) * dimmed(run);
  run.light += (want - run.light) * Math.min(1, dt * (run.gutter > 0 ? 9 : 4));
}

export function hurtPlayer(run, amount, by) {
  const p = run.player;
  if (p.hurtT > 0 || amount <= 0 || run.safe || run.status !== "play" || sheltered(run, by) || (run.sun && turned(run, "golden"))) return;
  if (run.juggle) { p.hurtT = 0.25; run.juggle.n += 2; run.events.push({ t: "catch", x: p.x, y: p.y, n: run.juggle.n }); return; }
  if (blessed(run, "shield")) {
    p.hurtT = 0.5; run.guard--;
    run.events.push({ t: "blocked", x: p.x, y: p.y, left: run.guard });
    if (run.guard <= 0) { delete run.boons.shield; run.events.push({ t: "boonend", id: "shield" }); }
    return;
  }
  // The late ones hit harder all night long, but never so hard that a full bar is gone in one.
  p.hp -= Math.min(amount * run.stats.taken * ease(run, 0.45), enemies[by]?.late ? p.maxHp * 0.55 : Infinity);
  p.hurtT = 0.5;
  run.by = by; run.hurtAt = run.t;
  run.events.push({ t: "hurt", amount, by });
  const { thorns, stopped } = run.stats;
  if (thorns) {
    run.events.push({ t: "thorns", x: p.x, y: p.y, r: 150 });
    eachInCircle(run, p.x, p.y, 150, (e, dx, dy) => { const d = Math.hypot(dx, dy) || 1; hurtEnemy(run, e, 45 * thorns * enemyScale(run), (dx / d) * 160, (dy / d) * 160); });
  }
  if (stopped) eachInCircle(run, p.x, p.y, 170, (e) => { if (!e.boss) e.stun = Math.max(e.stun, stopped); });
}

function fall(run) {
  const p = run.player;
  if (run.revives > 0) {
    run.revives--;
    p.hp = p.maxHp * 0.6;
    p.hurtT = 2.5;
    run.oil = run.stats.oilMax;
    for (const e of [...run.enemies]) {
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < 320) hurtEnemy(run, e, e.boss ? 200 : 9999, (dx / d) * 300, (dy / d) * 300);
    }
    run.enemies = run.enemies.filter((e) => !e.dead);
    run.events.push({ t: "relight" });
    return;
  }
  p.hp = 0;
  run.status = "dead";
  run.events.push({ t: "dead", by: run.by });
}

function stepHostile(run, dt) {
  const p = run.player;
  for (const b of run.hostile) {
    b.px = b.x; b.py = b.y;
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r - 3) { b.life = 0; hurtPlayer(run, b.dmg, b.by); }
  }
  run.hostile = run.hostile.filter((b) => b.life > 0);
  // A blow belongs to whoever is winding it up. No body, no blow.
  run.strikes = run.strikes.filter((s) => !s.src || !(s.src.dead || (s.src.stun > 0 && !(s.src.steady && s.src.stun > 0.125))));
  for (const s of run.strikes) {
    if (s.src) { s.x = s.src.x + s.ox; s.y = s.src.y + s.oy; }
    s.t -= dt;
    if (s.t > 0 || !s.dmg) continue;
    const dx = p.x - s.x, dy = p.y - s.y;
    const along = dx * Math.cos(s.a) + dy * Math.sin(s.a), side = Math.abs(-dx * Math.sin(s.a) + dy * Math.cos(s.a));
    const struck = s.r ? Math.hypot(dx, dy) < s.r + p.r - 6 : along > 0 && along < s.len && side < s.w + p.r - 4;
    if (struck && !run.dash && !sheltered(run, s.by)) { hurtPlayer(run, s.dmg, s.by); if (s.by === "snuffer") snuffed(run, s.src); else if (s.by === "drowned" || s.by === "cloak") run.snag = 1.1; if (s.pull) run.pull = { x: s.x, y: s.y, t: 0.55 }; }
    run.events.push({ t: s.ev ?? "strike", x: s.x, y: s.y, a: s.a, len: s.len, r: s.r });
  }
  run.strikes = run.strikes.filter((s) => s.t > 0);
}

function stepDrops(run, dt) {
  const p = run.player, reach = run.stats.pickup;
  let changed = false;
  for (const d of run.drops) {
    d.px = d.x; d.py = d.y;
    d.age += dt;
    const dx = p.x - d.x, dy = p.y - d.y, l = Math.hypot(dx, dy) || 1;
    if (d.kind === "tallow" && (d.pull > 0 || l < reach)) {
      d.pull = Math.min(620, d.pull + 900 * dt + 40);
      const move = Math.min(l, d.pull * dt);
      d.x += (dx / l) * move; d.y += (dy / l) * move;
    }
    if (l < (d.kind === "tallow" ? 15 : 26)) { d.taken = true; changed = true; take(run, d); }
  }
  if (changed) run.drops = run.drops.filter((d) => !d.taken);
}

function take(run, d) {
  const p = run.player;
  const told = { t: "take", kind: d.kind, v: d.v }, before = p.hp;
  run.events.push(told);
  if (d.kind === "tallow") {
    run.xp += d.v * run.stats.xp * (2 - ease(run, 0.4)) * (now(run, "feast") ? 1.6 : 1);
    // Fat burns worse as the night goes on, so a big crowd never means free light.
    run.oil = Math.min(run.stats.oilMax, run.oil + (1.5 * d.v) / (1 + Math.pow(run.t / 65, 1.35)));
  } else if (d.kind === "oil") run.oil = run.stats.oilMax;
  else if (d.kind === "broth") { heal(run, 28); told.got = Math.round(p.hp - before); }
  // A second one starts the time again. It does not add up.
  else if (boons[d.kind]) { run.boons[d.kind] = boons[d.kind].lasts; if (d.kind === "shield") run.guard = HITS; recalc(run); }
  else if (d.kind === "lure") { for (const o of run.drops) if (o.kind === "tallow") o.pull = 260; }
  else if (d.kind === "passing") {
    run.events.push({ t: "toll", x: p.x, y: p.y, r: 460, big: true });
    for (const e of [...run.enemies]) {
      if (Math.hypot(e.x - p.x, e.y - p.y) < 460) hurtEnemy(run, e, e.boss || e.elite ? 150 : 9999);
    }
    run.enemies = run.enemies.filter((e) => !e.dead);
  } else if (d.kind === "reliquary") {
    run.reward = openReliquary(run, d.v ? "boss" : "crowned");
    run.opened = "reliquary"; run.great = !!d.v;
    run.status = "reliquary";
    run.events.push({ t: "reliquary" });
  } else if (d.kind === "poorbox") {
    run.deeds.boxes++;
    run.reward = openPoorBox(run);
    run.opened = "poorbox";
    run.status = "reliquary";
    run.events.push({ t: "reliquary" });
    // Some of them were left there to be found.
    if (d.v || bent(run, "watched")) wakeGuards(run, d.x, d.y);
  } else if (d.kind === "cursebox") offerCurse(run);
  else if (d.kind === "leaf") readLeaf(run, d.v);
  else if (d.kind === "unpicker") run.unpickers++;
  else if (d.kind === "oldlamp") {
    const found = d.v ? { kind: "relic", id: d.v, n: 1 } : rollRelic(run, "crowned");
    applyUpgrade(run, found); run.oil = run.stats.oilMax;
    run.reward = [found]; run.opened = "oldlamp"; run.status = "reliquary";
    run.events.push({ t: "oldlamp" }, { t: "reliquary" });
    // It was not burning all by itself.
    wakeGuards(run, d.x, d.y);
  }
}

function levelCheck(run) {
  if (run.xp < run.need) return;
  run.xp -= run.need;
  run.level++;
  if (run.stats.mend) heal(run, run.stats.mend);
  run.need = xpNeed(run.level);
  run.offers = drawOffers(run);
  run.status = "levelup";
  run.events.push({ t: "level", n: run.level });
}

export function choose(run, index) {
  const offer = run.offers[index];
  if (run.status !== "levelup" || !offer) return false;
  applyUpgrade(run, offer);
  run.offers = [];
  run.status = "play";
  levelCheck(run);
  // Asked once, when nothing else is waiting for an answer.
  if (run.status === "play" && ((!run.path && run.level >= PATH_LEVEL) || (run.path && !run.also && run.craft >= BOTH && run.level >= BOTH_AT))) run.status = "path";
  return true;
}

export function reroll(run) {
  if (run.status !== "levelup" || run.rerolls <= 0) return false;
  run.rerolls--;
  run.offers = drawOffers(run);
  return true;
}

/** Sends a weapon or a charm away for the rest of the night. Another card takes its place. */
export function banish(run, index) {
  const o = run.offers[index];
  if (run.status !== "levelup" || !(run.banishes > 0) || !canBanish(o)) return false;
  run.banishes--; run.banished.push(`${o.kind}:${o.id}`);
  run.offers[index] = drawAnother(run, index);
  return true;
}
export const canBanish = (o) => o?.kind === "weapon" || o?.kind === "charm";

/**
 * Cuts a charm out of the coat and leaves the pocket empty. All of its levels go with it, and it can be offered again.
 * A weapon that has already evolved does not need its charm any more, so it stays as it is.
 */
export function unpick(run, id) {
  const at = run.charms.findIndex((c) => c.id === id);
  if (run.status !== "play" || !(run.unpickers > 0) || at < 0) return false;
  run.unpickers--; run.charms.splice(at, 1); recalc(run);
  run.oil = Math.min(run.oil, run.stats.oilMax);
  return true;
}

export function closeReliquary(run) {
  if (run.status !== "reliquary" || run.keep) return;
  run.reward = [];
  run.status = "play";
}

/** Paid for bringing whoever went with you back again. */
export const HOME_SAFE = 20;
/** Candle stubs: what a run is worth in the Chandlery. */
export function stubsEarned(run) {
  // The crowd after dawn is ten times the size, and pays about a third as well.
  const after = run.endless ? run.kills - run.dawnKills : 0;
  const base = run.t / 9 + (run.kills - after * 0.7) / 45 + run.bossKills.length * 20 + (run.status === "won" || run.endless ? 40 + (run.pal && run.pal.state !== "lost" ? HOME_SAFE : 0) : 0);
  return Math.floor(base * run.night.stubs * (1 + run.stats.stubs) * (1 + vowPay(run.vows))) + run.bonusStubs;
}
