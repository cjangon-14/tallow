/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Relics: things found in chests. They stack, take up no room, and last until the run ends.
 * `mods` are added to the keeper's stats once for each copy carried.
 * `one` marks relics that only ever turn up once a night.
 */
export const rarities = {
  common: { name: "Common", weight: 60 },
  rare: { name: "Rare", weight: 28 },
  epic: { name: "Epic", weight: 10 },
  legendary: { name: "Legendary", weight: 2 },
  // Never in an ordinary chest. These are offered, and can be refused.
  cursed: { name: "Cursed", weight: 0 },
};
export const RANKS = ["common", "rare", "epic", "legendary"];

// Share of each rarity by where the chest came from.
const ODDS = {
  poorbox: [60, 28, 10, 2],
  crowned: [38, 38, 19, 5],
  boss: [0, 0, 72, 28],
};

export const relics = {
  molar: { name: "Black Molar", rarity: "common", text: "+{4}% damage", mods: { damage: 0.04 } },
  stub: { name: "Candle End", rarity: "common", text: "+{4}% light, so you see further", mods: { light: 8 } },
  dirt: { name: "Grave Dirt", rarity: "common", text: "+{8} max health", mods: { hp: 8 } },
  heel: { name: "Worn Heel", rarity: "common", text: "+{2}% walking speed", mods: { speed: 3 } },
  gut: { name: "Cat Gut", rarity: "common", text: "Weapons attack {4}% faster", mods: { haste: 0.04 } },
  snuffbox: { name: "Snuffbox", rarity: "common", text: "The lamp uses oil {4}% slower", mods: { oilDrain: -0.08 } },
  thimble: { name: "Thimble", rarity: "common", text: "Tallow (your XP) flies to you from {15}% further away", mods: { pickup: 12 } },
  splinter: { name: "Coffin Splinter", rarity: "common", text: "+{2}% chance to hit for double damage", mods: { crit: 0.02 } },

  ear: { name: "Saint's Ear", rarity: "rare", text: "Weapons reach {9}% further and hit a wider area", mods: { area: 0.09 } },
  leech: { name: "Leech Jar", rarity: "rare", text: "Heals {15} health a minute", mods: { regen: 0.25 } },
  seal: { name: "Wax Seal", rarity: "rare", text: "You take 6% less damage", mods: { taken: 0.94 } },
  hymn: { name: "Hymn Board", rarity: "rare", text: "+{9}% XP", mods: { xp: 0.09 } },
  ring: { name: "Widow's Ring", rarity: "rare", text: "+{5}% damage and +{14} max health", mods: { damage: 0.05, hp: 14 } },
  toe: { name: "Lucky Toe", rarity: "rare", text: "+{35}% luck: chests give rarer relics", mods: { luck: 0.35 } },
  purse: { name: "Dead Man's Purse", rarity: "rare", text: "+{12}% candle stubs (shop money) at the end of the night", mods: { stubs: 0.12 } },

  hook: { name: "Butcher's Hook", rarity: "epic", text: "Enemies below 10% health die at once. Not bosses", mods: { cull: 0.1 } },
  thorns: { name: "Bramble Crown", rarity: "epic", text: "When you are hurt, everything near you takes damage and is pushed back", mods: { thorns: 1 } },
  tongue: { name: "Second Tongue", rarity: "epic", text: "{12}% chance for a weapon to attack twice", mods: { echo: 0.12 } },
  stomach: { name: "Full Stomach", rarity: "epic", text: "Heals {1} health for every 25 enemies killed", mods: { fed: 1 } },
  watch: { name: "Stopped Watch", rarity: "epic", text: "When you are hurt, everything near you freezes for {1} second", mods: { stopped: 1 } },

  heart: { name: "Heart in a Box", rarity: "legendary", one: true, text: "Brings you back once when you die", mods: {} },
  drinker: { name: "The Drinking Lamp", rarity: "legendary", one: true, text: "The emptier your lamp, the harder you hit: up to +80% damage", mods: { drink: 0.8 } },
  choir: { name: "Choir of One", rarity: "legendary", one: true, text: "Every 40 kills, a great bell hurts everything around you", mods: { choir: 1 } },
  thumb: { name: "Render's Thumb", rarity: "legendary", one: true, text: "18% of the enemies you kill burst and hurt the others", mods: { thumb: 0.18 } },
  robber: { name: "Grave Robber's Hands", rarity: "legendary", one: true, text: "From now on every relic you find comes twice", mods: { twofold: 1 } },

  // Out there only once their goal is done. See goals.js.
  ledger: { name: "Sexton's Ledger", rarity: "rare", lock: true, text: "Weapons attack {5}% faster and reach {5}% further", mods: { haste: 0.05, area: 0.05 } },
  coin: { name: "The Ferryman's Coin", rarity: "epic", lock: true, text: "+{25} max health, and you take 8% less damage", mods: { hp: 25, taken: 0.92 } },
  clapper: { name: "Bell Clapper", rarity: "epic", lock: true, text: "{20}% shorter skill cooldown", mods: { quick: 0.2 } },
  wick: { name: "The Last Wick", rarity: "legendary", one: true, lock: true, text: "Your lamp never falls below half", mods: { keep: 0.5 } },
  mirror: { name: "Drowned Mirror", rarity: "legendary", one: true, lock: true, text: "30% chance for a weapon to attack twice", mods: { echo: 0.3 } },

  ribbon: { name: "Her Other Ribbon", rarity: "epic", lock: true, text: "Heals {12} health every time you gain a level", mods: { mend: 12 } },

  // `text` is what it gives, `cost` is what it takes.
  oath: { name: "The Oath", rarity: "cursed", one: true, text: "+40% damage", cost: "Your lamp uses oil twice as fast", mods: { damage: 0.4, oilMult: 2 } },
  caul: { name: "The Caul", rarity: "cursed", one: true, text: "Weapons attack 30% faster", cost: "You have a third less health", mods: { haste: 0.3, hpMult: 0.67 } },
  veil: { name: "Widow's Veil", rarity: "cursed", one: true, text: "Weapons reach 40% further and hit a wider area", cost: "Your light is a third smaller", mods: { area: 0.4, lightMult: 0.67 } },
  debt: { name: "The Debt", rarity: "cursed", one: true, text: "Twice the candle stubs (shop money) at the end of the night", cost: "A third more enemies come", mods: { stubs: 1, swarm: 1.33 } },
  jaw: { name: "The Hinged Jaw", rarity: "cursed", one: true, text: "+30% chance to hit for double damage", cost: "You take 35% more damage", mods: { crit: 0.3, taken: 1.35 } },
  hunger: { name: "The Hunger", rarity: "cursed", one: true, text: "+50% XP", cost: "Your health drains until it reaches half", mods: { xp: 0.5, fever: 1.2 } },
};

export const relicCount = (run, id) => run.relics.find((r) => r.id === id)?.n ?? 0;

/** Picks a relic for a chest from `source`: "poorbox", "crowned" or "boss". Never one of `not`. */
export function rollRelic(run, source = "poorbox", not = []) {
  const luck = 1 + run.stats.luck;
  const open = (id) => !not.includes(id) && (!relics[id].one || !relicCount(run, id)) && (!relics[id].lock || run.unlocked.includes(id));
  const odds = ODDS[source].map((w, i) => w * [1 / luck, 1, luck, luck][i]);
  let r = run.rng.next() * odds.reduce((a, b) => a + b, 0), i = 0;
  while (i < odds.length - 1 && (r -= odds[i]) > 0) i++;
  let pool = Object.keys(relics).filter((id) => relics[id].rarity === RANKS[i] && open(id));
  // Every legendary found already: the next best thing.
  if (!pool.length) pool = Object.keys(relics).filter((id) => relics[id].rarity === "epic" && open(id));
  const id = run.rng.pick(pool);
  return { kind: "relic", id, n: run.stats.twofold && !relics[id].one ? 2 : 1 };
}

/**
 * What goes past on the reel before it stops. For show only: what is in the chest is already settled, so this takes its
 * own random numbers and never the night's. The mix is what this kind of chest really gives, plus one of each better sort.
 */
export function passingBy(run, source, count, random = Math.random) {
  const luck = 1 + run.stats.luck, odds = ODDS[source].map((w, i) => w * [1 / luck, 1, luck, luck][i]), sum = odds.reduce((a, b) => a + b, 0);
  const of = (rank) => { const pool = Object.keys(relics).filter((id) => relics[id].rarity === RANKS[rank] && (!relics[id].lock || run.unlocked.includes(id))); return pool[Math.floor(random() * pool.length)]; };
  const list = Array.from({ length: count }, () => { let r = random() * sum, i = 0; while (i < odds.length - 1 && (r -= odds[i]) > 0) i++; return of(i); });
  for (const rank of [2, 3]) list[Math.floor(random() * count)] = of(rank);
  return list;
}

/** One cursed thing nobody has taken yet, or null when they have all been taken. */
export function rollCurse(run) {
  const left = Object.keys(relics).filter((id) => relics[id].rarity === "cursed" && !relicCount(run, id));
  return left.length ? run.rng.pick(left) : null;
}
