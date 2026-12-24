/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** One night a day, the same for everyone, worked out from the date alone. Only the first try counts. */
import { createRng } from "./engine/rng.js";
import { keepers, omens, NIGHT_LENGTH } from "./engine/data.js";
import { places, placeIds, oldPlaces, firstFour } from "./engine/places.js";
import { RUSH_BOSSES } from "./engine/bossnight.js";
import { vows, vowIds } from "./engine/vows.js";

const DAY = 864e5, FIRST = Date.UTC(2026, 11, 23) / DAY;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The first daily night was 23 December 2026. It changes at midnight where you are. */
export const dayNumber = (now = new Date()) => Math.max(1, Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY - FIRST + 1);
/** The same count by the server's clock, which has no idea where anybody is. */
export const utcDay = (now = Date.now()) => Math.floor(now / DAY) - FIRST + 1;
/** Weeks run from Monday to Sunday. Gives the first of its days, which may be before the first daily night. */
export const weekStart = (day) => day - ((((day + 1) % 7) + 7) % 7);
export const dateOf = (day) => { const d = new Date((FIRST + day - 1) * DAY); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const hoursLeft = (now = new Date()) => (new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 36e5;

export function dailyNight(day) {
  const seed = (Math.imul(day, 2654435761) ^ 0x7a110) >>> 0, r = createRng(seed);
  // Each place once in every few days, in an order that changes. The school opened on the seventh, and the fair on the fifteenth.
  const [list, from] = day < 7 ? [oldPlaces, 1] : day < 15 ? [firstFour, 7] : [placeIds, 15], order = createRng(Math.floor((day - from) / list.length) * 977 + (from === 1 ? 5 : 41)).shuffle([...list]);
  // The schoolmistress came on the third day. The nights before her stay as they were.
  // Bosses learned something new in 3.5.0. The nights that were already being played are left as they were.
  return { day, seed, tame: day < 4, place: order[(day - from) % list.length], keeper: r.pick(Object.keys(keepers).slice(0, day > 2 ? 4 : 3)), omen: r.pick(Object.keys(omens)) };
}

/** The weekly challenge sits on the same board as the daily nights, far above any day there will ever be. */
export const WEEKLY = 500000;
export const RUSH = 700000;
export const isRush = (key) => key > RUSH;
export const isWeek = (key) => key > WEEKLY && !isRush(key);
/** Anything that is the same all week and can be tried again. */
export const isLong = (key) => key > WEEKLY;
/** Weeks are counted from the one the first daily night was in. */
export const weekOf = (day) => (weekStart(day) - weekStart(1)) / 7 + 1;
export const weekKey = (day) => WEEKLY + weekOf(day);
export const rushKey = (day) => RUSH + weekOf(day);
export const weekNumber = (key) => key - (isRush(key) ? RUSH : WEEKLY);
export const weekDays = (key) => { const from = weekStart(1) + (weekNumber(key) - 1) * 7; return [from, from + 6]; };
/** Every pair of vows there is, each once before any comes round again. */
const PAIRS = vowIds.flatMap((a, i) => vowIds.slice(i + 1).map((b) => [a, b]));
export function weeklyNight(key) {
  const n = key - WEEKLY, seed = (Math.imul(n, 1597334677) ^ 0x5e7e2) >>> 0, r = createRng(seed), turn = (list, salt) => createRng(Math.floor((n - 1) / list.length) * 613 + salt).shuffle([...list])[(n - 1) % list.length];
  // Only the four that everybody can get to, so that nothing hard-earned is given away.
  return { key, n, seed, tame: n < 2, place: n < 2 ? turn(oldPlaces, 11) : n < 5 ? turn(firstFour, 11) : turn(placeIds, 11), keeper: turn(Object.keys(keepers).slice(0, 4), 29), omen: r.pick(Object.keys(omens)), vows: turn(PAIRS, 47) };
}
/** Boss Night: the same six in the same order for everybody, all week. Who goes is up to you, out of the four anybody can use. */
export const rushKeepers = Object.keys(keepers).slice(0, 4);
export function rushNight(key, keeper = "maud") {
  const n = weekNumber(key), seed = (Math.imul(n, 2246822519) ^ 0xb055) >>> 0;
  return { key, n, seed, rush: true, tame: n < 2, keeper: rushKeepers.includes(keeper) ? keeper : "maud", omen: null, vows: [] };
}
/** The great ones there are to put down. Under one of the vows, neither of them comes alone. */
export const greatOnes = (key) => (isRush(key) ? RUSH_BOSSES : isWeek(key) && weeklyNight(key).vows.includes("two") ? 4 : 2);
export const PRIZE = 100; // stubs, for the first dawn of each week
/** Any number of tries, and the best one stands. Returns whether this was better, and whether it was the week's first dawn. */
export function keepWeekly(store, result) {
  const w = isRush(result.day) ? store.rush : store.weekly, i = w.nights.findIndex((x) => x.day === result.day), had = w.nights[i], first = result.won && !had?.dawn;
  const better = !had || result.score > had.score, now = { ...(better ? result : had), dawn: !!(result.won || had?.dawn), tries: (had?.tries ?? 0) + 1 };
  if (i < 0) w.nights = [now, ...w.nights].sort((a, b) => b.day - a.day).slice(0, 10); else w.nights[i] = now;
  return { better, first };
}
export const playedWeekly = (store, key) => (isRush(key) ? store.rush : store.weekly).nights.find((x) => x.day === key) ?? null;

/** Time counts most, then the great ones, then the crowd. After dawn, being quick is worth more. */
export const scoreOf = ({ t, kills, bosses, won }) => Math.floor(Math.min(t, NIGHT_LENGTH)) * 10 + kills + bosses * 500 + (won ? 2000 + Math.max(0, Math.round((NIGHT_LENGTH + 240 - t) * 10)) : 0);
/** On Boss Night it is the bosses that count, and after the last of them, how quickly. */
export const rushScore = ({ t, kills, bosses, won }) => bosses * 2000 + kills + (won ? 3000 + Math.max(0, Math.round((1500 - t) * 8)) : 0);
export const scoreFor = (e) => (isRush(e.day) ? rushScore(e) : scoreOf(e));
export function resultOf(run, day) {
  const won = run.status === "won", bosses = run.bossKills.length, { t, kills } = run;
  return { day, score: scoreFor({ day, t, kills, bosses, won }), t: Math.ceil(t), kills, bosses, won };
}

/** Takes the day's one try, before anything has happened. Returns true if it was still there to take. */
export function keepDaily(store, result) {
  const d = store.daily, last = d.nights[0];
  if (last && last.day >= result.day) return false;
  d.streak = last?.day === result.day - 1 ? d.streak + 1 : 1;
  d.best = Math.max(d.best, result.score);
  d.nights = [result, ...d.nights].slice(0, 14);
  return true;
}
/** Writes down how the counted try is going, or how it ended. */
export function settleDaily(store, result) {
  const d = store.daily, i = d.nights.findIndex((n) => n.day === result.day);
  if (i < 0) return;
  d.nights[i] = result;
  d.best = Math.max(d.best, result.score);
}
export const playedDaily = (store, day) => store.daily.nights.find((n) => n.day === day) ?? null;

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** One mark for each minute of the night. */
export function shareText(result, link = "") {
  if (isRush(result.day)) return [`Tallow, Boss Night, week ${weekNumber(result.day)}`, `${"💀".repeat(result.bosses)}${"⬛".repeat(RUSH_BOSSES - result.bosses)} ${result.won ? `All of them in ${clock(result.t)}` : `${result.bosses} of ${RUSH_BOSSES}`}`, `Score ${result.score.toLocaleString("en")}`, ...(link ? [link] : [])].join("\n");
  const week = isWeek(result.day), n = week ? weeklyNight(result.day) : dailyNight(result.day), lit = result.won ? 8 : Math.min(8, Math.floor(result.t / 60));
  return [
    week ? `Tallow, weekly challenge ${n.n}` : `Tallow, daily night ${result.day}`,
    `${places[n.place].name}, ${keepers[n.keeper].name}`,
    ...(week ? [`Sworn: ${n.vows.map((v) => vows[v].name).join(" and ")}`] : []),
    `${"🕯️".repeat(lit)}${"⬛".repeat(8 - lit)} ${result.won ? `Dawn in ${clock(result.t)}` : `Lasted ${clock(result.t)}`}`,
    `${result.kills.toLocaleString("en")} killed, ${result.bosses} of ${greatOnes(result.day)} bosses. Score ${result.score.toLocaleString("en")}`,
    ...(link ? [link] : []),
  ].join("\n");
}
