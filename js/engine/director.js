/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The director paces the night. It decides who comes out of the dark and when,
 * and it spends fear carefully: quiet, a cue, the thing itself, then room to breathe.
 */
import { soon, later, stepLater } from "./later.js";
import { BOSS_TIME, NIGHT_LENGTH, enemies, lastOf, bent } from "./data.js";
import { boonsFor, boons as BOONS } from "./boons.js";
import { sworn } from "./vows.js";
import { places, placeIds } from "./places.js";
import { spawnEnemy, drop, past } from "./combat.js";

import { HALF } from "./climb.js";
import { stepRush, rushCrowd } from "./bossnight.js";
import { seeDouble } from "./hunter.js";
import { silent } from "./terrors.js";

const TAU = Math.PI * 2;

export function planNight(rng, place = "yard") {
  // Who joins, and in what order, changes from night to night.
  const common = rng.shuffle(["snuffer", "handmaid", "weeper", "still", "tub", "wife", "blister"]), own = rng.shuffle([...places[place].own]);
  // Some are rough on a fresh keeper, so only the simpler ones open the night.
  while (!["snuffer", "handmaid", "blister"].includes(common[0])) common.push(common.shift());
  // Six kinds come. Whatever belongs to this place always does, and one of them comes second.
  const first = common.shift(), order = [first, own.shift(), ...rng.shuffle([...own, ...common.slice(0, 4 - own.length)])];
  return {
    joins: order.map((type, i) => ({ type, at: [65, 110, 160, 262, 315, 370][i] })),
    elites: [90, 170, 290, 355, 425].map((t) => t + rng.range(-8, 8)),
    hour: 0,
  };
}

export function createDirector() {
  return {
    spawnT: 0, nextScare: 34, last: null, faces: 0, lastFace: -999, giftT: 14, boonT: 24, boonBag: [], boxT: 100, boxed: false, calm: 0,
    pending: [], tension: 0, curseT: 75, midBoss: false, render: false, extra: false, seen: {}, frights: [], facesAt: 0, falsed: false,
  };
}

/**
 * The first night anybody ever plays is forgiving, and becomes an ordinary one over four minutes. Blows are
 * softer and tallow is worth more. Sending fewer of them instead made it harder: less to eat, so weaker later.
 */
export const ease = (run, least) => (run.gentle ? Math.min(1, least + (1 - least) * (run.t / 240)) : 1);

export const swarmTarget = (run) => {
  if (run.rush) return rushCrowd(run);
  const m = Math.min(run.t, 520) / 60;
  return (12 + 21 * m + 1.9 * m * m) * (1 + 0.03 * past(run)) * ease(run, 0.85) * run.night.swarm * run.stats.swarm;
};

/** The most there may be of each of the late ones at a time. One more of each with every dawn. */
const latest = (run, type) => ({ verger: 3, digger: 2, mute: 3 }[type] + run.leg);
function pickType(run) {
  const bag = [["kneeler", 10], ["chorister", run.t > 32 ? 6 + run.t / 60 : 0]];
  const weight = { verger: 0.55, digger: 0.8, mute: 0.7, snuffer: 2.2, handmaid: 2.4, weeper: 1.6, still: 1.8, tub: 0.8, bearer: 1.2, wife: 0.6, blister: 2, under: 1, saint: 0.7, drowned: 1.9, stilt: 1.4, stoker: 1.9, melted: 2.1, sweep: 1.4, taper: 1.9, dipped: 1.8, usher: 1.9, dunce: 1.6, cloak: 1.6, barker: 1.3, galloper: 1.5, juggler: 1.7 };
  for (const j of run.plan.joins) if (run.t >= j.at && !(enemies[j.type].late && run.enemies.filter((e) => e.type === j.type).length >= latest(run, j.type))) bag.push([j.type, weight[j.type]]);
  let r = run.rng.next() * bag.reduce((a, b) => a + b[1], 0);
  for (const [type, w] of bag) if ((r -= w) <= 0) return type;
  return "kneeler";
}

function outside(run, a, type) {
  const r = run.rng.range(430, 540);
  // Some of them come up out of the wax. The rest come through the brick.
  if (type === "dipped") return [Math.max(-HALF + 30, Math.min(HALF - 30, run.player.x + Math.cos(a) * r)), Math.min(run.climb.wax + 24, run.player.y + 520)];
  return [run.player.x + Math.cos(a) * r, run.player.y + Math.sin(a) * r];
}


/* Scares ------------------------------------------------------------------ */
soon.gutter = (run) => { run.gutter = 2.3; run.events.push({ t: "gutter", dur: 2.3 }); };
soon.burst = (run, { face }) => {
  const d = run.director;
  run.frenzy = 2.6;
  run.events.push({ t: "burst-out" });
  if (face) fright(run);
  else run.events.push({ t: "scream" });
};
soon.dusk = (run) => {
  run.hush = 0; run.gutter = Math.max(run.gutter, 2.6); run.frenzy = 2; run.events.push({ t: "dusk" });
  if (ready(run)) later(run, 1.1, "fright"); later(run, 1.6, "closer");
};
soon.knock = (run, { a }) => {
  const type = run.t > 150 && run.rng.chance(0.4) ? "kneeler" : "chorister";
  const n = Math.round(9 + run.t / 26);
  for (let i = 0; i < n; i++) {
    const b = a + run.rng.range(-0.32, 0.32);
    const r = run.light + run.rng.range(70, 190);
    spawnEnemy(run, type, run.player.x + Math.cos(b) * r, run.player.y + Math.sin(b) * r, { rush: true });
  }
};
// All of them were already there. They only waited until you could not see.
soon.closer = (run) => {
  const p = run.player, gap = run.rng.next() * TAU, n = 13, r = Math.max(95, run.stats.light * 0.5);
  for (let i = 0; i < n; i++) { const a = gap + 0.5 + (i / (n - 1)) * (TAU - 1), e = spawnEnemy(run, i % 4 === 1 && run.t > 330 ? "still" : "kneeler", p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); if (e) { e.stun = 1.7; e.face = Math.cos(a) > 0 ? -1 : 1; } }
  run.events.push({ t: "closer" });
};
soon.flick = (run, { dur, last }) => { run.gutter = Math.max(run.gutter, dur); run.events.push({ t: last ? "lampout" : "flick", dur }); };
/** How they may look. Every one is seen before any of them comes back, and they come in a different order each night. */
export const FRIGHTS = ["face", "hand", "hang", "eyes", "press", "wick"];
export function fright(run) {
  const d = run.director; d.faces++; d.lastFace = run.t;
  if (run.tame) return run.events.push({ t: "face" });
  if (!d.frights.length) d.frights = run.rng.shuffle([...FRIGHTS]);
  run.events.push({ t: "face", kind: d.frights.shift() });
}
/** Few enough that nobody gets used to them, and never when the last one is still fresh. */
const ready = (run) => { const d = run.director; return run.tame ? d.faces < 2 && run.t - d.lastFace > 110 && run.t > 95 : d.faces - (d.facesAt ?? 0) < 5 && run.t - d.lastFace > 55 && run.t > (run.gentle ? 95 : 50); };
soon.fright = (run) => { if (!run.bosses.length && !run.terror) fright(run); };
const scares = {
  // It gets light. Everything lies down. For a moment you believe it.
  falsedawn(run) { run.hush = 6.4; run.events.push({ t: "falsedawn", dur: 5 }); later(run, 5, "dusk"); return 6; },
  // Every one of them opens its eyes, and there are a great many more than you thought.
  stares(run) { run.events.push({ t: "stares", dur: 4.6 }); if (ready(run) && run.rng.chance(0.35)) later(run, 5.4, "fright"); return 5; },
  // Footsteps behind yours, and one more after you have stopped.
  steps(run) { run.events.push({ t: "footsteps", dur: 15 }); return 9; },
  behind(run) { const p = run.player; run.behind = { x: p.x - p.fx * 60, y: p.y - p.fy * 60, px: p.x, py: p.y, fx: p.fx, fy: p.fy, age: 0 }; run.events.push({ t: "behind" }); return 9; },
  // Somebody you know is out there, asking to be let in.
  calling(run) { run.events.push({ t: "calling", n: run.rng.int(1000), a: run.rng.next() * TAU }); if (ready(run) && run.rng.chance(0.25)) later(run, 3.4, "fright"); return 3; },
  // It flickers twice, and then it is out, and it stays out for longer than it should.
  lampout(run) {
    run.events.push({ t: "whisper", a: run.rng.next() * TAU });
    later(run, 1.3, "flick", { dur: 0.25 }); later(run, 2, "flick", { dur: 0.35 }); later(run, 3, "flick", { dur: 3.8, last: true }); later(run, 6.2, "closer");
    return 7;
  },
  double(run) { seeDouble(run); return 5; },
  // The lamp gutters. Whispers first; anything that waits for darkness then moves.
  gutter(run) {
    run.events.push({ t: "whisper", a: run.rng.next() * TAU });
    later(run, 2.2, "gutter");
    return 2.2;
  },
  // Every sound stops, everything stops, everything looks. Then it does not.
  hush(run) {
    run.hush = 6;
    run.events.push({ t: "hush", dur: 4.4 });
    const d = run.director;
    const face = ready(run) && run.rng.chance(0.7);
    later(run, 4.4, "burst", { face });
    return 4;
  },
  // Three knocks from one side. Believe them.
  knock(run) {
    const a = run.rng.next() * TAU;
    run.events.push({ t: "knock", a });
    later(run, 2.4, "knock", { a });
    return 2.4;
  },
  // A line of them walks by at the edge of the light. Leave them be.
  procession(run) {
    const a = run.rng.next() * TAU, dir = { x: Math.cos(a), y: Math.sin(a) };
    const off = run.light + 38;
    for (let i = 0; i < 12; i++) {
      const along = -300 - i * 34;
      spawnEnemy(run, "kneeler", run.player.x + dir.x * along - dir.y * off, run.player.y + dir.y * along + dir.x * off, { proc: dir });
    }
    run.events.push({ t: "procession", a: a + Math.PI });
    return 3;
  },
  // Something very large is standing just past the light. It never does anything.
  watcher(run) {
    run.events.push({ t: "watcher", a: run.rng.next() * TAU, dur: 6 });
    if (!run.tame && ready(run) && run.rng.chance(0.3)) later(run, 5.2, "fright");
    return 2;
  },
  voice(run) {
    run.events.push({ t: "voice", n: run.rng.int(1000), a: run.rng.next() * TAU });
    return 1;
  },
};

export function stepDirector(run, dt) {
  const d = run.director, p = run.player;

  // Tension follows what the player is actually going through.
  let close = 0;
  for (const e of run.enemies) if (Math.abs(e.x - p.x) < 130 && Math.abs(e.y - p.y) < 130) close++;
  const want = Math.min(1, close / 34 + (1 - p.hp / p.maxHp) * 0.55 + (run.oil < 25 ? 0.25 : 0) + (run.bosses.length ? 0.35 : 0) + (run.gutter > 0 ? 0.3 : 0));
  d.tension += (want - d.tension) * Math.min(1, dt * (want > d.tension ? 1.2 : 0.3));

  stepLater(run);

  if (run.rush) { stepRush(run, dt, bossIn); if (!run.bosses.length) d.calm = 0; spawn(run, dt); gifts(run, dt); blessings(run, dt); return; }

  // Between one place and the next nothing comes.
  if (run.rest) return;
  if (run.last) { gifts(run, dt); blessings(run, dt); return; }
  const now = run.t - run.legAt;
  // New arrivals get one line, the first time.
  for (const j of run.plan.joins) if (!d.seen[j.type] && run.t >= j.at) { d.seen[j.type] = true; run.events.push({ t: "arrive", type: j.type }); spawnFew(run, j.type, 3); }
  const hour = Math.floor(now / 60);
  if (hour > run.plan.hour && hour < 8) { run.plan.hour = hour; run.events.push({ t: "hour", n: hour }); }

  if (!d.midBoss && now >= BOSS_TIME) { d.midBoss = true; bossIn(run, places[run.place].boss); company(run, places[run.place].boss); }
  if (!d.extra && now >= THIRD && bent(run, "third")) { d.extra = true; bossIn(run, run.rng.pick(GREAT.filter((id) => id !== places[run.place].boss))); }
  if (!d.render && now >= NIGHT_LENGTH) { d.render = true; bossIn(run, lastOf(run)); company(run, lastOf(run)); if (bent(run, "mothers") && !sworn(run, "two")) later(run, 14, "another", { type: run.rng.pick(GREAT) }); }
  while (run.plan.elites.length && run.t >= run.plan.elites[0]) {
    run.plan.elites.shift();
    const types = ["kneeler", "chorister", ...run.plan.joins.filter((j) => run.t >= j.at && !["tub", "still", "blister", "under", "sweep", "mute"].includes(j.type)).map((j) => j.type)];
    const type = run.rng.pick(types);
    const a = run.rng.next() * TAU;
    spawnEnemy(run, type, ...outside(run, a, type), { elite: true });
    if (bent(run, "crowns")) spawnEnemy(run, type, ...outside(run, a + 0.5, type), { elite: true, bare: true });
    run.events.push({ t: "elite", type, two: bent(run, "crowns") });
  }

  spawn(run, dt);
  gifts(run, dt);
  blessings(run, dt);
  poorBoxes(run, dt);
  cursedBox(run, dt);

  // Scares: never during a boss, never on top of each other, slower after a rough patch.
  if (run.bosses.length || run.hush > 0 || run.gutter > 0 || run.hunter || run.terror || run.behind) return;
  d.nextScare -= dt * (d.tension > 0.75 ? 0.45 : 1);
  if (d.nextScare > 0) return;
  const deck = ["gutter", "knock", "voice", "watcher"];
  if (run.t > 60) deck.push("procession", "hush", "gutter");
  if (run.t > 150) deck.push("hush", "knock");
  // The last few minutes have some that nobody has got used to yet.
  if (run.t > 230 && !run.gentle && !run.climb) deck.push("lampout", "double");
  if (run.t > 340 && !run.gentle && !run.climb) deck.push("lampout");
  if (!run.tame && !run.climb) { deck.push("steps", "calling"); if (run.t > 80) deck.push("stares", "behind"); if (run.t > 210 && !run.gentle && !d.falsed) deck.push("falsedawn", "falsedawn", "falsedawn"); }
  const id = run.rng.pick(deck.filter((s) => s !== d.last));
  d.last = id; if (id === "falsedawn") d.falsed = true;
  const spent = scares[id](run);
  d.calm = 5;
  d.nextScare = spent + (["voice", "watcher", "steps", "calling", "stares"].includes(id) ? run.rng.range(10, 17) : run.rng.range(19, 31));
}

/** Everyone who can turn up halfway through a night. */
const GREAT = placeIds.map((id) => places[id].boss), THIRD = 360;

function spawnFew(run, type, n) {
  const a = run.rng.next() * TAU;
  for (let i = 0; i < n; i++) spawnEnemy(run, type, ...outside(run, a + run.rng.range(-0.3, 0.3), type));
}

/** Under a vow, another of the great ones is a few steps behind. */
function company(run, type) { if (sworn(run, "two")) later(run, 6, "another", { type: run.rng.pick(GREAT.filter((id) => id !== type && !(run.tame && id === "showman"))) }); }
soon.another = (run, { type }) => { bossIn(run, type); const b = run.bosses.at(-1); b.hp *= 1.7; b.maxHp = b.hp; b.dmg *= 1.2; b.second = true; };

soon.waiting = (run) => bossIn(run, "before");
function bossIn(run, type) {
  const a = run.rng.next() * TAU;
  run.hush = 0; run.frenzy = 0;
  // Clear the stage a little: the crowd draws back into the dark.
  for (const e of run.enemies) {
    const dx = e.x - run.player.x, dy = e.y - run.player.y, l = Math.hypot(dx, dy) || 1;
    if (l < 360) { e.kx += (dx / l) * 700; e.ky += (dy / l) * 700; }
  }
  const r = run.light + (enemies[type].r > 50 ? 170 : 60), b = spawnEnemy(run, type, run.player.x + Math.cos(a) * r, run.player.y + Math.sin(a) * r);
  // Halfway up the chimney she has only come to see how you are getting on.
  if (run.climb && type === "render") { b.hp *= 0.15; b.maxHp = b.hp; }
  run.events.push({ t: "boss", type, a });
}

function spawn(run, dt) {
  const d = run.director;
  d.calm = Math.max(0, d.calm - dt);
  if ((d.spawnT -= dt) > 0) return;
  d.spawnT = 0.5;
  if (run.hush > 0 || silent(run)) return;
  let target = swarmTarget(run), rate = 1 + target * (0.02 + run.t * 0.00011);
  if (run.bosses.length) { target *= 0.4; rate *= 0.45; }
  if (run.hap?.id === "feast") { target *= 1.4; rate *= 1.9; }
  if (d.calm > 0) rate *= 0.5;
  const alive = run.enemies.length;
  if (alive >= target) return;
  rate = Math.min(rate, target - alive);
  let n = Math.floor(rate) + (run.rng.chance(rate % 1) ? 1 : 0);
  // They arrive in clumps, mostly from one side at a time.
  const a = run.rng.next() * TAU;
  while (n-- > 0) { const type = pickType(run); spawnEnemy(run, type, ...outside(run, a + run.rng.range(-0.9, 0.9), type)); }
}

/**
 * The parish poor boxes. Several are out there from the start, scattered, and more turn up
 * as the night goes on. About a third of them are watched.
 */
const BOXES = 4, MOST_BOXES = 5;
function placeBox(run) {
  const p = run.player, others = run.drops.filter((x) => x.kind === "poorbox");
  let x, y;
  // Anywhere outside the light, and not on top of another one.
  for (let tries = 0; tries < 12; tries++) {
    const a = run.rng.next() * TAU, r = run.rng.range(400, 1400);
    x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r;
    if (others.every((o) => Math.hypot(o.x - x, o.y - y) > 450)) break;
  }
  // The first one anybody ever finds is close by, and nobody is watching it.
  const first = run.gentle && !others.length && run.t < 1;
  if (first) { const a = run.rng.next() * TAU; x = p.x + Math.cos(a) * 340; y = p.y + Math.sin(a) * 340; }
  run.drops.push(drop("poorbox", x, y, run.rng.chance(0.35) && !first ? 1 : 0));
  return Math.atan2(y - p.y, x - p.x);
}
function poorBoxes(run, dt) {
  const d = run.director, p = run.player;
  if (!d.boxed) { d.boxed = true; for (let i = 0; i < BOXES; i++) placeBox(run); }
  const was = d.boxT;
  d.boxT -= dt;
  if (d.boxT > 0 && Math.floor(was) === Math.floor(d.boxT)) return;
  // Once a second: any left far behind turn up somewhere nearer.
  const lost = run.drops.filter((x) => x.kind === "poorbox" && Math.hypot(x.x - p.x, x.y - p.y) > 2000);
  if (lost.length) { run.drops = run.drops.filter((x) => !lost.includes(x)); for (const _ of lost) placeBox(run); }
  if (d.boxT > 0) return;
  d.boxT = run.rng.range(105, 130);
  if (run.drops.filter((x) => x.kind === "poorbox").length < MOST_BOXES) run.events.push({ t: "box", a: placeBox(run) });
}

/** A cursed chest: one early, one late. It never gets nearer by itself. */
function cursedBox(run, dt) {
  const d = run.director, p = run.player;
  if ((d.curseT -= dt) > 0) return;
  d.curseT = 190;
  if (run.drops.some((x) => x.kind === "cursebox" && Math.hypot(x.x - p.x, x.y - p.y) < 1800)) return;
  run.drops = run.drops.filter((x) => x.kind !== "cursebox");
  const a = run.rng.next() * TAU, r = run.rng.range(420, 800);
  run.drops.push(drop("cursebox", p.x + Math.cos(a) * r, p.y + Math.sin(a) * r));
  run.events.push({ t: "cursed", a });
}

/** They stand up all round the box, with one gap to run through. */
export function wakeGuards(run, x, y) {
  const n = Math.round(7 + run.t / 45), gap = run.rng.next() * TAU;
  for (let i = 0; i < n; i++) {
    const a = gap + 0.6 + (i / Math.max(1, n - 1)) * (TAU - 1.2);
    const e = spawnEnemy(run, i % 3 ? "kneeler" : "chorister", x + Math.cos(a) * 135, y + Math.sin(a) * 125);
    if (e) { e.stun = 0.8; run.events.push({ t: "raise", x: e.x, y: e.y }); }
  }
  run.events.push({ t: "guards" });
}

/** One of the short-lived ones, a walk away. Each of them turns up before any of them does again. */
function blessings(run, dt) {
  const d = run.director, p = run.player;
  if ((d.boonT -= dt) > 0) return;
  d.boonT = run.rng.range(30, 40);
  const lying = run.drops.filter((x) => BOONS[x.kind]);
  if (lying.length >= 2) {
    const far = lying.find((x) => Math.hypot(x.x - p.x, x.y - p.y) > 700);
    if (!far) return;
    run.drops.splice(run.drops.indexOf(far), 1);
  }
  if (!d.boonBag.length) d.boonBag = run.rng.shuffle(boonsFor(run));
  const a = run.rng.next() * TAU, r = run.rng.range(230, 330);
  run.drops.push(drop(d.boonBag.shift(), p.x + Math.cos(a) * r, p.y + Math.sin(a) * r));
}

function gifts(run, dt) {
  const d = run.director, p = run.player;
  if ((d.giftT -= dt) > 0) return;
  d.giftT = run.rng.range(15, 22);
  const loose = run.drops.filter((x) => x.kind !== "tallow" && x.kind !== "reliquary" && x.kind !== "poorbox" && x.kind !== "cursebox" && x.kind !== "leaf" && x.kind !== "oldlamp" && x.kind !== "unpicker" && !BOONS[x.kind]);
  if (loose.length >= 4) {
    const far = loose.find((x) => Math.hypot(x.x - p.x, x.y - p.y) > 900);
    if (!far) return;
    run.drops.splice(run.drops.indexOf(far), 1);
  }
  // Just outside the light, so that taking one means going to get it.
  const kind = run.oil < 35 && run.rng.chance(0.6) ? "oil" : run.rng.pick(sworn(run, "bread") ? ["oil", "lure", "passing"] : ["oil", "broth", "broth", "lure", "passing"]);
  const a = run.rng.next() * TAU, r = run.rng.range(240, 340);
  run.drops.push(drop(kind, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r));
}
