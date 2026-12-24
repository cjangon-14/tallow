/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * One hint at a time, each the first time it matters, and gone as soon as it has been done.
 * Knows nothing about the page: step() is given the night and says what to show.
 */
import { boons } from "./engine/boons.js";
import { keepers, weapons, charms, MAX_LEVEL } from "./engine/data.js";

const near = (run, list, r) => list.some((o) => Math.hypot(o.x - run.player.x, o.y - run.player.y) < r);
const ripe = (run) => run.weapons.find((w) => !w.evolved && w.level >= MAX_LEVEL && !run.charms.some((c) => c.id === weapons[w.id].charm));

/** In order of importance. `when` starts a hint, `did` is the event that ends it early. */
export const lessons = {
  move: { when: (r) => r.t > 0.8, over: (r, s) => s.walked > 150, say: (r, o) => (o.pad ? "Walk with the left stick." : o.touch ? "Press anywhere and drag to walk." : "Walk with WASD or the arrow keys.") },
  weapons: { when: (r, s) => s.taught("move") && r.enemies.length > 0, say: () => "Your weapons strike by themselves. All you have to do is keep moving." },
  strike: { when: (r) => near(r, r.strikes.filter((x) => x.dmg), 150), say: () => "Red marks on the ground show where a blow will land. Step out of them." },
  hurt: { when: (r) => r.player.hp < r.player.maxHp * 0.45, say: (r, o) => `You are badly hurt. Look for a bowl of broth${o.map ? ", one of the gold marks on the map" : " just outside the light"}.` },
  tallow: { tell: true, when: (r) => near(r, r.drops.filter((d) => d.kind === "tallow"), 240), did: (e) => e.t === "take" && e.kind === "tallow", say: () => "Walk near the tallow they leave behind. It fills your lamp, and enough of it gives you a level." },
  skill: { when: (r) => r.skillT <= 0 && (r.t > 45 || r.enemies.filter((e) => Math.hypot(e.x - r.player.x, e.y - r.player.y) < 130).length > 5), did: (e) => e.t === "skill", say: (r, o) => { const k = keepers[r.keeper].skill; return `${o.pad ? `Press ${o.pad.a}` : o.touch ? "Tap the round button" : "Press Space"} for ${k.name}. ${k.text}.`; } },
  lamp: { tell: true, when: (r) => r.oil < r.stats.oilMax * 0.45, did: (e) => e.t === "take" && e.kind === "oil", say: () => "Your lamp is running low. The light shrinks, and they are faster in the dark. Gather tallow or find oil." },
  boon: { when: (r) => near(r, r.drops.filter((d) => boons[d.kind]), 340), did: (e) => e.t === "take" && !!boons[e.kind], say: () => "Something is glowing nearby. Walk into it, and it makes you stronger for a few seconds." },
  box: { when: (r) => r.t > 60 && r.drops.some((d) => d.kind === "poorbox"), did: (e) => e.t === "take" && e.kind === "poorbox", say: (r, o) => (o.map ? "The small chests on the map are poor boxes. Walk into one to open it." : "The arrows at the edge point to poor boxes. Walk into one to open it.") },
  crown: { when: (r) => r.enemies.some((e) => e.elite), say: () => "The big one crowned with candles is carrying a chest. Kill it to get the chest." },
  anoint: { when: (r) => !!ripe(r), say: (r) => { const w = weapons[ripe(r)?.id ?? r.weapons[0].id]; return `The bar of ${w.name} is full. Find its charm, ${charms[w.charm].name}, to make it far stronger.`; } },
  sites: { when: (r) => r.t > 115 && r.sites.some((s) => !s.used), did: (e) => e.t === "site", say: (r, o) => `Graves, bells and shrines are worth the walk. ${o.map ? "Find one on the map" : "Follow an arrow to one"} and stand still inside its ring.` },
};
export const lessonIds = Object.keys(lessons);
/** What anyone who has already played a night does not need telling. */
export const basics = ["move", "weapons", "tallow"];

const LEAST = 2.6, MOST = 9, GAP = 1.4;

/** `taught` is the list kept in the save. It is added to as each hint is finished. */
export function createGuide(taught) {
  let now = null, line = null, t = 0, gap = 0, done = false, walked = 0;
  const state = { taught: (id) => taught.includes(id), get walked() { return walked; } };
  const end = () => { now = line = null; gap = GAP; done = false; };
  return {
    /** Something the night reported. */
    hear(e) {
      if (now && lessons[now].did?.(e)) done = true;
      // Done without being told is as good as told, unless it can happen by accident (`tell`).
      for (const id of lessonIds) if (id !== now && !lessons[id].tell && !taught.includes(id) && lessons[id].did?.(e)) taught.push(id);
    },
    /** The hint to show now, or null. `o` says how this person is playing: { touch, map }. */
    step(run, dt, o = {}) {
      const p = run.player;
      walked += Math.min(20, Math.hypot(p.x - p.px, p.y - p.py));
      if (now) {
        t += dt;
        if (lessons[now].over?.(run, state)) done = true;
        // The great ones need the whole screen, and all of your attention.
        const cut = run.bosses.length > 0;
        if (t > LEAST && !taught.includes(now)) taught.push(now);
        if (cut || t > MOST || (done && t > LEAST)) end();
        return line;
      }
      if ((gap -= dt) > 0 || run.bosses.length) return null;
      now = lessonIds.find((id) => !taught.includes(id) && lessons[id].when(run, state)) ?? null;
      if (now) { t = 0; done = false; line = lessons[now].say(run, o); }
      return line;
    },
    clear() { end(); gap = 0; walked = 0; },
    get current() { return now; },
  };
}
