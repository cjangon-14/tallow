/** Things lying about that make you stronger for a few seconds. `mult` multiplies the finished stats. */
export const boons = {
  fury: { name: "2x Damage", text: "Hit twice as hard", lasts: 12, rgb: "255, 92, 58", mult: { damage: 2 } },
  swift: { name: "2x Speed", text: "Walk twice as fast", lasts: 12, rgb: "126, 224, 120", mult: { speed: 2 } },
  wise: { name: "2x XP", text: "Everything gives twice the XP", lasts: 20, rgb: "196, 132, 255", mult: { xp: 2 } },
  // Not a stat: the wait itself runs down twice as fast, so it helps a skill that is already resting.
  rush: { name: "50% Skill Cooldown", text: "Your skill is ready twice as soon", lasts: 25, rgb: "104, 190, 255", mult: {} },
};
export const boonIds = Object.keys(boons);
export const blessed = (run, id) => run.boons[id] > 0;
