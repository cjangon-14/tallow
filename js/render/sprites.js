/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Every figure in the game, drawn in code once at load and kept as bitmaps.
 * The drawings are in figures.js and scenery.js; this turns them into frames.
 */
import { createRng } from "../engine/rng.js";
import { have, later, ready } from "../ready.js";
import { TAU, C, canvas, blob, oval, line, finish, melt } from "./draw.js";
import { boons } from "../engine/boons.js";
import { panes } from "../engine/data.js";
import * as F from "./figures.js";
import { snuffer } from "./snuffer.js";
import * as U from "./climbers.js";
import * as Z from "./school.js";
import * as J from "./fair.js";
import * as Q from "./errands.js";
import * as D from "./frights.js";
import * as L from "./late.js";
import { arms, bits } from "./arms.js";
import { lands, pool, vent } from "./places.js";
import { keeper, keeperIds } from "./keepers.js";
import { sites } from "./standing.js";
import { props, items, acts, groundTile, murk, weather, tufts, gore } from "./scenery.js";

const WALK = 8, WIND = [0.35, 0.75, 1], HIT = [0.6, 1, 0.55], MELT = [0.18, 0.4, 0.62, 0.8, 0.92];
const rest = { p: 0, w: 0, a: 0 };

function frame(scale, w, h, foot, draw, pose, rough, front) {
  const c = canvas(w * scale, h * scale), g = c.getContext("2d");
  g.setTransform(scale, 0, 0, scale, (w / 2) * scale, (h - foot) * scale);
  draw(g, pose);
  return finish(c, scale, rough, front);
}

/** Named strips of frames that share one size: walk, wind, hit, die, and anything extra. */
function actor(scale, w, h, foot, draw, { rough = 1, walk = WALK, wind = true, extra = {} } = {}) {
  const f = (pose, d = draw) => frame(scale, w, h, foot, d, { ...rest, ...pose }, rough);
  const sets = { walk: Array.from({ length: walk }, (_, i) => f({ p: (i / walk) * TAU })) };
  if (wind) { sets.wind = WIND.map((k, i) => f({ w: k, p: i * 0.5 })); sets.hit = HIT.map((k) => f({ a: k, w: 1 - k })); }
  for (const [name, [d, poses]] of Object.entries(extra)) sets[name] = poses.map((q) => f(q, d));
  sets.die = MELT.map((k, i) => melt((sets.hit ?? sets.walk)[0], k, foot, scale, 40 + i));
  return { w, h, foot, sets, frames: sets.walk };
}

const hot = new WeakMap();
/** The same frame, burnt pale, for the instant something is struck. Made the first time it is needed. */
export function struck(img) {
  let c = hot.get(img);
  if (!c) { c = canvas(img.width, img.height); const g = c.getContext("2d"); g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,214,150,0.72)"; g.fillRect(0, 0, c.width, c.height); hot.set(img, c); }
  return c;
}

function soft(size, stops) {
  const c = canvas(size, size), g = c.getContext("2d"), r = size / 2;
  const f = g.createRadialGradient(r, r, 0, r, r, r);
  for (const [k, col] of stops) f.addColorStop(k, col);
  g.fillStyle = f; g.fillRect(0, 0, size, size);
  return c;
}

/** The face. Used large and briefly for a scare, or huge and faint as the watcher. */
function drawFace() {
  const W = 760, H = 980, c = canvas(W, H), g = c.getContext("2d");
  g.translate(W / 2, H / 2);
  const r = createRng(9);
  blob(g, "#120d0b", [[-330, 480], [-300, -260], [-140, -470], [120, -480], [310, -250], [330, 480], [0, 420]]);
  blob(g, "#a79a80", [[-190, -120], [-150, -330], [0, -400], [155, -325], [195, -110], [165, 130], [105, 330], [0, 420], [-110, 330], [-170, 130]]);
  blob(g, "#cabd9f", [[-120, -190], [-60, -340], [60, -340], [130, -190], [90, -60], [0, -20], [-90, -60]]);
  for (const s of [-1, 1]) {
    blob(g, "#5b4a3c", [[s * 20, -150], [s * 80, -230], [s * 165, -170], [s * 160, -60], [s * 90, -10], [s * 30, -60]]);
    oval(g, "#050303", s * 92, -122, 58, 78, s * 0.2);
    oval(g, "#e8dcae", s * 88, -110, 7, 7); oval(g, "#fff", s * 88, -111, 3, 3);
    line(g, "#d9c58d", 13, [s * 96, -50], [s * 108, 90], [s * 98, 200 + s * 30]);
    line(g, "#d9c58d", 8, [s * 66, -48], [s * 60, 40]);
  }
  blob(g, "#4a392e", [[-16, -40], [16, -40], [26, 30], [0, 44], [-26, 30]]);
  blob(g, "#5e1712", [[-118, 70], [0, 40], [118, 70], [128, 220], [70, 372], [0, 396], [-70, 372], [-128, 220]]);
  blob(g, "#050202", [[-100, 86], [0, 60], [100, 86], [108, 220], [58, 350], [0, 372], [-58, 350], [-108, 220]]);
  for (let i = 0; i < 11; i++) {
    const x = -88 + i * 17.6, k = Math.abs(i - 5);
    blob(g, "#b9a878", [[x - 7, 78 + k * 3], [x + 7, 78 + k * 3], [x + r.range(-3, 3), 118 + r.range(0, 34)]]);
    if (i > 1 && i < 9) blob(g, "#a29067", [[x * 0.72 - 6, 366 - k * 7], [x * 0.72 + 6, 366 - k * 7], [x * 0.72 + r.range(-3, 3), 322 - r.range(0, 26)]]);
  }
  for (let i = 0; i < 90; i++) { const x = r.range(-300, 300), side = Math.sign(x); line(g, `rgba(12,8,7,${r.range(0.4, 0.95)})`, r.range(1, 5), [x * 0.6, -430 + Math.abs(x) * 0.3], [x * 0.95 + side * 20, r.range(-160, 60)], [x + r.range(-50, 50), r.range(220, 480)]); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 5200; i++) { g.fillStyle = r.chance(0.65) ? `rgba(6,3,2,${r.range(0.05, 0.3)})` : `rgba(240,225,180,${r.range(0.02, 0.1)})`; g.fillRect(r.next() * W, r.next() * H, r.range(1, 4), r.range(1, 26)); }
  // Smear it sideways, as if it turned too fast.
  const out = canvas(W, H), o = out.getContext("2d");
  for (let y = 0; y < H; y += 4) { const dx = Math.sin(y * 0.021) * 9 + (r.chance(0.09) ? r.range(-46, 46) : 0); o.globalAlpha = 0.45; o.drawImage(c, 0, y, W, 4, dx * 2.2, y, W, 4); o.globalAlpha = 1; o.drawImage(c, 0, y, W, 4, dx, y, W, 4); }
  return out;
}


export function buildSprites(scale) {
  scale = ready?.scale ?? scale;
  const one = (w, h, foot, draw, front = 0) => ({ w, h, foot, img: frame(scale, w, h, foot, draw, rest, 0.6, front) });
  const map = (set, w, h, foot, dim = 0, shade = "20,13,10", front = 0) => Object.fromEntries(Object.entries(set).map(([k, d]) => {
    const s = one(w, h, foot, d, front);
    // The churchyard sits back, so what is moving in it stands out.
    if (dim) { const g = s.img.getContext("2d"); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(${shade},${dim})`; g.fillRect(0, 0, s.img.width, s.img.height); }
    return [k, s];
  }));
  // What is standing there has been out in it for years.
  const old = (set, id) => { const grass = (lands[id].look?.blades ?? 1500) > 0; return Object.fromEntries(Object.entries(set).map(([k, d], i) => [k, (g, pose) => { const r = createRng(60 + i); g.save(); d(g, pose); g.restore(); weather(g, r, grass); }])); };
  // Grass comes up round the bottom of it, after the ink, or it would look like fingers.
  const grown = (set, id) => { if ((lands[id].look?.blades ?? 1500) > 0) Object.values(set).forEach((s, i) => { const g = s.img.getContext("2d"); g.setTransform(scale, 0, 0, scale, (s.w / 2) * scale, (s.h - s.foot) * scale); g.globalCompositeOperation = "source-over"; tufts(g, createRng(80 + i), lands[id].look?.grass); }); return set; };
  // Each place is drawn the first time a night is spent there.
  const built = {};
  const enemies = {};
  const land = (id) => (built[id] ??= {
    ...lands[id], ...have(`land:${id}`, () => drawn(id)), own: Object.assign(enemies, have(`own:${id}`, () => keeps[id]?.())),
  });
  const drawn = (id) => ({
    props: grown(map(old(lands[id].props ?? props, id), 158, 176, 24, 0.48, lands[id].shade), id), flats: { ...map(Object.fromEntries(Object.entries(lands[id].flats).filter(([k]) => !gore[k])), 116, 84, 42, 0.42, lands[id].shade, -1), ...Object.fromEntries(Object.entries(gore).map(([k, d]) => { const c = canvas(116 * scale, 84 * scale), g = c.getContext("2d"); g.setTransform(scale, 0, 0, scale, 58 * scale, 42 * scale); d(g); return [k, { w: 116, h: 84, foot: 42, img: c }]; })) },
    ground: groundTile(512, lands[id].look),
    pool: id === "fen" ? one(236, 170, 82, pool) : null, vent: id === "works" ? one(112, 82, 41, vent) : null, round: id === "fair" ? one(216, 206, 103, J.deck) : null,
    brick: id === "chimney" ? U.brickTile(256) : null, wax: id === "chimney" ? U.waxTile(320) : null,
  });
  const a = (w, h, foot, draw, o) => actor(scale, w, h, foot, draw, o);
  const beats = (n, q = {}) => Array.from({ length: n }, (_, i) => ({ p: (i / n) * TAU, ...q }));
  // Bosses that only one place needs.
  const keeps = {
    fen: () => ({ ferryman: a(384, 250, 24, F.ferryman, { rough: 2, extra: { cast: [F.ferryman, [0.4, 0.8, 1].map((m) => ({ m }))], call: [F.ferryman, [0.5, 1, 1].map((m, i) => ({ m, p: i }))], sink: [F.ferryman, [0.2, 0.5, 0.85].map((s) => ({ s }))], rise: [F.ferryman, [0.7, 0.4, 0.12].map((s) => ({ s, a: 0.5 }))] } }) }),
    works: () => ({ overseer: a(250, 276, 16, F.overseer, { rough: 2, extra: { stamp: [F.overseer, [1, 2.2, 3.6, 5].map((p) => ({ p, l: 0.35 }))], stoke: [F.overseer, [0.4, 0.85, 1].map((u, i) => ({ u, p: i }))], charge: [F.overseer, beats(6, { l: 1 })] } }) }),
    school: () => ({
      usher: a(164, 126, 8, Z.usher), dunce: a(110, 124, 8, Z.dunce), cloak: a(124, 124, 22, Z.cloak),
      headmaster: a(348, 262, 16, Z.headmaster, { rough: 2, extra: { call: [Z.headmaster, [0.4, 0.8, 1].map((m, i) => ({ m, p: i }))], ring: [Z.headmaster, beats(4, { m: 1 })], write: [Z.headmaster, beats(4, { n: 1 })] } }),
    }),
    fair: () => ({
      barker: a(140, 122, 8, J.barker), galloper: a(136, 116, 12, J.galloper, { wind: false }), juggler: a(120, 148, 8, J.juggler),
      showman: a(360, 262, 16, J.showman, { rough: 2, extra: { call: [J.showman, [0.4, 0.8, 1].map((m, i) => ({ m, p: i }))], throw: [J.showman, [{ w: 1 }, { w: 0.4, a: 0.4 }, { a: 1 }, { a: 0.5 }]], waltz: [J.showman, beats(8, { s: 1, m: 1 })] } }),
    }),
    road: () => ({ before: a(196, 226, 16, Q.lastOne, { rough: 1.6 }) }),
    chimney: () => ({
      sweep: a(92, 92, 10, U.sweep, { rough: 0.9 }), taper: a(132, 142, 8, U.wick, { rough: 0.8 }), dipped: a(144, 160, 36, U.dipped),
      morning: a(390, 416, 18, U.morning, { rough: 2, walk: 6, extra: { reach: [U.morning, beats(4, { m: 1 })], sing: [U.morning, [0.4, 0.8, 1].map((m, i) => ({ m, p: i }))], noon: [U.morning, [0, 0.3, 0.6, 0.85, 1].map((o, i) => ({ o, p: i * 0.6 }))] } }),
    }),
  };
  land("yard");
  // Sixteen weapons, four looks and some with two frames. Each is drawn when it is first carried or offered.
  const faces = {}, worn = {}, tried = {}, forged = {}, arm = (id, t = 0, f = 0) => (forged[id + t + f] ??= have(`arm:${id}${t}${f}`, () => one(100, 100, 50, (g) => (bits[id] ?? arms[id])(g, t, f), 0.6)));
  // The ones that stand about behind the title, and then everybody else.
  Object.assign(enemies, have("early", () => ({
    kneeler: a(128, 112, 10, F.kneeler), handmaid: a(146, 90, 16, F.handmaid), weeper: a(76, 90, 10, F.weeper), tub: a(158, 152, 22, F.tub, { rough: 1.6 }),
    still: a(126, 100, 8, F.still, { wind: false, extra: { held: [F.still, [0, 1, 2, 3].map((held) => ({ held }))] } }),
  })));
  later("enemies", () => ({
    chorister: a(92, 74, 14, F.chorister, { rough: 0.7 }), snuffer: a(140, 124, 8, snuffer),
    bearer: a(150, 128, 10, F.bearer, { rough: 1.3 }), wife: a(92, 128, 8, F.wife, { rough: 1.2 }), blister: a(96, 84, 10, F.blister, { rough: 0.8 }),
    under: a(124, 96, 14, F.under, { wind: false, extra: { rise: [F.under, [0.25, 0.55, 0.85].map((k, i) => ({ k, p: i }))] } }),
    verger: a(236, 192, 14, L.verger, { rough: 1.5 }), digger: a(170, 132, 10, L.digger, { rough: 1.2 }), mute: a(194, 160, 8, L.mute, { rough: 1.1 }),
    saint: a(124, 134, 8, F.saint, { rough: 1.2 }), drowned: a(150, 100, 10, F.drowned), stilt: a(178, 140, 8, F.stilt), stoker: a(140, 108, 8, F.stoker), melted: a(128, 140, 22, F.melted),
    deacon: a(330, 240, 24, F.deacon("walk"), { rough: 2, wind: false, extra: { reach: [F.deacon("reach"), WIND.map((w) => ({ w }))], lunge: [F.deacon("reach"), HIT.map((k) => ({ a: k }))], spent: [F.deacon("spent"), beats(4)], sermon: [F.deacon("sermon"), beats(4)] } }),
    render: a(272, 220, 16, F.render(false), { rough: 2.4, walk: 6, wind: false, extra: { open: [F.render(true), [0.3, 0.7, 1, 0.85].map((w, i) => ({ w, p: i * 1.5 }))] } }),
  }), (set) => Object.assign(enemies, set));
  const things = { terrors: {}, pals: {}, errands: {} };
  later("things", () => ({
    terrors: { listener: a(196, 160, 21, D.listener, { rough: 1.2, wind: false }), tall: a(120, 266, 10, D.tall, { rough: 1.3, wind: false }), thief: a(96, 92, 10, D.thief, { rough: 0.6, wind: false }), grip: one(120, 74, 26, D.grip) },
    pals: { dog: a(96, 62, 8, Z.dog, { rough: 0.5, wind: false, extra: { dig: [Z.dog, beats(4, { dig: 1 })], bite: [Z.dog, [{ a: 1 }]] } }), child: a(66, 78, 8, Z.child, { rough: 0.5, wind: false }) },
    errands: { ...map(Q.errands, 132, 146, 24), small: a(62, 74, 8, Q.small, { rough: 0.5, wind: false }), horse: a(130, 104, 12, Q.horse, { rough: 0.6, wind: false }) },
  }), (set) => Object.assign(things, set));
  return {
    scale, arm,
    /** Somebody in a coat of the right colour. Made the first time it is worn. */
    dressed: (id, coat = "own") => { const draw = keeper(id, coat); return (worn[id + coat] ??= have(`keeper:${id}:${coat}`, () => a(88, 102, 8, draw, { rough: 0.6, wind: false, extra: { idle: [draw, beats(4, { idle: true })] } }))); },
    fitting: (id, coat) => (tried[id + coat] ??= have(`coat:${id}:${coat}`, () => one(88, 102, 8, (g) => keeper(id, coat)(g, { p: 0.6, idle: true })))),
    enemies,
    land, fright: (id) => (faces[id] ??= have(`fright:${id}`, () => D.fright(id))),
    ...have("rest", () => ({
    before: a(130, 152, 12, Z.before, { rough: 0.8, wind: false }),
    items: map(items, 76, 68, 20),
    sites: map(sites, 100, 124, 24),
    // Four turns of a wheel are enough to look like rolling.
    acts: { ...map({ lamp: acts.lamp, lamplit: acts.lamplit }, 80, 122, 16), cart: [0, 1, 2, 3].map((i) => one(170, 112, 14, (g) => acts.cart(g, { p: (i / 4) * (Math.PI / 4) }))) },
    light: soft(256, [[0, "rgba(0,0,0,1)"], [0.42, "rgba(0,0,0,0.98)"], [0.66, "rgba(0,0,0,0.72)"], [0.84, "rgba(0,0,0,0.25)"], [1, "rgba(0,0,0,0)"]]),
    mist: soft(128, [[0, "rgba(170,196,176,0.55)"], [0.5, "rgba(150,180,160,0.2)"], [1, "rgba(150,180,160,0)"]]),
    warm: soft(256, [[0, "rgba(255,176,84,0.42)"], [0.35, "rgba(224,130,52,0.17)"], [0.75, "rgba(150,70,24,0.05)"], [1, "rgba(0,0,0,0)"]]),
    // Plain glass keeps the browner edge it has always had. The rest are their own colour all the way out.
    glass: Object.fromEntries(Object.entries(panes).filter(([id]) => id !== "amber").map(([id, { rgb }]) => { const deep = rgb.map((v) => Math.round(v * 0.62)); return [id, soft(256, [[0, `rgba(${rgb},0.46)`], [0.35, `rgba(${rgb},0.2)`], [0.75, `rgba(${deep},0.09)`], [1, "rgba(0,0,0,0)"]])]; })),
    glow: Object.fromEntries(Object.entries(boons).map(([id, { rgb }]) => [id, soft(128, [[0, `rgba(${rgb},0.75)`], [0.4, `rgba(${rgb},0.32)`], [1, `rgba(${rgb},0)`]])])),
    spark: soft(64, [[0, "rgba(255,226,160,1)"], [0.3, "rgba(255,160,64,0.5)"], [1, "rgba(120,40,0,0)"]]),
    eye: soft(32, [[0, "rgba(255,240,196,1)"], [0.22, "rgba(236,196,120,0.9)"], [0.5, "rgba(170,90,40,0.25)"], [1, "rgba(0,0,0,0)"]]),
    shadow: soft(64, [[0, "rgba(0,0,0,0.72)"], [0.5, "rgba(0,0,0,0.42)"], [1, "rgba(0,0,0,0)"]]),
    murk: murk(),
    stain: (() => { const c = canvas(96, 96), g = c.getContext("2d"), r = createRng(3); g.translate(48, 48); for (let i = 0; i < 16; i++) { const a = r.next() * TAU, d = r.range(0, 28); oval(g, "rgba(38,9,6,0.42)", Math.cos(a) * d, Math.sin(a) * d * 0.6, r.range(3, 15), r.range(2, 8), a); } return c; })(),
    face: drawFace(),
    })),
    get terrors() { return things.terrors; }, get pals() { return things.pals; }, get errands() { return things.errands; },
  };
}
