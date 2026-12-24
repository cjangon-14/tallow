/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** What a keeper learns by being the one who goes out. It never counts on a scored night, though a scored night counts towards it. */
import { keepers, weapons } from "./data.js";

/** How much it takes to be at each level. A night seen through to dawn is worth about twenty. */
export const STEPS = [0, 12, 30, 55, 85, 120, 160, 205, 255, 320];
export const TOP = STEPS.length;
export const ARM = 3, THIRD = 5, COAT = 8, BOTH = 10;
/** How far into a night the second change comes. */
export const BOTH_AT = 20;

/** What each level brings. */
export const rewards = [
  null,
  { stubs: 40 },
  { arm: true },
  { note: 0 },
  { third: true },
  { stubs: 120 },
  { note: 1 },
  { coat: true },
  { stubs: 250 },
  { both: true },
];

export const levelOf = (n = 0) => STEPS.filter((at) => n >= at).length;
/** What one night has been worth so far: a point a minute, three for a boss, and five for seeing the dawn. */
export const worth = (run) => (run.practice ? 0 : Math.floor(run.t / 60) + run.bossKills.length * 3 + (run.status === "won" || run.endless ? 5 : 0));

/** Adds what tonight has done so far, only ever the difference. Returns the levels gained, and pays for them. */
export function learn(store, run, paid) {
  const now = worth(run), more = now - (paid.learned ?? 0), id = run.keeper;
  if (more <= 0) return [];
  const was = levelOf(store.craft[id]);
  paid.learned = now; store.craft[id] = (store.craft[id] ?? 0) + more;
  const up = [];
  for (let l = was + 1; l <= levelOf(store.craft[id]); l++) { up.push(l); store.stubs += rewards[l - 1].stubs ?? 0; }
  return up;
}

/** The weapon somebody goes out with: their own, or the other one they have learned to use. */
export const armOf = (store, id) => (store.arms.includes(id) && levelOf(store.craft[id]) >= ARM ? keepers[id].other : keepers[id].weapon);
/** The coat somebody is really wearing. Their own best one is only for whoever has earned theirs. */
export const coatOf = (store, id) => (store.coat === "best" && levelOf(store.craft?.[id]) < COAT ? "own" : store.coat);
export const anyBest = (craft) => Object.values(craft).some((n) => levelOf(n) >= COAT);
export const isArm = (id) => Object.hasOwn(weapons, id ?? "");

/** Whether a skill has been turned into this. Somebody who has learned everything can have two. */
export const turned = (run, id) => run.path === id || run.also === id;
/** What a skill can still be turned into tonight. */
export const pathsOf = (run) => [...keepers[run.keeper].paths, ...(run.craft >= THIRD ? [keepers[run.keeper].third] : [])].filter((p) => !turned(run, p.id));
/** What it has been turned into, first one first. */
export const turnedInto = (run) => [run.path, run.also].filter(Boolean).map((id) => [...keepers[run.keeper].paths, keepers[run.keeper].third].find((p) => p.id === id));
