/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Torn pages lying about in the dark. Two at most in a night, always the next ones this place has to tell. */
import { drop } from "./combat.js";

const TAU = Math.PI * 2, PLACES = ["yard", "fen", "works"], EACH = 5;
/** Lying about in a place, in the order they are found. */
export const lying = (place) => Array.from({ length: EACH }, (_, i) => `leaf-${place}-${i + 1}`);
/** Carried by one of the great ones. */
export const carried = (boss) => `leaf-${boss}`;
export const LAST = "leaf-last";
/** The first story: everything that has to be read before the ladder is unlocked. */
export const leafIds = [...PLACES.flatMap(lying), ...["deacon", "ferryman", "overseer", "render"].map(carried), LAST];
/** Found later, at the school. Nothing depends on these. */
export const schoolIds = [...lying("school"), carried("headmaster")];
/** And at the fair. */
export const fairIds = [...lying("fair"), carried("showman")];
export const allLeaves = [...leafIds, ...schoolIds, ...fairIds];

const FIRST = 40, AGAIN = 130, MOST = 2;

export function stepLeaves(run, dt) {
  if (!run.leaves.length || run.read.length >= MOST) return;
  const p = run.player, there = run.drops.find((d) => d.kind === "leaf");
  if (there && Math.hypot(there.x - p.x, there.y - p.y) < 1500) return;
  // Left a long way behind, it blows after you.
  if (there) run.drops.splice(run.drops.indexOf(there), 1);
  else if ((run.leafT -= dt) > 0) return;
  const a = run.rng.next() * TAU, r = run.rng.range(420, 720);
  run.drops.push(drop("leaf", p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, run.leaves[0]));
}
export function readLeaf(run, id) { run.read.push(id); run.leaves = run.leaves.filter((x) => x !== id); run.leafT = AGAIN; }
export const freshLeaves = (leaves) => ({ leaves: [...leaves], read: [], leafT: FIRST });
