/**
 * All tunable content: weapons, charms, enemies, keepers, omens, nights and
 * permanent upgrades. No logic here beyond small text helpers.
 * Distances are world units, times are seconds.
 */

export const NIGHT_LENGTH = 480;     // Mother Render rises at this time
export const BOSS_TIME = 210;        // the place's own boss, half way through
export const MAX_WEAPONS = 5;
export const MAX_CHARMS = 5;
export const MAX_LEVEL = 5;
export const MAX_ENEMIES = 420;

export const BASE = {
  hp: 100, regen: 0, speed: 132, damage: 1, crit: 0, slots: 0, haste: 1, area: 1,
  light: 205, pickup: 82, oilMax: 100, oilDrain: 2.1, armor: 0, xp: 1,
  // Mostly relics touch these.
  luck: 0, stubs: 0, cull: 0, thorns: 0, echo: 0, fed: 0, stopped: 0, drink: 0, choir: 0, thumb: 0, twofold: 0, quick: 0, keep: 0, smoulder: 0, rise: 0, mend: 0,
};

/* Weapons ---------------------------------------------------------------- */
// levels[n] is the full stat block at level n + 1; `up` describes the step.
export const weapons = {
  embers: {
    name: "Thrown Embers", charm: "bellows", evo: "cinderchoir",
    blurb: "Throws hot coals at the closest enemy.",
    levels: [
      { cd: 0.95, dmg: 11, count: 1, speed: 340, pierce: 0 },
      { cd: 0.95, dmg: 12, count: 2, speed: 340, pierce: 0 },
      { cd: 0.85, dmg: 15, count: 2, speed: 350, pierce: 1 },
      { cd: 0.85, dmg: 16, count: 3, speed: 350, pierce: 1 },
      { cd: 0.72, dmg: 20, count: 4, speed: 360, pierce: 1 },
    ],
    up: ["", "One more ember", "Hotter, and they pass through one body", "One more ember", "One more ember, thrown faster"],
  },
  bell: {
    name: "Handbell", charm: "rope", evo: "funeraltoll",
    blurb: "Rings out around you, hurting everything near and pushing it back.",
    levels: [
      { cd: 2.5, dmg: 13, radius: 98, knock: 190 },
      { cd: 2.4, dmg: 18, radius: 108, knock: 200 },
      { cd: 2.2, dmg: 23, radius: 120, knock: 210 },
      { cd: 2.0, dmg: 29, radius: 132, knock: 220 },
      { cd: 1.75, dmg: 37, radius: 146, knock: 230 },
    ],
    up: ["", "Louder, and it carries further", "Louder, rung more often", "Louder, and it carries further", "Louder, rung more often"],
  },
  spade: {
    name: "Sexton's Spade", charm: "whetstone", evo: "sextonsdue",
    blurb: "A wide, heavy swing at the closest enemy.",
    levels: [
      { cd: 1.25, dmg: 24, reach: 86, arc: 1.9, knock: 90 },
      { cd: 1.15, dmg: 31, reach: 92, arc: 2.0, knock: 95 },
      { cd: 1.05, dmg: 40, reach: 98, arc: 2.2, knock: 100 },
      { cd: 0.95, dmg: 49, reach: 106, arc: 2.4, knock: 105 },
      { cd: 0.85, dmg: 62, reach: 114, arc: 2.7, knock: 110 },
    ],
    up: ["", "A heavier swing", "A wider, heavier swing", "Longer reach, faster swing", "A wide, brutal swing"],
  },
  candles: {
    name: "Vigil Candles", charm: "wick", evo: "ringofvigil",
    blurb: "Lit candles circle you and burn what they touch.",
    levels: [
      { count: 2, dmg: 11, radius: 72, spin: 2.5 },
      { count: 3, dmg: 13, radius: 76, spin: 2.6 },
      { count: 4, dmg: 16, radius: 80, spin: 2.7 },
      { count: 5, dmg: 19, radius: 86, spin: 2.8 },
      { count: 6, dmg: 24, radius: 92, spin: 3.0 },
    ],
    up: ["", "One more candle", "One more candle, hotter", "One more candle, a wider ring", "One more candle, hotter and faster"],
  },
  salt: {
    name: "Grave Salt", charm: "boots", evo: "consecrated",
    blurb: "Scattered salt that sears and slows whatever crosses it.",
    levels: [
      { cd: 3.0, dps: 17, radius: 48, life: 3.4, count: 1 },
      { cd: 2.8, dps: 21, radius: 54, life: 3.6, count: 1 },
      { cd: 2.7, dps: 25, radius: 58, life: 3.8, count: 2 },
      { cd: 2.5, dps: 31, radius: 64, life: 4.0, count: 2 },
      { cd: 2.3, dps: 38, radius: 70, life: 4.4, count: 3 },
    ],
    up: ["", "Wider and harsher", "Thrown in two places", "Wider and harsher", "Thrown in three places"],
  },
  nails: {
    name: "Coffin Nails", charm: "lodestone", evo: "crownofnails",
    blurb: "Fires long iron nails the way you are walking.",
    levels: [
      { cd: 1.15, dmg: 15, count: 2, speed: 430, pierce: 3 },
      { cd: 1.1, dmg: 18, count: 3, speed: 440, pierce: 3 },
      { cd: 1.0, dmg: 21, count: 3, speed: 450, pierce: 5 },
      { cd: 0.95, dmg: 25, count: 4, speed: 460, pierce: 5 },
      { cd: 0.85, dmg: 30, count: 5, speed: 470, pierce: 6 },
    ],
    up: ["", "One more nail", "Sharper, driven deeper", "One more nail", "One more nail, driven faster"],
  },
  moths: {
    name: "Corpse Moths", charm: "rosary", evo: "dustsaint",
    blurb: "Pale moths that chase enemies by themselves and chew.",
    levels: [
      { cd: 1.9, dmg: 10, count: 2, speed: 190, pierce: 2, life: 3.2 },
      { cd: 1.8, dmg: 12, count: 3, speed: 195, pierce: 2, life: 3.4 },
      { cd: 1.7, dmg: 14, count: 4, speed: 200, pierce: 3, life: 3.6 },
      { cd: 1.6, dmg: 17, count: 5, speed: 210, pierce: 3, life: 3.8 },
      { cd: 1.45, dmg: 21, count: 6, speed: 220, pierce: 4, life: 4 },
    ],
    up: ["", "One more moth", "One more moth, hungrier", "One more moth", "One more moth, hungrier"],
  },
  censer: {
    name: "Swinging Censer", charm: "tin", evo: "thurible",
    blurb: "Flies out on its chain and back, burning everything both ways.",
    levels: [
      { cd: 1.9, dmg: 17, count: 1, speed: 400, size: 17, life: 1.15 },
      { cd: 1.8, dmg: 22, count: 1, speed: 420, size: 20, life: 1.2 },
      { cd: 1.7, dmg: 26, count: 2, speed: 430, size: 20, life: 1.2 },
      { cd: 1.55, dmg: 32, count: 2, speed: 450, size: 23, life: 1.25 },
      { cd: 1.4, dmg: 40, count: 3, speed: 460, size: 25, life: 1.3 },
    ],
    up: ["", "Bigger and hotter", "A second censer", "Bigger, hotter, flung further", "A third censer"],
  },
  traps: {
    name: "Gin Traps", charm: "shroud", evo: "openmouth",
    blurb: "Leaves iron jaws on the ground. They hurt and hold what steps in.",
    levels: [
      { cd: 2.2, dmg: 44, radius: 46, count: 1, hold: 0.8, life: 11, bites: 1 },
      { cd: 2.0, dmg: 58, radius: 50, count: 1, hold: 0.9, life: 12, bites: 1 },
      { cd: 1.95, dmg: 68, radius: 54, count: 2, hold: 1, life: 12, bites: 1 },
      { cd: 1.75, dmg: 88, radius: 58, count: 2, hold: 1.1, life: 13, bites: 1 },
      { cd: 1.6, dmg: 108, radius: 62, count: 3, hold: 1.2, life: 14, bites: 1 },
    ],
    up: ["", "Sharper, set more often", "One more trap", "Wider and much sharper", "One more trap, and they hold longer"],
  },
  thread: {
    name: "Red Thread", charm: "eye", evo: "longstitch",
    blurb: "A needle that jumps from one enemy to the next.",
    levels: [
      { cd: 1.5, dmg: 19, hops: 3, range: 200, hop: 105 },
      { cd: 1.4, dmg: 23, hops: 4, range: 210, hop: 110 },
      { cd: 1.3, dmg: 28, hops: 6, range: 220, hop: 115 },
      { cd: 1.2, dmg: 34, hops: 8, range: 230, hop: 120 },
      { cd: 1.05, dmg: 42, hops: 10, range: 240, hop: 125 },
    ],
    up: ["", "Sews one more body", "Sews two more, deeper", "Sews two more, deeper", "Sews two more, faster"],
  },
  lens: {
    name: "Burning Glass", charm: "prayer", evo: "judgement",
    blurb: "Bends your lamp into a beam that sweeps around you.",
    levels: [
      { count: 1, dmg: 7, len: 165, width: 13, spin: 1.5 },
      { count: 1, dmg: 10, len: 180, width: 15, spin: 1.65 },
      { count: 1, dmg: 14, len: 200, width: 18, spin: 1.8 },
      { count: 2, dmg: 14, len: 205, width: 18, spin: 1.8 },
      { count: 2, dmg: 19, len: 225, width: 21, spin: 2 },
    ],
    up: ["", "Longer and hotter", "Wider and hotter", "A second beam", "Longer, wider and hotter"],
  },
  birds: {
    name: "Paper Birds", charm: "chalk", evo: "wholeclass",
    blurb: "They fly out, turn and come back, hitting harder for every enemy they passed.",
    levels: [
      { cd: 1.4, dmg: 11, count: 2, speed: 330, out: 0.55 },
      { cd: 1.3, dmg: 12, count: 3, speed: 335, out: 0.55 },
      { cd: 1.2, dmg: 15, count: 3, speed: 345, out: 0.6 },
      { cd: 1.1, dmg: 17, count: 4, speed: 350, out: 0.6 },
      { cd: 1, dmg: 21, count: 5, speed: 360, out: 0.65 },
    ],
    up: ["", "One more bird", "Sharper folds, and they fly further", "One more bird", "One more bird, thrown faster"],
  },
};

// Anointed weapons: a level 5 weapon plus its matching charm.
export const evolutions = {
  cinderchoir: { name: "Cinder Choir", from: "embers", blurb: "Embers burst where they land.", stats: { cd: 0.6, dmg: 28, count: 5, speed: 370, pierce: 0, burst: 52 } },
  funeraltoll: { name: "Funeral Toll", from: "bell", blurb: "The great bell. What hears it stops moving.", stats: { cd: 1.6, dmg: 62, radius: 205, knock: 150, stun: 0.7 } },
  sextonsdue: { name: "Sexton's Due", from: "spade", blurb: "A full circle, and each swing feeds you a little.", stats: { cd: 0.72, dmg: 118, reach: 132, arc: 6.3, knock: 130, leech: 0.8 } },
  ringofvigil: { name: "Ring of Vigil", from: "candles", blurb: "Ten candles, and a wider circle of light.", stats: { count: 10, dmg: 52, radius: 104, spin: 3.1, light: 45 } },
  consecrated: { name: "Consecrated Ground", from: "salt", blurb: "The ground under you is always salted.", stats: { cd: 2.0, dps: 52, radius: 78, life: 4.6, count: 3, aura: 98 } },
  crownofnails: { name: "Crown of Nails", from: "nails", blurb: "Nails in every direction at once.", stats: { cd: 0.8, dmg: 38, count: 14, speed: 470, pierce: 7, ring: true } },
  dustsaint: { name: "The Dust Saint", from: "moths", blurb: "A whole cloud of them. It knows your voice.", stats: { cd: 1.0, dmg: 25, count: 8, speed: 240, pierce: 6, life: 4.2 } },
  thurible: { name: "The Great Thurible", from: "censer", blurb: "Four of them, and the ground smoulders where they pass.", stats: { cd: 1.3, dmg: 54, count: 4, speed: 480, size: 29, life: 1.35, trail: 34 } },
  openmouth: { name: "The Open Mouth", from: "traps", blurb: "The jaws open again. They are still hungry.", stats: { cd: 1.7, dmg: 125, radius: 80, count: 3, hold: 1.4, life: 15, bites: 4 } },
  longstitch: { name: "The Long Stitch", from: "thread", blurb: "Sews eighteen of them together and pulls it tight.", stats: { cd: 0.9, dmg: 56, hops: 18, range: 270, hop: 150, pull: 170 } },
  wholeclass: { name: "The Whole Class", from: "birds", blurb: "Eleven of them, one for each child. They always come back.", stats: { cd: 1.1, dmg: 27, count: 11, speed: 370, out: 0.7, ring: true } },
  judgement: { name: "Judgement", from: "lens", blurb: "Four beams. Nothing in the parish is hidden from them.", stats: { count: 4, dmg: 25, len: 265, width: 25, spin: 1.5, light: 25 } },
};

/** The ones that only throw things have no reach to make longer. Everything else has. */
export const NO_REACH = ["embers", "nails", "moths"];
/** Fills in a line about something carried `n` times. A number in braces is for one, and adds up. */
export const tell = (line, n = 1, was = 0) => line.replace(/\{([\d.]+)\}/g, (_, v) => (was ? `${Math.round(v * was * 10) / 10} → ` : "") + Math.round(v * n * 10) / 10);

/* Charms (passives) ------------------------------------------------------ */
export const charms = {
  bellows: { name: "Bellows", stat: "haste", step: 0.1, text: "Weapons attack {10}% faster" },
  rope: { name: "Bell Rope", stat: "area", step: 0.1, text: "Weapons reach {10}% further and hit a wider area" },
  whetstone: { name: "Whetstone", stat: "damage", step: 0.12, text: "+{12}% damage" },
  wick: { name: "Long Wick", stat: "light", step: 20, text: "+{10}% light, so you see further" },
  boots: { name: "Dead Man's Boots", stat: "speed", step: 11, text: "+{8}% walking speed" },
  lodestone: { name: "Lodestone", stat: "pickup", step: 24, text: "Tallow (your XP) flies to you from {29}% further away" },
  rosary: { name: "Knuckle Rosary", stat: "hp", step: 16, regen: 0.25, text: "+{16} max health, and heals {15} health a minute" },
  tin: { name: "Tallow Tin", stat: "oilDrain", step: -0.19, text: "The lamp uses oil {9}% slower, so your light lasts longer" },
  shroud: { name: "Burial Shroud", stat: "taken", step: -0.06, text: "You take {6}% less damage" },
  eye: { name: "Glass Eye", stat: "crit", step: 0.08, text: "+{8}% chance to hit for double damage" },
  prayer: { name: "Skin Psalter", stat: "xp", step: 0.08, text: "+{8}% XP" },
  chalk: { name: "Finger of Chalk", stat: "quick", step: 0.06, text: "{6}% shorter skill cooldown" },
  // Offered only once their goal is done. They anoint nothing.
  penny: { name: "Grave Penny", stat: "luck", step: 0.25, lock: true, text: "+{25}% luck: chests give rarer relics" },
  knife: { name: "Mercy Knife", stat: "cull", step: 0.03, lock: true, text: "Enemies below {3}% health die at once. Not bosses" },
};

/* Enemies ---------------------------------------------------------------- */
export const enemies = {
  kneeler: { name: "Kneeler", hp: 13, speed: 40, dmg: 8, r: 13, xp: 1, mass: 1 },
  chorister: { name: "Chorister", hp: 9, speed: 80, dmg: 6, r: 10, xp: 1, mass: 0.6 },
  snuffer: { name: "Snuffer", hp: 34, speed: 56, dmg: 4, r: 14, xp: 3, mass: 1.2, oil: 16 },
  handmaid: { name: "Handmaid", hp: 38, speed: 60, dmg: 11, r: 17, xp: 3, mass: 1.5 },
  still: { name: "Stillfolk", hp: 50, speed: 150, dmg: 14, r: 14, xp: 4, mass: 2 },
  weeper: { name: "Weeper", hp: 32, speed: 44, dmg: 9, r: 14, xp: 3, mass: 1 },
  tub: { name: "Tub", hp: 190, speed: 28, dmg: 19, r: 27, xp: 12, mass: 5 },
  bearer: { name: "Pallbearer", hp: 85, speed: 46, dmg: 14, r: 18, xp: 6, mass: 3 },
  wife: { name: "Candlewife", hp: 58, speed: 42, dmg: 8, r: 15, xp: 7, mass: 1.4 },
  blister: { name: "Blister", hp: 22, speed: 72, dmg: 13, r: 15, xp: 2, mass: 1 },
  under: { name: "Underfolk", hp: 46, speed: 92, dmg: 12, r: 17, xp: 4, mass: 9 },
  // Each of these belongs to one place. See places.js.
  saint: { name: "Weeping Saint", hp: 85, speed: 30, dmg: 11, r: 20, xp: 10, mass: 6 },
  drowned: { name: "Drowned", hp: 64, speed: 51, dmg: 11, r: 14, xp: 2, mass: 1.4 },
  stilt: { name: "Stilter", hp: 66, speed: 64, dmg: 15, r: 13, xp: 3, mass: 1.4 },
  stoker: { name: "Stoker", hp: 74, speed: 46, dmg: 12, r: 15, xp: 4, mass: 2 },
  melted: { name: "Half-Rendered", hp: 54, speed: 50, dmg: 10, r: 15, xp: 3, mass: 1.6 },
  deacon: { name: "The Long Deacon", hp: 5000, speed: 96, dmg: 22, r: 26, xp: 60, mass: 60, boss: true },
  ferryman: { name: "The Ferryman", hp: 5200, speed: 50, dmg: 22, r: 34, xp: 60, mass: 90, boss: true },
  overseer: { name: "The Overseer", hp: 6000, speed: 46, dmg: 22, r: 40, xp: 60, mass: 120, boss: true },
  render: { name: "Mother Render", hp: 40000, speed: 34, dmg: 26, r: 62, xp: 0, mass: 900, boss: true },
  // Only ever met on the way up the chimney.
  sweep: { name: "Sweep", hp: 48, speed: 74, dmg: 12, r: 13, xp: 3, mass: 1 },
  taper: { name: "Wick", hp: 60, speed: 44, dmg: 11, r: 12, xp: 3, mass: 1.2 },
  dipped: { name: "Dipped", hp: 92, speed: 40, dmg: 12, r: 16, xp: 4, mass: 2.6 },
  morning: { name: "The Morning", hp: 105000, speed: 30, dmg: 25, r: 58, xp: 0, mass: 900, boss: true },
};
/** The one that ends the night. */
export const lastOf = (run) => (run.climb ? "morning" : "render");

/* Keepers ---------------------------------------------------------------- */
/** The level at which a keeper chooses what their skill turns into. */
export const PATH_LEVEL = 10;
export const keepers = {
  maud: {
    name: "Maud Harrow", role: "Lamplighter", weapon: "embers", cost: 0, mods: {},
    bio: "Lit forty lamps a night for nineteen years. There is one left.",
    perk: "No strengths, no weaknesses.",
    skill: { id: "flare", name: "Open the Shutters", cd: 24, text: "A burst of light burns everything near and stops it where it stands" },
    paths: [
      { id: "linger", name: "The Light Stays", text: "The light hangs where you opened it for four seconds and burns whatever walks in" },
      { id: "kindle", name: "The Light Mends", text: "Opening the shutters also gives back 18 health and a third of your lamp" },
    ],
  },
  crake: {
    name: "Tobias Crake", role: "Sexton", weapon: "spade", cost: 120, mods: { hp: 30, speed: -10, light: -12 },
    bio: "Dug most of these graves. Recognises most of these faces.",
    perk: "More health. Slower, with a dimmer lamp.",
    skill: { id: "charge", name: "Shoulder Through", cd: 18, text: "Run straight through them. Nothing can hurt you on the way" },
    paths: [
      { id: "again", name: "And Back Again", text: "You can charge a second time before you have to rest" },
      { id: "gather", name: "Grave Goods", text: "Everything you run through gives back 2 health, up to 20 each time" },
    ],
  },
  isolde: {
    name: "Isolde Penn", role: "Bell-ringer", weapon: "bell", cost: 220, mods: { hp: -20, area: 0.15, speed: 10 },
    bio: "Deaf since the spring. It is the only reason she is still here.",
    perk: "Weapons reach 15% further, and she walks faster. Less health.",
    skill: { id: "silence", name: "Ring of Silence", cd: 36, text: "For four seconds nothing but a boss can enter the circle you stand in" },
    paths: [
      { id: "follow", name: "The Quiet Follows", text: "The circle moves with you instead of staying where you drew it" },
      { id: "toll", name: "The Quiet Breaks", text: "When the circle ends it rings out, and everything near is struck and stunned" },
    ],
  },
  // Not for sale. She turns up once all five of her letters have been read.
  ashe: {
    name: "Winifred Ashe", role: "Schoolmistress", weapon: "birds", goal: "letters", mods: { hp: -30, xp: 0.12 },
    bio: "Read to eleven children until the candle went out. She still has the register.",
    perk: "12% more XP. Much less health.",
    skill: { id: "rollcall", name: "Roll Call", cd: 28, text: "Eight of the dead nearby answer to their names, fight for you for six seconds, and then lie down" },
    paths: [
      { id: "row", name: "The Whole Row", text: "Fourteen of them answer, and they hit twice as hard" },
      { id: "candlelight", name: "By Candlelight", text: "For eight seconds after roll call your paper birds burn: they hit half as hard again and leave fire behind them" },
    ],
  },
  // The last two are meant to be too strong. Getting to them is the hard part, and neither is ever sent out on a daily night.
  judith: {
    name: "Judith Candler", role: "The chandler's daughter", weapon: "moths", goal: "dug", mighty: true, mods: { hp: 25, damage: 0.25, rise: 0.12, revives: 2 },
    bio: "Buried on the third of November, next to an empty box. The nails did not hold.",
    perk: "Gets back up twice a night and hits a quarter harder. Some of what she puts down stands up again on her side.",
    skill: { id: "pit", name: "Come Down With Me", cd: 24, text: "A grave opens where you stand, drags in everything around it and swallows whatever reaches the middle" },
    paths: [
      { id: "hungry", name: "Deeper Still", text: "The grave stays open for twice as long" },
      { id: "feeds", name: "It Feeds You", text: "Everything it kills gives back 2 health, up to 40 each time" },
    ],
  },
  yesterday: {
    name: "Yesterday", role: "What is left of the sun", weapon: "lens", goal: "book", mighty: true, mods: { light: 45, keep: 1, smoulder: 1, hp: 10, area: 0.1 },
    bio: "You remember a ladder, a wick, and one good day. Nobody asks what happens to the candle.",
    perk: "Your lamp never burns down. Whatever stands in your light smoulders until it falls.",
    skill: { id: "daybreak", name: "Daybreak", cd: 36, text: "For four seconds the sun comes up. Everything you can see slows down and burns" },
    paths: [
      { id: "noon", name: "High Noon", text: "The sun stays up for seven seconds" },
      { id: "golden", name: "One Good Day", text: "Nothing can hurt you while the sun is up" },
    ],
  },
};

/* Omens: one per run after the first night, chosen from three ------------- */
export const omens = {
  thinblood: { name: "Thin Blood", text: "30% more damage. 30% less health.", mods: { damage: 0.3, hpMult: 0.7 } },
  longdark: { name: "The Long Dark", text: "35% more XP. Your light is 15% smaller.", mods: { xp: 0.35, lightMult: 0.85 } },
  fatseason: { name: "Fat Season", text: "The lamp uses oil 40% slower. 20% more enemies come.", mods: { oilMult: 0.6, swarm: 1.2 } },
  wetrope: { name: "Wet Rope", text: "Weapons reach 25% further. They attack 10% slower.", mods: { area: 0.25, haste: -0.1 } },
  hollowbones: { name: "Hollow Bones", text: "Walk 18% faster. Take 20% more damage.", mods: { speedMult: 1.18, taken: 1.2 } },
  fever: { name: "Fever", text: "Weapons attack 20% faster. Health drains until it reaches half.", mods: { haste: 0.2, fever: 0.7 } },
  borrowed: { name: "Borrowed Time", text: "Start with a second weapon. 10% less XP.", mods: { extraWeapon: 1, xp: -0.1 } },
  coldhands: { name: "Cold Hands", text: "Heals 42 health a minute. 10% less damage.", mods: { regen: 0.7, damage: -0.1 } },
};

/* Nights: difficulty, each unlocked by surviving the one before ----------- */
export const nights = [
  { name: "The First Night", text: "Hold the light until dawn.", hp: 1, dmg: 1, speed: 1, swarm: 1, stubs: 1 },
  { name: "The Second Night", text: "They are quicker, and they remember you.", hp: 1.6, dmg: 1.35, speed: 1.08, swarm: 1.12, stubs: 1.5 },
  { name: "The Third Night", text: "There was never a dawn. Hold anyway.", hp: 2.7, dmg: 1.85, speed: 1.14, swarm: 1.2, stubs: 2.2 },
];

/* The Chandlery: everything candle stubs can buy --------------------------- */
export const shelves = { body: "For your back", lamp: "For the lamp", hands: "For your hands", luck: "Odds and ends" };
// Bought once and kept for good. Saves are written by these ids, so an id is never renamed or taken away.
export const chandlery = {
  coat: { shelf: "body", icon: "cape", name: "Waxed Coat", text: "+8 max health", max: 5, cost: 25, mods: { hp: 8 } },
  coals: { shelf: "hands", icon: "embers", name: "Better Coals", text: "+5% damage", max: 5, cost: 30, mods: { damage: 0.05 } },
  glass: { shelf: "lamp", icon: "lens", name: "Clean Glass", text: "+4% light, so you see further", max: 4, cost: 25, mods: { light: 8 } },
  reservoir: { shelf: "lamp", icon: "oil", name: "Deep Reservoir", text: "The lamp uses oil 6% slower", max: 4, cost: 20, mods: { oilDrain: -0.12 } },
  soles: { shelf: "body", icon: "boots", name: "New Soles", text: "+3% walking speed", max: 4, cost: 25, mods: { speed: 4 } },
  ledger: { shelf: "luck", icon: "prayer", name: "Parish Ledger", text: "+5% XP", max: 4, cost: 35, mods: { xp: 0.05 } },
  dice: { shelf: "luck", icon: "dice", name: "Bone Dice", text: "+1 redraw a night, when you level up", max: 3, cost: 40, mods: { rerolls: 1 } },
  hook: { shelf: "lamp", icon: "hook", name: "Shepherd's Hook", text: "Tallow (your XP) flies to you from 12% further away", max: 4, cost: 20, mods: { pickup: 10 } },
  bandage: { shelf: "body", icon: "shroud", name: "Boiled Linen", text: "Heals 7 health a minute", max: 4, cost: 35, mods: { regen: 0.12 } },
  needle: { shelf: "hands", icon: "thread", name: "Surgeon's Needle", text: "+2% chance to hit for double damage", max: 4, cost: 35, mods: { crit: 0.02 } },
  drawer: { shelf: "luck", icon: "drawer", name: "Second Drawer", text: "Carry one more charm", max: 1, cost: 160, mods: { slots: 1 } },
  relight: { shelf: "body", icon: "heart", name: "Relight", text: "Get back up once a night when you die", max: 1, cost: 180, mods: { revives: 1 } },
  oilskin: { shelf: "body", icon: "seal", name: "Oilskin Cape", text: "You take 3% less damage", max: 4, cost: 35, mods: { taken: 0.97 } },
  kindling: { shelf: "hands", icon: "bellows", name: "Dry Kindling", text: "Weapons attack 3% faster", max: 4, cost: 35, mods: { haste: 0.03 } },
  yardstick: { shelf: "hands", icon: "whetstone", name: "Brass Yardstick", text: "Weapons reach 4% further and hit a wider area", max: 4, cost: 35, mods: { area: 0.04 } },
  practice: { shelf: "hands", icon: "chalk", name: "Practised Hand", text: "5% shorter skill cooldown", max: 4, cost: 40, mods: { quick: 0.05 } },
  foot: { shelf: "luck", icon: "toe", name: "Hare's Foot", text: "+10% luck: chests give rarer relics", max: 4, cost: 45, mods: { luck: 0.1 } },
  tinbox: { shelf: "luck", icon: "purse", name: "Collecting Tin", text: "5% more stubs each night", max: 4, cost: 30, mods: { stubs: 0.05 } },
};
// Packed for one night and gone after it. Never allowed on a daily night.
export const wares = {
  loaf: { icon: "loaf", name: "Warm Loaf", text: "+40 max health tonight", cost: 15, mods: { hp: 40 } },
  flask: { icon: "tin", name: "Full Flask", text: "The lamp uses oil 25% slower tonight", cost: 15, mods: { oilMult: 0.75 } },
  supper: { icon: "bell", name: "Supper Bell", text: "33% more enemies come, and the night pays 60% more stubs", cost: 25, mods: { swarm: 1.33, stubs: 0.6 } },
  key: { icon: "key", name: "Sexton's Key", text: "Go out already carrying a relic", cost: 30, mods: {} },
  scales: { icon: "scales", name: "Thumb on the Scales", text: "+60% luck tonight: chests give much rarer relics", cost: 35, mods: { luck: 0.6 } },
  sack: { icon: "sack", name: "Something in a Sack", text: "Go out with a second weapon. He will not say which", cost: 40, mods: {} },
  blessed: { icon: "wick", name: "Blessed Candle", text: "Get back up one more time tonight", cost: 60, mods: { revives: 1 } },
};
// The colour of the lamp. Only for looking at.
export const panes = {
  amber: { name: "Plain Glass", text: "As it came", cost: 0, rgb: [255, 176, 84] },
  marsh: { name: "Marsh Glass", text: "What the fen road is lit with", cost: 60, rgb: [126, 214, 120] },
  drowned: { name: "Drowned Glass", text: "Found in the net", cost: 80, rgb: [104, 170, 236] },
  violet: { name: "Vestry Glass", text: "Out of a broken window", cost: 100, rgb: [186, 120, 236] },
  blood: { name: "Butcher's Glass", text: "It was clear when he bought it", cost: 120, rgb: [240, 74, 48] },
  bone: { name: "Bone Glass", text: "Moonlight, or near enough", cost: 160, rgb: [214, 214, 196] },
  martyr: { name: "Martyr's Glass", text: "Five words were scratched in it. All of them were kept", goal: "five", rgb: [255, 132, 156] },
  morning: { name: "Morning Glass", text: "There is a day in it. Hold it up and look", goal: "both", rgb: [255, 240, 206] },
};
/** What everything bought so far cost, and so what he will give for it. */
export const spentOn = (meta) => Object.entries(meta).reduce((a, [id, n]) => { for (let i = 0; i < n; i++) a += upgradeCost(id, i); return a; }, 0);
export const upgradeCost = (id, owned) => Math.round(chandlery[id].cost * (1 + owned * 0.8));
