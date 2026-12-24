/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Eight pairs of weapons that do something together. Carrying both halves is all it takes.
 * Once both halves have evolved the pair grows into its `full` form, and `run.bound` lists it as well.
 * What each one does is written where it happens, in combat.js; this says which, and in words.
 */
export const pairs = {
  livethread: { name: "Live Thread", of: ["rod", "thread"], text: "Lightning runs along the thread to everybody it has sewn", full: { name: "The Whole Seam", text: "Lightning runs twice as far along the thread and hits twice as hard" }, line: "The rod was put on the spire to bring lightning down safely. Somebody has tied a thread to it." },
  meatrow: { name: "The Meat Row", of: ["hooks", "traps"], text: "Whatever the hooks drag in lands in open jaws", full: { name: "The Whole Stall", text: "Three sets of jaws are waiting where the hooks let go" }, line: "The stall had a drain in the middle of the floor. It was never quite clear what it was for." },
  burningmoths: { name: "Burning Moths", of: ["embers", "moths"], text: "Your moths are on fire, and so is whatever they bite", full: { name: "A Cloud of Fire", text: "What your moths kill can burst and set fire to the others" }, line: "Moths always find the flame in the end. These ones liked it there." },
  underbell: { name: "The Bell Below", of: ["bell", "hands"], text: "Each time you ring the bell, hands come up under those who hear it", full: { name: "All Who Heard It", text: "Each ring brings hands up under as many as ten who hear it" }, line: "They were buried with a string round one finger and a bell above. Somebody ties them still." },
  saltedearth: { name: "Salted Earth", of: ["spade", "salt"], text: "Every swing of the spade throws grave salt where it lands", full: { name: "Nothing Will Grow", text: "Every swing throws salt in three places, and it lies there longer" }, line: "So that nothing will grow, and nobody will get up." },
  undertheglass: { name: "Held to the Glass", of: ["candles", "lens"], text: "Whoever a candle touches takes a third more damage for 3 seconds", full: { name: "Held to the Sun", text: "Whoever a candle touches takes half as much damage again for 5 seconds" }, line: "You can see the bones in the hand quite clearly, and which of them were broken." },
  studdedwheel: { name: "The Studded Wheel", of: ["nails", "wheel"], text: "The wheel throws coffin nails to either side as it rolls", full: { name: "Every Last Nail", text: "The wheel throws nails four ways, and they go through what they hit" }, line: "It was somebody's job to put them in. He was paid by the nail." },
  smokedpaper: { name: "Paper in the Smoke", of: ["censer", "birds"], text: "Your paper birds are always alight", full: { name: "The Register Burns", text: "Your birds hit harder, and their fire is wider and burns twice as hot" }, line: "Eleven names, one to each bird, and the ink runs when it is warm." },
};
export const pairIds = Object.keys(pairs);
/** The pair a weapon belongs to, and the other half of it. */
export const pairOf = (weapon) => pairIds.find((id) => pairs[id].of.includes(weapon));
export const partnerOf = (weapon) => pairs[pairOf(weapon)].of.find((id) => id !== weapon);
/** Called whenever a weapon is picked up or evolves. */
export function match(run) {
  for (const id of pairIds) if (!run.pairs.includes(id) && pairs[id].of.every((w) => run.weapons.some((x) => x.id === w))) { run.pairs.push(id); run.events.push({ t: "pair", id }); }
  for (const id of run.pairs) if (!run.bound.includes(id) && pairs[id].of.every((w) => run.weapons.some((x) => x.id === w && x.evolved))) { run.bound.push(id); run.events.push({ t: "bound", id }); }
}
