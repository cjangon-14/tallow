/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Draws a run on a 2D canvas. Order: ground, stains, long shadows, bodies,
 * then a low-resolution sheet of darkness with holes burned in it, then the
 * few things that show through the dark (eyes, telegraphs, the watcher).
 */
import { boons } from "../engine/boons.js";
import { PRAYER } from "../engine/happenings.js";
import { pickups } from "../text.js";
import { weaponStats, lookOf } from "../engine/upgrades.js";
import { candleSpots } from "../engine/combat.js";
import { struck } from "./sprites.js";
import { HALF, DOOR, THICK, TALL, wallAt, floorOf } from "../engine/climb.js";
import { burnt, HUSHED } from "../engine/ai.js";
import { dread } from "../engine/hunter.js";
import { frightIds } from "./frights.js";
import { lantern, WAITS } from "../engine/pals.js";
import { jobSpots, FILL, VALVE, WITH } from "../engine/jobs.js";
import { needle, STAND, BAND, GOES, HEADS } from "../engine/stalls.js";
import { trails } from "../engine/data.js";
import { coatOf } from "../engine/craft.js";
import { bodyShows } from "../ghost.js";
import { createPacer, startAt, dots, STEPS } from "../pace.js";
import { featuresIn, grate, inPool, ringLeft, turning } from "../engine/places.js";

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CHUNK = 270;

// What still catches the light from outside it: [x, y, size, brightness].
const EYES = {
  kneeler: [[-2, -65, 13, 0.85]], snuffer: [[13, -52, 8, 0.36]], handmaid: [[14, -28, 7, 0.9], [18, -29, 7, 0.9]],
  still: [[18, -74, 7, 1], [18, -67, 7, 1]], weeper: [[2.7, -55, 6, 0.75], [7, -55, 6, 0.75]], tub: [[7, -91, 7, 0.8], [14, -91, 7, 0.8]],
  deacon: [[-1.5, -167, 14, 1], [9.5, -167, 14, 1]], chorister: [[1, -32, 6, 0.24]],
  bearer: [[18, -66, 6, 0.8], [23, -65, 6, 0.8]], wife: [[2, -86, 9, 1], [8.5, -86, 9, 1], [0, -30, 26, 0.32]], blister: [[0, -28, 20, 0.35]],
  ferryman: [[37, -157, 9, 1], [48, -155, 9, 1]], overseer: [[19, -170, 8, 1], [29, -169, 8, 1], [16, -80, 44, 0.45]],
  saint: [[3, -76, 6, 0.8], [8, -76, 6, 0.8]], drowned: [[18, -65, 6, 0.8], [23, -64, 6, 0.8]], stilt: [[33, -98, 7, 1]], stoker: [[8, -69, 8, 1], [14, -68, 8, 1], [4, -34, 18, 0.5]], melted: [[18, -82, 13, 0.8], [-3, -42, 6, 0.75], [7.5, -43, 6, 0.75]],
  sweep: [[8, -44, 6, 1], [15, -44, 6, 1]], taper: [[3, -92, 24, 0.7]], dipped: [[-4, -60, 6, 0.8], [8.5, -60, 6, 0.8]], morning: [[-12, -203, 13, 0.8], [26, -203, 13, 0.8]],
  barker: [[3, -80, 6, 0.8]], galloper: [[35, -72, 7, 1]], juggler: [[0, -82, 6, 0.8], [7, -82, 6, 0.8]], showman: [[4, -146, 10, 1], [18, -146, 10, 1], [8, -202, 34, 0.4]],
  before: [[45, -62, 26, 0.5]],
  verger: [[16, -117, 7, 1], [23, -116, 7, 1]], digger: [[-13, -22, 22, 0.6]], mute: [[6, -92, 5, 0.7], [14, -92, 5, 0.7]],
  usher: [[9, -86, 6, 0.8], [14, -86, 6, 0.8]], cloak: [[-3, -60, 6, 1], [4, -60, 6, 1]], headmaster: [[7, -170, 10, 1], [19, -170, 10, 1]],
};
const TOP = { verger: 146, digger: 96, mute: 132, kneeler: 76, chorister: 38, snuffer: 102, handmaid: 42, still: 82, weeper: 70, tub: 102, bearer: 98, wife: 98, saint: 100, drowned: 78, stilt: 112, stoker: 82, melted: 84, sweep: 60, taper: 106, dipped: 92, usher: 100, dunce: 114, cloak: 82, barker: 98, galloper: 92, juggler: 100 };
const GAIT = { verger: 5, digger: 8, mute: 5, chorister: 18, snuffer: 9, handmaid: 15, weeper: 7, tub: 6, deacon: 9, render: 4, bearer: 9, wife: 6, blister: 15, saint: 4, drowned: 9, stilt: 8, stoker: 8, melted: 7, ferryman: 6, overseer: 8, sweep: 13, taper: 9, dipped: 6, morning: 4, usher: 8, dunce: 6, cloak: 6, headmaster: 6, before: 6, barker: 8, galloper: 13, juggler: 9, showman: 6 }; // frames a second
const at = (list, k) => list[clamp(Math.floor(k * list.length), 0, list.length - 1)];

/** Which drawing something is, right now. */
function pose(e, s, time, frozen) {
  const S = s.sets, k = e.max ? 1 - e.st / e.max : 0;
  if (e.type === "render") return e.state === "walk" ? S.walk[Math.floor(e.age * GAIT.render) % S.walk.length] : S.open[Math.floor(time * 6) % 4];
  if (e.type === "deacon") {
    if (e.state === "reach") return at(S.reach, 1 - e.st / 0.85);
    if (e.state === "lunge") return at(S.lunge, 1 - e.st / 0.5);
    if (S[e.state]) return S[e.state][Math.floor(time * 7) % S[e.state].length];
  }
  if ((e.type === "ferryman" || e.type === "overseer") && S[e.state] && !/walk|wind|hit/.test(e.state)) return e.state === "charge" ? S.charge[Math.floor(time * 13) % 6] : at(S[e.state], k);
  if (e.type === "morning" && S[e.state] && !/walk|wind|hit/.test(e.state)) return e.state === "reach" ? S.reach[Math.floor(time * 6) % 4] : at(S[e.state], k);
  if (e.type === "showman" && S[e.state] && !/walk|wind|hit/.test(e.state)) return e.state === "call" ? at(S.call, k) : S[e.state][Math.floor(time * (e.state === "waltz" ? 11 : 9)) % S[e.state].length];
  if (e.type === "headmaster" && S[e.state] && !/walk|wind|hit/.test(e.state)) return e.state === "call" ? at(S.call, k) : S[e.state][Math.floor(time * 8) % 4];
  if (e.type === "under") {
    // Up through the ground, a while in the open, and down again.
    const out = Math.min(e.max - e.st, e.st) / 0.24;
    return e.state === "up" && out < 1 ? at(S.rise, out) : S.walk[Math.floor(time * 13 + e.phase * 3) % S.walk.length];
  }
  if (e.type === "still" && (frozen || e.state === "held")) return S.held[Math.floor(e.phase) % 4];
  if (frozen) return S.walk[Math.floor(e.phase) % S.walk.length];
  if (e.state === "wind") return at(S.wind, k * 1.3);
  if (e.state === "hit") return at(S.hit, k);
  const n = S.walk.length;
  if (e.type === "kneeler") return S.walk[Math.floor(((e.age * 5 + e.phase) / TAU) * n) % n];
  return S.walk[Math.floor((e.type === "still" ? time * 22 : e.age * GAIT[e.type]) + e.phase * 3) % n];
}

export function createRenderer(canvas, sprites, settings, look = {}) {
  const g = canvas.getContext("2d", { alpha: false });
  const keyName = document.querySelector("#skill .keys"), thumbs = matchMedia("(pointer: coarse)");
  const pressing = () => (thumbs.matches && !document.body.classList.contains("pad") ? "the skill button" : keyName?.textContent || "Space");
  const dark = document.createElement("canvas"), d = dark.getContext("2d");
  let land = sprites.land("yard"), features = [], stepped = null, foot = 1, prints = [];
  let W = 1, H = 1, dpr = 1, fine = 2, zoom = 1, time = 0;
  let shake = 0, hurt = 0, dawn = 0, faceT = 0, faceKind = 0, faceId = "face", watcher = null, stares = null, fake = 0, fakeTo = 0, print = null, readied = 0;
  let parts = [], stains = [], fx = [], effigies = new Map(), corpseLights = [], dead = [], fallen = 0;
  const cam = { x: 0, y: 0 };
  const visible = [];

  const pacer = createPacer(thumbs.matches ? startAt(navigator.deviceMemory ?? 8, navigator.hardwareConcurrency ?? 8) : 0);
  /** Draws as much as the settings, or the pacer, now say. */
  function grade() { fine = STEPS[pacer.step(settings.graphics)].fine; document.body.classList.toggle("plain", !fine); resize(); }
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    W = r.width; H = r.height;
    dpr = dots(window.devicePixelRatio, STEPS[pacer.step(settings.graphics)].sharp);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    dark.width = Math.ceil(W / 5); dark.height = Math.ceil(H / 5);
  }
  grade();

  let notes = [];
  /** Says what something did, over the keeper's head. Newer ones push older ones up. `low` puts it by their feet, when there is something written above. */
  function note([title, line, rgb], low = false) { if (low) notes = []; notes = [{ low, title: title.replaceAll("0", "O"), line, rgb, t: 0 }, ...notes].slice(0, W < 680 || H < 480 ? 1 : 3); }
  /** Outlined, so it can be read over anything. */
  function words(s, x, y, font, fill, edge) { g.font = font; g.lineJoin = "round"; g.lineWidth = edge; g.strokeStyle = "rgba(8,4,2,.9)"; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); }
  const loose = (d) => boons[d.kind] || ["oil", "broth", "lure", "passing", "unpicker"].includes(d.kind);
  function signs(run, px, py, dt) {
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    if (run.status !== "dead") for (const d of run.drops) {
      if (!loose(d)) continue;
      const far = Math.hypot(d.x - px, d.y - py), k = boons[d.kind] ? 1 : clamp((190 - far) / 50, 0, 1);
      if (!k) continue;
      g.globalAlpha = k * 0.95; words(pickups[d.kind][0].replaceAll("0", "O"), toX(d.x), toY(d.y) + 24, '20px "Pirata One"', boons[d.kind] ? `rgb(${boons[d.kind].rgb})` : "#f0dca6", 4);
    }
    const x = clamp(toX(px), Math.min(W / 2, 170), Math.max(W / 2, W - 170));
    let y = Math.max(toY(py) - 62 * zoom, H < 480 ? 166 : 0);
    for (const n of notes) {
      n.t += dt; if (n.low) y = toY(py) + 78 * zoom + 21;
      const up = Math.min(1, n.t * 7), out = clamp((2.6 - n.t) * 2.5, 0, 1);
      g.globalAlpha = up * out;
      words(n.line, x, y - n.t * 5, 'italic 19px "Fell"', "#f6e8c2", 4);
      words(n.title, x, y - 21 - n.t * 5, `${Math.round(24 + 8 * up)}px "Pirata One"`, `rgb(${n.rgb})`, 6);
      y -= 56;
    }
    notes = notes.filter((n) => n.t < 2.6); g.globalAlpha = 1;
  }

  // The app's pictures are only made ready to draw when they are first needed, which shows. These are the ones needed next.
  let soon = [], met = new Set();
  function meet(id, sets) { if (met.has(id)) return; met.add(id); for (const s of sets) soon.push(...(s.img ? [s.img] : []), ...Object.values(s.sets ?? {}).flat()); }
  /** A few of them, for as long as nobody would notice. */
  function getReady() { for (const until = performance.now() + 1.5; soon.length;) { void soon.shift().canvas; if (performance.now() > until) return; } }

  function reset() { notes = []; parts = []; stains = []; fx = []; effigies = new Map(); corpseLights = []; dead = []; fallen = 0; shake = hurt = dawn = faceT = fake = fakeTo = 0; watcher = stares = print = null; zoom = 0; soon = []; met = new Set(); }

  function puff(x, y, n, color, speed, size = 2, life = 0.6, up = 0) {
    if (parts.length > [90, 240, 420][fine]) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = speed * (0.3 + Math.random());
      parts.push({ x, y, z: 8 + Math.random() * 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: 30 + Math.random() * 60 + up, life: life * (0.6 + Math.random() * 0.7), max: life, color, size: size * (0.6 + Math.random() * 0.9) });
    }
  }

  function handle(e, run) {
    const p = run.player;
    if (e.t === "hit") { if (e.crit) puff(e.x, e.y, 5, "#f5c46a", 130, 2.8, 0.4, 30); else if (Math.random() < 0.5) puff(e.x, e.y, 1, "#d9b469", 50, 1.8, 0.35); }
    // A whole crowd lying down at once.
    else if (e.t === "laid") { dead.push({ x: e.x, y: e.y + e.r * 0.6, type: e.type, face: e.face ?? 1, k: 1, t: 0, burn: 0.6 + Math.random() * 1.2 }); if (dead.length > 90) dead.shift(); }
    else if (e.t === "die") {
      puff(e.x, e.y, e.boss ? 60 : e.elite ? 24 : 5, Math.random() < 0.5 ? "#c9b377" : "#5e1712", e.boss ? 190 : 85, e.elite || e.boss ? 4 : 2.4, 0.7);
      dead.push({ x: e.x, y: e.y + e.r * 0.6, type: e.type, face: e.face ?? 1, k: e.elite ? 1.5 : 1, t: 0, burn: e.boss ? 1.8 : 0.55 });
      if (dead.length > 90) dead.shift();
      stains.push({ x: e.x, y: e.y, s: e.r / 14, a: Math.random() * TAU, t: 1 });
      while (stains.length > [20, 70, 130][fine]) stains.shift();
      if (e.boss || e.elite) corpseLights.push({ x: e.x, y: e.y, t: 1.4, r: e.boss ? 380 : 170 });
      if (e.boss) shake = Math.max(shake, 18);
    } else if (e.t === "clank") puff(e.x, e.y - 40, 3, "#ffd58a", 150, 1.8, 0.28, 30);
    else if (e.t === "spade") puff(e.x + 10, e.y, 8, "#4a3826", 130, 3.2, 0.7, 90);
    else if (e.t === "digs") { puff(e.x, e.y, 12, "#4a3826", 70, 3.2, 1.2, 20); shake = Math.max(shake, 3); }
    else if (e.t === "swing") fx.push({ k: "swing", a: e.a, arc: e.arc, r: e.reach, look: e.k ?? 0, t: 0, life: 0.24 });
    else if (e.t === "toll") { fx.push({ k: "toll", x: e.x, y: e.y, r: e.r, t: 0, life: e.big ? 0.7 : 0.45, big: e.big, bell: e.bell }); if (e.big) shake = Math.max(shake, 5); }
    else if (e.t === "bolt") { fx.push({ k: "bolt", x: e.x, y: e.y, pts: e.pts, r: e.r, look: e.k, seed: Math.random() * 9, t: 0, life: 0.3 }); puff(e.x, e.y, 5, "#bcd0ff", 130, 2.2, 0.4, 60); if (e.r) shake = Math.max(shake, 3); }
    else if (e.t === "grab") puff(e.x, e.y, 7, "#2f2740", 80, 3, 0.5, 50);
    else if (e.t === "thud") { fx.push({ k: "slam", x: e.x, y: e.y, r: e.r, t: 0, life: 0.4 }); puff(e.x, e.y, 9, "#7a1c14", 120, 2.8, 0.5, 60); shake = Math.max(shake, 4); }
    else if (e.t === "saltburst") { fx.push({ k: "saltburst", x: e.x, y: e.y, r: e.r, t: 0, life: 0.4 }); puff(e.x, e.y, 10, "#efe8d4", 150, 2.4, 0.5, 50); }
    else if (e.t === "burst") { fx.push({ k: "burst", x: e.x, y: e.y, r: e.r, t: 0, life: 0.28 }); puff(e.x, e.y, 3, "#ff9d3a", 120, 2.2, 0.4); }
    else if (e.t === "hurt") { hurt = 1; shake = Math.max(shake, 4 + e.amount * 0.35); puff(p.x, p.y, 6, "#6d1712", 90, 2.4, 0.5); }
    else if (e.t === "strike") { fx.push({ k: "strike", x: e.x, y: e.y, a: e.a, len: e.len, t: 0, life: 0.22 }); shake = Math.max(shake, 7); }
    else if (e.t === "breath") { fx.push({ k: "breath", x: e.x, y: e.y, a: e.a, len: e.len, t: 0, life: 0.34, seed: Math.random() * 9 }); }
    else if (e.t === "slam") { fx.push({ k: "slam", x: e.x, y: e.y, r: e.r, t: 0, life: 0.5 }); puff(e.x, e.y, 14, "#6b5a40", 190, 3.2, 0.55); shake = Math.max(shake, 8); }
    else if (e.t === "pop") { fx.push({ k: "slam", x: e.x, y: e.y, r: e.r, t: 0, life: 0.4 }); fx.push({ k: "burst", x: e.x, y: e.y - 14, r: e.r, t: 0, life: 0.3 }); puff(e.x, e.y, 9, "#8c2416", 170, 3.6, 0.6, 30); puff(e.x, e.y, 5, "#e8a04a", 150, 3, 0.5, 30); shake = Math.max(shake, 4); }
    else if (e.t === "splat") puff(e.x, e.y, 9, "#d8c48a", 110, 3, 0.5, 30);
    else if (e.t === "grab" || e.t === "stab" || e.t === "net") fx.push({ k: "strike", x: e.x, y: e.y, a: e.a, len: e.len, t: 0, life: 0.22 });
    else if (e.t === "stoke" || e.t === "flood" || e.t === "rage") shake = Math.max(shake, 10);
    else if (e.t === "vent") { puff(e.x, e.y, 14, "#f0913a", 130, 3, 0.7, 110); if (Math.hypot(e.x - p.x, e.y - p.y) < 260) shake = Math.max(shake, 3); }
    else if (e.t === "wade") puff(e.x, e.y + 8, 8, run.climb ? "#f0dca0" : "#5d7566", 90, 2.6, 0.5, 40);
    else if (e.t === "hatch") { shake = Math.max(shake, 9); for (const x of [-80, 0, 80]) puff(x, e.y + 30, 12, "#6b5a4c", 120, 3.4, 0.9, 30); }
    else if (e.t === "ray") { fx.push({ k: "strike", x: e.x, y: e.y, a: e.a, len: e.len, t: 0, life: 0.3 }); shake = Math.max(shake, 5); }
    else if (e.t === "noon") shake = Math.max(shake, 9);
    else if (e.t === "thorns") { fx.push({ k: "thorns", x: e.x, y: e.y, r: e.r, t: 0, life: 0.38, q: Math.random() * TAU }); puff(e.x, e.y, 10, "#96200f", 190, 3, 0.45, 30); }
    else if (e.t === "erupt") { puff(e.x, e.y, 16, "#4a3826", 150, 3.8, 0.7, 70); shake = Math.max(shake, 5); }
    else if (e.t === "raise") puff(e.x, e.y, 9, "#4a3826", 80, 3.2, 0.6, 40);
    else if (e.t === "jaws") { fx.push({ k: "jaws", x: e.x, y: e.y, r: e.r, look: e.k, t: 0, life: 0.45 }); puff(e.x, e.y, 6, "#6d1712", 110, 2.8, 0.5, 30); }
    else if (e.t === "stitch") { fx.push({ k: "stitch", pts: e.pts, look: e.k ?? 0, cut: e.cut, t: 0, life: 0.34 }); for (const [x, y] of e.pts.slice(1)) puff(x, y + 14, 2, "#96200f", 70, 2.2, 0.35, 20); }
    else if (e.t === "clamp") { fx.push({ k: "clamp", x: e.x, y: e.y, r: e.r, t: 0, life: 0.4 }); puff(e.x, e.y, 5, "#2b2422", 70, 3.5, 0.7, 40); }
    else if (e.t === "spit") puff(e.x + Math.cos(e.a) * 14, e.y - 30, 5, "#e0cc92", 60, 2.4, 0.45);
    else if (e.t === "splash") { puff(e.x, e.y, 9, "#dcc88e", 110, 3, 0.5); shake = Math.max(shake, 3); }
    else if (e.t === "blocked") { puff(e.x, e.y - 10, 12, "#a98052", 170, 2.8, 0.5, 40); shake = Math.max(shake, 3); }
    else if (e.t === "kneel") fx.push({ k: "toll", x: e.x, y: e.y, r: e.r, t: 0, life: 0.7, big: true });
    else if (e.t === "lamplit") { corpseLights.push({ x: e.x, y: e.y - 40, t: 1, r: 260 }); fx.push({ k: "burst", x: e.x, y: e.y - 40, r: settings.flashes ? 120 : 40, t: 0, life: 0.35 }); puff(e.x, e.y - 20, 14, "#ffd58a", 150, 2.6, 0.6, 40); }
    else if (e.t === "spill") puff(e.x, e.y, 2, "#d8c48a", 50, 2.6, 0.4);
    else if (e.t === "falsedawn") fakeTo = 1;
    else if (e.t === "dusk") fake = fakeTo = 0;
    else if (e.t === "boss" || e.t === "hush") fakeTo = 0;
    else if (e.t === "stares") stares = { t: 0, dur: e.dur, all: Array.from({ length: 70 }, () => [Math.random() * TAU, 24 + Math.random() ** 0.7 * 330, 0.6 + Math.random() * 1.1, Math.random()]) };
    else if (e.t === "pull") { puff(e.x, e.y + 8, 9, "#5a4128", 90, 3, 0.6, 50); shake = Math.max(shake, 4); }
    else if (e.t === "unbehind" || e.t === "terrorend") puff(e.x, e.y, 16, "#2a2733", 70, 4, 1, 60);
    else if (e.t === "terror") puff(e.x, e.y, 12, "#1c1a24", 60, 4, 0.9, 50);
    else if (e.t === "watcher") watcher = { a: e.a, t: 0, dur: e.dur };
    else if (e.t === "burst-out") shake = Math.max(shake, 9);
    else if (e.t === "skill") {
      if (e.id === "flare") { corpseLights.push({ x: e.x, y: e.y, t: 1, r: 430 }); fx.push({ k: "burst", x: e.x, y: e.y - 14, r: 230, t: 0, life: settings.flashes ? 0.45 : 0.01 }); puff(e.x, e.y - 14, 26, "#ffd58a", 300, 2.8, 0.6); shake = Math.max(shake, 6); }
      else if (e.id === "charge") shake = Math.max(shake, 5);
      else if (e.id === "rollcall") { fx.push({ k: "toll", x: e.x, y: e.y, r: 280, big: true, t: 0, life: 0.7 }); puff(e.x, e.y - 20, 12, "#efe6c8", 150, 2.2, 0.8, 50); }
      else if (e.id === "pit") { shake = Math.max(shake, 8); puff(e.x, e.y, 26, "#4a3826", 220, 3.8, 0.8, 70); }
      else if (e.id === "catch") puff(e.x, e.y - 20, 12, "#ffd98a", 130, 2.4, 0.6, 30);
      else if (e.id === "daybreak") puff(e.x, e.y - 20, 18, "#ffd58a", 120, 2.4, 1.4, 50);
      else fx.push({ k: "slam", x: e.x, y: e.y, r: 125, t: 0, life: 0.5 });
    }
    else if (e.t === "thrown") { fx.push({ k: "thrown", x: e.x, y: e.y, list: e.list, lit: e.lit, t: 0, life: 0.3 }); shake = Math.max(shake, 5); }
    else if (e.t === "catch") puff(e.x, e.y - 12, 3, "#ffe3a0", 90, 2, 0.3, 20);
    else if (e.t === "headhit") { puff(e.x, e.y - 22, 10, "#e8dcba", 170, 3, 0.5, 40); shake = Math.max(shake, 3); }
    else if (e.t === "headmiss" || e.t === "headup") puff(e.x, e.y, 5, "#6b5a40", 60, 2.4, 0.4, 20);
    else if (e.t === "weighed") puff(e.x, e.y - 60, e.good ? 14 : 4, e.good ? "#ffd98a" : "#5a4a3a", 120, 2.6, 0.6, 40);
    else if (e.t === "jobstep") { corpseLights.push({ x: e.x, y: e.y, t: 1, r: 190 }); puff(e.x, e.y - 14, 12, "#ffd98a", 110, 2.4, 0.7, 50); }
    else if (e.t === "unhunted" || e.t === "undouble") puff(e.x, e.y, 16, "#2a2733", 70, 4, 1, 60);
    else if (e.t === "caught") { hurt = 1; shake = Math.max(shake, 14); puff(e.x, e.y, 26, "#2a2733", 150, 4.4, 1, 60); }
    else if (e.t === "ringed") fx.push({ k: "toll", x: e.x, y: e.y, r: e.r, t: 0, life: 0.5 });
    else if (e.t === "rubbed") for (let i = 0; i < 14; i++) puff(e.x + Math.cos(i * 0.449) * e.r, e.y + Math.sin(i * 0.449) * e.r, 1, "#e8e6d6", 34, 2.6, 0.7, 10);
    else if (e.t === "schoolbell") { fx.push({ k: "toll", x: e.x, y: e.y - 40, r: 200, t: 0, life: 0.7, big: true }); shake = Math.max(shake, 5); }
    else if (e.t === "crouch") puff(e.x, e.y, 5, "#8c8062", 60, 2.6, 0.5, 20);
    else if (e.t === "dug") puff(e.x + 10, e.y, 12, "#5d452b", 110, 3, 0.6, 60);
    else if (e.t === "bite") puff(e.x, e.y, 4, "#8d1a10", 90, 2.4, 0.4, 30);
    else if (e.t === "palhurt" || e.t === "paldown") puff(e.x, e.y, e.t === "paldown" ? 14 : 5, "#96200f", 90, 2.6, 0.5, 30);
    else if (e.t === "palup") { corpseLights.push({ x: e.x, y: e.y, t: 0.8, r: 150 }); puff(e.x, e.y, 14, "#ffd58a", 110, 2.4, 0.6, 50); }
    else if (e.t === "elsewhere") { stains = []; dead = []; prints = []; effigies = new Map(); corpseLights = []; }
    else if (e.t === "work") puff(e.x, e.y + 4, 6, e.kind === "grave" ? "#5d452b" : e.kind === "bell" ? "#c79a45" : "#d8c48a", 80, 2.8, 0.5, 40);
    else if (e.t === "offering") { hurt = 0.7; puff(p.x, p.y, 18, "#96200f", 130, 3, 0.7, 60); }
    else if (e.t === "sworn") { shake = Math.max(shake, 10); puff(p.x, p.y, 22, "#96200f", 180, 3, 0.7, 40); }
    else if (e.t === "relight") { corpseLights.push({ x: p.x, y: p.y, t: 1.8, r: 560 }); shake = 14; }
    else if (e.t === "boss" || e.t === "phase2") shake = Math.max(shake, 12);
    else if (e.t === "evolve" || e.t === "bound") corpseLights.push({ x: p.x, y: p.y, t: 1.2, r: 420 });
  }

  /** Dark again, on the far side of a dawn. */
  const nightfall = () => { dawn = 0; dead = []; };
  /** How long each of them stays. The slow ones come up out of the dark first. */
  const STAY = { face: 0.62, hand: 1.05, hang: 1, eyes: 1.15, press: 1.9, wick: 1.25, tall: 0.85, listener: 0.8 };
  const showFace = (id = "face") => { faceId = STAY[id] ? id : "face"; faceT = STAY[faceId]; faceKind = Math.random(); if (faceId !== "press") shake = Math.max(shake, 16); if (faceId === "hand") print = { t: 0, x: 0.3 + Math.random() * 0.4, r: (Math.random() - 0.5) * 0.5 }; return faceT; };

  /* Pieces ---------------------------------------------------------------- */
  const toX = (x) => (x - cam.x) * zoom + W / 2;
  const toY = (y) => (y - cam.y) * zoom + H / 2;

  /** Deep water, and grates in every state from cold to alight. Both lie under everything else. */
  function floorwork(run) {
    if (prints.length) footprints();
    for (const f of features) {
      if (f.kind === "pool") {
        const s = land.pool; sprite(s.img, s, f.x, f.y, f.turn ? 1 : -1, f.r / 100);
        // Rings on the water, from nothing you can see.
        const k = (time * 0.35 + f.off) % 1; g.globalAlpha = (1 - k) * 0.3; g.strokeStyle = "#8fa898"; g.lineWidth = zoom; g.beginPath(); g.ellipse(toX(f.x + Math.sin(f.off) * f.r * 0.4), toY(f.y + Math.cos(f.off * 3) * f.r * 0.2), f.r * 0.4 * k * zoom, f.r * 0.22 * k * zoom, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
        continue;
      }
      if (f.kind === "chalk") { chalkRing(run, f); continue; }
      if (f.kind === "round") { roundabout(run, f); continue; }
      const s = land.vent, { glow, burn } = grate(f, run.clock), r = f.r * zoom; sprite(s.img, s, f.x, f.y, 1, f.r / 46);
      if (!glow) continue;
      g.globalAlpha = 0.25 + glow * 0.6; g.drawImage(sprites.spark, toX(f.x) - r, toY(f.y) - r * 0.65, r * 2, r * 1.3);
      if (!burn) { g.strokeStyle = "#e0452a"; g.lineWidth = (1.5 + glow * 2) * zoom; g.globalAlpha = 0.35 + glow * 0.6; g.beginPath(); g.ellipse(toX(f.x), toY(f.y), r * 1.02, r * 0.68, 0, -Math.PI / 2, -Math.PI / 2 + glow * TAU); g.stroke(); }
      g.globalAlpha = 1;
    }
  }

  /** It shakes before it goes, and there is a ring round it that fills. */
  function roundabout(run, f) {
    const s = land.round, r = f.r * zoom, { a, warn, speed } = turning(f, run.clock), j = warn ? Math.sin(time * 46) * 1.4 * warn * zoom : 0, x = toX(f.x) + j, y = toY(f.y); if (x < -r * 1.3 || x > W + r * 1.3 || y < -r * 1.3 || y > H + r * 1.3) return;
    const n = r / 102; g.save(); g.translate(x, y); g.scale(1, 0.92); g.rotate(a); g.drawImage(s.img, (-s.w / 2) * n, (-(s.h - s.foot)) * n, s.w * n, s.h * n); g.restore();
    if (warn) { g.strokeStyle = "#ffc46a"; g.globalAlpha = 0.35 + warn * 0.6; g.lineWidth = (2 + warn * 2) * zoom; g.beginPath(); g.ellipse(x, y, r * 1.03, r * 0.95, 0, -Math.PI / 2, -Math.PI / 2 + warn * TAU); g.stroke(); }
    if (speed) { g.strokeStyle = "#e0452a"; g.lineWidth = 3 * zoom; for (let i = 0; i < 4; i++) { const q = a + (i / 4) * TAU; g.globalAlpha = 0.5 * Math.min(1, speed); g.beginPath(); g.ellipse(x, y, r * 1.05, r * 0.97, 0, q, q + 0.9); g.stroke(); } }
    g.globalAlpha = 1;
  }

  /** Drawn right round and gone over twice, with every name in the class on the outside. */
  function chalkRing(run, f) {
    const left = ringLeft(run, f), held = run.ring?.key === f.key, x = toX(f.x), y = toY(f.y), r = f.r * zoom; if (x < -r * 1.4 || x > W + r * 1.4 || y < -r * 1.4 || y > H + r * 1.4) return;
    g.save(); g.lineCap = "round"; g.strokeStyle = "#e8e6d6";
    if (!left) { g.globalAlpha = 0.14; g.lineWidth = 5 * zoom; g.setLineDash([16 * zoom, 22 * zoom]); g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.stroke(); return g.restore(); }
    if (held) { g.globalAlpha = 0.13; g.fillStyle = "#fbf8e4"; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.fill(); }
    const from = f.off, to = from + TAU * left;
    for (const [k, w, o] of [[1, 3.4, 0.9], [0.95, 1.4, 0.55], [1.045, 1.1, 0.4]]) { g.globalAlpha = held ? o : o * 0.7; g.lineWidth = w * zoom; g.beginPath(); for (let i = 0; i <= 44; i++) { const q = from + ((to - from) * i) / 44, j = 1 + Math.sin(i * 7.3 + f.off * 9) * 0.008; g[i ? "lineTo" : "moveTo"](x + Math.cos(q) * r * k * j, y + Math.sin(q) * r * 0.92 * k * j); } g.stroke(); }
    // Ticks, one for each of them, and the last one missing.
    g.globalAlpha = held ? 0.8 : 0.5; g.lineWidth = 1.6 * zoom; for (let i = 0; i < 11; i++) { const q = f.off + (i / 12) * TAU, u = x + Math.cos(q) * r * 1.13, v = y + Math.sin(q) * r * 1.04; g.beginPath(); g.moveTo(u - 4 * zoom, v); g.lineTo(u - zoom, v + 3 * zoom); g.lineTo(u + 4 * zoom, v - 4 * zoom); g.stroke(); }
    g.restore();
  }

  /** Whoever came with you: walking, digging, or down with a ring round them that runs out. */
  function friend(q, x, y) {
    const s = sprites.pals[q.id]; if (!s) return;
    if (q.state === "down") {
      const X = toX(x), Y = toY(y), r = 40 * zoom, k = clamp(q.st / WAITS, 0, 1);
      g.save(); g.lineCap = "round"; g.globalAlpha = 0.85; g.strokeStyle = "#1a0c05"; g.lineWidth = 6 * zoom; g.beginPath(); g.ellipse(X, Y, r, r * 0.87, 0, 0, TAU); g.stroke(); g.strokeStyle = k < 0.35 ? "#e0452a" : "#ffc46a"; g.lineWidth = 3.4 * zoom; g.beginPath(); g.ellipse(X, Y, r, r * 0.87, 0, -Math.PI / 2, -Math.PI / 2 + k * TAU); g.stroke();
      if (q.up > 0) { g.strokeStyle = "#c8f0a0"; g.lineWidth = 5 * zoom; g.beginPath(); g.ellipse(X, Y, r * 0.8, r * 0.7, 0, -Math.PI / 2, -Math.PI / 2 + clamp(q.up / 1.2, 0, 1) * TAU); g.stroke(); }
      g.restore(); g.globalAlpha = 0.9; return sprite(s.sets.walk[0], s, x, y + 5, q.face, 1, 0.5 + Math.sin(time * 4) * 0.03), (g.globalAlpha = 1);
    }
    if (q.hurtT > 0 && Math.floor(time * 14) % 2 && settings.flashes) g.globalAlpha = 0.55;
    const strip = q.state === "dig" ? s.sets.dig : s.sets.walk, f = q.state === "dig" ? time * 14 : q.moving ? time * (q.id === "dog" ? 16 : 11) : 0;
    if (q.state === "dig" && Math.random() < 0.4) puff(x + q.face * 14, y, 1, "#5d452b", 70, 2.8, 0.4, 50);
    sprite(strip[Math.floor(f) % strip.length], s, x, y + 5, q.face); g.globalAlpha = 1;
  }

  /** An open grave, far too wide, with hands around the inside of it. */
  function grave(h) {
    const k = Math.min(1, (h.max - h.t) * 4, h.t * 3), x = toX(h.x), y = toY(h.y + 8), r = h.r * zoom * k;
    g.save(); g.fillStyle = "#3b2a1a"; g.beginPath(); for (let i = 0; i <= 40; i++) { const q = (i / 40) * TAU, w = 1 + Math.sin(i * 5.3) * 0.045; g.lineTo(x + Math.cos(q) * r * w, y + Math.sin(q) * r * 0.86 * w); } g.fill();
    g.fillStyle = "#170d07"; g.beginPath(); g.ellipse(x, y, r * 0.9, r * 0.77, 0, 0, TAU); g.fill(); g.fillStyle = "#050202"; g.beginPath(); g.ellipse(x, y + r * 0.03, r * 0.62, r * 0.52, 0, 0, TAU); g.fill();
    // Going round and down.
    g.strokeStyle = "#5a4028"; g.lineCap = "round"; for (let i = 0; i < 26; i++) { const z = 1 - ((time * 0.55 + i * 0.381) % 1), q = i * 2.4 - z * 2.2; g.globalAlpha = 0.75 * z; g.lineWidth = 3 * zoom * z; g.beginPath(); g.ellipse(x, y, r * 0.88 * z, r * 0.75 * z, 0, q, q + 0.32); g.stroke(); }
    g.globalAlpha = 1; for (let i = 0; i < 11; i++) { const q = (i / 11) * TAU + 0.3, bx = x + Math.cos(q) * r * 0.86, by = y + Math.sin(q) * r * 0.74, up = (17 + Math.sin(time * 5 + i * 2) * 5) * zoom * k, lean = -Math.cos(q) * 9 * zoom; g.strokeStyle = "#1c130d"; g.lineWidth = 6.5 * zoom; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + lean, by - up); g.stroke(); g.strokeStyle = "#94937f"; g.lineWidth = 3.8 * zoom; g.stroke(); g.lineWidth = 1.7 * zoom; for (const f of [-0.6, 0, 0.6]) { g.beginPath(); g.moveTo(bx + lean, by - up); g.lineTo(bx + lean * 1.3 + Math.sin(f) * 8 * zoom, by - up - Math.cos(f) * 8 * zoom); g.stroke(); } }
    g.restore();
  }

  /** The ring of silence: chalk, stitches, and nothing moving inside it. */
  function circle(w) {
    const x = toX(w.x), y = toY(w.y + 8), k = Math.min(1, w.t * 1.6, (w.max - w.t) * 5), r = w.r * zoom * (0.9 + 0.1 * k);
    g.save(); g.globalAlpha = k * 0.2; g.fillStyle = "#d9d3bd"; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.fill();
    g.lineCap = "round"; g.strokeStyle = "#efe6c8"; g.globalAlpha = k * 0.85; g.lineWidth = 2.6 * zoom; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.stroke();
    // What is left of the four seconds, as stitches.
    g.lineWidth = 2 * zoom; const n = 40; for (let i = 0; i < Math.ceil((w.t / w.max) * n); i++) { const q = (i / n) * TAU - Math.PI / 2; g.beginPath(); g.moveTo(x + Math.cos(q) * r * 0.93, y + Math.sin(q) * r * 0.86); g.lineTo(x + Math.cos(q + 0.05) * r * 1.06, y + Math.sin(q + 0.05) * r * 0.98); g.stroke(); }
    g.restore();
  }

  /** Somewhere worth standing, with a ring that fills while you do. */
  function site(q, py) {
    const s = sprites.sites[q.kind], x = toX(q.x), y = toY(q.y + 6), r = 58 * zoom;
    if (x < -r * 2 || x > W + r * 2 || y < -r * 2 || y > H + r * 2) return;
    if (!q.used) {
      g.save(); g.lineCap = "round"; g.strokeStyle = "#d9b469"; g.globalAlpha = 0.45 + Math.sin(time * 2.6) * 0.12; g.lineWidth = 1.6 * zoom; g.setLineDash([5 * zoom, 7 * zoom]); g.beginPath(); g.ellipse(x, y, r, r * 0.87, 0, 0, TAU); g.stroke(); g.setLineDash([]);
      if (q.k > 0) { g.globalAlpha = 1; g.strokeStyle = "#1a0c05"; g.lineWidth = 7 * zoom; g.beginPath(); g.ellipse(x, y, r, r * 0.87, 0, -Math.PI / 2, -Math.PI / 2 + q.k * TAU); g.stroke(); g.strokeStyle = "#ffc46a"; g.lineWidth = 4 * zoom; g.stroke(); }
      g.restore();
    }
    g.globalAlpha = q.used ? 0.4 : py < q.y - 4 ? 0.72 : 1; sprite(s.img, s, q.x, q.y); g.globalAlpha = 1;
  }

  /** Fire standing up out of a grate. */
  function blaze(f, burn) {
    const tall = Math.sin(Math.min(1, burn * 3.4) * Math.PI / 2) * Math.min(1, (1 - burn) * 5);
    // Back row first; the middle ones stand tallest. Each colour is one path.
    for (const [cols, k] of [["#a33510", 1], ["#e8812a", 0.66], ["#ffdf96", 0.34]]) {
      g.fillStyle = cols; g.beginPath();
      for (let i = 0; i < 9; i++) {
        const o = i * 2.4, q = i / 8, x = f.x + Math.sin(o) * f.r * 0.62, y = f.y + (q - 0.5) * f.r * 0.7;
        const h = f.r * (0.75 + (1 - Math.abs(Math.sin(o))) * 0.75 + Math.sin(time * 15 + i * 2.1) * 0.16) * tall * k, w = f.r * 0.23 * k, l = Math.sin(time * 9 + i * 1.7) * f.r * 0.16 * k, X = toX(x), Y = toY(y), Z = zoom;
        g.moveTo(X - w * Z, Y); g.bezierCurveTo(X - w * 1.3 * Z, Y - h * 0.42 * Z, X + (l - w * 0.5) * Z, Y - h * 0.55 * Z, X + l * Z, Y - h * Z);
        g.bezierCurveTo(X + (l * 0.4 + w * 0.6) * Z, Y - h * 0.6 * Z, X + w * 1.4 * Z, Y - h * 0.4 * Z, X + w * Z, Y); g.quadraticCurveTo(X, Y + w * 0.9 * Z, X - w * Z, Y);
      }
      g.fill();
    }
  }

  function sprite(img, s, x, y, face = 1, k = 1, sy = 1) {
    const w = s.w * zoom * k, h = s.h * zoom * k * sy, sx = toX(x), py = toY(y);
    if (sx < -w || sx > W + w || py < -20 || py > H + h) return;
    if (face < 0) { g.scale(-1, 1); g.drawImage(img, -sx - w / 2, py - h + s.foot * zoom * k * sy, w, h); g.scale(-1, 1); }
    else g.drawImage(img, sx - w / 2, py - h + s.foot * zoom * k * sy, w, h);
  }

  let murk = null;
  function ground() {
    const T = 512 * zoom, ox = -(((cam.x * zoom - W / 2) % T) + T) % T, oy = -(((cam.y * zoom - H / 2) % T) + T) % T;
    for (let y = oy; y < H; y += T) for (let x = ox; x < W; x += T) g.drawImage(land.ground, x, y, T + 1, T + 1);
    // One fill, so that no edge between two patches can show.
    const n = (1370 * zoom) / sprites.murk.width; murk ??= g.createPattern(sprites.murk, "repeat");
    murk.setTransform(new DOMMatrix([n, 0, 0, n, W / 2 - cam.x * zoom, H / 2 - cam.y * zoom])); g.fillStyle = murk; g.fillRect(0, 0, W, H);
  }

  function eachProp(fn, kinds = land.kinds, salt = 0) {
    const x0 = Math.floor((cam.x - W / 2 / zoom - 70) / CHUNK), x1 = Math.floor((cam.x + W / 2 / zoom + 70) / CHUNK);
    const y0 = Math.floor((cam.y - H / 2 / zoom - 20) / CHUNK), y1 = Math.floor((cam.y + H / 2 / zoom + 140) / CHUNK);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) for (let i = 0; i < 3; i++) {
      let h = Math.imul(cx * 374761393 + cy * 668265263 + (i + salt) * 1274126177, 1103515245) >>> 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
      const kind = kinds[h % kinds.length];
      if (kind) fn(kind, (cx + ((h >>> 8) & 255) / 256) * CHUNK, (cy + ((h >>> 16) & 255) / 256) * CHUNK, `${cx},${cy},${i}`);
    }
  }

  function draw(run, alpha, dt) {
    time += dt;
    // Drawn a little at a time, early on, so that none of them is late.
    if (run.status === "play" && readied < frightIds.length && run.t > 3 + readied * 1.2) sprites.fright(frightIds[readied++]);
    const p = run.player, L = run.light, playing = run.status === "play";
    const px = mix(p.px, p.x, playing ? alpha : 1), py = mix(p.py, p.y, playing ? alpha : 1);
    const wantZoom = Math.min(W, H) / Math.max(540, run.stats.light * 2.3) / (run.bosses.length && run.status === "play" ? 1.2 : 1);
    zoom = zoom ? mix(zoom, wantZoom, Math.min(1, dt * 2)) : wantZoom;
    if (run.status === "won") dawn = Math.min(1, dawn + dt / 4.5);
    shake = Math.max(0, shake - dt * (shake * 5 + 4));
    hurt = Math.max(0, hurt - dt * 2.2);
    const sh = shake * settings.shake;
    cam.x = px + (Math.random() - 0.5) * sh; cam.y = py - 14 + (Math.random() - 0.5) * sh;

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Drawn this much smaller, the pictures would turn jagged without it.
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = fine < 2 ? "medium" : "low";
    land = sprites.land(run.place);
    { const x = W / 2 / zoom + 110, y = H / 2 / zoom + 90; features = featuresIn(run, cam.x - x, cam.y - y, cam.x + x, cam.y + y); }
    if (soon.length) getReady();
    ground();
    eachProp((kind, x, y) => { const s = land.flats[kind]; if (!run.climb || clear(run, x, y, 46)) sprite(s.img, s, x, y); }, land.flat, 7);
    floorwork(run);
    if (run.climb) shaft(run);
    if (run.glow) { const w = run.glow, k = Math.min(1, w.t * 1.4), r = w.r * zoom; g.globalAlpha = k * 0.85; g.drawImage(sprites.warm, toX(w.x) - r * 1.3, toY(w.y) - r * 1.2, r * 2.6, r * 2.4); g.globalAlpha = k * 0.5; g.strokeStyle = "#ffc46a"; g.lineWidth = 2 * zoom; g.beginPath(); g.ellipse(toX(w.x), toY(w.y), r, r * 0.92, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; if (Math.random() < 0.4) { const q = Math.random() * TAU, d = Math.random() * w.r; puff(w.x + Math.cos(q) * d, w.y + Math.sin(q) * d, 1, "#ffc46a", 20, 2, 0.8, 50); } }
    if (run.ward) circle(run.ward);
    if (run.hap?.id === "round") for (const l of run.hap.lamps) if (!l.lit) { g.globalAlpha = 0.45 + Math.sin(time * 4) * 0.2; g.strokeStyle = "#ffc46a"; g.lineWidth = 2 * zoom; g.setLineDash([7 * zoom, 6 * zoom]); g.beginPath(); g.ellipse(toX(l.x), toY(l.y), 36 * zoom, 31 * zoom, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    // Closing in while there is still time to stop, and then holding.
    if (run.hap?.id === "prayer" && run.hap.part !== "walk") { const h = run.hap, warn = h.part === "warn", k = warn ? h.left / PRAYER.warn : 0, r = (30 + k * 90) * zoom; g.globalAlpha = warn ? 0.85 - k * 0.5 : 0.95; g.strokeStyle = warn ? "#f2d28c" : "#fff2cc"; g.lineWidth = (warn ? 2.5 : 4) * zoom; g.beginPath(); g.ellipse(toX(px), toY(py + 6), r, r * 0.86, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    if (run.pit) grave(run.pit);
    if (run.stats.smoulder && dawn <= 0) for (const e of run.enemies) if (e.lit && !e.hidden && Math.random() < 0.012) puff(e.x, e.y - e.r, 2, "#f0913a", 26, 2.4, 0.7, 60);
    for (const s of run.sites) site(s, py);
    underfoot(run);
    if (run.dash) puff(run.player.x, run.player.y + 6, 3, "#8a7350", 110, 3.4, 0.5, 20);
    for (const s of stains) { const w = 70 * s.s * zoom; g.drawImage(sprites.stain, toX(s.x) - w / 2, toY(s.y) - w / 2, w, w); }
    zones(run);
    if (dawn <= 0) hushed(run);
    marks(run, 1);

    // Collect what is on screen, sorted from back to front.
    visible.length = 0;
    const mx = W / 2 / zoom + 70, my = H / 2 / zoom;
    const a = playing ? alpha : 1;
    for (const e of run.enemies) {
      if (!met.has(e.type)) meet(e.type, [sprites.enemies[e.type]]);
      if (e.hidden && !["under", "sweep", "ferryman"].includes(e.type)) continue;
      const x = mix(e.px, e.x, a), y = mix(e.py, e.y, a);
      if (Math.abs(x - cam.x) > mx + e.r || y < cam.y - my - 20 || y > cam.y + my + 170) continue;
      visible.push({ y, x, e });
    }
    // Nothing stands in deep water, on a grate, or in front of somewhere worth going.
    eachProp((kind, x, y, key) => (run.climb && !clear(run, x, y, 62)) || [...run.sites, ...run.stalls, ...(run.body ? [run.body] : []), ...(run.job?.child ? [] : run.job?.spots ?? [])].some((q) => Math.abs(q.x - x) < 95 && y > q.y - 60 && y < q.y + 130) || features.some((f) => (f.kind === "pool" ? inPool({ ...f, r: f.r + 14 }, x, y - 6) : Math.hypot(f.x - x, f.y - y) < f.r + 34)) || visible.push({ y: kind === "tree" || kind === "willow" ? y : y - 90, py: y, x, prop: kind, key }));
    for (const c of dead) { c.t += dt; visible.push({ y: c.y - 14, x: c.x, c }); }
    dead = dead.filter((c) => c.t < c.burn + 2.5);
    const hap = run.hap;
    if (hap?.lamps) for (const l of hap.lamps) visible.push({ y: l.y, x: l.x, act: sprites.acts[l.lit ? "lamplit" : "lamp"] });
    if (hap?.id === "cart") visible.push({ y: hap.y + 12, x: hap.x, act: sprites.acts.cart[Math.floor(time * 11) % 4], face: Math.cos(hap.a) < 0 ? -1 : 1 });
    if (run.pal && run.pal.state !== "lost") visible.push({ y: mix(run.pal.py, run.pal.y, a), x: mix(run.pal.px, run.pal.x, a), pal: run.pal });
    errands(run, a);
    if (run.hunter && dawn <= 0) visible.push({ y: mix(run.hunter.py, run.hunter.y, a), x: mix(run.hunter.px, run.hunter.x, a), hunter: run.hunter });
    if (run.terror && dawn <= 0) visible.push({ y: mix(run.terror.py, run.terror.y, a) + (run.terror.id === "grip" ? 1 : 0), x: mix(run.terror.px, run.terror.x, a), terror: run.terror });
    if (run.behind && dawn <= 0) visible.push({ y: mix(run.behind.py, run.behind.y, a), x: mix(run.behind.px, run.behind.x, a), behind: run.behind });
    if (run.double && dawn <= 0) visible.push({ y: run.double.y, x: run.double.x, double: run.double });
    if (run.body && run.body.state !== "gone" && dawn <= 0) visible.push({ y: run.body.y, x: run.body.x, body: run.body });
    visible.push({ y: py, x: px, hero: true }); alight = 0;
    visible.sort((m, n) => m.y - n.y);

    // Shadows thrown away from the lamp: longer and thinner the further out you stand.
    for (const v of visible) {
      if (v.hero || v.c || v.hunter || v.terror || v.behind) continue;
      if (v.e?.hidden) continue;
      const dx = v.x - px, dy = (v.py ?? v.y) - py, dist = Math.hypot(dx, dy);
      if (dist > L * 1.15 || (v.e && dawn > 0)) continue;
      const r = v.e ? v.e.r : 11, len = (r * 1.6 + dist * 0.42) * (v.e?.type === "deacon" ? 2.2 : v.e?.boss ? 1.4 : 1), wide = r * 1.5;
      g.globalAlpha = clamp(1.15 - dist / (L * 1.2), 0, 0.85);
      if (!fine) { g.drawImage(sprites.shadow, toX(v.x) - r * 1.3 * zoom, toY(v.py ?? v.y) - r * 0.35 * zoom, r * 2.6 * zoom, r * 0.9 * zoom); continue; }
      const c = dist ? (dx / dist) * dpr : dpr, s = dist ? (dy / dist) * dpr : 0; g.setTransform(c, s, -s, c, toX(v.x) * dpr, toY(v.py ?? v.y) * dpr);
      g.drawImage(sprites.shadow, -r * 0.5 * zoom, (-wide / 2) * zoom, len * zoom, wide * zoom);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 0.6;
    g.drawImage(sprites.shadow, toX(px) - 14 * zoom, toY(py) - 5 * zoom, 28 * zoom, 10 * zoom);
    g.globalAlpha = 1;

    for (const it of run.drops) {
      const x = mix(it.px, it.x, a), y = mix(it.py, it.y, a);
      if (boons[it.kind]) { const r = (46 + Math.sin(time * 4) * 6) * zoom; g.drawImage(sprites.glow[it.kind], toX(x) - r, toY(y - 12) - r, r * 2, r * 2); }
      const s = sprites.items[it.kind === "tallow" ? (it.v >= 5 ? "tallowBig" : "tallow") : it.kind];
      sprite(s.img, s, x, y - (it.kind === "tallow" ? 0 : 2 + Math.sin(time * 3 + x) * 2));
    }
    // Whatever is making them stronger can be seen on the ground they stand on.
    if (playing) Object.keys(run.boons).forEach((id, i) => { const left = run.boons[id], r = (50 + i * 9) * zoom; g.globalAlpha = left < 3 ? 0.35 + 0.3 * Math.sin(time * 9) ** 2 : 0.75; g.drawImage(sprites.glow[id], toX(px) - r, toY(py) - r * 0.6, r * 2, r * 1.2); }); g.globalAlpha = 1;
    // Rime under everything that has been stopped.
    if (run.boons.freeze > 0) { g.globalAlpha = Math.min(0.85, run.boons.freeze); for (const v of visible) { const e = v.e; if (!e || e.boss) continue; const r = (e.r ?? 14) * 2.1 * zoom; g.drawImage(sprites.glow.freeze, toX(v.x) - r, toY(v.y) - r * 0.62, r * 2, r * 1.24); } g.globalAlpha = 1; }
    for (const v of visible) if (v.act) sprite(v.img ?? v.act.img, v.act, v.x, v.y, v.face ?? 1, v.k ?? 1); else if (v.pal) friend(v.pal, v.x, v.y); else if (v.hunter) stalk(v, px, py); else if (v.terror) dreadful(v, run); else if (v.behind) { const s = sprites.before; g.globalAlpha = clamp(Math.min(v.behind.age * 0.7, (9 - v.behind.age) * 0.8), 0, 1) * 0.92; sprite(s.sets.walk[run.player.moving ? Math.floor(time * 10) % 8 : 0], s, v.x, v.y + 6, body.face ?? 1); g.globalAlpha = 1; } else if (v.body) yourself(v.body); else if (v.double) { const s = sprites.dressed(run.keeper, coatOf(look, run.keeper)), q = v.double; g.globalAlpha = Math.min(1, q.age * 1.2, q.left * 1.5) * 0.9; sprite(s.sets.idle[0], s, q.x, q.y + 9, q.face); g.globalAlpha = 1; } else body(run, v, px, py);
    if (playing && run.boons.shield > 0) guard(run, px, py);
    // A keeper lost in the press still shows through it.
    if (playing) { g.globalAlpha = 0.38; const s = sprites.dressed(run.keeper, coatOf(look, run.keeper)), strip = run.player.moving ? s.sets.walk : s.sets.idle; sprite(strip[Math.floor(time * (run.player.moving ? 13 : 3.5)) % strip.length], s, px, py + 9, body.face ?? 1); g.globalAlpha = 1; }
    air(run, px, py, a, dt);
    darkness(run, px, py, a, dt);
    // It is looking at you before you can see it.
    if (run.body && dawn <= 0) { const b = run.body, { there, up } = bodyShows(b); if (there > 0 && up > 0.6) { g.globalCompositeOperation = "lighter"; g.globalAlpha = there * (up - 0.6) * 2 * (0.75 + Math.sin(time * 9) * 0.15); for (const u of [1.5, 5.5]) { const r = 3.4 * zoom; g.drawImage(sprites.eye, toX(b.x + u * b.face) - r, toY(b.y - 41) - r, r * 2, r * 2); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; } }
    beyond(run, px, py, a, dt);
    if (run.status !== "dead" && run.status !== "won" && !settings.map) pointers(run);
    if (run.hap?.id === "wind" && dawn <= 0) wind(run.hap, dt);
    if (run.climb && playing) upward(run, px, py);
    if (playing) overErrands(run, px, py);
    signs(run, px, py, dt);
    overlays(run, dt);
  }

  /** You, from the last daily night: run down where you fell, and then not. What you carried is round you. */
  function yourself(b) {
    const s = sprites.dressed(b.keeper, b.coat), { there, up } = bodyShows(b), low = 1 - up, set = s.sets.die;
    const img = up >= 1 ? s.sets.idle[Math.floor(time * 2) % s.sets.idle.length] : set[Math.min(set.length - 1, Math.floor(low * 2.99))];
    g.globalAlpha = there * 0.5; g.drawImage(sprites.stain, toX(b.x) - 34 * zoom, toY(b.y) - 18 * zoom, 68 * zoom, 40 * zoom);
    b.held.forEach((id, i) => { const q = sprites.arm(id, 0), a = 0.5 + (i / Math.max(1, b.held.length)) * TAU + (up > 0 ? time * 0.5 * up : 0), k = 0.62; g.globalAlpha = there; sprite(q.img, q, b.x + Math.cos(a) * 36, b.y + Math.sin(a) * 15 + 50 * k - up * (22 + Math.sin(time * 2 + i) * 3), i % 2 ? 1 : -1, k); });
    g.globalAlpha = there * 0.94; sprite(img, s, b.x + (up > 0 && up < 1 ? Math.sin(time * 40) * 0.8 : 0), b.y + 9, b.face); g.globalAlpha = 1;
  }

  /** Where a blow is about to land. Drawn on the ground, then again faintly over the dark. */
  function marks(run, alpha) {
    for (const s of run.strikes) {
      const k = 1 - s.t / s.max;
      g.save(); g.globalAlpha = alpha; g.translate(toX(s.x), toY(s.y)); if (!s.r) g.rotate(s.a);
      g.lineCap = "round";
      if (s.r) {
        g.scale(1, 0.92);
        g.fillStyle = `rgba(120,20,12,${0.14 + k * 0.22})`; g.beginPath(); g.arc(0, 0, s.r * zoom, 0, TAU); g.fill();
        g.strokeStyle = `rgba(206,62,34,${0.3 + k * 0.45})`; g.lineWidth = 1.8 * zoom; g.setLineDash([9 * zoom, 5 * zoom]); g.beginPath(); g.arc(0, 0, s.r * zoom, 0, TAU); g.stroke(); g.setLineDash([]);
        g.fillStyle = `rgba(160,30,16,${0.2 + k * 0.2})`; g.beginPath(); g.arc(0, 0, s.r * k * zoom, 0, TAU); g.fill();
      } else {
        // Scratched into the ground, nails first.
        g.fillStyle = `rgba(110,18,12,${0.12 + k * 0.24})`; g.beginPath(); g.moveTo(0, -s.w * 0.5 * zoom); g.lineTo(s.len * 0.94 * zoom, -s.w * zoom); g.lineTo(s.len * zoom, 0); g.lineTo(s.len * 0.94 * zoom, s.w * zoom); g.lineTo(0, s.w * 0.5 * zoom); g.closePath(); g.fill();
        g.strokeStyle = `rgba(206,62,34,${0.25 + k * 0.45})`;
        for (let i = -2; i <= 2; i++) { g.lineWidth = (i % 2 ? 1.3 : 2) * zoom; g.beginPath(); g.moveTo(6 * zoom, i * s.w * 0.22 * zoom); g.lineTo(s.len * k * (1 - Math.abs(i) * 0.05) * zoom, i * s.w * 0.46 * zoom); g.stroke(); }
      }
      g.restore();
    }
  }

  /** The ground a Mute has made quiet: everything on it is hard to hurt. */
  function hushed(run) {
    for (const e of run.enemies) if (e.type === "mute" && !e.dead) {
      const x = toX(e.x), y = toY(e.y + e.r * 0.6), r = HUSHED * (e.elite ? 1.3 : 1) * zoom; if (x < -r || x > W + r || y < -r || y > H + r) continue;
      g.globalAlpha = 0.34; g.fillStyle = "#0b0710"; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.fill();
      g.globalAlpha = 0.6; g.strokeStyle = "#8d7aa6"; g.lineWidth = 1.6 * zoom; g.setLineDash([3 * zoom, 8 * zoom]); g.lineDashOffset = -time * 9; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    }
  }

  function zones(run) {
    for (const z of run.zones) {
      if (dawn > 0) break;
      const x = toX(z.x), y = toY(z.y), r = z.r * zoom;
      if (x < -r || x > W + r || y < -r || y > H + r) continue;
      const fade = clamp(z.life / 0.6, 0, 1);
      if (z.kind === "salt") saltPatch(x, y, r, fade * 0.8, z.x, lookOf(z.w?.level ?? 1, z.w?.evolved));
      else if (z.kind === "hands") {
        // First the ground goes black, and then they are there.
        const t = lookOf(z.w.level, z.w.evolved), up = z.delay > 0 ? 0 : z.life / z.max, k = z.delay > 0 ? 1 - z.delay / z.delayMax : 1, s = sprites.arm("hands", t), rise = up ? Math.min(1, (1 - up) * 6) * Math.min(1, up * 3) : 0;
        g.globalAlpha = 0.75 * (up ? Math.min(1, up * 3) : k); g.fillStyle = "#050308"; g.beginPath(); g.ellipse(x, y, r * k, r * 0.7 * k, 0, 0, TAU); g.fill(); g.strokeStyle = "#6a5a86"; g.lineWidth = 1.6 * zoom; g.beginPath(); g.ellipse(x, y, r * k, r * 0.7 * k, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
        if (rise > 0) { const n = z.r / 30, h = s.h * n * rise; g.drawImage(s.img, 0, 0, s.img.width, s.img.height * (0.24 + 0.54 * rise), x - (s.w / 2) * n * zoom, y - 76 * n * rise * zoom + 4 * zoom, s.w * n * zoom, h * (0.24 + 0.54 * rise) * zoom); }
      }
      else if (z.kind === "trap") {
        const s = sprites.arm("traps", lookOf(z.w.level, z.w.evolved), z.arm > 0 && z.armMax > 0.5 ? 1 : 0), n = z.r / 46;
        g.globalAlpha = fade * 0.3; g.strokeStyle = "#a8977a"; g.lineWidth = zoom; g.setLineDash([3 * zoom, 6 * zoom]); g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, TAU); g.stroke(); g.setLineDash([]);
        g.globalAlpha = fade; sprite(s.img, s, z.x, z.y, 1, 0.65 + n * 0.3); g.globalAlpha = 1;
      } else if (z.kind === "ash") {
        const k = z.life / z.max; g.globalAlpha = k * 0.5; g.fillStyle = "#1a0d07"; g.beginPath(); g.ellipse(x, y, r, r * 0.75, 0, 0, TAU); g.fill();
        g.globalAlpha = k * 0.75; g.drawImage(sprites.spark, x - r * 0.8, y - r * 0.6, r * 1.6, r * 1.2); g.globalAlpha = 1;
      }
      else if (z.delay > 0) {
        const k = 1 - z.delay / z.delayMax;
        g.fillStyle = "rgba(10,4,2,0.5)"; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); g.fill();
        g.fillStyle = "rgba(214,190,128,0.35)"; g.beginPath(); g.ellipse(x, y, r * k, r * 0.8 * k, 0, 0, TAU); g.fill();
      } else {
        g.globalAlpha = fade; g.fillStyle = "#a58c55"; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); g.fill();
        g.fillStyle = "#d8c48a"; g.beginPath(); g.ellipse(x - r * 0.1, y - r * 0.08, r * (0.7 + Math.sin(time * 4 + z.x) * 0.05), r * 0.52, 0, 0, TAU); g.fill();
        g.globalAlpha = 1;
      }
    }
    for (const w of run.weapons) {
      const s = weaponStats(w);
      if (s.aura) saltPatch(toX(run.player.x), toY(run.player.y), s.aura * run.stats.area * zoom, 0.55, 5, 3);
    }
  }

  /** Loose grains, then a chalk ring, then a ring of marks, then gold. */
  function saltPatch(x, y, r, alpha, seed, look = 0) {
    const col = ["#ded6c0", "#e9e2cf", "#f0c8b4", "#ffdf94"][look];
    g.globalAlpha = alpha * (0.07 + look * 0.03); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.fill();
    if (look) {
      g.globalAlpha = alpha * 0.75; g.strokeStyle = col; g.lineWidth = (1 + look * 0.4) * zoom; g.beginPath(); g.ellipse(x, y, r * 0.95, r * 0.87, 0, 0, TAU); g.stroke();
      if (look > 1) { g.beginPath(); g.ellipse(x, y, r * 0.78, r * 0.71, 0, 0, TAU); const n = look > 2 ? 7 : 5; for (let i = 0; i <= n; i++) { const q = seed + (i * (n >> 1) * TAU) / n; g[i ? "lineTo" : "moveTo"](x + Math.cos(q) * r * 0.78, y + Math.sin(q) * r * 0.71); } g.stroke(); }
    }
    g.globalAlpha = alpha; g.fillStyle = col;
    for (let i = 0; i < 70; i++) { const q = i * 2.399 + seed, k = Math.sqrt((i + 0.5) / 70) * r; g.fillRect(x + Math.cos(q) * k, y + Math.sin(q) * k * 0.92, 2.2 * zoom, 1.5 * zoom); }
    g.globalAlpha = 1;
  }

  /** Something falls off you every few steps, if you have paid for it to. */
  function shed(run, px, py) {
    const t = trails[look.trail], p = run.player;
    if (!t || t.cost === 0 || !p.moving || run.status !== "play") return (stepped = null);
    stepped ??= [px, py];
    if (Math.hypot(px - stepped[0], py - stepped[1]) < (t.print ? 24 : 15)) return;
    stepped = [px, py];
    if (t.print) { foot = -foot; const a = Math.atan2(p.fy, p.fx); prints.push({ x: px - Math.cos(a) * 14 - Math.sin(a) * 6 * foot, y: py + 8 - Math.sin(a) * 14 + Math.cos(a) * 5 * foot, a, col: t.print, t: 0 }); if (prints.length > 40) prints.shift(); return; }
    for (let i = 0; i < t.n; i++) puff(px - p.fx * 8, py + 4, 1, t.colors[Math.floor(Math.random() * t.colors.length)], 34, t.size, t.life, t.up);
  }
  function footprints() {
    for (const q of prints) { q.t += 1 / 60; g.save(); g.globalAlpha = Math.max(0, 0.75 * (1 - q.t / 4)); g.fillStyle = q.col; g.translate(toX(q.x), toY(q.y)); g.rotate(q.a); g.beginPath(); g.ellipse(-2 * zoom, 0, 4.6 * zoom, 2.5 * zoom, 0, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc((4.2 - Math.abs(i - 1) * 0.6) * zoom, (-2.2 + i * 1.5) * zoom, 0.95 * zoom, 0, TAU); g.fill(); } g.restore(); }
    prints = prints.filter((q) => q.t < 4); g.globalAlpha = 1;
  }

  function body(run, v, px, py) {
    if (v.hero) {
      shed(run, px, py);
      const s = sprites.dressed(run.keeper, coatOf(look, run.keeper)), p = run.player;
      if (run.status === "dead") { fallen += 1 / 60; return sprite(at(s.sets.die, fallen / 1.5), s, px, py + 9, body.face ?? 1); }
      if (p.hurtT > 0 && Math.floor(time * 16) % 2 && settings.flashes) g.globalAlpha = 0.55;
      const strip = p.moving ? s.sets.walk : s.sets.idle, f = Math.floor(time * (p.moving ? 13 : 3.5)) % strip.length;
      if (Math.abs(p.fx) > 0.15) v.f = p.fx > 0 ? 1 : -1;
      sprite(strip[f], s, px, py + 9, (body.face = v.f ?? body.face ?? 1), 1);
      g.globalAlpha = 1;
      return;
    }
    if (v.c) {
      const c = v.c, s = sprites.enemies[c.type];
      g.globalAlpha = clamp((c.burn + 2.5 - c.t) / 1.5, 0, 1);
      sprite(at(s.sets.die, c.t / c.burn), s, c.x, c.y, c.face, c.k); g.globalAlpha = 1;
      return;
    }
    if (v.prop) {
      let kind = v.prop;
      if (kind === "effigy") {
        // Changes only while nobody can see it change.
        const st = effigies.get(v.key) ?? { n: 0, seen: false };
        const lit = Math.hypot(v.x - px, v.y - py) < run.light * 0.9;
        if (lit) st.seen = true; else if (st.seen) { st.seen = false; st.n = Math.min(2, st.n + 1); }
        effigies.set(v.key, st);
        kind = `effigy${st.n}`;
      }
      const s = land.props[kind];
      // Nothing gets to hide behind the scenery: it is unfair, and they do not need the help.
      g.globalAlpha = ["tree", "willow", "hut", "rack", "furnace", "press", "corner", "board", "pegs", "vault", "steeple", "piano", "fortune", "gibbet"].includes(kind) ? 0.62 : 1; sprite(s.img, s, v.x, v.py, kind.startsWith("effigy") && px < v.x ? -1 : 1); g.globalAlpha = 1;
      return;
    }
    const e = v.e, k = e.elite ? 1.5 : 1;
    if (e.hidden) return e.type === "ferryman" ? wake(e, v.x, v.y) : e.type === "sweep" ? overhead(e, v.x, v.y) : mound(e, v.x, v.y);
    const s = sprites.enemies[e.type], img = pose(e, s, time, run.hush > 1.6 && !e.boss);
    if (dawn > 0) {
      // One by one, they lie down.
      const k = clamp(dawn * 2.2 - e.phase * 0.12, 0, 1);
      if (k >= 1) return;
      g.globalAlpha = Math.min(1, 2.5 - k * 2.5); sprite(k > 0.05 ? at(s.sets.die, k) : img, s, v.x, v.y + e.r * 0.6, e.face, e.elite ? 1.5 : 1); g.globalAlpha = 1;
      return;
    }
    if (e.called > 0) answered(e, v.x, v.y);
    const born = e.age < 0.35 && !e.boss ? e.age / 0.35 : 1;
    if (!e.boss && unseen(v.x, v.y - 34, 52 * k)) { if (e.elite) crown(e, v.x, v.y); return; }
    const breathe = e.boss ? 1 + Math.sin(time * 2.2) * 0.014 : 1;
    // Struck things flinch; things about to strike shake.
    const jolt = e.flash > 0 ? (Math.random() - 0.5) * 3 : e.state === "wind" ? Math.sin(time * 60) * 0.9 : 0;
    // Nothing this big may hide you.
    const over = e.boss && v.y > cam.y && v.y - cam.y < s.h * 0.75 && Math.abs(v.x - cam.x) < e.r + 45;
    if (over) g.globalAlpha = 0.5;
    const lit = e.flash > 0.06 && settings.flashes, tall = e.type === "taper" ? 1 - 0.42 * burnt(e) : breathe;
    sprite(lit && !e.boss ? struck(img) : img, s, v.x + jolt, v.y + e.r * 0.6, e.face, k * (0.7 + 0.3 * born), tall);
    // The great ones are being hit all the time, so they only warm a little.
    if (lit && e.boss) { g.globalAlpha *= 0.28; sprite(struck(img), s, v.x + jolt, v.y + e.r * 0.6, e.face, 1, tall); }
    g.globalAlpha = 1;
    if (e.woundT > 0 && !e.boss) {
      // Alight, or leaving a trail. Only so many at once, or it is all anybody sees.
      if (e.red) { if (Math.random() < 0.05) puff(v.x + (Math.random() - 0.5) * e.r, v.y - e.r * 0.4, 1, "#8d1a10", 16, 2.2, 0.55, 90); }
      else if (alight++ < 45) { const f = sprites.arm("fire", 0, Math.floor(time * 9 + e.phase * 3) & 1); g.globalAlpha = Math.min(0.85, e.woundT); sprite(f.img, f, v.x, v.y - e.r * 0.1, 1, 0.34 + e.r * 0.022); g.globalAlpha = 1; }
    }
    if (e.elite) crown(e, v.x, v.y);
  }

  /** Whoever has answered to their name: a chalk ring underfoot that runs out, and a tick over the head. */
  function answered(e, x, y) {
    const X = toX(x), Y = toY(y + e.r * 0.6), r = (e.r + 7) * zoom, top = toY(y - sprites.enemies[e.type].h * (e.elite ? 1.1 : 0.72));
    g.save(); g.lineCap = "round"; g.globalAlpha = 0.3; g.fillStyle = "#f2dc9c"; g.beginPath(); g.ellipse(X, Y, r, r * 0.6, 0, 0, TAU); g.fill();
    g.globalAlpha = 0.95; g.strokeStyle = "#fff3cf"; g.lineWidth = 2.4 * zoom; g.beginPath(); g.ellipse(X, Y, r, r * 0.6, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(e.called / e.calledMax, 0, 1)); g.stroke();
    g.beginPath(); g.moveTo(X - 5 * zoom, top); g.lineTo(X - 1.5 * zoom, top + 4 * zoom); g.lineTo(X + 6 * zoom, top - 6 * zoom); g.stroke(); g.restore();
  }

  /** It is up there somewhere, and this is where it is coming down. */
  function overhead(e, x, y) {
    if (dawn > 0) return;
    const k = clamp(1 - e.st / e.max, 0, 1), r = (30 - k * 9) * (e.elite ? 1.4 : 1) * zoom; g.globalAlpha = 0.35 + k * 0.5; g.fillStyle = "#050303"; g.beginPath(); g.ellipse(toX(x), toY(y + 5), r, r * 0.6, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    if (Math.random() < 0.35) puff(x + (Math.random() - 0.5) * 26, y, 1, "#54483f", 26, 2.2, 0.5, 60);
    if (k > 0.72) { const s = sprites.enemies.sweep; sprite(at(s.sets.hit, k), s, x, y + e.r * 0.6 - (1 - k) * 900, e.face, e.elite ? 1.5 : 1); }
  }

  /* The chimney ------------------------------------------------------------ */
  /** Whether there is floor here, with nothing built on it and no wax over it. */
  const clear = (run, x, y, room) => { const k = Math.round((TALL / 2 - y) / TALL); return Math.abs(x) < HALF - room && y < Math.min(wallAt(0) - 10, run.climb.wax - 6) && y > wallAt(run.climb.open + 1) && Math.abs(y - wallAt(k)) > room + 34 && !(Math.abs(x) < DOOR + 20 && Math.abs(y - wallAt(k)) < 150); };
  /** Fills a rectangle of the world with something that joins up with itself. */
  function tiled(img, T, x0, y0, x1, y1, dx = 0, dy = 0) {
    x0 = Math.max(x0, cam.x - W / 2 / zoom - 4); x1 = Math.min(x1, cam.x + W / 2 / zoom + 4); y0 = Math.max(y0, cam.y - H / 2 / zoom - 4); y1 = Math.min(y1, cam.y + H / 2 / zoom + 4);
    if (x1 <= x0 || y1 <= y0) return;
    g.save(); g.beginPath(); g.rect(toX(x0), toY(y0), (x1 - x0) * zoom, (y1 - y0) * zoom); g.clip();
    for (let y = Math.floor((y0 - dy) / T) * T + dy; y < y1; y += T) for (let x = Math.floor((x0 - dx) / T) * T + dx; x < x1; x += T) g.drawImage(img, toX(x), toY(y), T * zoom + 1, T * zoom + 1);
    g.restore();
  }
  function shade(x0, y0, x1, y1, from, to) { const f = g.createLinearGradient(toX(x0), toY(y0), toX(x1), toY(y1)); f.addColorStop(0, from); f.addColorStop(1, to); return f; }
  const box = (x0, y0, x1, y1) => g.fillRect(toX(x0), toY(y0), (x1 - x0) * zoom, (y1 - y0) * zoom);
  function shaft(run) {
    const c = run.climb, x0 = cam.x - W / 2 / zoom - 20, x1 = cam.x + W / 2 / zoom + 20, y0 = cam.y - H / 2 / zoom - 20, y1 = cam.y + H / 2 / zoom + 20;
    // The wax, and the edge of it creeping up the flagstones.
    if (c.wax < y1 && dawn < 1) {
      const lip = (x, o) => c.wax + Math.sin(x * 0.021 + time * 1.1 + o) * 7 + Math.sin(x * 0.053 - time * 1.7 + o) * 4, a = Math.max(x0, -HALF), b = Math.min(x1, HALF);
      const surface = (o, up) => { g.beginPath(); g.moveTo(toX(a), toY(y1)); for (let x = a; x < b + 14; x += 14) g.lineTo(toX(Math.min(b, x)), toY(lip(x, o) - up)); g.lineTo(toX(b), toY(y1)); g.closePath(); };
      surface(0.5, 11); g.fillStyle = "rgba(30,12,4,.55)"; g.fill();
      g.save(); surface(0, 0); g.clip(); tiled(land.wax, 320, a, c.wax - 20, b, y1, Math.sin(time * 0.23) * 18, c.wax * 0.6 + Math.sin(time * 0.37) * 14);
      g.fillStyle = shade(0, c.wax - 10, 0, c.wax + 70, "rgba(255,224,150,.75)", "rgba(255,150,50,0)"); box(a, c.wax - 14, b, c.wax + 70);
      g.restore();
      g.strokeStyle = "#fff0c4"; g.lineWidth = 2.4 * zoom; g.beginPath(); for (let x = a; x < b + 14; x += 14) g.lineTo(toX(Math.min(b, x)), toY(lip(x, 0))); g.stroke();
      for (let i = 0; i < 9; i++) { const k = (time * (0.5 + (i % 3) * 0.17) + i * 0.37) % 1, x = -HALF + ((i * 397.3 + Math.floor(time * (0.5 + (i % 3) * 0.17) + i * 0.37) * 211) % (HALF * 2)), y = c.wax + 26 + ((i * 53) % 130), r = (4 + (i % 4) * 2.4) * Math.sin(k * Math.PI) * zoom; g.fillStyle = "rgba(94,60,22,.7)"; g.beginPath(); g.ellipse(toX(x), toY(y) + 1.5 * zoom, r * 1.15, r * 0.8, 0, 0, TAU); g.fill(); g.fillStyle = "#f6e2a6"; g.beginPath(); g.ellipse(toX(x), toY(y), r, r * 0.66, 0, 0, TAU); g.fill(); }
    }
    // Round the outside.
    for (const d of [-1, 1]) if (d < 0 ? x0 < -HALF : x1 > HALF) {
      tiled(land.brick, 256, d < 0 ? x0 : HALF, y0, d < 0 ? -HALF : x1, y1);
      g.fillStyle = shade(d * HALF, 0, d * (HALF + 26), 0, "rgba(222,170,110,.3)", "rgba(222,170,110,0)"); box(d < 0 ? -HALF - 26 : HALF, y0, d < 0 ? -HALF : HALF + 26, y1);
      g.fillStyle = shade(d * HALF, 0, d * (HALF - 40), 0, "rgba(0,0,0,.75)", "rgba(0,0,0,0)"); box(d < 0 ? -HALF : HALF - 40, y0, d < 0 ? -HALF + 40 : HALF, y1);
    }
    // Each floor, seen from underneath, and the way through it.
    for (let k = 0; k <= 5; k++) {
      const y = wallAt(k), t = y - THICK - 34, b = y + THICK; if (b < y0 || t > y1 || t > c.wax + 30) continue;
      const open = k > 0 && k <= c.open, D = DOOR + 12;
      for (const [u, v] of open ? [[-HALF, -D], [D, HALF]] : [[-HALF, HALF]]) {
        tiled(land.brick, 256, u, t, v, b, 0, y); g.fillStyle = "rgba(255,206,140,.2)"; box(u, t, v, t + 7); g.fillStyle = shade(0, t + 24, 0, b, "rgba(0,0,0,0)", "rgba(0,0,0,.6)"); box(u, t + 24, v, b);
        g.fillStyle = shade(0, b, 0, b + 34, "rgba(0,0,0,.7)", "rgba(0,0,0,0)"); box(u, b, v, b + 34);
      }
      if (k > 0) hatch(k, y, t, b, open, D);
    }
  }
  function hatch(k, y, t, b, open, D) {
    const X = (x) => toX(x), Y = (v) => toY(v), z = zoom;
    if (open) {
      // Rungs, worn in the middle, and the doors thrown back on either side.
      for (let i = 0; i < 6; i++) { const v = b + 10 - i * 18; g.strokeStyle = "#1a100b"; g.lineWidth = 7 * z; g.beginPath(); g.moveTo(X(-D + 14), Y(v)); g.lineTo(X(D - 14), Y(v)); g.stroke(); g.strokeStyle = "#8a6440"; g.lineWidth = 2.4 * z; g.beginPath(); g.moveTo(X(-D + 14), Y(v - 1.6)); g.lineTo(X(D - 14), Y(v - 1.6)); g.stroke(); }
      for (const d of [-1, 1]) { g.fillStyle = "#17110f"; g.fillRect(X(d * D) - 9 * z, Y(t - 8), 18 * z, (b - t + 16) * z); g.fillStyle = "#6b6259"; g.fillRect(X(d * D) - 4 * z, Y(t - 6), 4 * z, (b - t + 12) * z); }
      return;
    }
    g.fillStyle = "#120d0b"; g.fillRect(X(-D), Y(t - 4), 2 * D * z, (b - t + 8) * z);
    for (const d of [-1, 1]) { g.fillStyle = "#38312c"; g.fillRect(X(d < 0 ? -D + 5 : 2), Y(t), (D - 7) * z, (b - t) * z); g.fillStyle = "rgba(160,146,130,.3)"; g.fillRect(X(d < 0 ? -D + 5 : 2), Y(t), (D - 7) * z, 4 * z); for (let i = 0; i < 4; i++) for (const v of [t + 12, b - 12]) { g.fillStyle = "#8a7f72"; g.beginPath(); g.arc(X(d * (20 + i * 24)), Y(v), 3 * z, 0, TAU); g.fill(); } }
    // Something has been at the other side of it.
    g.strokeStyle = "#0b0706"; g.lineWidth = 2 * z; for (let i = 0; i < 7; i++) { const u = -54 + i * 7 + (k * 17) % 40; g.beginPath(); g.moveTo(X(u), Y(t + 22)); g.lineTo(X(u - 6), Y(b - 18)); g.stroke(); }
    g.strokeStyle = "#17110f"; g.lineWidth = 8 * z; g.beginPath(); g.arc(X(0), Y(y - 8), 13 * z, 0, TAU); g.stroke(); g.strokeStyle = "#a08a5c"; g.lineWidth = 3 * z; g.beginPath(); g.arc(X(0), Y(y - 9), 13 * z, 0, TAU); g.stroke();
  }
  /** Which way is up, for as long as there is an open hatch overhead. */
  function upward(run, px, py) {
    const k = floorOf(py) + 1; if (k > run.climb.open || dawn > 0) return;
    const ty = wallAt(k), a = Math.atan2((Math.abs(px) > DOOR - 20 ? ty + 90 : ty - 60) - py, -px), r = 62 + Math.sin(time * 5) * 6;
    g.save(); g.translate(toX(px) + Math.cos(a) * r * zoom, toY(py) + Math.sin(a) * r * zoom); g.rotate(a); g.fillStyle = "#ffe0a0"; g.strokeStyle = "rgba(10,5,2,.85)"; g.lineWidth = 3 * zoom; g.lineJoin = "round"; g.globalAlpha = 0.9;
    g.beginPath(); g.moveTo(17 * zoom, 0); g.lineTo(-9 * zoom, -13 * zoom); g.lineTo(-3 * zoom, 0); g.lineTo(-9 * zoom, 13 * zoom); g.closePath(); g.stroke(); g.fill(); g.restore();
  }

  /* Jobs and stalls --------------------------------------------------------- */
  const ringOf = (x, y, r, k, col) => { g.save(); g.lineCap = "round"; g.globalAlpha = 0.7; g.strokeStyle = "rgba(20,8,3,.85)"; g.lineWidth = 6 * zoom; g.beginPath(); g.ellipse(toX(x), toY(y), r * zoom, r * 0.87 * zoom, 0, 0, TAU); g.stroke(); g.globalAlpha = 0.6 + Math.sin(time * 4) * 0.15; g.strokeStyle = "#a8874c"; g.lineWidth = 2 * zoom; g.stroke(); if (k > 0) { g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 4 * zoom; g.beginPath(); g.ellipse(toX(x), toY(y), r * zoom, r * 0.87 * zoom, 0, -Math.PI / 2, -Math.PI / 2 + Math.min(1, k) * TAU); g.stroke(); } g.restore(); };
  /** What lies flat, and the ring to stand in. */
  function underfoot(run) {
    const j = run.job, E = sprites.errands;
    if (j?.id === "yard") for (const s of j.spots) { if (!s.done) ringOf(s.x, s.y, FILL, s.k, "#ffc46a"); const q = E[s.done ? "filled" : "open"]; sprite(q.img, q, s.x, s.y + 4); }
    if (j?.id === "works") ringOf(j.spots[0].x, j.spots[0].y, VALVE, j.spots[0].k, "#ff8a4a");
    // How close is close enough.
    if (j?.child && j.state === "on") ringOf(j.child.x, j.child.y, WITH, 0, "");
    if (dawn <= 0) for (const s of run.stalls) if (s.state === "open") ringOf(s.x, s.y, STAND, s.k, "#ffc46a"); else if (s.state === "on" && s.kind === "scales") ringOf(s.x, s.y, STAND, 0, "");
  }
  /** What stands up, in its place among everybody else. */
  function errands(run, a) {
    const j = run.job, E = sprites.errands, act = (id, x, y, more) => visible.push({ x, y, act: E[id], ...more });
    if (j?.id === "works") act("valve", j.spots[0].x, j.spots[0].y);
    if (j?.id === "fen") { const next = j.spots.find((s) => !s.done); for (const s of j.spots) if (s.done || s === next) act("post", s.x, s.y); }
    if (j?.child) { const c = j.child, w = E.small.sets.walk; if (j.state === "on") act("door", j.spots[0].x, j.spots[0].y); visible.push({ x: mix(c.px, c.x, a), y: mix(c.py, c.y, a), act: E.small, img: w[c.moving ? Math.floor(time * 10) % w.length : 0], face: c.face }); }
    if (j?.id === "fair") for (const s of j.spots) if (!s.done) { const w = E.horse.sets.walk; visible.push({ x: mix(s.px, s.x, a), y: mix(s.py, s.y, a), act: E.horse, img: w[Math.floor(time * 11 + Math.abs(s.hx)) % w.length], face: s.face }); }
    for (const s of run.stalls) { act(s.kind, s.x, s.y - (s.kind === "scales" ? 6 : 34)); if (s.head) { const h = s.head, up = Math.min(1, (h.max - h.t) / 0.15, h.t / 0.2); act("head", h.x, h.y, { k: 0.3 + 0.7 * up }); } }
  }
  /** Drawn over the dark, because it has to be read at a glance. */
  function overErrands(run, px, py) {
    const j = run.job;
    if (j?.state === "on" || (j && !settings.map)) for (const s of jobSpots(run)) edge(s.x, s.y, "#ffcf7a");
    if (!settings.map) for (const s of run.stalls) if (s.state === "open") edge(s.x, s.y, "#e0a04a");
    for (const s of run.stalls) if (s.state === "on") {
      const X = toX(s.x), Y = Math.max(78 + 25 * zoom, toY(s.y - (s.kind === "shy" ? 150 : 126))), w = 74 * zoom, h = 13 * zoom;
      g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
      if (s.kind === "scales") {
        g.fillStyle = "#120805"; g.fillRect(X - w - 4 * zoom, Y - h / 2 - 4 * zoom, w * 2 + 8 * zoom, h + 8 * zoom); g.fillStyle = "#5d3a26"; g.fillRect(X - w, Y - h / 2, w * 2, h);
        g.fillStyle = "#f3c14f"; g.fillRect(X - w + (s.gold - BAND / 2) * w * 2, Y - h / 2, BAND * w * 2, h);
        const n = X - w + (s.shown > 0 ? s.at : needle(s)) * w * 2; g.fillStyle = s.shown > 0 ? (s.good ? "#9fe08a" : "#ff7a5c") : "#fff6e0"; g.strokeStyle = "#120805"; g.lineWidth = 2 * zoom; g.beginPath(); g.moveTo(n, Y + h * 0.7); g.lineTo(n - 6 * zoom, Y - h * 1.1); g.lineTo(n + 6 * zoom, Y - h * 1.1); g.closePath(); g.stroke(); g.fill();
      }
      const say = s.kind === "shy" ? `${s.won} down, ${HEADS - s.n} to come` : s.on || s.shown > 0 ? `${s.won} right. Go ${Math.min(GOES, s.n + (s.shown > 0 ? 0 : 1))} of ${GOES}` : `${s.won} right. Step back on`;
      g.font = `${Math.max(14, 17 * zoom)}px Fell, Georgia, serif`; g.strokeStyle = "rgba(10,5,3,.9)"; g.lineWidth = 4; g.fillStyle = "#ffe6b0"; const ty = Y - 25 * zoom; g.strokeText(say, X, ty); g.fillText(say, X, ty);
      // Which button it is, on whatever is being played with.
      if (s.kind === "scales" && s.on) { const tell = s.shown > 0 ? (s.good ? "On the gold" : "Missed") : `Press ${pressing()}`, by = Y + 27 * zoom; g.font = `${Math.max(16, 21 * zoom)}px "Pirata One", serif`; g.fillStyle = s.shown > 0 && !s.good ? "#ff9a80" : "#fff3cf"; g.strokeText(tell, X, by); g.fillText(tell, X, by); }
      g.restore();
    }
    if (run.juggle) {
      // Everything he has caught so far, going round.
      const q = run.juggle, n = Math.min(14, q.n), s = sprites.errands.club; g.save(); g.globalAlpha = 0.35 + 0.35 * clamp(q.t, 0, 1); g.strokeStyle = "#ffd98a"; g.lineWidth = 2 * zoom; g.beginPath(); g.ellipse(toX(px), toY(py), 115 * zoom, 100 * zoom, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
      for (let i = 0; i < n; i++) { const u = time * 4 + (i / n) * TAU, up = Math.abs(Math.sin(u * 1.5)) * 26; g.save(); g.translate(toX(px + Math.cos(u) * 46), toY(py - 18 + Math.sin(u) * 20 - up)); g.rotate(time * 13 + i); g.drawImage(s.img, (-s.w / 2) * zoom * 0.8, (-(s.h - s.foot - 2)) * zoom * 0.8, s.w * zoom * 0.8, s.h * zoom * 0.8); g.restore(); } g.restore();
    }
  }

  function dreadful(v, run) {
    const h = v.terror, k = Math.min(1, h.age * 1.6, Math.max(0.2, h.left * 1.5)), s = sprites.terrors[h.id];
    g.globalAlpha = k;
    if (h.id === "grip") { const j = Math.sin(time * 40) * 1.4 * (h.n / 6); sprite(s.img, s, v.x + j, v.y + 14, 1); }
    else if (h.id === "tall") sprite(s.sets.walk[h.seen ? 0 : Math.floor(time * 19) % 8], s, v.x + (h.seen ? 0 : (Math.random() - 0.5) * 3), v.y + 8, h.face);
    else sprite(s.sets.walk[Math.floor(time * (h.id === "thief" ? 15 : h.heard > 0 ? 17 : 5)) % 8], s, v.x, v.y + 8, h.face);
    g.globalAlpha = 1;
  }

  /** It is drawn faintly from a long way off, and it never quite has an edge. */
  function stalk(v, px, py) {
    const s = sprites.before, h = v.hunter, near = Math.hypot(v.x - px, v.y - py); if (Math.random() < 0.35) puff(v.x + (Math.random() - 0.5) * 24, v.y, 1, "#1c1a24", 24, 4, 0.9, 40);
    g.globalAlpha = Math.min(1, h.age * 0.8, h.left * 1.2); sprite(s.sets.walk[Math.floor(time * (near < 160 ? 9 : 7)) % 8], s, v.x, v.y + 8, h.face); g.globalAlpha = 1;
  }

  /** Something very big going past under a film of water. */
  function wake(e, x, y) {
    if (dawn > 0) return;
    const up = e.state === "under" ? 1.4 : 1, r = 46 * up * zoom, X = toX(x), Y = toY(y + 10);
    g.fillStyle = "rgba(7,13,11,.86)"; g.beginPath(); g.ellipse(X, Y, r, r * 0.55, 0, 0, TAU); g.fill();
    g.strokeStyle = "#8fa898"; g.lineWidth = 1.6 * zoom;
    for (let i = 0; i < 3; i++) { const k = (time * 1.1 * up + i / 3) % 1; g.globalAlpha = (1 - k) * 0.6; g.beginPath(); g.ellipse(X, Y, r * (0.4 + k * 1.1), r * (0.22 + k * 0.6), 0, 0, TAU); g.stroke(); }
    g.globalAlpha = 1; if (Math.random() < 0.3) puff(x, y, 1, "#8fa898", 70, 2.4, 0.5, 50);
  }

  /** Something going past underneath: earth heaped up and turning over. */
  function mound(e, x, y) {
    if (dawn > 0) return;
    const up = e.state === "rise" ? 1.35 : 1;
    for (let i = 0; i < 9; i++) {
      const q = i * 2.4 + e.phase, r = (i / 9) * 17 * up, j = Math.sin(time * 17 + i * 1.9) * 1.6 * up;
      g.fillStyle = i % 3 === 0 ? "#9a7a52" : i % 3 === 1 ? "#5f482f" : "#2a1c12";
      g.beginPath(); g.ellipse(toX(x + Math.cos(q) * r), toY(y + 6 + Math.sin(q) * r * 0.45 - (17 - r) * 0.45 + j), 7.5 * zoom * up, 4.6 * zoom * up, 0, 0, TAU); g.fill();
    }
    if (Math.random() < 0.12) puff(x, y, 1, "#4a3826", 45, 2.6, 0.45);
  }

  function crown(e, x, y) {
    const top = TOP[e.type] * 1.5 - e.r * 0.6 - 4;
    for (let i = -1; i <= 1; i++) { const s = sprites.items.candle; sprite(s.img, s, x + i * 9, y - top + Math.abs(i) * 3, 1, 0.7); }
  }

  let alight = 0;
  /** Which drawing a thing in the air uses, how big it is, and how fast it beats its wings. */
  const KINDS = { ember: ["embers", (b) => (b.small ? 0.5 : 0.8)], nail: ["nails", () => 0.75], moth: ["moths", (b) => 0.62 * b.r / 9, 22], bird: ["birds", (b) => 0.68 * Math.sqrt(b.r / 9), 13], hook: ["hooks", (b) => b.r / 20], wheel: ["wheel", (b) => b.r / 32], clod: ["clod", () => 0.8], shard: ["shard", () => 0.8] };
  function links(b, px, py, a, look) {
    const bx = mix(b.px, b.x, a), by = mix(b.py, b.y, a) - 12, hy = py - 16, n = Math.min(24, Math.ceil(Math.hypot(bx - px, by - hy) / 12)); g.fillStyle = look > 2 ? "#d8a83e" : "#7a7068"; g.strokeStyle = "#120b07"; g.lineWidth = 0.8 * zoom;
    for (let i = 1; i < n; i++) { const k = i / n; g.beginPath(); g.ellipse(toX(mix(px, bx, k)), toY(mix(hy, by, k)), (i % 2 ? 4 : 2.4) * zoom, (i % 2 ? 2 : 3) * zoom, Math.atan2(by - hy, bx - px), 0, TAU); g.fill(); g.stroke(); }
  }
  /** The censer hangs from its chain, so it swings and never spins. */
  function censer(b, px, py, a) {
    const bx = mix(b.px, b.x, a), by = mix(b.py, b.y, a) - 12, hx = px + (body.face ?? 1) * 10, hy = py - 16, look = lookOf(b.w.level, b.w.evolved), s = sprites.arm("censer", look), n = 11;
    g.fillStyle = b.links ? (Math.sin(time * 9) > 0 ? "#ff8a34" : "#e8601c") : "#6b5a3a"; g.strokeStyle = "#120b07"; g.lineWidth = 0.8 * zoom;
    for (let i = 1; i < n; i++) { const k = i / n, sag = Math.sin(k * Math.PI) * 9; g.beginPath(); g.ellipse(toX(mix(hx, bx, k)), toY(mix(hy, by, k) + sag), 2.6 * zoom, 1.7 * zoom, i % 2, 0, TAU); g.fill(); g.stroke(); }
    const k = b.r / [16, 19, 21, 24][look]; g.save(); g.translate(toX(bx), toY(by)); g.rotate(Math.sin(time * 14 + b.a) * 0.3); g.drawImage(s.img, (-s.w / 2) * zoom * k, (-(s.h - s.foot)) * zoom * k, s.w * zoom * k, s.h * zoom * k); g.restore();
  }

  /** Mist over the fen, cinders in the rendering house. */
  function weather(px, py, L) {
    if (land.air === "mist") for (let i = 0; i < [0, 4, 7][fine]; i++) {
      const w = 230 + i * 22, span = 760, x = px - span / 2 + ((((i * 211 + time * (7 + i * 1.7) - px * 0.9) % span) + span) % span), y = py - 210 + ((((i * 137 - py * 0.9) % 430) + 430) % 430);
      g.globalAlpha = 0.2 + Math.sin(time * 0.4 + i) * 0.06; g.drawImage(sprites.mist, toX(x - w / 2), toY(y - w * 0.2), w * zoom, w * 0.4 * zoom);
    }
    else if (land.air === "ash" && Math.random() < 0.16) puff(px + (Math.random() - 0.5) * L * 2, py + (Math.random() - 0.5) * L * 1.6, 1, Math.random() < 0.6 ? "#e0702a" : "#6b5a4c", 24, 1.7, 1.5, 40);
    g.globalAlpha = 1;
  }

  function air(run, px, py, a, dt) {
    for (const f of features) if (f.kind === "vent") { const { burn } = grate(f, run.clock); if (burn) blaze(f, burn); }
    // The rope, while you are on it.
    if (run.pull) for (const [col, w] of [["#120c08", 5], ["#a8977a", 2.4]]) { g.strokeStyle = col; g.lineWidth = w * zoom; g.beginPath(); g.moveTo(toX(run.pull.x), toY(run.pull.y - 60)); g.quadraticCurveTo(toX((run.pull.x + px) / 2), toY((run.pull.y + py) / 2 - 10), toX(px), toY(py - 16)); g.stroke(); }
    weather(px, py, run.light);
    for (const w of run.weapons) if (w.id === "candles") {
      const im = sprites.arm("candles", lookOf(w.level, w.evolved)), k = 0.8 + Math.max(0, w.level - 5) * 0.05;
      for (const [x, y] of candleSpots(run, w, weaponStats(w))) sprite(im.img, im, x + px - run.player.x, y + py - run.player.y - 4, 1, k);
    }
    for (const b of run.shots) {
      // However much is flying, you can always see where you are standing.
      g.globalAlpha = clamp((Math.hypot(b.x - px, b.y - py) - b.r) / 60, 0.16, 1);
      if (b.kind === "censer") { censer(b, px, py, a); continue; }
      const x = toX(mix(b.px, b.x, a)), y = toY(mix(b.py, b.y, a) - 12), look = b.w ? lookOf(b.w.level, b.w.evolved) : 0;
      if (b.kind === "hook") links(b, px, py, a, look);
      if (KINDS[b.kind]) {
        const [id, size, beats] = KINDS[b.kind], s = sprites.arm(id, look, beats ? Math.floor(time * beats + b.a * 3) & 1 : 0), n = size(b) * zoom;
        if (b.kind === "wheel") { const seen = g.globalAlpha; g.globalAlpha = 0.55 * seen; g.drawImage(sprites.shadow, x - b.r * 1.5 * zoom, y + b.r * 0.5 * zoom, b.r * 3 * zoom, b.r * 1.3 * zoom); g.globalAlpha = seen; }
        g.save(); g.translate(x, y); g.rotate(b.kind === "wheel" ? time * (b.vx < 0 ? -1 : 1) * b.speed / b.r : b.kind === "hook" && b.back <= 0 ? Math.atan2(b.y - py, b.x - px) : Math.atan2(b.vy, b.vx)); g.drawImage(s.img, (-s.w / 2) * n, (-s.h / 2) * n, s.w * n, s.h * n); g.restore(); continue;
      }
      const s = sprites.items[b.kind === "moth" ? `moth${Math.floor(time * 22 + b.w.t) % 2}` : b.kind === "bird" ? `bird${Math.floor(time * 13 + b.x * 0.01 + b.curl) & 1}` : b.kind];
      g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx));
      g.drawImage(s.img, (-s.w / 2) * zoom, (-(s.h - s.foot)) * zoom, s.w * zoom, s.h * zoom); g.restore();
    }
    g.globalAlpha = 1;
    if (!dawn) for (const b of run.hostile) { const s = sprites.items.waxball; sprite(s.img, s, mix(b.px, b.x, a), mix(b.py, b.y, a), 1, 1.1); }
    for (const q of fx) {
      q.t += dt;
      const k = clamp(q.t / q.life, 0, 1);
      if (q.k === "swing") {
        const sweep = q.arc * Math.min(1, k * 1.6), from = q.a - q.arc / 2;
        g.save(); g.translate(toX(px), toY(py - 8)); g.globalAlpha = (1 - k) * 0.75; g.lineCap = "butt";
        for (let i = 0; i < 4 + q.look; i++) { g.strokeStyle = [["#efe6cf", "#b8ab8c", "#8d8268", "#5d5545"], ["#fff6e0", "#c98a76", "#8d3a2c", "#5d1a12", "#3a0f0a"], ["#fff0d0", "#e0b890", "#b0402a", "#7a1c10", "#4a0f0a", "#2a0806"], ["#fffbe6", "#ffcf6a", "#f08a2c", "#c4501c", "#7a1c10", "#3a0f0a", "#1a0605"]][q.look][i]; g.lineWidth = (7 + q.look - i) * zoom; g.beginPath(); g.arc(0, 0, (q.r - 4 - i * 8) * zoom, from + i * 0.05, from + Math.max(sweep, i * 0.05 + 0.02)); g.stroke(); }
        const s = sprites.arm("spade", q.look), n = (q.r / 92) * zoom; g.globalAlpha = Math.min(1, (1 - k) * 2.5); g.rotate(from + sweep); g.drawImage(s.img, q.r * 0.5 * zoom - 50 * n, -50 * n, 100 * n, 100 * n);
        g.restore();
      } else if (q.k === "toll") {
        g.globalAlpha = (1 - k) * 0.7; g.strokeStyle = ["#b8ab96", "#d9b76a", "#f0b050", "#ffe08a"][q.bell ?? 1];
        for (let i = 0; i < (q.big ? 3 : 2) + (q.bell > 1 ? 1 : 0); i++) { const r = q.r * Math.pow(k, 0.5) * (1 - i * 0.14); g.lineWidth = (4 - i) * zoom * (1 - k * 0.6); g.beginPath(); g.ellipse(toX(q.x), toY(q.y), r * zoom, r * zoom * 0.94, 0, 0, TAU); g.stroke(); }
        if (q.bell !== undefined) { const s = sprites.arm("bell", q.bell); g.save(); g.globalAlpha = 1 - k * k; g.translate(toX(px), toY(py - 66)); g.rotate(Math.sin(k * 16) * 0.5 * (1 - k)); const n = (0.5 + (q.big ? 0.18 : 0)) * zoom; g.drawImage(s.img, -50 * n, -50 * n, 100 * n, 100 * n); g.restore(); }
        g.globalAlpha = 1;
      } else if (q.k === "thrown") {
        const s = sprites.errands.club, n = zoom * 0.8; g.globalAlpha = 1;
        for (const [x, y] of q.list) { const u = Math.min(1, k * 1.3); g.save(); g.translate(toX(mix(q.x, x, u)), toY(mix(q.y - 18, y - 12, u) - Math.sin(u * Math.PI) * 34)); g.rotate(q.t * 30 + x); if (q.lit) g.drawImage(sprites.spark, -20 * zoom, -20 * zoom, 40 * zoom, 40 * zoom); g.drawImage(s.img, (-s.w / 2) * n, (-(s.h - s.foot - 2)) * n, s.w * n, s.h * n); g.restore(); }
      } else if (q.k === "bolt") {
        // Down out of the dark, and then along the ground from one to the next.
        const shape = (list, wob) => { g.beginPath(); list.forEach(([x, y], i) => { if (!i) return g.moveTo(toX(x), toY(y)); const [u, v] = list[i - 1], n = Math.max(3, Math.ceil(Math.hypot(x - u, y - v) / 22)); for (let j = 1; j <= n; j++) { const o = j < n ? Math.sin((j + i * 5) * 12.9 + q.seed * 7) * wob : 0; g.lineTo(toX(mix(u, x, j / n) + o), toY(mix(v, y, j / n) + (j < n ? Math.cos((j + i) * 7.7 + q.seed) * wob * 0.5 : 0))); } }); g.stroke(); };
        const [x, y] = q.pts[0], sky = [[x + Math.sin(q.seed) * 50, y - 330], [x, y - 8]], ground = q.pts.map(([u, v]) => [u, v - 12]), more = settings.flashes ? 1 : 0.55; g.lineJoin = "round"; g.lineCap = "round";
        for (const [w, col, o] of [[11 + q.look, "#3a50a0", 0.35], [5, "#8fb0ff", 0.7], [2, "#f4f8ff", 1]]) { g.globalAlpha = (1 - k) * o * more; g.strokeStyle = col; g.lineWidth = w * zoom; shape(sky, 13); if (ground.length > 1) { g.lineWidth = w * 0.65 * zoom; shape(ground, 8); } }
        if (q.r) { g.strokeStyle = "#bcd0ff"; g.lineWidth = 3 * zoom * (1 - k); g.globalAlpha = (1 - k) * more; g.beginPath(); g.ellipse(toX(q.x), toY(q.y), q.r * Math.sqrt(k) * zoom, q.r * 0.8 * Math.sqrt(k) * zoom, 0, 0, TAU); g.stroke(); }
        g.globalAlpha = 1;
      } else if (q.k === "saltburst") {
        g.globalAlpha = 1 - k; g.fillStyle = "#efe8d4"; for (let i = 0; i < 26; i++) { const o = i * 2.399, r = q.r * Math.sqrt(k) * (0.6 + (i % 5) * 0.1) * zoom; g.fillRect(toX(q.x) + Math.cos(o) * r, toY(q.y) + Math.sin(o) * r * 0.8, 3.4 * zoom, 2.4 * zoom); } g.globalAlpha = 1;
      } else if (q.k === "slam") {
        // Cracked ground, and the dust going out.
        g.save(); g.translate(toX(q.x), toY(q.y)); g.scale(1, 0.92); g.globalAlpha = 1 - k; g.strokeStyle = "#120b07"; g.lineCap = "round";
        for (let i = 0; i < 11; i++) { const o = i * 0.571 + q.x, r = q.r * zoom * Math.min(1, 0.5 + k * 2); g.lineWidth = (3.5 - (i % 3)) * zoom; g.beginPath(); g.moveTo(Math.cos(o) * r * 0.2, Math.sin(o) * r * 0.2); g.lineTo(Math.cos(o + 0.13) * r * 0.6, Math.sin(o + 0.13) * r * 0.6); g.lineTo(Math.cos(o - 0.05) * r, Math.sin(o - 0.05) * r); g.stroke(); }
        g.strokeStyle = "#b29b72"; g.lineWidth = 5 * zoom * (1 - k); g.beginPath(); g.arc(0, 0, q.r * zoom * Math.sqrt(k), 0, TAU); g.stroke(); g.restore();
      } else if (q.k === "stitch") {
        // Drawn from hand to last body in the first third, then it fades.
        const n = Math.max(2, Math.ceil(q.pts.length * Math.min(1, k * 3)));
        g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = 1 - k * k;
        for (const [w, col] of [[4.2 + q.look * 1.3, "#2a0705"], [2 + q.look * 0.9, ["#d3341d", "#e04424", "#b01c14", "#ffb24a"][q.look]], ...(q.look > 2 ? [[1.4, "#fff0bd"]] : [])]) { g.lineWidth = w * zoom; g.strokeStyle = col; g.beginPath(); q.pts.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(toX(x), toY(y)) : g.moveTo(toX(x), toY(y)))); g.stroke(); }
        g.strokeStyle = "#e6d8b4"; g.lineWidth = 1.7 * zoom;
        for (const [x, y] of q.pts.slice(1, n)) { g.beginPath(); g.moveTo(toX(x - 5), toY(y - 5)); g.lineTo(toX(x + 5), toY(y + 5)); g.moveTo(toX(x + 5), toY(y - 5)); g.lineTo(toX(x - 5), toY(y + 5)); g.stroke(); }
        g.globalAlpha = 1;
      } else if (q.k === "thorns") {
        // Spines, straight out of you.
        g.globalAlpha = 1 - k * k; g.fillStyle = "#d9c79c"; g.strokeStyle = "#1a0e08"; g.lineWidth = zoom;
        for (let i = 0; i < 18; i++) { const o = q.q + (i / 18) * TAU, far = q.r * Math.min(1, 0.35 + k * 1.8) * (i % 2 ? 1 : 0.72), near = q.r * (0.12 + k * 0.5), c = Math.cos(o), n = Math.sin(o); g.beginPath(); g.moveTo(toX(q.x + c * near - n * 5), toY(q.y + n * near + c * 5)); g.lineTo(toX(q.x + c * far), toY(q.y + n * far)); g.lineTo(toX(q.x + c * near + n * 5), toY(q.y + n * near - c * 5)); g.closePath(); g.fill(); g.stroke(); }
        g.globalAlpha = 1;
      } else if (q.k === "jaws") {
        const s = sprites.arm("traps", q.look ?? 0, 1); g.globalAlpha = 1 - k; sprite(s.img, s, q.x, q.y + 4, 1, Math.sqrt(q.r / 46) * (1.15 + k * 0.25)); g.globalAlpha = 1;
      } else if (q.k === "clamp") {
        g.globalAlpha = 1 - k; g.strokeStyle = "#e0ba66"; g.lineWidth = 3.5 * zoom * (1 - k * 0.7); g.beginPath(); g.ellipse(toX(q.x), toY(q.y), q.r * zoom * (1 + k * 0.4), q.r * zoom * 0.8 * (1 + k * 0.4), 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
      }
    }
    fx = fx.filter((q) => q.t < q.life);
    for (const m of parts) {
      m.life -= dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.vz -= 240 * dt;
      if (m.z < 0) { m.z = 0; m.vx *= 0.8; m.vy *= 0.8; m.vz = 0; }
      g.globalAlpha = clamp(m.life / m.max, 0, 1); g.fillStyle = m.color;
      g.fillRect(toX(m.x), toY(m.y - m.z), m.size * zoom, m.size * zoom);
    }
    g.globalAlpha = 1;
    parts = parts.filter((m) => m.life > 0);
  }

  // Where the light was, one frame ago. Below high graphics, a body that none of it touches is left out: it would be all but black.
  let glows = [], bright = true;
  const unseen = (x, y, r) => { if (bright) return false; for (let i = 0; i < glows.length; i += 3) { const dx = glows[i] - x, dy = glows[i + 1] - y, far = glows[i + 2] + r; if (dx * dx + dy * dy < far * far) return false; } return true; };
  function hole(x, y, r, strength = 1) {
    if (fine < 2) glows.push(x, y, r);
    const s = r * zoom / 5;
    d.globalAlpha = strength;
    d.drawImage(sprites.light, toX(x) / 5 - s, toY(y) / 5 - s, s * 2, s * 2);
  }

  /** Calls fn once for each Burning Glass beam, with the pen already at the lamp and turned to face along it. */
  function beams(run, fn, pen, k, px, py) {
    if (run.status !== "play") return;
    for (const w of run.weapons) if (w.id === "lens") {
      const s = weaponStats(w);
      for (let i = 0; i < s.count; i++) { pen.save(); pen.translate(toX(px) * k, toY(py - 12) * k); pen.rotate(w.angle + (i / s.count) * TAU); fn(s.len * run.stats.area * zoom * k, s.width * run.stats.area * zoom * k, i, lookOf(w.level, w.evolved)); pen.restore(); }
    }
  }

  /** While it has its eyes open there is light everywhere but in two places. It comes and goes slowly, so that it is never a flash. */
  let glare = 0;
  function noon(run, dt) {
    const b = run.bosses.find((e) => e.spots), want = b ? clamp(1.15 - b.st / b.max, 0, 1) : 0;
    glare += (want - glare) * Math.min(1, dt * (b ? 6 : 2.2)); if (glare < 0.01) return;
    d.globalAlpha = glare * 0.94; d.fillStyle = "#000"; d.fillRect(0, 0, dark.width, dark.height);
    if (!b) return;
    d.globalCompositeOperation = "source-over"; d.globalAlpha = 1;
    for (const s of b.spots) { const x = toX(s.x) / 5, y = toY(s.y) / 5, r = (s.r * 1.12 * zoom) / 5, f = d.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, "rgba(4,3,8,.8)"); f.addColorStop(0.82, "rgba(4,3,8,.72)"); f.addColorStop(1, "rgba(4,3,8,0)"); d.fillStyle = f; d.fillRect(x - r, y - r, r * 2, r * 2); }
    d.globalCompositeOperation = "destination-out";
  }
  function darkness(run, px, py, a, dt) {
    glows.length = 0; bright = fine === 2 || dawn > 0 || run.status !== "play" || !!run.sun || fake > 0.01 || fakeTo > 0 || glare > 0.01 || run.bosses.some((b) => b.spots) || run.weapons.some((w) => w.id === "lens");
    const p = run.player, L = run.light;
    // The flame is never quite steady. When it gutters it fights.
    const nervous = settings.flashes ? (run.gutter > 0 ? 0.16 : 0.018 + (run.oil < 25 ? 0.05 : 0)) : 0.01;
    const f = 1 + (Math.sin(time * 9.1) * 0.5 + Math.sin(time * 23.7) * 0.3 + (Math.random() - 0.5) * 0.7) * nervous;
    d.globalCompositeOperation = "source-over"; d.globalAlpha = 1;
    d.clearRect(0, 0, dark.width, dark.height);
    d.fillStyle = land.dark; d.fillRect(0, 0, dark.width, dark.height);
    d.globalCompositeOperation = "destination-out";
    const R = L * 1.24 * f;
    hole(px + Math.sin(time * 1.7) * 3, py - 6 + Math.cos(time * 2.3) * 3, R);
    for (const w of run.weapons) if (w.id === "candles") {
      const r = 44 + lookOf(w.level, w.evolved) * 5; for (const [x, y] of candleSpots(run, w, weaponStats(w))) hole(x, y, r, 0.75);
    }
    let n = 0;
    for (const b of run.shots) { if (b.kind === "ember" && n++ < 40) hole(b.x, b.y, 62, 0.75); else if (b.kind === "censer") hole(b.x, b.y - 12, b.r * 4.5, 0.85); else if (b.kind === "bird") hole(b.x, b.y - 12, b.hot ? 60 : 30, 0.7); else if (b.kind === "hook" || b.kind === "wheel") hole(b.x, b.y - 12, b.r * (b.trail ? 3.6 : 2.2), 0.8); }
    for (const z of run.zones) if (z.kind === "hands") hole(z.x, z.y - 14, z.r * 1.3, 0.6);
    for (const q of fx) if (q.k === "bolt") for (const [x, y] of q.pts) hole(x, y - 10, 70, (1 - q.t / q.life) * (settings.flashes ? 0.9 : 0.5));
    for (const e of run.enemies) if (e.called > 0) hole(e.x, e.y - 14, 58, 0.7);
    for (const f of features) if (f.kind === "vent") { const { glow, burn } = grate(f, run.clock); if (glow) hole(f.x, f.y - 14, f.r * (burn ? 3.1 * Math.min(1, (1 - burn) * 4) : 1.1 + glow * 0.5), burn ? 0.9 : glow * 0.8); }
    beams(run, (len, wide) => { d.globalAlpha = 0.9; d.fillStyle = "#000"; for (const m of [1, 0.55]) { d.globalAlpha = 0.6; d.beginPath(); d.moveTo(0, -wide * 0.3 * m); d.lineTo(len, -wide * 1.25 * m); d.lineTo(len * 1.06, 0); d.lineTo(len, wide * 1.25 * m); d.lineTo(0, wide * 0.3 * m); d.fill(); } }, d, 0.2, px, py);
    for (const e of run.enemies) if (e.type === "wife") hole(e.x, e.y - 20, e.state === "wind" ? 96 : 58, 0.6);
    for (const b of run.hostile) if (n++ < 90) hole(b.x, b.y, 34, 0.75);
    for (const q of fx) if (q.k === "breath") hole(q.x + Math.cos(q.a) * q.len * 0.55, q.y + Math.sin(q.a) * q.len * 0.55 - 14, 62, 1 - q.t / q.life);
    for (const q of fx) if (q.k === "burst") hole(q.x, q.y, q.r * 1.9, 1 - q.t / q.life);
    for (const s of jobSpots(run)) hole(s.x, s.y - 16, 84 + Math.sin(time * 3 + s.x) * 5, 0.8);
    if (run.job?.child) hole(run.job.child.x, run.job.child.y - 18, 60, 0.6);
    for (const s of run.stalls) { hole(s.x, s.y - 40, s.state === "on" ? 300 : s.state === "open" ? 135 : 70, s.state === "on" ? 0.9 : 0.8); if (s.head) hole(s.head.x, s.head.y - 22, 70, 0.9); }
    for (const s of run.sites) if (!s.used) hole(s.x, s.y - 16, 78 + Math.sin(time * 3 + s.x) * 5, 0.8);
    for (const it of run.drops) if (it.kind !== "tallow") hole(it.x, it.y - 6, 40 + Math.sin(time * 4 + it.x) * 5, 0.85);
    for (const e of run.enemies) if (e.elite) hole(e.x, e.y - e.r * 2.4, 74, 0.65);
    for (const b of run.bosses) {
      if (b.type === "before" && !b.hidden) hole(b.x + b.face * 44, b.y - 66, 120, 0.6);
      if (b.type === "render") hole(b.x, b.y - 60, 190, 0.6);
      if (b.type === "morning") hole(b.x, b.y - 130, 290, 0.95);
      if (b.type === "overseer") hole(b.x + b.face * 14, b.y - 50, b.state === "hit" || b.state === "stoke" ? 200 : 130, 0.75);
      if (b.type === "ferryman" && !b.hidden) hole(b.x + b.face * 52, b.y - 145, 95, 0.6);
    }
    if (run.hap?.lamps) for (const l of run.hap.lamps) hole(l.x, l.y - 50, l.lit ? 170 + Math.sin(time * 5 + l.x) * 6 : 66, l.lit ? 1 : 0.7);
    if (run.hap?.id === "cart") hole(run.hap.x, run.hap.y - 26, 118 + Math.sin(time * 7) * 5, 0.9);
    if (run.climb) {
      // Hot wax gives off a little light of its own, and so does the way out.
      const y = toY(run.climb.wax) / 5, u = 110 * zoom / 5, f = d.createLinearGradient(0, y - u, 0, y + u * 1.6); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(0.42, "rgba(0,0,0,.62)"); f.addColorStop(1, "rgba(0,0,0,.2)");
      if (y - u < dark.height) { d.globalAlpha = 1; d.fillStyle = f; const x0 = Math.max(0, toX(-HALF) / 5), x1 = Math.min(dark.width, toX(HALF) / 5); d.fillRect(x0, y - u, x1 - x0, dark.height); }
      for (let k = 1; k <= run.climb.open; k++) hole(0, wallAt(k), 165, 0.8);
      for (const e of run.enemies) if (e.type === "taper") hole(e.x, e.y - 70 * (1 - 0.42 * burnt(e)), 66, 0.7);
    }
    if (run.pal?.id === "child" && run.pal.state !== "lost") hole(mix(run.pal.px, run.pal.x, a), mix(run.pal.py, run.pal.y, a) - 20, (run.pal.state === "down" ? 60 : lantern(run.pal) * 1.2) * f, 0.95); else if (run.pal && run.pal.state !== "lost") hole(run.pal.x, run.pal.y - 10, 46, 0.6);
    if (run.ring) hole(run.ring.x, run.ring.y, run.ring.r * 1.35, 0.6);
    if (run.terror) {
      const h = run.terror, x = mix(h.px, h.x, a), y = mix(h.py, h.y, a);
      if (h.id === "thief") hole(x + h.face * 20, y - 34, 125 * f, 0.95); else if (h.id === "tall") hole(x, y - 100, h.seen ? 120 : 90, 0.5); else if (h.id === "listener") { hole(x + h.face * 30, y - 44, 78, h.heard > 0 ? 0.42 : 0.26); hole(h.light.x, h.light.y - 14, 74 + Math.sin(time * 6) * 5, 0.9); }
    }
    if (run.double) hole(run.double.x, run.double.y - 20, 70, 0.5 * Math.min(1, run.double.age));
    if (run.glow) hole(run.glow.x, run.glow.y, run.glow.r * 1.35, Math.min(1, run.glow.t));
    if (run.ward) hole(run.ward.x, run.ward.y, run.ward.r * 1.25, 0.8 * Math.min(1, run.ward.t));
    for (const c of corpseLights) { c.t -= dt; hole(c.x, c.y, c.r, clamp(c.t, 0, 1)); }
    corpseLights = corpseLights.filter((c) => c.t > 0);
    if (dawn > 0) { d.globalAlpha = dawn; d.fillRect(0, 0, dark.width, dark.height); }
    // It comes up and goes down slowly, so that it is never a flash.
    const sun = run.sun ? clamp(Math.min((run.sun.max - run.sun.t) * 1.6, run.sun.t * 1.4), 0, 1) : 0;
    if (sun) { d.globalAlpha = sun * 0.86; d.fillRect(0, 0, dark.width, dark.height); }
    fake += (fakeTo - fake) * Math.min(1, dt * (fakeTo ? 0.55 : 6)); if (fake > 0.01) { d.globalAlpha = fake * 0.9; d.fillRect(0, 0, dark.width, dark.height); }
    noon(run, dt);
    if (run.pit) hole(run.pit.x, run.pit.y, run.pit.r * 1.15, 0.75 * Math.min(1, run.pit.t * 2));
    if (run.status === "dead") d.globalAlpha = 1;
    // Its lamp takes light away.
    if (run.hunter) { const h = run.hunter, x = toX(mix(h.px, h.x, a)) / 5, y = toY(mix(h.py, h.y, a) - 50) / 5, r = (120 * zoom) / 5, k = Math.min(1, h.age, h.left) * (0.35 + dread(run) * 0.25), q = d.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(2,2,6,${k})`); q.addColorStop(1, "rgba(2,2,6,0)"); d.globalCompositeOperation = "source-over"; d.globalAlpha = 1; d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); }
    const w = L * 1.1 * zoom * f;
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.95;
    g.drawImage(sprites.glass[look.pane] ?? sprites.warm, toX(px) - w, toY(py - 14) - w, w * 2, w * 2);
    if (glare > 0.01) { const b = run.bosses.find((e) => e.type === "morning"), r = Math.max(W, H) * 1.15; if (b) for (const n of [0.75, 1.5]) { g.globalAlpha = glare * 0.85; g.drawImage(sprites.warm, toX(b.x) - r * n, toY(b.y - 130) - r * n, r * 2 * n, r * 2 * n); } g.globalAlpha = 1; }
    if (sun) { const r = Math.max(W, H) * 0.95; g.globalAlpha = sun; g.drawImage(sprites.warm, toX(px) - r, toY(py - 40) - r, r * 2, r * 2); }
    for (const b of run.shots) if (b.kind === "ember" || b.hot) g.drawImage(sprites.spark, toX(mix(b.px, b.x, a)) - 15 * zoom, toY(mix(b.py, b.y, a) - 12) - 15 * zoom, 30 * zoom, 30 * zoom);
    for (const q of fx) if (q.k === "burst") { const r = q.r * (0.7 + q.t * 2) * zoom; g.globalAlpha = (1 - q.t / q.life) * 0.7; g.drawImage(sprites.spark, toX(q.x) - r, toY(q.y) - r, r * 2, r * 2); }
    beams(run, (len, wide, i, look) => {
      const [near, far] = [["255,226,150", "255,166,70"], ["255,214,120", "255,130,50"], ["255,200,130", "255,84,44"], ["255,250,226", "255,206,110"]][look];
      const f = g.createLinearGradient(0, 0, len, 0); f.addColorStop(0, `rgba(${near},0.6)`); f.addColorStop(0.7, `rgba(${far},0.36)`); f.addColorStop(1, `rgba(${far},0)`); g.fillStyle = f;
      for (const [m, k] of [[1, 0.55], [0.35, 0.8]]) { g.globalAlpha = k * (0.92 + Math.sin(time * 8 + i) * 0.08); g.beginPath(); g.moveTo(0, -wide * 0.3 * m); g.lineTo(len, -wide * m); g.lineTo(len, wide * m); g.lineTo(0, wide * 0.3 * m); g.fill(); }
    }, g, 1, px, py);
    for (const q of fx) if (q.k === "breath") {
      // A cough of flame, widest at the far end.
      const k = q.t / q.life;
      for (let i = 0; i < 7; i++) { const o = (i + 1) / 7, far = q.len * o * Math.min(1, 0.4 + k * 2.5), r = (7 + o * 15) * (1 - k * 0.5) * zoom, w = Math.sin(q.seed + i * 2.3 + k * 9) * 4 * o; g.globalAlpha = (1 - k) * 0.85; g.drawImage(sprites.spark, toX(q.x + Math.cos(q.a) * far - Math.sin(q.a) * w) - r, toY(q.y + Math.sin(q.a) * far + Math.cos(q.a) * w - 16 + o * 8) - r, r * 2, r * 2); }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.drawImage(dark, 0, 0, W, H);
  }

  // Things the darkness does not hide.
  function beyond(run, px, py, a, dt) {
    const L = run.light, stare = run.hush > 1.6;
    if (dawn < 0.3 && run.status !== "dead") for (const v of visible) {
      const e = v.e;
      if (!e || e.hidden || !EYES[e.type]) continue;
      const dist = Math.hypot(v.x - px, v.y - py);
      let k = clamp((dist - L * 0.92) / 34, 0, 1) * clamp(1 - (dist - L - 90) / 210, 0, 1) * clamp(e.age * 1.4, 0, 1);
      if (stare) k *= 1.5; else if (Math.sin(time * 1.3 + e.phase * 9) > 0.93) k = 0;
      if (e.boss) k = Math.max(k, dist > L * 0.9 ? 0.7 : 0);
      if (k <= 0.02) continue;
      const s = e.elite ? 1.5 : 1;
      for (const [ex, ey, size, glow] of EYES[e.type]) {
        const r = size * s * zoom * 0.62;
        g.globalAlpha = Math.min(1, k * (stare ? Math.max(glow, 0.8) : glow));
        g.drawImage(sprites.eye, toX(v.x + ex * e.face * s) - r, toY(v.y + e.r * 0.6 + ey * s) - r, r * 2, r * 2);
      }
    }
    g.globalAlpha = 1;
    // Round each of the dark places, closing as the time runs out.
    for (const b of run.bosses) if (b.spots && dawn <= 0) for (const s of b.spots) { const k = clamp(b.st / b.max, 0, 1); g.save(); g.translate(toX(s.x), toY(s.y)); g.scale(1, 0.92); g.strokeStyle = "#cfe0ff"; g.lineWidth = 3 * zoom; g.globalAlpha = 0.95; g.setLineDash([10 * zoom, 7 * zoom]); g.lineDashOffset = -time * 20; g.beginPath(); g.arc(0, 0, s.r * zoom, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 0.6; g.lineWidth = 2 * zoom; g.beginPath(); g.arc(0, 0, s.r * zoom * (1 + k * 0.8), 0, TAU); g.stroke(); g.restore(); } g.globalAlpha = 1;
    marks(run, 0.4);
    // Two pale points, wherever it is. You are always allowed to know.
    if (run.hunter && dawn <= 0) { const h = run.hunter, x = mix(h.px, h.x, a), y = mix(h.py, h.y, a) - 98, r = 6 * zoom, k = Math.min(1, h.age, h.left); g.globalAlpha = k * 0.95; for (const u of [3.8, 11.2]) { g.fillStyle = "#cfe4ff"; g.beginPath(); g.arc(toX(x + u * h.face), toY(y), 1.8 * zoom, 0, TAU); g.fill(); g.drawImage(sprites.eye, toX(x + u * h.face) - r, toY(y) - r, r * 2, r * 2); } edge(h.x, h.y - 60, "#cfe4ff"); g.globalAlpha = 1; }
    if (run.terror && dawn <= 0) {
      const h = run.terror;
      if (h.id === "tall") { const x = toX(mix(h.px, h.x, a)), y = toY(mix(h.py, h.y, a)) - 205 * zoom, r = 8 * zoom; for (const u of [-3, 7]) g.drawImage(sprites.eye, x + u * h.face * zoom - r, y - r, r * 2, r * 2); edge(h.x, h.y - 60, h.seen ? "#cfc2a2" : "#e0533a"); }
      if (h.id === "thief") edge(h.x, h.y - 30, "#ffd27a");
      if (h.id === "listener") { const s = sprites.items.oil; sprite(s.img, s, h.light.x, h.light.y + 6 + Math.sin(time * 3) * 2); edge(h.light.x, h.light.y, "#ffd27a"); }
      if (h.id === "grip") { const n = 6, x = toX(px), y = toY(py) + 42 * zoom; for (let i = 0; i < n; i++) { g.fillStyle = i < h.n ? "#f0b257" : "rgba(12,6,4,.85)"; g.strokeStyle = "#8a6a3c"; g.lineWidth = 1.5; g.beginPath(); g.rect(x - n * 7 + i * 14, y, 11, 6); g.fill(); g.stroke(); } g.globalAlpha = 0.9; for (const s of [-1, 1]) { const q = x + s * (62 + Math.abs(Math.sin(time * 7 + s)) * 8), on = (Math.floor(time * 3.5) % 2 ? 1 : -1) === s; g.fillStyle = on ? "#ffd98a" : "#7c6238"; g.beginPath(); g.moveTo(q + s * 13, toY(py - 12)); g.lineTo(q - s * 5, toY(py - 12) - 12); g.lineTo(q - s * 5, toY(py - 12) + 12); g.fill(); } }
      g.globalAlpha = 1;
    }
    if (stares) {
      stares.t += dt; const u = stares.t; if (u > stares.dur) stares = null;
      else for (const [q, out, size, at] of stares.all) { const k = clamp((u - at * 1.5) * 7, 0, 1) * clamp((stares.dur - 0.25 - u) * 14, 0, 1); if (!k) continue; const x = toX(px + Math.cos(q) * (L + out)), y = toY(py + Math.sin(q) * (L + out) * 0.9), r = 19 * size * zoom; g.globalAlpha = k * 0.95; for (const s of [-1, 1]) g.drawImage(sprites.eye, x + s * r * 0.62 - r * 0.5, y - r * 0.5 * k, r, r * k); }
      g.globalAlpha = 1;
    }
    if (run.pal?.state === "down") edge(run.pal.x, run.pal.y, "#ffc46a");
    for (const q of fx) if (q.k === "strike") {
      const k = q.t / q.life;
      g.save(); g.translate(toX(q.x), toY(q.y - 10)); g.rotate(q.a); g.globalAlpha = 1 - k; g.strokeStyle = "#b8a88c"; g.lineCap = "round";
      for (let i = -2; i <= 2; i++) { g.lineWidth = 3.4 * zoom; g.beginPath(); g.moveTo(20 * zoom, i * 2 * zoom); g.lineTo(q.len * 0.8 * zoom, i * 5 * zoom); g.lineTo(q.len * zoom, i * 9 * zoom); g.stroke(); }
      g.restore();
    }
    if (watcher) {
      watcher.t += dt;
      const k = watcher.t / watcher.dur;
      if (k >= 1) watcher = null;
      else {
        const env = Math.sin(Math.min(1, k * 1.05) * Math.PI), dist = Math.min(L + 120, (Math.min(W, H) / 2 / zoom) * 0.98);
        const w = 210 * zoom, h = 271 * zoom, sway = Math.sin(time * 0.7) * 5 * zoom;
        g.globalAlpha = env * 0.17;
        g.drawImage(sprites.face, toX(px + Math.cos(watcher.a) * dist) - w / 2 + sway, toY(py + Math.sin(watcher.a) * dist) - h / 2, w, h);
        g.globalAlpha = 1;
      }
    }
  }

  /** An arrow at the side of the screen, for the few things you have to know about when they are off it. */
  function edge(wx, wy, col) {
    const x = toX(wx), y = toY(wy); if (x > 14 && x < W - 14 && y > 14 && y < H - 14) return;
    const cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy, k = Math.min((W / 2 - 34) / Math.max(1, Math.abs(dx)), (H / 2 - 120) / Math.max(1, Math.abs(dy)));
    g.save(); g.globalAlpha = 0.75 + Math.sin(time * 6) * 0.2; g.translate(cx + dx * k, cy + dy * k); g.rotate(Math.atan2(dy, dx)); g.fillStyle = col; g.strokeStyle = "rgba(6,3,2,.9)"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath(); g.moveTo(15, 0); g.lineTo(-9, -11); g.lineTo(-4, 0); g.lineTo(-9, 11); g.closePath(); g.stroke(); g.fill(); g.restore();
  }

  /** With the map turned off, a poor box or reliquary that is off the screen: a small one at the edge, on the side it is on. */
  function pointers(run) {
    const pad = 30, top = Math.min(150, H * 0.24), low = Math.min(W < 680 ? 170 : 110, H * 0.24);
    for (const it of [...run.drops, ...run.sites.filter((s) => !s.used), ...(run.hap?.lamps ?? []).filter((l) => !l.lit).map((l) => ({ ...l, kind: "lamp" }))]) {
      const place = !!sprites.sites[it.kind] || it.kind === "lamp";
      if (!place && it.kind !== "poorbox" && it.kind !== "reliquary" && it.kind !== "cursebox" && it.kind !== "leaf" && it.kind !== "oldlamp" && it.kind !== "unpicker") continue;
      const x = toX(it.x), y = toY(it.y - 14);
      if (x > 8 && x < W - 8 && y > 8 && y < H - 8) continue;
      // Slide it in along the line from the middle of the screen until it fits.
      const cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy;
      const k = Math.min((W / 2 - pad) / Math.max(1, Math.abs(dx)), (dy < 0 ? cy - top : cy - low) / Math.max(1, Math.abs(dy)));
      const s = it.kind === "lamp" ? sprites.acts.lamp : place ? sprites.sites[it.kind] : sprites.items[it.kind], ex = cx + dx * k, ey = cy + dy * k, a = Math.atan2(dy, dx), n = place ? 0.42 : 0.62;
      g.globalAlpha = 0.5 + Math.sin(time * 3.4) * 0.14; g.drawImage(sprites.warm, ex - 42, ey - 42, 84, 84);
      g.globalAlpha = 0.85; g.drawImage(s.img, ex - (s.w / 2) * n, ey - (s.h * 0.5) * n - 4, s.w * n, s.h * n);
      g.fillStyle = "#d9b469"; g.save(); g.translate(ex + Math.cos(a) * 23, ey + Math.sin(a) * 23); g.rotate(a); g.beginPath(); g.moveTo(6, 0); g.lineTo(-3, -5); g.lineTo(-3, 5); g.fill(); g.restore();
    }
    g.globalAlpha = 1;
  }

  /** One lid for every blow it will still take, going round. */
  function guard(run, px, py) {
    const s = sprites.items.shield, soon = run.boons.shield < 4 ? 0.45 + 0.4 * Math.sin(time * 10) : 0.95; g.globalAlpha = soon;
    for (let i = 0; i < run.guard; i++) { const q = time * 2.2 + (i / run.guard) * TAU; sprite(s.img, s, px + Math.cos(q) * 34, py + 8 + Math.sin(q) * 24); }
    g.globalAlpha = 1;
  }

  /** Streaks of it, going the way it is going, so that you can see which way to lean. */
  let blown = [];
  function wind(h, dt) {
    const x = Math.cos(h.a), y = Math.sin(h.a), v = 520 * zoom * h.force, L = Math.hypot(W, H) / 2;
    if (blown.length < 34) blown.push({ u: (Math.random() - 0.5) * 2 * L, s: (Math.random() - 0.5) * 2 * L, l: 40 + Math.random() * 90, k: 0.6 + Math.random() * 0.8, t: Math.random() * TAU });
    g.save(); g.translate(W / 2, H / 2); g.rotate(h.a); g.lineCap = "round"; g.strokeStyle = "#d9d2ba";
    for (const b of blown) {
      b.u += v * b.k * dt; if (b.u > L) { b.u = -L; b.s = (Math.random() - 0.5) * 2 * L; }
      g.globalAlpha = 0.24 * h.force * b.k; g.lineWidth = 1.6 * b.k; const w = Math.sin(time * 2 + b.t) * 7; g.beginPath(); g.moveTo(b.u - b.l, b.s); g.quadraticCurveTo(b.u - b.l / 2, b.s + w, b.u, b.s); g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
    // And one plain arrow by the keeper's feet.
    const cx = W / 2 + x * 58 * zoom, cy = H / 2 + 14 * zoom + y * 52 * zoom; g.save(); g.translate(cx, cy); g.rotate(h.a); g.globalAlpha = 0.6 * h.force; g.fillStyle = "#efe6c8"; g.beginPath(); g.moveTo(11 * zoom, 0); g.lineTo(-6 * zoom, -8 * zoom); g.lineTo(-2 * zoom, 0); g.lineTo(-6 * zoom, 8 * zoom); g.fill(); g.restore(); g.globalAlpha = 1;
  }

  /** Fog rolls in and out, over everything. */
  let fog = 0;
  function overlays(run, dt) {
    fog += ((run.hap?.id === "fog" ? 1 : 0) - fog) * Math.min(1, dt * 0.9);
    if (fog > 0.02 && !dawn) {
      g.globalAlpha = fog * 0.13; g.fillStyle = "#aab4ae"; g.fillRect(0, 0, W, H);
      const S = Math.max(W, H) * 0.75;
      for (let i = 0; i < 6; i++) { const x = ((i * 0.37 * W + time * (14 + i * 5) - cam.x * 0.4) % (W + S) + W + S) % (W + S) - S, y = ((i * 0.29) % 1) * H - S * 0.3 + Math.sin(time * 0.3 + i) * 20; g.globalAlpha = fog * 0.32; g.drawImage(sprites.mist, x, y, S, S * 0.6); }
      g.globalAlpha = 1;
    }
    if (dawn > 0) { g.globalAlpha = dawn * 0.42; g.fillStyle = "#c3c58e"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    // The edges come in as the night goes on, and with every beat of your heart when something is wrong.
    if (run.status !== "dead" && !dawn && !run.rush && run.terrorAt) {
      const bad = Math.max(run.terror ? 0.8 : 0, dread(run), run.behind ? 0.5 : 0, 1 - run.player.hp / run.player.maxHp - 0.3), beat = settings.flashes ? Math.max(0, Math.sin(time * (4.4 + bad * 3))) ** 6 * 0.1 * bad : 0, v = clamp(clamp((run.t - (run.legAt ?? 0)) / 480, 0, 1) * 0.3 + bad * 0.4 + beat, 0, 0.85) * (1 - fake);
      const q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.hypot(W, H) * 0.54); q.addColorStop(0, "rgba(3,2,3,0)"); q.addColorStop(1, `rgba(3,2,3,${v})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
    }
    if (fake > 0.01) { g.globalAlpha = fake * 0.36; g.fillStyle = "#cfc48e"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (print) {
      // It leaves a mark, and the mark runs.
      print.t += dt; if (print.t > 7) print = null;
      else if (faceT <= 0) { const s = (Math.min(W, H) * 0.62) / 980; g.save(); g.globalAlpha = 0.3 * clamp((7 - print.t) / 4, 0, 1); g.translate(W * print.x, H * 0.5 + print.t * 5); g.rotate(print.r); g.drawImage(sprites.fright("hand"), -380 * s, -490 * s, 760 * s, 980 * s); g.restore(); }
    }
    if (hurt > 0) {
      const q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.hypot(W, H) * 0.55);
      q.addColorStop(0, "rgba(70,6,4,0)"); q.addColorStop(1, `rgba(92,10,6,${hurt * (settings.flashes ? 0.75 : 0.35)})`);
      g.fillStyle = q; g.fillRect(0, 0, W, H);
    }
    if (faceT > 0) {
      faceT -= dt;
      if (faceId !== "face") return leap(dt);
      const k = 1 - faceT / 0.62;
      g.fillStyle = "#050303"; g.fillRect(0, 0, W, H);
      if (k < 0.74) {
        const s = Math.max(W / 1500, H / 980) * (0.92 + k * 0.4), j = 16 * settings.shake;
        const w = 760 * s, h = 980 * s;
        g.save(); g.translate(W / 2 + (Math.random() - 0.5) * j, H * 0.5 + (Math.random() - 0.5) * j); g.rotate((faceKind - 0.5) * 0.3); g.drawImage(sprites.face, -w / 2, -h / 2, w, h); g.restore();
      }
    }
  }

  /** Every one but the first has its own way of arriving. */
  function leap(dt) {
    const k = clamp(1 - faceT / STAY[faceId], 0, 1), img = sprites.fright(faceId), fit = Math.max(W / 1300, H / 980), j = 14 * settings.shake;
    const show = (s, x = 0, y = 0, turn = 0, alpha = 1, sy = 1) => { g.save(); g.globalAlpha = alpha; g.translate(W / 2 + x, H / 2 + y); g.rotate(turn); g.scale(1, sy); g.drawImage(img, -380 * s, -490 * s, 760 * s, 980 * s); g.restore(); };
    const black = (alpha = 1) => { g.fillStyle = `rgba(5,3,3,${alpha})`; g.fillRect(0, 0, W, H); }, shiver = () => (Math.random() - 0.5) * j, lean = (faceKind - 0.5) * 0.3;
    if (faceId === "hand") { const hit = Math.min(1, k * 9), s = fit * (2.1 - hit * 1.02); black(0.55 * (1 - k)); show(s, shiver() * (1 - k), (k > 0.3 ? (k - 0.3) ** 2 * H * 1.5 : 0), lean, clamp((1 - k) * 5, 0, 1)); }
    else if (faceId === "hang") { const down = Math.min(1, k * 7), up = clamp((k - 0.76) * 6, 0, 1); black(up ? 1 - up : 0.93); show(fit * 1.08, Math.sin(k * 9) * 14, (down - 1) * H * 1.1 - up * up * H * 1.3 + shiver() * 0.4, Math.sin(k * 11) * 0.05); }
    else if (faceId === "eyes") { black(); if (k < 0.86) { const o = clamp((k - 0.08) * 9, 0, 1), s = Math.max(W / 700, H / 900); g.save(); g.globalAlpha = o; g.translate(W / 2 + shiver() * 0.3, H / 2); g.drawImage(img, -380 * s, -490 * s * (0.4 + o * 0.6), 760 * s, 980 * s * (0.4 + o * 0.6)); g.restore(); } }
    else if (faceId === "press") { if (k < 0.68) { black(k * 0.5); show(fit * (0.72 + k * 0.22), 0, 0, lean * 0.5, (k / 0.68) ** 1.5 * 0.5); } else if (k < 0.93) { black(); show(fit * (1.05 + (k - 0.68) * 1.6), shiver() * 1.4, shiver() * 1.4, lean * 0.5); } else black(); }
    else if (faceId === "wick") { black(); if (k > 0.1 && k < 0.84) { const s = fit * (0.62 + k * 0.62); if (settings.flashes) { g.globalAlpha = 0.5; const r = Math.max(W, H) * 0.7; g.drawImage(sprites.warm, W / 2 - r, H / 2 - r, r * 2, r * 2); g.globalAlpha = 1; } show(s, shiver() * k, 0, lean * 0.4, clamp((k - 0.1) * 8, 0, 1) * (settings.flashes ? 0.9 + Math.random() * 0.1 : 1)); } }
    else { black(); if (k < 0.8) show(fit * (0.86 + k * k * 0.75), shiver() * 1.3, shiver() * 1.3, lean); }
  }

  /** `ms` since the last frame, and the least there should have been. Left to itself, it finds what this screen can keep up with. */
  function pace(ms, gap) { if (settings.graphics === "auto" && pacer.tell(ms, gap)) grade(); }

  return { resize, grade, again: () => pacer.again(), reset, note, handle, draw, pace, showFace, nightfall, info: () => ({ W, H, dpr, zoom, fine, step: pacer.step(settings.graphics), drawn: visible.length, parts: parts.length }) };
}
