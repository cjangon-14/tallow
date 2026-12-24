/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** A picture of how a night went, to send to somebody: you, what found you, how long it took and what you had with you. */
import { places } from "./engine/places.js";
import { keepers, weapons, evolutions, nights } from "./engine/data.js";
import { lookOf } from "./engine/upgrades.js";
import { createRng } from "./engine/rng.js";
import { closeUp, clock } from "./ui.js";
import { deathLine } from "./text.js";
import { mark } from "./render/maker.js";

export const WIDE = 1080, HIGH = 1350;
const TAU = Math.PI * 2, BLACK = `"Pirata One", "Old English Text MT", serif`, SERIF = `Fell, "Palatino Linotype", Georgia, serif`;
const FLOOR = 868, zero = (n) => String(n).replaceAll("0", "O");

/** Whoever it was, caught reaching if it can reach. Some deaths have nobody behind them. */
function whoDid(sprites, by) {
  const s = sprites.enemies[by] ?? sprites.terrors[by] ?? (by === "before" ? sprites.before : by === "cart" ? sprites.acts.cart[0] : null);
  if (!s) return null;
  const sets = s.sets ?? {}, img = s.img ?? (sets.hit ?? sets.reach ?? sets.call ?? sets.wind ?? sets.walk)[1 % (sets.hit ?? sets.reach ?? sets.call ?? sets.wind ?? sets.walk).length];
  return { img, w: s.w, h: s.h, foot: s.foot ?? 0 };
}
/** What is drawn, without the clear edges round it, so that everybody can be made the size they ought to be. */
function trim(img) {
  const g = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }).getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const { data } = g.getImageData(0, 0, img.width, img.height); let x0 = img.width, y0 = img.height, x1 = 0, y1 = 0;
  for (let y = 0; y < img.height; y += 2) for (let x = 0; x < img.width; x += 2) if (data[(y * img.width + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x: x0, y: y0, w: Math.max(2, x1 - x0 + 2), h: Math.max(2, y1 - y0 + 2) };
}
function stand(g, img, x, y, high, wide, flip) {
  const t = trim(img), k = Math.min(high / t.h, wide / t.w), w = t.w * k, h = t.h * k;
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(img, t.x, t.y, t.w, t.h, -w / 2, -h, w, h); g.restore();
  return { w, h };
}
/** As large as it can be and still fit across. */
function fitted(g, words, face, size, wide) { do g.font = `${size}px ${face}`; while (g.measureText(words).width > wide && (size -= 2) > 20); }
function wrapped(g, words, wide) {
  const rows = [""];
  for (const w of words.split(" ")) { const on = rows.at(-1), next = on ? `${on} ${w}` : w; if (on && g.measureText(next).width > wide) rows.push(w); else rows[rows.length - 1] = next; }
  return rows;
}

export function pictureOf(run, sprites, coat = "own") {
  const c = Object.assign(document.createElement("canvas"), { width: WIDE, height: HIGH }), g = c.getContext("2d"), r = createRng(run.kills + 7);
  const won = run.status === "won", lived = won || run.endless, killer = run.status === "dead" ? whoDid(sprites, run.by) : null;
  const glow = (x, y, rad, ...stops) => { const f = g.createRadialGradient(x, y, 0, x, y, rad); stops.forEach((s, i) => f.addColorStop(i / (stops.length - 1), s)); g.fillStyle = f; g.fillRect(0, 0, WIDE, HIGH); };
  g.fillStyle = "#070405"; g.fillRect(0, 0, WIDE, HIGH);

  // The ground of wherever it was, laid flat and going away from you.
  const tile = sprites.land(run.place).ground;
  g.save(); g.beginPath(); g.rect(0, 560, WIDE, FLOOR + 90 - 560); g.clip(); g.globalAlpha = 0.8;
  for (let y = 560; y < FLOOR + 90; y += 6) { const k = (y - 520) / 420, s = 0.5 + k * 1.5, v = Math.floor((1 / (k + 0.25)) * 260) % (tile.height - 8); for (let x = WIDE / 2 - Math.ceil(WIDE / (tile.width * s)) * tile.width * s; x < WIDE; x += tile.width * s) g.drawImage(tile, 0, v, tile.width, 6, x, y, tile.width * s, 7); }
  g.restore();
  { const f = g.createLinearGradient(0, 540, 0, 800); f.addColorStop(0, "#070405"); f.addColorStop(1, "rgba(7,4,5,0)"); g.fillStyle = f; g.fillRect(0, 540, WIDE, 260); }
  if (won) glow(WIDE / 2, 640, 760, "rgba(236,150,70,.62)", "rgba(170,70,34,.36)", "rgba(60,16,14,.18)", "rgba(0,0,0,0)");
  else glow(WIDE / 2, FLOOR - 150, 620, "rgba(214,120,48,.5)", "rgba(130,58,22,.26)", "rgba(40,12,8,.1)", "rgba(0,0,0,0)");

  // It is behind you, and larger than it ought to be.
  if (killer) {
    g.save(); g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 40;
    stand(g, killer.img, WIDE / 2 + 26, FLOOR - 34, 690, 960, true); g.restore();
    const f = g.createLinearGradient(0, 130, 0, FLOOR); f.addColorStop(0, "rgba(7,4,5,.62)"); f.addColorStop(0.45, "rgba(7,4,5,.2)"); f.addColorStop(1, "rgba(7,4,5,.42)"); g.fillStyle = f; g.fillRect(0, 100, WIDE, FLOOR);
  } else if (!lived) for (let i = 0; i < 26; i++) { const x = r.range(90, WIDE - 90), y = r.range(300, 640), s = r.range(2, 4.4); g.fillStyle = `rgba(236,196,120,${r.range(0.18, 0.8)})`; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * s * 2.6, y, s, s * 0.7, 0, 0, TAU); g.fill(); } }

  // You, with the last of the light.
  const you = sprites.dressed(run.keeper, coat);
  g.fillStyle = "rgba(0,0,0,.55)"; g.beginPath(); g.ellipse(WIDE / 2 - 20, FLOOR + 10, 170, 30, 0, 0, TAU); g.fill();
  glow(WIDE / 2 + 60, FLOOR - 130, 330, "rgba(255,190,96,.42)", "rgba(220,120,44,.14)", "rgba(0,0,0,0)");
  stand(g, (lived ? you.sets.idle : you.sets.walk)[0], WIDE / 2 - 20, FLOOR + 14, killer ? 330 : 440, 460);

  // Dark round the edges, and what came off it.
  { const f = g.createRadialGradient(WIDE / 2, 600, 300, WIDE / 2, 600, 820); f.addColorStop(0, "rgba(4,2,3,0)"); f.addColorStop(1, "rgba(4,2,3,.94)"); g.fillStyle = f; g.fillRect(0, 0, WIDE, HIGH); }
  { const f = g.createLinearGradient(0, FLOOR - 10, 0, FLOOR + 110); f.addColorStop(0, "rgba(9,5,5,0)"); f.addColorStop(1, "#090505"); g.fillStyle = f; g.fillRect(0, FLOOR - 10, WIDE, HIGH); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,${Math.round(r.range(130, 200))},80,${r.range(0.1, 0.6)})`; g.fillRect(r.range(120, WIDE - 120), r.range(220, FLOOR), r.range(1, 4), r.range(1, 4)); }

  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.shadowColor = "#000"; g.shadowBlur = 14;
  g.fillStyle = "#e9d5a2"; g.font = `92px ${BLACK}`; g.fillText("Tallow", WIDE / 2, 112);
  g.fillStyle = "#b39a6c"; g.font = `italic 34px ${SERIF}`;
  g.fillText(run.rush ? `Boss Night, ${keepers[run.keeper].name}` : `${places[run.place].name}, ${nights[run.nightIndex].name.toLowerCase()}. ${keepers[run.keeper].name}.`, WIDE / 2, 162);

  let y = FLOOR + 96;
  g.fillStyle = won ? "#f3cf7a" : "#d8402a"; g.font = `82px ${BLACK}`; g.fillText(won ? (run.rush ? "All six" : "Dawn") : "The light went out", WIDE / 2, y);
  g.fillStyle = "#e6d8b4"; g.font = `38px ${SERIF}`;
  for (const row of wrapped(g, won ? "You came home." : deathLine(run.by), WIDE - 150).slice(0, 2)) g.fillText(row, WIDE / 2, (y += 50));
  y += 94;
  const facts = [[won ? "Finished in" : "Lasted", clock(run.t)], ["Killed", run.kills.toLocaleString("en")], ["Level", run.level]];
  facts.forEach(([name, v], i) => { const x = WIDE / 2 + (i - 1) * 300; g.fillStyle = "#f0deb0"; fitted(g, zero(v), BLACK, 72, 270); g.fillText(zero(v), x, y); g.fillStyle = "#a08a62"; g.font = `italic 28px ${SERIF}`; g.fillText(name, x, y + 34); });
  g.shadowBlur = 0;

  const held = [...run.weapons].sort((a, b) => b.dealt - a.dealt).slice(0, 6), size = Math.min(124, 880 / Math.max(1, held.length)), top = HIGH - 26 - size;
  held.forEach((w, i) => {
    const s = sprites.arm(w.id, lookOf(w.level, w.evolved)), [sx, sy, d] = (s.close ??= closeUp(s.img)), x = WIDE / 2 + (i - (held.length - 1) / 2) * (size + 22);
    glow2(g, x, top + size / 2, size * 0.75); g.drawImage(s.img, sx, sy, d, d, x - size / 2, top, size, size);
  });
  g.fillStyle = "rgba(179,154,108,.6)"; g.font = `italic 17px ${SERIF}`; g.fillText(`Tallow, a game by ${mark}`, WIDE / 2, HIGH - 9);
  return c;
}
const glow2 = (g, x, y, r) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, "rgba(190,120,50,.34)"); f.addColorStop(1, "rgba(190,120,50,0)"); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
/** In words, for anybody who cannot see it. */
export const pictureWords = (run) => { const held = run.weapons.map((w) => (evolutions[w.evolved] ?? weapons[w.id]).name); return `${keepers[run.keeper].name} in ${places[run.place].name.replace(/^The/, "the")}. ${run.status === "won" ? "Dawn." : deathLine(run.by)} ${run.status === "won" ? "Finished in" : "Lasted"} ${clock(run.t)}, ${run.kills} killed, level ${run.level}. Carried ${held.join(", ")}.`; };
