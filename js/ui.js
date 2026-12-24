/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Menus and heads-up display. Plain DOM; the game itself never waits on it. */
import { weaponStats, lookOf, waitsFor } from "./engine/upgrades.js";
import { weapons, evolutions, charms, keepers, omens, nights, chandlery, shelves, wares, kit, KIT_TOP, kitCost, takesOf, POCKET, panes, coats, trails, tell, NO_REACH, spentOn, upgradeCost, NIGHT_LENGTH, MAX_LEVEL, second, secondText, PATH_LEVEL, lastOf } from "./engine/data.js";
import { STEPS, TOP, ARM, rewards, levelOf, armOf, coatOf, pathsOf, turnedInto } from "./engine/craft.js";
import { BOXES, ROW, UNDER, MORE, along, waitingToday } from "./box.js";
import { notes } from "./years.js";
import { boons } from "./engine/boons.js";
import { pairs, pairOf, partnerOf } from "./engine/pairs.js";
import { RANKS as SKILL, rankOf, bonusOf } from "./engine/mastery.js";
import { pals, palIds, palRank, learns, HOMES } from "./engine/pals.js";
import { jobs } from "./engine/jobs.js";
import { everywhere } from "./engine/journey.js";
import { homeOf, RUSH_BOSSES } from "./engine/bossnight.js";
import { relics, rarities, RANKS, passingBy } from "./engine/relics.js";
import { places, placeIds } from "./engine/places.js";
import { app } from "./app.js";
import { dayNumber, weekStart, dateOf, dailyNight, playedDaily, hoursLeft, weekKey, weekDays, weeklyNight, playedWeekly, isWeek, isRush, isLong, rushKey, rushNight, rushKeepers, weekNumber, greatOnes, PRIZE } from "./daily.js";
import { BOARD } from "./board.js";
import { crestOf, withTag, LONGEST } from "./names.js";
import { homecomings } from "./homes.js";
import { pages, TOTAL, REWARD, foundIn, foundAll } from "./register.js";
import { goals, goalIds, goalFor, giftName, nearly, way, wayUp, summitIds } from "./goals.js";
import { happenings } from "./engine/happenings.js";
import { terrors } from "./engine/terrors.js";
import { siteKinds } from "./engine/sites.js";
import { stubsEarned, canBanish } from "./engine/world.js";
import { story } from "./story.js";
import { LAST, lying } from "./engine/leaves.js";
import { icon } from "./icons.js";
import { dress, drawWordmark } from "./render/materials.js";
import { drawShop, drawVisitor, SHOPGLASS, shopFlames, shopEye, SHOP } from "./render/shop.js";
import { vows, vowPay } from "./engine/vows.js";
import * as text from "./text.js";
import { waiting } from "./left.js";
import { VERSION } from "./version.js";
import { mark, year } from "./render/maker.js";
import { news } from "./news.js";

const $ = (id) => document.getElementById(id);
export const clock = (s) => { const v = Math.max(0, Math.ceil(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`; };

/** Pirata One draws 0 with a bar through it, so 180 reads as 188. Its capital O is a clean zero. */
const zero = (n) => String(n).replaceAll("0", "O");
const num = (n) => `<span role="img" aria-label="${n}">${zero(n)}</span>`;

/** What the numbers of a weapon are called. In order of how much anybody cares. */
const tidy = (n) => (n >= 10 ? Math.round(n) : Math.round(n * 100) / 100);
/** How far along something is. `next` marks the part that is about to be filled; gold is for what has evolved. */
const bar = (n, { next = false, gold = false } = {}) => `<i class="bar${gold ? " gilt" : ""}" role="img" aria-label="${n} of ${MAX_LEVEL}${next ? ", and this fills the next" : ""}">${Array.from({ length: MAX_LEVEL }, (_, i) => `<u${i < n ? ' class="on"' : next && i === n ? ' class="next"' : ""}></u>`).join("")}</i>`;
const barOf = (w) => (w.evolved ? bar(w.level - MAX_LEVEL, { gold: true }) : bar(w.level));
/** The weapon itself, as it looks with this much of the bar filled. */
const armArt = (...a) => art(...a);
const art = (id, level, evolved, cls = "") => `<canvas class="icon art ${cls}" data-fig="arm:${id}.${lookOf(level, evolved)}"></canvas>`;
/** The name of the last step a weapon took, and of the one after it. */
const stepOf = (w, n) => (n <= 1 ? null : n <= MAX_LEVEL ? weapons[w.id].up[n - 1] : [second[n - MAX_LEVEL - 1]?.name, second[n - MAX_LEVEL - 1] && secondText(weapons[w.id].evo, n - MAX_LEVEL - 1)]);

const FACTS = { dmg: ["Damage"], dps: ["Damage a second"], count: ["How many"], cd: ["Attacks every", "s"], reach: ["Reach"], radius: ["Reach"], len: ["Reach"], hops: ["Enemies hit"], burn: ["Burns, a second"], bleed: ["Bleeds, a second"], pierce: ["Goes through"], hold: ["Holds for", "s"], bites: ["Bites"] };
const factsOf = (now, was) => Object.entries(FACTS).filter(([k]) => now[k] !== undefined && now[k] < 1000 && (was ? now[k] !== was[k] : now[k] > (k === "count" || k === "bites" ? 1 : 0))).map(([k, [name, unit = ""]]) => `${name} ${was && was[k] !== undefined ? `${tidy(was[k])}${unit} → ` : ""}<strong>${tidy(now[k])}${unit}</strong>`);
const listed = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
/** Longer reach is worth nothing to somebody who only throws nails, so say which of theirs it helps. */
const helps = (id, run) => { if (!["rope", "ear", "veil"].includes(id) || !run) return ""; const mine = run.weapons.filter((w) => !NO_REACH.includes(w.id)).map((w) => weapons[w.id].name); return mine.length ? both(`Helps your ${listed(mine)}.`, `Helps ${mine.length === run.weapons.length ? "all" : mine.length} of your weapons.`) : "None of the weapons you carry gain from this yet."; };
/** What carrying `n` of something comes to. */
const comesTo = (line, n) => tell(line, n) + (n > 1 && !line.includes("{") ? ". Each one adds to it" : "");

/** What a new weapon would make together with one that is already carried: both of them tied together, a name, and what it does. */
function duoOf(id, run, grows = false) {
  const mine = run.weapons.find((x) => x.id === partnerOf(id)); if (!mine || (grows && !mine.evolved)) return "";
  // One that is about to evolve only says so when the other half has, since that is when the pair grows.
  const p = grows ? pairs[pairOf(id)].full : pairs[pairOf(id)];
  return `<span class="duo"><span class="tied" aria-hidden="true">${art(mine.id, mine.level, mine.evolved)}${grows ? art(id, MAX_LEVEL, true) : art(id, 1, null)}</span><span><em>${grows ? `${pairs[pairOf(id)].name} grows into` : `Pairs with your ${weapons[mine.id].name}`}</em><strong>${p.name}</strong>${p.text}.</span></span>`;
}

/** What sort of thing a card is, in a word or two, for the ribbon across the top of it. */
const KIND = { weapon: ["arm", "New weapon"], arm2: ["better", "Weapon upgrade"], charm: ["charm", "New charm"], charm2: ["charm", "Charm upgrade"], evolve: ["evolve", "Evolution"], gift: ["gift", "Gift"] };
const kindOf = (o) => KIND[o.kind === "weapon" && o.level > 1 ? "arm2" : o.kind === "charm" && o.level > 1 ? "charm2" : o.kind];

export function describe(offer, run) {
  if (offer.kind === "evolve") { const e = evolutions[weapons[offer.id].evo]; return { icon: offer.id, art: art(offer.id, MAX_LEVEL, true), bar: bar(MAX_LEVEL, { gold: true }), name: e.name, step: `${weapons[offer.id].name} evolves`, body: e.blurb, duo: run ? duoOf(offer.id, run, true) : "", gold: true }; }
  if (offer.kind === "weapon") {
    const w = weapons[offer.id], n = offer.level, gilt = n > MAX_LEVEL, has = run?.charms.some((c) => c.id === w.charm), me = { id: offer.id, evolved: gilt ? w.evo : null };
    const [step, body] = stepOf({ id: offer.id }, n) ?? ["New weapon", w.blurb];
    return {
      icon: offer.id, art: art(offer.id, n, gilt), name: gilt ? evolutions[w.evo].name : w.name, step, body, bar: bar((gilt ? n - MAX_LEVEL : n) - 1, { next: true, gold: gilt }),
      // Only said when the other half is already being carried, since that is when it matters.
      duo: n === 1 && run ? duoOf(offer.id, run) : "",
      more: n > 1 ? factsOf(weaponStats({ ...me, level: n }), weaponStats({ ...me, level: n - 1 })).slice(0, 3).map((x) => `<i>${x}</i>`).join("") : "",
      pair: gilt ? "" : both(`Fill the bar and carry ${charmed(w.charm)}${has ? " (you have it)" : ""} to evolve it into ${armed(offer.id, w.evo)}`, `Evolves with ${charmed(w.charm)}${has ? ", which you have" : ""}`),
    };
  }
  if (offer.kind === "relic") { const r = relics[offer.id], have = run?.relics.find((x) => x.id === offer.id)?.n ?? 0; return { icon: offer.id, name: r.name + (offer.n > 1 ? `, two of them` : ""), step: `${rarities[r.rarity].name} relic${run?.keep ? (have ? `. You have ${have}` : "") : have > offer.n ? `. You now have ${have}` : ""}`, body: tell(r.text, offer.n), more: helps(offer.id, run), rarity: r.rarity }; }
  if (offer.kind === "charm") {
    const c = charms[offer.id], [arm, d] = Object.entries(weapons).find(([, x]) => x.charm === offer.id) ?? [], w = d && { ...d, id: arm };
    return { icon: offer.id, name: c.name, bar: bar(offer.level - 1, { next: true }), step: offer.level > 1 ? "Stronger" : "New charm", body: tell(c.text, offer.level, offer.level - 1), more: helps(offer.id, run), pair: run?.weapons.some((x) => waitsFor(run, x) === offer.id) ? both(`The bar on your ${armed(w.id, null, MAX_LEVEL)} is full. This is all it needs to evolve into ${armed(w.id, w.evo)}`, `Turns your ${armed(w.id, null, MAX_LEVEL)} into ${armed(w.id, w.evo)}`) : w ? both(`Evolves ${armed(w.id)}${run?.weapons.some((x) => x.id === arm) ? " (you have it)" : ""} into ${armed(w.id, w.evo)} once its bar is full`, `Evolves ${armed(w.id)}${run?.weapons.some((x) => x.id === arm) ? ", which you have" : ""}`) : "" };
  }
  return { broth: { icon: "broth", name: "Bone Broth", step: "Gift", body: "Restores 40 health" }, oil: { icon: "oil", name: "Lamp Oil", step: "Gift", body: "Fills the lamp" }, stubs: { icon: "stubs", name: "Candle Stubs", step: "Gift", body: "5 stubs for the Chandlery" } }[offer.id];
}

/** The square of a drawing that has something in it. */
export function closeUp(img) {
  const { width: W, height: H } = img, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, W, H).data; let l = W, t = H, r = 0, b = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  const size = Math.max(r - l, b - t, W * 0.42) * 1.04;
  return [(l + r - size) / 2, (t + b - size) / 2, size];
}

/** A small picture of a thing in front of its name, so that it can be known at a glance. */
const charmed = (id) => `<span class="named">${icon(id)}${charms[id].name}</span>`;
const armed = (id, evolved = null, level = evolved ? MAX_LEVEL : 1) => `<span class="named">${art(id, level, evolved)}${evolved ? evolutions[evolved].name : weapons[id].name}</span>`;

/** The same thing said twice, for a wide screen and for a narrow one. */
const both = (long, short) => `<span class="full-text">${long}</span><span class="short-text">${short}</span>`;

/** The night that is waiting, in a line. */
const about = (n) => n.week && isRush(n.week) ? `Boss Night, level ${n.level}` : `${n.week ? `Weekly challenge ${weekNumber(n.week)}, ` : n.day ? `Daily night ${n.day}, ` : ""}${places[n.place].name}, ${n.status === "won" ? "at dawn" : n.endless ? `${clock(n.t - n.dawnAt)} after dawn` : `${clock(Math.max(0, NIGHT_LENGTH - n.t))} until dawn`}, level ${n.level}`;
export function createUi({ store, sprites, act }) {
  const screen = $("screen");
  let capTimer = 0, cardTimer = 0, kitKey = "", lidTimer = 0, spin = 0;

  /** Buttons carry data-do="action:value"; one listener handles all of them. */
  screen.addEventListener("click", (e) => {
    const b = e.target.closest("[data-do]");
    if (!b || b.disabled) return;
    const [name, value] = b.dataset.do.split(":");
    act(name, value, b);
  });
  screen.addEventListener("input", (e) => { if (e.target.dataset.set) act("set", e.target.dataset.set, e.target); });

  const leaf = (id) => `<article class="leaf"><h3>${story[id][0]}</h3>${story[id][1].split("\n\n").map((p) => `<p>${p}</p>`).join("")}</article>`;
  /** Where a page that has not been found is. */
  const where = (id) => { const [, at] = id.split("-"); return id === LAST ? "One is left, and it only turns up at dawn, when you have read the rest." : text.bossCards[at] ? `${text.bossCards[at][0]} is carrying it.` : `${lying(at).filter((x) => !store.seen[x]).length} still lying somewhere in ${places[at].name.replace(/^The/, "the")}.`; };
  /** Said before a new night is started over one that was left. */
  const ends = () => { const n = waiting(); return n ? `<p class="soft">You left a night unfinished (${about(n)}). Lighting the lamp ends it${n.counts ? ", and its score stands" : ""}. You keep what it earned.</p>` : ""; };
  let shown = null;
  /** With a `key`, drawing the same screen again leaves it scrolled to where it was. */
  function show(html, { mode = "veil", focus = "[data-first]", key = null } = {}) {
    const at = key && key === shown ? screen.scrollTop : 0; shown = key;
    clearTimeout(lidTimer); spin++;
    screen.className = `on ${mode}`;
    screen.innerHTML = html;
    screen.scrollTop = at;
    for (const c of screen.querySelectorAll("canvas[data-fig]")) paint(c);
    dress(screen);
    // A card that has the focus stands up, so none of them gets it until somebody asks. A controller has to start somewhere.
    const first = at ? null : screen.querySelector(focus);
    (first?.matches(".pick") && !document.body.classList.contains("pad") ? screen : first)?.focus({ preventScroll: true });
    screen.scrollTop = at;
  }
  const hide = () => { shown = null; clearTimeout(lidTimer); spin++; screen.className = ""; screen.innerHTML = ""; };
  function paint(c) {
    const [set, id] = c.dataset.fig.split(":"), s = set === "arm" ? sprites.arm(id.split(".")[0], Number(id.split(".")[1])) : set === "props" ? sprites.land(id.split(".")[0]).props[id.split(".")[1]] : set === "keepers" ? sprites.dressed(id, coatOf(store, id)) : set === "coat" ? sprites.fitting(store.keeper, id) : sprites[set][id];
    const img = s.frames?.[0] ?? s.img;
    if (set === "arm") {
      // Brought close, since an ember is small and a wheel is not.
      const [x, y, d] = (s.close ??= closeUp(img)); c.width = c.height = 220;
      return c.getContext("2d").drawImage(img, x, y, d, d, 0, 0, 220, 220);
    }
    c.width = img.width; c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
  }
  const stubs = (n) => `<span class="stubs">${icon("stubs")} ${n}</span>`;
  const toggle = (key, label, note) => `<div class="set"><span>${label}${note ? `<small>${note}</small>` : ""}</span><button class="toggle" type="button" aria-pressed="${store.settings[key]}" aria-label="${label}" data-do="toggle:${key}">${store.settings[key] ? "On" : "Off"}</button></div>`;
  const WORDS = { dynamic: "Dynamic", locked: "Locked", auto: "Auto", low: "Low", medium: "Medium", high: "High", full: "Full", save: "Save battery" };
  /** One that goes through a few words, a press at a time. */
  const pick = (key, label, note) => `<div class="set"><span>${label}<small>${note}</small></span><button class="toggle word" type="button" aria-pressed="true" aria-label="${label}, ${WORDS[store.settings[key]]}" data-do="pick:${key}">${WORDS[store.settings[key]]}</button></div>`;
  const slider = (key, label, note) => `<label class="set"><span>${label}${note ? `<small>${note}</small>` : ""}</span><input type="range" min="0" max="1" step="0.05" value="${store.settings[key]}" data-set="${key}"></label>`;
  const thumb = matchMedia("(pointer: coarse)").matches;
  const controlRows = () => (thumb ? pick("stick", "Joystick", "Dynamic appears where you press. Locked stays in the corner") + toggle("lefty", "Swap sides", "Skill button on the left, joystick on the right") : "") + (document.fullscreenEnabled ? toggle("full", "Full screen", thumb ? "Fills the screen while you play" : "Fills the whole screen. Escape leaves it") : "") + ((thumb && navigator.vibrate) || document.body.classList.contains("pad") ? toggle("buzz", "Vibration", "A short buzz when you are hurt or grow stronger") : "");
  const soundRows = () => slider("volume", "Volume") + slider("ambience", "Ambience", "Drones, wind, voices") + slider("effects", "Effects", "Weapons, knocks, footfalls") + toggle("captions", "Captions", "Describes sounds and where they come from");
  const drawRows = () => pick("graphics", "Graphics", "Auto finds what your screen can keep up with. Low is for slower phones. The night is just as hard") + (thumb ? pick("smooth", "Smoothness", "Full uses the fastest speed your screen has. Save battery stops at 60 a second") : "") + toggle("speed", "Show speed", "How many times a second the screen is drawn");
  const sightRows = () => slider("shake", "Screen shake") + toggle("flashes", "Flashes and flicker", "Off keeps the lamp steady and softens hits") + toggle("scares", "Jump scares", "Off replaces them with a distant sound") + toggle("spin", "Chest spin", "Off opens chests straight away") + toggle("hints", "Hints", "Explains things the first time you meet them") + toggle("map", "Map", "Shows the dead, chests and supplies around you");
  const settingRows = () => controlRows() + soundRows() + drawRows() + sightRows();
  const onGround = () => `<div class="ground">${Object.entries(text.pickups).map(([id, [name, line]]) => `<div ${boons[id] ? `style="--c:${boons[id].rgb}"` : ""}><canvas data-fig="items:${id}"></canvas><p><b>${zero(name)}</b><span class="long">${line}</span><span class="short">${text.inShort[id]}</span></p></div>`).join("")}</div>`;

  /** What there is to press under a charm, for somebody carrying an unpicker. Asked twice, and it says what would be lost. */
  function cutOut(run, c, mine) {
    if (!(run.unpickers > 0)) return "";
    if (cutting !== c.id) return `<button data-mat="skin" class="btn cut" type="button" data-do="unpick:${c.id}">Cut it out (${num(run.unpickers)})</button>`;
    const lost = mine?.evolved ? `${evolutions[mine.evolved].name} stays evolved.` : mine ? `<strong>${weapons[mine.id].name} still needs this to evolve.</strong>` : "";
    return `<p class="warn">All ${c.level > 1 ? `${zero(c.level)} levels of it are` : "of it is"} lost, and the pocket is empty again. ${lost}</p><div class="row"><button data-mat="skin" class="btn cut" type="button" data-do="cut:${c.id}">Cut it out</button><button class="btn bare" type="button" data-do="item:${item}">Leave it</button></div>`;
  }
  /** Everything carried, as a row of marks with one of them explained. */
  function bag(run) {
    const k = keepers[run.keeper], ways = turnedInto(run), turned = ways.length ? { name: ways.map((p) => p.name).join(", and "), text: ways.map((p) => p.text).join(". ") } : null;
    return [
      ...run.weapons.map((w) => {
        const d = weapons[w.id], e = evolutions[w.evolved], next = stepOf(w, w.level + 1), taken = d.up.slice(1, Math.min(w.level, MAX_LEVEL)).map((x) => x[0]).concat(second.slice(0, Math.max(0, w.level - MAX_LEVEL)).map((x) => x.name));
        return {
          icon: w.id, art: art(w.id, w.level, w.evolved), bar: barOf(w), cls: e ? "done" : "", name: (e ?? d).name, kind: e ? "Evolved weapon" : "Weapon", line: (e ?? d).blurb,
          more: [taken.length ? `Has ${listed(taken)}` : "", next?.[0] && (e || w.level < MAX_LEVEL) ? `<strong>Next, ${next[0]}.</strong> ${next[1]}` : "", `${Math.round(w.dealt).toLocaleString("en")} damage done tonight${w.rank ? `. ${SKILL[w.rank - 1].name}: hits ${Math.round(bonusOf(w.rank) * 100)}% harder` : ""}`, ((id) => run.bound.includes(id) ? `<strong>${pairs[id].full.name}.</strong> ${pairs[id].full.text}` : run.pairs.includes(id) ? `<strong>${pairs[id].name}.</strong> ${pairs[id].text}. Evolve both and it grows into ${pairs[id].full.name}` : `Goes with ${weapons[partnerOf(w.id)].name}`)(pairOf(w.id)), e ? "" : waitsFor(run, w) ? `<strong>The bar is full. It still needs ${charms[d.charm].name}</strong> to evolve into ${evolutions[d.evo].name}. Look for it when you level up` : w.level >= MAX_LEVEL ? `<strong>Ready to evolve</strong> into ${evolutions[d.evo].name}. Look for it when you level up, or open a reliquary` : `Fill the bar and carry ${charms[d.charm].name}${run.charms.some((c) => c.id === d.charm) ? " (you have it)" : ""} to evolve it into ${evolutions[d.evo].name}`],
        };
      }),
      ...(run.pal && run.pal.state !== "lost" ? [{ icon: "", art: `<canvas class="icon art" data-fig="pals:${run.pal.id}"></canvas>`, name: pals[run.pal.id].name, kind: "Your companion", line: `${pals[run.pal.id].text}.`, more: [...learns[run.pal.id].slice(0, run.pal.rank ?? 0), "If your companion goes down, stand close by for a moment to help"] }] : []),
      { icon: k.skill.id, cls: "skill", name: k.skill.name, kind: `Your skill, ready every ${Math.round(k.skill.cd * Math.max(0.4, 1 - run.stats.quick))} seconds`, line: `${k.skill.text}.`, more: turned ? [`<strong>${turned.name}.</strong> ${turned.text}`] : [] },
      ...run.charms.map((c) => { const w = Object.values(weapons).find((x) => x.charm === c.id), mine = run.weapons.find((x) => weapons[x.id].charm === c.id); return { extra: cutOut(run, c, mine), icon: c.id, bar: bar(c.level), name: charms[c.id].name, kind: "Charm", line: `${comesTo(charms[c.id].text, c.level)}.`, more: [helps(c.id, run), mine?.evolved ? `It has already turned ${w.name} into ${evolutions[w.evo].name}, and that is for good` : w ? `Evolves ${w.name} into ${evolutions[w.evo].name} once its bar is full` : ""] }; }),
      ...run.vows.map((id) => ({ icon: vows[id].icon, name: vows[id].name, kind: "A vow you swore", line: `${vows[id].text}.`, more: [] })),
      ...[...run.relics].sort((a, b) => RANKS.indexOf(relics[b.id].rarity) - RANKS.indexOf(relics[a.id].rarity)).map((r) => { const d = relics[r.id]; return { icon: r.id, badge: r.n > 1 ? `×${r.n}` : "", rarity: d.rarity, name: d.name, kind: `${rarities[d.rarity].name} relic`, line: `${comesTo(d.text, r.n)}.`, more: [d.cost ?? "", helps(r.id, run)] }; }),
    ];
  }
  /** Every weapon, the charm it wants, what comes of it, and who it pairs with. What you carry comes first, then what would go with it. */
  function evolving(run) {
    const has = (id) => run.weapons.find((w) => w.id === id), tick = (yes, line) => `<span class="${yes ? "got" : "want"}">${line}</span>`;
    const near = (id) => (has(id) ? 4 : 0) + (has(partnerOf(id)) ? 2 : 0) + (run.charms.some((c) => c.id === weapons[id].charm) ? 1 : 0);
    return `<div class="evos">${Object.keys(weapons).sort((a, b) => near(b) - near(a)).map((id) => {
      const d = weapons[id], w = has(id), e = evolutions[d.evo], c = charms[d.charm], p = pairs[pairOf(id)], mate = partnerOf(id), other = has(mate), charm = run.charms.some((x) => x.id === d.charm), locked = c.lock && !run.unlocked.includes(d.charm);
      return `<div class="${w ? "mine" : ""}"><span class="grows">${armArt(id, w && !w.evolved ? w.level : 1, null)}<i aria-hidden="true"></i>${armArt(id, MAX_LEVEL, d.evo)}</span><p><b>${d.name}</b><strong>${w?.evolved ? "Has become" : "Becomes"} ${e.name}</strong>${w?.evolved ? "" : `${tick(w?.level >= MAX_LEVEL, w ? (w.level >= MAX_LEVEL ? "Bar full" : `Fill its bar (${zero(w.level)} of ${MAX_LEVEL})`) : "Take it, and fill its bar")}${tick(charm, `${icon(d.charm)}${charm ? `You have ${c.name}` : locked ? `Needs ${c.name}, still locked` : `Needs ${c.name}`}`)}`}${tick(other && w, `Pairs with ${weapons[mate].name} to make ${p.name}`)}</p></div>`;
    }).join("")}</div>`;
  }
  let tab = "items", item = 0, page = 0, cutting = null;
  const panels = {
    items(run) {
      const all = bag(run), x = all[item] ?? all[0];
      return `<div class="bag ${all.length > 28 ? "full" : ""}"><div class="marks2">${all.map((o, i) => `<button type="button" class="${o.cls ?? ""}" ${o.rarity ? `data-rarity="${o.rarity}"` : ""} aria-pressed="${o === x}" aria-label="${o.name}" data-do="item:${i}">${o.art ?? icon(o.icon)}${o.bar ?? ""}${o.badge ? `<b>${zero(o.badge)}</b>` : ""}</button>`).join("")}</div><div class="about" role="status" ${x.rarity ? `data-rarity="${x.rarity}"` : ""}><h2>${x.name}</h2><small>${x.kind}</small><p>${x.line}</p>${x.more.filter(Boolean).map((l) => `<p class="soft">${l}${/[.!?>]$/.test(l) ? "" : "."}</p>`).join("")}${x.extra ?? ""}</div></div>`;
    },
    pickups: () => onGround(),
    evolve: (run) => evolving(run),
    pages: (run) => `${run.read.length > 1 ? `<div class="leaves2">${run.read.map((id, i) => `<button class="tab" type="button" aria-pressed="${i === page}" data-do="page:${i}">Page ${i + 1}</button>`).join("")}</div>` : ""}${leaf(run.read[page] ?? run.read[0])}`,
    sound: () => `<div class="sets">${soundRows()}</div>`,
    options: () => `<div class="sets">${controlRows()}${drawRows()}${sightRows()}</div>`,
  };

  const percent = (n) => `${zero(Math.round(n * 100))}%`, sworeLine = (list) => list.map((id) => vows[id]?.name).filter(Boolean).join(", ");
  let counter = "shelves", shelf = "dead";
  /** How many of the two ways it can end up there have been seen. */
  const tops = () => summitIds.filter((id) => store.endings.includes(id)).length;
  /** How well the two of you know each other, and what comes of that. */
  const friendly = (id, nights = store.friends[id] ?? 0) => { const r = palRank(nights), next = HOMES[r]; return `<span class="pips" role="img" aria-label="${r} of ${HOMES.length}">${"<i class=got></i>".repeat(r)}${"<i></i>".repeat(HOMES.length - r)}</span>${learns[id].slice(0, r).map((l) => `<span>${l}.</span>`).join("")}${next ? `<small>${zero(next - nights)} more ${next - nights === 1 ? "night" : "nights"} home together: ${learns[id][r].replace(/^(He|She|Whatever|Every|You|Your)/, (w) => w.toLowerCase())}.</small>` : ""}`; };
  /** The way up, or how much of it is still missing. Nothing is said about it before the first dawn. */
  function where2(s) {
    const w = way(store), [d, of, n, all] = [w.dawns, w.of, w.pages, w.all].map(num);
    if (!store.wins && !w.dawns) return "";
    if (!wayUp(store)) return `<p class="soft ladder">There is a ladder inside the works chimney, and it is locked. Somebody would have to see the dawn in the Churchyard, the Sunken Fen and the Rendering House (${d} of ${of}) and find every torn page (${n} of ${all}).</p>`;
    return `<h2>Where to?</h2><div class="picks two"><button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${!s.up}" data-do="up:0"><b>Out into the parish</b><small>The Churchyard, the Sunken Fen, the Rendering House, the Board School or the Martinmas Fair. You will know when you get there.</small></button><button data-mat="skin" data-nails="2" class="pick gold" type="button" aria-pressed="${!!s.up}" data-do="up:1"><b>Up the chimney</b><small>${tops() ? `You have been to the top. ${tops() < 2 ? "There was another way it could have gone." : ""}` : "Four floors, with the wax coming up behind you. This is where it ends."}</small></button></div>`;
  }
  /** Where the last light went out, and what is still lying there. */
  function goBack(s) {
    const l = store.lamp; if (!l || (s.up && wayUp(store))) return "";
    const at = places[l.place].name, r = relics[l.relic];
    return `<h2>Your last lamp is still burning</h2><p class="soft">You fell in ${at.replace(/^The/, "the")}. ${r ? `${r.name} is` : "Something is"} lying there with it. If you fall again before you find it, it is gone.</p><div class="picks two"><button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${!s.back}" data-do="back:0"><b>Leave it</b><small>Go wherever the night takes you.</small></button><button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${!!s.back}" data-do="back:1"><canvas class="icon" data-fig="items:oldlamp"></canvas><b>Go back for it</b><small>${at}. Somebody has been keeping it lit.</small></button></div>`;
  }
  /** Ten of them, opened one at a time. Under the numbers is everything the chosen one does. */
  function whichNight(s) {
    const n = nights[s.night], kept = nights.slice(3, s.night).map((x) => x.text), next = store.nights + 1;
    return `<div class="tennights" role="group" aria-label="Which night">${nights.map((x, i) => `<button data-mat="skin" class="pick" type="button" aria-pressed="${s.night === i}" aria-label="${x.name}${i > store.nights ? ", not open yet" : ""}" ${i <= store.nights ? "" : "disabled"} data-do="night:${i}">${zero(i + 1)}</button>`).join("")}</div>
      <div class="tonight2"><b>${n.name}</b><p>${n.text}${kept.length ? ` <span class="soft">And as before: ${kept.map((t) => t.replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())).join("; ").replace("; only", ". Only")}.</span>` : ""}</p><p class="soft">Enemies have ${nights[s.night].hp === 1 ? "ordinary" : `${n.hp}×`} health. ${n.stubs === 1 ? "Ordinary pay" : `Pays ${n.stubs}× the stubs`}.${next < nights.length ? ` See the dawn on night ${zero(next)} to open night ${zero(next + 1)}.` : " Every night is open to you."}</p></div>`;
  }
  const first = (id) => keepers[id].name.split(" ")[0];
  /** How far along somebody is, as a bar. */
  const far = (id) => { const n = store.craft[id] ?? 0, l = levelOf(n), from = STEPS[l - 1], to = STEPS[l]; return `<span class="far" role="img" aria-label="${to ? `${Math.floor(((n - from) / (to - from)) * 100)}% of the way to level ${l + 1}` : "As far as it goes"}"><i style="width:${to ? ((n - from) / (to - from)) * 100 : 100}%"></i></span>`; };
  /** What one level brings, in words. */
  const brings = (id, l) => { const r = rewards[l - 1], k = keepers[id]; return !r ? "The start" : r.stubs ? `${r.stubs} stubs` : r.arm ? `Can start with ${weapons[k.other].name} instead of ${weapons[k.weapon].name}` : r.third ? `A third way for ${k.skill.name} to turn out. ${k.third.name}: ${k.third.text.replace(/^(?!I )./, (c) => c.toLowerCase())}` : r.coat ? "A coat of their own, in the Chandlery under Looks" : r.both ? `Late in the night, at level 20, ${k.skill.name} turns into a second thing as well` : "Something to read"; };
  /** The keeper who has been chosen: how much they have learned, and what they go out with. */
  function learning(s) {
    const id = s.keeper, l = levelOf(store.craft[id]), k = keepers[id], arm = armOf(store, id);
    return `<h2>${k.name}, level ${zero(l)}</h2><div class="craft">${far(id)}<p class="soft">${l < TOP ? `Going out as ${first(id)} teaches ${first(id)} more. Level ${zero(l + 1)}: ${brings(id, l + 1).replace(/^(?![A-Z][a-z]+ [A-Z])./, (c) => c.toLowerCase())}.` : `${first(id)} has nothing left to learn.`}</p>${l >= ARM ? `<div class="picks two">${[k.weapon, k.other].map((w, i) => `<button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${arm === w}" data-do="arm:${i}">${armArt(w, 1, null)}<b>${weapons[w].name}</b><small>${weapons[w].blurb}</small></button>`).join("")}</div>` : ""}<button class="btn bare" type="button" data-do="years:${id}">Everything ${first(id)} can learn</button></div>`;
  }
  /** Somebody to go with you, once there is somebody. */
  function company(s) {
    const has = palIds.filter((id) => pals[id].has(store));
    if (!has.length) return `<h2>Who goes with you?</h2><p class="soft">Nobody, yet. See one dawn first, and there will be somebody who wants to come.</p>`;
    const on = has.includes(store.pal) ? store.pal : "";
    return `<h2>Who goes with you?</h2><div class="picks pals"><button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${!on}" data-do="pal"><b>Nobody</b><small>Only you and the lamp.</small></button>${palIds.map((id) => { const p = pals[id], own = has.includes(id); return `<button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${on === id}" ${own ? "" : "disabled"} data-do="pal:${id}"><canvas data-fig="pals:${id}"></canvas><b>${own ? p.name : "Somebody else"}</b><small>${own ? `${p.role}. ${p.text}.` : `${p.how}.`}</small>${own ? friendly(id) : ""}</button>`; }).join("")}</div>`;
  }
  const screens = {
    practice(s, note = "") {
      const t = s.try, one = (what, id, on, name, art = "") => `<button data-mat="skin" class="pick" type="button" aria-pressed="${on}" data-do="try:${what}.${id}">${art}<b>${name}</b></button>`;
      show(`<div data-mat="leather" class="sheet wide trying"><h1>Practice</h1><p>Take whatever you like and see what it does. <strong>Nothing here counts:</strong> no stubs, no goals, nothing written down.${waiting() ? " The night you left will still be waiting." : ""}</p>
        <h2>Weapons <small>${zero(t.weapons.length)} of 5</small></h2><p class="soft" role="status">${note || (t.weapons.length ? "" : `With none chosen you start with ${weapons[keepers[s.keeper].weapon].name}.`)}</p><div class="picks arms">${Object.keys(weapons).map((id) => one("arm", id, t.weapons.includes(id), t.how === 2 ? evolutions[weapons[id].evo].name : weapons[id].name, armArt(id, t.how ? MAX_LEVEL : 1, t.how === 2 ? weapons[id].evo : null))).join("")}</div>
        <h2>How strong?</h2><div class="picks three">${["New", "Full bar", "Evolved"].map((n, i) => one("how", i, t.how === i, n)).join("")}</div>
        <h2>Who?</h2><div class="picks three">${store.keepers.map((id) => one("who", id, s.keeper === id, keepers[id].name)).join("")}</div>
        <h2>Where?</h2><div class="picks three">${placeIds.map((id) => one("place", id, t.place === id, places[id].name)).join("")}</div>
        <div class="sets one"><div class="set"><span>Nothing can hurt you<small>They will still try</small></span><button class="toggle" type="button" aria-pressed="${t.safe}" aria-label="Nothing can hurt you" data-do="try:safe.0">${t.safe ? "On" : "Off"}</button></div></div>
        <div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="startpractice">Begin</button><button class="btn bare" type="button" data-do="setup">Back</button></div></div>`, { mode: "solid", key: "practice" });
    },
    /** The first time somebody gets home, before anything is counted. */
    indoors(run) {
      const h = homecomings[run.keeper];
      show(`<div data-mat="leather" class="sheet indoors"><h1>${h.title}</h1><canvas data-fig="keepers:${run.keeper}"></canvas>${h.lines.map((l) => `<p>${l}</p>`).join("")}<div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="indoors">Hang up the lamp</button></div></div>`, { mode: "solid" });
    },
    /** The same six for everybody, all week. */
    bossnight(s) {
      const key = rushKey(dayNumber()), n = rushNight(key, s.rushKeeper), done = playedWeekly(store, key), [from, to] = weekDays(key), n2 = waiting(), out = n2?.week === key;
      show(`<div data-mat="leather" class="sheet wide"><h1>Boss Night</h1><p class="soft">${dateOf(from)} to ${dateOf(to)}.</p>
        <p>All six bosses, one after another. You begin by choosing seven upgrades. Between them you get a short rest and a chest. Then the lamp goes out, and you are somewhere else.</p>
        <p>The order is the same for everyone this week, and nothing you bought comes with you. <strong>Try as often as you like. Your best try counts.</strong> ${done?.dawn ? "You have beaten all six this week." : `The first time you beat all six each week pays ${PRIZE} more stubs.`}</p>
        ${done ? `<p>Your best so far is <strong>${done.score.toLocaleString("en")}</strong>: ${done.won ? `all ${RUSH_BOSSES} in ${clock(done.t)}` : `${done.bosses} of ${RUSH_BOSSES}`}, in ${done.tries} ${done.tries === 1 ? "try" : "tries"}.</p>` : ""}
        ${out ? `<p>You are still out there: ${about(n2)}.</p>` : `${ends()}<h2>Who goes?</h2><div class="picks">${rushKeepers.map((id) => `<button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${n.keeper === id}" data-do="rushkeeper:${id}"><canvas data-fig="keepers:${id}"></canvas><b>${keepers[id].name}</b><small>${weapons[keepers[id].weapon].name}. ${keepers[id].skill.name}.</small></button>`).join("")}</div>`}
        <div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="${out ? "carryon" : "startrush"}">${out ? "Carry on" : done ? "Try again" : "Light the lamp"}</button>${done ? shareButton(key) : ""}${boardButton(key)}<button class="btn bare" type="button" data-do="title">Back</button></div>${shareNote}</div>`, { mode: "solid", key: "bossnight" });
    },
    summit(run) {
      const t = text.summit;
      show(`<div data-mat="leather" class="sheet"><h1>${t.title}</h1>${t.before.map((l) => `<p>${l}</p>`).join("")}<div class="picks two asks">${t.asks.map(([id, name, line]) => `<button data-mat="skin" data-nails="2" class="pick" type="button" data-do="ending:${id}"><b>${name}</b><small>${line}</small></button>`).join("")}</div></div>`);
    },
    ending(run) {
      const e = text.endings[run.ending];
      show(`<div data-mat="leather" class="sheet ${run.ending}"><h1>${e.title}</h1>${[...e.lines, e.keeper[run.keeper], e.last].map((l) => `<p>${l}</p>`).join("")}<div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="home">The end</button></div></div>`);
    },
    counter(id) { counter = id; screens.shop("hello"); },
    /** All ten levels of one keeper, and what they have had to say so far. */
    years(id) {
      const n = store.craft[id] ?? 0, l = levelOf(n);
      show(`<div data-mat="leather" class="sheet wide years"><h1>${keepers[id].name}</h1><div class="tonight"><canvas data-fig="keepers:${id}"></canvas><div><b>Level ${zero(l)} of ${zero(TOP)}</b>${far(id)}<p>${first(id)} learns by going out: a little for every minute, more for a boss, and more again for the dawn. Daily nights, the weekly challenge and Boss Night teach as much as any other, but there everyone goes out knowing nothing.</p></div></div>
        <ol class="levels">${rewards.map((r, i) => `<li class="${i < l ? "got" : ""}"><b>${zero(i + 1)}</b><div>${i && i < l && r.note !== undefined ? notes[id][r.note] : `${brings(id, i + 1)}.`}</div></li>`).join("")}</ol>
        <div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="setup">Back</button></div></div>`, { mode: "solid" });
    },
    /** Seven boxes in a row, one for each day that somebody goes out. */
    box() {
      const day = dayNumber(), got = along(store.box, day), open = waitingToday(store.box, day), row = Math.floor((store.box.n - (got === ROW ? 1 : 0)) / ROW), under = UNDER[row], what = under && (under.kind === "pane" ? `${panes[under.id].name} for your lamp` : `${trails[under.id].name}, to leave behind you`);
      show(`<div data-mat="leather" class="sheet wide"><h1>The parish box</h1><p>${open ? "There is a box to open today. Finish any night to open it: see the dawn, or last three minutes." : "You have opened today's. There will be another tomorrow."}</p><p class="soft">Seven to a row. If you miss a day the row stays as it is, and waits for you.</p>
        <ol class="boxes">${BOXES.map((s, i) => `<li class="${i < got ? "got" : i === got && open ? "next" : ""}"><small>${i < got ? "Opened" : i === got && open ? "Today" : `Box ${i + 1}`}</small>${icon(i === ROW - 1 ? "purse" : "stubs")}<b>${num(s + (i === ROW - 1 && !under ? MORE : 0))} stubs</b>${i === ROW - 1 && under ? `<span>and ${what}</span>` : ""}</li>`).join("")}</ol>
        <div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="${open ? "setup" : "title"}">${open ? "Go outside" : "Back"}</button>${open ? `<button class="btn bare" type="button" data-do="title">Back</button>` : ""}</div></div>`, { mode: "solid" });
    },
    warning() {
      show(`<div data-mat="leather" class="sheet"><h1>Before you go in</h1>
        <p>Tallow is a horror game. It contains body horror, blood, sudden loud noises, jump scares and long stretches of dread.</p>
        <p>It also has <strong>flickering light and brief flashes</strong>. If you are sensitive to either, turn them off here. You can change all of this later.</p>
        ${toggle("flashes", "Flashes and flicker")}${toggle("scares", "Jump scares")}${slider("volume", "Volume")}
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="accept">I understand</button><span class="soft">Best with headphones, in the dark.</span></div></div>`, { mode: "solid" });
    },
    title(note = "") {
      const b = store.best[0], n = waiting();
      const end = store.endings.at(-1);
      show(`<div class="title ${end ?? ""}"><header><h1 class="wordmark" aria-label="Tallow"><canvas></canvas><i class="flame"></i><i class="flame"></i></h1><p>${end ? text.endings[end].tag : "Keep the lamp lit until dawn."}</p></header>
        <nav>${note ? `<span class="soft" role="status">${note}</span>` : ""}${n ? `<button data-mat="skin" class="btn main" type="button" data-first data-do="carryon">Carry on</button><small class="soft why">${about(n)}.</small><button data-mat="leather" class="btn" type="button" data-do="setup">Go outside</button>` : `<button data-mat="skin" class="btn main" type="button" data-first data-do="setup">Go outside</button>`}
        <div class="fixed"><button data-mat="leather" class="btn" type="button" data-do="daily">Daily night ${zero(dayNumber())}${n?.counts && n.day === dayNumber() ? ", not finished" : playedDaily(store, dayNumber()) ? ", played" : ""}</button>${store.runs ? `<button data-mat="leather" class="btn week" type="button" data-do="weekly">Weekly challenge</button><button data-mat="leather" class="btn week" type="button" data-do="bossnight">Boss Night</button>` : ""}</div>${BOARD && !n ? `<small class="soft why">Same for everyone. Scores go on the leaderboard.</small>` : ""}
        ${store.runs ? `<button class="btn bare boxline" type="button" data-do="box">Parish box<span class="pips" role="img" aria-label="${along(store.box, dayNumber())} of ${ROW} opened">${BOXES.map((_, i) => `<i class="${i < along(store.box, dayNumber()) ? "got" : ""}"></i>`).join("")}</span>${waitingToday(store.box, dayNumber()) ? "One to open today" : "Opened today"}</button>` : ""}
        <div>${BOARD ? `<button class="btn bare" type="button" data-do="board:${dayNumber()}">Leaderboard</button>` : ""}<button class="btn bare" type="button" data-do="shop">Chandlery</button><button class="btn bare" type="button" data-do="register">Collection</button><button class="btn bare" type="button" data-do="goals">Goals</button><button class="btn bare" type="button" data-do="help">How to survive</button><button class="btn bare" type="button" data-do="best">Best nights</button><button class="btn bare" type="button" data-do="settings">Settings</button>${app.install ? `<button class="btn bare" type="button" data-do="install">Install</button>` : ""}</div>
        ${app.update ? `<button class="btn bare new" type="button" data-do="renew">A new version is ready. Load it</button>` : ""}<span class="soft">${b ? `Best: ${b.won ? `reached dawn, ${nights[b.night]?.name ?? ""}` : `lasted ${clock(b.t)}`}` : "Nobody has come back yet."}${store.nights ? `<span class="high">Highest night open: ${zero(store.nights + 1)} of ${zero(nights.length)}</span>` : ""}</span><button class="btn bare version" type="button" data-do="news">Version ${VERSION}: what's new${store.runs && store.news !== VERSION ? `<b class="fresh">New</b>` : ""}</button></nav></div>`, { mode: "clear" });
      const at = drawWordmark(screen.querySelector(".wordmark canvas")); let taps = 0;
      screen.querySelector(".wordmark").addEventListener("click", (e) => { if (++taps === 7) e.currentTarget.nextElementSibling.textContent = `${mark} made this, in ${year}.`; });
      screen.querySelectorAll(".flame").forEach((f, i) => { f.style.left = `${at[i][0]}%`; f.style.top = `${at[i][1]}%`; });
    },
    news() {
      const safe = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
      show(`<div data-mat="leather" class="sheet wide news"><h1>What's new</h1><p class="soft">Tallow. © ${year} ${mark}. All rights reserved.</p>${news.map((n) => `<section><h2>${zero(n.v)}${n.v === VERSION ? " <small>You are playing this one</small>" : ""}</h2><p class="soft">${n.date}${n.lead ? `. ${safe(n.lead)}` : ""}</p><ul>${n.lines.map((l) => `<li>${safe(l)}</li>`).join("")}</ul></section>`).join("")}<div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="title">Back</button></div></div>`);
    },
    setup(s) {
      show(`<div data-mat="leather" class="sheet wide"><h1>Who carries the lamp?</h1>${ends()}<div class="picks two">${Object.entries(keepers).map(([id, k]) => {
        const own = store.keepers.includes(id);
        return `<button data-mat="skin" data-nails="2" class="pick keeper ${k.mighty ? "mighty" : ""} ${own || !k.mighty ? "" : "unmet"}" type="button" aria-pressed="${s.keeper === id}" ${own || (!k.goal && store.stubs >= k.cost) ? "" : "disabled"} data-do="keeper:${id}"><canvas data-fig="keepers:${id}"></canvas><b>${k.name}</b><small>${k.role}. Starts with ${weapons[own ? armOf(store, id) : k.weapon].name}.</small>${own ? `<small class="lvl">Level ${zero(levelOf(store.craft[id]))}</small>` : ""}${k.mighty ? `<em>Stronger than the rest, and harder to earn</em>` : ""}${store.marks[id] ? `<span class="marks" role="img" aria-label="${sworeLine(store.marks[id].vows)} kept on ${nights[store.marks[id].night].name}">${store.marks[id].vows.map((v) => icon(vows[v].icon)).join("")}<small>Kept on ${nights[store.marks[id].night].name.toLowerCase()}</small></span>` : ""}<span>${k.bio}</span><span class="does">${icon(k.skill.id)}<span><strong>${k.skill.name}.</strong> ${k.skill.text}.</span></span>${own && id === "judith" && !store.home ? `<em>Her father keeps the Chandlery. Choose her, then take her to see him.</em>` : ""}<span class="pair">${own ? `${k.perk}${id === "judith" && store.home ? ` She always wears ${relics.ribbon.name}: ${tell(relics.ribbon.text).toLowerCase()}.` : ""}` : k.goal ? `${goals[k.goal].text}.${nearly(k.goal, store) ? ` You have ${nearly(k.goal, store)}.` : ""}` : `${k.perk} Unlock for ${k.cost} stubs (you have ${store.stubs}).`}</span></button>`;
      }).join("")}</div>
      ${learning(s)}
      ${company(s)}
      ${where2(s)}
      ${goBack(s)}${store.nights > 0 ? `<h2>Which night?</h2>${whichNight(s)}` : ""}
      ${s.omens.length ? `<h2>Choose an omen for tonight</h2><div class="picks">${s.omens.map((id) => `<button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${s.omen === id}" data-do="omen:${id}"><b>${omens[id].name}</b><small>${omens[id].text}</small></button>`).join("")}</div>` : ""}
      <h2>Swear to anything?</h2>${store.wins ? `<p class="soft">Each vow makes the night worse and pays for it. Swear to as many as you like, and keep them until dawn.</p><div class="picks vows">${Object.entries(vows).map(([id, v]) => `<button data-mat="skin" data-nails="2" class="pick" type="button" aria-pressed="${s.vows.includes(id)}" data-do="vow:${id}">${icon(v.icon)}<b>${v.name}</b><span>${v.text}.</span><small class="pays">${percent(v.pay)} more stubs</small></button>`).join("")}</div>${s.vows.length ? `<p class="worth">${s.vows.length === 1 ? "One vow" : `${["", "", "Two", "Three", "Four", "All five"][s.vows.length]} vows`}: this night pays <strong>${percent(vowPay(s.vows))} more stubs</strong>.</p>` : ""}` : `<p class="soft">See one dawn first. After that you can make a night harder, for more stubs.</p>`}
      ${store.wins && !(s.up && wayUp(store)) ? `<h2>And at dawn?</h2><div class="sets one">${toggle("out", "Stay out all night", "At dawn you are not asked. You go straight on to the next place, until your lamp goes out. The first dawn still counts, and pays")}</div>` : ""}
      ${store.carry.length ? `<p class="soft packed">In your ${store.carry.length > 1 ? "pockets" : "pocket"}: ${store.carry.map((id) => kit[id].name).join(", ")}.</p>` : ""}
      ${store.tonight.length ? `<p class="soft packed">Packed for tonight: ${store.tonight.map((id) => wares[id].name).join(", ")}.</p>` : ""}
      <div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="start">Light the lamp</button>${s.keeper === "judith" && !store.home ? `<button data-mat="leather" class="btn" type="button" data-do="shop">Take her to the Chandlery</button>` : ""}<button class="btn bare" type="button" data-do="practice">Practice</button><button class="btn bare" type="button" data-do="title">Back</button></div></div>`, { mode: "solid", key: "setup" });
    },
    levelup(run, out = false) {
      show(`<div data-mat="leather" class="sheet wide level ${out ? "sending" : ""}"><h1>${out ? "Banish which one?" : "Choose an upgrade"}</h1>${store.settings.hints && store.runs === 1 && run.level === 2 ? `<p class="soft first">Take one. Taking the same thing again makes it stronger.</p>` : ""}<div class="picks ${run.offers.filter((o) => describe(o, run).duo).length > 1 ? "many" : ""}">${run.offers.map((o, i) => {
        const d = describe(o, run), [kind, tag] = kindOf(o);
        return `<button data-mat="skin" data-nails="2" data-kind="${kind}" class="pick ${d.gold ? "gold" : ""} ${d.duo ? "paired" : ""}" type="button" ${i ? "" : "data-first"} ${out && !canBanish(o) ? "disabled" : ""} data-do="choose:${i}"><i class="tag">${tag}</i>${d.art ?? icon(d.icon)}<b>${d.name}</b>${d.bar ?? ""}${[tag, "Stronger", "Gift"].includes(d.step) ? "" : `<small>${d.step}</small>`}<span>${d.body}</span>${d.duo ?? ""}${d.more ? `<span class="more">${d.more}</span>` : ""}${d.pair ? `<span class="pair">${d.pair}</span>` : ""}</button>`;
      }).join("")}</div><div class="row"><button data-mat="leather" class="btn" type="button" data-do="reroll" ${run.rerolls ? "" : "disabled"}><i class="padkey" aria-hidden="true"></i>Redraw (${num(run.rerolls)}<span class="left"> left</span>)</button>${run.banishes || run.banished.length ? `<button data-mat="leather" class="btn" type="button" aria-pressed="${out}" data-do="banish" ${run.banishes ? "" : "disabled"}><i class="padkey side" aria-hidden="true"></i>${out ? "Never mind" : `Banish (${num(run.banishes)}<span class="left"> left</span>)`}</button>` : ""}<span class="soft">${out ? "It will not be offered again tonight." : `Level ${run.level}. <span class="keys">Press 1, 2 or 3 to take one.</span>`}</span></div></div>`);
    },
    chest: (run) => shut(run),
    reliquary(run) {
      // What evolved comes first and gets the screen to itself. Then come the relics, unless there is only the one.
      const evolved = run.reward.filter((o) => o.kind === "evolve"), more = run.reward.length > 1;
      if (more && !evolved.length) return this.relics(run);
      const d = describe(run.reward[0], run);
      show(`<div data-mat="leather" class="sheet level"><h1>${{ poorbox: "The poor box opens", grave: "What was buried there", job: "For your trouble", stall: "Your prize", oldlamp: "What you left behind" }[run.opened] ?? "The reliquary opens"}</h1><div class="picks" style="grid-template-columns:1fr"><div data-mat="skin" data-nails="4" class="pick find ${d.gold ? "gold" : ""}" ${d.rarity ? `data-rarity="${d.rarity}"` : ""}>${d.art ?? icon(d.icon)}<b>${d.name}</b>${d.bar ?? ""}<small>${d.step}</small><span>${d.body}</span>${d.duo ?? ""}${d.more ? `<span class="more">${d.more}</span>` : ""}</div></div><div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="${more ? "relics" : "close"}">${more ? (run.keep ? "Choose a relic" : "See the relics") : "Take it"}</button></div></div>`);
    },
    /** The three relics in a crowned enemy's chest, to choose from, or in a boss's, which are all yours. */
    relics(run) {
      const n = run.keep, card = (o, i) => { const d = describe(o, run), is = n ? `button type="button" aria-pressed="false" ${i ? "" : "data-first"} data-do="relic:${i}"` : "div"; return `<${is} data-mat="skin" data-nails="2" class="pick" data-rarity="${d.rarity}">${icon(d.icon)}<b>${d.name}</b><small>${d.step}</small><span>${d.body}</span>${d.more ? `<span class="more">${d.more}</span>` : ""}</${n ? "button" : "div"}>`; };
      show(`<div data-mat="leather" class="sheet wide level"><h1>${["All three are yours", "Keep one relic", "Keep two relics"][n]}</h1><div class="picks offer">${run.reward.filter((o) => o.kind === "relic").map(card).join("")}</div><div class="row">${n ? `<span class="soft" id="left" role="status">${n === 1 ? "The other two stay in the chest." : "The last one stays in the chest."}</span><span class="soft keys">Press 1, 2 or 3.</span>` : `<button data-mat="skin" class="btn main" type="button" data-first data-do="close">Take them</button>`}</div></div>`);
    },
    /** Marks what has been chosen so far, without drawing the cards again. */
    keeping(chosen, n) {
      screen.querySelectorAll('[data-do^="relic:"]').forEach((b, i) => b.setAttribute("aria-pressed", chosen.includes(i)));
      $("left").textContent = chosen.length ? "Choose one more. Press again to undo." : "The last one stays in the chest.";
    },
    path(run) {
      const k = keepers[run.keeper];
      show(`<div data-mat="leather" class="sheet wide level"><h1>${k.skill.name}</h1><p class="soft">${run.path ? "You know it well enough for a second one. What else does it do?" : "What does it turn into? You choose once, for the rest of the night."}</p><div class="picks ${pathsOf(run).length > 2 ? "" : "two"}">${pathsOf(run).map((p, i) => `<button data-mat="skin" data-nails="2" class="pick gold" type="button" ${i ? "" : "data-first"} data-do="path:${i}">${icon(k.skill.id)}<b>${p.name}</b><small>Skill</small><span>${p.text}</span></button>`).join("")}</div></div>`);
    },
    bargain(run) {
      const r = relics[run.bargain];
      show(`<div data-mat="leather" class="sheet level"><h1>It wants something</h1><div class="picks" style="grid-template-columns:1fr"><div data-mat="skin" data-nails="4" class="pick find" data-rarity="cursed">${icon(run.bargain)}<b>${r.name}</b><small>Cursed relic</small><span>${r.text}.</span><span class="cost">${r.cost}.</span></div></div><p class="soft">It stays with you until the night ends.</p><div class="row"><button data-mat="skin" class="btn main" type="button" data-do="answer:yes">Take it</button><button data-mat="leather" class="btn" type="button" data-first data-do="answer:no">Leave it</button></div></div>`);
    },
    dawn(run) {
      const best = store.endless.t;
      show(`<div data-mat="leather" class="sheet"><h1>Dawn</h1><p>${text.dawns[0]}</p><p>${text.dawns[1]}</p><p>The night is won, and everything you earned is already yours. You could go in now.</p><p>Or you could <strong>stay out</strong>. The lamp goes out, and you wake up in another part of the parish with everything you are carrying and eight more minutes to get through. Every place has its own boss, and Mother Render is at the end of each. They get stronger the whole time. See the dawn in all five places without going in, and there is somebody waiting at the end of it. ${best ? `The longest you have lasted is ${clock(best)}${store.endless.dawns > 1 ? `, and the most dawns in one night is ${zero(store.endless.dawns)}` : ""}.` : ""}</p>
        <div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="home">Go in</button><button data-mat="leather" class="btn" type="button" data-do="stay">Stay out</button></div></div>`);
    },
    goals() {
      show(`<div data-mat="leather" class="sheet wide"><h1>Goals</h1><p>${store.goals.length} of ${goalIds.length} done. Relics and charms you unlock can turn up on any night after, except a daily night.</p><div class="cast goals">${goalIds.map((id) => {
        const g = goals[id], done = store.goals.includes(id), what = g.gives.relic ?? g.gives.charm, who = g.gives.keeper;
        return `<div class="${done ? "" : "blank"}">${icon(what ?? (who ? keepers[who].skill.id : "stubs"))}<p><b>${g.name}</b>${g.text}.<small>${who ? (done ? `Done. Unlocked ${giftName(g.gives)}.` : "Unlocks a new keeper.") : done ? `Done. ${what ? `Unlocked ${giftName(g.gives)}: ${((t) => t[0].toLowerCase() + t.slice(1))(tell((relics[what] ?? charms[what]).text))}` : `Paid ${giftName(g.gives)}`}.` : what ? `Unlocks a new ${g.gives.relic ? `${rarities[relics[what].rarity].name.toLowerCase()} relic` : "charm"}.` : `Pays ${giftName(g.gives)}.`}</small></p></div>`;
      }).join("")}</div><div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="title">Back</button></div></div>`, { mode: "solid" });
    },
    /** Made to fit without scrolling. `go` is what was pressed inside it; without one it opens afresh. */
    pause(run, go) {
      if (!go) { tab = "items"; item = 0; page = 0; }
      if (go?.tab) tab = go.tab;
      cutting = go?.cutting ?? null;
      if (go?.item !== undefined) item = Number(go.item);
      if (go?.page) page = Number(go.page);
      const tabs = [["items", "Items"], ["evolve", "Evolve"], ["pickups", "Pickups"], ...(run.read?.length ? [["pages", "Pages"]] : []), ["sound", "Sound"], ["options", "Options"]];
      show(`<div data-mat="leather" class="sheet wide paused"><header><h1>${run.practice ? "Practice" : "Paused"}</h1><p class="soft">${places[run.place].name}, ${nights[run.nightIndex].name.toLowerCase()}. Level ${run.level}, ${run.kills} killed.${run.omen ? ` Omen: ${omens[run.omen].name}.` : ""}</p></header>
        <div class="tabs">${tabs.map(([id, name]) => `<button type="button" class="tab" aria-pressed="${tab === id}" data-do="tab:${id}">${name}</button>`).join("")}</div>
        <section class="panel ${tab}">${panels[tab](run)}</section>
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="resume">Keep going</button>${run.practice ? `<button class="btn bare" type="button" data-do="home">Stop practising</button>` : `<button class="btn bare" type="button" data-do="putdown">Leave for later</button><button class="btn bare" type="button" data-do="abandon">Give up</button>`}</div></div>`);
    },
    end(run, extra) {
      const rush = !!run.rush, won = run.status === "won", past = run.endless ? run.t - run.dawnAt : 0;
      show(`<div data-mat="leather" class="sheet"><h1>${run.ending ? text.endings[run.ending].title : rush && won ? "All six" : won ? "Dawn" : "The light went out"}</h1>${run.ending ? `<p>${text.endings[run.ending].under}</p>${run.climb && tops() < 2 ? "<p>It could have gone the other way. The ladder is still there.</p>" : ""}` : won ? (rush ? text.rush.won : text.dawns).map((l) => `<p>${l}</p>`).join("") : `<p>${text.deathLine(run.by)}</p>`}${past ? `<p>You saw ${run.dawned.length > 1 ? `<strong>${zero(run.dawned.length)} dawns</strong> in ${run.dawned.map((id) => places[id].name.replace("The", "the")).join(", ").replace(/, ([^,]*)$/, " and $1")}` : "the dawn"}, and stayed out for <strong>${clock(past)}</strong> after the first. ${extra.further ? "That is the longest yet." : `Your longest is ${clock(store.endless.t)}.`}</p>` : ""}<p class="soft">${rush ? `Boss Night, ${keepers[run.keeper].name}` : `${places[run.place].name}, ${nights[run.nightIndex].name.toLowerCase()}`}.</p>
        <dl class="facts"><div><dt>${won ? "Finished in" : "Lasted"}</dt><dd>${num(clock(run.t))}</dd></div><div><dt>Killed</dt><dd>${num(run.kills)}</dd></div><div><dt>Level</dt><dd>${num(run.level)}</dd></div><div><dt>Stubs earned</dt><dd>${num(stubsEarned(run))}</dd></div></dl>
        ${run.vows.length ? `<p class="kept">${run.vows.map((v) => icon(vows[v].icon)).join("")}<span>${won || run.endless ? `You kept your word: ${sworeLine(run.vows)}. ${extra.harder ? `The hardest ${keepers[run.keeper].name} has come home from.` : ""}` : `You had sworn: ${sworeLine(run.vows)}.`} The night paid ${percent(vowPay(run.vows))} more.</span></p>` : ""}
        ${extra.daily ? `<h2>${isRush(extra.daily.result.day) ? "Boss Night" : isWeek(extra.daily.result.day) ? `Weekly challenge ${zero(weekNumber(extra.daily.result.day))}` : `Daily night ${zero(extra.daily.result.day)}`}</h2>${run.week ? `${score(extra.daily.result)}<p>${extra.daily.better ? "That is your best this week." : `Your best this week is still <strong>${playedWeekly(store, run.week).score.toLocaleString("en")}</strong>.`} You can try again as often as you like until Sunday night.${extra.daily.first ? ` ${rush ? "Beating all six for the first time this week" : "The first dawn of the week"} paid <strong>${PRIZE} more stubs</strong>.` : ""}</p>` : extra.daily.counted ? score(extra.daily.result) : `<p>Practice. You would have scored ${extra.daily.result.score.toLocaleString("en")}, but only the first try counts.</p>`}<div class="row">${shareButton(extra.daily.result.day)}${boardButton(extra.daily.result.day)}</div>${shareNote}` : ""}
        ${extra.fresh.some((id) => story[id]) ? `<h2>${extra.fresh.filter((id) => story[id]).length > 1 ? "Torn pages" : "A torn page"}</h2>${extra.fresh.filter((id) => story[id]).map(leaf).join("")}` : ""}
        ${extra.fresh.length ? `<p>${extra.fresh.length} new in the <strong>parish register</strong>, for ${extra.fresh.length * REWARD} more stubs.</p>` : ""}
        ${BOARD && !extra.daily && !playedDaily(store, dayNumber()) ? `<p>This night does not go on the leaderboard. Only the <strong>daily night</strong> does, and you have not played today's.</p><div class="row"><button data-mat="leather" class="btn" type="button" data-do="daily">Daily night ${zero(dayNumber())}</button></div>` : ""}
        ${BOARD && !store.cloud.words && store.runs >= 3 ? `<p class="soft">Your progress is kept in this browser only. <button class="btn bare" type="button" data-do="safe">Keep it safe</button></p>` : ""}
        ${extra.box ? `<p class="kept">${icon("purse")}<span>You opened <strong>today's parish box</strong>, number ${extra.box.at} of ${ROW}. There were <strong>${extra.box.stubs} stubs</strong> in it${extra.box.under ? `, and under them ${extra.box.under.kind === "pane" ? `${panes[extra.box.under.id].name} for your lamp` : `${trails[extra.box.under.id].name}, to leave behind you`}` : ""}.</span></p>` : ""}
        ${extra.grown?.length ? `<h2>${keepers[run.keeper].name} is level ${zero(extra.grown.at(-1))}</h2>${extra.grown.map((l) => { const r = rewards[l - 1]; return r.note !== undefined ? `<p class="leaf">${notes[run.keeper][r.note]}</p>` : `<p>${brings(run.keeper, l)}.</p>`; }).join("")}` : ""}
        ${extra.risen?.length ? `<p>${extra.risen.map((id) => { const r = rankOf(store.mastery[id]); return `<strong>${weapons[id].name}: ${SKILL[r - 1].name}.</strong> It hits ${Math.round(bonusOf(r) * 100)}% harder from now on.`; }).join(" ")}</p>` : ""}
        ${extra.grew ? `<p><strong>${pals[extra.grew].name} knows you better now.</strong> ${learns[extra.grew][palRank(store.friends[extra.grew]) - 1]}.</p>` : ""}${extra.rank === 0 ? `<p>Your best night so far.</p>` : ""}${extra.opened ? `<p>${extra.opened} is now open to you.</p>` : ""}
        ${extra.goals.length ? `<h2>${extra.goals.length > 1 ? "Goals" : "Goal"} reached</h2>${extra.goals.map((id) => `<p><strong>${goals[id].name}.</strong> ${goals[id].text}. ${goals[id].gives.stubs ? "Paid" : "Unlocked"} ${giftName(goals[id].gives)}.</p>`).join("")}` : ""}
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="${rush ? "bossnight" : run.week ? "weekly" : "setup"}">Go again</button><button data-mat="leather" class="btn" type="button" data-do="shop">Chandlery (${num(store.stubs)} stubs)</button><button class="btn bare" type="button" data-do="title">Title</button></div><div class="row"><button data-mat="leather" class="btn" type="button" data-do="picture">Picture to share</button></div><div id="picture" hidden></div><h2>What you carried</h2>${build(run)}</div>`, { mode: won ? "veil" : "solid" });
    },
    /** The shop. `said` is which of his lines to answer with; without one he says hello. */
    shop(said) {
      const again = screen.querySelector(".shopfront"), at = again ? screen.scrollTop : 0, pick = (list) => list[Math.floor(Math.random() * list.length)];
      const lines = text.chandler, her = store.home > 0, who = store.keeper === "judith" && her ? lines[`home${store.home}`] : lines[store.keeper], hello = her ? [...lines.since, ...lines.hello.filter((l) => !/Judith|Wipe/.test(l))] : lines.hello, line = said ? pick(lines[said]) : !store.runs ? lines.first[0] : pick(who && Math.random() < (her ? 1 : 0.6) ? who : hello);
      const looks = (what, list, owned, on, worn, art) => `<div class="plank">${Object.entries(list).map(([id, p]) => { const is = on === id, own = owned.includes(id), earn = (p.goal || p.card || p.best) && !own; return tile(what, id, { ...p, art: art?.(id), ...(earn && p.goal ? { text: goals[p.goal].text } : {}) }, { cost: own ? 0 : p.cost, on: is, off: !!earn, tag: is ? worn : own ? "Yours" : earn ? "Not for sale" : undefined }); }).join("")}</div>`;
      const tile = (what, id, u, { cost, have = "", tag, on = false, off = false }) => `<button class="ware ${on ? "on" : ""} ${!on && !off && store.stubs < cost ? "short" : ""}" type="button" ${off ? "disabled" : ""} ${what === "buy" ? "" : `aria-pressed="${on}"`} data-do="${what}:${id}">${u.art ?? (u.rgb ? `<i class="pane" style="--c:${u.rgb}"></i>` : icon(u.icon))}<b>${u.name}</b><small>${u.text}</small>${have}<span class="tag">${tag ?? stubs(zero(cost))}</span></button>`;
      const body = {
        shelves: () => `<p class="soft">Bought once and kept for good, whoever carries the lamp.</p>${Object.entries(shelves).map(([s, name]) => `<h2>${name}</h2><div class="plank">${Object.entries(chandlery).filter(([, g]) => g.shelf === s).map(([id, g]) => {
          const n = store.meta[id] ?? 0, full = n >= g.max;
          return tile("buy", id, g, { cost: upgradeCost(id, n), off: full, on: false, tag: full ? "All yours" : undefined, have: `<span class="pips" role="img" aria-label="${n} of ${g.max} bought">${"<i class=got></i>".repeat(n)}${"<i></i>".repeat(g.max - n)}</span>` });
        }).join("")}</div>`).join("")}${spentOn(store.meta) ? `<div class="row"><button class="btn bare" type="button" data-do="giveback">Return everything for ${zero(spentOn(store.meta))} stubs</button></div>` : ""}`,
        tonight: () => `<p class="soft">Goes out with you on your next night and is gone by morning. Press again to put it back. None of it is allowed on a daily night.</p><div class="plank">${Object.entries(wares).map(([id, w]) => { const on = store.tonight.includes(id); return tile("pack", id, w, { cost: w.cost, on, tag: on ? "Packed" : undefined }); }).join("")}</div>`,
        pockets: () => `<p class="soft">He keeps these under the counter. Each one gives something and takes something, and works every night you carry it. You have ${store.pockets > 1 ? "two pockets, so you can carry two" : "one pocket, so choose one"}. He can work on each twice, and it takes less each time. None of it is allowed on a daily night.</p><div class="plank kits">${Object.entries(kit).map(([id, w]) => {
          const n = store.kit[id] ?? 0, on = store.carry.includes(id), takes = takesOf(id, n);
          return `<div class="kitbit">${tile("kit", id, w, { cost: kitCost(id, 0), on, tag: on ? "In your pocket" : n ? "Yours" : undefined, have: `<small class="takes">${n < KIT_TOP ? `${takes[0]}` : "It takes nothing from you now"}</small>` })}${n && n < KIT_TOP ? `<button class="btn bare mend" type="button" data-do="mendkit:${id}" ${store.stubs < kitCost(id, n) ? "disabled" : ""}>${n === KIT_TOP - 1 ? "Take the rest of the harm out" : "Take half the harm out"}: ${zero(kitCost(id, n))} stubs</button>` : ""}</div>`;
        }).join("")}</div>${store.pockets < 2 ? `<div class="row"><button data-mat="leather" class="btn" type="button" data-do="pocket" ${store.stubs < POCKET ? "disabled" : ""}>A second pocket: ${zero(POCKET)} stubs</button></div>` : ""}`,
        panes: () => `<p class="soft">None of this helps. All of it is allowed on every night.</p><h2>Coats</h2>${looks("coat", coats, store.coats, store.coat, "On you", (id) => `<canvas data-fig="coat:${id}"></canvas>`)}<h2>What you leave behind you</h2>${looks("trail", trails, store.trails, store.trail, "Behind you", (id) => `<i class="spoor" style="--c:${trails[id].rgb ?? "90, 80, 70"}"></i>`)}<h2>Lamp glass</h2>${looks("pane", panes, store.panes, store.pane, "In your lamp")}`,
      };
      show(`<div data-mat="leather" class="sheet wide shopfront"><div class="scene"><div class="stage"><canvas width="${SHOP.w * 1.6}" height="${SHOP.h * 1.6}" role="img" aria-label="A candle shop. A large man in a stained apron is smiling behind the counter."></canvas>${shopFlames.map(([x, y, z = 0.95]) => `<i class="flame" style="left:${x * 100}%;top:${y * 100}%;width:${z}%"></i>`).join("")}<i class="watching" style="left:${shopEye[0] * 100}%;top:${shopEye[1] * 100}%"></i><button class="pale" type="button" tabindex="-1" aria-label="The window" data-do="glass"></button></div><h1>The Chandlery</h1><span class="purse">${stubs(zero(store.stubs))}</span></div>
        <p class="says" role="status"><b>Amos Candler</b>${line}</p>
        <div class="tabs">${[["shelves", "Shelves"], ["tonight", "For tonight"], ["pockets", "Pockets"], ["panes", "Looks"]].map(([id, name]) => `<button type="button" class="tab" aria-pressed="${counter === id}" data-do="counter:${id}">${name}${id === "tonight" && store.tonight.length ? ` (${zero(store.tonight.length)})` : ""}</button>`).join("")}</div>
        ${body[counter]()}<div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="setup">Go outside</button><button class="btn bare" type="button" data-do="title">Back</button></div></div>`, { mode: "solid" });
      screen.querySelector(".scene canvas").getContext("2d").drawImage(drawShop(panes[store.pane].rgb, store.keeper === "judith" || store.home > 0, store.home > 0), 0, 0);
      screen.scrollTop = at;
    },
    /** The other side of the window. Nothing in the game says that it can be spoken to. `came` is what happened, once it has let somebody in. */
    glass(came = "", wrote = "") {
      show(`<div data-mat="leather" class="sheet shopfront glass"><form><div class="pane2"><canvas width="640" height="400" aria-hidden="true"></canvas><input id="glass" type="text" maxlength="60" aria-label="Write on the glass" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div><p class="says seen" id="glasssaid" role="status">${came || "It has seen you looking. It breathes on the glass until the glass is white, and waits for you to write something."}</p><div class="row">${came ? `<button data-mat="skin" class="btn main" type="button" data-first data-do="setup">Go outside</button>` : `<button data-mat="leather" class="btn" type="submit" data-do="write">Write it</button><button class="btn bare" type="button" data-do="shop">Look away</button>`}</div></form></div>`, { mode: "solid" });
      screen.querySelector("form").onsubmit = (e) => e.preventDefault();
      if (came) { const box = screen.querySelector("#glass"); box.value = wrote; box.readOnly = true; }
      const g = screen.querySelector(".pane2 canvas").getContext("2d"), art = drawShop(panes[store.pane].rgb, store.keeper === "judith" || store.home > 0, store.home > 0);
      g.filter = "blur(2px)"; g.drawImage(art, SHOPGLASS.x * 1.6, SHOPGLASS.y * 1.6, SHOPGLASS.w * 1.6, SHOPGLASS.h * 1.6, 0, 0, 640, 400); g.filter = "none";
      const f = g.createRadialGradient(320, 215, 40, 320, 215, 380); f.addColorStop(0, "rgba(196,206,194,.5)"); f.addColorStop(0.6, "rgba(150,166,160,.34)"); f.addColorStop(1, "rgba(20,30,34,.25)"); g.fillStyle = f; g.fillRect(0, 0, 640, 400);
    },
    /** One line of the scene at a time. `asks` is there when it is her turn to choose what to say. */
    homecoming([who, line], asks, given) {
      const buttons = asks ? asks.map(([id, say], i) => `<button data-mat="leather" class="btn" type="button" ${i ? "" : "data-first"} data-do="scene:${id}">${say}</button>`).join("") : `<button data-mat="skin" class="btn main" type="button" data-first data-do="scene:on">Go on</button>`;
      show(`<div data-mat="leather" class="sheet wide shopfront homecoming"><div class="scene"><div class="stage"><canvas width="${SHOP.w * 1.6}" height="${SHOP.h * 1.6}" role="img" aria-label="Judith stands at the counter in the dress she was buried in, holding up her lamp. Her father is behind it."></canvas>${shopFlames.map(([x, y, z = 0.95]) => `<i class="flame" style="left:${x * 100}%;top:${y * 100}%;width:${z}%"></i>`).join("")}</div></div><p class="says ${who === "you" ? "seen" : ""}" role="status">${who === "you" ? "" : `<b>${who}</b>`}${line}</p><div class="row">${buttons}</div></div>`, { mode: "solid" });
      const g = screen.querySelector(".scene canvas").getContext("2d"); g.drawImage(drawShop(panes[store.pane].rgb, true, given), 0, 0); g.scale(1.6, 1.6); drawVisitor(g);
    },
    /** What he gave her, and what it does. */
    homegift() {
      const r = relics.ribbon;
      show(`<div data-mat="leather" class="sheet level"><h1>The second cup</h1><div class="picks" style="grid-template-columns:1fr"><div data-mat="skin" data-nails="4" class="pick find" data-rarity="epic">${icon("ribbon")}<b>${r.name}</b><small>Epic relic</small><span>${tell(r.text)}.</span></div></div><p>Judith wears it every night from now on. For everyone else, it can turn up in chests.</p><p class="soft">Neither works on a daily night or in the weekly challenge.</p><div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="setup">Go back out</button><button data-mat="leather" class="btn" type="button" data-do="shop">Stay a minute</button></div></div>`, { mode: "solid" });
    },
    daily() {
      const day = dayNumber(), n = dailyNight(day), k = keepers[n.keeper], done = playedDaily(store, day), h = Math.max(1, Math.ceil(hoursLeft())), past = store.daily.nights.filter((x) => x.day !== day), n2 = waiting(), out = !!n2?.counts && n2.day === day;
      show(`<div data-mat="leather" class="sheet"><h1>Daily night ${zero(day)}</h1><p class="soft">${dateOf(day)}. The next one is in ${h} ${h === 1 ? "hour" : "hours"}.</p>
        <div class="tonight"><canvas data-fig="keepers:${n.keeper}"></canvas><div><b>${places[n.place].name}</b><p>${k.name}, with ${weapons[k.weapon].name}. ${k.skill.name}: ${k.skill.text[0].toLowerCase()}${k.skill.text.slice(1)}.</p><p>Omen: <strong>${omens[n.omen].name}</strong>. ${omens[n.omen].text}</p></div></div>
        ${out ? `<p>You are still out there: ${about({ ...n2, day: 0 })}. This is your <strong>one scored try</strong>, and it is waiting where you left it. Your score goes up when it ends.</p>` : done ? score(done) : `<p>Everyone gets this same place, keeper and omen today, and the same boss and arrivals. Nothing you bought comes with you. <strong>Only your first try counts</strong>, and it starts when you light the lamp. Give up early and your score so far stands. If you have to go, you can carry on later the same day.</p>`}${out ? "" : ends()}
        <div class="row">${out ? `<button data-mat="skin" class="btn main" type="button" data-first data-do="carryon">Carry on</button>` : `<button data-mat="skin" class="btn main" type="button" data-first data-do="startdaily">${done ? "Practise it again" : "Light the lamp"}</button>`}${done && !out ? shareButton(day) : ""}${boardButton(day)}<button class="btn bare" type="button" data-do="title">Back</button></div>${shareNote}
        ${past.length ? `<h2>Nights before this</h2><div class="scroll"><table><tr><th>Night</th><th>Outcome</th><th>Kills</th><th>Score</th></tr>${past.map((x) => `<tr><td>${x.day}</td><td>${x.won ? `Dawn, ${clock(x.t)}` : `Lasted ${clock(x.t)}`}</td><td>${x.kills.toLocaleString("en")}</td><td>${x.score.toLocaleString("en")}</td></tr>`).join("")}</table></div>` : ""}</div>`, { mode: "solid" });
    },
    /** Fixed for a whole week, and hard. Any number of tries, and the best one stands. */
    weekly() {
      const key = weekKey(dayNumber()), n = weeklyNight(key), k = keepers[n.keeper], done = playedWeekly(store, key), [from, to] = weekDays(key), days = to - dayNumber() + 1, past = store.weekly.nights.filter((x) => x.day !== key), n2 = waiting(), out = n2?.week === key;
      show(`<div data-mat="leather" class="sheet"><h1>Weekly challenge</h1><p class="soft">${dateOf(from)} to ${dateOf(to)}. ${days === 1 ? "Today is the last day." : `${days} days left.`}</p>
        <div class="tonight"><canvas data-fig="keepers:${n.keeper}"></canvas><div><b>${places[n.place].name}</b><p>${k.name}, with ${weapons[k.weapon].name}. ${k.skill.name}: ${k.skill.text[0].toLowerCase()}${k.skill.text.slice(1)}.</p><p>Omen: <strong>${omens[n.omen].name}</strong>. ${omens[n.omen].text}</p></div></div>
        <h2>Already sworn</h2><div class="sworn">${n.vows.map((id) => `<div>${icon(vows[id].icon)}<p><b>${vows[id].name}</b>${vows[id].text}.</p></div>`).join("")}</div>
        ${out ? `<p>You are still out there: ${about({ ...n2, week: 0 })}.</p>` : `<p>The same for everyone, all week, and nothing you bought comes with you. <strong>Try as often as you like. Your best try counts.</strong> ${done?.dawn ? "You have seen the dawn this week." : `Your first dawn of the week pays ${PRIZE} more stubs.`}</p>`}
        ${done ? `<p>Your best so far is <strong>${done.score.toLocaleString("en")}</strong>: ${done.won ? `dawn in ${clock(done.t)}` : `lasted ${clock(done.t)}`}, in ${done.tries} ${done.tries === 1 ? "try" : "tries"}.</p>` : ""}${out ? "" : ends()}
        <div class="row">${out ? `<button data-mat="skin" class="btn main" type="button" data-first data-do="carryon">Carry on</button>` : `<button data-mat="skin" class="btn main" type="button" data-first data-do="startweekly">${done ? "Try again" : "Light the lamp"}</button>`}${done ? shareButton(key) : ""}${boardButton(key)}<button class="btn bare" type="button" data-do="title">Back</button></div>${shareNote}
        ${past.length ? `<h2>Weeks before this</h2><div class="scroll"><table><tr><th>Week</th><th>Best try</th><th>Tries</th><th>Score</th></tr>${past.map((x) => `<tr><td>${dateOf(weekDays(x.day)[0])}</td><td>${x.won ? `Dawn, ${clock(x.t)}` : `Lasted ${clock(x.t)}`}</td><td>${x.tries}</td><td>${x.score.toLocaleString("en")}</td></tr>`).join("")}</table></div>` : ""}</div>`, { mode: "solid" });
    },
    /** `b` is what is known so far: { day, names, data, wait, error }. */
    board(b) {
      const wk = isLong(b.day), rush = isRush(b.day), mine = wk ? playedWeekly(store, b.day) : playedDaily(store, b.day), sent = store.board[rush ? "rush" : wk ? "week" : "sent"] === b.day, d = b.data, n = (x) => x.toLocaleString("en");
      const me = store.board, own = me.name && me.id;
      const pick = `<label for="myname">Your name on the board</label><div class="row name"><input id="myname" type="text" maxlength="${LONGEST}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${(b.typed ?? "").replace(/[&"<>]/g, "")}"><button data-mat="skin" class="btn main" type="button" data-do="sign">Use this name</button></div><p id="namesaid" role="status"></p><p>Or take one of these:</p><div class="row names">${b.names.map((x) => `<button data-mat="leather" class="btn" type="button" data-do="sign:${x}">${x}</button>`).join("")}<button class="btn bare" type="button" data-do="names">Other names</button></div><p class="soft">Everyone can see it, so do not use your full real name. You get a number after it, so two people can share a name.</p>`;
      const ask = b.naming ? `<h2>Change your name</h2>${pick}` : b.out ? `<p>You have not finished this night. Your score goes up when it ends.</p><div class="row"><button data-mat="skin" class="btn main" type="button" data-do="carryon">Carry on</button></div>` : mine && !sent && !b.wait ? own ? `<div class="row"><button data-mat="skin" class="btn main" type="button" data-do="sign:${me.name}">Add my score as ${withTag(me.name, me.tag)}</button></div><p class="soft">After this, your scores go up by themselves.</p>` : `<h2>Put your name on it</h2><p>Your score is <strong>${n(mine.score)}</strong>. Type a name, or pick one. You can change it later.</p>${pick}<p class="soft">This sends that name, your result, and a random number that stands for you. Nothing else. After this, your first try each night, and your best in the weekly challenge and on Boss Night, go up by themselves, until you say stop here.</p>` : "";
      const stop = own && !b.wait ? `<div class="row">${b.naming ? "" : `<button class="btn bare" type="button" data-do="rename">Change my name</button>`}${me.auto ? `<button class="btn bare" type="button" data-do="hush">Stop adding my scores</button>` : ""}<button class="btn bare" type="button" data-do="leave">Take my name off for good</button></div>` : "";
      const rows = d?.rows.map((r, i) => `<tr${r.me ? ` class="me" aria-current="true"` : ""}><td>${i + 1}</td><td>${who(r)}</td><td>${r.won ? `${rush ? "All six" : "Dawn"}, ${clock(r.t)}` : `${rush ? "Fell at" : "Lasted"} ${clock(r.t)}`}</td><td>${n(r.kills)}</td><td>${n(r.score)}</td></tr>`).join("");
      show(`<div data-mat="leather" class="sheet" id="board"><h1>Leaderboard</h1>${tabs(b.day)}<p class="soft">${wk ? `${rush ? "Boss Night" : `Weekly challenge ${weekNumber(b.day)}`}, from ${dateOf(weekDays(b.day)[0])}. The best try counts.` : `Daily night ${b.day}, ${dateOf(b.day)}.`}${d ? ` ${n(d.total)} ${d.total === 1 ? "name" : "names"} on it.` : ""}</p>
        <div role="status">${b.error ? `<p>${b.error}</p>` : b.wait ? `<p>Reading the names.</p>` : ""}${d?.place ? `<p>You are <strong>number ${d.place}</strong> of ${n(d.total)}, as ${crest(me)}${withTag(me.name, me.tag)}.</p>` : ""}</div>${ask}
        ${d ? (rows ? `<div class="scroll"><table class="board"><tr><th></th><th>Name</th><th>Outcome</th><th>Kills</th><th>Score</th></tr>${rows}</table></div>` : `<p>Nobody has written on it yet.</p>`) : ""}
        ${!mine && rush ? `<p>All six bosses in a row, in the same order for everyone until Sunday. Try as often as you like.</p>` : !mine && wk ? `<p>One place, one keeper and two vows, the same for everyone until Sunday. Try as often as you like.</p>` : !mine ? `<p>Only the <strong>daily night</strong> goes on here. It is the same for everyone, and nothing you bought comes with you, so the scores are fair.</p>` : ""}
        <div class="row">${b.error ? `<button data-mat="leather" class="btn" type="button" data-do="board:${b.day}">Try again</button>` : ""}${!mine && rush ? `<button data-mat="skin" class="btn main" type="button" data-first data-do="bossnight">Boss Night</button><button class="btn bare" type="button" data-do="title">Back</button>` : !mine && wk && b.day === weekKey(dayNumber()) ? `<button data-mat="skin" class="btn main" type="button" data-first data-do="weekly">Weekly challenge</button><button class="btn bare" type="button" data-do="title">Back</button>` : !mine && b.day === dayNumber() ? `<button data-mat="skin" class="btn main" type="button" data-first data-do="daily">Daily night</button><button class="btn bare" type="button" data-do="title">Back</button>` : `<button data-mat="skin" class="btn main" type="button" data-first data-do="title">Done</button>`}</div>${stop}</div>`, { mode: "solid" });
    },
    register(open) {
      if (open) shelf = open;
      const shelves2 = [["dead", "Book of the dead", ["dead", "great", "dark"]], ["story", "The story", ["leaves", "homes"]], ["places", "Places", ["places"]], ["relics", "Relics", ["relics"]], ["arms", "Weapons", ["anointed", "pairs"]]], [, , on] = shelves2.find((x) => x[0] === shelf);
      // What it does, and how often it has been the end of you.
      const habits = (id) => { const does = text.bestiary.find((b) => b[0] === id)?.[2] ?? (terrors[id] ? terrors[id].text : ""), n = store.deaths[id] ?? 0; return `${does ? `<em>${does}</em>` : ""}${n ? `<small class="fell">It has put your light out ${n === 1 ? "once" : `${n} times`}.</small>` : ""}`; };
      // The bosses are drawn the first time their place is needed.
      for (const id of Object.keys(places)) sprites.land(id);
      const names = { dead: (id) => text.bestiary.find((b) => b[0] === id)[1], great: (id) => text.bossCards[id][0], dark: (id) => terrors[id].name, homes: (id) => `${keepers[id.slice(5)].name}: ${homecomings[id.slice(5)].title}`, places: (id) => places[id].name, relics: (id) => relics[id].name, anointed: (id) => evolutions[id].name, pairs: (id) => pairs[id].name };
      const art = { dark: (id) => `<canvas data-fig="terrors:${id}"></canvas>`, homes: (id) => `<canvas data-fig="keepers:${id.slice(5)}"></canvas>`, dead: (id) => `<canvas data-fig="enemies:${id}"></canvas>`, great: (id) => `<canvas data-fig="enemies:${id}"></canvas>`, places: (id) => `<canvas data-fig="props:${{ yard: "yard.angel", fen: "fen.boat", works: "works.vat", school: "school.board", fair: "fair.gallopers", road: "road.lamppost", chimney: "chimney.ladder" }[id]}"></canvas>`, relics: icon, anointed: (id) => icon(evolutions[id].from), pairs: (id) => `<span class="twain">${pairs[id].of.map((w) => armArt(w, 1, null)).join("")}</span>` };
      show(`<div data-mat="leather" class="sheet wide"><h1>The parish register</h1><p>Everything you have met, found or stood in. ${foundAll(store.seen)} of ${TOTAL} written down. Each new entry pays ${REWARD} stubs at the end of the night.</p>
        <div class="tabs shelves2">${shelves2.map(([id, name, of]) => `<button type="button" class="tab" aria-pressed="${id === shelf}" data-do="book:${id}">${name}<small>${of.reduce((a, x) => a + foundIn(store.seen, pages.find((p) => p.id === x)), 0)} of ${of.reduce((a, x) => a + Object.keys(pages.find((p) => p.id === x).lines).length, 0)}</small></button>`).join("")}</div>
        ${pages.filter((p) => on.includes(p.id)).map((p) => `<h2>${p.title} <small>${foundIn(store.seen, p)} of ${Object.keys(p.lines).length}</small></h2>${p.id === "leaves" ? `<div class="leaves">${Object.keys(p.lines).filter((id) => store.seen[id]).map(leaf).join("")}${[...new Set(Object.keys(p.lines).filter((id) => !store.seen[id]).map(where))].map((l) => `<p class="soft lost">${l}</p>`).join("")}</div>` : `<div class="cast register ${p.id}">${Object.entries(p.lines).map(([id, line]) => {
          const n = store.seen[id];
          return n ? `<div ${p.id === "relics" ? `data-rarity="${relics[id].rarity}"` : ""}>${art[p.id](id)}<p><b>${names[p.id](id)}</b>${p.id === "homes" ? homecomings[id.slice(5)].lines.map((l) => `<span>${l}</span>`).join("") : line}<small>${p.id === "pairs" ? `${pairs[id].text}. ${pairs[id].of.map((w) => weapons[w].name).join(" and ")}. Evolve both and it becomes ${pairs[id].full.name}: ${pairs[id].full.text[0].toLowerCase()}${pairs[id].full.text.slice(1)}. ` : ""}${p.id === "relics" ? `${relics[id].text}.${relics[id].cost ? ` ${relics[id].cost}.` : ""} ` : ""}${p.count(n) ? `${p.count(n)}.` : ""}</small>${["dead", "great", "dark"].includes(p.id) ? habits(id) : ""}</p></div>` : `<div class="blank">${art[p.id](id)}<p><b>${p.id === "homes" ? "Not home yet" : "Not written yet"}</b>${p.id === "pairs" ? `${pairs[id].of.map((w) => weapons[w].name).join(" and ")}, carried together.` : ""}${p.id === "relics" ? `${rarities[relics[id].rarity].name} relic.${relics[id].lock && !store.goals.includes(goalFor(id)) ? ` Goal: ${goals[goalFor(id)].name}.` : ""}` : ""}</p></div>`;
        }).join("")}</div>`}`).join("")}
        ${shelf !== "arms" ? "" : `<h2>Weapon mastery</h2><p>Every enemy you kill with a weapon counts, on ordinary nights. Each step makes that weapon hit harder: ${SKILL.map((r) => `${r.name} at ${r.at.toLocaleString("en")} (${Math.round(r.bonus * 100)}%)`).join(", ")}. It does not help on scored nights.</p><div class="cast register mastery">${Object.entries(weapons).map(([id, w]) => { const n = store.mastery[id] ?? 0, r = rankOf(n), next = SKILL[r]; return `<div class="${n ? "" : "blank"}" ${r === SKILL.length ? 'data-rarity="legendary"' : ""}>${armArt(id, r === SKILL.length ? 5 : r + 1, r === SKILL.length)}<p><b>${w.name}</b>${r ? `${SKILL[r - 1].name}. Hits ${Math.round(bonusOf(r) * 100)}% harder.` : "Not practised yet."}<small>${n.toLocaleString("en")} killed${next ? `, ${(next.at - n).toLocaleString("en")} more to ${next.name}` : ""}.</small></p></div>`; }).join("")}</div>`}
        <div class="row stay"><button data-mat="skin" class="btn main" type="button" data-first data-do="title">Back</button></div></div>`, { mode: "solid" });
    },
    best() {
      show(`<div data-mat="leather" class="sheet"><h1>Best nights</h1>${store.best.length ? `<div class="scroll"><table><tr><th>Keeper</th><th>Night</th><th>Outcome</th><th>Kills</th></tr>${store.best.map((b) => `<tr><td>${keepers[b.keeper]?.name ?? "Unknown"}</td><td>${nights[b.night]?.name ?? ""}${b.vows > 0 ? `, ${Number(b.vows)} ${b.vows === 1 ? "vow" : "vows"}` : ""}</td><td>${b.won ? `Dawn, ${clock(b.t)}` : `Lasted ${clock(b.t)}`}</td><td>${b.kills}</td></tr>`).join("")}</table></div><p class="soft" style="margin-top:16px">${store.runs} nights begun, ${store.wins} finished.${store.endless.t ? ` Longest after dawn: ${clock(store.endless.t)}.` : ""}</p>` : `<p>No nights yet. Go outside and this page will remember you.</p>`}
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="title">Back</button></div></div>`, { mode: "solid" });
    },
    settings() {
      show(`<div data-mat="leather" class="sheet"><h1>Settings</h1>${settingRows()}<div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="title">Done</button>${BOARD ? `<button data-mat="leather" class="btn" type="button" data-do="safe">Keep progress safe</button>` : ""}<button data-mat="leather" class="btn" type="button" data-do="carry">Move progress</button><button class="btn bare" type="button" data-do="wipe">Erase all progress</button></div></div>`, { mode: "solid" });
    },
    /** The same names, with a whole week added up. */
    week(b) {
      const d = b.data, me = store.board, n = (x) => x.toLocaleString("en");
      const rows = d?.rows.map((r, i) => `<tr${r.me ? ` class="me" aria-current="true"` : ""}><td>${i + 1}</td><td>${who(r)}</td><td>${r.nights} of 7</td><td>${r.dawns}</td><td>${n(r.score)}</td></tr>`).join("");
      show(`<div data-mat="leather" class="sheet" id="week"><h1>Leaderboard</h1>${tabs(b.day, true)}<p class="soft">Every daily night from ${dateOf(weekStart(b.day))}, added up.${d ? ` ${n(d.total)} ${d.total === 1 ? "name" : "names"} on it.` : ""} It starts again on Monday.</p>
        <div role="status">${b.error ? `<p>${b.error}</p>` : b.wait ? `<p>Reading the names.</p>` : ""}${d?.place ? `<p>You are <strong>number ${d.place}</strong> of ${n(d.total)}, as ${crest(me)}${withTag(me.name, me.tag)}.</p>` : ""}</div>
        ${d ? (rows ? `<div class="scroll"><table class="board"><tr><th></th><th>Name</th><th>Nights</th><th>Dawns</th><th>Score</th></tr>${rows}</table></div>` : `<p>Nobody has written on it yet.</p>`) : ""}
        <p>Your score from each <strong>daily night</strong> this week is added up. One bad night costs you little, and every night you play helps.</p>
        <div class="row">${b.error ? `<button data-mat="leather" class="btn" type="button" data-do="week:${b.day}">Try again</button>` : ""}<button data-mat="skin" class="btn main" type="button" data-first data-do="title">Done</button></div></div>`, { mode: "solid" });
    },
    /** iPhones will not do it for you, and keep the app's progress apart from Safari's. */
    install() {
      show(`<div data-mat="leather" class="sheet"><h1>Put it on your phone</h1><p>Tallow can sit with your other apps, fill the whole screen, and open without a connection.</p>
        <ol class="steps"><li>Open this page in <strong>Safari</strong>.</li><li>Press the <strong>Share</strong> button.</li><li>Choose <strong>Add to Home Screen</strong>.</li></ol>
        <h2>Bring your progress with you</h2><p>${!BOARD ? `Copy your code from Move progress first. The app starts empty, and you can load it there.` : store.cloud.words ? `The app starts empty. When it opens, go to Settings, then Keep progress safe, and type your six words.` : `The app starts empty. Get your six words first, then type them in the app under Settings, Keep progress safe.`}</p>
        <div class="row">${BOARD ? `<button data-mat="leather" class="btn" type="button" data-do="safe">${store.cloud.words ? "See my six words" : "Get six words"}</button>` : `<button data-mat="leather" class="btn" type="button" data-do="carry">Move progress</button>`}<button data-mat="skin" class="btn main" type="button" data-first data-do="title">Back</button></div></div>`, { mode: "solid" });
    },
    /** Online saves: off, or on with the six words showing. */
    safe() {
      const c = store.cloud, back = `<button class="btn bare" type="button" data-do="settings">Back</button>`;
      show(`<div data-mat="leather" class="sheet carry" id="safe"><h1>Keep progress safe</h1>${c.words ? `
        <p>Your progress is saved online after every night. These six words bring it back on any device.</p>
        <p class="words" id="words">${c.words}</p>
        <p><strong>Write them down or take a picture.</strong> They are the only way in, and nobody can look them up for you. Anyone who has them can load your progress, so keep them to yourself.</p>
        <p id="kept" class="soft" role="status">${c.at ? `Last saved ${new Date(c.at).toLocaleString()}.` : "Not saved yet."}</p>
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="copywords">Copy the words</button><button data-mat="leather" class="btn" type="button" data-do="savenow">Save now</button>${back}</div>
        <div class="row"><button class="btn bare" type="button" data-do="stopsafe">Stop on this device</button><button class="btn bare" type="button" data-do="forget">Delete the online save</button></div>` : `
        <p>Your progress is kept in this browser only. Clear your browser, or change phone, and it is gone.</p>
        <p>You can have a copy kept online too. There is no account and no password, just six words to write down. The copy holds your progress and your name on the board, and is deleted if you do not play for a year.</p>
        <p id="kept" role="status"></p>
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="startsafe">Give me six words</button>${back}</div>
        <label for="mywords">I already have six words</label><textarea id="mywords" rows="2" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
        <div class="row"><button data-mat="leather" class="btn" type="button" data-do="loadwords">Bring it back</button></div>`}</div>`, { mode: "solid" });
    },
    /** Two sets of progress and one place to keep them. Nothing is replaced until somebody says so. */
    clash({ here, there, at }) {
      const side = (s) => `<dl class="facts"><div><dt>Stubs</dt><dd>${num(s.stubs)}</dd></div><div><dt>Keepers</dt><dd>${num(s.keepers.length)}</dd></div><div><dt>Nights played</dt><dd>${num(s.runs)}</dd></div><div><dt>Dawns</dt><dd>${num(s.wins)}</dd></div><div><dt>Goals</dt><dd>${num(s.goals.length)}</dd></div></dl>`;
      show(`<div data-mat="leather" class="sheet" id="clash"><h1>Two sets of progress</h1><p>This device and your online save are different. Choose the one to keep. The other is replaced.</p>
        <h2>This device</h2>${side(here)}<div class="row"><button data-mat="leather" class="btn" type="button" data-do="keep:here">Keep this device</button></div>
        <h2>Online</h2>${at ? `<p class="soft">Saved ${new Date(at).toLocaleString()}.</p>` : ""}${side(there)}<div class="row"><button data-mat="leather" class="btn" type="button" data-do="keep:there">Keep the online one</button></div>
        <div class="row"><button class="btn bare" type="button" data-first data-do="later">Decide later</button></div></div>`, { mode: "solid" });
    },
    carry(code) {
      show(`<div data-mat="leather" class="sheet carry"><h1>Move progress</h1>
        <p>Your stubs, keepers and upgrades are kept in this browser only. To carry them to another phone or computer, copy this code and load it there.</p>
        <label for="mine">Your code</label><textarea id="mine" readonly rows="3" spellcheck="false">${code}</textarea>
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="copycode">Copy code</button><button data-mat="leather" class="btn" type="button" data-do="savecode">Save as file</button></div>
        <label for="theirs">Load a code</label><textarea id="theirs" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Paste a code here"></textarea>
        <p id="carried" role="status"></p>
        <div class="row"><button data-mat="leather" class="btn" type="button" data-do="loadcode">Load code</button><button data-mat="leather" class="btn" type="button" data-do="pickcode">Open file</button><button class="btn bare" type="button" data-do="settings">Back</button></div><input id="codefile" type="file" accept=".txt,text/plain" hidden></div>`, { mode: "solid" });
    },
    help() {
      show(`<div data-mat="leather" class="sheet wide"><h1>How to survive</h1>
        <p>Move with <strong>WASD or the arrow keys</strong>, or press anywhere and drag. Your weapons work by themselves.</p>
        <p>Each keeper has one <strong>skill</strong>. Press <strong>Space or E</strong>, or the button in the corner. On a <strong>controller</strong>, walk with the left stick, use the skill with A or Cross, and pause with Menu or Options. When you level up, the top button (Y, Triangle, or X on a Switch) redraws and the left one (X, Square, or Y on a Switch) banishes. The menus work with a controller too. The ring around the skill button shows when the skill is ready again. At level ${PATH_LEVEL} you choose one of two things for it to turn into.</p>
        <p>A few times a night something happens to the whole place: <strong>${Object.values(happenings).map((h) => h.name.toLowerCase()).join(", ")}</strong>. Each one is announced, and each one is worth something.</p>
        <p>The dead leave <strong>tallow</strong>. It is your XP and your lamp oil. When the lamp runs low your circle of light shrinks, and everything outside the light moves faster.</p>
        <p>Every weapon has a <strong>bar</strong> with five parts. Each part you fill adds something new to it, and it looks worse each time. Fill the whole bar while carrying the charm it names, and it can <strong>evolve</strong>. Once the bar is full, one of your three choices is always that charm, or the evolution itself. Then the bar turns gold and you can fill it again. Anything crowned with candles carries a reliquary.</p>
        <p><strong>Poor boxes</strong> are scattered in the dark, and the map shows where. Rattling means another has turned up. Each one holds a <strong>relic</strong>: common, rare, epic or legendary. Relics stack and last until the night ends. Some boxes are watched.</p>
        <p>Some boxes are nailed shut and <strong>cursed</strong>. They show you what they give and what they take, and you can leave them alone.</p>
        <p><strong>Four things cannot be killed</strong>: ${Object.values(terrors).map((t) => t.name).join(", ")}. Each one tells you what to do when it comes. Do that, and it leaves.</p>
        <p>When you level up you can <strong>redraw</strong> all three cards, or <strong>banish</strong> one so that it is not offered again that night. Very rarely, a crowned enemy or a boss drops an <strong>unpicker</strong>, which cuts one charm out of your coat from the pause menu. A weapon that has already evolved stays evolved without its charm. If your light goes out, your lamp stays where you fell, with the best relic you had. You can go back for it.</p>
        <h2>On the ground</h2><p>Walk into these to pick them up. The glowing ones make you stronger for a few seconds.</p>${onGround()}
        <p>Reach the dawn and you can go in, or <strong>stay out</strong>: another eight minutes, somewhere else, with everything you are carrying. Do it as many times as you can.</p>
        <h2>Places worth walking to</h2><p>Stand still inside the ring until it closes. The map shows where they are.</p><div class="cast">${Object.entries(siteKinds).map(([id, s]) => `<div><canvas data-fig="sites:${id}"></canvas><p><b>${s.name}</b>${s.text}</p></div>`).join("")}</div>
        <p>In every place there is a <strong>job</strong> that somebody has left undone. The map shows where it is. It takes about a minute, it pays a relic, and you lose nothing if you leave it or run out of time.</p>
        <p>Two stalls are open at the <strong>Martinmas Fair</strong>. Stand by one to play. It costs nothing, nobody attacks you while you are playing, and a good score wins a relic.</p>
        <h2>Listening</h2>
        <p>Listen. Three knocks mean something is coming from that side. Whispers mean the lamp is about to gutter. If everything goes quiet, move.</p>
        <p>Late in the night, <strong>the One Before</strong> may come for the lamp. It had it before you did. You cannot hurt it, and if it touches you it takes a third of your health and most of your oil. Keep walking away, and after half a minute it gives up.</p>
        <p>Some weapons <strong>go together</strong>. Carry both halves of a pair and they do something new. Evolve them both and the pair grows into something stronger. The Collection keeps a list.</p>
        <p>After your first dawn you can take a <strong>companion</strong>. If your companion goes down, stand close by to help. Wait too long and you will have to finish the night alone. Every night you both come home from makes your companion better at it.</p>
        <p>Each night is spent in one of five places. Deep water in the <strong>Sunken Fen</strong> slows everyone except the Drowned. Grates in the <strong>Rendering House</strong> glow before they burn, and they burn anyone. In the <strong>Board School</strong>, step into a chalk ring and nothing small can follow you for four seconds. At the <strong>Martinmas Fair</strong>, a roundabout creaks before it starts, and then it carries you round and throws your enemies off.</p>
        <p>There are <strong>ten nights</strong>. Each one you finish opens the next, which is harder, pays more, and adds a rule of its own.</p>
        <div class="row"><button data-mat="leather" class="btn" type="button" data-do="reteach">Show the hints again</button></div>
        <h2>The congregation</h2><div class="cast">${text.bestiary.filter((b) => (["school", "fair"].includes(b[3]) && sprites.land(b[3])) || b[3] !== "chimney" || (store.seen.chimney && sprites.land("chimney"))).map(([id, name, line, where]) => `<div><canvas data-fig="enemies:${id}"></canvas><p><b>${name}</b>${line}${places[where] ? ` <em>Only in ${places[where].name.replace("The", "the")}.</em>` : ""}</p></div>`).join("")}</div>
        <div class="row"><button data-mat="skin" class="btn main" type="button" data-first data-do="title">Back</button></div></div>`, { mode: "solid" });
    },
  };

  const score = (r) => isRush(r.day) ? `<p>Your score is <strong>${r.score.toLocaleString("en")}</strong>: ${r.won ? `all ${RUSH_BOSSES} bosses in ${clock(r.t)}` : `${r.bosses} of ${RUSH_BOSSES} bosses`}, and ${r.kills.toLocaleString("en")} killed.</p>` : `<p>Your score is <strong>${r.score.toLocaleString("en")}</strong>: ${r.won ? `dawn in ${clock(r.t)}` : `lasted ${clock(r.t)}`}, ${r.kills.toLocaleString("en")} killed, ${r.bosses} of ${greatOnes(r.day)} bosses.${isWeek(r.day) ? "" : `${store.daily.streak > 1 ? ` ${store.daily.streak} days in a row.` : ""} Your best is ${store.daily.best.toLocaleString("en")}.`}</p>`;
  const shareButton = (day) => `<button data-mat="leather" class="btn" type="button" data-do="share:${day}">Share result</button>`;
  const crest = ({ name, tag }) => { const c = crestOf(name, tag); return `<span class="crest" style="background:${c.cloth}" aria-hidden="true">${icon(c.mark)}</span>`; };
  const who = (r) => `${crest(r)}${withTag(r.name, r.tag).replace(/ (#\d+)$/, " <small>$1</small>")}${r.me ? "<i> (you)</i>" : ""}`;
  const tabs = (key, sum = false) => { const day = isLong(key) ? dayNumber() : key, on = isRush(key) ? 3 : isWeek(key) ? 2 : sum ? 1 : 0; return `<div class="tabs">${[[`board:${day}`, "Daily night"], [`week:${day}`, "Daily, all week"], [`board:${weekKey(dayNumber())}`, "Weekly challenge"], [`board:${rushKey(dayNumber())}`, "Boss Night"]].map(([to, name], i) => `<button type="button" class="tab" aria-pressed="${on === i}" data-do="${to}">${name}</button>`).join("")}</div>`; };
  const boardButton = (day) => (BOARD ? `<button data-mat="leather" class="btn" type="button" data-do="board:${day}">Leaderboard</button>` : "");
  const shareNote = `<p id="shared" role="status"></p><textarea id="result" rows="5" readonly hidden aria-label="Your result"></textarea>`;

  /** The lid flies open, and everything it might have been goes past before it stops on what it is. A press skips to the end. */
  function shut(run) {
    const id = run.reward.at(-1).id, top = RANKS.indexOf(relics[id].rarity), still = matchMedia("(prefers-reduced-motion: reduce)").matches, calm = still || !store.settings.flashes, spins = store.settings.spin && !still;
    const name = { poorbox: "The poor box", grave: "The grave", job: "Their thanks", stall: "Your prize", oldlamp: "Your old lamp" }[run.opened] ?? "The reliquary";
    const lid = `<span class="lid"><i></i><canvas data-fig="${{ grave: "sites:grave", job: "items:poorbox", stall: "errands:shy" }[run.opened] ?? `items:${run.opened}`}"></canvas></span>`;
    const LAND = 38, tiles = passingBy(run, run.opened === "poorbox" ? "poorbox" : ["reliquary", "stall"].includes(run.opened) && run.great ? "boss" : "crowned", LAND + 6); tiles[LAND] = id;
    show(`<button type="button" class="chest ${calm ? "calm" : ""}" data-first data-do="reveal" aria-label="${name}. Press to see what is inside">${lid}${spins ? `<span class="reel" aria-hidden="true"><span class="strip">${tiles.map((x) => `<span class="tile" data-rarity="${relics[x].rarity}">${icon(x)}</span>`).join("")}</span><b></b></span>` : `<span class="soft" aria-hidden="true">${name}</span>`}</button>`);
    const box = screen.querySelector(".chest"), jolt = () => { const l = box.firstChild; l.classList.remove("jolt"); void l.offsetWidth; l.classList.add("jolt"); };
    const landed = () => { box.dataset.rarity = RANKS[top]; box.dataset.do = "reveal:landed"; box.classList.add("landed"); jolt(); act("land", top); lidTimer = setTimeout(() => act("reveal", "landed"), spins ? 900 : 500); };
    if (!spins) { lidTimer = setTimeout(landed, 200); return; }

    const strip = box.querySelector(".strip"), all = [...strip.children], wide = all[1].offsetLeft - all[0].offsetLeft, from = 3, off = (Math.random() - 0.5) * 0.76, LONG = 3400, mine = ++spin;
    // Moves the middle of tile number `k` under the needle.
    const at = (k) => { strip.style.transform = `translate3d(${-(k + 0.5) * wide}px, 0, 0)`; };
    let began = 0, under = from; at(from); jolt(); act("spin");
    const roll = (now) => {
      if (mine !== spin) return;
      began ||= now;
      const p = Math.min(1, (now - began) / LONG), k = from + (LAND + off - from) * (1 - (1 - p) ** 4), n = Math.floor(k + 0.5);
      at(k);
      if (n !== under) { under = n; act("tick", { n: RANKS.indexOf(relics[tiles[n]].rarity), p }); }
      if (p < 1) return requestAnimationFrame(roll);
      // It stops wherever it stops, then sits square.
      strip.style.transition = "transform .22s ease-out"; at(LAND); all[LAND].classList.add("won"); landed();
    };
    requestAnimationFrame(roll);
  }

  function build(run) {
    const rows = [...run.weapons].sort((a, b) => b.dealt - a.dealt).map((w) => `<li>${art(w.id, w.level, w.evolved)}<div>${(evolutions[w.evolved] ?? weapons[w.id]).name}${barOf(w)}</div><span>${Math.round(w.dealt).toLocaleString("en")} damage</span></li>`);
    const k = keepers[run.keeper], ways = turnedInto(run), turned = ways.length ? { name: ways.map((p) => p.name).join(", and "), text: ways.map((p) => p.text).join(". ") } : null;
    rows.push(`<li class="charm">${icon(k.skill.id)}<div>${k.skill.name}${turned ? `: ${turned.name}` : ""}</div><span>${turned ? turned.text : k.skill.text}</span></li>`);
    return `<ul class="build">${rows.join("")}${run.charms.map((c) => `<li class="charm">${icon(c.id)}<div>${charms[c.id].name}${bar(c.level)}</div><span>${comesTo(charms[c.id].text, c.level)}</span></li>`).join("")}</ul>${run.relics.length ? `<h2>Relics</h2><ul class="relics">${[...run.relics].sort((a, b) => RANKS.indexOf(relics[b.id].rarity) - RANKS.indexOf(relics[a.id].rarity)).map((r) => `<li data-rarity="${relics[r.id].rarity}">${icon(r.id)}<div><b>${relics[r.id].name}${r.n > 1 ? ` ×${r.n}` : ""}</b><span>${rarities[relics[r.id].rarity].name}. ${comesTo(relics[r.id].text, r.n)}${relics[r.id].cost ? `. ${relics[r.id].cost}` : ""}</span></div></li>`).join("")}</ul>` : ""}`;
  }

  /* In play ---------------------------------------------------------------- */
  const last = {};
  const put = (id, v) => { if (last[id] !== v) { last[id] = v; $(id).textContent = v; } };
  const fill = (id, k) => { const v = ((Math.max(0, Math.min(1, k)) - 1) * 100).toFixed(1); if (last[id + "%"] !== v) { last[id + "%"] = v; $(id).style.transform = `translateX(${v}%)`; } };
  $("skull").innerHTML = icon("skull");
  function hud(run) {
    fill("xp", run.xp / run.need);
    if (run.rush) { put("clock", zero(clock(run.t))); put("until", run.bosses.length || run.rush.at >= RUSH_BOSSES ? `boss ${Math.min(RUSH_BOSSES, run.rush.at + 1)} of ${RUSH_BOSSES}` : `next in ${Math.ceil(Math.max(0, run.rush.rest))}`); put("kills", zero(run.kills)); }
    else if (run.last) { put("clock", zero(clock(run.t - run.legAt))); put("until", "on the works road"); put("kills", zero(run.kills)); }
    else { put("clock", zero(clock(run.rest ? run.rest : NIGHT_LENGTH - run.t + run.legAt))); put("until", run.job?.state === "on" ? `${jobs[run.job.id].name}: ${zero(Math.ceil(run.job.left))}` : run.rest ? (everywhere(run) ? "and then the road" : "and the lamp goes out") : run.t - run.legAt < NIGHT_LENGTH ? (run.climb ? "until morning" : "until dawn") : run.climb ? "it is here" : "she is here"); put("kills", zero(run.kills)); }
    const b = run.bosses.find((x) => x.type === lastOf(run)) ?? run.bosses[0], b2 = run.bosses.find((x) => x !== b);
    $("boss").hidden = !b || run.status === "won";
    if (b) { put("bossName", text.bossCards[b.type][0]); fill("bossHp", b.hp / b.maxHp); }
    if (b && $("boss2").hidden !== !b2) $("boss2").hidden = !b2;
    if (b2) { put("boss2Name", text.bossCards[b2.type][0]); fill("boss2Hp", b2.hp / b2.maxHp); }
    const s = keepers[run.keeper].skill, wait = Math.ceil(run.skillT);
    if (last.skill !== s.id) { last.skill = s.id; $("skill").firstChild.innerHTML = icon(s.id); }
    if (last.wait !== wait) { last.wait = wait; $("skill").children[2].textContent = wait ? zero(wait) : ""; $("skill").classList.toggle("ready", !wait); $("skill").setAttribute("aria-label", `${s.name}, ${wait ? `ready in ${wait} seconds` : "ready"}`); }
    const k = (1 - run.skillT / run.skillMax).toFixed(2); if (last.k !== k) { last.k = k; $("skill").style.setProperty("--k", k); }
    const on = Object.keys(run.boons), had = on.join() + run.guard;
    if (last.boons !== had) { last.boons = had; $("boons").innerHTML = on.map((id) => `<div class="boon" style="--c:${boons[id].rgb}">${icon(id)}<span>${zero(boons[id].name)}${id === "shield" ? ` x${run.guard}` : ""}</span><b></b><i></i></div>`).join(""); }
    on.forEach((id, i) => { const el = $("boons").children[i], s = zero(Math.ceil(run.boons[id])); if (el.children[2].textContent !== s) el.children[2].textContent = s; el.children[3].style.transform = `scaleX(${(run.boons[id] / boons[id].lasts).toFixed(3)})`; });
    const key = run.weapons.map((w) => w.id + w.level + (w.evolved ?? "")).join() + run.charms.map((c) => c.id + c.level).join();
    if (key !== kitKey) {
      kitKey = key;
      $("kit").innerHTML = run.weapons.map((w) => `<div class="kit ${w.evolved ? "done" : ""} ${w.rank === SKILL.length ? "master" : ""}">${art(w.id, w.level, w.evolved)}${barOf(w)}</div>`).join("") + run.charms.map((c) => `<div class="kit charm">${icon(c.id)}${bar(c.level)}</div>`).join("");
      for (const c of $("kit").querySelectorAll("canvas")) paint(c);
    }
  }
  function caption(line, ms = 2600) { const c = $("caption"); c.textContent = line; c.classList.add("on"); clearTimeout(capTimer); capTimer = setTimeout(() => c.classList.remove("on"), ms); }
  function card([name, line], ms = 2800) { const c = $("card"); c.innerHTML = `<b>${name}</b><span>${line}</span>`; c.classList.add("on"); clearTimeout(cardTimer); cardTimer = setTimeout(() => c.classList.remove("on"), ms); }
  /** Whether a title is up, and in the upper half, where it would be written over. */
  const titled = () => { const c = $("card"); return c.classList.contains("on") && c.offsetTop < innerHeight * 0.5; };
  let hinted = null;
  function hint(line, skill = false) { if (line === hinted) return; hinted = line; if (line) $("hint").textContent = line; $("hint").classList.toggle("on", !!line); $("skill").classList.toggle("look", !!line && skill); }
  const quiet = () => { hint(null); $("caption").classList.remove("on"); $("card").classList.remove("on"); };

  /** The card that was taken, before the page goes. */
  const take = (i, how = "taken") => { screen.querySelector(".picks")?.classList.add("took"); screen.querySelector(`[data-do="choose:${i}"]`)?.classList.add(how); };
  /** A word that was just changed, on the button that changed it. */
  const picked = (el, key) => { const word = WORDS[store.settings[key]]; el.textContent = word; el.setAttribute("aria-label", `${el.getAttribute("aria-label").split(",")[0]}, ${word}`); };
  return { take, screens, picked, hide, fit: () => dress(screen), hud, hint, caption, card, titled, quiet, showHud: (v) => { $("hud").hidden = !v; kitKey = v ? kitKey : ""; } };
}
