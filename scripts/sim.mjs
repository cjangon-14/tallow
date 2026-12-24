/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Plays whole nights without a browser and prints how they went. For balance.
 *   npm run sim -- --runs=40 --keeper=maud --night=0 --meta=0..1 --skill=1 [--verbose] [--endless=1]
 */
import { createRun, step, stubsEarned, stayOut, STEP } from "../js/engine/world.js";
import { botInput, botAnswer, describeBuild } from "../js/engine/bot.js";
import { chandlery, keepers } from "../js/engine/data.js";

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
const RUNS = Number(args.runs ?? 30), night = Number(args.night ?? 0), skill = Number(args.skill ?? 1);
const share = Number(args.meta ?? 0);
const meta = Object.fromEntries(Object.entries(chandlery).map(([id, c]) => [id, Math.round(c.max * share)]));

for (const keeper of args.keeper ? [args.keeper] : Object.keys(keepers)) {
  const out = [];
  let worst = 0, peak = 0;
  for (let i = 0; i < RUNS; i++) {
    const run = createRun({ seed: Number(args.seed ?? 1000) + i * 7919, keeper, night, meta, omen: args.omen || null, vows: args.vows ? args.vows.split(",") : [], ...(args.place && { place: args.place }) });
    let input = { x: 0, y: 0 }, n = 0, bossAt = null, oil = 0, low = 0;
    const levels = [];
    while (run.status !== "dead" && run.t < (args.endless ? 2400 : 900)) {
      if (run.status === "won") { if (args.endless) { stayOut(run); continue; } break; }
      if (run.status !== "play") { botAnswer(run); continue; }
      if (n++ % 8 === 0) input = botInput(run, skill);
      const t0 = performance.now();
      step(run, STEP, input);
      worst = Math.max(worst, performance.now() - t0);
      peak = Math.max(peak, run.enemies.length);
      oil += run.oil; if (run.oil < 25) low++;
      if (!bossAt && run.bossKills.some((b) => b !== "render")) bossAt = run.t;
      if (n % 3600 === 0) levels.push(`${run.level}/${run.enemies.length}`);
      run.events.length = 0;
    }
    out.push({ t: run.t, won: run.status === "won" || run.endless, past: run.endless ? run.t - run.dawnAt : 0, sites: run.deeds.grave + run.deeds.bell + run.deeds.shrine, curses: run.deeds.curses, level: run.level, kills: run.kills, by: run.by, bossAt, oil: oil / n, low: low / n, stubs: stubsEarned(run), relics: run.relics.reduce((a, x) => a + (x.n ?? 1), 0) });
    if ("verbose" in args) console.log(`${run.status} ${run.t.toFixed(0)}s L${run.level} k${run.kills} by ${run.by} boss ${bossAt?.toFixed(0)} oil ${(oil / n).toFixed(0)} low ${(100 * low / n).toFixed(0)}% stubs ${stubsEarned(run)} | ${levels.join(" ")} | ${describeBuild(run)}`);
  }
  const avg = (k) => out.reduce((a, o) => a + (o[k] ?? 0), 0) / out.length;
  const ts = out.map((o) => o.t).sort((a, b) => a - b);
  console.log(`${keeper}: won ${out.filter((o) => o.won).length}/${RUNS}  median ${ts[RUNS >> 1].toFixed(0)}s  level ${avg("level").toFixed(1)}  kills ${avg("kills").toFixed(0)}  oil ${avg("oil").toFixed(0)}  stubs ${avg("stubs").toFixed(0)}  relics ${avg("relics").toFixed(1)}  boss down ${out.filter((o) => o.bossAt).length} in ${(avg("bossAt") * RUNS / (out.filter((o) => o.bossAt).length || 1) - 210).toFixed(0)}s  killed by it ${out.filter((o) => ["deacon", "ferryman", "overseer"].includes(o.by)).length}  sites ${avg("sites").toFixed(1)}  curses ${avg("curses").toFixed(1)}${args.endless ? `  past dawn ${out.filter((o) => o.past).map((o) => Math.round(o.past)).sort((a, b) => a - b).join()}` : ""}  peak ${peak}  slowest step ${worst.toFixed(1)}ms`);
}
