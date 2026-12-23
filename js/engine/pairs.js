/**
 * Eight pairs of weapons that do something together. Carrying both halves is all it takes.
 * What each one does is written where it happens, in combat.js; this says which, and in words.
 */
export const pairs = {
  livethread: { name: "Live Thread", of: ["rod", "thread"], text: "Lightning runs along the thread to everybody it has sewn", line: "The rod was put on the spire to bring lightning down safely. Somebody has tied a thread to it." },
  meatrow: { name: "The Meat Row", of: ["hooks", "traps"], text: "Whatever the hooks drag in lands in open jaws", line: "The stall had a drain in the middle of the floor. It was never quite clear what it was for." },
  burningmoths: { name: "Burning Moths", of: ["embers", "moths"], text: "Your moths are on fire, and so is whatever they bite", line: "Moths always find the flame in the end. These ones liked it there." },
  underbell: { name: "The Bell Below", of: ["bell", "hands"], text: "Each time you ring the bell, hands come up under those who hear it", line: "They were buried with a string round one finger and a bell above. Somebody ties them still." },
  saltedearth: { name: "Salted Earth", of: ["spade", "salt"], text: "Every swing of the spade throws grave salt where it lands", line: "So that nothing will grow, and nobody will get up." },
  undertheglass: { name: "Held to the Glass", of: ["candles", "lens"], text: "Whoever a candle touches takes a third more damage for 3 seconds", line: "You can see the bones in the hand quite clearly, and which of them were broken." },
  studdedwheel: { name: "The Studded Wheel", of: ["nails", "wheel"], text: "The wheel throws coffin nails to either side as it rolls", line: "It was somebody's job to put them in. He was paid by the nail." },
  smokedpaper: { name: "Paper in the Smoke", of: ["censer", "birds"], text: "Your paper birds are always alight", line: "Eleven names, one to each bird, and the ink runs when it is warm." },
};
export const pairIds = Object.keys(pairs);
/** The pair a weapon belongs to, and the other half of it. */
export const pairOf = (weapon) => pairIds.find((id) => pairs[id].of.includes(weapon));
export const partnerOf = (weapon) => pairs[pairOf(weapon)].of.find((id) => id !== weapon);
/** Called whenever a weapon is picked up. */
export function match(run) {
  for (const id of pairIds) if (!run.pairs.includes(id) && pairs[id].of.every((w) => run.weapons.some((x) => x.id === w))) { run.pairs.push(id); run.events.push({ t: "pair", id }); }
}
