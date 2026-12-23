/**
 * Where the night happens. A place can put things in the ground that matter: deep water in
 * the fen, fire grates in the rendering house. They are worked out from the seed and the
 * position, so the ground goes on for ever without being stored.
 */
import { stepClimb } from "./climb.js";
import { eachInCircle, hurtEnemy, enemyScale } from "./combat.js";

export const places = {
  yard: { name: "The Churchyard", text: "They were buried here once.", boss: "deacon", own: ["bearer", "under", "saint"] },
  fen: { name: "The Sunken Fen", text: "Deep water slows you. The Drowned like it.", boss: "ferryman", own: ["drowned", "stilt"], feature: "pool", chunk: 330, share: 0.38, r: [54, 98] },
  works: { name: "The Rendering House", text: "Stay off the grates when they glow.", boss: "overseer", own: ["stoker", "melted"], feature: "vent", chunk: 350, share: 0.7, r: [42, 56] },
  school: { name: "The Board School", text: "Nothing will cross a chalk ring while it lasts.", boss: "headmaster", own: ["usher", "dunce", "cloak"], feature: "chalk", chunk: 400, share: 0.6, r: [62, 74] },
  // Kept apart from the rest: nobody ends up in here by chance, and no daily night is held here. See climb.js.
  chimney: { name: "The Chimney", text: "Climb. The wax is coming up behind you.", boss: "render", last: "morning", own: ["sweep", "taper", "dipped"] },
};
/** The places a night can turn out to be in. */
export const placeIds = ["yard", "fen", "works", "school"];
/** The first three. The earliest daily nights, the locked ladder and one of the goals only know about these. */
export const oldPlaces = placeIds.slice(0, 3);
const RING = 4, WORN = 24;                   // how long a chalk ring holds, and how long until there is another

const TAU = Math.PI * 2;
export const WADE = 0.72;                    // how fast anything moves in deep water
const FLAT = 0.62;                           // pools are drawn, and measured, lying down
const CYCLE = 8, GLOW = 5, BURN = 6.6;       // a grate: cold, then glowing, then alight

/** Every pool or grate with its middle inside the box. */
export function featuresIn(run, x0, y0, x1, y1) {
  const at = places[run.place], out = [];
  if (!at.feature) return out;
  for (let cy = Math.floor(y0 / at.chunk); cy <= Math.floor(y1 / at.chunk); cy++) for (let cx = Math.floor(x0 / at.chunk); cx <= Math.floor(x1 / at.chunk); cx++) {
    let h = Math.imul(cx * 374761393 + cy * 668265263 + Math.imul(run.seed | 0, 2654435761), 1103515245) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
    if ((h & 255) / 256 >= at.share) continue;
    const x = (cx + 0.2 + (((h >>> 8) & 255) / 256) * 0.6) * at.chunk, y = (cy + 0.2 + (((h >>> 16) & 255) / 256) * 0.6) * at.chunk;
    const k = ((h >>> 24) & 255) / 256, r = at.r[0] + (at.r[1] - at.r[0]) * k;
    // Nobody starts the night standing in one.
    if (x < x0 || x > x1 || y < y0 || y > y1 || Math.hypot(x, y) < r + 70) continue;
    out.push({ kind: at.feature, x, y, r, off: k * CYCLE, turn: h & 1, stoke: run.stoke, key: `${cx},${cy}` });
  }
  // Water the Ferryman has let in. It rises, stays a while, and drains.
  for (const f of run.floods) if (f.x > x0 && f.x < x1 && f.y > y0 && f.y < y1) out.push({ kind: "pool", ...f, r: f.R * Math.max(0.05, Math.min(1, (run.clock - f.born) / 0.9, (f.until - run.clock) / 0.9)) });
  return out;
}

export const inPool = (f, x, y) => ((x - f.x) / f.r) ** 2 + ((y - f.y) / (f.r * FLAT)) ** 2 < 1;

/** 0 while cold. `glow` climbs to 1 as a warning, then `burn` runs from 0 to 1. */
export function grate(f, clock) {
  // Opening the dampers sends every grate through its warning and its fire at once.
  const since = clock - (f.stoke ?? -99), u = since < CYCLE - GLOW ? GLOW + since : (clock + f.off) % CYCLE;
  return { glow: u < GLOW ? 0 : Math.min(1, (u - GLOW) / (BURN - GLOW)), burn: u < BURN ? 0 : (u - BURN) / (CYCLE - BURN), u };
}

/** How much of a ring is left, from 1 down to 0. Rubbed out, it is drawn again after a while. */
export const ringLeft = (run, f) => (run.ring?.key === f.key ? run.ring.left / RING : run.chalk[f.key] > run.clock ? 0 : 1);
/** Step into one and the dead stay on the other side of the line. It does not last, and the great ones cannot read. */
function chalk(run, dt) {
  const p = run.player, g = run.ring;
  if (!g) {
    const f = run.near.find((q) => q.kind === "chalk" && !(run.chalk[q.key] > run.clock) && Math.hypot(p.x - q.x, p.y - q.y) < q.r - 8);
    if (f) { run.ring = { key: f.key, x: f.x, y: f.y, r: f.r, left: RING }; run.events.push({ t: "ringed", x: f.x, y: f.y, r: f.r }); }
    return;
  }
  if ((g.left -= dt) <= 0 || Math.hypot(p.x - g.x, p.y - g.y) > g.r + 6) { run.chalk[g.key] = run.clock + WORN; run.ring = null; run.events.push({ t: "rubbed", x: g.x, y: g.y, r: g.r }); return; }
  eachInCircle(run, g.x, g.y, g.r, (e, dx, dy) => { if (e.boss) return; const l = Math.hypot(dx, dy) || 1, k = g.r + e.r + 1; e.x = g.x + (dx / l) * k; e.y = g.y + (dy / l) * k; if (e.state === "wind" || e.state === "hit") { e.state = "walk"; e.cd = 1; run.strikes = run.strikes.filter((s) => s.src !== e); } });
}

export function stepPlace(run, dt) {
  const at = places[run.place], p = run.player;
  if (run.climb) return stepClimb(run, dt);
  if (!at.feature) return;
  if (run.floods.length) run.floods = run.floods.filter((f) => f.until > run.clock);
  if ((run.nearT -= dt) <= 0) { run.nearT = 0.4; run.near = featuresIn(run, p.x - 760, p.y - 760, p.x + 760, p.y + 760); }
  run.beat++;
  if (at.feature === "chalk") return chalk(run, dt);
  if (at.feature === "pool") {
    const was = run.wading;
    run.wading = run.near.some((f) => inPool(f, p.x, p.y));
    if (run.wading && !was) run.events.push({ t: "wade", x: p.x, y: p.y });
    // A sixth of them each step: nobody notices a tenth of a second.
    for (let i = run.beat % 6; i < run.enemies.length; i += 6) { const e = run.enemies[i]; e.wet = !e.boss && e.type !== "under" && run.near.some((f) => inPool(f, e.x, e.y)); }
    return;
  }
  const bite = run.beat % 15 === 0;
  for (const f of run.near) {
    if (f.kind !== "vent") continue;
    const { burn, u } = grate(f, run.clock);
    if (!burn) continue;
    if (u - dt < BURN) run.events.push({ t: "vent", x: f.x, y: f.y, r: f.r });
    if (!bite) continue;
    eachInCircle(run, f.x, f.y, f.r * 0.9, (e, dx, dy) => { if (!at.own.includes(e.type)) hurtEnemy(run, e, 3.5 * enemyScale(run), dx, dy); });
    if (Math.hypot(p.x - f.x, p.y - f.y) < f.r) run.hurtPlayer(13 * run.night.dmg, "vent");
  }
}
