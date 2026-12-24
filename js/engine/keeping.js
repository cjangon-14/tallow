/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Puts a night away as text and takes it up again exactly, down to the next random number.
 * A night is plain data apart from sets, and things that point at each other: a needle knows whom it is after.
 */
import { createRng } from "./rng.js";
import { createGrid } from "./grid.js";
import { nights } from "./data.js";
import { hurtPlayer } from "./world.js";

/** Rebuilt on the way back instead of written down. */
const REBUILT = new Set(["rng", "grid", "hurtPlayer", "night", "events"]);

function pack(root) {
  const times = new Map(), ids = new Map();
  const count = (v) => {
    if (!v || typeof v !== "object") return;
    const n = times.get(v) ?? 0; times.set(v, n + 1);
    if (n) return;
    if (v instanceof Set) for (const x of v) count(x); else for (const k in v) count(v[k]);
  };
  const write = (v) => {
    if (typeof v === "number") return Number.isFinite(v) && !Object.is(v, -0) ? v : { $n: Object.is(v, -0) ? "-0" : String(v) };
    if (typeof v === "function") throw new Error("a night cannot hold a function");
    if (!v || typeof v !== "object") return v;
    if (ids.has(v)) return { $ref: ids.get(v) };
    const out = {};
    if (times.get(v) > 1) { ids.set(v, ids.size); out.$id = ids.get(v); }
    if (v instanceof Set) { out.$set = [...v].map(write); return out; }
    if (Array.isArray(v)) { const list = v.map(write); if (!("$id" in out)) return list; out.$list = list; return out; }
    for (const k in v) out[k] = write(v[k]);
    return out;
  };
  count(root);
  return write(root);
}

function unpack(root) {
  const known = [];
  const read = (v) => {
    if (!v || typeof v !== "object") return v;
    if ("$n" in v) return Number(v.$n);
    if ("$ref" in v) { if (!known[v.$ref]) throw new Error("points at nothing"); return known[v.$ref]; }
    const out = v.$set ? new Set() : Array.isArray(v) || v.$list ? [] : {};
    // Known before it is filled, because two things may point at each other.
    if ("$id" in v) known[v.$id] = out;
    if (v.$set) for (const x of v.$set) out.add(read(x));
    else if (Array.isArray(out)) for (const x of v.$list ?? v) out.push(read(x));
    else for (const k in v) if (k !== "$id") out[k] = read(v[k]);
    return out;
  };
  return read(root);
}

export function putAway(run) {
  const plain = {};
  for (const k in run) if (!REBUILT.has(k)) plain[k] = run[k];
  return JSON.stringify({ rng: run.rng.state, run: pack(plain) });
}

/** The night in the text. Throws if it is damaged. */
export function takeUp(text) {
  const { rng, run: packed } = JSON.parse(text), run = unpack(packed);
  if (!Number.isInteger(rng) || !Array.isArray(run.enemies) || !run.player || !run.stats || !nights[run.nightIndex]) throw new Error("not a night");
  Object.assign(run, { rng: createRng(rng), grid: createGrid(), night: nights[run.nightIndex], events: [] });
  run.hurtPlayer = (amount, by) => hurtPlayer(run, amount, by);
  return run;
}
