/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Things that have been set going but have not happened yet.
 * They are written down by name rather than kept as functions, so that a night can be put away and taken up again.
 */
export const soon = {};
export function later(run, delay, what, more) { run.director.pending.push({ at: run.clock + delay, what, ...more }); }
export function stepLater(run) {
  const d = run.director;
  for (const x of d.pending) if (run.clock >= x.at) { x.done = true; soon[x.what](run, x); }
  if (d.pending.length) d.pending = d.pending.filter((x) => !x.done);
}
