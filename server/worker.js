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
import { utcDay, scoreFor, weekStart, weekOf, isRush, isLong, weekKey, rushKey, greatOnes, WEEKLY, RUSH } from "../js/daily.js";

const TOP = 20, KEEP = 30, WEEKS = 8, FULL = 200000, YEAR = 365 * 864e5;
const BIGGEST = 20000, SAVES = 200000;
/** How long something that was read may be used again, in ms. */
const FRESH = 15000;
/** Scores are counted in bands this wide. The same number is in schema.sql. The weeks' totals are kept above every day there will be. */
// Written into the questions as it is: a number that is passed in may arrive as a fraction, and divide like one.
const BAND = 250, SUMS = 900000, bandOf = (score) => Math.floor(score / BAND);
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

/**
 * What was read a moment ago, so that a crowd asking for the same page costs one reading. Each copy of the server
 * remembers for itself, and forgets when it stops.
 */
const read = new WeakMap();
const remembered = (db) => read.get(db) ?? read.set(db, new Map()).get(db);
/** The best twenty of one list and how many are in each band of scores. `since`: it has to be newer than this. */
async function sheet(db, key, sql, args, since = 0) {
  const kept = remembered(db), had = kept.get(key), now = Date.now();
  if (had && now - had.at < FRESH && had.at > since) return had;
  const [top, bands] = await db.batch([db.prepare(sql).bind(...args, TOP), db.prepare("SELECT band, n FROM tally WHERE day = ? AND n > 0").bind(key)]);
  const out = { at: now, rows: top.results, bands: bands.results, total: bands.results.reduce((a, b) => a + b.n, 0) };
  if (kept.size > 60) kept.clear();
  kept.set(key, out);
  return out;
}
/** Everybody in a higher band is ahead, so only the one it falls in has to be looked through. */
const placed = async (db, { bands }, score, sql, args) => { const b = bandOf(score); return 1 + bands.reduce((a, x) => a + (x.band > b ? x.n : 0), 0) + (await db.prepare(sql).bind(...args, (b + 1) * BAND).first()).n; };

const daySheet = (db, day, since) => sheet(db, day, "SELECT e.id, e.name, p.tag, e.score, e.t, e.kills, e.won FROM entries e LEFT JOIN players p ON p.id = e.id WHERE e.day = ? ORDER BY e.score DESC, e.at LIMIT ?", [day], since);
async function board(db, day, id = null) {
  const mine = id && (await db.prepare("SELECT score, at FROM entries WHERE day = ? AND id = ?").bind(day, id).first()), s = await daySheet(db, day, mine?.at);
  const out = { day, total: s.total, rows: s.rows.map(({ id: who, won, ...r }) => ({ ...r, won: !!won, ...(id && who === id ? { me: true } : {}) })) };
  if (mine) out.place = await placed(db, s, mine.score, "SELECT COUNT(*) AS n FROM entries WHERE day = ?1 AND score >= ?2 AND score < ?4 AND (score > ?2 OR at < ?3)", [day, mine.score, mine.at]);
  return out;
}

/** Added up as the scores come in, so nothing has to be added up to read it. */
async function week(db, day, id) {
  const n = weekOf(day), mine = id && (await db.prepare("SELECT score, last FROM weeks WHERE week = ? AND id = ?").bind(n, id).first());
  const s = await sheet(db, SUMS + n, "SELECT w.id, CASE WHEN h.id IS NULL THEN COALESCE(p.name, 'Nameless') ELSE 'Nameless' END AS name, p.tag, w.score, w.nights, w.dawns FROM weeks w LEFT JOIN players p ON p.id = w.id LEFT JOIN held h ON h.id = w.id WHERE w.week = ? ORDER BY w.score DESC, w.last LIMIT ?", [n], mine?.last);
  const place = mine && (await placed(db, s, mine.score, "SELECT COUNT(*) AS n FROM weeks WHERE week = ?1 AND score >= ?2 AND score < ?4 AND (score > ?2 OR last < ?3)", [n, mine.score, mine.last]));
  return { day: weekStart(day), total: s.total, ...(place ? { place } : {}), rows: s.rows.map(({ id: who, ...r }) => ({ ...r, ...(who === id ? { me: true } : {}) })) };
}

/**
 * Writes a score down, with the totals that go with it. It all happens at once or not at all, and each part looks for
 * itself whether the score still counts, so sending it twice at the same moment adds it once.
 */
function keep(db, e, name, at) {
  const say = (sql, ...args) => db.prepare(sql).bind(...args), won = e.won ? 1 : 0, put = "INSERT INTO entries (day, id, name, score, t, kills, bosses, won, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (day, id)", row = [e.day, e.id, name, e.score, e.t, e.kills, e.bosses, won, at];
  // In anything that lasts all week the best one stands, so an older one is taken out of its band first.
  if (isLong(e.day)) return db.batch([
    say(`UPDATE tally SET n = n - 1 WHERE day = ?1 AND band = (SELECT score / ${BAND} FROM entries WHERE day = ?1 AND id = ?2 AND score < ?3)`, e.day, e.id, e.score),
    say("INSERT INTO tally (day, band, n) SELECT ?1, ?4, 1 WHERE NOT EXISTS (SELECT 1 FROM entries WHERE day = ?1 AND id = ?2 AND score >= ?3) ON CONFLICT (day, band) DO UPDATE SET n = n + 1", e.day, e.id, e.score, bandOf(e.score)),
    say(`${put} DO UPDATE SET score = excluded.score, t = excluded.t, kills = excluded.kills, bosses = excluded.bosses, won = excluded.won, at = excluded.at WHERE excluded.score > entries.score`, ...row),
  ]);
  // On a daily night the first try is the one that counts, so a second is ignored.
  const n = weekOf(e.day), first = "NOT EXISTS (SELECT 1 FROM entries WHERE day = ?1 AND id = ?2)";
  return db.batch([
    say(`UPDATE tally SET n = n - 1 WHERE day = ?3 + ?4 AND band = (SELECT score / ${BAND} FROM weeks WHERE week = ?3 AND id = ?2) AND ${first}`, e.day, e.id, n, SUMS),
    say(`INSERT INTO tally (day, band, n) SELECT ?3 + ?4, (CAST(?5 AS INTEGER) + COALESCE((SELECT score FROM weeks WHERE week = ?3 AND id = ?2), 0)) / ${BAND}, 1 WHERE ${first} ON CONFLICT (day, band) DO UPDATE SET n = n + 1`, e.day, e.id, n, SUMS, e.score),
    say(`INSERT INTO weeks (week, id, score, nights, dawns, last) SELECT ?3, ?2, ?4, 1, ?5, ?6 WHERE ${first} ON CONFLICT (week, id) DO UPDATE SET score = score + excluded.score, nights = nights + 1, dawns = dawns + excluded.dawns, last = excluded.last`, e.day, e.id, n, e.score, won, at),
    say(`INSERT INTO tally (day, band, n) SELECT ?1, ?3, 1 WHERE ${first} ON CONFLICT (day, band) DO UPDATE SET n = n + 1`, e.day, e.id, bandOf(e.score)),
    say(`${put} DO NOTHING`, ...row),
  ]);
}

/** Everything one player has, taken out of the totals and then away. */
function leave(db, id, today) {
  const say = (sql, ...args) => db.prepare(sql).bind(...args), weeks = [];
  for (let n = weekOf(today - KEEP) - 1; n <= weekOf(today + 1); n++) weeks.push(n);
  return db.batch([
    say(`UPDATE tally SET n = n - 1 WHERE day IN (SELECT day FROM entries WHERE id = ?1) AND band = (SELECT e.score / ${BAND} FROM entries e WHERE e.day = tally.day AND e.id = ?1)`, id),
    ...weeks.flatMap((n) => [say(`UPDATE tally SET n = n - 1 WHERE day = ?1 + ?2 AND band = (SELECT score / ${BAND} FROM weeks WHERE week = ?1 AND id = ?3)`, n, SUMS, id), say("DELETE FROM weeks WHERE week = ? AND id = ?", n, id)]),
    say("DELETE FROM entries WHERE id = ?", id), say("DELETE FROM players WHERE id = ?", id),
  ]);
}

/** Once a day: what is too old goes, a few thousand rows at a time. Whatever is left over goes tomorrow. */
export async function tidy(db, now = Date.now(), goes = 40, some = 5000) {
  const today = utcDay(now), old = [[0, today - KEEP], [WEEKLY, weekKey(today) - WEEKS], [RUSH, rushKey(today) - WEEKS]];
  const jobs = [
    ...old.map(([a, b]) => ["DELETE FROM entries WHERE (day, id) IN (SELECT day, id FROM entries WHERE day > ? AND day < ? LIMIT ?)", a || -1e6, b]),
    ...[...old, [SUMS, SUMS + weekOf(today - KEEP) - 1]].map(([a, b]) => ["DELETE FROM tally WHERE (day, band) IN (SELECT day, band FROM tally WHERE day > ? AND day < ? LIMIT ?)", a, b]),
    ["DELETE FROM weeks WHERE (week, id) IN (SELECT week, id FROM weeks WHERE week >= ? AND week < ? LIMIT ?)", 0, weekOf(today - KEEP) - 1],
    ["DELETE FROM players WHERE id IN (SELECT id FROM players WHERE at >= ? AND at < ? LIMIT ?)", 0, now - YEAR],
    ["DELETE FROM saves WHERE key IN (SELECT key FROM saves WHERE at >= ? AND at < ? LIMIT ?)", 0, now - YEAR],
  ];
  for (const [sql, a, b] of jobs) while (goes-- > 0 && (await db.prepare(sql).bind(a, b, some).run()).meta.changes >= some);
  await db.prepare("INSERT INTO tally (day, band, n) SELECT 0, 0, COUNT(*) FROM saves WHERE true ON CONFLICT (day, band) DO UPDATE SET n = excluded.n").run();
}

/** The name and number that belong to this player, given out the first time they are seen. `may` says whether there can be another new one. */
async function known(db, id, name, may) {
  const have = () => db.prepare("SELECT name, tag FROM players WHERE id = ?").bind(id).first();
  let who = await have();
  if (!who && !(await may())) return "slow";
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
  read.delete(db);
  return [200, { you: who }];
}

const saves = {
  async "/save"(db, { key, save, rev }, may) {
    if (typeof save !== "string" || save.length > BIGGEST || !/^TALLOW1\.[\w-]+\.[0-9a-z]+$/.test(save) || !int(rev, 0, 1e9)) return [400, { error: "not a save" }];
    const there = await db.prepare("SELECT save, rev, at FROM saves WHERE key = ?").bind(key).first(), at = Date.now();
    if (there && there.rev !== rev) return [409, there];
    if (!there) {
      if (!(await may())) return [429, { error: "slow down" }];
      // Counted properly once a day, and near enough in between.
      if (((await db.prepare("INSERT INTO tally (day, band, n) VALUES (0, 0, 1) ON CONFLICT (day, band) DO UPDATE SET n = n + 1 RETURNING n").first()).n) > SAVES) return [507, { error: "no room" }];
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
      // Phones on one network can share an address between a great many people, so it is only there to stop a flood. New players and new saves are counted apart.
      const from = request.headers.get("CF-Connecting-IP") ?? "nobody", under = async (limit, key) => !limit || (await limit.limit({ key })).success, may = () => under(env.NEWCOMERS, from);
      if (!(await under(env.LIMIT, from))) return say(429, { error: "slow down" });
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
        const one = keeps ? e?.key : e?.id;
        if (hex(one, keeps ? 64 : 32) && !(await under(env.PLAYER, one))) return say(429, { error: "slow down" });
        if (keeps) {
          if (!hex(e?.key, 64)) return say(400, { error: "no key" });
          const [status, body] = await saves[pathname](env.DB, e, may);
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
          await leave(env.DB, e.id, today);
          read.delete(env.DB);
          return say(200, {}, quiet);
        }
        if (!believable(e, today)) return say(400, { error: "that does not add up" });
        const db = env.DB, who = await known(db, e.id, e.name, may);
        if (who === "slow") return say(429, { error: "slow down" });
        if (!who) return say(507, { error: "no numbers left for that name" });
        const had = await db.prepare("SELECT score FROM entries WHERE day = ? AND id = ?").bind(e.day, e.id).first();
        // The board sends the same night again whenever it is opened, and then there is nothing to write.
        if (had ? isLong(e.day) && e.score > had.score : (await daySheet(db, e.day)).total < FULL) {
          await keep(db, e, who.name, Date.now());
          await db.prepare("UPDATE players SET at = ?1 WHERE id = ?2 AND at < ?1 - 864e5").bind(Date.now(), e.id).run();
          remembered(db).delete(e.day);
        }
        return say(200, { ...(await board(env.DB, e.day, e.id)), you: who }, quiet);
      }
      return say(404, { error: "nothing here" });
    } catch (error) {
      console.error(error);
      return say(500, { error: "the board is down" });
    }
  },  async scheduled(event, env) { await tidy(env.DB); },
};
