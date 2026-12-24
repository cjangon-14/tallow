/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Stats, level-up offers, reliquaries and weapon anointing. */
import { BASE, weapons, evolutions, charms, keepers, omens, chandlery, wares, kit, takesOf, MAX_WEAPONS, MAX_CHARMS, MAX_LEVEL, FULL, second } from "./data.js";
import { vows, sworn, heal } from "./vows.js";
import { boons } from "./boons.js";
import { relics, RANKS, rollRelic, rollCurse } from "./relics.js";
import { match, partnerOf } from "./pairs.js";

const ADD = ["hp", "regen", "speed", "damage", "haste", "area", "light", "pickup", "oilDrain", "xp", "crit", "slots",
  "luck", "stubs", "cull", "thorns", "echo", "fed", "stopped", "drink", "choir", "thumb", "twofold", "quick", "keep", "smoulder", "rise", "mend"];

export function recalc(run) {
  const s = { ...BASE, taken: 1, swarm: 1, fever: 0, revives: 0, rerolls: 1 };
  const mult = { hpMult: 1, lightMult: 1, oilMult: 1, speedMult: 1 };
  const apply = (mods, n = 1) => {
    for (const [k, v] of Object.entries(mods)) {
      if (ADD.includes(k) || k === "rerolls" || k === "revives" || k === "fever") s[k] += v * n;
      else if (k in mult) mult[k] *= v;
      else if (k === "taken" || k === "swarm") s[k] *= v ** n;
    }
  };
  apply(keepers[run.keeper].mods);
  if (run.omen) apply(omens[run.omen].mods);
  for (const [id, n] of Object.entries(run.meta)) if (chandlery[id]) apply(chandlery[id].mods, n);
  for (const id of run.tonight ?? []) if (wares[id]) apply(wares[id].mods);
  for (const { id, n } of run.carry ?? []) { apply(kit[id].mods); apply(takesOf(id, n)?.[1] ?? {}); }
  for (const id of run.vows ?? []) if (vows[id]) apply(vows[id].mods);
  for (const c of run.charms) {
    const d = charms[c.id];
    s[d.stat] += d.step * c.level;
    if (d.regen) s.regen += d.regen * c.level;
  }
  for (const r of run.relics) apply(relics[r.id].mods, r.n);
  s.cull = Math.min(0.35, s.cull);
  if (sworn(run, "wick")) s.keep = 0;
  for (const w of run.weapons) if (w.evolved) s.light += evolutions[w.evolved].stats.light ?? 0;
  s.hp = Math.round(s.hp * mult.hpMult);
  s.light *= mult.lightMult;
  s.oilDrain = Math.max(0.6, s.oilDrain) * mult.oilMult;
  s.speed *= mult.speedMult;
  for (const id of Object.keys(run.boons)) for (const [k, v] of Object.entries(boons[id].mult)) s[k] *= v;
  const p = run.player;
  if (p.maxHp !== undefined && s.hp > p.maxHp) p.hp += s.hp - p.maxHp;
  p.maxHp = s.hp;
  p.hp = Math.min(p.hp ?? s.hp, s.hp);
  run.stats = s;
  return s;
}

const grown = {};
/** Everything a weapon can do right now. Past the first bar it is worked out once and kept. */
export const weaponStats = (w) => {
  if (!w.evolved) return weapons[w.id].levels[w.level - 1];
  const n = Math.max(0, w.level - MAX_LEVEL);
  return n ? (grown[w.evolved + n] ??= second.slice(0, n).reduce((s, x) => x.grow(s), evolutions[w.evolved].stats)) : evolutions[w.evolved].stats;
};
/** Which of its four looks a weapon has: plain, better, at its best, evolved. */
export const lookOf = (level, evolved) => (evolved ? 3 : level >= MAX_LEVEL ? 2 : level >= 3 ? 1 : 0);

export const canEvolve = (run, w) =>
  !w.evolved && w.level >= MAX_LEVEL && run.charms.some((c) => c.id === weapons[w.id].charm);

/** The charm a weapon is still waiting for, once its own bar is full. */
export const waitsFor = (run, w) => (!w.evolved && w.level >= MAX_LEVEL && !canEvolve(run, w) ? weapons[w.id].charm : null);

/** Every upgrade that is legal right now, with a weight for random draws. */
export function upgradePool(run) {
  const pool = [];
  for (const w of run.weapons) {
    if (canEvolve(run, w)) pool.push({ kind: "evolve", id: w.id, weight: 40 });
    else if (w.level < (w.evolved ? FULL : MAX_LEVEL)) pool.push({ kind: "weapon", id: w.id, level: w.level + 1, weight: 11 });
  }
  if (run.weapons.length < MAX_WEAPONS) {
    for (const id of Object.keys(weapons)) {
      if (!run.weapons.some((w) => w.id === id)) pool.push({ kind: "weapon", id, level: 1, weight: run.weapons.some((w) => w.id === partnerOf(id)) ? 9 : 6 });
    }
  }
  for (const id of Object.keys(charms)) {
    if (charms[id].lock && !run.unlocked.includes(id)) continue;
    const c = run.charms.find((x) => x.id === id);
    // The one a full weapon is waiting for fits even when the pockets are full, or that weapon could never evolve.
    const missing = !c && !run.tame && run.weapons.some((w) => waitsFor(run, w) === id);
    if (c ? c.level >= MAX_LEVEL : !missing && run.charms.length >= MAX_CHARMS + run.stats.slots) continue;
    // Lean slightly towards charms that would anoint a weapon you carry.
    const wanted = run.weapons.some((w) => weapons[w.id].charm === id);
    pool.push({ kind: "charm", id, level: (c?.level ?? 0) + 1, missing, weight: c ? 6 : wanted ? 11 : 3.5 });
  }
  // Whatever was sent away tonight does not come back.
  return run.banished?.length ? pool.filter((o) => o.kind === "evolve" || !run.banished.includes(`${o.kind}:${o.id}`)) : pool;
}

/** One card to take the place of the one at `index`, and not the same as either of the others. */
export function drawAnother(run, index) {
  const rest = run.offers.filter((_, i) => i !== index), has = (o) => rest.some((x) => x.kind === o.kind && x.id === o.id), pool = upgradePool(run).filter((o) => !has(o));
  if (!pool.length) return ["broth", "oil", "stubs"].filter((id) => id !== "broth" || !sworn(run, "bread")).map((id) => ({ kind: "gift", id })).find((o) => !has(o)) ?? { kind: "gift", id: "stubs" };
  let r = run.rng.next() * pool.reduce((a, o) => a + o.weight, 0), i = 0;
  while (i < pool.length - 1 && (r -= pool[i].weight) > 0) i++;
  return pool[i];
}

export function drawOffers(run, n = 3) {
  const pool = upgradePool(run);
  const out = [];
  const draw = (from) => {
    let r = run.rng.next() * from.reduce((a, o) => a + o.weight, 0), i = 0;
    while (i < from.length - 1 && (r -= from[i].weight) > 0) i++;
    out.push(...pool.splice(pool.indexOf(from[i]), 1));
  };
  // A weapon with a full bar always has one of the cards: its evolution, or else the charm it is waiting for.
  const due = run.tame ? [] : pool.filter((o) => o.kind === "evolve"), owed = due.length ? due : pool.filter((o) => o.missing);
  if (owed.length) draw(owed);
  while (out.length < n && pool.length) draw(pool);
  if (owed.length) run.rng.shuffle(out);
  const fill = ["broth", "oil", "stubs"].filter((id) => id !== "broth" || !sworn(run, "bread")).map((id) => ({ kind: "gift", id }));
  while (out.length < n && fill.length) out.push(fill.shift());
  return out;
}

export function applyUpgrade(run, offer) {
  if (offer.kind === "weapon") {
    const w = run.weapons.find((x) => x.id === offer.id);
    if (w) w.level++;
    else run.weapons.push({ id: offer.id, level: 1, t: 0.4, angle: 0, evolved: null, dealt: 0, kills: 0, rank: run.mastery[offer.id] ?? 0 });
    match(run);
  } else if (offer.kind === "evolve") {
    const w = run.weapons.find((x) => x.id === offer.id);
    w.evolved = weapons[w.id].evo;
    w.t = 0;
    run.events.push({ t: "evolve", id: w.evolved });
    match(run);
  } else if (offer.kind === "charm") {
    const c = run.charms.find((x) => x.id === offer.id);
    if (c) c.level++;
    else run.charms.push({ id: offer.id, level: 1 });
  } else if (offer.kind === "relic") {
    const r = run.relics.find((x) => x.id === offer.id);
    if (r) r.n += offer.n;
    else run.relics.push({ id: offer.id, n: offer.n });
    if (offer.id === "heart") run.revives++;
  } else if (offer.id === "broth") heal(run, 40);
  else if (offer.id === "oil") run.oil = run.stats.oilMax;
  else if (offer.id === "stubs") run.bonusStubs += 5;
  recalc(run);
}

/** A poor box holds one relic and nothing else. */
export function openPoorBox(run) {
  const found = rollRelic(run, "poorbox");
  applyUpgrade(run, found);
  return [found];
}

/** What was buried with them. Better odds than a poor box, because somebody had to dig. */
export function openGrave(run) {
  const found = rollRelic(run, "crowned");
  applyUpgrade(run, found);
  run.reward = [found]; run.opened = "grave"; run.status = "reliquary";
  run.events.push({ t: "reliquary" });
}

/** A cursed chest shows what it holds and waits. */
export function offerCurse(run) {
  const id = rollCurse(run);
  if (!id) return;
  run.bargain = id; run.status = "bargain";
  run.events.push({ t: "bargain" });
}
export function answer(run, yes) {
  if (run.status !== "bargain") return false;
  if (yes) { applyUpgrade(run, { kind: "relic", id: run.bargain, n: 1 }); run.deeds.curses++; }
  run.events.push({ t: yes ? "sworn" : "left" });
  run.bargain = null; run.status = "play";
  return true;
}

/**
 * A reliquary holds three different relics, the best one last. From a crowned enemy you keep two of them, and
 * `run.keep` says how many are still to be chosen. From a boss you keep all three. If a weapon is ready to be
 * anointed that happens first, and takes the place of one of the relics.
 */
export function openReliquary(run, source = "crowned") {
  const ready = run.weapons.find((w) => canEvolve(run, w)), got = ready ? [{ kind: "evolve", id: ready.id }] : [], found = [];
  if (ready) applyUpgrade(run, got[0]);
  while (found.length < 3) found.push(rollRelic(run, source, found.map((r) => r.id)));
  found.sort((a, b) => RANKS.indexOf(relics[a.id].rarity) - RANKS.indexOf(relics[b.id].rarity));
  if (source === "boss") for (const r of found) applyUpgrade(run, r);
  else run.keep = ready ? 1 : 2;
  return got.concat(found);
}
/** Keeps the relics at these places among the three. The rest go back in the dark. */
export function keepRelics(run, chosen) {
  const found = run.reward.filter((o) => o.kind === "relic");
  if (run.status !== "reliquary" || !run.keep || new Set(chosen).size !== run.keep || chosen.length !== run.keep || !chosen.every((i) => found[i])) return false;
  for (const i of chosen) applyUpgrade(run, found[i]);
  run.keep = 0; run.reward = []; run.status = "play";
  return true;
}

export const xpNeed = (level) => Math.round(3 + level * 3.6 + Math.pow(level, 2) * 0.74);
