import { boons } from "./engine/boons.js";
/** Everything the parish says. Kept apart from the code so it can be edited as writing. */
export const voices = [
  "You left one of them outside.", "It was warm when we made it.", "Who did you think the candles were?",
  "Your name is in the ledger. It has been for years.", "Don't look at the tall one.", "She counts you every night.",
  "There were forty lamps.", "Put it out. It hurts to see.", "We kept a pew for you.", "That is not your shadow.",
  "Somebody is walking in your footprints.", "The bell rang and nobody was holding the rope.",
  "It smells like Sunday.", "You burned your own brother an hour ago.",
];

export const arrivals = {
  snuffer: ["Snuffers", "They want the lamp, not you. Watch for the bell."],
  handmaid: ["Handmaids", "When they crouch, move."],
  weeper: ["Weepers", "When she shows her face, move."],
  still: ["Stillfolk", "They only move in the dark."],
  tub: ["Tubs", "When the arms go up, get clear."],
  bearer: ["Pallbearers", "The coffin is for you. Step aside."],
  wife: ["Candlewives", "She calls the others. Put her down first."],
  blister: ["Blisters", "Do not let them reach you full."],
  under: ["Underfolk", "Watch the ground."],
  saint: ["Weeping Saints", "When the wings go up, do not stay where you are."],
  drowned: ["The Drowned", "Slow on land. Keep them out of the water."],
  stilt: ["Stilters", "When the neck goes back, step aside."],
  stoker: ["Stokers", "They throw wide. Get in close, or get away."],
  melted: ["The Half-Rendered", "Mind what they leave on the floor."],
};

export const rages = { ferryman: "The others in the boat have started to row", overseer: "He has stopped shouting. The pipes are doing it for him" };
export const bossCards = {
  deacon: ["The Long Deacon", "He would like a word with you."],
  ferryman: ["The Ferryman", "There is room for one more."],
  overseer: ["The Overseer", "He would like to know why the fires are low."],
  render: ["Mother Render", "Every candle in this parish was somebody."],
};

export const guards = ["Somebody was waiting by it.", "It was left there for you to find.", "They let you open it first."];

const every = [
  "The sun went down on the ninth of November. It has not come back up.",
  "Eight hours until dawn. There is one lamp left, and you are holding it.",
];
export const openings = {
  yard: [...every, "The church doors are open. Nobody is inside. They are all out here."],
  fen: [...every, "They used the water when the churchyard was full. It was never deep enough."],
  works: [...every, "This is where the candles were made. The fires were never put out."],
};

const killers = {
  kneeler: "The Kneelers had you. They were very gentle about it.",
  chorister: "The Choristers sang until you stopped.",
  snuffer: "A Snuffer closed over the lamp, and then over you.",
  handmaid: "So many hands. All of them helping.",
  still: "The Stillfolk only needed a moment of dark.",
  weeper: "She wept on you until you held your shape.",
  tub: "There was room for one more inside.",
  bearer: "The Pallbearers had your measurements right.",
  wife: "The Candlewife lit one for you.",
  blister: "It had been holding that in for a long time.",
  under: "The Underfolk wanted company.",
  saint: "The Weeping Saint forgave you, all at once.",
  drowned: "The Drowned pulled you down to look at something.",
  stilt: "The Stilter had been standing very still, waiting for you to rise.",
  stoker: "The Stoker found room for you in the fire.",
  melted: "You were poured in with the rest.",
  vent: "The floor opened its mouth, and you were standing on it.",
  deacon: "The Long Deacon reached you.",
  ferryman: "The Ferryman took you across.",
  overseer: "The Overseer found a use for you.",
  render: "Mother Render has put you with the others.",
  rain: "It fell on you out of a clear sky. It was still warm.",
  fever: "The fever finished what the dark began.",
};
export const deathLine = (by) => killers[by] ?? killers.fever;

export const dawns = [
  "The sun comes up over the parish. It is the wrong colour, but it comes up.",
  "They stop, all of them, and turn to face the light. Then they lie down.",
  "You put out the lamp. In the tin underneath, the fat is still warm. You do not look at it.",
];

export const bestiary = [
  ["kneeler", "Kneelers", "Slow, and never alone. They rear back, then cough fire in a short line."],
  ["chorister", "Choristers", "Quick and brittle. They drop low, then hop at you, mouth first."],
  ["snuffer", "Snuffers", "They put the bell over your lamp and take some of the oil."],
  ["handmaid", "Handmaids", "They crouch, then leap in a straight line."],
  ["still", "Stillfolk", "Frozen in your light. Running outside it."],
  ["weeper", "Weepers", "They keep their distance, uncover their faces, and spit hot wax."],
  ["tub", "Tubs", "Slow and enormous. Both fists come down all round them, and they open when they die."],
  ["bearer", "Pallbearers", "They lower the coffin and run in a straight line.", "yard"],
  ["wife", "Candlewives", "They hang back and call Kneelers up out of the ground."],
  ["blister", "Blisters", "They swell and burst. Kill one early and it bursts on the others."],
  ["under", "Underfolk", "They dig, and come up beneath you. Hit them while they are out.", "yard"],
  ["saint", "Weeping Saints", "Heavy. They raise their wings and bring three stones down around you.", "yard"],
  ["drowned", "The Drowned", "They reach a long way and hold on, which slows you. In deep water they are fast.", "fen"],
  ["stilt", "Stilters", "They circle out of reach, draw back, then stab in a long straight line.", "fen"],
  ["stoker", "Stokers", "They throw a wide fan of burning coals. The grates do not hurt them.", "works"],
  ["melted", "The Half-Rendered", "They drip hot wax as they come, and leave a pool when they fall.", "works"],
];

const sides = ["to the right", "below, to the right", "below", "below, to the left", "to the left", "above, to the left", "above", "above, to the right"];
export const side = (a) => sides[Math.round((((a % 6.2832) + 6.2832) % 6.2832) / 0.7854) % 8];

/** What standing by something does, said the first time you are close enough. */
export const siteLines = { grave: "Stand still to dig", bell: "Stand still to ring it. They will hear", shrine: "Stand still to pay. It wants a third of your health" };
export const called = "They heard it. All of them";
export const occupied = "It was not empty";
export const refused = "You have not got enough left to give it";
export const beyond = ["Past Dawn", "Nobody is coming to end this one."];

/** Amos Candler, behind his counter. Nobody has told him about his daughter. */
export const chandler = {
  hello: ["Back again. Good. Wipe your feet, it is only the floor I mind.", "You look thin. They all look thin, the ones who come back.", "I weigh them, you know. The stubs. Every one is a bit different.", "Mind your head on the stock. Some of it is still soft.", "My Judith used to do the window. I have left it as she had it.", "Cold out? It is always colder with the lamp behind you."],
  first: ["You will be the lamplighter. Put your stubs on the counter and we will see what they weigh."],
  buy: ["It will fit. I measured you when you came in.", "That is yours now, whoever is carrying it.", "Good choice. The last one swore by it.", "I will put it in the book. You are nearly a whole page."],
  full: ["That is all I have of those. You have had the lot."],
  short: ["Not enough. Go and stand in the dark a bit longer.", "I would let you owe me, but look how that ended for the others."],
  pack: ["Wrapped and ready. It will not keep past morning.", "For tonight, then. Eat it while it is warm.", "I will leave it by the door for you."],
  unpack: ["Changed your mind? No harm done."],
  pane: ["Hold still, the lead is hot. There. Does everything look different?", "It will still be your face in it."],
  back: ["All of it? Well. I will put them back on the shelf. Your stubs, to the last one."],
  judith: ["You have a look of somebody. No, do not tell me. It will come.", "I keep putting out a second cup. I could not tell you why.", "There is earth on your sleeve, miss. My girl was always the same."],
  yesterday: ["Now you are a fine piece of work. Who dipped you?", "Careful by the shelves. You are running a little, on the left."],
};

/** Everything that can be lying on the ground, and what walking into it does. */
export const pickups = {
  ...Object.fromEntries(Object.entries(boons).map(([id, b]) => [id, [b.name, `${b.text} for ${b.lasts} seconds`]])),
  oil: ["Lamp Oil", "Fills your lamp to the top"],
  broth: ["Bone Broth", "Heals 28 health"],
  lure: ["Candle Hand", "Pulls in all the XP on the ground"],
  passing: ["Passing Bell", "Kills everything near you. Hurts the big ones"],
  tallow: ["Tallow", "XP, and a little oil for your lamp"],
  poorbox: ["Poor Box", "A chest. Gives you one relic"],
  reliquary: ["Reliquary", "A chest with upgrades and a better relic"],
  cursebox: ["Cursed Box", "A strong relic with a price"],
};
/** What to write over somebody's head when they have just walked into something: [title, line, colour]. Chests speak for themselves. */
export function picked(e, run) {
  if (boons[e.kind]) return [boons[e.kind].name, `for ${boons[e.kind].lasts} seconds`, boons[e.kind].rgb];
  if (e.kind === "oil") return ["Lamp filled", "Your light is at its widest", "255, 190, 96"];
  if (e.kind === "broth") return e.got > 0 ? [`+${e.got} health`, "Bone Broth", "240, 104, 84"] : ["Bone Broth", run.vows.includes("bread") ? "You swore to No Bread, so it does nothing" : "You were already at full health", "214, 196, 150"];
  if (e.kind === "lure") return ["Tallow magnet", "All the XP on the ground comes to you", "255, 222, 140"];
  if (e.kind === "passing") return ["Passing Bell", "Everything near you is struck down", "232, 190, 92"];
  return null;
}
