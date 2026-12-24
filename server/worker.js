/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The board for the daily night, and progress for those who want it kept, as a Cloudflare Worker with a D1 database.
 *   GET  /board?day=N   the best twenty
 *   POST /score         adds a first try, or a better one in the weekly challenge or Boss Night, and says where it stands
 *   POST /week          every score from Monday to Sunday, added up
 *   POST /name          changes a player's name, on old scores too
 *   POST /leave         takes a player and everything they scored off the board
 *   POST /save, /load, /forget   one save for each set of six words
 */
import { isName } from "../js/names.js";
import { utcDay, scoreFor, weekStart, isWeek, isRush, isLong, weekKey, rushKey, greatOnes, WEEKLY, RUSH } from "../js/daily.js";

const TOP = 20, KEEP = 30, WEEKS = 8, FULL = 3000, YEAR = 365 * 864e5;
const BIGGEST = 20000, SAVES = 10000;
const hex = (s, n) => typeof s === "string" && s.length === n && /^[0-9a-f]+$/.test(s);
/** Good nights reach about 19 kills a second. */
const FASTEST = 40;
const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;

/** Scores cannot be proved, but one that does not add up can be refused. */
export function believable(e, today) {
  if (!e || typeof e !== "object" || typeof e.id !== "string" || !/^[0-9a-f]{32}$/.test(e.id) || typeof e.name !== "string" || !isName(e.name) || typeof e.won !== "boolean") return false;
  // The night changes at midnight where the player is, so three days can be going on at once.
  const long = int(e.day, 1, 1e6) && isLong(e.day), key = isRush(e.day) ? rushKey : weekKey;
  if (!int(e.day, 1, 1e6) || (long ? e.day < key(today - 1) || e.day > key(today + 1) : Math.abs(e.day - today) > 1)) return false;
  // Under one of the vows the great ones come in pairs.
  if (!int(e.t, 1, 3600) || !int(e.bosses, 0, greatOnes(e.day)) || !int(e.kills, 0, e.t * FASTEST) || !int(e.score, 0, 1e6)) return false;
  if (isRush(e.day) ? e.won !== (e.bosses === greatOnes(e.day)) || e.t < e.bosses * 15 : e.won && (e.t < 480 || !e.bosses)) return false;
  // Times are rounded up to a second before they are sent.
  const a = scoreFor(e), b = scoreFor({ ...e, t: e.t - 1 });
  return e.score >= Math.min(a, b) && e.score <= Math.max(a, b);
}

async function board(db, day, id = null) {
  const [top, all] = await db.batch([
    db.prepare("SELECT e.id, e.name, p.tag, e.score, e.t, e.kills, e.won FROM entries e LEFT JOIN players p ON p.id = e.id WHERE e.day = ? ORDER BY e.score DESC, e.at LIMIT ?").bind(day, TOP),
    db.prepare("SELECT COUNT(*) AS n FROM entries WHERE day = ?").bind(day),
  ]);
  const out = { day, total: all.results[0].n, rows: top.results.map(({ id: who, won, ...r }) => ({ ...r, won: !!won, ...(id && who === id ? { me: true } : {}) })) };
  if (id) {
    const mine = await db.prepare("SELECT score, at FROM entries WHERE day = ? AND id = ?").bind(day, id).first();
    if (mine) out.place = 1 + (await db.prepare("SELECT COUNT(*) AS n FROM entries WHERE day = ?1 AND (score > ?2 OR (score = ?2 AND at < ?3))").bind(day, mine.score, mine.at).first()).n;
  }
  return out;
}

/** Read once, however many people are asking about their place. */
async function week(db, day, id) {
  const from = weekStart(day), { results } = await db.prepare(`WITH sums AS (SELECT id, MAX(name) AS name, SUM(score) AS score, COUNT(*) AS nights, SUM(won) AS dawns, MAX(at) AS last FROM entries WHERE day BETWEEN ?1 AND ?1 + 6 GROUP BY id),
    placed AS (SELECT *, ROW_NUMBER() OVER (ORDER BY score DESC, last) AS place, COUNT(*) OVER () AS total FROM sums)
    SELECT w.id, w.name, p.tag, w.score, w.nights, w.dawns, w.place, w.total FROM placed w LEFT JOIN players p ON p.id = w.id WHERE w.place <= ?2 OR w.id = ?3 ORDER BY w.place`).bind(from, TOP, id).all();
  const mine = results.find((r) => r.id === id);
  return { day: from, total: results[0]?.total ?? 0, ...(mine ? { place: mine.place } : {}), rows: results.filter((r) => r.place <= TOP).map(({ id: who, total, place, ...r }) => ({ ...r, ...(who === id ? { me: true } : {}) })) };
}

/** The name and number that belong to this player, given out the first time they are seen. */
async function known(db, id, name) {
  const have = () => db.prepare("SELECT name, tag FROM players WHERE id = ?").bind(id).first();
  let who = await have();
  for (let i = 0; !who && i < 12; i++) {
    const tag = 1 + Math.floor(Math.random() * 9999);
    // Taken already? Then nothing is written, and another number is tried.
    await db.prepare("INSERT INTO players (id, name, tag, at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(id, name, tag, Date.now()).run();
    who = await have();
  }
  return who;
}

/** A new name for somebody already on the board. They keep their number unless another player has that pair. */
async function rename(db, id, name) {
  const have = () => db.prepare("SELECT name, tag FROM players WHERE id = ?").bind(id).first();
  let who = await have();
  if (!who) return [404, { error: "nobody" }];
  if (await db.prepare("SELECT id FROM held WHERE id = ?").bind(id).first()) return [403, { error: "this name was taken down" }];
  for (let i = 0; who.name !== name && i < 12; i++) {
    const tag = i ? 1 + Math.floor(Math.random() * 9999) : who.tag;
    await db.prepare("UPDATE OR IGNORE players SET name = ?, tag = ?, at = ? WHERE id = ?").bind(name, tag, Date.now(), id).run();
    who = await have();
  }
  if (who.name !== name) return [507, { error: "no numbers left for that name" }];
  await db.prepare("UPDATE entries SET name = ? WHERE id = ?").bind(name, id).run();
  return [200, { you: who }];
}

const saves = {
  async "/save"(db, { key, save, rev }) {
    if (typeof save !== "string" || save.length > BIGGEST || !/^TALLOW1\.[\w-]+\.[0-9a-z]+$/.test(save) || !int(rev, 0, 1e9)) return [400, { error: "not a save" }];
    const there = await db.prepare("SELECT save, rev, at FROM saves WHERE key = ?").bind(key).first(), at = Date.now();
    if (there && there.rev !== rev) return [409, there];
    if (!there) {
      await db.prepare("DELETE FROM saves WHERE at < ?").bind(at - YEAR).run();
      if ((await db.prepare("SELECT COUNT(*) AS n FROM saves").first()).n >= SAVES) return [507, { error: "no room" }];
    }
    // Checked again as it is written, in case two devices save at the same moment.
    const done = await db.prepare("INSERT INTO saves (key, save, rev, at) VALUES (?1, ?2, ?3 + 1, ?4) ON CONFLICT (key) DO UPDATE SET save = ?2, rev = ?3 + 1, at = ?4 WHERE saves.rev = ?3 RETURNING rev, at").bind(key, save, rev, at).first();
    return done ? [200, done] : [409, await db.prepare("SELECT save, rev, at FROM saves WHERE key = ?").bind(key).first()];
  },
  async "/load"(db, { key }) {
    const there = await db.prepare("SELECT save, rev, at FROM saves WHERE key = ?").bind(key).first();
    return there ? [200, there] : [404, { error: "nothing under those words" }];
  },
  async "/forget"(db, { key }) {
    await db.prepare("DELETE FROM saves WHERE key = ?").bind(key).run();
    return [200, {}];
  },
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin"), ours = String(env.ORIGINS ?? "").split(",").map((s) => s.trim()).includes(origin);
    const headers = { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", Vary: "Origin", ...(ours ? { "Access-Control-Allow-Origin": origin } : {}) };
    const say = (status, body, more) => new Response(JSON.stringify(body), { status, headers: { ...headers, ...more } });
    const { pathname, searchParams } = new URL(request.url);
    try {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...headers, "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } });
      // The address is only used to count requests for a minute. It is never stored.
      if (env.LIMIT && !(await env.LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "nobody" })).success) return say(429, { error: "slow down" });
      if (request.method === "GET" && pathname === "/board") {
        const day = Number(searchParams.get("day"));
        return int(day, 1, 1e6) ? say(200, await board(env.DB, day), { "Cache-Control": "public, max-age=15" }) : say(400, { error: "bad day" });
      }
      const quiet = { "Cache-Control": "no-store" }, keeps = Object.hasOwn(saves, pathname);
      if (request.method === "POST" && (keeps || ["/score", "/leave", "/week", "/name"].includes(pathname))) {
        if (!ours) return say(403, { error: "not from here" });
        const text = await request.text(), today = utcDay();
        let e = null;
        if (text.length < (keeps ? BIGGEST + 200 : 600)) try { e = JSON.parse(text); } catch { /* refused below */ }
        if (keeps) {
          if (!hex(e?.key, 64)) return say(400, { error: "no key" });
          const [status, body] = await saves[pathname](env.DB, e);
          return say(status, body, quiet);
        }
        if (pathname === "/week") return int(e?.day, 1, 1e6) ? say(200, await week(env.DB, e.day, hex(e.id, 32) ? e.id : ""), quiet) : say(400, { error: "bad day" });
        if (pathname === "/name") {
          if (!hex(e?.id, 32) || !isName(e.name)) return say(400, { error: "not a name" });
          const [status, body] = await rename(env.DB, e.id, e.name);
          return say(status, body, quiet);
        }
        if (pathname === "/leave") {
          if (!hex(e?.id, 32)) return say(400, { error: "nobody" });
          await env.DB.batch(["DELETE FROM entries WHERE id = ?", "DELETE FROM players WHERE id = ?"].map((sql) => env.DB.prepare(sql).bind(e.id)));
          return say(200, {}, quiet);
        }
        if (!believable(e, today)) return say(400, { error: "that does not add up" });
        const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM entries WHERE day = ?").bind(e.day).first();
        const who = await known(env.DB, e.id, e.name);
        if (!who) return say(507, { error: "no numbers left for that name" });
        // On a daily night the first try is the one that counts, so a second is ignored. In anything that lasts all week the best one stands.
        const again = isLong(e.day) ? "DO UPDATE SET score = excluded.score, t = excluded.t, kills = excluded.kills, bosses = excluded.bosses, won = excluded.won, at = excluded.at WHERE excluded.score > entries.score" : "DO NOTHING";
        if (n < FULL) await env.DB.batch([
          env.DB.prepare(`INSERT INTO entries (day, id, name, score, t, kills, bosses, won, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (day, id) ${again}`).bind(e.day, e.id, who.name, e.score, e.t, e.kills, e.bosses, e.won ? 1 : 0, Date.now()),
          env.DB.prepare("DELETE FROM entries WHERE day < ? OR (day > ? AND day < ?) OR (day > ? AND day < ?)").bind(today - KEEP, WEEKLY, weekKey(today) - WEEKS, RUSH, rushKey(today) - WEEKS),
          env.DB.prepare("UPDATE players SET at = ? WHERE id = ?").bind(Date.now(), e.id),
          env.DB.prepare("DELETE FROM players WHERE at < ?").bind(Date.now() - YEAR),
        ]);
        return say(200, { ...(await board(env.DB, e.day, e.id)), you: who }, quiet);
      }
      return say(404, { error: "nothing here" });
    } catch (error) {
      console.error(error);
      return say(500, { error: "the board is down" });
    }
  },
};
