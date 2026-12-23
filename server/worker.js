/**
 * The board for the daily night, as a Cloudflare Worker with a D1 database.
 *   GET  /board?day=N   the best twenty
 *   POST /score         adds a first try, and says where it stands
 */
import { isName } from "../js/names.js";
import { utcDay, scoreOf } from "../js/daily.js";

const TOP = 20, KEEP = 30, FULL = 3000;
/** Good nights reach about 19 kills a second. */
const FASTEST = 40;
const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;

/** Scores cannot be proved, but one that does not add up can be refused. */
export function believable(e, today) {
  if (!e || typeof e !== "object" || typeof e.id !== "string" || !/^[0-9a-f]{32}$/.test(e.id) || typeof e.name !== "string" || !isName(e.name) || typeof e.won !== "boolean") return false;
  // The night changes at midnight where the player is, so three days can be going on at once.
  if (!int(e.day, 1, 1e6) || Math.abs(e.day - today) > 1) return false;
  if (!int(e.t, 1, 3600) || !int(e.bosses, 0, 2) || !int(e.kills, 0, e.t * FASTEST) || !int(e.score, 0, 1e6)) return false;
  if (e.won ? e.t < 480 || !e.bosses : false) return false;
  // Times are rounded up to a second before they are sent.
  const a = scoreOf(e), b = scoreOf({ ...e, t: e.t - 1 });
  return e.score >= Math.min(a, b) && e.score <= Math.max(a, b);
}

async function board(db, day, id = null) {
  const [top, all] = await db.batch([
    db.prepare("SELECT id, name, score, t, kills, won FROM entries WHERE day = ? ORDER BY score DESC, at LIMIT ?").bind(day, TOP),
    db.prepare("SELECT COUNT(*) AS n FROM entries WHERE day = ?").bind(day),
  ]);
  const out = { day, total: all.results[0].n, rows: top.results.map(({ id: who, won, ...r }) => ({ ...r, won: !!won, ...(id && who === id ? { me: true } : {}) })) };
  if (id) {
    const mine = await db.prepare("SELECT score, at FROM entries WHERE day = ? AND id = ?").bind(day, id).first();
    if (mine) out.place = 1 + (await db.prepare("SELECT COUNT(*) AS n FROM entries WHERE day = ?1 AND (score > ?2 OR (score = ?2 AND at < ?3))").bind(day, mine.score, mine.at).first()).n;
  }
  return out;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin"), known = String(env.ORIGINS ?? "").split(",").map((s) => s.trim()).includes(origin);
    const headers = { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", Vary: "Origin", ...(known ? { "Access-Control-Allow-Origin": origin } : {}) };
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
      if (request.method === "POST" && pathname === "/score") {
        if (!known) return say(403, { error: "not from here" });
        const text = await request.text(), today = utcDay();
        let e = null;
        if (text.length < 600) try { e = JSON.parse(text); } catch { /* refused below */ }
        if (!believable(e, today)) return say(400, { error: "that does not add up" });
        const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM entries WHERE day = ?").bind(e.day).first();
        if (n < FULL) await env.DB.batch([
          // The first try is the one that counts, so a second is ignored.
          env.DB.prepare("INSERT INTO entries (day, id, name, score, t, kills, bosses, won, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(e.day, e.id, e.name, e.score, e.t, e.kills, e.bosses, e.won ? 1 : 0, Date.now()),
          env.DB.prepare("DELETE FROM entries WHERE day < ?").bind(today - KEEP),
        ]);
        return say(200, await board(env.DB, e.day, e.id), { "Cache-Control": "no-store" });
      }
      return say(404, { error: "nothing here" });
    } catch (error) {
      console.error(error);
      return say(500, { error: "the board is down" });
    }
  },
};
