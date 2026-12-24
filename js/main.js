/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Ties the pure engine to the canvas, the speakers, the menus and the clock. */
import { relics, RANKS } from "./engine/relics.js";
import { VERSION } from "./version.js";
import { ready, once } from "./ready.js";
import { keepRelics } from "./engine/upgrades.js";
import { createRun, step, choose, reroll, banish, canBanish, kept, closeReliquary, answer, stayOut, choosePath, stubsEarned, unpick, STEP } from "./engine/world.js";
import { MAX_WEAPONS, weapons, omens, keepers, chandlery, wares, kit, KIT_TOP, kitCost, POCKET, panes, coats, trails, spentOn, upgradeCost, nights } from "./engine/data.js";
import { learn, levelOf, armOf, coatOf, ARM, COAT } from "./engine/craft.js";
import { openBox } from "./box.js";
import { places, placeIds } from "./engine/places.js";
import { lying } from "./engine/leaves.js";
import { happenings } from "./engine/happenings.js";
import { terrors } from "./engine/terrors.js";
import { spawnEnemy } from "./engine/combat.js";
import { buildSprites } from "./render/sprites.js";
import { createRenderer } from "./render/renderer.js";
import { createAudio } from "./audio.js";
import { createInput } from "./input.js";
import { createPad } from "./pad.js";
import { tell as tellGlass } from "./glass.js";
import { createUi } from "./ui.js";
import { createVitals } from "./render/vitals.js";
import { createMinimap } from "./render/minimap.js";
import { publishTextures } from "./render/materials.js";
import { following, skips } from "./pace.js";
import { load, save, wipe, addBest, mark, toCode, fromCode } from "./store.js";
import { rushNight, rushKey, isRush, isLong, dayNumber, dailyNight, resultOf, keepDaily, settleDaily, playedDaily, shareText, weeklyNight, weekKey, isWeek, keepWeekly, playedWeekly, PRIZE } from "./daily.js";
import { record, deadly, REWARD } from "./register.js";
import { reach, grant, unlocked, wayUp, summitIds } from "./goals.js";
import { push, pull, forget, newWords, readWords, wrongWord, markOf } from "./cloud.js";
import { app, startApp } from "./app.js";
import { BOARD, readBoard, readWeek, sendScore, rename, leaveBoard, newId } from "./board.js";
import { someNames, tidyName, whyNot } from "./names.js";
import { pals, palRank } from "./engine/pals.js";
import { jobs } from "./engine/jobs.js";
import { stalls } from "./engine/stalls.js";
import { everywhere } from "./engine/journey.js";
import { pairs } from "./engine/pairs.js";
import { ranksOf, practise } from "./engine/mastery.js";
import { createGuide } from "./guide.js";
import { claim, onTaken, keepNight, dropNight, waiting as nightLeft, playable, fetchNight } from "./left.js";
import * as text from "./text.js";
import { pictureOf, pictureWords } from "./picture.js";
import { leaveBody, layBody, wakeBody } from "./ghost.js";

const store = load();
const dev = new URLSearchParams(location.search).has("dev");
const canvas = document.getElementById("view");
// Whoever is standing on the title page has to be dressed for it.
await ready?.bring([`keeper:${store.keeper}:${coatOf(store, store.keeper)}`])?.catch(() => {});
const sprites = buildSprites(Math.min(2.6, 1.5 * Math.min(window.devicePixelRatio || 1, 2)));
const view = createRenderer(canvas, sprites, store.settings, store);
const audio = createAudio(store.settings);
const ui = createUi({ store, sprites, act });
const vitals = createVitals(document.getElementById("vitals"), store.settings);
const minimap = createMinimap(document.getElementById("map"), sprites, store.settings);

let run = null, scene = attract();
let mode = "menu";          // menu | ready | play | paused | choosing | ending
let left = 0, last = 0, endT = 0, shownAt = 0, chosen = null, speed = 1, bot = null, botMove = null, botN = 0;
let guide = createGuide(store.taught);
const touch = matchMedia("(pointer: coarse)").matches;
const setup = { keeper: store.keeper, night: store.nights, omens: [], omen: null, vows: [], up: false, back: false, rushKeeper: "maud", try: { weapons: [], how: 0, safe: true, place: "yard" } };
const input = createInput(canvas, document.getElementById("stick"), () => mode === "play", store.settings);
const pad = createPad({
  screen: document.getElementById("screen"), playing: () => mode === "play", pause: () => pause(),
  // The skill button is also the yes button, so one pressed late must not answer what has only just come up.
  ready: () => performance.now() - shownAt > 700,
  changed: (names) => {
    document.querySelector("#skill .keys").textContent = names?.mark ?? "Space";
    document.body.style.setProperty("--top", JSON.stringify(names?.top ?? "Y")); document.body.style.setProperty("--side", JSON.stringify(names?.side ?? "X"));
    // Most browsers want a click or a key before they let a page make any sound, and a controller is neither.
    if (names && navigator.userActivation && !navigator.userActivation.hasBeenActive) ui.caption("Controller ready. If there is no sound, click or press any key once", 6000);
  },
  gone: () => { if (mode === "play") { pause(); ui.caption("The controller is gone", 4000); } },
});
const steer = () => { const a = input.read(), b = pad.read(); return { x: a.x + b.x, y: a.y + b.y, skill: a.skill || b.skill }; };
const sides = () => { document.body.classList.toggle("lefty", store.settings.lefty && touch); document.body.classList.toggle("locked", store.settings.stick === "locked" && touch); };
/** Browsers only allow this straight after a press, so it is asked for by whatever starts the night. */
let refused = false;
function fill(on) {
  const now = !!document.fullscreenElement;
  if (on && !now && store.settings.full && document.fullscreenEnabled && !(touch && app.installed)) document.documentElement.requestFullscreen({ navigationUI: "hide" }).then(() => { refused = false; }, () => { refused = true; });
  else if (!on && now) document.exitFullscreen().catch(() => {});
}
// Leaving full screen by a swipe or Escape should never cost anybody the night.
document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement) return;
  if (mode === "play" || touch) return pause();
  // On a computer it stays through the menus, so leaving it there means it is not wanted any more.
  if (store.settings.full) { store.settings.full = false; save(store); shown("full"); }
});
// It cannot come back by itself when the game is opened again, so the first press in the menu brings it back.
document.addEventListener("click", (e) => { if (e.isTrusted && !touch && mode === "menu") fill(true); });
const shown = (key, el = document.querySelector(`[data-do="toggle:${key}"]`)) => { if (!el) return; el.setAttribute("aria-pressed", store.settings[key]); el.textContent = store.settings[key] ? "On" : "Off"; };
const buzz = (ms) => { if (!store.settings.buzz) return; if (pad.on) pad.rumble(ms); else if (touch) navigator.vibrate?.(ms); };
const BUZZ = { hurt: 28, blocked: 16, level: [18, 40, 18], evolve: [30, 50, 60], skill: 22, relight: 80, dead: 160, boss: [60, 80, 60] };

/* Grain: one small noise tile, moved about by CSS. */
{
  const c = document.createElement("canvas"); c.width = c.height = 180;
  const g = c.getContext("2d"), d = g.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  document.querySelector(".grain").style.backgroundImage = `url(${c.toDataURL()})`;
}

/** The title screen is a real night, stopped at the moment they all look at you. */
function attract() {
  const r = createRun({ seed: 5, keeper: store.keeper, place: "yard" }), end = store.endings.at(-1);
  // Once it is over, it stays over: daylight, or the lamps lit all the way home.
  if (end === "lit") { r.status = "won"; return r; }
  if (end === "out") { r.hap = { id: "home", lamps: Array.from({ length: 26 }, (_, i) => { const a = i * 2.399, d = 120 + Math.sqrt(i) * 118; return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, lit: 1 }; }) }; r.light = 190; return r; }
  // Two lamps on the road, and nobody else.
  if (end === "met") { r.place = "road"; r.double = { x: 74, y: 16, age: 9, face: -1 }; r.hap = { id: "home", lamps: [[-190, -60], [190, -80], [-20, -190], [30, 190]].map(([x, y]) => ({ x, y, lit: 1 })) }; r.light = 200; return r; }
  const kinds = ["still", "kneeler", "still", "handmaid", "weeper", "still", "tub", "kneeler"];
  for (let i = 0; i < 30; i++) {
    const a = i * 2.399, d = 214 + (i % 6) * 34;
    const e = spawnEnemy(r, kinds[i % kinds.length], Math.cos(a) * d, Math.sin(a) * d * 0.9);
    e.age = 5; e.face = Math.cos(a) > 0 ? -1 : 1;
  }
  r.hush = 99; r.oil = 70; r.light = 178;
  return r;
}

function newOmens() {
  const ids = Object.keys(omens);
  setup.omens = [];
  if (store.runs > 0) while (setup.omens.length < 3) { const id = ids[Math.floor(Math.random() * ids.length)]; if (!setup.omens.includes(id)) setup.omens.push(id); }
  setup.omen = setup.omens[0] ?? null;
}

/** `daily` is a daily night or a weekly challenge: something fixed, that is the same for everyone. */
function begin(seed = (Math.random() * 2 ** 32) >>> 0, where = null, daily = null) {
  endLeft(); claim();
  const tonight = daily ? [] : store.tonight.splice(0);
  store.runs++; if (!daily) store.keeper = setup.keeper; save(store);
  // Never the same place twice running.
  const first = !daily && store.runs === 1 && store.settings.hints;
  if (first) where ??= "yard";
  if (setup.up && !daily && wayUp(store)) where ??= "chimney";
  // Somebody can go straight back to where they fell, even if they have only just come from there.
  if (setup.back && !daily && store.lamp) where ??= store.lamp.place;
  { const others = placeIds.filter((id) => id !== setup.place); setup.place = where ?? others[Math.floor(Math.random() * others.length)]; }
  { const two = (daily?.vows ?? setup.vows).includes("two"); once(needs(daily?.rush ? Object.keys(places) : two ? [...new Set([setup.place, ...placeIds])] : [setup.place], daily?.keeper), () => setOut(seed, daily, tonight, first)); }
}
/** Every picture a night in those places is going to want. */
const needs = (ids, who = setup.keeper) => [...ids.flatMap((id) => [`land:${id}`, `own:${id}`]), "enemies", "things", "arm:embers00", `keeper:${who}:${coatOf(store, who)}`];
function setOut(seed, daily, tonight, first) {
  // Nothing bought or unlocked comes along on a daily night, so that everyone starts level.
  run = createRun(daily ? { ...daily, night: 0, meta: {} } : { mastery: ranksOf(store.mastery), pal: pals[store.pal]?.has(store) ? store.pal : null, palRank: palRank(store.friends[store.pal]), seed, place: setup.place, keeper: setup.keeper, night: setup.night, meta: store.meta, craft: levelOf(store.craft[setup.keeper]), arm: armOf(store, setup.keeper), carry: store.carry.map((id) => ({ id, n: store.kit[id] })), omen: setup.omen, unlocked: unlocked(store.goals), tonight, brings: setup.keeper === "judith" && store.home ? ["ribbon"] : [], vows: store.wins ? setup.vows : [], gentle: first, lamp: store.lamp?.place === setup.place ? store.lamp : null, leaves: placeIds.includes(setup.place) ? lying(setup.place).filter((id) => !store.seen[id]) : [] });
  setup.back = false;
  run.daily = daily?.day ?? 0; run.week = daily?.key ?? 0;
  if (run.vows.includes("two")) for (const id of placeIds) sprites.land(id);
  if (run.rush) for (const id of Object.keys(places)) sprites.land(id);
  // The try is spent at the door, or closing the page would be a way to have another.
  run.counts = run.daily > 0 && keepDaily(store, resultOf(run, run.daily));
  if (run.counts) save(store);
  layBody(run, store.body);
  show(); keepNight(run);
  mode = "play"; left = 0; botMove = null; guide = createGuide(store.taught);
  if (run.rush) return ui.card(text.rush.start, 4200);
  ui.card([places[run.place].name, places[run.place].text], 4200);
  text.openings[run.place].forEach((l, i) => setTimeout(() => { if (run?.t < 16 && mode === "play") ui.caption(l, 3600); }, 700 + i * 4300));
  if (run.body) setTimeout(() => { if (run?.t < 16 && mode === "play") ui.card(text.body.start(run.body.ago), 4600); }, 4600);
  if (run.drops.some((d) => d.kind === "oldlamp")) setTimeout(() => { if (run?.t < 16 && mode === "play") ui.card(text.oldlamp.start, 4600); }, 4600);
}
/** A night that counts for nothing: nothing is earned, nothing is written down, and any night that was left is still waiting afterwards. */
const practiceNight = () => once(needs([setup.try.place]), practising);
function practising() {
  run = createRun({ seed: (Math.random() * 2 ** 32) >>> 0, place: setup.try.place, keeper: setup.keeper, craft: levelOf(store.craft[setup.keeper]), practice: setup.try }); run.daily = run.week = 0; run.counts = false;
  show(); mode = "play"; left = 0; botMove = null; guide = createGuide(store.taught);
  ui.card(["Practice", "Nothing here counts."], 3200);
}

function show() {
  view.reset(); input.clear(); ui.hide(); ui.quiet(); ui.showHud(true); ui.hud(run); vitals(run, 0, 0); minimap(run, 0, 1);
  fill(true); sides(); sinceKept = 0;
}

/** Takes up the night that was left, with a breath to find your thumbs before anything moves. */
function carryOn() {
  const kept = playable() && fetchNight();
  if (!kept) return home();
  const all = kept.rush ? Object.keys(places) : kept.endless || kept.vows.includes("two") ? placeIds : [];
  once(needs([...new Set([kept.place, ...all])], kept.keeper), () => takeUp(kept));
}
function takeUp(kept) {
  claim(); run = kept; setup.place = run.place;
  if (run.rush) for (const id of Object.keys(places)) sprites.land(id);
  if (run.endless || run.vows.includes("two")) for (const id of placeIds) sprites.land(id);
  show(); guide = createGuide(store.taught); botMove = null;
  if (run.status === "won") return atDawn();
  mode = "ready"; endT = 1.8; left = 0;
  ui.card([places[run.place].name, "Where you left it."], 1700);
}
/** Ends the night that was left, if there is one, and pays for it. Returns the stubs it was worth. */
function endLeft() {
  const kept = fetchNight(), had = store.stubs;
  dropNight();
  if (!kept) return 0;
  run = kept;
  try {
    if (run.status !== "won") { run.status = "dead"; run.by = "fever"; }
    settle();
    if (run.counts) post(resultOf(run, run.daily)); else if (run.week) post(playedWeekly(store, run.week));
  } catch { /* from a version too different to read */ }
  run = null; mode = "menu";
  return store.stubs - had;
}
/** The title screen, once any night that can no longer be played has been closed. */
function home() {
  const about = nightLeft(), over = about && !(playable() && fetchNight());
  const stubs = over ? endLeft() : 0;
  if (touch) fill(false);
  scene = attract(); run = null; mode = "menu"; view.reset(); ui.showHud(false); ui.quiet();
  ui.screens.title(over ? `${about.counts ? "The daily night you left is over, and your score stands." : "The night you left could not be kept after the update."}${stubs ? ` It paid ${stubs} stubs.` : ""}` : ""); sync();
}
const post = (result) => (BOARD && store.board.auto && store.board.id ? sendScore(store.board, result).then((d) => signed(result.day, d), () => { /* The board asks again when it is opened. */ }) : Promise.resolve());

/**
 * Writes the night down: stubs, the register, goals and records. It can be called as often as anyone
 * likes and only ever pays the difference, so nothing earned is lost if the page closes after dawn.
 */
function settle() {
  if (run.practice) return (run.paid ??= { stubs: 0, noted: {}, fresh: [], goals: [], opened: null, rank: -1, listed: false });
  const won = run.status === "won" || run.endless;
  const paid = (run.paid ??= { stubs: 0, noted: {}, fresh: [], goals: [], opened: null, rank: -1, listed: false });
  const earned = stubsEarned(run);
  store.stubs += Math.max(0, earned - paid.stubs); paid.stubs = Math.max(paid.stubs, earned);
  (paid.risen ??= []).push(...practise(store.mastery, run, (paid.practised ??= {})).filter((id) => !paid.risen.includes(id)));
  const up = learn(store, run, paid); (paid.grown ??= []).push(...up);
  if (up.includes(COAT) && !store.coats.includes("best")) store.coats.push("best");
  if (run.status !== "play" && !paid.box) paid.box = openBox(store, run, dayNumber());
  // Boss Night is a thing of its own. It opens no other nights and is not one of the best ones.
  if (won && !paid.won && run.rush) paid.won = true;
  if (won && !paid.won) {
    paid.won = true; store.wins++; paid.harder = mark(store, run);
    // Every night the two of you get home from, a companion is a little better at it.
    if (run.pal && run.pal.state !== "lost") { const id = run.pal.id, had = palRank(store.friends[id]); store.friends[id] = (store.friends[id] ?? 0) + 1; if (palRank(store.friends[id]) > had) paid.grew = id; }
    if (run.nightIndex === store.nights && store.nights < nights.length - 1) { store.nights++; paid.opened = nights[store.nights].name; setup.night = store.nights; }
  }
  const fresh = record(store.seen, run, paid.noted); store.stubs += fresh.length * REWARD; paid.fresh.push(...fresh);
  paid.goals.push(...reach(store, run));
  if (run.endless && run.t - run.dawnAt > store.endless.t) { paid.further = true; store.endless = { t: Math.floor(run.t - run.dawnAt), kills: run.kills, dawns: Math.max(store.endless.dawns, run.dawned.length) }; }
  if (run.week && run.status !== "play" && !paid.week) { paid.week = keepWeekly(store, resultOf(run, run.week)); if (paid.week.first) store.stubs += PRIZE; }
  if (run.counts) settleDaily(store, resultOf(run, run.daily));
  if (run.status !== "play" && !paid.listed && !run.rush) { paid.listed = true; paid.rank = addBest(store, { t: run.t, kills: run.kills, level: run.level, won, night: run.nightIndex, keeper: run.keeper, vows: run.vows.length }); }
  save(store);
  return paid;
}

let ended = null;
function finish() {
  if (run.practice) { run.over = true; run = null; ui.showHud(false); ui.quiet(); input.clear(); view.reset(); scene = attract(); mode = "menu"; shownAt = performance.now(); return ui.screens.practice(setup); }
  // Going in, and not just seeing the dawn. What was waiting there is told once.
  run.indoors = run.status === "won" && !run.daily && !run.week && !run.climb;
  const paid = settle(); dropNight(); run.over = true;
  const daily = run.week ? { result: resultOf(run, run.week), counted: true, ...paid.week } : run.daily ? { result: resultOf(run, run.daily), counted: run.counts } : null;
  run.counts = false;
  ui.showHud(false); ui.quiet(); input.clear();
  mode = "menu"; shownAt = performance.now();
  ended = () => ui.screens.end(run, { ...paid, daily });
  if (paid.fresh.includes(`home-${run.keeper}`)) { audio.play({ t: "path" }); ui.screens.indoors(run); } else ended();
  (daily?.counted ? post(run.week ? playedWeekly(store, run.week) : daily.result) : Promise.resolve()).then(sync);
}

/** The sun is up. Go in, or do not. A daily night or a weekly challenge always ends here, so that every score means the same thing. */
function atDawn() {
  if (run.daily || run.week || run.practice) return finish();
  if (run.last && !run.ending) { run.ending = "met"; store.endings = [...store.endings.filter((x) => x !== "met"), "met"]; audio.play({ t: "starlight" }); }
  settle(); keepNight(run);
  if (run.last) { ui.showHud(false); ui.quiet(); input.clear(); mode = "menu"; shownAt = performance.now(); ui.screens.ending(run); return sync(); }
  if (run.climb) { ui.showHud(false); ui.quiet(); input.clear(); mode = "menu"; shownAt = performance.now(); return ui.screens[run.ending ? "ending" : "summit"](run); }
  // Somebody who has said that they are not going in is not asked.
  if (store.settings.out) return stay();
  ui.showHud(false); ui.quiet(); input.clear();
  mode = "menu"; shownAt = performance.now();
  ui.screens.dawn(run);
}
/** One of two things, at the top of the ladder. It is remembered from then on. */
function choose2(id) {
  if (run?.status !== "won" || !run.climb || run.ending || !summitIds.includes(id)) return;
  run.ending = id; store.endings = [...store.endings.filter((x) => x !== id), id];
  settle(); keepNight(run); audio.play({ t: id === "lit" ? "sunrise" : "starlight" });
  ui.screens.ending(run); sync();
}
function stay() {
  once(needs(placeIds, run.keeper), stayed);
}
function stayed() {
  if (!stayOut(run)) return;
  // Everything in the parish comes out now, so all of it has to be drawn.
  for (const id of placeIds) sprites.land(id);
  view.nightfall(); input.clear(); ui.hide(); ui.showHud(true);
  mode = "play"; left = 0; last = performance.now();
}

/** If the page goes away, a scored night or one after dawn is written down as it stands, and any night can be taken up again. */
const keep = () => {
  if (!run || run.over || run.status === "dead" || (mode === "menu" && run.status !== "won")) return;
  if (run.counts || run.endless) settle();
  sinceKept = 0; keepNight(run);
};
let sinceKept = 0;
// Somebody opened the same night in another window. It is theirs now.
onTaken(() => { if (run && !run.over && run.status !== "dead") { run = null; home(); ui.caption("This night is being played in another window", 5000); } });
addEventListener("pagehide", keep);
document.addEventListener("visibilitychange", () => { if (document.hidden) keep(); });

function pause() { if (mode !== "play") return; mode = "paused"; ui.hint(null); input.clear(); pad.clear(); ui.screens.pause(run); audio.play({ t: "ui" }); }
function resume() { fill(true); sides(); ui.hide(); mode = "play"; left = 0; input.clear(); }

/** Things that change how it looks, and nothing else. */
const LOOKS = { pane: ["panes", panes], coat: ["coats", coats], trail: ["trails", trails] };
/** Across the counter. Every price is paid here and nowhere else. */
function trade(name, value, el) {
  const pay = (cost) => store.stubs >= cost && ((store.stubs -= cost), true);
  let said = "short";
  if (name === "counter") return ui.screens.counter(value), refocus(`counter:${value}`);
  if (name === "buy") {
    const n = store.meta[value] ?? 0;
    if (n < chandlery[value].max && pay(upgradeCost(value, n))) { store.meta[value] = n + 1; said = n + 1 < chandlery[value].max ? "buy" : "full"; }
  } else if (name === "pack") {
    if (store.tonight.includes(value)) { store.tonight = store.tonight.filter((id) => id !== value); store.stubs += wares[value].cost; said = "unpack"; }
    else if (pay(wares[value].cost)) { store.tonight.push(value); said = "pack"; }
  } else if (name === "kit") {
    // The first press buys it and puts it in a pocket. After that it goes in and out.
    const has = store.kit[value], on = store.carry.includes(value);
    if (has && on) { store.carry = store.carry.filter((id) => id !== value); said = "unpack"; }
    else if (has || pay(kitCost(value, 0))) { store.kit[value] ??= 1; store.carry = [...store.carry, value].slice(-store.pockets); said = has ? "pocket" : "kit"; }
  } else if (name === "mendkit") {
    const n = store.kit[value];
    if (n && n < KIT_TOP && pay(kitCost(value, n))) { store.kit[value] = n + 1; said = "work"; }
  } else if (name === "pocket") {
    if (store.pockets < 2 && pay(POCKET)) { store.pockets = 2; said = "work"; }
  } else if (LOOKS[name]) {
    const [all, list] = LOOKS[name];
    if (store[all].includes(value) || (list[value].cost >= 0 && !list[value].goal && pay(list[value].cost))) { if (!store[all].includes(value)) store[all].push(value); store[name] = value; said = name; }
  } else {
    if (!el.dataset.sure) { el.dataset.sure = "1"; el.textContent = "Press again to return everything"; return; }
    store.stubs += spentOn(store.meta); store.meta = {}; said = "back";
  }
  save(store); audio.play({ t: said === "short" ? "refused" : said === "unpack" ? "ui" : "paid" });
  ui.screens.shop(said); refocus(`${name}:${value}`);
}

/** Something written on the window. */
async function write(el) {
  const box = document.getElementById("glass"), say = (s) => { const at = document.getElementById("glasssaid"); if (at) at.textContent = s; };
  if (!box.value.trim()) return box.focus();
  el.disabled = true;
  const who = await tellGlass(store, box.value).catch(() => undefined);
  el.disabled = false;
  if (who === undefined) return say("The glass is too cold to write on. Try again in a while.");
  if (who === null) { box.value = ""; audio.play({ t: "ui" }); return say("The words run down the glass and are gone. It shakes its head."); }
  if (!who.length) return say("It nods. You have had everything that was promised for that.");
  save(store); sync(); audio.play({ t: "path" });
  setup.keeper = who[0]; store.keeper = who[0]; save(store);
  // Somebody else may have opened by the time this is known.
  if (!box.isConnected) return;
  const names = who.map((id) => keepers[id].name);
  ui.screens.glass(`It reads it twice. Then it lifts the latch. ${names.join(" and ")} ${names.length > 1 ? "come" : "comes"} in out of the dark, and ${names.length > 1 ? "are" : "is"} yours to send out from now on.`, box.value.trim());
}

/** Judith goes home, once. Without a value it starts from the beginning; otherwise it says what was pressed. */
let home2 = null;
function homecoming(value) {
  const h = text.homecoming;
  if (value === undefined) { home2 = { at: 0, answer: 0 }; audio.play({ t: "doorbell" }); }
  else if (!home2) return;
  else { home2.at++; if (h.asks.some(([id]) => id === value)) home2.answer = Number(value); }
  const lines = [...h.before, ...(home2.answer ? [...h.after[home2.answer], ...h.last] : [])], i = home2.at;
  // By the second of the last lines he has given her the ribbon.
  if (i < lines.length) return ui.screens.homecoming(lines[i], i === h.before.length - 1 ? h.asks : null, i > lines.length - h.last.length && home2.answer > 0);
  store.home = home2.answer; home2 = null; store.keeper = "judith";
  if (!store.goals.includes("home")) grant(store, "home");
  store.seen.ribbon ??= 1; save(store); audio.play({ t: "path" }); ui.screens.homegift(); sync();
}

/** Everything a button can ask for. */
function act(name, value, el) {
  audio.start();
  if (name !== "set" && name !== "choose" && !["spin", "tick", "land", "reveal", "relic", "buy", "pack", "pane", "coat", "trail", "vow"].includes(name)) audio.play({ t: "ui" });
  if (name === "accept" || name === "title") home();
  else if (name === "carryon") carryOn();
  else if (name === "putdown") { keep(); home(); }
  else if (name === "setup") { newOmens(); once(Object.keys(keepers).map((id) => `keeper:${id}:${coatOf(store, id)}`), () => ui.screens.setup(setup)); }
  else if (name === "shop" && setup.keeper === "judith" && store.keepers.includes("judith") && !store.home) homecoming();
  else if (name === "glass") { ui.screens.glass(); audio.play({ t: "gust", a: 0 }); }
  else if (name === "write") write(el);
  else if (name === "scene") homecoming(value);
  else if (["shop", "best", "settings", "help", "register", "daily", "weekly", "goals"].includes(name)) once(name === "register" ? Object.keys(places).flatMap((id) => [`land:${id}`, `own:${id}`, "enemies", "things"]) : name === "help" ? ["enemies", ...["school", "fair", "chimney"].map((id) => `own:${id}`)] : name === "shop" ? ["coat:maud:own"] : [], () => ui.screens[name]());
  else if (name === "book") { ui.screens.register(value); refocus(`book:${value}`); }
  else if (name === "news") { if (store.news !== VERSION) { store.news = VERSION; save(store); } ui.screens.news(); }
  else if (name === "bossnight") ui.screens.bossnight(setup);
  else if (name === "rushkeeper") { setup.rushKeeper = value; ui.screens.bossnight(setup); refocus(`rushkeeper:${value}`); }
  else if (name === "startrush") { const n = rushNight(rushKey(dayNumber()), setup.rushKeeper); begin(n.seed, null, n); }
  else if (name === "pal") { store.pal = value ?? ""; save(store); ui.screens.setup(setup); refocus(`pal:${value ?? ""}`); }
  else if (name === "keeper") {
    if (!store.keepers.includes(value)) { if (keepers[value].goal || store.stubs < keepers[value].cost) return; store.stubs -= keepers[value].cost; store.keepers.push(value); save(store); }
    setup.keeper = value; ui.screens.setup(setup); refocus(`keeper:${value}`);
  } else if (name === "night") { setup.night = Number(value); ui.screens.setup(setup); refocus(`night:${value}`); }
  else if (name === "vow") { const on = !setup.vows.includes(value); setup.vows = on ? [...setup.vows, value] : setup.vows.filter((id) => id !== value); audio.play({ t: on ? "vow" : "ui" }); ui.screens.setup(setup); refocus(`vow:${value}`); }
  else if (name === "omen") { setup.omen = value; ui.screens.setup(setup); refocus(`omen:${value}`); }
  else if (name === "arm") {
    if (levelOf(store.craft[setup.keeper]) < ARM) return;
    store.arms = store.arms.filter((id) => id !== setup.keeper); if (value === "1") store.arms.push(setup.keeper);
    save(store); audio.play({ t: "ui" }); ui.screens.setup(setup); refocus(`arm:${value}`);
  }
  else if (name === "years") ui.screens.years(value);
  else if (name === "box") ui.screens.box();
  else if (name === "start") begin();
  else if (name === "indoors") { if (performance.now() - shownAt > 500 && ended) { shownAt = performance.now(); ended(); } }
  else if (name === "back") { setup.back = value === "1"; ui.screens.setup(setup); refocus(`back:${value}`); }
  else if (name === "practice") { if (!store.keepers.includes(setup.keeper)) setup.keeper = store.keeper; ui.screens.practice(setup); }
  else if (name === "try") { const t = setup.try, [what, id] = value.split("."); if (what === "arm") { const on = !t.weapons.includes(id); if (on && t.weapons.length >= MAX_WEAPONS) return ui.screens.practice(setup, "Five is as many as anybody can carry. Put one down first."); t.weapons = on ? [...t.weapons, id] : t.weapons.filter((w) => w !== id); } else if (what === "how") t.how = Number(id); else if (what === "place") t.place = id; else if (what === "safe") t.safe = !t.safe; else if (what === "who") setup.keeper = id; ui.screens.practice(setup); refocus(`try:${value}`); }
  else if (name === "startpractice") practiceNight();
  else if (name === "home") finish();
  else if (name === "ending") { if (performance.now() - shownAt > 900) choose2(value); }
  else if (name === "up") { setup.up = value === "1"; ui.screens.setup(setup); refocus(`up:${value}`); }
  else if (name === "stay") { if (performance.now() - shownAt > 500) stay(); }
  else if (name === "answer") { if (performance.now() - shownAt < 400) return; if (answer(run, value === "yes")) { flush(); after(); } }
  else if (name === "path") { if (performance.now() - shownAt < 400) return; if (choosePath(run, Number(value))) { flush(); after(); } }
  else if (name === "startdaily") { const n = dailyNight(dayNumber()); begin(n.seed, n.place, n); }
  else if (name === "startweekly") { const n = weeklyNight(weekKey(dayNumber())); begin(n.seed, n.place, n); }
  else if (name === "board") openBoard(Number(value));
  else if (name === "week") openWeek(Number(value));
  else if (name === "install") { if (app.install === "ask") app.ask().then(retitle); else ui.screens.install(); }
  else if (name === "renew") { el.disabled = true; el.textContent = "Loading it"; app.renew(); }
  else if (name === "names") { board.names = someNames(); board.typed = document.getElementById("myname")?.value ?? ""; ui.screens.board(board); }
  else if (name === "rename") { board.naming = true; board.names = someNames(); ui.screens.board(board); document.getElementById("myname")?.focus(); }
  else if (name === "sign") sign(value ?? tidyName(document.getElementById("myname")?.value));
  else if (name === "hush") { store.board.auto = false; save(store); el.disabled = true; el.textContent = "Stopped. You choose each night now"; }
  else if (name === "leave") { if (el.dataset.sure) leave(el); else { el.dataset.sure = "1"; el.textContent = "Press again to delete your name and scores"; } }
  else if (name === "safe") { ui.screens.safe(); }
  else if (["startsafe", "loadwords", "copywords", "savenow", "stopsafe", "forget", "keep", "later"].includes(name)) safe(name, value, el);
  else if (name === "share") share(Number(value));
  else if (name === "picture") picture(value, el);
  else if (["buy", "pack", "kit", "mendkit", "pocket", "pane", "coat", "trail", "counter", "giveback"].includes(name)) trade(name, value, el);
  else if (name === "toggle") { 
    // After Escape in the middle of a night it is wanted but not there, and then a press brings it back.
    const back = value === "full" && !touch && store.settings.full && !document.fullscreenElement && !refused;
    if (!back) store.settings[value] = !store.settings[value];
    shown(value, el); save(store); if (value === "speed") counted();
    if (value === "full" && (!touch || !store.settings.full)) fill(store.settings.full);
  }
  else if (name === "pick") { store.settings[value] = following(value, store.settings[value]); ui.picked(el, value); save(store); if (value === "smooth") askSpeed(); if (value === "graphics") view.grade(); }
  else if (name === "set") { store.settings[value] = Number(el.value); audio.mix(); if (value === "effects" || value === "volume") audio.play({ t: "hit" }); save(store); }
  else if (name === "wipe") { if (el.dataset.sure) { wipe(store); dropNight(); setup.vows = []; setup.keeper = "maud"; setup.night = 0; ui.screens.settings(); } else { el.dataset.sure = "1"; el.textContent = "Press again to erase everything"; } }
  else if (name === "reteach") { store.taught.length = 0; store.settings.hints = true; save(store); el.textContent = "They will be back tonight"; el.disabled = true; }
  else if (name === "carry") ui.screens.carry(toCode(store));
  else if (name.endsWith("code")) carry(name);
  // Asked twice, because it cannot be sewn back.
  else if (name === "unpick") { if (mode === "paused" && run.unpickers > 0) { ui.screens.pause(run, { cutting: value }); refocus(`cut:${value}`); } }
  else if (name === "cut") { if (mode === "paused" && unpick(run, value)) { audio.play({ t: "unpicked" }); keepNight(run); ui.screens.pause(run, { item: 0 }); refocus("item:0"); } }
  else if (["tab", "item", "page"].includes(name)) { if (mode === "paused") { ui.screens.pause(run, { [name]: value }); refocus(`${name}:${value}`); } }
  else if (name === "resume") resume();
  else if (name === "abandon") { if (!el.dataset.sure) { el.dataset.sure = "1"; el.textContent = "Sure? Press again"; return; } run.status = "dead"; run.by = "fever"; finish(); }
  else if (name === "banish") { if (taking || run?.status !== "levelup" || !(run.banishes > 0)) return; banishing = !banishing; ui.screens.levelup(run, banishing); }
  else if (name === "choose" && banishing) {
    if (taking || performance.now() - shownAt < 260 || !canBanish(run.offers[value])) return;
    // It goes up in smoke, and there is another in its place.
    taking = true; ui.take(Number(value), "burnt"); audio.play({ t: "burnt" });
    setTimeout(() => { taking = false; banishing = false; if (run?.status === "levelup" && banish(run, Number(value))) { keepNight(run); shownAt = performance.now(); ui.screens.levelup(run); } }, calmly() ? 60 : 460);
  }
  else if (name === "choose") {
    if (taking || performance.now() - shownAt < 260 || run.status !== "levelup" || !run.offers[value]) return;
    // The card is taken, and the others go back in the dark. Then the night goes on.
    const kind = run.offers[value].kind; taking = true; ui.take(Number(value)); audio.play({ t: "chosen", kind });
    setTimeout(() => { taking = false; if (choose(run, Number(value))) after(); }, calmly() ? 60 : 340);
  }
  else if (name === "reroll") { if (!taking && reroll(run)) { banishing = false; ui.screens.levelup(run); } }
  else if (name === "spin") audio.play({ t: "spin" });
  else if (name === "tick") audio.play({ t: "tick", ...value });
  else if (name === "land") { audio.play({ t: "land", n: value }); buzz([20, 35, [30, 40, 60], [40, 40, 60, 40, 140]][value]); }
  else if (name === "reveal") { if (run?.status !== "reliquary") return; shownAt = performance.now(); if (value !== "landed") act("land", RANKS.indexOf(relics[run.reward.at(-1).id].rarity)); audio.play({ t: "reveal" }); if (run.keep && run.reward[0].kind === "relic") chosen = []; ui.screens.reliquary(run); }
  else if (name === "relics") { if (performance.now() - shownAt < 260 || run?.status !== "reliquary") return; shownAt = performance.now(); chosen = run.keep ? [] : null; ui.screens.relics(run); }
  else if (name === "relic") {
    if (!chosen || performance.now() - shownAt < 260) return;
    const i = Number(value); chosen = chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i];
    audio.play({ t: "ui" });
    if (chosen.length < run.keep) ui.screens.keeping(chosen, run.keep);
    else if (keepRelics(run, chosen)) { chosen = null; after(); }
  }
  // A second press meant for the lid must not throw away the look inside.
  else if (name === "close") { if (performance.now() - shownAt < 260) return; closeReliquary(run); after(); }
}
/** Which of the three boards a score was last sent to. */
const slot = (day) => (isRush(day) ? "rush" : isWeek(day) ? "week" : "sent");
/** The server has the last word on what somebody is called. */
function signed(day, data) {
  if (data.you) Object.assign(store.board, data.you);
  store.board[slot(day)] = day; save(store);
}
/** Takes a name, typed or picked. Somebody already on the board keeps their scores under the new one. */
async function sign(name) {
  const say = (s) => { const at = document.getElementById("namesaid"); if (at) at.textContent = s; }, me = store.board, no = whyNot(name), day = board.day;
  if (no) return say(no);
  if (me.id && me.tag && me.name !== name) {
    say("Changing it.");
    try { const { you } = await rename(me.id, name); if (you) Object.assign(me, you); }
    catch (e) {
      if (e.status === 404) { me.name = name; me.tag = 0; }
      else return say({ 400: "The board would not take that name. Try another.", 403: "Your name was taken down, so it cannot be changed.", 429: "That was too many at once. Wait a minute and try again." }[e.status] ?? "The board cannot be reached. Try again later.");
    }
  } else me.name = name;
  me.id ||= newId(); me.auto = true; save(store); sync();
  if (document.getElementById("board")) openBoard(day, true);
}
async function leave(el) {
  el.disabled = true;
  try { await leaveBoard(store.board.id); store.board = { id: "", name: "", tag: 0, sent: 0, week: 0, rush: 0, auto: false }; save(store); sync(); if (document.getElementById("board")) openBoard(board.day); }
  catch { el.disabled = false; el.textContent = "The board cannot be reached. Try again later"; }
}

/** Keeping the online save and this device the same. It works in the background and never gets in the way of a night. */
let syncing = false, checked = false, clash = null, put = false;
const atTitle = () => mode === "menu" && !!document.querySelector("#screen .title");
function take(theirs, words) {
  const found = fromCode(theirs.save);
  if (!found) return false;
  Object.assign(store, found, { cloud: { words, rev: theirs.rev, at: theirs.at, mark: markOf(theirs.save) } });
  setup.keeper = store.keeper; setup.night = 0; save(store);
  return true;
}
/** Resolves to true once everything here is also there. */
async function sync() {
  const c = store.cloud, words = c.words;
  if (!words || syncing || put || !BOARD) return false;
  syncing = true;
  try {
    let text = toCode(store);
    const same = () => store.cloud.mark === markOf(toCode(store));
    // Once a visit, see whether another device has been further than this one.
    if (!checked) {
      const there = await pull(words).catch((e) => { if (e.status === 404) return null; throw e; });
      if (store.cloud.words !== words) return false;
      if (there && there.rev !== c.rev) {
        if (!atTitle()) return false;
        if (same()) { if (take(there, words)) ui.screens.title(); checked = true; return true; }
        return differ(there, words);
      }
      if (!there) c.mark = "";
      checked = true;
    }
    text = toCode(store);
    if (c.mark === markOf(text)) return true;
    const done = await push(words, text, c.rev);
    if (store.cloud.words !== words) return false;
    if (done.clash) return atTitle() || document.getElementById("safe") ? differ(done, words) : false;
    Object.assign(store.cloud, { rev: done.rev, at: done.at, mark: markOf(text) }); save(store);
    return true;
  } catch { return false; } finally { syncing = false; }
}
function differ(there, words) {
  const found = fromCode(there.save);
  if (!found) return false;
  clash = { there, words }; ui.screens.clash({ here: store, there: found, at: there.at });
  return false;
}
async function safe(name, value, el) {
  const at = (id) => document.getElementById(id), say = (s) => { if (at("kept")) at("kept").textContent = s; }, down = "It cannot be reached right now. Your progress is still safe on this device.";
  const fresh = (words) => { store.cloud = { words, rev: 0, at: 0, mark: "" }; checked = true; };
  if (name === "startsafe") {
    el.disabled = true; say("Saving."); fresh(newWords());
    // The words are only shown once there is something behind them.
    if (await sync()) { if (at("safe")) ui.screens.safe(); } else { store.cloud.words = ""; save(store); el.disabled = false; say(down); }
  } else if (name === "loadwords") {
    const typed = at("mywords").value, words = readWords(typed), odd = wrongWord(typed);
    if (!words) return say(odd ? `"${odd.replace(/[^a-z]/g, "").slice(0, 20)}" is not one of the words. Check the spelling.` : "There should be six words.");
    el.disabled = true; say("Looking.");
    try {
      const there = await pull(words);
      if (!at("safe")) return;
      // An untouched device has nothing to lose, so there is nothing to ask.
      if (store.runs === 0 && !store.stubs) { if (take(there, words)) { checked = true; ui.screens.safe(); say("Your progress is back."); } } else differ(there, words);
    } catch (e) { el.disabled = false; say(e.status === 404 ? "There is nothing saved under those words." : e.status === 429 ? "Too many tries. Wait a minute." : down); }
  } else if (name === "copywords") {
    try { await navigator.clipboard.writeText(store.cloud.words); say("Copied. Put them somewhere safe."); } catch { say("Your browser would not copy them. Write them down."); }
  } else if (name === "savenow") {
    put = false; say("Saving."); const ok = await sync(); if (at("safe")) { ui.screens.safe(); if (!ok) say(down); }
  } else if (name === "stopsafe" || name === "forget") {
    if (!el.dataset.sure) { el.dataset.sure = "1"; el.textContent = name === "forget" ? "Press again to delete it for good" : "Press again. You need the words to come back"; return; }
    if (name === "forget") try { await forget(store.cloud.words); } catch { return say(down); }
    store.cloud = { words: "", rev: 0, at: 0, mark: "" }; save(store); if (at("safe")) ui.screens.safe();
  } else if (name === "keep" && clash) {
    const { there, words } = clash; clash = null; checked = true;
    if (value === "there") take(there, words);
    // Saying which copy is being replaced is what lets it through.
    else { store.cloud = { words, rev: there.rev, at: there.at, mark: "" }; save(store); await sync(); }
    if (at("clash")) ui.screens.title();
  } else if (name === "later") { clash = null; put = true; ui.screens.title(); }
}
/** The names on the board, and yours among them once you have signed it. */
let board = null;
/** A scored night still being played. The board keeps the first score it is given, so an unfinished one must never reach it. */
const outOn = (day) => { const n = nightLeft(); return !!n?.counts && n.day === day && playable(); };
async function openBoard(day, sign = false) {
  const wk = isLong(day), mine = wk ? playedWeekly(store, day) : playedDaily(store, day), out = outOn(day), b = board = { day, out, names: board?.day === day && board.names ? board.names : [...new Set([store.board.name, ...someNames()])].filter(Boolean).slice(0, 3), wait: true };
  ui.screens.board(b);
  try {
    const send = mine && !out && (sign || store.board.auto || store.board[slot(day)] === day);
    b.data = await (send ? sendScore(store.board, mine) : readBoard(day));
    if (send) signed(day, b.data);
  } catch (e) {
    b.error = { 400: `The board would not take that score. It only takes ${isRush(day) ? "this week's Boss Night, and the board itself may not have been updated for it yet" : wk ? "this week's challenge" : "today's night"}.`, 429: "That was too many at once. Wait a minute and try again." }[e.status] ?? "The board cannot be reached. Your score is safe on this device.";
  }
  b.wait = false;
  // They may have gone somewhere else while it was being read.
  if (board === b && document.getElementById("board")) ui.screens.board(b);
}
async function openWeek(day) {
  const b = board = { day, names: board?.day === day ? board.names : null, wait: true };
  ui.screens.week(b);
  try { b.data = await readWeek(day, store.board.id || undefined); }
  catch (e) { b.error = e.status === 429 ? "That was too many at once. Wait a minute and try again." : "The board cannot be reached."; }
  b.wait = false;
  if (board === b && document.getElementById("week")) ui.screens.week(b);
}
/** The result of a daily night, as text to paste anywhere. Phones get their own share sheet. */
async function share(day) {
  const result = isLong(day) ? playedWeekly(store, day) : playedDaily(store, day), note = document.getElementById("shared");
  if (!result) return;
  const words = shareText(result, /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1)/.test(location.hostname) ? location.origin + location.pathname : "");
  const say = (s) => { note.textContent = s; };
  if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ text: words }); return say("Shared."); } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(words); say("Copied. Paste it wherever you like."); }
  catch { const box = document.getElementById("result"); box.hidden = false; box.value = words; box.focus(); box.select(); say("Your browser would not copy it. The text is selected, so copy it yourself."); }
}

/** The picture of the night that has just ended. It is made when it is asked for, then shared, copied or kept, whichever the device can do. */
let shot = null;
async function picture(how, el) {
  const box = document.getElementById("picture"); if (!box || !run) return;
  const say = (s) => { const n = document.getElementById("pictured"); if (n) n.textContent = s; };
  if (!how) {
    el.disabled = true;
    try {
      await Promise.all(["82px 'Pirata One'", "38px Fell", "italic 34px Fell"].map((f) => document.fonts.load(f)));
      const blob = await new Promise((done) => pictureOf(run, sprites, coatOf(store, run.keeper)).toBlob(done, "image/jpeg", 0.92)), file = new File([blob], "tallow.jpg", { type: "image/jpeg" });
      if (!box.isConnected) return;
      if (shot) URL.revokeObjectURL(shot.url);
      shot = { file, url: URL.createObjectURL(blob) };
      const button = (id, name) => `<button data-mat="leather" class="btn" type="button" data-do="picture:${id}">${name}</button>`;
      box.innerHTML = `<img src="${shot.url}" width="1080" height="1350" alt=""><div class="row">${touch && navigator.canShare?.({ files: [file] }) ? button("send", "Share it") : ""}${!touch && window.ClipboardItem && navigator.clipboard?.write ? button("copy", "Copy it") : ""}${button("keep", "Save it")}</div><p id="pictured" role="status"></p>`;
      box.firstElementChild.alt = pictureWords(run); box.hidden = false; el.parentElement.hidden = true; ui.fit();
      box.querySelector("button").focus({ preventScroll: true }); box.scrollIntoView({ block: "nearest" });
    } catch { el.disabled = false; el.textContent = "It could not be drawn. Try again"; }
    return;
  }
  if (!shot) return;
  if (how === "send") { try { await navigator.share({ files: [shot.file] }); say("Shared."); } catch (e) { if (e.name !== "AbortError") say("It could not be shared from here. Save it instead."); } }
  else if (how === "copy") {
    // Only plain PNG can be pasted everywhere.
    const png = createImageBitmap(shot.file).then((m) => { const c = Object.assign(document.createElement("canvas"), { width: m.width, height: m.height }); c.getContext("2d").drawImage(m, 0, 0); return new Promise((done) => c.toBlob(done)); });
    try { await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]); say("Copied. Paste it wherever you like."); } catch { say("Your browser would not copy it. Save it instead."); }
  } else { const a = Object.assign(document.createElement("a"), { href: shot.url, download: "tallow.jpg" }); a.click(); say("Saved with your downloads."); }
}

/** Moving progress between devices, by code or by file. */
let waiting = null;
async function carry(name) {
  const at = (id) => document.getElementById(id), say = (s) => { at("carried").textContent = s; };
  if (name === "copycode") {
    try { await navigator.clipboard.writeText(at("mine").value); say("Copied. Paste it on the other device."); }
    catch { at("mine").focus(); at("mine").select(); say("Your browser would not copy it. The code is selected, so copy it yourself."); }
  } else if (name === "savecode") {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([at("mine").value], { type: "text/plain" })); a.download = "tallow-progress.txt"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); say("Saved as tallow-progress.txt.");
  } else if (name === "pickcode") {
    at("codefile").onchange = async (e) => { const f = e.target.files[0]; if (f && f.size < 20000) { at("theirs").value = (await f.text()).trim(); carry("loadcode"); } else if (f) say("That file is not a Tallow code."); };
    at("codefile").click();
  } else if (name === "loadcode") {
    const code = at("theirs").value.trim(), found = fromCode(code);
    if (!found) { waiting = null; return say(code ? "That code is damaged or incomplete. Copy all of it and try again." : "Paste a code first."); }
    // Loading replaces what is here, so it takes two presses.
    if (waiting !== code) { waiting = code; return say(`This code holds ${found.stubs} stubs, ${found.keepers.length} of ${Object.keys(keepers).length} keepers and ${found.wins} nights finished. It replaces your progress here. Press Load code again to accept.`); }
    waiting = null; Object.assign(store, found); setup.keeper = store.keeper; setup.night = 0;
    const kept = save(store); ui.screens.carry(toCode(store)); say(kept ? "Loaded. Your progress is here now." : "Loaded, but this browser will not keep it after you close the page.");
  }
}
const refocus = (id) => document.querySelector(`[data-do="${id}"]`)?.focus({ preventScroll: true });

let taking = false, banishing = false;
const calmly = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** After a choice: either another choice is waiting, or back to the dark. */
function after() {
  if (run.status === "play") return resume();
  open();
}
function open() {
  mode = "choosing"; chosen = null; banishing = false; shownAt = performance.now(); input.clear(); ui.quiet(); keepNight(run);
  ui.screens[{ levelup: "levelup", bargain: "bargain", path: "path" }[run.status] ?? "chest"](run);
}

/* Turning what the engine reports into sight, sound and words -------------- */
let startled = 0;
const flush = () => { for (const e of run.events) present(e); run.events.length = 0; };
function present(e) {
  view.handle(e, run);
  if (store.settings.hints) guide.hear(e);
  if (e.t === "face" && !store.settings.scares) return audio.play({ t: "scream" }, run);
  audio.play(e, run);
  { const said = text.told(e); if (said) view.note(said, ui.titled()); }
  if (e.t === "take") { const said = text.picked(e, run); if (said) { view.note(said, ui.titled()); buzz(18); } }
  if (BUZZ[e.t]) buzz(BUZZ[e.t]);
  const say = (l, ms) => store.settings.captions && ui.caption(l, ms);
  if (e.t === "face") { const stay = view.showFace(e.kind); ui.quiet(); document.body.classList.add("startled"); clearTimeout(startled); startled = setTimeout(() => document.body.classList.remove("startled"), stay * 1000); buzz(140); }
  else if (e.t === "terror") { ui.quiet(); ui.card([terrors[e.id].name, terrors[e.id].text], 4600); buzz([60, 60, 60]); }
  else if (e.t === "terrorend") { ui.quiet(); if (e.good) ui.caption(text.dreadful.after[e.id], 3000); else if (e.id === "thief") ui.caption(text.dreadful.dropped, 3000); }
  else if (e.t === "unwatched") say("It is moving", 1100);
  else if (e.t === "behind") say(text.dreadful.behind, 4200);
  else if (e.t === "footsteps") say("Footsteps, just behind yours", 3000);
  else if (e.t === "falsedawn") ui.caption(text.dreadful.dawn, 4200);
  else if (e.t === "dusk") say(text.dreadful.dusk, 2600);
  else if (e.t === "stares") say(text.dreadful.stares, 3800);
  else if (e.t === "calling") ui.caption(text.dreadful.calling[e.n % text.dreadful.calling.length], 3600);
  else if (e.t === "voice") ui.caption(text.voices[e.n % text.voices.length], 3400);
  else if (e.t === "whisper") say(`Whispering, ${text.side(e.a)}`);
  else if (e.t === "gutter" && !run.bosses.length && !run.rush) say("The lamp gutters");
  else if (e.t === "lampout") say(text.lampout, 3000);
  else if (e.t === "hunter") { ui.card(text.before.card, 4600); say(`Footsteps, ${text.side(e.a)}`, 3000); }
  else if (e.t === "unhunted") ui.caption(text.before.gone, 3400);
  else if (e.t === "caught") { if (store.settings.scares) view.showFace(); ui.caption(text.before.caught, 3600); buzz(160); }
  else if (e.t === "double") say(text.double.seen, 3400);
  else if (e.t === "undouble") { if (e.near) say(text.double.gone, 2800); }
  else if (e.t === "bound") ui.card([pairs[e.id].full.name, `${pairs[e.id].name}, grown. ${pairs[e.id].full.text}.`], 5200);
  else if (e.t === "pair") ui.card([pairs[e.id].name, `${pairs[e.id].text}.`], 4600);
  else if (e.t === "rest") ui.card(text.rush.rest(e.n, e.of, text.bossCards[e.next][0]), 4600);
  else if (e.t === "elsewhere") e.place === "road" ? ui.card(text.road, 5200) : e.leg ? ui.card(text.nextLeg(places[e.place].name, e.leg === 1), 4400) : ui.caption(places[e.place].name, 3000);
  else if (e.t === "parish") { ui.card(text.parish(e.n), 4600); settle(); if (everywhere(run)) sprites.land("road"); }
  else if (e.t === "jobseen") say(text.errands.seen[e.id], 3800);
  else if (e.t === "job") ui.quiet(), ui.card([jobs[e.id].name, jobs[e.id].text], 4200);
  else if (e.t === "jobdone") { if (!run.daily && !run.week && !run.practice && !store.jobs.includes(e.id)) store.jobs.push(e.id); ui.caption(text.errands.done[e.id], 3400); }
  else if (e.t === "joblost") ui.caption(text.errands.lost[e.id], 3400);
  else if (e.t === "cry") say(text.errands.crying, 2200);
  else if (e.t === "stallmet") ui.quiet(), ui.card([stalls[e.kind].name, stalls[e.kind].text], 5200);
  else if (e.t === "stall") ui.quiet();
  else if (e.t === "stallover") ui.caption(text.stallOver(e.good, e.n, e.kind), 3400);
  else if (e.t === "pallost") ui.caption(text.lost[e.id], 5000);
  else if (e.t === "hush") say("Everything has stopped", 3800);
  else if (e.t === "knock") say(`Three knocks, ${text.side(e.a)}`);
  else if (e.t === "procession") say(`Singing, ${text.side(e.a)}. Do not touch them`, 3800);
  else if (e.t === "snuff") say("It took some of the light");
  else if (e.t === "arrive") ui.card(text.arrivals[e.type]);
  else if (e.t === "box") say(`Something rattles in a box, ${text.side(e.a)}`, 3400);
  else if (e.t === "cursed") say(`Something is scratching at a lid, ${text.side(e.a)}`, 3400);
  else if (e.t === "take" && e.kind === "leaf") ui.caption(`A torn page. ${touch ? "Tap pause" : "Pause"} to read it, or wait until the night is over`, 4600);
  else if (e.t === "take" && e.kind === "unpicker") ui.card(text.unpicker, 5200);
  else if (e.t === "digs" && !run.dugUnder) { run.dugUnder = true; ui.caption("The ground is giving way under you. Move", 2400); }
  else if (e.t === "site") ui.caption(text.siteLines[e.kind], 3000);
  else if (e.t === "hap") ui.card([happenings[e.id].name, happenings[e.id].text], 4200);
  else if (e.t === "called" || e.t === "occupied" || e.t === "refused") ui.caption(text[e.t], 3000);
  else if (e.t === "guards") ui.caption(text.guards[run.kills % text.guards.length], 3000);
  else if (e.t === "elite") ui.caption(e.two ? "Two of them are wearing crowns of candles. Only one has the chest" : "One of them is wearing a crown of candles", 3400);
  else if (e.t === "boss") ui.card(text.bossCards[e.type], 4200);
  else if (e.t === "hatch") { ui.card(text.hatches[e.n - 1], 4600); if (e.n === 1) ui.caption(text.upstairs.hint, 5000); }
  else if (e.t === "opens") ui.caption(text.upstairs.opens, 2800);
  else if (e.t === "rage") ui.caption(text.rages[e.type], 3400);
  else if (e.t === "phase2") ui.caption("She has started to sing with you", 3400);
  else if (e.t === "relight") ui.card(["Relight", "Not yet."]);
  // Taken back, so it is not lying there any more, whatever happens next.
  else if (e.t === "oldlamp") { store.lamp = null; save(store); ui.caption(text.oldlamp.found, 4200); }
  else if (e.t === "dead" || e.t === "won") {
    // Whoever comes home from it has left nobody there.
    if (e.t === "won" && run.counts) store.body = null;
    if (e.t === "dead" && !run.practice) {
      if (deadly.includes(run.by)) store.deaths[run.by] = (store.deaths[run.by] ?? 0) + 1;
      if (run.counts) store.body = leaveBody(run, coatOf(store, run.keeper));
      if (!run.daily && !run.week && !run.climb && !run.last && placeIds.includes(run.place)) store.lamp = { place: run.place, x: Math.round(run.player.x), y: Math.round(run.player.y), relic: kept(run) };
    }
    settle(); if (run.practice) { /* The night that was left is still there. */ } else if (e.t === "dead") dropNight(); else keepNight(run); mode = "ending"; endT = e.t === "won" ? 5 : 2.6; ui.quiet(); }
}

/** Whatever is left of you from the last daily night. */
function haunted(what) {
  if (what === "found") { audio.play({ t: "double" }); ui.caption(text.body.found(weapons[run.body.held[0]]?.name), 3400); }
  else if (what === "speaks") { audio.play({ t: "whisper", a: 0 }); ui.caption(text.body.says[run.daily % text.body.says.length], 4200); }
  else if (what === "goes") audio.play({ t: "undouble" });
}

/** The small number in the corner, for whoever wants to know. */
const meter = document.getElementById("speed"), tally = { ms: 0, n: 0 };
const counted = () => { meter.hidden = !store.settings.speed; tally.ms = tally.n = 0; };
function count(ms) {
  tally.ms += ms; if (++tally.n < 10 || tally.ms < 500) return;
  const screen = globalThis.tallowSpeed?.now(); meter.textContent = `${Math.round((tally.n * 1000) / tally.ms)}${screen ? ` of ${screen}` : ""}`;
  tally.ms = tally.n = 0;
}
/** The app can ask the phone for a faster screen, or a slower one. A browser decides that for itself. */
const askSpeed = () => { globalThis.tallowSpeed?.ask(store.settings.smooth === "full"); view.again(); };
counted(); askSpeed();

let polled = 0;
function frame(now) {
  requestAnimationFrame(frame);
  pad.poll(now, Math.min(0.1, (now - polled) / 1000)); polled = now;
  // Nobody needs the night behind a menu at full speed, and a phone gets hot drawing it.
  const calm = touch && ["menu", "paused", "choosing"].includes(mode), gap = calm ? 1000 / 30 : store.settings.smooth === "save" ? 1000 / 60 : 0;
  if (gap && skips(now - last, gap)) return;
  const raw = Math.min(250, now - last); last = now;
  const dt = Math.min(0.1, raw / 1000);
  if (mode === "play") {
    left += dt * speed;
    let n = 0;
    while (left >= STEP && mode === "play" && n++ < 6 * speed) {
      left -= STEP;
      if (bot && (botN++ % 6 === 0 || !botMove)) botMove = bot.botInput(run);
      step(run, STEP, bot ? botMove : steer());
      if (run.events.length) flush();
      if (run.body) haunted(wakeBody(run, STEP));
      if (["levelup", "reliquary", "bargain", "path"].includes(run.status)) { if (bot) while (bot.botAnswer(run)); else open(); }
    }
    if (left > STEP * 6) left = 0; // a stall is not paid back as a burst
    ui.hint(store.settings.hints && mode === "play" ? guide.step(run, dt, { touch, map: store.settings.map, pad: pad.on ? pad.names : null }) : null, guide.current === "skill");
    if (mode === "play") input.rest();
    ui.hud(run); vitals(run, now / 1000, dt); minimap(run, now / 1000, dt);
    view.pace(raw, gap); if (store.settings.speed) count(raw);
    // In case the page is closed without a word, as phones do.
    if ((sinceKept += dt) > (run.counts ? 2 : 5) && mode === "play") { sinceKept = 0; keepNight(run); }
  } else if (mode === "ready" && (endT -= dt) <= 0) { if (run.status === "play") mode = "play"; else open(); }
  else if (mode === "ending" && (endT -= dt) <= 0) run.status === "won" ? atDawn() : finish();
  const shown = run && mode !== "menu" ? run : run ?? scene;
  view.draw(shown, left / STEP, dt);
  audio.update(run, dt, mode === "play" || mode === "choosing");
}

addEventListener("resize", () => { view.resize(); ui.fit(); });
addEventListener("pointerdown", () => audio.start());
document.getElementById("pause").addEventListener("click", pause);
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "Escape" || e.code === "KeyP") { if (mode === "play") pause(); else if (mode === "paused") resume(); }
  else if (mode === "choosing" && /^(Digit|Numpad)[1-3]$/.test(e.code) && run.status === "levelup") act("choose", Number(e.code.at(-1)) - 1);
  else if (mode === "choosing" && /^(Digit|Numpad)[1-3]$/.test(e.code) && run.status === "reliquary" && chosen) act("relic", Number(e.code.at(-1)) - 1);
  else if (mode === "choosing" && /^(Digit|Numpad)[123]$/.test(e.code) && run.status === "path") act("path", Number(e.code.at(-1)) - 1);
  else if (mode === "choosing" && e.code === "KeyR" && run.status === "levelup") act("reroll");
  else if (mode === "choosing" && e.code === "KeyB" && run.status === "levelup") act("banish");
});
// Space is the skill in play, so one pressed late must not take whatever a chest or a level has just offered.
for (const t of ["keydown", "keyup"]) addEventListener(t, (e) => { if (e.code === "Space" && mode === "choosing" && performance.now() - shownAt < 700) { e.preventDefault(); e.stopPropagation(); } }, true);
// Look away and the night waits for you.
const away = () => { if (!dev) pause(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) { away(); audio.suspend(); } else audio.resume(); });
addEventListener("blur", away);

// The menus are measured and cut to fit, so the lettering has to be here first.
await Promise.race([Promise.all([publishTextures(), ...['20px "Pirata One"', '20px "Fell"', 'italic 20px "Fell"'].map((f) => document.fonts.load(f))]).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
ui.screens.warning();
audio.prepare(); ready?.warm();
/** Something about the app has changed. Before anybody has begun, a new version can simply be loaded. */
function retitle() { if (atTitle()) ui.screens.title(); }
startApp(() => { if (app.update && document.querySelector('[data-do="accept"]')) app.renew(); else retitle(); });
requestAnimationFrame((t) => { last = t; frame(t); });

// ?dev exposes an autopilot and time controls for testing. See the README.
if (dev) import("./engine/bot.js").then((b) => {
  window.tallow = { sprites,
    store, view, audio, ui, setup, get run() { return run; }, get mode() { return mode; }, begin,
    bot: (on = true) => { bot = on ? b : null; }, speed: (n) => { speed = n; }, scare: (kind) => present({ t: "face", kind }), present,
    /** Runs the night forward to t seconds without drawing it. */
    skip(t) { while (run.status !== "dead" && run.status !== "won" && run.t < t) { if (run.status !== "play") b.botAnswer(run); else step(run, STEP, b.botInput(run)); run.events.length = 0; } if (run.status === "dead" || run.status === "won") { mode = "ending"; endT = 1; } return [run.status, run.t]; },
  };
});
