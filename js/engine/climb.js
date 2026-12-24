/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The inside of the works chimney. Four floors one above the other, each shut off by a hatch, and
 * hot wax coming up from below. "Up" is up the screen, so a higher floor has a smaller y.
 */
export const HALF = 520, TALL = 900, DOOR = 95, FLOORS = 4;
export const THICK = 26;                              // half as deep as a floor is thick
export const OPENS = [88, 186, 312, 425];             // when each hatch comes open, in seconds
const CREEP = 2.1, RUSH = 27, SPARE = 250;            // the wax: waiting, chasing, and how much of a floor it may take

/** Where a floor starts. 0 is the hearth at the very bottom, 5 the lid over the top. */
export const wallAt = (k) => TALL / 2 - k * TALL;
/** How many floors up something is. */
export const floorOf = (y) => Math.max(0, Math.min(FLOORS, Math.floor((TALL / 2 - y) / TALL)));
export const freshClimb = () => ({ open: 0, wax: wallAt(0) + 20 });
export const inWax = (run, y) => !!run.climb && y > run.climb.wax;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Bounces a number back and forth between two others until it fits. */
const fold = (v, lo, hi) => { const w = hi - lo; if (w <= 1) return (lo + hi) / 2; const t = (((v - lo) % (2 * w)) + 2 * w) % (2 * w); return lo + (t > w ? 2 * w - t : t); };

/** Somewhere inside, clear of the walls and the wax, for a thing that was going to be anywhere at all. */
export function indoors(run, x, y, room = 46) {
  const c = run.climb, lo = wallAt(c.open + 1) + THICK + room, hi = Math.max(lo + 60, Math.min(c.wax, wallAt(floorOf(run.player.y))) - room);
  let v = fold(y, lo, hi);
  for (let k = 1; k <= c.open; k++) if (Math.abs(v - wallAt(k)) < THICK + room) v = wallAt(k) + (run.player.y > wallAt(k) && wallAt(k) + THICK + room < hi ? 1 : -1) * (THICK + room);
  return [fold(x, -HALF + room, HALF - room), v];
}

/** The walls, and the one way through each floor. */
function confine(run) {
  const p = run.player, c = run.climb;
  p.x = clamp(p.x, -HALF + 14, HALF - 14); p.y = Math.min(p.y, wallAt(0) - 6);
  for (let k = Math.max(1, floorOf(p.y)); k <= FLOORS + 1; k++) {
    const y = wallAt(k);
    if (Math.abs(p.y - y) >= THICK) continue;
    if (k <= c.open && Math.abs(p.px) <= DOOR) p.x = clamp(p.x, -DOOR + 8, DOOR - 8);
    else p.y = p.py > y ? y + THICK : y - THICK;
  }
}

/** Everything loose stays where it can be got at. Wax lifts whatever it reaches. */
function settle(run) {
  const c = run.climb, lid = wallAt(c.open + 1) + THICK + 8;
  for (const d of run.drops) {
    if (!d.in) { d.in = 1; if (d.kind !== "tallow" && !(d.kind === "reliquary" && Math.abs(d.x) < HALF - 30)) [d.x, d.y] = indoors(run, d.x, d.y); d.px = d.x; d.py = d.y; }
    if (d.pull > 0) continue;
    d.x = clamp(d.x, -HALF + 18, HALF - 18); d.y = Math.max(lid, Math.min(d.y, c.wax - 14));
    for (let k = 1; k <= c.open; k++) { const y = wallAt(k); if (Math.abs(d.y - y) < THICK + 6) d.y = y + (run.player.y > y && c.wax > y + THICK + 30 ? 1 : -1) * (THICK + 8); }
  }
  for (const s of run.sites) { if (!s.in) { s.in = 1; [s.x, s.y] = indoors(run, s.x, s.y, 80); } if (!s.used && s.y > c.wax + 20) s.used = 0.01; }
  for (const b of run.bosses) { b.x = clamp(b.x, -HALF + b.r, HALF - b.r); b.y = clamp(b.y, lid + b.r, Math.max(lid + b.r, c.wax - 24)); }
}

export function stepClimb(run, dt) {
  const c = run.climb, p = run.player;
  if (c.open < FLOORS && run.t >= OPENS[c.open]) { c.open++; run.events.push({ t: "hatch", n: c.open, x: 0, y: wallAt(c.open) }); }
  const floor = wallAt(c.open);
  c.wax = c.wax > floor ? Math.max(floor, c.wax - RUSH * dt) : Math.max(floor - SPARE, c.wax - CREEP * dt);
  confine(run); settle(run);
  const was = run.wading;
  run.wading = p.y > c.wax;
  if (run.wading && !was) run.events.push({ t: "wade", x: p.x, y: p.y });
  if (p.y > c.wax + 6) run.hurtPlayer(10 * run.night.dmg, "wax");
  // A sixth of them each step, as in the fen.
  for (let i = run.beat++ % 6; i < run.enemies.length; i += 6) { const e = run.enemies[i]; e.wet = !e.boss && e.y > c.wax; }
}
