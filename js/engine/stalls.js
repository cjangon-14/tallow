/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Two stalls at the Martinmas Fair that are still open. Both are games of skill, and neither of them costs anything.
 * While somebody is playing, everybody else stops to watch.
 */
import { eachInCircle } from "./combat.js";
import { pay } from "./jobs.js";

const TAU = Math.PI * 2;
export const STAND = 46, WATCH = 330, HEADS = 10, GOES = 3, BAND = 0.17, HIT = 27;
export const stalls = {
  shy: { name: "Knock Them Down", text: "Ten heads, one at a time. Run over each before it goes down. Six wins a prize.", win: 6, great: 9 },
  scales: { name: "Guess Your Weight", text: "Press the skill button while the needle is on the gold. Two out of three wins a prize.", win: 2, great: 3 },
};
const LONGEST = 45, AGAIN = 40, SHOWN = 0.7;

function place(run, kind) {
  const p = run.player; let x, y;
  for (let tries = 0; tries < 14; tries++) {
    const a = run.rng.next() * TAU, r = run.rng.range(420, 900);
    x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r;
    if ([...run.sites, ...run.stalls].every((o) => Math.hypot(o.x - x, o.y - y) > 360)) break;
  }
  run.stalls.push({ kind, x, y, state: "open", k: 0, n: 0, won: 0, t: 0, met: false });
}

/** Stops the needle, for somebody standing on the scales. True if that is what the press was for. */
export function weigh(run) {
  const s = run.stalls.find((q) => q.kind === "scales" && q.state === "on" && q.on);
  if (s) s.press = true;
  return !!s;
}
/** Where the needle is, from 0 to 1 and back again. It gets quicker with every go. */
export const needle = (s) => { const u = (s.t * (0.42 + s.n * 0.1)) % 2; return u < 1 ? u : 2 - u; };
const aim = (run, s) => { s.gold = run.rng.range(0.16, 0.84); s.on = false; };
function pop(run, s) {
  const p = run.player; let x, y;
  // Always far enough away that it takes a decision.
  for (let i = 0; i < 12; i++) { const a = run.rng.next() * TAU, r = run.rng.range(55, 150); x = s.x + Math.cos(a) * r; y = s.y + 30 + Math.sin(a) * r * 0.85; if (Math.hypot(x - p.x, y - p.y) > 85) break; }
  const up = 1.75 - s.n * 0.05; s.n++; s.head = { x, y, t: up, max: up }; run.events.push({ t: "headup", x, y });
}

const play = {
  shy(run, s, dt) {
    const p = run.player, h = s.head;
    if (!h) { if ((s.wait -= dt) <= 0) { if (s.n >= HEADS) return true; pop(run, s); } return false; }
    if (Math.hypot(p.x - h.x, p.y - h.y) < HIT) { s.won++; run.events.push({ t: "headhit", x: h.x, y: h.y, n: s.won, of: HEADS }); s.head = null; s.wait = 0.2; }
    else if ((h.t -= dt) <= 0) { s.head = null; s.wait = 0.2; run.events.push({ t: "headmiss", x: h.x, y: h.y }); }
    return false;
  },
  scales(run, s, dt) {
    // Long enough to see where it stopped.
    if (s.shown > 0) { s.press = false; if ((s.shown -= dt) > 0) return false; if (s.n >= GOES) return true; aim(run, s); }
    const p = run.player, on = Math.hypot(p.x - s.x, p.y - s.y) < STAND;
    if (on && !s.on) { s.on = true; s.t = 0; }
    if (!s.on) return false;
    // Stepping off counts as a press too, as it always has.
    if (on && !s.press) { s.t += dt; return false; }
    s.press = false; s.at = needle(s);
    const good = Math.abs(needle(s) - s.gold) < BAND / 2 + 0.02; s.n++; if (good) s.won++;
    run.events.push({ t: "weighed", x: s.x, y: s.y, good, n: s.won, of: GOES });
    s.shown = SHOWN; s.good = good;
    return false;
  },
};

export function stepStalls(run, dt) {
  if (run.place !== "fair" || run.climb || run.rush || run.tame || run.rest || run.last) return;
  if (!run.stalled) { run.stalled = true; for (const kind of Object.keys(stalls)) place(run, kind); }
  const p = run.player;
  for (const s of run.stalls) {
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (s.state === "shut") { if (s.t > 0 && (s.t -= dt) <= 0) { s.state = "open"; s.k = 0; } continue; }
    if (s.state === "open") {
      if (d > 2000) { run.stalls.splice(run.stalls.indexOf(s), 1); place(run, s.kind); return; }
      if (d > STAND || run.bosses.length) { s.k = Math.max(0, s.k - dt); if (d > 300) s.met = false; continue; }
      if (!s.met) { s.met = true; run.events.push({ t: "stallmet", kind: s.kind }); }
      // Long enough to read what it is, the first time.
      if ((s.k += dt / (s.read ? 1.1 : 3)) < 1) continue;
      Object.assign(s, { state: "on", press: false, shown: 0, n: 0, won: 0, t: 0, left: LONGEST, read: true, head: null, wait: 1.1 }); aim(run, s);
      run.events.push({ t: "stall", kind: s.kind, x: s.x, y: s.y });
      continue;
    }
    // Nobody pushes in.
    eachInCircle(run, s.x, s.y, WATCH, (e) => { if (!e.boss) e.stun = Math.max(e.stun, 0.12); });
    const over = play[s.kind](run, s, dt);
    if (!over && (s.left -= dt) > 0 && d < 420 && !run.bosses.length) continue;
    const def = stalls[s.kind], good = s.won >= def.win; s.state = "shut"; s.head = null; s.t = good ? 0 : AGAIN;
    run.events.push({ t: "stallover", kind: s.kind, good, n: s.won });
    if (!good) continue;
    run.deeds[s.kind] = (run.deeds[s.kind] ?? 0) + 1;
    return pay(run, "stall", s.won >= def.great ? "boss" : "crowned");
  }
}
