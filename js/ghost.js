/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * You, where you fell on the last daily night. Only for looking at: it is not part of the night's rules,
 * touches no chance and pays nothing, so that a scored night is still the same for everybody.
 */
import { keepers, weapons, coats } from "./engine/data.js";
import { featuresIn, inPool } from "./engine/places.js";

const NEAR = 95, SPEAKS = 2.8, STAYS = 7.5, FADES = 1.4;

/** What is left lying there. */
export const leaveBody = (run, coat = "own") => ({ day: run.daily, x: Math.round(run.player.x), y: Math.round(run.player.y), keeper: run.keeper, coat, held: [...run.weapons].sort((a, b) => b.dealt - a.dealt).slice(0, 5).map((w) => w.id) });

/** A body from a save, or nothing if it makes no sense. */
export function cleanBody(raw) {
  if (!raw || !Number.isInteger(raw.day) || raw.day < 1 || !Number.isFinite(raw.x) || !Number.isFinite(raw.y) || !Object.hasOwn(keepers, raw.keeper) || !Array.isArray(raw.held)) return null;
  return { day: raw.day, x: Math.round(raw.x), y: Math.round(raw.y), keeper: raw.keeper, coat: Object.hasOwn(coats, raw.coat ?? "") ? raw.coat : "own", held: raw.held.filter((id) => typeof id === "string" && Object.hasOwn(weapons, id)).slice(0, 5) };
}

/** Lays it out in a night that has just begun. The way you went last time, not on top of you, and not in the water. */
export function layBody(run, body) {
  if (!body || !run.daily || body.day >= run.daily) return false;
  run.body = { x: body.x, y: body.y, keeper: body.keeper, coat: body.coat, held: body.held, ago: run.daily - body.day, state: "lying", age: 0, face: 1, laid: false };
  settleBody(run);
  return true;
}
function settleBody(run) {
  const body = run.body, l = Math.hypot(body.x, body.y), a0 = l > 1 ? Math.atan2(body.y, body.x) : 0, d = Math.min(1100, Math.max(420, l));
  const busy = (x, y) => [...run.sites, ...run.stalls, ...run.drops].some((s) => Math.hypot(s.x - x, s.y - y) < 130) || featuresIn(run, x - 320, y - 320, x + 320, y + 320).some((f) => (f.kind === "pool" ? inPool({ ...f, r: f.r + 40 }, x, y) : Math.hypot(f.x - x, f.y - y) < (f.r ?? 40) + 50));
  let x = 0, y = 0;
  for (let i = 0; i < 24; i++) { const a = a0 + Math.ceil(i / 2) * (i % 2 ? 0.26 : -0.26); x = Math.cos(a) * d; y = Math.sin(a) * d; if (!busy(x, y)) break; }
  Object.assign(body, { x: Math.round(x), y: Math.round(y), face: x > 0 ? -1 : 1 });
}

/** Passes the time for it. Says when something happens: found, speaks or goes. */
export function wakeBody(run, dt) {
  const b = run.body;
  if (!b || b.state === "gone") return null;
  // Shrines and stalls are only put out once the night has started, and it does not lie on top of one.
  if (!b.laid && run.t > 0.2) { b.laid = true; settleBody(run); }
  const p = run.player, d = Math.hypot(p.x - b.x, p.y - b.y);
  if (b.state === "lying") { if (d > NEAR) return null; b.state = "up"; b.age = 0; b.face = p.x < b.x ? -1 : 1; return "found"; }
  const was = b.age; b.age += dt;
  if (b.state === "going") { if (b.age >= FADES) b.state = "gone"; return null; }
  b.face = p.x < b.x ? -1 : 1;
  if (b.age >= STAYS || (d > 340 && b.age > SPEAKS)) { b.state = "going"; b.age = 0; return "goes"; }
  return was < SPEAKS && b.age >= SPEAKS ? "speaks" : null;
}
/** How much of it is there, from 1 to 0, and how far it has got up. */
export const bodyShows = (b) => ({ there: b.state === "going" ? Math.max(0, 1 - b.age / FADES) : b.state === "gone" ? 0 : 1, up: b.state === "lying" ? 0 : b.state === "up" ? Math.min(1, Math.max(0, b.age - 0.5) / 1.5) : 1 });
