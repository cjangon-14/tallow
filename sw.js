/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Keeps a whole copy of the game on the device, so that it opens without a connection.
 * One version is kept at a time and never mixed with another. The two lines below are written by `npm run offline`.
 */
const BUILD = "3.10.0-a878dcfe";
const FILES = ["css/style.css","fonts/IMFellDWPica-Italic.ttf","fonts/IMFellDWPica-Regular.ttf","fonts/PirataOne-Regular.ttf","icons/192.png","icons/512.png","icons/apple.png","icons/mask.png","index.html","js/app.js","js/audio.js","js/board.js","js/box.js","js/cloud.js","js/daily.js","js/engine/ai.js","js/engine/boons.js","js/engine/bossnight.js","js/engine/bot.js","js/engine/climb.js","js/engine/combat.js","js/engine/craft.js","js/engine/data.js","js/engine/director.js","js/engine/grid.js","js/engine/happenings.js","js/engine/hunter.js","js/engine/jobs.js","js/engine/journey.js","js/engine/keeping.js","js/engine/later.js","js/engine/leaves.js","js/engine/mastery.js","js/engine/pairs.js","js/engine/pals.js","js/engine/places.js","js/engine/relics.js","js/engine/rng.js","js/engine/sites.js","js/engine/skills.js","js/engine/stalls.js","js/engine/terrors.js","js/engine/upgrades.js","js/engine/vows.js","js/engine/world.js","js/ghost.js","js/glass.js","js/goals.js","js/guide.js","js/homes.js","js/icons.js","js/impacts.js","js/input.js","js/left.js","js/main.js","js/names.js","js/news.js","js/pace.js","js/pad.js","js/picture.js","js/ready.js","js/register.js","js/render/arms.js","js/render/climbers.js","js/render/draw.js","js/render/errands.js","js/render/fair.js","js/render/figures.js","js/render/frights.js","js/render/keepers.js","js/render/late.js","js/render/maker.js","js/render/materials.js","js/render/minimap.js","js/render/places.js","js/render/renderer.js","js/render/scenery.js","js/render/school.js","js/render/shop.js","js/render/snuffer.js","js/render/sprites.js","js/render/standing.js","js/render/vitals.js","js/store.js","js/story.js","js/text.js","js/ui.js","js/version.js","js/years.js","manifest.webmanifest"];

const NAME = `tallow-${BUILD}`, HOME = new URL("./", self.location).href;

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const box = await caches.open(NAME);
  // The build is added to each address so that nothing along the way can hand back an older file.
  await Promise.all(FILES.map(async (f) => {
    const res = await fetch(`${HOME}${f}?v=${BUILD}`, { cache: "reload" });
    if (!res.ok) throw new Error(`${f}: ${res.status}`);
    await box.put(HOME + f, res);
  }));
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  // Other games on the same site have boxes of their own.
  for (const name of await caches.keys()) if (name.startsWith("tallow-") && name !== NAME) await caches.delete(name);
})()));

self.addEventListener("message", (e) => { if (e.data === "go") self.skipWaiting(); });

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !url.href.startsWith(HOME)) return;
  const path = url.origin + url.pathname, file = path === HOME ? `${HOME}index.html` : path;
  if (!FILES.includes(file.slice(HOME.length))) return;
  e.respondWith(caches.open(NAME).then((box) => box.match(file)).then((res) => res ?? fetch(e.request)));
});
