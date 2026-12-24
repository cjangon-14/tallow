/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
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
// levels[n] is the full stat block with n + 1 parts of the bar filled; `up` names the step and says what it changes.
// Beyond plain numbers: burn and bleed (damage a second, for three seconds) and whatever else combat.js looks for by name.
export const weapons = {
  embers: {
    name: "Thrown Embers", charm: "bellows", evo: "cinderchoir",
    blurb: "Throws hot coals at the closest enemy.",
    levels: [
      { cd: 0.95, dmg: 14, count: 1, speed: 340, pierce: 0 },
      { cd: 0.95, dmg: 15, count: 2, speed: 340, pierce: 0 },
      { cd: 0.85, dmg: 16, count: 2, speed: 350, pierce: 1, burn: 9 },
      { cd: 0.85, dmg: 18, count: 2, speed: 350, pierce: 1, burn: 12, split: 2 },
      { cd: 0.72, dmg: 22, count: 4, speed: 370, pierce: 1, burn: 14, split: 2 },
    ],
    up: [null, ["Both Hands", "Throws two embers"], ["White Hot", "Sets enemies on fire for 3 seconds"], ["Splinters", "Each ember breaks into two more when it hits"], ["By the Handful", "Throws four embers, and faster"]],
  },
  bell: {
    name: "Handbell", charm: "rope", evo: "funeraltoll",
    blurb: "Rings out around you, hurting everything near and pushing it back.",
    levels: [
      { cd: 2.5, dmg: 13, radius: 98, knock: 190 },
      { cd: 2.3, dmg: 19, radius: 116, knock: 200 },
      { cd: 2.2, dmg: 23, radius: 120, knock: 210, stun: 0.35 },
      { cd: 2.0, dmg: 27, radius: 126, knock: 220, stun: 0.35, echo: 0.6 },
      { cd: 1.75, dmg: 33, radius: 136, knock: 230, stun: 0.45, echo: 0.6, great: 3 },
    ],
    up: [null, ["Heavier Bronze", "Louder, and it carries further"], ["Ringing Ears", "Whoever hears it is stunned for a moment"], ["Answered", "A second, wider ring follows each one"], ["The Third Toll", "Every third ring is enormous"]],
  },
  spade: {
    name: "Sexton's Spade", charm: "whetstone", evo: "sextonsdue",
    blurb: "A wide, heavy swing at the closest enemy.",
    levels: [
      { cd: 1.25, dmg: 24, reach: 86, arc: 1.9, knock: 90 },
      { cd: 1.1, dmg: 33, reach: 94, arc: 2.2, knock: 95 },
      { cd: 1.05, dmg: 37, reach: 98, arc: 2.2, knock: 100, both: true },
      { cd: 0.95, dmg: 43, reach: 104, arc: 2.3, knock: 105, both: true, clods: 3 },
      { cd: 0.85, dmg: 54, reach: 112, arc: 2.6, knock: 110, both: true, clods: 3, finish: 0.2 },
    ],
    up: [null, ["Weight Behind It", "A wider, heavier swing"], ["Follow Through", "Swings behind you as well"], ["Turned Earth", "Each swing throws grave dirt forward"], ["No Second Grave", "Kills anything below 20% health at once. Not bosses"]],
  },
  candles: {
    name: "Vigil Candles", charm: "wick", evo: "ringofvigil",
    blurb: "Lit candles circle you and burn what they touch.",
    levels: [
      { count: 2, dmg: 11, radius: 72, spin: 2.5 },
      { count: 4, dmg: 13, radius: 76, spin: 2.6 },
      { count: 4, dmg: 15, radius: 80, spin: 2.7, burn: 9 },
      { count: 5, dmg: 17, radius: 84, spin: 2.8, burn: 11, flare: 0.9 },
      { count: 5, dmg: 21, radius: 86, spin: 3.0, burn: 14, flare: 0.9, outer: 5 },
    ],
    up: [null, ["Two More", "Four candles"], ["Running Wax", "Sets enemies on fire for 3 seconds"], ["Draught", "Every few seconds the ring swings out wide and back"], ["Second Ring", "Five more candles, further out, going the other way"]],
  },
  salt: {
    name: "Grave Salt", charm: "boots", evo: "consecrated",
    blurb: "Scattered salt that sears and slows whatever crosses it.",
    levels: [
      { cd: 3.0, dps: 17, radius: 48, life: 3.4, count: 1 },
      { cd: 2.8, dps: 21, radius: 60, life: 3.8, count: 1 },
      { cd: 2.7, dps: 24, radius: 60, life: 3.8, count: 2 },
      { cd: 2.5, dps: 28, radius: 64, life: 4.0, count: 2, sore: 0.3 },
      { cd: 2.3, dps: 34, radius: 70, life: 4.2, count: 3, sore: 0.3, pop: 2.2 },
    ],
    up: [null, ["Coarse Grain", "Wider, and it lasts longer"], ["Both Pockets", "Thrown in two places"], ["In the Wound", "Enemies standing in it take 30% more damage from everything"], ["Crackling", "Thrown in three places, and each one bursts when it runs out"]],
  },
  nails: {
    name: "Coffin Nails", charm: "lodestone", evo: "crownofnails",
    blurb: "Fires long iron nails the way you are walking.",
    levels: [
      { cd: 1.15, dmg: 15, count: 2, speed: 430, pierce: 3 },
      { cd: 1.1, dmg: 18, count: 4, speed: 440, pierce: 3 },
      { cd: 1.0, dmg: 20, count: 4, speed: 450, pierce: 6, pin: 0.5 },
      { cd: 0.95, dmg: 23, count: 4, speed: 460, pierce: 4, pin: 0.5, rear: 3 },
      { cd: 0.85, dmg: 27, count: 5, speed: 470, pierce: 4, pin: 0.6, rear: 3, skip: 2 },
    ],
    up: [null, ["Full Box", "Four nails"], ["Pinned", "Whoever is hit is held still for half a second"], ["Over the Shoulder", "Three more nails fly out behind you"], ["Bent Nails", "Spent nails turn and go for somebody else"]],
  },
  moths: {
    name: "Corpse Moths", charm: "rosary", evo: "dustsaint",
    blurb: "Pale moths that chase enemies by themselves and chew.",
    levels: [
      { cd: 1.9, dmg: 10, count: 2, speed: 190, pierce: 2, life: 3.2 },
      { cd: 1.8, dmg: 12, count: 4, speed: 195, pierce: 2, life: 3.4 },
      { cd: 1.7, dmg: 13, count: 4, speed: 200, pierce: 4, life: 3.8, glut: 0.2 },
      { cd: 1.6, dmg: 15, count: 4, speed: 210, pierce: 4, life: 3.8, glut: 0.2, hatch: 0.2 },
      { cd: 1.45, dmg: 19, count: 6, speed: 220, pierce: 5, life: 4, glut: 0.2, hatch: 0.2, nurse: 0.1 },
    ],
    up: [null, ["Two More", "Four moths"], ["Gorged", "Each bite makes a moth bigger and stronger"], ["Hatching", "Enemies they kill can hatch another moth"], ["They Bring It Back", "Six moths. Every 10 kills heal you 1 health"]],
  },
  censer: {
    name: "Swinging Censer", charm: "tin", evo: "thurible",
    blurb: "Flies out on its chain and back, burning everything both ways.",
    levels: [
      { cd: 1.9, dmg: 17, count: 1, speed: 400, size: 17, life: 1.15 },
      { cd: 1.8, dmg: 23, count: 1, speed: 420, size: 22, life: 1.25 },
      { cd: 1.7, dmg: 26, count: 2, speed: 430, size: 22, life: 1.25 },
      { cd: 1.55, dmg: 30, count: 2, speed: 450, size: 24, life: 1.25, trail: 18 },
      { cd: 1.4, dmg: 36, count: 3, speed: 460, size: 26, life: 1.3, trail: 22, links: 16 },
    ],
    up: [null, ["Packed Full", "Bigger, hotter and flung further"], ["One in Each Hand", "A second censer"], ["Spilled Coals", "Leaves the ground burning where it passes"], ["Red Chain", "A third censer, and the chains burn whatever they touch"]],
  },
  traps: {
    name: "Gin Traps", charm: "shroud", evo: "openmouth",
    blurb: "Leaves iron jaws on the ground. They hurt and hold what steps in.",
    levels: [
      { cd: 2.2, dmg: 44, radius: 46, count: 1, hold: 0.8, life: 11, bites: 1 },
      { cd: 2.0, dmg: 62, radius: 54, count: 1, hold: 1, life: 12, bites: 1 },
      { cd: 1.95, dmg: 66, radius: 54, count: 2, hold: 1, life: 12, bites: 1 },
      { cd: 1.75, dmg: 80, radius: 58, count: 2, hold: 1.1, life: 13, bites: 1, bait: 150 },
      { cd: 1.6, dmg: 96, radius: 62, count: 3, hold: 1.2, life: 14, bites: 1, bait: 160, shards: 7 },
    ],
    up: [null, ["Filed Teeth", "Wider, and much sharper"], ["A Pair", "Sets two traps"], ["Baited", "Enemies nearby are drawn towards it"], ["Bursting Springs", "Sets three, and iron flies everywhere when they shut"]],
  },
  thread: {
    name: "Red Thread", charm: "eye", evo: "longstitch",
    blurb: "A needle that jumps from one enemy to the next.",
    levels: [
      { cd: 1.5, dmg: 19, hops: 3, range: 200, hop: 105 },
      { cd: 1.4, dmg: 23, hops: 5, range: 210, hop: 110 },
      { cd: 1.3, dmg: 26, hops: 6, range: 220, hop: 115, bleed: 11 },
      { cd: 1.2, dmg: 31, hops: 7, range: 230, hop: 120, bleed: 13, knot: 0.6 },
      { cd: 1.05, dmg: 37, hops: 9, range: 240, hop: 125, bleed: 16, knot: 0.7, cut: 3 },
    ],
    up: [null, ["Longer Thread", "Sews five of them"], ["Barbed", "Whoever is sewn bleeds for 3 seconds"], ["Knotted", "Whoever is sewn is held still for a moment"], ["Bitten Off", "Sews nine, and the last one takes three times the damage"]],
  },
  lens: {
    name: "Burning Glass", charm: "prayer", evo: "judgement",
    blurb: "Bends your lamp into a beam that sweeps around you.",
    levels: [
      { count: 1, dmg: 7, len: 165, width: 13, spin: 1.5 },
      { count: 1, dmg: 11, len: 195, width: 17, spin: 1.7 },
      { count: 1, dmg: 13, len: 200, width: 18, spin: 1.8, burn: 10 },
      { count: 2, dmg: 13, len: 205, width: 18, spin: 1.8, burn: 10 },
      { count: 2, dmg: 16, len: 225, width: 21, spin: 2, burn: 13, focus: 0.12 },
    ],
    up: [null, ["Ground Finer", "Longer, wider and hotter"], ["Set Alight", "Sets enemies on fire for 3 seconds"], ["Split Light", "A second beam"], ["Held Steady", "Hurts the same enemy more each time, up to twice as much"]],
  },
  birds: {
    name: "Paper Birds", charm: "chalk", evo: "wholeclass",
    blurb: "They fly out, turn and come back, hitting harder for every enemy they passed.",
    levels: [
      { cd: 1.4, dmg: 11, count: 2, speed: 330, out: 0.55 },
      { cd: 1.3, dmg: 13, count: 4, speed: 335, out: 0.55 },
      { cd: 1.2, dmg: 14, count: 4, speed: 345, out: 0.6, bleed: 8 },
      { cd: 1.1, dmg: 15, count: 4, speed: 350, out: 0.6, bleed: 9, again: 1 },
      { cd: 1, dmg: 18, count: 5, speed: 360, out: 0.65, bleed: 12, again: 1, swell: 0.06 },
    ],
    up: [null, ["Two More", "Four birds"], ["Paper Cuts", "Whoever they pass bleeds for 3 seconds"], ["Out Again", "Each bird makes the trip twice"], ["Fed on Names", "Five birds, and they grow with everyone they pass"]],
  },
  hooks: {
    name: "Meat Hooks", charm: "apron", evo: "butchersround",
    blurb: "Flies out on a chain, catches what it hits and drags it back to you.",
    levels: [
      { cd: 2.1, dmg: 22, count: 1, speed: 470, size: 15, life: 1.0, grab: 3 },
      { cd: 1.95, dmg: 28, count: 1, speed: 490, size: 18, life: 1.15, grab: 6 },
      { cd: 1.85, dmg: 31, count: 2, speed: 500, size: 18, life: 1.15, grab: 6 },
      { cd: 1.7, dmg: 36, count: 2, speed: 520, size: 20, life: 1.2, grab: 8, slam: 72 },
      { cd: 1.5, dmg: 44, count: 3, speed: 540, size: 22, life: 1.25, grab: 10, slam: 84, bleed: 18 },
    ],
    up: [null, ["More Chain", "Reaches further and catches twice as many"], ["A Pair", "Throws two hooks"], ["Brought Down Hard", "What it drags back is slammed into the ground, hurting everything around"], ["Hung to Bleed", "Three hooks, and whoever is caught bleeds"]],
  },
  hands: {
    name: "The Hungry Dark", charm: "smoked", evo: "everyoneunder",
    blurb: "Hands come up under your enemies. The lower your lamp, the harder they pull.",
    levels: [
      { cd: 1.6, dmg: 26, radius: 40, count: 1, dark: 1 },
      { cd: 1.5, dmg: 32, radius: 44, count: 2, dark: 1 },
      { cd: 1.45, dmg: 36, radius: 46, count: 2, dark: 1, hold: 0.8 },
      { cd: 1.3, dmg: 42, radius: 48, count: 3, dark: 1, hold: 0.9, reach2: 0.4 },
      { cd: 1.15, dmg: 46, radius: 54, count: 4, dark: 2, hold: 1, reach2: 0.45 },
    ],
    up: [null, ["Another One", "Comes up in two places"], ["It Has You", "Holds whoever it catches"], ["Passed Along", "Three places, and a kill can bring up another hand"], ["Lights Out", "Four places. With an empty lamp it hits three times as hard"]],
  },
  wheel: {
    name: "Breaking Wheel", charm: "linchpin", evo: "carterswheel",
    blurb: "Rolls over everything and turns back at the edge of your light.",
    levels: [
      { cd: 5.5, dmg: 16, count: 1, speed: 215, size: 19, life: 5.6 },
      { cd: 5.2, dmg: 21, count: 1, speed: 225, size: 25, life: 5.8 },
      { cd: 5.0, dmg: 24, count: 2, speed: 230, size: 25, life: 5.8 },
      { cd: 4.8, dmg: 28, count: 2, speed: 235, size: 27, life: 6, bleed: 13 },
      { cd: 4.5, dmg: 34, count: 3, speed: 240, size: 29, life: 6.4, bleed: 16, runaway: 0.03 },
    ],
    up: [null, ["Full Size", "Much bigger and heavier"], ["Both Axles", "A second wheel"], ["Spiked Rim", "Whoever is rolled over bleeds for 3 seconds"], ["Runaway", "A third wheel, and they speed up with everyone they hit"]],
  },
  rod: {
    name: "Church Rod", charm: "fork", evo: "actofgod",
    blurb: "Calls lightning down on the strongest enemy near you.",
    levels: [
      { cd: 1.5, dmg: 50, count: 1, range: 230 },
      { cd: 1.45, dmg: 54, count: 2, range: 240 },
      { cd: 1.4, dmg: 58, count: 2, range: 250, fork: 3 },
      { cd: 1.35, dmg: 64, count: 2, range: 260, fork: 3, boom: 48, stun: 0.5 },
      { cd: 1.25, dmg: 72, count: 4, range: 270, fork: 4, boom: 52, stun: 0.6 },
    ],
    up: [null, ["Twice in One Place", "Two bolts"], ["Forked", "Each bolt jumps to three more enemies"], ["Thunder", "Each bolt stuns and hurts everything around it"], ["The Storm Itself", "Four bolts, and they jump further"]],
  },
};

// Anointed weapons: a weapon with a full bar plus its matching charm.
export const evolutions = {
  cinderchoir: { name: "Cinder Choir", from: "embers", blurb: "Embers burst where they land, and everything near catches fire.", stats: { cd: 0.6, dmg: 40, count: 6, speed: 380, pierce: 0, burst: 56, burn: 24 } },
  funeraltoll: { name: "Funeral Toll", from: "bell", blurb: "The great bell. What hears it stops moving.", stats: { cd: 1.6, dmg: 60, radius: 200, knock: 150, stun: 0.7, echo: 0.5, great: 3 } },
  sextonsdue: { name: "Sexton's Due", from: "spade", blurb: "A full circle, and each swing feeds you a little.", stats: { cd: 0.72, dmg: 118, reach: 134, arc: 6.3, knock: 130, leech: 0.8, clods: 8, finish: 0.25 } },
  ringofvigil: { name: "Ring of Vigil", from: "candles", blurb: "Two great rings of hands, all of them lit, and a wider circle of light.", stats: { count: 8, dmg: 46, radius: 98, spin: 3.1, light: 45, burn: 26, flare: 1, outer: 8 } },
  consecrated: { name: "Consecrated Ground", from: "salt", blurb: "The ground under you is always salted.", stats: { cd: 2.0, dps: 54, radius: 80, life: 4.6, count: 3, aura: 104, sore: 0.4, pop: 2.4 } },
  crownofnails: { name: "Crown of Nails", from: "nails", blurb: "Nails in every direction at once.", stats: { cd: 0.8, dmg: 38, count: 14, speed: 480, pierce: 5, ring: true, pin: 0.6, skip: 2 } },
  dustsaint: { name: "The Dust Saint", from: "moths", blurb: "A whole cloud of them. It knows your voice.", stats: { cd: 1.0, dmg: 25, count: 8, speed: 245, pierce: 5, life: 4.2, glut: 0.2, hatch: 0.2, nurse: 0.12 } },
  thurible: { name: "The Great Thurible", from: "censer", blurb: "Four of them, and the ground smoulders where they pass.", stats: { cd: 1.3, dmg: 54, count: 4, speed: 480, size: 31, life: 1.35, trail: 36, links: 34 } },
  openmouth: { name: "The Open Mouth", from: "traps", blurb: "The jaws open again. They are still hungry.", stats: { cd: 1.7, dmg: 128, radius: 80, count: 3, hold: 1.4, life: 15, bites: 4, bait: 190, shards: 8 } },
  longstitch: { name: "The Long Stitch", from: "thread", blurb: "Sews eighteen of them together and pulls it tight.", stats: { cd: 0.9, dmg: 56, hops: 18, range: 270, hop: 150, pull: 170, bleed: 28, knot: 0.7, cut: 4 } },
  wholeclass: { name: "The Whole Class", from: "birds", blurb: "Eleven of them, one for each child. They always come back.", stats: { cd: 1.1, dmg: 26, count: 11, speed: 370, out: 0.7, ring: true, bleed: 18, again: 1, swell: 0.05 } },
  judgement: { name: "Judgement", from: "lens", blurb: "Four beams. Nothing in the parish is hidden from them.", stats: { count: 4, dmg: 24, len: 270, width: 26, spin: 1.5, light: 25, burn: 26, focus: 0.12 } },
  butchersround: { name: "The Butcher's Round", from: "hooks", blurb: "Six hooks, one for every direction. Nobody is left out.", stats: { cd: 1.5, dmg: 62, count: 6, speed: 560, size: 27, life: 1.35, grab: 14, slam: 100, bleed: 34, ring: true } },
  everyoneunder: { name: "Everyone Under Here", from: "hands", blurb: "They have been listening to you walk about.", stats: { cd: 1.05, dmg: 52, radius: 62, count: 7, dark: 2, hold: 1.3, reach2: 0.45 } },
  carterswheel: { name: "The Carter's Wheel", from: "wheel", blurb: "Four of them, on fire. He is still tied to one.", stats: { cd: 4.6, dmg: 72, count: 4, speed: 275, size: 38, life: 6.6, bleed: 26, runaway: 0.03, trail: 30 } },
  actofgod: { name: "Act of God", from: "rod", blurb: "You asked for a sign.", stats: { cd: 1.05, dmg: 100, count: 6, range: 310, fork: 5, boom: 66, stun: 0.7 } },
};

/** Once a weapon has evolved its bar empties, turns gold, and can be filled a second time. */
export const FULL = MAX_LEVEL * 2;
const BIGGER = ["radius", "reach", "size", "len", "width", "burst", "aura", "slam", "boom"], HARDER = ["dmg", "dps", "burn", "bleed", "trail", "links"], MORE = ["count", "hops", "outer"];
const grown = (s, by, keys, f) => ({ ...s, ...Object.fromEntries(keys.filter((k) => s[k]).map((k) => [k, by(s[k], f)])) });
const times = (v, f) => Math.round(v * f * 100) / 100;
export const second = [
  { name: "Fed", text: "Hits 25% harder", grow: (s) => grown(s, times, HARDER, 1.25) },
  { name: "Grown", text: "Reaches 15% further and hits a wider area", none: "Hits 25% harder", grow: (s) => (BIGGER.some((k) => s[k]) ? grown(s, times, BIGGER, 1.15) : grown(s, times, HARDER, 1.25)) },
  { name: "Multiplied", text: "One and a half times as many", none: "Attacks 25% more often", grow: (s) => (MORE.some((k) => s[k]) ? grown(s, (v, f) => Math.ceil(v * f), MORE, 1.4) : { ...s, cd: times(s.cd, 0.8) }) },
  { name: "Fed Again", text: "Hits 25% harder", grow: (s) => grown(s, times, HARDER, 1.25) },
  { name: "Unbound", text: "Hits 25% harder and attacks 25% more often", grow: (s) => ({ ...grown(s, times, HARDER, 1.25), ...(s.cd ? { cd: times(s.cd, 0.8) } : { spin: times(s.spin, 1.25) }) }) },
];
/** What a step of the second bar does to this one in particular. */
export const secondText = (id, n) => { const s = evolutions[id].stats, x = second[n]; return (n === 1 && !BIGGER.some((k) => s[k])) || (n === 2 && !MORE.some((k) => s[k])) ? x.none : x.text; };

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
  apron: { name: "Butcher's Apron", stat: "fed", step: 1, text: "Heals {1} health for every 25 enemies killed" },
  smoked: { name: "Smoked Glass", stat: "drink", step: 0.12, text: "Up to {12}% more damage as your lamp runs low" },
  linchpin: { name: "Linchpin", stat: "mend", step: 5, text: "Heals {5} health each time you level up" },
  fork: { name: "Tuning Fork", stat: "echo", step: 0.05, text: "{5}% chance that a weapon attacks twice" },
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
  usher: { name: "Usher", hp: 68, speed: 50, dmg: 13, r: 14, xp: 4, mass: 1.8 },
  dunce: { name: "Dunce", hp: 58, speed: 32, dmg: 14, r: 14, xp: 3, mass: 1.6 },
  cloak: { name: "Lost Coat", hp: 42, speed: 84, dmg: 8, r: 13, xp: 3, mass: 0.8 },
  barker: { name: "Barker", hp: 62, speed: 44, dmg: 12, r: 14, xp: 4, mass: 1.7 },
  galloper: { name: "Galloper", hp: 70, speed: 118, dmg: 12, r: 16, xp: 4, mass: 2.4 },
  juggler: { name: "Juggler", hp: 54, speed: 54, dmg: 12, r: 13, xp: 4, mass: 1.3 },
  // These only come out after the first dawn, for anybody still standing about. `late` is what keeps them out of an ordinary night.
  // `plate` is how many seconds it takes to get through one, however hard it is hit. Nothing stuns or pushes the ones that are `steady`.
  verger: { name: "Iron Verger", hp: 230, speed: 50, dmg: 15, r: 22, xp: 14, mass: 60, late: true, plate: 6, steady: true },
  digger: { name: "Gravedigger", hp: 110, speed: 58, dmg: 13, r: 15, xp: 8, mass: 2.4, late: true, plate: 4.5 },
  mute: { name: "Mute", hp: 150, speed: 46, dmg: 12, r: 14, xp: 9, mass: 2.6, late: true },
  showman: { name: "The Showman", hp: 5600, speed: 52, dmg: 22, r: 36, xp: 60, mass: 100, boss: true },
  deacon: { name: "The Long Deacon", hp: 5000, speed: 96, dmg: 22, r: 26, xp: 60, mass: 60, boss: true },
  ferryman: { name: "The Ferryman", hp: 5200, speed: 50, dmg: 22, r: 34, xp: 60, mass: 90, boss: true },
  overseer: { name: "The Overseer", hp: 6000, speed: 46, dmg: 22, r: 40, xp: 60, mass: 120, boss: true },
  headmaster: { name: "The Headmaster", hp: 5800, speed: 50, dmg: 22, r: 38, xp: 60, mass: 110, boss: true },
  render: { name: "Mother Render", hp: 50000, speed: 34, dmg: 26, r: 62, xp: 0, mass: 900, boss: true },
  // Whoever had the lamp before you. It can only be hurt in the one place where it stops walking.
  before: { name: "The One Before", hp: 46000, speed: 62, dmg: 24, r: 30, xp: 0, mass: 900, boss: true },
  // Only ever met on the way up the chimney.
  sweep: { name: "Sweep", hp: 48, speed: 74, dmg: 12, r: 13, xp: 3, mass: 1 },
  taper: { name: "Wick", hp: 60, speed: 44, dmg: 11, r: 12, xp: 3, mass: 1.2 },
  dipped: { name: "Dipped", hp: 92, speed: 40, dmg: 12, r: 16, xp: 4, mass: 2.6 },
  morning: { name: "The Morning", hp: 120000, speed: 30, dmg: 25, r: 58, xp: 0, mass: 900, boss: true },
};
/** The one that ends the night. */
export const lastOf = (run) => (run.climb || run.rush ? "morning" : "render");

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
    other: "lens",
    third: { id: "twice", name: "The Light Comes Back", text: "Two seconds later the shutters open again on their own, half as strong" },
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
    other: "traps",
    third: { id: "slam", name: "The Last Yard", text: "Where you stop, the ground jumps. Everything near is struck hard and stunned" },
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
    other: "wheel",
    third: { id: "lull", name: "The Quiet Mends", text: "While you stand inside the circle you heal 5 health a second" },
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
    other: "rod",
    third: { id: "keptin", name: "Kept In", text: "Everything near that does not answer has to stand still for three seconds" },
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
    other: "hands",
    third: { id: "lid", name: "The Lid Comes Off", text: "When the grave closes it bursts, and everything around it is thrown back and struck hard" },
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
    other: "embers",
    third: { id: "dusk", name: "Then Dusk", text: "When the sun goes down, everything you can see stands still for two and a half seconds" },
  },
  // He comes along after winning at both of the stalls. He is not one of the strong ones.
  tam: {
    name: "Tam Pocket", role: "The juggler's boy", weapon: "nails", goal: "stalls", mods: { hp: -15, speed: 14, haste: 0.1 },
    bio: "Ran away to join the fair at eleven. He has been trying to run away from it since.",
    perk: "Walks faster, and his weapons attack 10% faster. Less health.",
    skill: { id: "catch", name: "Catch", cd: 25, text: "For two seconds nothing can hurt you. You catch whatever comes at you, and then you throw all of it back" },
    paths: [
      { id: "encore", name: "Encore", text: "You keep catching for four seconds instead of two" },
      { id: "torches", name: "Torches", text: "What you throw back is on fire, and bursts where it lands" },
    ],
    other: "birds",
    third: { id: "quickhands", name: "Quick Hands", text: "Everything you catch brings the skill back half a second sooner, up to ten seconds" },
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
  { name: "The Second Night", text: "They are quicker, and they remember you.", hp: 1.6, dmg: 1.35, speed: 1.08, swarm: 1.12, stubs: 1.3 },
  { name: "The Third Night", text: "There was never a dawn. Hold anyway.", hp: 2.7, dmg: 1.85, speed: 1.14, swarm: 1.2, stubs: 1.6 },
  // From here on each night keeps the rules of the ones before it and adds one of its own.
  { name: "The Fourth Night", text: "Crowned enemies come in twos. Only one of them has a chest.", rule: "crowns", hp: 3.2, dmg: 1.95, speed: 1.15, swarm: 1.2, stubs: 1.8 },
  { name: "The Fifth Night", text: "The One Before comes sooner, comes back sooner, and walks faster.", rule: "hunted", hp: 3.7, dmg: 2.05, speed: 1.16, swarm: 1.22, stubs: 2 },
  { name: "The Sixth Night", text: "Every boss is already angry when it gets here.", rule: "angry", hp: 4.3, dmg: 2.15, speed: 1.17, swarm: 1.22, stubs: 2.2 },
  { name: "The Seventh Night", text: "Every poor box is being watched.", rule: "watched", hp: 5, dmg: 2.25, speed: 1.18, swarm: 1.24, stubs: 2.4 },
  { name: "The Eighth Night", text: "Enemies attack with less warning.", rule: "sudden", hp: 5.8, dmg: 2.35, speed: 1.19, swarm: 1.24, stubs: 2.6 },
  { name: "The Ninth Night", text: "Another boss comes, two minutes before the end.", rule: "third", hp: 6.7, dmg: 2.45, speed: 1.2, swarm: 1.26, stubs: 2.8 },
  { name: "The Tenth Night", text: "Mother Render does not come alone.", rule: "mothers", hp: 7.8, dmg: 2.6, speed: 1.2, swarm: 1.28, stubs: 3 },
];
nights.forEach((n, i) => { n.rules = nights.slice(0, i + 1).map((x) => x.rule).filter(Boolean); });
/** Whether tonight has one of those rules. */
export const bent = (run, rule) => run.night.rules.includes(rule);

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
/**
 * Kept in a pocket: one a night, or two with a second pocket. Each gives something and takes something. He will work on
 * one twice more, and each time it takes less. `mods` is what it gives, and `takes` what it costs you before each time.
 */
export const kit = {
  briar: { icon: "thorns", name: "Briar Collar", text: "When you are hurt, everything near you takes damage and is pushed back", cost: 500, mods: { thorns: 1 }, takes: [["You take 12% more damage", { taken: 1.12 }], ["You take 6% more damage", { taken: 1.06 }]] },
  taper: { icon: "wick", name: "The Long Taper", text: "Your lamp never falls below 60%", cost: 600, mods: { keep: 0.6 }, takes: [["Your light is 20% smaller", { lightMult: 0.8 }], ["Your light is 10% smaller", { lightMult: 0.9 }]] },
  apron: { icon: "stomach", name: "The Butcher's Apron", text: "Heals 2 health for every 25 enemies killed", cost: 650, mods: { fed: 2 }, takes: [["10% less damage", { damage: -0.1 }], ["5% less damage", { damage: -0.05 }]] },
  shears: { icon: "hook", name: "Widow's Shears", text: "Enemies below 12% health die at once. Not bosses", cost: 700, mods: { cull: 0.12 }, takes: [["30 less max health", { hp: -30 }], ["15 less max health", { hp: -15 }]] },
  fob: { icon: "watch", name: "A Watch That Lies", text: "30% shorter skill cooldown", cost: 750, mods: { quick: 0.3 }, takes: [["Weapons attack 8% slower", { haste: -0.08 }], ["Weapons attack 4% slower", { haste: -0.04 }]] },
  thirsty: { icon: "drinker", name: "The Thirsty Lamp", text: "The emptier your lamp, the harder you hit: up to +50% damage", cost: 800, mods: { drink: 0.5 }, takes: [["The lamp uses oil 25% faster", { oilMult: 1.25 }], ["The lamp uses oil 12% faster", { oilMult: 1.12 }]] },
  rope: { icon: "tongue", name: "The Loose Bell-Rope", text: "18% chance for a weapon to attack twice", cost: 900, mods: { echo: 0.18 }, takes: [["You walk 9% slower", { speedMult: 0.91 }], ["You walk 5% slower", { speedMult: 0.95 }]] },
  hymnal: { icon: "choir", name: "The Little Choir", text: "Every 40 kills, a great bell hurts everything around you", cost: 900, mods: { choir: 1 }, takes: [["10% less XP", { xp: -0.1 }], ["5% less XP", { xp: -0.05 }]] },
  primer: { icon: "prayer", name: "The Worn Primer", text: "Begin the night by choosing three upgrades", cost: 1000, mods: {}, start: 3, takes: [["15% less XP", { xp: -0.15 }], ["8% less XP", { xp: -0.08 }]] },
  earth: { icon: "dirt", name: "Turned Earth", text: "7% of the enemies you kill stand up again and fight for you", cost: 1200, mods: { rise: 0.07 }, takes: [["15% more enemies come", { swarm: 1.15 }], ["7% more enemies come", { swarm: 1.07 }]] },
};
export const KIT_TOP = 3, POCKET = 3000;
/** What the next piece of work on one costs, and what one still takes from you. `n` is how many times it has been paid for. */
export const kitCost = (id, n) => kit[id].cost * (1 + n);
export const takesOf = (id, n) => kit[id].takes[Math.max(0, n - 1)] ?? null;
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
  tithe: { name: "Tithe Glass", text: "Finish a row of seven parish boxes", card: 1, rgb: [120, 226, 196] },
  verger: { name: "Verger's Glass", text: "Finish three rows of parish boxes", card: 3, rgb: [255, 122, 40] },
};
/** What the cloth of whoever is carrying the lamp is dyed. Looks, and nothing else. */
export const coats = {
  own: { name: "Their Own Coat", text: "What they came in", cost: 0 },
  mourning: { name: "Mourning Black", text: "He sells a great deal of this", cost: 150, rgb: [74, 70, 80] },
  fen: { name: "Fen Green", text: "Dyed with something off the water", cost: 200, rgb: [92, 138, 84] },
  choir: { name: "Choir Red", text: "The hem has been let down eleven times", cost: 250, rgb: [186, 52, 42] },
  vestry: { name: "Vestry Purple", text: "Only for the forty days. It has been longer", cost: 350, rgb: [132, 80, 168] },
  ferry: { name: "Ferryman's Blue", text: "Never quite dry", cost: 450, rgb: [70, 118, 168] },
  shroud: { name: "Shroud White", text: "Worn once", cost: 700, rgb: [226, 220, 202] },
  altar: { name: "Altar Gold", text: "It was meant to hang behind the cross", cost: 1200, rgb: [232, 176, 70] },
  hire: { name: "Fairground Teal", text: "There is a price chalked on the back", goal: "fairday", rgb: [64, 158, 148] },
  ember: { name: "The Burnt Coat", text: "Whoever had it last did not take it off in time", goal: "tenth", rgb: [226, 92, 34] },
  before: { name: "The Coat Before Yours", text: "It has your name in the collar, in somebody else's writing", goal: "walk", rgb: [96, 106, 140] },
  best: { name: "Their Own Best", text: "A different one for each of them. Take a keeper to level 8 to be given theirs", best: true, dyes: { maud: [168, 74, 52], crake: [92, 104, 122], isolde: [182, 134, 78], ashe: [72, 82, 118], judith: [148, 172, 196], yesterday: [244, 172, 156], tam: [158, 72, 112] } },
};
/** What is left behind on the ground by walking. Looks, and nothing else. */
export const trails = {
  none: { name: "Nothing", text: "Only footprints", cost: 0 },
  wax: { name: "Drips", text: "A little of the candle at every step", cost: 200, rgb: [240, 226, 184], colors: ["#f2e4bc", "#d9c390"], size: 2.8, life: 0.9, up: -20, n: 2 },
  ash: { name: "Ash", text: "You have been standing too near the works", cost: 300, rgb: [150, 146, 150], colors: ["#8f8b90", "#5f5b62", "#b8b3b6"], size: 2.6, life: 1.3, up: 10, n: 2 },
  petals: { name: "Funeral Flowers", text: "They were not for you", cost: 400, rgb: [214, 96, 116], colors: ["#d8667a", "#f0d8d4", "#a8384e"], size: 3.4, life: 1.4, up: 30, n: 2 },
  feet: { name: "Bare Feet", text: "Somebody is walking close behind you", cost: 550, rgb: [140, 40, 30], print: "#a3281a" },
  sparks: { name: "Sparks", text: "Off the hem, mostly", cost: 800, rgb: [255, 150, 60], colors: ["#ffb25a", "#ff7a2a", "#ffe6a8"], size: 2.2, life: 0.8, up: 90, n: 3 },
  tickets: { name: "Torn Tickets", text: "Good for one ride", goal: "alldawns", rgb: [205, 189, 146], colors: ["#cdbd92", "#a8392a", "#477671"], size: 3.6, life: 1.6, up: 50, n: 2 },
  soot: { name: "Collection Pennies", text: "Finish two rows of parish boxes", card: 2, rgb: [198, 142, 84], colors: ["#c68e54", "#8c5c30", "#ecc48c"], size: 2.6, life: 1.2, up: 40, n: 2 },
  stars: { name: "Small Hours", text: "They go out one at a time", goal: "twice", rgb: [176, 200, 255], colors: ["#dfe9ff", "#a9c0ff", "#fff6d8"], size: 2, life: 1.8, up: 26, n: 2 },
};
/** What everything bought so far cost, and so what he will give for it. */
export const spentOn = (meta) => Object.entries(meta).reduce((a, [id, n]) => { for (let i = 0; i < n; i++) a += upgradeCost(id, i); return a; }, 0);
export const upgradeCost = (id, owned) => Math.round(chandlery[id].cost * (1 + owned * 0.8));
