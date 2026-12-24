/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// Just enough of Cloudflare's D1, on top of Node's own SQLite, to run the score server here and in tests.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function localBoard(vars = {}) {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../server/schema.sql", import.meta.url), "utf8"));
  const prepare = (sql, args = []) => ({
    bind: (...a) => prepare(sql, a),
    all: async () => ({ results: db.prepare(sql).all(...args).map((r) => ({ ...r })) }),
    first: async () => { const r = db.prepare(sql).get(...args); return r ? { ...r } : null; },
    run: async () => { db.prepare(sql).run(...args); return { results: [] }; },
  });
  return { ...vars, DB: { prepare, batch: async (list) => { const out = []; for (const s of list) out.push(await s.all()); return out; } } };
}
