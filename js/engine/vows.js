/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Promises made before a night. Each makes it worse in a different way, and pays for it. */
export const vows = {
  wick: { icon: "shortwick", name: "Short Wick", text: "The lamp burns twice as fast, and nothing keeps it from burning down", pay: 0.2, mods: { oilMult: 2 } },
  bread: { icon: "nobread", name: "No Bread", text: "Nothing heals you", pay: 0.3, mods: {} },
  many: { icon: "crowd", name: "They Are Many", text: "Half as many enemies again, and each one gives far less XP", pay: 0.25, mods: { swarm: 1.5, xp: -0.45 } },
  restless: { icon: "restless", name: "Restless", text: "One enemy in four gets up again", pay: 0.25, mods: {} },
  two: { icon: "twain", name: "Two at Once", text: "Bosses come in pairs, and the second is stronger", pay: 0.3, mods: {} },
};
export const vowIds = Object.keys(vows);
export const sworn = (run, id) => !!run.vows?.includes(id);
/** How much more a night is worth for what was sworn before it. */
export const vowPay = (list) => (list ?? []).reduce((a, id) => a + (vows[id]?.pay ?? 0), 0);
/** Whether keeping `a` is a harder thing to have done than keeping `b`. */
export const harder = (a, b) => !b || vowPay(a.vows) - vowPay(b.vows) > 0.001 || (Math.abs(vowPay(a.vows) - vowPay(b.vows)) < 0.001 && a.night > b.night);

/** Every bit of health that comes back during a night comes back through here. */
export function heal(run, n) {
  const p = run.player;
  if (!sworn(run, "bread")) p.hp = Math.min(p.maxHp, p.hp + n);
}
