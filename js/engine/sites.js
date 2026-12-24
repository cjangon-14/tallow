/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Places worth walking to. Stand by one for a moment and it does something for you, at a price.
 * There is no button: staying put is the whole of it, and it is hard enough.
 */
import { soon, later } from "./later.js";
import { spawnEnemy, eachInCircle } from "./combat.js";
import { openGrave } from "./upgrades.js";

const TAU = Math.PI * 2;
export const REACH = 58, OFFERING = 0.35;
export const siteKinds = {
  grave: { name: "A Fresh Grave", hold: 3, text: "Dig, and keep what you find. Sometimes it finds you." },
  bell: { name: "The Calling Bell", hold: 2.4, text: "Stuns everything near, fills the lamp and brings you every scrap of tallow. Then they come." },
  shrine: { name: "The Tallow Shrine", hold: 2, text: "Takes a third of your health and gives you a level." },
};

function place(run, kind) {
  const p = run.player;
  let x, y;
  for (let tries = 0; tries < 14; tries++) {
    const a = run.rng.next() * TAU, r = run.rng.range(450, 1300);
    x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r;
    if ([...run.sites, ...run.drops.filter((d) => d.kind !== "tallow")].every((o) => Math.hypot(o.x - x, o.y - y) > 330)) break;
  }
  run.sites.push({ kind, x, y, k: 0, used: 0, beat: 0 });
}

const canPay = (run) => run.player.hp > run.player.maxHp * OFFERING + 1;

const does = {
  grave(run, s) {
    if (run.rng.chance(0.45)) return openGrave(run);
    // Somebody was still using it.
    const e = spawnEnemy(run, run.rng.pick(["kneeler", "handmaid"]), s.x, s.y - 34, { elite: true });
    e.stun = 1;
    for (let i = 0; i < 6; i++) spawnEnemy(run, "kneeler", s.x + Math.cos(i * 1.05) * 150, s.y + Math.sin(i * 1.05) * 130);
    run.events.push({ t: "erupt", x: s.x, y: s.y }, { t: "occupied" });
  },
  bell(run, s) {
    run.events.push({ t: "toll", x: s.x, y: s.y, r: 460, big: true }, { t: "called" });
    eachInCircle(run, s.x, s.y, 460, (e) => { if (!e.boss) e.stun = Math.max(e.stun, 3); });
    for (const d of run.drops) if (d.kind === "tallow") d.pull = 260;
    run.oil = run.stats.oilMax;
    later(run, 4, "bell");
  },
  shrine(run) {
    run.player.hp -= run.player.maxHp * OFFERING;
    run.events.push({ t: "offering" });
    // Exactly one level, whatever was already owed.
    run.xp += run.need;
  },
};

export function stepSites(run, dt) {
  const p = run.player;
  if (!run.sited) { run.sited = true; for (const kind of run.rng.shuffle(Object.keys(siteKinds))) place(run, kind); }
  for (const s of run.sites) {
    if (s.used) { s.used += dt; continue; }
    const near = Math.hypot(p.x - s.x, (p.y - s.y) * 1.15) < REACH, def = siteKinds[s.kind];
    if (near && !s.met) { s.met = true; run.events.push({ t: "site", kind: s.kind }); }
    if (!near) { s.k = Math.max(0, s.k - dt * 0.5); if (Math.hypot(p.x - s.x, p.y - s.y) > 300) s.met = false; continue; }
    if (s.kind === "shrine" && !canPay(run)) { if (!s.refused) run.events.push({ t: "refused" }); s.refused = true; continue; }
    s.refused = false;
    s.k += dt / def.hold;
    if ((s.beat -= dt) <= 0) { s.beat = 0.5; run.events.push({ t: "work", kind: s.kind, x: s.x, y: s.y }); }
    if (s.k < 1) continue;
    s.used = dt; run.deeds[s.kind]++;
    does[s.kind](run, s);
    return;
  }
  // Used ones stay a while. Then, or if they are left far behind, there is another somewhere else.
  const gone = run.sites.filter((s) => (s.used > 120 || !s.used) && Math.hypot(p.x - s.x, p.y - s.y) > (s.used ? 700 : 2000));
  for (const s of gone) { run.sites.splice(run.sites.indexOf(s), 1); place(run, s.kind); }
}

/** Whatever heard the bell. */
soon.bell = (run) => {
  const n = Math.round(16 + run.t / 14), p = run.player;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = run.light + run.rng.range(90, 200); spawnEnemy(run, i % 3 ? "kneeler" : "chorister", p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, { rush: true }); }
};
