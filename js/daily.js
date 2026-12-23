/** One night a day, the same for everyone, worked out from the date alone. Only the first try counts. */
import { createRng } from "./engine/rng.js";
import { keepers, omens, NIGHT_LENGTH } from "./engine/data.js";
import { places, placeIds } from "./engine/places.js";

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
  // Each place once in every three days, in an order that changes.
  const order = createRng(Math.floor((day - 1) / placeIds.length) * 977 + 5).shuffle([...placeIds]);
  // The schoolmistress came on the third day. The nights before her stay as they were.
  return { day, seed, place: order[(day - 1) % placeIds.length], keeper: r.pick(Object.keys(keepers).slice(0, day > 2 ? 4 : 3)), omen: r.pick(Object.keys(omens)) };
}

/** Time counts most, then the great ones, then the crowd. After dawn, being quick is worth more. */
export const scoreOf = ({ t, kills, bosses, won }) => Math.floor(Math.min(t, NIGHT_LENGTH)) * 10 + kills + bosses * 500 + (won ? 2000 + Math.max(0, Math.round((NIGHT_LENGTH + 240 - t) * 10)) : 0);
export function resultOf(run, day) {
  const won = run.status === "won", bosses = run.bossKills.length, { t, kills } = run;
  return { day, score: scoreOf({ t, kills, bosses, won }), t: Math.ceil(t), kills, bosses, won };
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
  const n = dailyNight(result.day), lit = result.won ? 8 : Math.min(8, Math.floor(result.t / 60));
  return [
    `Tallow, daily night ${result.day}`,
    `${places[n.place].name}, ${keepers[n.keeper].name}`,
    `${"🕯️".repeat(lit)}${"⬛".repeat(8 - lit)} ${result.won ? `Dawn in ${clock(result.t)}` : `Held ${clock(result.t)}`}`,
    `${result.kills.toLocaleString("en")} put down, ${result.bosses} of 2 bosses. Score ${result.score.toLocaleString("en")}`,
    ...(link ? [link] : []),
  ].join("\n");
}
