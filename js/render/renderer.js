/**
 * Draws a run on a 2D canvas. Order: ground, stains, long shadows, bodies,
 * then a low-resolution sheet of darkness with holes burned in it, then the
 * few things that show through the dark (eyes, telegraphs, the watcher).
 */
import { weaponStats } from "../engine/upgrades.js";

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DARK = "rgba(5,4,5,0.978)";
const CHUNK = 270;

// What still catches the light from outside it: [x, y, size, brightness].
const EYES = {
  kneeler: [[-5.3, -62, 11, 0.85]], snuffer: [[13, -44, 7, 0.32]], handmaid: [[12.6, -24, 7, 0.9], [8, -21, 4, 0.5], [15, -18, 4, 0.5]],
  still: [[7, -71, 7, 1], [6, -64.5, 7, 1]], weeper: [[2.6, -53, 6, 0.75], [6, -53, 6, 0.75]], tub: [[8, -76, 7, 0.8], [13, -76, 7, 0.8]],
  deacon: [[0, -148, 14, 1], [9, -148, 14, 1]], chorister: [[1, -31, 5, 0.22]],
};

export function createRenderer(canvas, sprites, settings) {
  const g = canvas.getContext("2d", { alpha: false });
  const dark = document.createElement("canvas"), d = dark.getContext("2d");
  let W = 1, H = 1, dpr = 1, quality = 1, zoom = 1, time = 0;
  let shake = 0, hurt = 0, dawn = 0, faceT = 0, faceKind = 0, watcher = null;
  let parts = [], stains = [], fx = [], effigies = new Map(), corpseLights = [];
  const cam = { x: 0, y: 0 };
  const visible = [];

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    dark.width = Math.ceil(W / 5); dark.height = Math.ceil(H / 5);
  }
  resize();

  function reset() { parts = []; stains = []; fx = []; effigies = new Map(); corpseLights = []; shake = hurt = dawn = faceT = 0; watcher = null; zoom = 0; }

  function puff(x, y, n, color, speed, size = 2, life = 0.6, up = 0) {
    if (parts.length > 420) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = speed * (0.3 + Math.random());
      parts.push({ x, y, z: 8 + Math.random() * 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: 30 + Math.random() * 60 + up, life: life * (0.6 + Math.random() * 0.7), max: life, color, size: size * (0.6 + Math.random() * 0.9) });
    }
  }

  function handle(e, run) {
    const p = run.player;
    if (e.t === "hit") { if (Math.random() < 0.5) puff(e.x, e.y, 1, "#d9b469", 50, 1.8, 0.35); }
    else if (e.t === "die") {
      puff(e.x, e.y, e.boss ? 60 : e.elite ? 24 : 5, Math.random() < 0.5 ? "#c9b377" : "#5e1712", e.boss ? 190 : 85, e.elite || e.boss ? 4 : 2.4, 0.7);
      stains.push({ x: e.x, y: e.y, s: e.r / 14, a: Math.random() * TAU, t: 1 });
      if (stains.length > 130) stains.shift();
      if (e.boss || e.elite) corpseLights.push({ x: e.x, y: e.y, t: 1.4, r: e.boss ? 380 : 170 });
      if (e.boss) shake = Math.max(shake, 18);
    } else if (e.t === "swing") fx.push({ k: "swing", a: e.a, arc: e.arc, r: e.reach, t: 0, life: 0.2 });
    else if (e.t === "toll") { fx.push({ k: "toll", x: e.x, y: e.y, r: e.r, t: 0, life: e.big ? 0.7 : 0.45, big: e.big }); if (e.big) shake = Math.max(shake, 5); }
    else if (e.t === "burst") { fx.push({ k: "burst", x: e.x, y: e.y, r: e.r, t: 0, life: 0.28 }); puff(e.x, e.y, 3, "#ff9d3a", 120, 2.2, 0.4); }
    else if (e.t === "hurt") { hurt = 1; shake = Math.max(shake, 4 + e.amount * 0.35); puff(p.x, p.y, 6, "#6d1712", 90, 2.4, 0.5); }
    else if (e.t === "strike") { fx.push({ k: "strike", x: e.x, y: e.y, a: e.a, len: e.len, t: 0, life: 0.22 }); shake = Math.max(shake, 7); }
    else if (e.t === "splash") { puff(e.x, e.y, 9, "#dcc88e", 110, 3, 0.5); shake = Math.max(shake, 3); }
    else if (e.t === "watcher") watcher = { a: e.a, t: 0, dur: e.dur };
    else if (e.t === "burst-out") shake = Math.max(shake, 9);
    else if (e.t === "relight") { corpseLights.push({ x: p.x, y: p.y, t: 1.8, r: 560 }); shake = 14; }
    else if (e.t === "boss" || e.t === "phase2") shake = Math.max(shake, 12);
    else if (e.t === "evolve") corpseLights.push({ x: p.x, y: p.y, t: 1.2, r: 420 });
  }

  const showFace = () => { faceT = 0.62; faceKind = Math.random(); shake = Math.max(shake, 16); };

  /* Pieces ---------------------------------------------------------------- */
  const toX = (x) => (x - cam.x) * zoom + W / 2;
  const toY = (y) => (y - cam.y) * zoom + H / 2;

  function sprite(img, s, x, y, face = 1, k = 1, sy = 1) {
    const w = s.w * zoom * k, h = s.h * zoom * k * sy, sx = toX(x), py = toY(y);
    if (sx < -w || sx > W + w || py < -20 || py > H + h) return;
    if (face < 0) { g.save(); g.translate(sx, 0); g.scale(-1, 1); g.drawImage(img, -w / 2, py - h + s.foot * zoom * k * sy, w, h); g.restore(); }
    else g.drawImage(img, sx - w / 2, py - h + s.foot * zoom * k * sy, w, h);
  }

  function ground() {
    const T = 512 * zoom, ox = -(((cam.x * zoom - W / 2) % T) + T) % T, oy = -(((cam.y * zoom - H / 2) % T) + T) % T;
    for (let y = oy; y < H; y += T) for (let x = ox; x < W; x += T) g.drawImage(sprites.ground, x, y, T + 1, T + 1);
  }

  const KINDS = ["stoneA", "stoneB", "stoneA", "cross", "tree", "pew", "taper", "effigy", "stoneB", null, null];
  function eachProp(fn) {
    const x0 = Math.floor((cam.x - W / 2 / zoom - 70) / CHUNK), x1 = Math.floor((cam.x + W / 2 / zoom + 70) / CHUNK);
    const y0 = Math.floor((cam.y - H / 2 / zoom - 20) / CHUNK), y1 = Math.floor((cam.y + H / 2 / zoom + 140) / CHUNK);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) for (let i = 0; i < 3; i++) {
      let h = Math.imul(cx * 374761393 + cy * 668265263 + i * 1274126177, 1103515245) >>> 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
      const kind = KINDS[h % KINDS.length];
      if (kind) fn(kind, (cx + ((h >>> 8) & 255) / 256) * CHUNK, (cy + ((h >>> 16) & 255) / 256) * CHUNK, `${cx},${cy},${i}`);
    }
  }

  function draw(run, alpha, dt) {
    time += dt;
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
    g.imageSmoothingEnabled = true;
    ground();
    for (const s of stains) { const w = 70 * s.s * zoom; g.drawImage(sprites.stain, toX(s.x) - w / 2, toY(s.y) - w / 2, w, w); }
    zones(run);

    // Collect what is on screen, sorted from back to front.
    visible.length = 0;
    const mx = W / 2 / zoom + 70, my = H / 2 / zoom;
    const a = playing ? alpha : 1;
    for (const e of run.enemies) {
      if (e.hidden) continue;
      const x = mix(e.px, e.x, a), y = mix(e.py, e.y, a);
      if (Math.abs(x - cam.x) > mx + e.r || y < cam.y - my - 20 || y > cam.y + my + 170) continue;
      visible.push({ y, x, e });
    }
    eachProp((kind, x, y, key) => visible.push({ y, x, prop: kind, key }));
    visible.push({ y: py, x: px, hero: true });
    visible.sort((m, n) => m.y - n.y);

    // Shadows thrown away from the lamp: longer and thinner the further out you stand.
    for (const v of visible) {
      if (v.hero) continue;
      const dx = v.x - px, dy = v.y - py, dist = Math.hypot(dx, dy);
      if (dist > L * 1.15 || (v.e && dawn > 0)) continue;
      const r = v.e ? v.e.r : 11, len = (r * 1.6 + dist * 0.42) * (v.e?.type === "deacon" ? 2.2 : 1), wide = r * 1.5;
      g.save(); g.translate(toX(v.x), toY(v.y)); g.rotate(Math.atan2(dy, dx));
      g.globalAlpha = clamp(1.15 - dist / (L * 1.2), 0, 0.85);
      g.drawImage(sprites.shadow, -r * 0.5 * zoom, (-wide / 2) * zoom, len * zoom, wide * zoom);
      g.restore();
    }
    g.globalAlpha = 0.6;
    g.drawImage(sprites.shadow, toX(px) - 14 * zoom, toY(py) - 5 * zoom, 28 * zoom, 10 * zoom);
    g.globalAlpha = 1;

    for (const it of run.drops) {
      const x = mix(it.px, it.x, a), y = mix(it.py, it.y, a);
      const s = sprites.items[it.kind === "tallow" ? (it.v >= 5 ? "tallowBig" : "tallow") : it.kind];
      sprite(s.img, s, x, y - (it.kind === "tallow" ? 0 : 2 + Math.sin(time * 3 + x) * 2));
    }
    for (const v of visible) body(run, v, px, py);
    air(run, px, py, a, dt);
    darkness(run, px, py, a, dt);
    beyond(run, px, py, a, dt);
    overlays(run, dt);
  }

  function zones(run) {
    for (const z of run.zones) {
      if (dawn > 0) break;
      const x = toX(z.x), y = toY(z.y), r = z.r * zoom;
      if (x < -r || x > W + r || y < -r || y > H + r) continue;
      const fade = clamp(z.life / 0.6, 0, 1);
      if (z.kind === "salt") saltPatch(x, y, r, fade * 0.8, z.x);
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
      if (s.aura) saltPatch(toX(run.player.x), toY(run.player.y), s.aura * run.stats.area * zoom, 0.55, 5);
    }
  }

  function saltPatch(x, y, r, alpha, seed) {
    g.globalAlpha = alpha * 0.07; g.fillStyle = "#e9e2cf"; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, TAU); g.fill();
    g.globalAlpha = alpha; g.fillStyle = "#ded6c0";
    for (let i = 0; i < 70; i++) { const q = i * 2.399 + seed, k = Math.sqrt((i + 0.5) / 70) * r; g.fillRect(x + Math.cos(q) * k, y + Math.sin(q) * k * 0.92, 2.2 * zoom, 1.5 * zoom); }
    g.globalAlpha = 1;
  }

  function body(run, v, px, py) {
    if (v.hero) {
      const s = sprites.keepers[run.keeper], p = run.player;
      if (run.status === "dead") return;
      if (p.hurtT > 0 && Math.floor(time * 16) % 2 && settings.flashes) g.globalAlpha = 0.55;
      const f = p.moving ? Math.floor(time * 10) % 6 : 0;
      if (Math.abs(p.fx) > 0.15) v.f = p.fx > 0 ? 1 : -1;
      sprite(s.frames[f], s, px, py + 9, (body.face = v.f ?? body.face ?? 1), 1);
      g.globalAlpha = 1;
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
      const s = sprites.props[kind];
      return sprite(s.img, s, v.x, v.y, kind.startsWith("effigy") && px < v.x ? -1 : 1);
    }
    const e = v.e, k = e.elite ? 1.5 : 1;
    let s = sprites.enemies[e.type], f = Math.floor(e.age * (e.type === "chorister" ? 9 : 5) + e.phase) % 4;
    if (e.type === "still") f = e.state === "held" ? Math.floor(e.phase) % 4 : Math.floor(time * 14) % 4;
    if (run.hush > 1.6 && !e.boss) f = 0;
    if (e.state === "crouch") { s = sprites.poses.handmaidCrouch; f = Math.floor(time * 18) % 2; }
    if (e.type === "deacon" && (e.state === "reach" || e.state === "lunge" || e.state === "sermon")) { s = sprites.poses.deaconReach; f %= 2; }
    if (e.type === "deacon" && e.state === "spent") { s = sprites.poses.deaconSpent; f %= 2; }
    if (e.type === "render" && e.state !== "walk") { s = sprites.poses.renderOpen; f %= 2; }
    if (dawn > 0) {
      // One by one, they lie down.
      const k = clamp(dawn * 2.2 - e.phase * 0.12, 0, 1);
      if (k >= 1) return;
      g.globalAlpha = 1 - k; sprite(s.frames[f], s, v.x, v.y + e.r * 0.6, e.face, k * 0.15 + (e.elite ? 1.5 : 1), 1 - k * 0.8); g.globalAlpha = 1;
      return;
    }
    const born = e.age < 0.35 && !e.boss ? e.age / 0.35 : 1;
    const breathe = e.boss ? 1 + Math.sin(time * 2.2) * 0.014 : 1;
    sprite((e.flash > 0.06 ? s.hot : s.frames)[f], s, v.x, v.y + e.r * 0.6, e.face, k * (0.7 + 0.3 * born), breathe);
    if (e.elite) crown(e, v.x, v.y);
  }

  function crown(e, x, y) {
    const top = sprites.enemies[e.type].h * 1.5 - 20;
    for (let i = -1; i <= 1; i++) { const s = sprites.items.candle; sprite(s.img, s, x + i * 9, y - top + Math.abs(i) * 3, 1, 0.7); }
  }

  function air(run, px, py, a, dt) {
    for (const w of run.weapons) if (w.id === "candles") {
      const s = weaponStats(w), R = s.radius * run.stats.area, im = sprites.items.candle;
      for (let i = 0; i < s.count; i++) { const q = w.angle + (i / s.count) * TAU; sprite(im.img, im, px + Math.cos(q) * R, py + Math.sin(q) * R + 6, 1, 1); }
    }
    for (const b of run.shots) {
      const x = toX(mix(b.px, b.x, a)), y = toY(mix(b.py, b.y, a) - 12);
      const s = sprites.items[b.kind === "moth" ? `moth${Math.floor(time * 22 + b.w.t) % 2}` : b.kind];
      g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx));
      g.drawImage(s.img, (-s.w / 2) * zoom, (-(s.h - s.foot)) * zoom, s.w * zoom, s.h * zoom); g.restore();
    }
    if (!dawn) for (const b of run.hostile) { const s = sprites.items.waxball; sprite(s.img, s, mix(b.px, b.x, a), mix(b.py, b.y, a), 1, 1.1); }
    for (const q of fx) {
      q.t += dt;
      const k = clamp(q.t / q.life, 0, 1);
      if (q.k === "swing") {
        const sweep = q.arc * Math.min(1, k * 1.6), from = q.a - q.arc / 2;
        g.save(); g.translate(toX(px), toY(py - 8)); g.globalAlpha = (1 - k) * 0.75; g.lineCap = "butt";
        for (let i = 0; i < 4; i++) { g.strokeStyle = ["#efe6cf", "#b8ab8c", "#8d8268", "#5d5545"][i]; g.lineWidth = (7 - i) * zoom; g.beginPath(); g.arc(0, 0, (q.r - 4 - i * 8) * zoom, from + i * 0.05, from + Math.max(sweep, i * 0.05 + 0.02)); g.stroke(); }
        g.restore();
      } else if (q.k === "toll") {
        g.globalAlpha = (1 - k) * 0.7; g.strokeStyle = "#d9b76a";
        for (let i = 0; i < (q.big ? 3 : 2); i++) { const r = q.r * Math.pow(k, 0.5) * (1 - i * 0.14); g.lineWidth = (4 - i) * zoom * (1 - k * 0.6); g.beginPath(); g.ellipse(toX(q.x), toY(q.y), r * zoom, r * zoom * 0.94, 0, 0, TAU); g.stroke(); }
        g.globalAlpha = 1;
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

  function hole(x, y, r, strength = 1) {
    const s = r * zoom / 5;
    d.globalAlpha = strength;
    d.drawImage(sprites.light, toX(x) / 5 - s, toY(y) / 5 - s, s * 2, s * 2);
  }

  function darkness(run, px, py, a, dt) {
    const p = run.player, L = run.light;
    // The flame is never quite steady. When it gutters it fights.
    const nervous = settings.flashes ? (run.gutter > 0 ? 0.16 : 0.018 + (run.oil < 25 ? 0.05 : 0)) : 0.01;
    const f = 1 + (Math.sin(time * 9.1) * 0.5 + Math.sin(time * 23.7) * 0.3 + (Math.random() - 0.5) * 0.7) * nervous;
    d.globalCompositeOperation = "source-over"; d.globalAlpha = 1;
    d.clearRect(0, 0, dark.width, dark.height);
    d.fillStyle = DARK; d.fillRect(0, 0, dark.width, dark.height);
    d.globalCompositeOperation = "destination-out";
    const R = L * 1.24 * f;
    hole(px + Math.sin(time * 1.7) * 3, py - 6 + Math.cos(time * 2.3) * 3, R);
    for (const w of run.weapons) if (w.id === "candles") {
      const s = weaponStats(w), q = s.radius * run.stats.area;
      for (let i = 0; i < s.count; i++) { const o = w.angle + (i / s.count) * TAU; hole(px + Math.cos(o) * q, py + Math.sin(o) * q, 46, 0.75); }
    }
    let n = 0;
    for (const b of run.shots) if (b.kind === "ember" && n++ < 40) hole(b.x, b.y, 62, 0.75);
    for (const b of run.hostile) if (n++ < 90) hole(b.x, b.y, 34, 0.75);
    for (const q of fx) if (q.k === "burst") hole(q.x, q.y, q.r * 1.9, 1 - q.t / q.life);
    for (const it of run.drops) if (it.kind !== "tallow") hole(it.x, it.y - 6, 40 + Math.sin(time * 4 + it.x) * 5, 0.85);
    for (const e of run.enemies) if (e.elite) hole(e.x, e.y - e.r * 2.4, 74, 0.65);
    for (const b of run.bosses) if (b.type === "render") hole(b.x, b.y - 60, 190, 0.6);
    for (const c of corpseLights) { c.t -= dt; hole(c.x, c.y, c.r, clamp(c.t, 0, 1)); }
    corpseLights = corpseLights.filter((c) => c.t > 0);
    if (dawn > 0) { d.globalAlpha = dawn; d.fillRect(0, 0, dark.width, dark.height); }
    if (run.status === "dead") d.globalAlpha = 1;
    const w = L * 1.1 * zoom * f;
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.95;
    g.drawImage(sprites.warm, toX(px) - w, toY(py - 14) - w, w * 2, w * 2);
    for (const b of run.shots) if (b.kind === "ember") g.drawImage(sprites.spark, toX(mix(b.px, b.x, a)) - 15 * zoom, toY(mix(b.py, b.y, a) - 12) - 15 * zoom, 30 * zoom, 30 * zoom);
    for (const q of fx) if (q.k === "burst") { const r = q.r * (0.7 + q.t * 2) * zoom; g.globalAlpha = (1 - q.t / q.life) * 0.7; g.drawImage(sprites.spark, toX(q.x) - r, toY(q.y) - r, r * 2, r * 2); }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.drawImage(dark, 0, 0, W, H);
  }

  // Things the darkness does not hide.
  function beyond(run, px, py, a, dt) {
    const L = run.light, stare = run.hush > 1.6;
    if (dawn < 0.3 && run.status !== "dead") for (const v of visible) {
      const e = v.e;
      if (!e || !EYES[e.type]) continue;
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
    for (const s of run.strikes) {
      const k = 1 - s.t / s.max;
      g.save(); g.translate(toX(s.x), toY(s.y)); g.rotate(s.a);
      g.fillStyle = `rgba(116,22,14,${0.12 + k * 0.26})`; g.fillRect(0, -s.w * zoom, s.len * zoom, s.w * 2 * zoom);
      g.fillStyle = `rgba(214,74,40,${0.2 + k * 0.35})`; g.fillRect(0, -s.w * zoom, s.len * zoom * k, 1.6 * zoom); g.fillRect(0, (s.w - 1.6) * zoom, s.len * zoom * k, 1.6 * zoom);
      g.restore();
    }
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

  function overlays(run, dt) {
    if (dawn > 0) { g.globalAlpha = dawn * 0.42; g.fillStyle = "#c3c58e"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (hurt > 0) {
      const q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.hypot(W, H) * 0.55);
      q.addColorStop(0, "rgba(70,6,4,0)"); q.addColorStop(1, `rgba(92,10,6,${hurt * (settings.flashes ? 0.75 : 0.35)})`);
      g.fillStyle = q; g.fillRect(0, 0, W, H);
    }
    if (faceT > 0) {
      faceT -= dt;
      const k = 1 - faceT / 0.62;
      g.fillStyle = "#050303"; g.fillRect(0, 0, W, H);
      if (k < 0.74) {
        const s = Math.max(W / 1500, H / 980) * (0.92 + k * 0.4), j = 16 * settings.shake;
        const w = 760 * s, h = 980 * s;
        g.save(); g.translate(W / 2 + (Math.random() - 0.5) * j, H * 0.5 + (Math.random() - 0.5) * j); g.rotate((faceKind - 0.5) * 0.3); g.drawImage(sprites.face, -w / 2, -h / 2, w, h); g.restore();
      }
    }
  }

  /**
   * Lower the resolution if frames are slow, then check that it helped. If it did
   * not, the limit is elsewhere (a 30 Hz power saver, a covered window): put it back.
   */
  const watch = { sum: 0, n: 0, before: 0, settled: false };
  function pace(ms) {
    if (watch.settled || ms > 200) return;
    watch.sum += ms; watch.n++;
    if (watch.sum < 2500) return;
    const avg = watch.sum / watch.n;
    watch.sum = watch.n = 0;
    if (watch.before && avg > watch.before * 0.88) { quality = watch.last; watch.settled = true; resize(); return; }
    watch.before = 0;
    if (avg < 22 || quality <= 0.55) return;
    watch.before = avg; watch.last = quality; quality -= 0.2; resize();
  }

  return { resize, reset, handle, draw, pace, showFace, info: () => ({ W, H, dpr, quality, zoom, drawn: visible.length, parts: parts.length }) };
}
