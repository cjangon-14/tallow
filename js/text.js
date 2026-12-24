/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import { boons } from "./engine/boons.js";
import { pals } from "./engine/pals.js";
/** Everything the parish says. Kept apart from the code so it can be edited as writing. */
export const voices = [
  "You left one of them outside.", "It was warm when we made it.", "Who did you think the candles were?",
  "Your name is in the ledger. It has been for years.", "Don't look at the tall one.", "She counts you every night.",
  "There were forty lamps.", "Put it out. It hurts to see.", "We kept a pew for you.", "That is not your shadow.",
  "Somebody is walking in your footprints.", "The bell rang and nobody was holding the rope.",
  "It smells like Sunday.", "You burned your own brother an hour ago.",
];

/** The helpless ones, and the slow ones. */
export const dreadful = {
  after: { listener: "It has gone to listen somewhere else", tall: "There is nobody there. There is a hat", grip: "They have let go. You still have both boots", thief: "The lamp is yours again. It has tooth marks on it" },
  dropped: "It got bored of your lamp, and put it out",
  behind: "Somebody is walking behind you. Do not turn round",
  dawn: "It is getting light. It is over. You can go home",
  dusk: "That was not the sun",
  stares: "There are more of them than you thought",
  calling: ["\u201cI am cold. Which house is ours?\u201d", "\u201cIt is only me. Put the lamp down.\u201d", "\u201cYou said you would come back.\u201d", "It is calling your name. It has your mother's voice nearly right", "\u201cCome and look. You are down here as well.\u201d", "Somebody is laughing exactly the way you laugh"],
};

export const arrivals = {
  snuffer: ["Snuffers", "They want the lamp, not you. Watch for the bell."],
  handmaid: ["Handmaids", "When they crouch, move."],
  weeper: ["Weepers", "When she shows her face, move."],
  still: ["Stillfolk", "They only move in the dark."],
  tub: ["Tubs", "When the arms go up, get clear."],
  bearer: ["Pallbearers", "The coffin is for you. Step aside."],
  wife: ["Candlewives", "She calls the others up. Kill her first."],
  blister: ["Blisters", "They burst. Kill them before they reach you."],
  under: ["Underfolk", "Watch the ground."],
  saint: ["Weeping Saints", "When the wings go up, do not stay where you are."],
  drowned: ["The Drowned", "They are slow on land. Fight them away from the water."],
  stilt: ["Stilters", "When the neck goes back, step aside."],
  stoker: ["Stokers", "They throw coals in a wide fan. Get in close, or get away."],
  melted: ["The Half-Rendered", "They leave hot wax on the floor. Do not stand in it."],
  sweep: ["Sweeps", "When one goes up, do not stay where you are."],
  taper: ["Wicks", "The shorter they burn, the faster they come."],
  dipped: ["The Dipped", "The wax mends them. Fight them on dry floor."],
  usher: ["Ushers", "Two strokes of the cane, crossed. Step back, or step between."],
  dunce: ["Dunces", "Harmless until they turn round. Then get out of the way."],
  cloak: ["Lost Coats", "Do not let one drop over your head. It slows you."],
  barker: ["Barkers", "When one shouts, everybody near him hurries. Get him first."],
  galloper: ["Gallopers", "They cannot stop and they cannot turn quickly. Let them go by."],
  verger: ["Iron Vergers", "Nothing pushes them back and nothing stops them. Move."],
  digger: ["Gravediggers", "Do not stand in one place. They are measuring you."],
  mute: ["Mutes", "Whoever walks beside one is hard to hurt. Kill it first."],
  juggler: ["Jugglers", "The clubs come down in a line, one after another. Step off the line."],
};

export const rages = { deacon: "He has found more arms to reach with", showman: "He has stopped smiling with all but one of them", headmaster: "He is starting the register again, from the beginning", ferryman: "The others in the boat have started to row", overseer: "He has stopped shouting. The pipes are doing it for him", morning: "It has started to remember that it was people", before: "It has put its lamp down and taken the pole in both hands" };
export const bossCards = {
  deacon: ["The Long Deacon", "He would like a word with you."],
  ferryman: ["The Ferryman", "There is room for one more."],
  overseer: ["The Overseer", "He would like to know why the fires are low."],
  headmaster: ["The Headmaster", "He has marked you absent."],
  showman: ["The Showman", "Everybody gets a turn."],
  render: ["Mother Render", "Every candle in this parish was somebody."],
  morning: ["The Morning", "It is everyone who climbed up before you."],
  before: ["The One Before", "It has stopped walking. Here, it can be hurt."],
};
/** Whoever carried the lamp until you did. */
export const before = { card: ["The One Before", "It cannot be hurt. Walk away from it."], gone: "It has given up. It left some oil behind", caught: "It took most of your light with it" };
export const double = { seen: "Somebody else is out here with a lamp", gone: "There is nobody there" };
export const lampout = "The lamp is out";
/** Boss Night. */
export const rush = { start: ["Boss Night", "Six of them, one after another."], rest: (n, of, next) => [`${n} of ${of}`, `Take what it left you. Next: ${next}.`], won: ["Six of them, and none of them got up again.", "You stand in the works yard with the lamp in your hand and nothing left to point it at."], over: "You get as far as you get. The next one is still waiting." };
/** Said when each hatch comes open. */
export const hatches = [
  ["The hatch is open", "Get up through it. The wax is rising."],
  ["The second hatch", "It is warmer up here. Climb."],
  ["The third hatch", "You can hear it breathing. Climb."],
  ["The last hatch", "That is not daylight up there. Climb."],
];
export const upstairs = { hint: "Go up through the gap in the middle of the wall", opens: "It is opening its eyes. Get into the dark" };

export const guards = ["Somebody was waiting by it.", "It was left there for you to find.", "They let you open it first."];

const every = [
  "The sun went down on the eighth of November. It has not come back up.",
  "Eight hours until dawn. There is one lamp left, and you are holding it.",
];
export const openings = {
  yard: [...every, "The church doors are open. Nobody is inside. They are all out here."],
  fen: [...every, "They used the water when the churchyard was full. It was never deep enough."],
  works: [...every, "This is where the candles were made. The fires were never put out."],
  school: [...every, "The bell still rings at four o'clock. Nobody has ever been let out."],
  fair: [...every, "The fair came for a week, and that was a long time ago. All the lamps are still lit."],
  road: [...every, "There is nowhere else left to go."],
  chimney: ["You have read all of it now. You know what the ladder is for.", "Four floors, and a hatch at the top of each. They open when they are ready.", "The vat is boiling over, down there. It has been waiting for you to come in."],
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
  sweep: "The Sweep had been holding on up there for a very long time.",
  taper: "The Wick only wanted to pass it on.",
  dipped: "The Dipped put its arms round you, and you set.",
  usher: "The Usher told you to hold out your hand.",
  dunce: "The Dunce turned round.",
  cloak: "The Lost Coat fitted you perfectly.",
  headmaster: "The Headmaster has kept you in.",
  barker: "The Barker had been calling you for some time.",
  galloper: "The Galloper did not see you. It does not have to.",
  juggler: "You were the one he dropped.",
  verger: "The Iron Verger did not even slow down.",
  digger: "The Gravedigger had your measurements. You held still for him.",
  mute: "The Mute was very sorry for your loss.",
  showman: "The Showman thanks you for coming. Please leave by the way you came in.",
  before: "The One Before wanted its lamp back.",
  listener: "The Listener heard you.",
  tall: "You turned your back on the Tall One.",
  grip: "You are down there with them now.",
  wax: "The wax caught up with you. It was as warm as a bath.",
  morning: "Morning came, and then you were part of it.",
  vent: "The floor opened its mouth, and you were standing on it.",
  deacon: "The Long Deacon reached you.",
  ferryman: "The Ferryman took you across.",
  overseer: "The Overseer found a use for you.",
  render: "Mother Render has put you with the others.",
  rain: "It fell on you out of a clear sky. It was still warm.",
  prayer: "Everybody else was kneeling.",
  cart: "The cart did not stop. There was room on the back.",
  fever: "The fever finished what the dark began.",
};
export const deathLine = (by) => killers[by] ?? killers.fever;

export const dawns = [
  "The sun comes up over the parish. It is the wrong colour, but it comes up.",
  "They stop, all of them, and turn to face the light. Then they lie down.",
  "You put out the lamp. In the tin underneath, the fat is still warm. You do not look at it.",
];

/**
 * How it ends. `lit`: you take your place at the top. `out`: you do not. Each has what happens,
 * a last line for whoever was carrying the lamp, and what the title screen says from then on.
 */
export const summit = {
  title: "The top of the ladder",
  before: [
    "It comes down the way a candle does, slowly and then all at once. There are a great many people in it. They look about them, and at each other, and then they lie down.",
    "There is nothing up here now but a wick as thick as your arm, and the edge of the bricks, and the dark going on for ever.",
    "You have a lamp. It would only take a moment. Everybody would have their day, and somebody else would come up the ladder tomorrow.",
  ],
  asks: [["lit", "Light the wick", "One good day for everybody. It would be you."], ["out", "Blow out the lamp", "No more candles. Then see what the dark does."]],
};
export const endings = {
  lit: {
    title: "One good day", tag: "It is only one day. Make it a good one.", under: "The sun is up. It knows your name.",
    lines: [
      "You put the lamp to the wick, and then you hold on to it, because that is how it is done.",
      "It does not hurt. You can see the whole parish from up here: the church, the white posts across the fen, washing on a line. The dead have stopped where they were and turned up their faces. They look like people waiting for a train.",
      "Doors open. Somebody carries a chair out into the lane and just sits in it. A dog runs in a circle. It has been a long time since any of them had a day as clear as this one.",
      "You burn as slowly as you can.",
    ],
    keeper: {
      maud: "Forty lamps a night for nineteen years, and this is the first time anybody has looked up to see who was lighting them.",
      crake: "You can see every grave you ever dug. From here they look like a garden.",
      isolde: "At noon the bells ring, all of them, and you feel it in the bricks. You had forgotten that you knew the tune.",
      ashe: "There are eleven children in the school yard. You count them, and then you count them again, and it is eleven.",
      tam: "Somebody in the lane has picked up three apples and is trying to keep them in the air. They are dreadful at it. You would like to shout down and tell them not to look at their hands.",
      judith: "Your father has come out of the shop with his hat in his hand. He is holding two cups, and he is looking straight at you.",
      yesterday: "You did know the way, after all. This time you remember to look at everything.",
    },
    last: "At about four o'clock it begins to get dark. There is a light by the church gate, very small, and somebody is carrying it towards the works.",
  },
  out: {
    title: "Only the dark", tag: "It is only the night. There are lamps on all the way home.", under: "The chimney is cold. Nobody has been up it since.",
    lines: [
      "You blow out the lamp.",
      "You wait for it. You stand at the top of the chimney with your eyes shut and your hand over your mouth, and you wait for the thing that everybody was fed to.",
      "Nothing comes. A bit of wind does. When you open your eyes they have had time to get used to it, and there are stars. There are thousands. They have been there the whole time, on the other side of the smoke.",
      "Down in the lane somebody has lit a lamp and put it in a window. It is oil, and it smells of oil. Then there is another one further on, and after a while there are forty.",
    ],
    keeper: {
      maud: "You climb down and go home. For the first time in nineteen years you go to bed while it is still dark.",
      crake: "There is a good deal of digging to do. You start with the ones who were never put back, and this time you write the names down.",
      isolde: "You ring the bell once, for the ones in the wax. You feel it stop, and you let it.",
      ashe: "You open the register at the last page and read out all of the names, and after each of them you leave time for somebody to answer.",
      tam: "You have one club left in your belt. You throw it up into the dark as high as you can, and wait, and it comes down into your hand.",
      judith: "Your father has shut the shop. The stock is down from the ceiling, every pair of hands, and he has taken a spade and started on the first grave himself.",
      yesterday: "You had thought you would go out when it did. You sit on the edge of the bricks for a while, being nobody's day at all, and it is lovely.",
    },
    last: "It takes the wind about a week to shift the last of the smoke. Then one morning, a little to the left of where anybody expected, it starts to get light by itself.",
  },
  met: {
    title: "Two lamps", tag: "Somebody is walking home with you.", under: "Two lamps went home by the works road this morning.",
    lines: [
      "It sits down in the road. Close to, it is only somebody very tired, in a coat the same as yours.",
      "It holds out its lamp, and you see that the lamp is dry. They sent it to the works, the night before they gave the job to you. It got as far as the gate and could not go in, and after that it did not know where else to go.",
      "So it has been following the only light there was. You think of all the times you ran.",
      "You pour half of your oil into its lamp, and light the wick from your own. The sun has come up five times tonight, and neither of you ever saw it go down. You look at the chimney for a while. Then you both turn round.",
    ],
    keeper: {
      maud: "It asks how many lamps you used to do of a night. You tell it forty. It says it never managed more than thirty-six.",
      crake: "You dug a grave for it, back in the winter, and you tell it so. It asks if it was a good one. You say that it was.",
      isolde: "It hums as it walks. It is the tune you used to ring on Sundays, with one note wrong, and you do not say anything about the note.",
      ashe: "You ask for its name, to put in the register. It has to think. You tell it there is no hurry.",
      judith: "It used to buy its candles from your father. It says he always put in one more than you had paid for.",
      yesterday: "It asks you what day it is. You have to tell it that you are not sure you are the one to ask.",
      tam: "You throw it a club without thinking, and it catches it. You do not know which of you is more surprised.",
    },
    last: "You go past the works without stopping. It is a long way home, and you take it in turns to hold the light while the other one looks where you are going.",
  },
};

export const bestiary = [
  ["kneeler", "Kneelers", "Slow, and never alone. They rear back, then cough fire in a short line."],
  ["chorister", "Choristers", "Quick and brittle. They drop low, then hop at you, mouth first."],
  ["snuffer", "Snuffers", "They put the bell over your lamp and take some of the oil."],
  ["handmaid", "Handmaids", "They crouch, then leap in a straight line."],
  ["still", "Stillfolk", "Frozen in your light. Running outside it."],
  ["weeper", "Weepers", "They keep their distance, uncover their faces, and spit hot wax."],
  ["tub", "Tubs", "Slow and enormous. They slam the ground all round them, and burst open when they die."],
  ["bearer", "Pallbearers", "They lower the coffin and run in a straight line.", "yard"],
  ["wife", "Candlewives", "They hang back and call Kneelers up out of the ground."],
  ["blister", "Blisters", "They swell and burst. Kill one early and it bursts on the others."],
  ["under", "Underfolk", "They dig, and come up beneath you. Hit them while they are out.", "yard"],
  ["saint", "Weeping Saints", "Heavy. They raise their wings and bring three stones down around you.", "yard"],
  ["drowned", "The Drowned", "They reach a long way and hold on, which slows you. In deep water they are fast.", "fen"],
  ["stilt", "Stilters", "They circle out of reach, draw back, then stab in a long straight line.", "fen"],
  ["stoker", "Stokers", "They throw a wide fan of burning coals. The grates do not hurt them.", "works"],
  ["melted", "The Half-Rendered", "They drip hot wax as they come, and leave a pool when they fall.", "works"],
  ["usher", "Ushers", "They bring the cane down twice, in a cross. There is a gap between the strokes.", "school"],
  ["dunce", "Dunces", "They come at you backwards, slowly. When one turns round, it runs in a straight line.", "school"],
  ["cloak", "Lost Coats", "They drift, and drop over your head. While one is on you, you are slow.", "school"],
  ["barker", "Barkers", "They hang back and shout. It hurts in a line, and hurries everybody standing near them.", "fair"],
  ["galloper", "Gallopers", "They run straight past you and come round again. They can only hurt you by touching you.", "fair"],
  ["juggler", "Jugglers", "They throw four clubs that land one after another, along a line that goes through you.", "fair"],
  ["verger", "Iron Vergers", "Only after the first dawn. However hard you hit one it takes six seconds to fall, and nothing pushes or stuns it.", "late"],
  ["digger", "Gravediggers", "Only after the first dawn. They throw earth from a long way off, and dig a hole under anybody who stands still.", "late"],
  ["mute", "Mutes", "Only after the first dawn. Everybody near one takes a third of the damage and cannot be pushed.", "late"],
  ["sweep", "Sweeps", "They jump up out of sight and come down where you were going. Watch for the shadow.", "chimney"],
  ["taper", "Wicks", "They burn down as they walk, and get faster. They throw their fire in a line.", "chimney"],
  ["dipped", "The Dipped", "They come up out of the wax, which heals them. They fall on whoever is in front.", "chimney"],
];

const sides = ["to the right", "below, to the right", "below", "below, to the left", "to the left", "above, to the left", "above", "above, to the right"];
export const side = (a) => sides[Math.round((((a % 6.2832) + 6.2832) % 6.2832) / 0.7854) % 8];

/** When there was nobody there in time. */
export const lost = { dog: "Button has run off into the dark. He knows the way home", child: "Wren has put out her lantern and hidden. She is good at hiding" };

/** What standing by something does, said the first time you are close enough. */
export const siteLines = { grave: "Stand still to dig", bell: "Stand still to ring it. They will hear", shrine: "Stand still to pay. It wants a third of your health" };
export const called = "They heard it. All of them";
export const occupied = "It was not empty";
export const refused = "You do not have enough health to pay";
/** Each time she is put down again. */
export const parish = (n) => [["", "", "A second dawn", "A third dawn", "A fourth dawn", "A fifth dawn"][n] ?? "Another dawn", "It is over in a few seconds. Take what she left you, and hold on to the lamp."];
export const nextLeg = (name, first) => [name, first ? "This is where you light the lamp again. Eight more minutes." : "Eight more minutes. They have all got stronger."];

/** Jobs, and the two stalls. */
export const errands = {
  seen: { yard: "Some of the graves have been left open", fen: "There is a white post out there, where there was not one before", works: "Somewhere there is a valve still turning", school: "There is a child crying, not far off", fair: "Some of the wooden horses are missing" },
  done: { yard: "They are quiet now", fen: "The path goes where it used to", works: "That is one fire out", school: "Somebody opened the door and let the child in", fair: "All four of them, and only one has bitten you" },
  lost: { yard: "The earth has gone cold. Leave them", fen: "The posts have moved again", works: "The valve has rusted open", school: "The child has gone to hide. You are too late", fair: "The horses have run off into the dark" },
  crying: "The child has been knocked down. Give them a moment",
};
export const stallOver = (good, n, kind) => (good ? (kind === "shy" ? `${n} out of ten. You have won` : `${n} out of three. You have won`) : kind === "shy" ? `${n} out of ten. You needed six` : `${n} out of three. You needed two`);
export const road = ["The Works Road", "You have run out of places. There is somebody standing in the road."];

/** Amos Candler, behind his counter. Nobody has told him about his daughter. */
export const chandler = {
  hello: ["Back again. Good. Wipe your feet, it is only the floor I mind.", "You look thin. They all look thin, the ones who come back.", "I weigh the stubs, you know. Every one is a bit different.", "Mind your head on the stock. Some of it is still soft.", "My Judith used to do the window. I have left it as she had it.", "Cold out? It is always colder with the lamp behind you."],
  first: ["You will be the lamplighter. Put your stubs on the counter and we will see what they weigh."],
  buy: ["It will fit. I measured you when you came in.", "That is yours to keep, whichever of you is carrying the lamp.", "Good choice. The last one swore by it.", "I will write it in the book. You have nearly filled a page."],
  full: ["That was the last of those. You have bought them all."],
  short: ["Not enough. Go and stand in the dark a bit longer.", "I would let you pay me later, but the others never came back to do it."],
  pack: ["Wrapped and ready. It will not keep past morning.", "For tonight, then. Use it while it is warm.", "I will leave it by the door for you."],
  unpack: ["Changed your mind? No harm done."],
  kit: ["I do not show that one to everybody. Keep it in your pocket, and do not let it get warm.", "It takes a little and it gives a little. Most of my customers were the same."],
  pocket: ["In it goes. You will feel it move once or twice. Leave it be."],
  work: ["Leave it with me a minute. There. It should not pull so much now.", "I have had the back off it. You do not want to know what it was running on."],
  pane: ["Hold still, the lead is hot. There. Does everything look different?", "There. It suits you."],
  coat: ["Lift your arms. There. It hangs better on you than it did on him.", "I will take it up at the hem. You would only trip on it."],
  trail: ["It will come off you a bit at a time. You will not feel it.", "Mind the step on your way out. No, leave it. I like to see who has been."],
  back: ["All of it? Well. It can go back on the shelf. Here are your stubs, every last one."],
  // Once she has been home.
  home1: ["There she is. Sit down a minute, your cup is poured.", "I have taken your mother down, love. She is by the window now, where it is light.", "Mind how you go. I would say be home by dark, but there we are."],
  home2: ["There she is. Sit down a minute, your cup is poured.", "I keep looking up at the stock. I do not know why. I have hung every one of them myself.", "Mind how you go. I would say be home by dark, but there we are."],
  since: ["Did you see my Judith out there? She never could stay indoors.", "I put out two cups. These days somebody drinks the second one.", "Back again. Good. Wipe your feet, it is only the floor I mind.", "She has done the window over again. It is better than I had it."],
  judith: ["You remind me of somebody. No, do not tell me. It will come to me.", "I keep putting out a second cup. I could not tell you why.", "There is earth on your sleeve, miss. My girl was always the same."],
  yesterday: ["Now you are a fine piece of work. Who dipped you?", "Careful by the shelves. You are running a little, on the left."],
};

/**
 * Judith goes home. Each step is [who, line]; "you" has nobody's name over it, because it is what you see.
 * In the middle there is a question, and both answers are true to her.
 */
export const homecoming = {
  before: [
    ["you", "The bell over the door rings. He does not look up from the scales."],
    ["Amos Candler", "Shut that behind you, would you? You are letting the dark in."],
    ["you", "You put your lamp down on the counter. He looks at your hand first, and at what is left of the nails. Then he looks at your hair."],
    ["Amos Candler", "I tied that ribbon. I stood over your coffin for an hour, and I could not get it straight."],
    ["Judith", "It stayed in, Dad."],
    ["Amos Candler", "Did it hurt?"],
    ["Judith", "Only the nails in the lid."],
    ["Amos Candler", "Was your mother with you down there? I asked the sexton to bury the two of you together."],
    ["you", "Her coffin was empty. You look up at the stock, hanging in its pairs over the counter. You look at it for some time."],
  ],
  asks: [["1", "\u201cShe was here already\u201d"], ["2", "\u201cIt was too dark to see\u201d"]],
  after: {
    1: [["Judith", "No. She was here already."], ["you", "He looks up too. His hand goes to the brim of his hat, where the candles are, and stays there."], ["Amos Candler", "They come in from the works by the crate. I only hang them. I only ever hung them. I held one up once and said, that is a good warm colour."]],
    2: [["Judith", "It was too dark to see."], ["Amos Candler", "Yes. Well. It would be."], ["you", "He looks up at the stock too. He is the first to look away."]],
  },
  last: [
    ["you", "There is a ribbon pinned to his apron. It matches the one in your hair. He takes it off, comes round the counter, and ties it on the other side."],
    ["Amos Candler", "I kept it on me so that I would know you if I saw you. And then you came in, and I did not know you."],
    ["Judith", "I have to go back out."],
    ["Amos Candler", "I know. There will be a cup waiting for you."],
  ],
};

/** Everything that can be lying on the ground, and what walking into it does. */
export const pickups = {
  ...Object.fromEntries(Object.entries(boons).map(([id, b]) => [id, [b.name, `${b.text} for ${b.lasts} seconds`]])),
  oil: ["Lamp Oil", "Fills your lamp to the top"],
  broth: ["Bone Broth", "Heals 28 health"],
  lure: ["Candle Hand", "Pulls in all the XP on the ground"],
  passing: ["Passing Bell", "Kills everything near you, and hurts bosses"],
  unpicker: ["Unpicker", "Rare. Cuts one charm out of your coat, from the pause menu"],
  tallow: ["Tallow", "XP, and a little oil for your lamp"],
  poorbox: ["Poor Box", "A chest. Gives you one relic"],
  reliquary: ["Reliquary", "A chest with three relics. Keep two of them"],
  cursebox: ["Cursed Box", "A strong relic with a price"],
};
/** The lamp you were carrying the last time, and what it says when you are near it. */
export const oldlamp = {
  start: ["Your last lamp is here", "It is still lit. Go and see who has been keeping it."],
  found: "It is yours. Your hand is still on the handle.",
};
/** You, where you fell on the last daily night. */
export const body = {
  start: (ago) => ["You are already here", `You died ${ago === 1 ? "last night" : `${ago} nights ago`}. You have been lying out here since.`],
  found: (thing) => (thing ? `It is you. It still has your ${thing}.` : "It is you."),
  says: ["It says that you are late.", "It wants to know which of you went home.", "It asks if this is still the same night.", "It says that the lamp was not so heavy the first time.", "It says that it did not hurt. Then it says so again."],
};
/** In a word or two, for the pause menu on a small screen. */
export const unpicker = ["An unpicker", "Your charms are sewn into your coat. Pause, choose one, and you can cut it out."];
export const inShort = {
  ...Object.fromEntries(Object.entries(boons).map(([id, b]) => [id, `For ${b.lasts} seconds`])),
  shield: "Blocks 3 hits", thirst: "Kills heal you", freeze: "Enemies stop",
  oil: "Fills your lamp", broth: "Heals 28 health", lure: "Pulls in all XP", passing: "Kills all near you", tallow: "XP and some oil",
  unpicker: "Removes a charm", poorbox: "One relic", reliquary: "Keep 2 of 3 relics", cursebox: "Relic at a price",
};
/** The same, for the things that come and go during a night. */
export function told(e) {
  if (e.t === "blocked") return e.left ? ["Blocked", `${e.left} more ${e.left === 1 ? "hit" : "hits"}`, "206, 218, 236"] : ["Blocked", "The shield is broken", "206, 218, 236"];
  if (e.t === "pray") return ["Stand still", "The bell is about to ring", "255, 232, 170"];
  if (e.t === "amen" && e.got > 0) return [`+${e.got} health`, "You knelt with them", "240, 104, 84"];
  if (e.t === "lamplit" && e.n < e.of) return [`${e.n} of ${e.of} lit`, "Your lamp fills a little", "255, 208, 120"];
  if (e.t === "alllit") return ["All five lit", "A chest and a glowing thing are beside you", "255, 208, 120"];
  if (e.t === "ringed") return ["Chalk ring", "Nothing can cross the line for 4 seconds", "232, 230, 214"];
  if (e.t === "dug") return ["Button found something", "Go and see", "255, 208, 120"];
  if (e.t === "paldown") return [`${pals[e.id].name} is hurt`, "Stand close by to help", "240, 104, 84"];
  if (e.t === "palup") return [`${pals[e.id].name} is up again`, "Keep going", "160, 220, 130"];
  if (e.t === "gust") return ["The wind turns", "Lean the other way", "222, 226, 210"];
  return null;
}
/** What to write over somebody's head when they have just walked into something: [title, line, colour]. Chests speak for themselves. */
export function picked(e, run) {
  if (boons[e.kind]) return [boons[e.kind].name, `${boons[e.kind].say ? `${boons[e.kind].say}, ` : ""}for ${boons[e.kind].lasts} seconds`, boons[e.kind].rgb];
  if (e.kind === "oil") return ["Lamp filled", "Your light is at its widest", "255, 190, 96"];
  if (e.kind === "broth") return e.got > 0 ? [`+${e.got} health`, "Bone Broth", "240, 104, 84"] : ["Bone Broth", run.vows.includes("bread") ? "You swore to No Bread, so it does nothing" : "You were already at full health", "214, 196, 150"];
  if (e.kind === "lure") return ["Tallow magnet", "All the XP on the ground comes to you", "255, 222, 140"];
  if (e.kind === "passing") return ["Passing Bell", "Everything near you is struck down", "232, 190, 92"];
  return null;
}
