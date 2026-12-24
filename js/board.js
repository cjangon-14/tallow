/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Talks to the score server in server/. Nothing is sent until somebody chooses a name. */
import { isName } from "./names.js";

/** Where the board lives. This is a public address, not a secret. If it is empty the game does not mention a board. */
const LIVE = "https://tallow-board.cjangon-14.workers.dev";
const local = typeof location !== "undefined" && ["localhost", "127.0.0.1"].includes(location.hostname);
export const BOARD = local ? "http://localhost:8787" : LIVE;

const tagOf = (n) => (Number.isInteger(n) && n > 0 && n < 10000 ? n : 0);
const whole = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);
/** Only what the page expects, whatever came back. */
export const cleanBoard = (raw) => ({
  total: whole(raw?.total), place: whole(raw?.place), you: isName(raw?.you?.name) ? { name: raw.you.name, tag: tagOf(raw.you.tag) } : null,
  rows: (Array.isArray(raw?.rows) ? raw.rows : []).filter((r) => r && isName(r.name)).slice(0, 20).map((r) => ({ name: r.name, tag: tagOf(r.tag), score: whole(r.score), t: whole(r.t), kills: whole(r.kills), nights: whole(r.nights), dawns: whole(r.dawns), won: !!r.won, me: !!r.me })),
});

async function ask(path, options) {
  const res = await fetch(BOARD + path, { ...options, signal: AbortSignal.timeout(8000), credentials: "omit", referrerPolicy: "no-referrer" });
  if (!res.ok) throw Object.assign(new Error("board"), { status: res.status });
  return cleanBoard(await res.json());
}
export const readBoard = (day) => ask(`/board?day=${day}`);
/** Sending the same night twice changes nothing. It only says where you stand now. */
export const sendScore = (who, { day, score, t, kills, bosses, won }) => ask("/score", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: who.id, name: who.name, day, score, t, kills, bosses, won }) });

/** Changes the name on everything already sent. */
export const rename = (id, name) => ask("/name", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, name }) });
export const readWeek = (day, id) => ask("/week", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day, id }) });
export const leaveBoard = (id) => ask("/leave", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });

export function newId() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
