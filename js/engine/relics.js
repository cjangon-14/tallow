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
  molar: { name: "Black Molar", rarity: "common", text: "4% more damage", mods: { damage: 0.04 } },
  stub: { name: "Candle End", rarity: "common", text: "Your light reaches a little further", mods: { light: 8 } },
  dirt: { name: "Grave Dirt", rarity: "common", text: "8 more health", mods: { hp: 8 } },
  heel: { name: "Worn Heel", rarity: "common", text: "You walk a little faster", mods: { speed: 3 } },
  gut: { name: "Cat Gut", rarity: "common", text: "Weapons fire 4% faster", mods: { haste: 0.04 } },
  snuffbox: { name: "Snuffbox", rarity: "common", text: "The lamp burns 4% slower", mods: { oilDrain: -0.08 } },
  thimble: { name: "Thimble", rarity: "common", text: "Tallow comes from a little further away", mods: { pickup: 12 } },
  splinter: { name: "Coffin Splinter", rarity: "common", text: "2% chance to do double damage", mods: { crit: 0.02 } },

  ear: { name: "Saint's Ear", rarity: "rare", text: "Areas are 9% larger", mods: { area: 0.09 } },
  leech: { name: "Leech Jar", rarity: "rare", text: "Health slowly comes back", mods: { regen: 0.25 } },
  seal: { name: "Wax Seal", rarity: "rare", text: "You take 6% less damage", mods: { taken: 0.94 } },
  hymn: { name: "Hymn Board", rarity: "rare", text: "9% more experience", mods: { xp: 0.09 } },
  ring: { name: "Widow's Ring", rarity: "rare", text: "5% more damage and 14 more health", mods: { damage: 0.05, hp: 14 } },
  toe: { name: "Lucky Toe", rarity: "rare", text: "Chests hold better things", mods: { luck: 0.35 } },
  purse: { name: "Dead Man's Purse", rarity: "rare", text: "12% more candle stubs at the end of the night", mods: { stubs: 0.12 } },

  hook: { name: "Butcher's Hook", rarity: "epic", text: "Anything but a boss dies at once below 10% health", mods: { cull: 0.1 } },
  thorns: { name: "Bramble Crown", rarity: "epic", text: "When you are hurt, everything near you is hurt worse", mods: { thorns: 1 } },
  tongue: { name: "Second Tongue", rarity: "epic", text: "12% chance for a weapon to strike twice", mods: { echo: 0.12 } },
  stomach: { name: "Full Stomach", rarity: "epic", text: "Every 25 put down gives back 1 health", mods: { fed: 1 } },
  watch: { name: "Stopped Watch", rarity: "epic", text: "When you are hurt, everything near you stops for a second", mods: { stopped: 1 } },

  heart: { name: "Heart in a Box", rarity: "legendary", one: true, text: "The next time you die, you do not", mods: {} },
  drinker: { name: "The Drinking Lamp", rarity: "legendary", one: true, text: "The emptier your lamp, the harder you hit. Up to 80% more damage", mods: { drink: 0.8 } },
  choir: { name: "Choir of One", rarity: "legendary", one: true, text: "Every 40 put down, the great bell rings for them", mods: { choir: 1 } },
  thumb: { name: "Render's Thumb", rarity: "legendary", one: true, text: "What you put down sometimes bursts, and harms the rest", mods: { thumb: 0.18 } },
  robber: { name: "Grave Robber's Hands", rarity: "legendary", one: true, text: "From now on you find two of every relic", mods: { twofold: 1 } },

  // Out there only once their goal is done. See goals.js.
  ledger: { name: "Sexton's Ledger", rarity: "rare", lock: true, text: "Weapons fire 5% faster and areas are 5% larger", mods: { haste: 0.05, area: 0.05 } },
  coin: { name: "The Ferryman's Coin", rarity: "epic", lock: true, text: "25 more health, and you take 8% less damage", mods: { hp: 25, taken: 0.92 } },
  clapper: { name: "Bell Clapper", rarity: "epic", lock: true, text: "Your skill is ready 20% sooner", mods: { quick: 0.2 } },
  wick: { name: "The Last Wick", rarity: "legendary", one: true, lock: true, text: "Your lamp never falls below half", mods: { keep: 0.5 } },
  mirror: { name: "Drowned Mirror", rarity: "legendary", one: true, lock: true, text: "30% chance for a weapon to strike twice", mods: { echo: 0.3 } },

  // `text` is what it gives, `cost` is what it takes.
  oath: { name: "The Oath", rarity: "cursed", one: true, text: "40% more damage", cost: "Your lamp burns twice as fast", mods: { damage: 0.4, oilMult: 2 } },
  caul: { name: "The Caul", rarity: "cursed", one: true, text: "Weapons fire 30% faster", cost: "You have a third less health", mods: { haste: 0.3, hpMult: 0.67 } },
  veil: { name: "Widow's Veil", rarity: "cursed", one: true, text: "Areas are 40% larger", cost: "Your light reaches a third less far", mods: { area: 0.4, lightMult: 0.67 } },
  debt: { name: "The Debt", rarity: "cursed", one: true, text: "Twice the candle stubs at the end of the night", cost: "A third more of them come for you", mods: { stubs: 1, swarm: 1.33 } },
  jaw: { name: "The Hinged Jaw", rarity: "cursed", one: true, text: "30% chance to do double damage", cost: "You take 35% more damage", mods: { crit: 0.3, taken: 1.35 } },
  hunger: { name: "The Hunger", rarity: "cursed", one: true, text: "50% more experience", cost: "Your health drains until it reaches half", mods: { xp: 0.5, fever: 1.2 } },
};

export const relicCount = (run, id) => run.relics.find((r) => r.id === id)?.n ?? 0;

/** Picks a relic for a chest from `source`: "poorbox", "crowned" or "boss". */
export function rollRelic(run, source = "poorbox") {
  const luck = 1 + run.stats.luck;
  const open = (id) => (!relics[id].one || !relicCount(run, id)) && (!relics[id].lock || run.unlocked.includes(id));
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
