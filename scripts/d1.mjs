/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// Just enough of Cloudflare's D1, on top of Node's own SQLite, to run the score server here and in tests.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function localBoard(vars = {}) {
  const db = new DatabaseSync(":memory:");
  const schema = readFileSync(new URL("../server/schema.sql", import.meta.url), "utf8"), recount = () => db.exec(schema);
  recount();
  const prepare = (sql, args = []) => ({
    bind: (...a) => prepare(sql, a),
    now: () => ({ results: db.prepare(sql).all(...args).map((r) => ({ ...r })) }),
    all: async () => prepare(sql, args).now(),
    first: async () => { const r = db.prepare(sql).get(...args); return r ? { ...r } : null; },
    run: async () => { const { changes } = db.prepare(sql).run(...args); return { results: [], meta: { changes: Number(changes) } }; },
  });
  // Running the schema again counts everything again, as it does on the real one.
  // Nothing here waits, so a batch is never cut in two by another request.
  return { ...vars, recount, DB: { prepare, batch: async (list) => { db.exec("BEGIN"); try { const out = list.map((s) => s.now()); db.exec("COMMIT"); return out; } catch (e) { db.exec("ROLLBACK"); throw e; } } } };
}
