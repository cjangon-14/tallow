/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Things lying about that make you stronger for a few seconds. `mult` multiplies the finished stats. */
export const boons = {
  fury: { name: "2x Damage", text: "Hit twice as hard", lasts: 12, rgb: "255, 92, 58", mult: { damage: 2 } },
  swift: { name: "2x Speed", text: "Walk twice as fast", lasts: 12, rgb: "126, 224, 120", mult: { speed: 2 } },
  wise: { name: "2x XP", text: "Everything gives twice the XP", lasts: 20, rgb: "196, 132, 255", mult: { xp: 2 } },
  // Not a stat: the wait itself runs down twice as fast, so it helps a skill that is already resting.
  rush: { name: "50% Skill Cooldown", text: "Your skill is ready twice as soon", lasts: 25, rgb: "104, 190, 255", mult: {} },
  flurry: { name: "2x Attack Speed", text: "Weapons attack twice as fast", lasts: 12, rgb: "255, 176, 64", mult: { haste: 2 } },
  reach: { name: "2x Range", text: "Weapons reach twice as far", lasts: 12, rgb: "255, 240, 150", mult: { area: 2 } },
  // The rest are not stats. `say` is for the note over the keeper's head, where the name is not enough.
  shield: { name: "Shield", text: "Blocks the next 3 hits", say: "Blocks 3 hits", lasts: 30, rgb: "206, 218, 236", mult: {} },
  thirst: { name: "Life Steal", text: "Every 2 enemies you kill heal 1 health", say: "Kills heal you", lasts: 14, rgb: "240, 84, 112", mult: {} },
  freeze: { name: "Freeze", text: "Enemies cannot move. Bosses are slowed", say: "Enemies cannot move", lasts: 5, rgb: "150, 232, 255", mult: {} },
};
/** How many blows a shield takes before it is gone. */
export const HITS = 3;
/** Under a vow that nothing heals, there is no point in finding the one that does. */
export const boonsFor = (run) => boonIds.filter((id) => id !== "thirst" || !run.vows.includes("bread"));
export const boonIds = Object.keys(boons);
export const blessed = (run, id) => run.boons[id] > 0;
