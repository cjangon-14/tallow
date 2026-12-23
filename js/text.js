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
};

export const bossCards = {
  deacon: ["The Long Deacon", "He would like a word with you."],
  render: ["Mother Render", "Every candle in this parish was somebody."],
};

export const guards = ["Somebody was waiting by it.", "It was left there for you to find.", "They let you open it first."];

export const openings = [
  "The sun went down on the ninth of November. It has not come back up.",
  "Eight hours until dawn. There is one lamp left, and you are holding it.",
  "The church doors are open. Nobody is inside. They are all out here.",
];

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
  deacon: "The Long Deacon reached you.",
  render: "Mother Render has put you with the others.",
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
  ["bearer", "Pallbearers", "They lower the coffin and run in a straight line."],
  ["wife", "Candlewives", "They hang back and call Kneelers up out of the ground."],
  ["blister", "Blisters", "They swell and burst. Kill one early and it bursts on the others."],
  ["under", "Underfolk", "They dig, and come up beneath you. Hit them while they are out."],
];

const sides = ["to the right", "below, to the right", "below", "below, to the left", "to the left", "above, to the left", "above", "above, to the right"];
export const side = (a) => sides[Math.round((((a % 6.2832) + 6.2832) % 6.2832) / 0.7854) % 8];
