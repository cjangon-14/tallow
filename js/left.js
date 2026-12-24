/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The one night that has been left and not finished. It stays on this device, apart from the rest of the progress. */
import { putAway, takeUp } from "./engine/keeping.js";
import { VERSION } from "./version.js";
import { utcDay, weekOf, weekNumber } from "./daily.js";

const NIGHT = "tallow:night", HOLDER = "tallow:night:by";
/** Fixes (the last number) never change what a night is made of. Anything larger might. */
const kind = (v) => v.split(".").slice(0, 2).join(".");
/** Two windows must not both play the same night, or a scored one could be tried twice. */
const me = Math.random().toString(36).slice(2);

export function claim() { try { localStorage.setItem(HOLDER, me); } catch { /* nothing is kept here at all */ } }
export const mine = () => { try { return localStorage.getItem(HOLDER) === me; } catch { return true; } };
/** Calls back when another window takes the night over. */
export const onTaken = (fn) => addEventListener("storage", (e) => { if (e.key === HOLDER && e.newValue && e.newValue !== me) fn(); });

export function keepNight(run) {
  if (!mine() || run.practice) return false;
  try {
    const { place, t, level, kills, status, endless, dawnAt } = run;
    localStorage.setItem(NIGHT, JSON.stringify({ v: VERSION, about: { place, t, level, kills, status, endless, dawnAt, day: run.daily, week: run.week, counts: run.counts }, night: putAway(run) }));
    return true;
  } catch { return false; }
}
export function dropNight() { try { localStorage.removeItem(NIGHT); } catch { /* nothing to drop */ } }

const read = () => { try { const n = JSON.parse(localStorage.getItem(NIGHT)); return n?.about && typeof n.night === "string" ? n : null; } catch { return null; } };
/** Enough to describe the night that is waiting, or null. */
export const waiting = () => read()?.about ?? null;
/** Whether it can still be played, by this version and while the leaderboard would still take it. */
export function playable(n = read(), now = Date.now()) { return !!n && kind(n.v ?? "") === kind(VERSION) && (!n.about.counts || utcDay(now) - n.about.day <= 1) && (!n.about.week || weekOf(utcDay(now) - 1) <= weekNumber(n.about.week)); }
export function fetchNight() { const n = read(); if (!n) return null; try { return takeUp(n.night); } catch { return null; } }
