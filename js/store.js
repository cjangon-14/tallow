/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Everything kept between visits. Survives missing, blocked or damaged storage. */
import { chandlery, keepers, wares, kit, KIT_TOP, panes, coats, trails, nights, weapons } from "./engine/data.js";
import { cleanSeen, deadly } from "./register.js";
import { cleanBody } from "./ghost.js";
import { relics } from "./engine/relics.js";
import { lessonIds, basics } from "./guide.js";
import { isName } from "./names.js";
import { readWords } from "./cloud.js";
import { goals, goalIds, endingIds, lettersRead } from "./goals.js";
import { vowIds, harder } from "./engine/vows.js";
import { placeIds } from "./engine/places.js";
import { isWeek, isRush } from "./daily.js";
import { pals } from "./engine/pals.js";
import { CHOICES } from "./pace.js";
import { levelOf, anyBest, ARM } from "./engine/craft.js";
import { ROW } from "./box.js";

const KEY = "tallow:v1";
const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

const fresh = () => ({
  settings: { volume: 0.8, ambience: 0.9, effects: 0.85, shake: calm ? 0 : 0.8, flashes: !calm, scares: true, captions: true, hints: true, map: true, stick: "dynamic", graphics: "auto", smooth: "full", speed: false, lefty: false, full: coarse, buzz: true, spin: true, out: false },
  news: "", stubs: 0, meta: {}, tonight: [], kit: {}, carry: [], pockets: 1, craft: {}, arms: [], box: { last: 0, n: 0 }, panes: ["amber"], pane: "amber", coats: ["own"], coat: "own", trails: ["none"], trail: "none", keepers: ["maud"], keeper: "maud", nights: 0, best: [], runs: 0, wins: 0, seen: {}, taught: [], goals: [], dawns: [], marks: {}, endless: { t: 0, kills: 0, dawns: 0 }, endings: [], home: 0, lamp: null, body: null, deaths: {}, daily: { streak: 0, best: 0, nights: [] }, weekly: { nights: [] }, rush: { nights: [] }, mastery: {}, pal: "", friends: {}, jobs: [], board: { id: "", name: "", tag: 0, sent: 0, week: 0, rush: 0, auto: false }, cloud: { words: "", rev: 0, at: 0, mark: "" },
});

export function mergeSave(raw) {
  const base = fresh();
  if (!raw || typeof raw !== "object") return base;
  const num = (v, d) => (Number.isFinite(v) && v >= 0 ? v : d);
  const out = { ...base, settings: { ...base.settings } };
  for (const [k, v] of Object.entries(raw.settings ?? {})) if (k in base.settings && typeof v === typeof base.settings[k] && (typeof v !== "number" || (v >= 0 && v <= 1)) && (typeof v !== "string" || CHOICES[k]?.includes(v))) out.settings[k] = v;
  for (const k of ["stubs", "nights", "runs", "wins"]) out[k] = Math.floor(num(raw[k], 0));
  // The last version whose notes were read.
  if (/^\d+\.\d+\.\d+$/.test(raw.news ?? "")) out.news = raw.news;
  out.nights = Math.min(out.nights, nights.length - 1);
  if (raw.meta && typeof raw.meta === "object") for (const [k, v] of Object.entries(raw.meta)) if (Object.hasOwn(chandlery, k) && num(v, 0)) out.meta[k] = Math.min(chandlery[k].max, Math.floor(v));
  if (Array.isArray(raw.keepers)) out.keepers = [...new Set(["maud", ...raw.keepers.filter((k) => Object.hasOwn(keepers, k))])];
  if (Array.isArray(raw.best)) out.best = raw.best.filter((b) => b && Number.isFinite(b.t) && Number.isFinite(b.kills)).slice(0, 5);
  out.seen = cleanSeen(raw.seen);
  // Whoever had read all five letters before she could be met does not have to do it again.
  if (lettersRead(out) === 5 && !out.keepers.includes("ashe")) out.keepers.push("ashe");
  // Saves from before there were hints belong to people who can already walk.
  out.taught = Array.isArray(raw.taught) ? lessonIds.filter((id) => raw.taught.includes(id)) : out.runs > 0 ? [...basics] : [];
  if (Array.isArray(raw.goals)) out.goals = goalIds.filter((id) => raw.goals.includes(id));
  // A goal can come to give a keeper after somebody has already done it.
  for (const id of out.goals) { const who = goals[id].gives.keeper; if (who && !out.keepers.includes(who)) out.keepers.push(who); }
  if (out.keepers.includes(raw.keeper)) out.keeper = raw.keeper;
  if (Array.isArray(raw.tonight)) out.tonight = Object.keys(wares).filter((id) => raw.tonight.includes(id));
  // What is in the pockets, what each of them has learned, and how many parish boxes have been opened.
  if (raw.kit && typeof raw.kit === "object") for (const id of Object.keys(kit)) if (Object.hasOwn(raw.kit, id) && num(raw.kit[id], 0) >= 1) out.kit[id] = Math.min(KIT_TOP, Math.floor(raw.kit[id]));
  if (raw.pockets === 2) out.pockets = 2;
  if (Array.isArray(raw.carry)) out.carry = [...new Set(raw.carry.filter((id) => Object.hasOwn(out.kit, id)))].slice(0, out.pockets);
  if (raw.craft && typeof raw.craft === "object") for (const id of Object.keys(keepers)) if (Object.hasOwn(raw.craft, id) && num(raw.craft[id], 0) >= 1) out.craft[id] = Math.floor(raw.craft[id]);
  if (Array.isArray(raw.arms)) out.arms = Object.keys(keepers).filter((id) => raw.arms.includes(id) && levelOf(out.craft[id]) >= ARM);
  if (raw.box) out.box = { last: Math.floor(num(raw.box.last, 0)), n: Math.floor(num(raw.box.n, 0)) };
  const earned = (x) => (!x.goal || out.goals.includes(x.goal)) && (!x.card || out.box.n >= x.card * ROW) && (!x.best || anyBest(out.craft));
  // Looks: the first of each kind is everybody's, and the ones that are earned have to have been.
  for (const [all, one, list] of [["panes", "pane", panes], ["coats", "coat", coats], ["trails", "trail", trails]]) {
    if (Array.isArray(raw[all])) out[all] = Object.keys(list).filter((id, i) => !i || (raw[all].includes(id) && earned(list[id])));
    if (out[all].includes(raw[one])) out[one] = raw[one];
  }
  if (Array.isArray(raw.dawns)) out.dawns = placeIds.filter((id) => raw.dawns.includes(id));
  // In the order they were last chosen. The title screen remembers the latest.
  if (Array.isArray(raw.endings)) out.endings = [...new Set(raw.endings.filter((id) => endingIds.includes(id)))];
  if (raw.marks && typeof raw.marks === "object") for (const id of Object.keys(keepers)) { const m = raw.marks[id], kept = Array.isArray(m?.vows) ? vowIds.filter((v) => m.vows.includes(v)) : []; if (kept.length) out.marks[id] = { vows: kept, night: Math.min(nights.length - 1, Math.floor(num(m.night, 0))) }; }
  if (raw.endless) out.endless = { t: num(raw.endless.t, 0), kills: Math.floor(num(raw.endless.kills, 0)), dawns: Math.floor(num(raw.endless.dawns, 0)) };
  if (raw.daily && Array.isArray(raw.daily.nights)) {
    const whole = (n) => Number.isInteger(n) && n >= 0;
    out.daily.nights = raw.daily.nights.filter((n) => n && [n.day, n.score, n.t, n.kills, n.bosses].every(whole)).map(({ day, score, t, kills, bosses, won }) => ({ day, score, t, kills, bosses, won: !!won })).sort((a, b) => b.day - a.day).slice(0, 14);
    out.daily.streak = Math.floor(num(raw.daily.streak, 0)); out.daily.best = Math.floor(num(raw.daily.best, 0));
  }
  if (raw.mastery && typeof raw.mastery === "object") for (const id of Object.keys(weapons)) if (Object.hasOwn(raw.mastery, id) && num(raw.mastery[id], 0) >= 1) out.mastery[id] = Math.floor(raw.mastery[id]);
  if (raw.friends && typeof raw.friends === "object") for (const id of Object.keys(pals)) if (Object.hasOwn(raw.friends, id) && num(raw.friends[id], 0) >= 1) out.friends[id] = Math.floor(raw.friends[id]);
  // Where the last light went out, and what was left lying with it.
  const lamp = raw.lamp;
  if (lamp && placeIds.includes(lamp.place) && Number.isFinite(lamp.x) && Number.isFinite(lamp.y)) out.lamp = { place: lamp.place, x: Math.round(lamp.x), y: Math.round(lamp.y), relic: Object.hasOwn(relics, lamp.relic ?? "") && relics[lamp.relic].rarity !== "cursed" ? lamp.relic : null };
  out.body = cleanBody(raw.body);
  if (raw.deaths && typeof raw.deaths === "object") for (const id of deadly) if (Object.hasOwn(raw.deaths, id) && num(raw.deaths[id], 0) >= 1) out.deaths[id] = Math.floor(raw.deaths[id]);
  if (Array.isArray(raw.jobs)) out.jobs = placeIds.filter((id) => raw.jobs.includes(id));
  if (Object.hasOwn(pals, raw.pal) && pals[raw.pal].has(out)) out.pal = raw.pal;
  for (const [list, mine] of [["weekly", isWeek], ["rush", isRush]]) if (Array.isArray(raw[list]?.nights)) out[list].nights = raw[list].nights.filter((n) => n && [n.day, n.score, n.t, n.kills, n.bosses].every((v) => Number.isInteger(v) && v >= 0) && mine(n.day)).map(({ day, score, t, kills, bosses, won, dawn, tries }) => ({ day, score, t, kills, bosses, won: !!won, dawn: !!dawn, tries: Math.max(1, Math.floor(num(tries, 1))) })).sort((a, b) => b.day - a.day).slice(0, 10);
  // Whether Judith has been home, and what she told him.
  if ([1, 2].includes(raw.home) && out.keepers.includes("judith")) { out.home = raw.home; if (!out.goals.includes("home")) out.goals.push("home"); }
  const b = raw.board;
  if (b && typeof b === "object") out.board = { id: /^[0-9a-f]{32}$/.test(b.id) ? b.id : "", name: isName(b.name) ? b.name : "", tag: Number.isInteger(b.tag) && b.tag > 0 && b.tag < 10000 ? b.tag : 0, sent: Math.floor(num(b.sent, 0)), week: Math.floor(num(b.week, 0)), rush: Math.floor(num(b.rush, 0)), auto: b.auto === true };
  const c = raw.cloud;
  if (c && readWords(c.words)) out.cloud = { words: readWords(c.words), rev: Math.floor(num(c.rev, 0)), at: num(c.at, 0), mark: String(c.mark ?? "").slice(0, 12) };
  return out;
}

export function load() {
  try { return mergeSave(JSON.parse(localStorage.getItem(KEY))); } catch { return fresh(); }
}
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}
export function wipe(state) {
  const { settings } = state;
  Object.assign(state, fresh(), { settings });
  save(state);
}

const MARK = "TALLOW1";
const sum = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
/** Progress as text that can be copied to another device. Settings and the six words stay behind: they belong to the device. */
export function toCode(state) {
  // Tidied first, so that the same progress always makes the same code, whatever order it was earned in.
  const { settings, cloud, ...rest } = mergeSave(state);
  const body = btoa(JSON.stringify(rest)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${MARK}.${body}.${sum(body)}`;
}
/** The progress in a code, or null if it is not one or was cut short. */
export function fromCode(code) {
  try {
    const [mark, body, check] = String(code).replace(/\s+/g, "").split(".");
    if (mark !== MARK || check !== sum(body)) return null;
    const { settings, cloud, ...rest } = mergeSave(JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/"))));
    return rest;
  } catch { return null; }
}

/** The hardest set of vows each keeper has come home from. Returns true if this was harder than the last. */
export function mark(state, run) {
  if (!run.vows?.length) return false;
  const now = { vows: vowIds.filter((v) => run.vows.includes(v)), night: run.nightIndex };
  if (!harder(now, state.marks[run.keeper])) return false;
  state.marks[run.keeper] = now;
  return true;
}

/** Wins first, then longest survived, then most put down. Returns the new entry's rank, or -1. */
export function addBest(state, entry) {
  state.best.push(entry);
  state.best.sort((a, b) => (b.won - a.won) || (b.night - a.night) * (a.won && b.won ? 1 : 0) || (a.won && b.won ? a.t - b.t : b.t - a.t) || b.kills - a.kills);
  state.best = state.best.slice(0, 5);
  return state.best.indexOf(entry);
}
