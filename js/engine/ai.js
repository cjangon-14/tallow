/** How each thing moves. Everything reads run.light, so the lamp is always part of the fight. */
import { spawnEnemy, dropTallow } from "./combat.js";

const TAU = Math.PI * 2;
const walk = (e, ux, uy, v, dt) => { e.x += ux * v * dt; e.y += uy * v * dt; };

const mind = {
  kneeler(run, e, ux, uy, d, v, dt) {
    // They shuffle: a lurch, then a pause.
    walk(e, ux, uy, v * (0.55 + 0.9 * Math.max(0, Math.sin(e.age * 5 + e.phase))), dt);
  },
  chorister(run, e, ux, uy, d, v, dt) {
    const w = Math.sin(e.age * 3 + e.phase) * 0.55;
    walk(e, ux - uy * w, uy + ux * w, v, dt);
  },
  tub(run, e, ux, uy, d, v, dt) { walk(e, ux, uy, v, dt); },
  snuffer(run, e, ux, uy, d, v, dt) {
    if (e.state === "flee") {
      if ((e.st -= dt) <= 0) e.state = "walk";
      return walk(e, -ux, -uy, v * 1.5, dt);
    }
    walk(e, ux, uy, v, dt);
  },
  handmaid(run, e, ux, uy, d, v, dt) {
    e.st -= dt;
    if (e.state === "walk") {
      walk(e, ux, uy, v, dt);
      if (d < 165 && e.st <= 0) { e.state = "crouch"; e.st = 0.6; run.events.push({ t: "crouch", x: e.x, y: e.y }); }
    } else if (e.state === "crouch") {
      e.ax = ux; e.ay = uy;
      if (e.st <= 0) { e.state = "leap"; e.st = 0.45; }
    } else {
      walk(e, e.ax, e.ay, 390, dt);
      if (e.st <= 0) { e.state = "walk"; e.st = run.rng.range(1.2, 2.2); }
    }
  },
  still(run, e, ux, uy, d, v, dt) {
    // Watched by the lamp it does not move. The moment it is dark, it runs.
    e.state = e.lit ? "held" : "run";
    if (!e.lit) walk(e, ux, uy, v, dt);
  },
  weeper(run, e, ux, uy, d, v, dt) {
    const want = Math.min(run.light - 30, 185);
    const dir = d > want + 20 ? 1 : d < want - 30 ? -1 : 0;
    walk(e, ux * dir - uy * 0.35, uy * dir + ux * 0.35, v, dt);
    e.st -= dt;
    if (e.st <= 0 && d < 300) {
      e.st = run.rng.range(2.8, 4);
      run.hostile.push({ x: e.x, y: e.y - 14, px: e.x, py: e.y - 14, vx: ux * 118, vy: uy * 118, r: 7, dmg: e.dmg, life: 3.6, by: "weeper" });
      run.events.push({ t: "spit", x: e.x, y: e.y });
    }
  },
};

export function stepEnemies(run, dt) {
  const p = run.player;
  const list = run.enemies;
  const hushed = run.hush > 1.6;             // everything stands and looks at you
  const frenzy = run.frenzy > 0 ? 1.45 : 1;
  for (const e of list) {
    e.px = e.x; e.py = e.y;
    e.age += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.burnT > 0) e.burnT -= dt;
    if (e.saltT > 0) e.saltT -= dt;
    if (e.slow > 0) e.slow -= dt;
    if (e.touchT > 0) e.touchT -= dt;
    e.x += e.kx * dt; e.y += e.ky * dt;
    const f = Math.pow(0.004, dt);
    e.kx *= f; e.ky *= f;
    const dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    e.lit = d < run.light * 0.98 && run.gutter <= 0;
    if (Math.abs(dx) > 3) e.face = dx > 0 ? 1 : -1;
    if (e.boss) { bosses[e.type](run, e, ux, uy, d, dt); touch(run, e, d); continue; }
    if (e.stun > 0) { e.stun -= dt; continue; }
    if (e.proc) {
      // The procession walks past and does not care, unless something disturbs it.
      e.face = e.proc.x > 0 ? 1 : -1;
      walk(e, e.proc.x, e.proc.y, 46, dt);
      if (e.age > 16) e.proc = null;
      if (d < 60) e.proc = null;
      continue;
    }
    if (hushed) continue;
    const v = e.speed * frenzy * (e.slow > 0 ? 0.5 : 1) * (e.lit ? 1 : 1.2) * (e.rush ? 1.3 : 1);
    mind[e.type](run, e, ux, uy, d, v, dt);
    touch(run, e, d);
    // Left behind: slip around and come back out of the dark somewhere else.
    if (d > 820) {
      const a = Math.atan2(p.my, p.mx) + run.rng.range(-1.2, 1.2);
      e.x = e.px = p.x + Math.cos(a) * 520; e.y = e.py = p.y + Math.sin(a) * 520;
      e.age = 0;
    }
  }
  separate(run);
}

function touch(run, e, d) {
  if (e.hidden || d > e.r + run.player.r - 2 || e.touchT > 0) return;
  if (e.type === "snuffer" && e.state !== "flee") {
    run.oil = Math.max(0, run.oil - 16);
    run.events.push({ t: "snuff" });
    e.state = "flee"; e.st = 1.6; e.touchT = 1;
  }
  run.hurtPlayer(e.dmg, e.type);
}

function separate(run) {
  for (const e of run.enemies) {
    if (e.boss || e.dead) continue;
    let n = 0;
    run.grid.near(e.x, e.y, e.r + 14, (o) => {
      if (o === e || o.boss || n > 5) return;
      const dx = e.x - o.x, dy = e.y - o.y, rr = (e.r + o.r) * 0.86;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr || d2 === 0) return;
      n++;
      const d = Math.sqrt(d2), push = ((rr - d) / d) * 0.35 * (o.mass / (e.mass + o.mass));
      e.x += dx * push; e.y += dy * push;
    });
    for (const b of run.bosses) {
      if (b.dead || b.hidden) continue;
      const dx = e.x - b.x, dy = e.y - b.y, rr = e.r + b.r * 0.8, d = Math.hypot(dx, dy) || 1;
      if (d < rr) { e.x += (dx / d) * (rr - d) * 0.3; e.y += (dy / d) * (rr - d) * 0.3; }
    }
  }
}

/* Bosses ----------------------------------------------------------------- */
const next = (run, e, state, st) => { e.state = state; e.st = st; run.events.push({ t: "bossstate", boss: e.type, state, x: e.x, y: e.y }); };

const bosses = {
  /** Circles at the edge of the light, reaches in, tires, then leaves through the dark. */
  deacon(run, e, ux, uy, d, dt) {
    e.st -= dt;
    const rage = e.hp < e.maxHp * 0.5 ? 1.35 : 1;
    if (e.state === "walk") next(run, e, "stalk", 2.4);
    else if (e.state === "stalk") {
      const pull = Math.max(-1, Math.min(1, (d - run.light * 0.95) / 40));
      walk(e, ux * pull - uy * 0.9, uy * pull + ux * 0.9, e.speed * rage, dt);
      if (e.st <= 0) {
        if (d > run.light + 140) return next(run, e, "stalk", 0.8);
        e.n = (e.n ?? 0) + 1;
        if (e.n % 3 === 0) return next(run, e, "sermon", 1.4);
        const a = Math.atan2(uy, ux);
        const arms = e.hp < e.maxHp * 0.5 ? [-0.32, 0, 0.32] : [0];
        for (const o of arms) run.strikes.push({ x: e.x, y: e.y, a: a + o, len: 330, w: 19, t: 0.85, max: 0.85, dmg: e.dmg, by: "deacon" });
        e.aim = a;
        next(run, e, "reach", 0.85);
      }
    } else if (e.state === "reach") {
      if (e.st <= 0) next(run, e, "lunge", 0.5);
    } else if (e.state === "lunge") {
      if (d > 70) walk(e, ux, uy, 260, dt);
      if (e.st <= 0) next(run, e, "spent", 2.3 / rage);
    } else if (e.state === "spent") {
      if (e.st <= 0) {
        run.gutter = Math.max(run.gutter, 1.1);
        run.events.push({ t: "gutter", dur: 1.1 });
        e.hidden = true;
        next(run, e, "gone", 0.9);
      }
    } else if (e.state === "gone") {
      if (e.st <= 0) {
        const a = Math.atan2(-uy, -ux) + Math.PI + run.rng.range(-0.8, 0.8);
        e.x = e.px = run.player.x + Math.cos(a) * run.light * 1.05;
        e.y = e.py = run.player.y + Math.sin(a) * run.light * 1.05;
        e.hidden = false;
        next(run, e, "stalk", 1.6 / rage);
      }
    } else if (e.state === "sermon" && e.st <= 0) {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        spawnEnemy(run, "kneeler", run.player.x + Math.cos(a) * (run.light + 25), run.player.y + Math.sin(a) * (run.light + 25), { rush: true });
      }
      next(run, e, "spent", 2.4);
    }
  },

  /** Crawls, pours, sings, drags. Below half health she starts pinching the wick. */
  render(run, e, ux, uy, d, dt) {
    e.st -= dt;
    const p = run.player;
    const half = e.hp < e.maxHp * 0.5;
    if (half && !e.half) { e.half = true; run.events.push({ t: "phase2", x: e.x, y: e.y }); run.gutter = 1.6; run.events.push({ t: "gutter", dur: 1.6 }); }
    if (e.state === "walk") {
      walk(e, ux, uy, e.speed * (half ? 1.45 : 1) * (d > 420 ? 4 : 1), dt);
      if (e.st <= 0) {
        e.n = ((e.n ?? -1) + 1);
        next(run, e, ["pour", "sing", "brood", "wind"][e.n % 4], [0.7, 0.9, 0.8, 0.95][e.n % 4]);
        if (e.state === "wind") {
          e.aim = Math.atan2(uy, ux);
          run.strikes.push({ x: e.x, y: e.y, a: e.aim, len: 430, w: 50, t: 0.95, max: 0.95, dmg: 0, by: "render" });
        }
      }
      return;
    }
    if (e.state === "drag") {
      walk(e, Math.cos(e.aim), Math.sin(e.aim), 440, dt);
      if (e.st <= 0) next(run, e, "walk", half ? 1.1 : 1.9);
      return;
    }
    if (e.st > 0) return;
    if (e.state === "pour") {
      const n = half ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const a = run.rng.next() * TAU, r = i === 0 ? 0 : run.rng.range(60, 150);
        run.zones.push({ kind: "wax", x: p.x + p.mx * 40 + Math.cos(a) * r, y: p.y + p.my * 40 + Math.sin(a) * r, r: 44, delay: 0.95, delayMax: 0.95, life: 5, max: 5, tick: 0, dmg: 11 * run.night.dmg, by: "render" });
      }
    } else if (e.state === "sing") {
      for (let ring = 0; ring < (half ? 2 : 1); ring++) {
        const n = 20, gap = run.rng.int(n);
        for (let i = 0; i < n; i++) {
          if ((i - gap + n) % n < 3) continue;
          const a = (i / n) * TAU + ring * 0.15, v = 105 + ring * 42;
          run.hostile.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, dmg: 12 * run.night.dmg, life: 4.5, by: "render" });
        }
      }
    } else if (e.state === "brood") {
      for (let i = 0; i < (half ? 12 : 8); i++) {
        const a = run.rng.next() * TAU;
        spawnEnemy(run, "chorister", e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60);
      }
      dropTallow(run, e.x + ux * 90, e.y + uy * 90, 6);
    } else if (e.state === "wind") return next(run, e, "drag", 0.75);
    next(run, e, "walk", half ? 1.1 : 1.9);
  },
};
