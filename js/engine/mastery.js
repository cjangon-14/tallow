/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Using a weapon a great deal. Counted in enemies put down with it, over every night there has ever been. */
export const RANKS = [
  { at: 400, name: "Practised", bonus: 0.04 },
  { at: 2500, name: "Skilled", bonus: 0.08 },
  { at: 10000, name: "Mastered", bonus: 0.15 },
];
export const TOP = RANKS.length;
/** 0 to 3. */
export const rankOf = (n = 0) => RANKS.filter((r) => n >= r.at).length;
export const bonusOf = (rank) => RANKS[rank - 1]?.bonus ?? 0;
/** What a night is told about it. */
export const ranksOf = (counts) => Object.fromEntries(Object.entries(counts).map(([id, n]) => [id, rankOf(n)]).filter(([, r]) => r));
/** Adds what tonight has done so far, only ever the difference. Returns the weapons that have moved up. */
export function practise(counts, run, told = {}) {
  const up = [];
  for (const w of run.weapons) {
    const more = (w.kills ?? 0) - (told[w.id] ?? 0); if (more <= 0) continue;
    const was = rankOf(counts[w.id]); told[w.id] = w.kills; counts[w.id] = (counts[w.id] ?? 0) + more;
    if (rankOf(counts[w.id]) > was) up.push(w.id);
  }
  return up;
}
