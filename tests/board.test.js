/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import worker, { believable, tidy } from "../server/worker.js";
import { localBoard } from "../scripts/d1.mjs";
import { newWords, readWords, wrongWord, keyOf, markOf, WORDS } from "../js/cloud.js";
import { isName, whyNot, tidyName, someNames, withTag, crestOf } from "../js/names.js";
import { cleanBoard, newId } from "../js/board.js";
import { createRng } from "../js/engine/rng.js";
import { utcDay, scoreOf, scoreFor, weekKey, rushKey, resultOf, weekStart, dateOf } from "../js/daily.js";
import { mergeSave, toCode, fromCode } from "../js/store.js";

const HOME = "https://cjangon-14.github.io", day = utcDay();
const entry = (o = {}) => { const e = { id: newId(), name: "Widow Marrow", day, t: 200, kills: 500, bosses: 0, won: false, ...o }; return { score: scoreOf(e), ...e, ...("score" in o ? { score: o.score } : {}) }; };
const server = (more) => {
  const env = { ...localBoard({ ORIGINS: HOME }), ...more }, call = async (path, o = {}) => { const r = await worker.fetch(new Request(`https://board.test${path}`, o), env); return { status: r.status, headers: r.headers, body: r.status === 204 ? null : await r.json() }; };
  return { env, get: (d) => call(`/board?day=${d}`), call, post: (e, origin = HOME) => call("/score", { method: "POST", headers: origin ? { Origin: origin } : {}, body: typeof e === "string" ? e : JSON.stringify(e) }) };
};

test("scores are kept, ranked and given back without anybody's number", async () => {
  const s = server(), a = entry(), b = entry({ name: "Old Wick", t: 510, kills: 6000, bosses: 2, won: true }), c = entry({ name: "Pale Ash", t: 300 });
  for (const e of [a, b]) assert.equal((await s.post(e)).status, 200);
  const r = (await s.post(c)).body;
  assert.equal(r.place, 2); assert.equal(r.total, 3); assert.deepEqual(r.rows.map((x) => x.name), ["Old Wick", "Pale Ash", "Widow Marrow"]); assert.deepEqual(r.rows.map((x) => !!x.me), [false, true, false]); assert.equal(r.rows[0].won, true);
  const open = await s.get(day); assert.equal(open.body.rows.length, 3); for (const e of [a, b, c]) assert.ok(!JSON.stringify(open.body).includes(e.id) && !JSON.stringify(r).includes(e.id));
  assert.equal((await s.get(day + 1)).body.total, 0);
});

test("only the first try counts, and asking again says where you stand", async () => {
  const s = server(), a = entry(); await s.post(a);
  const again = (await s.post(entry({ id: a.id, name: "Old Wick", t: 400, kills: 3000 }))).body; assert.equal(again.total, 1); assert.equal(again.rows[0].score, a.score); assert.equal(again.rows[0].name, a.name);
  await s.post(entry({ t: 300 })); assert.equal((await s.post(a)).body.place, 2);
});

test("ties go to whoever was first, only twenty are shown, and everyone still has a place", async () => {
  const s = server(); let last; for (let i = 0; i < 25; i++) last = await s.post(entry({ t: 100 + i }));
  const low = await s.post(entry({ t: 50 })); assert.equal(low.body.rows.length, 20); assert.equal(low.body.place, 26); assert.ok(!low.body.rows.some((r) => r.me)); assert.equal(last.body.place, 1);
  const t = server(), one = entry(), two = entry(); await t.post(one); await new Promise((r) => setTimeout(r, 5)); assert.equal((await t.post(two)).body.place, 2);
});

test("what does not add up is refused", async () => {
  const s = server(), ok = entry(); assert.ok(believable(ok, day));
  const bad = { more: { score: ok.score + 1 }, less: { score: ok.score - 11 }, name: { name: "Sh1t Wick" }, tag: { name: "<b>Old</b> Wick" }, list: { name: ["Old Wick"] }, id: { id: "me" }, old: { day: day - 2 }, soon: { day: day + 2 }, crowd: { t: 10, kills: 401 }, early: { won: true, bosses: 2, t: 400 }, lonely: { won: true, bosses: 0, t: 500 }, half: { t: 20.5 }, minus: { kills: -1 }, word: { t: "200" }, truth: { won: 1 }, bosses: { bosses: 3 } };
  for (const [k, o] of Object.entries(bad)) assert.equal((await s.post(entry(o))).status, 400, k);
  for (const text of ["", "null", "[]", "{", "x".repeat(5000)]) assert.equal((await s.post(text)).status, 400);
  assert.equal((await s.post(ok, "https://elsewhere.test")).status, 403); assert.equal((await s.post(ok, null)).status, 403); assert.equal((await s.get(day)).body.total, 0);
  for (const d of ["", "x", "0", "1;DROP", "1.5"]) assert.equal((await s.get(d)).status, 400);
  assert.equal((await s.call("/")).status, 404);
});

test("every score the game can give is believed", () => {
  for (let i = 0; i < 4000; i++) {
    const won = i % 2 === 0, t = won ? 480 + (i * 0.377) % 400 : 0.5 + (i * 0.913) % 700, run = { t, status: won ? "won" : "dead", kills: Math.floor((i * 7) % (Math.ceil(t) * 19)), bossKills: won ? ["a", "b"] : [] };
    assert.ok(believable({ id: newId(), name: "Old Wick", ...resultOf(run, day) }, day), JSON.stringify(run));
  }
});

test("the server lets the game in, slows floods, forgets old nights and admits when it is broken", async () => {
  const s = server(), pre = await s.call("/score", { method: "OPTIONS", headers: { Origin: HOME } }); assert.equal(pre.status, 204); assert.equal(pre.headers.get("Access-Control-Allow-Origin"), HOME);
  assert.equal((await s.call("/board?day=1", { headers: { Origin: "https://elsewhere.test" } })).headers.get("Access-Control-Allow-Origin"), null);
  await s.env.DB.prepare("INSERT INTO entries VALUES (?, 'x', 'Old Wick', 1, 1, 1, 0, 0, 1)").bind(day - 31).run(); await s.post(entry()); await worker.scheduled({}, s.env); assert.equal((await s.env.DB.prepare("SELECT COUNT(*) AS n FROM entries").first()).n, 1);
  let n = 0; const l = server({ LIMIT: { limit: async () => ({ success: ++n < 3 }) } }); await l.get(1); await l.get(1); assert.equal((await l.get(1)).status, 429);
  const log = console.error; console.error = () => {}; const b = await server({ DB: null }).get(1); console.error = log; assert.equal(b.status, 500); assert.ok(!/null|prepare/.test(JSON.stringify(b.body)));
});

test("names from the lists always pass, and the page trusts nothing it is sent", () => {
  for (let i = 0; i < 300; i++) { const l = someNames(); assert.equal(new Set(l.flatMap((x) => x.split(" "))).size, 6); assert.ok(l.every(isName)); }
  assert.ok(isName("Old") && isName("Mother Fenn") && !isName("") && !isName(null) && !isName(["Old Wick"]));
  assert.deepEqual(cleanBoard({ total: "9", rows: [{ name: "<img>", score: 1 }, { name: "Old Wick", score: "<b>", t: 5, kills: 2, won: 1 }, null] }), { total: 0, place: 0, you: null, rows: [{ name: "Old Wick", tag: 0, score: 0, t: 5, kills: 2, nights: 0, dawns: 0, won: true, me: false }] }); assert.deepEqual(cleanBoard(null).rows, []);
});

test("who you are on the board is saved, moves with your progress, and is checked", () => {
  const none = { id: "", name: "", tag: 0, sent: 0, week: 0, rush: 0, auto: false }, who = { id: newId(), name: "Old Wick", tag: 315, sent: 4, week: 0, rush: 0, auto: true }; assert.deepEqual(mergeSave({ board: who }).board, who);
  assert.deepEqual(mergeSave({ board: { id: "zz", name: "Bad  <Name>", tag: 1e6, sent: -1, auto: 1 } }).board, none); assert.deepEqual(mergeSave({}).board, none);
  const s = mergeSave({ board: who }); assert.deepEqual(fromCode(toCode(s)).board, who);
});

const send = (s, path, body, origin = HOME) => s.call(path, { method: "POST", headers: { Origin: origin }, body: JSON.stringify(body) });

test("everyone gets a number of their own and keeps their name", async () => {
  const s = server(), marys = []; for (let i = 0; i < 40; i++) marys.push(entry({ name: "Old Wick", t: 100 + i }));
  const tags = []; for (const e of marys) { const { you } = (await s.post(e)).body; assert.equal(you.name, "Old Wick"); assert.ok(you.tag > 0 && you.tag < 10000); tags.push(you.tag); } assert.equal(new Set(tags).size, 40);
  const again = (await s.post({ ...marys[0], day: day + 1, name: "Pale Ash" })).body; assert.deepEqual(again.you, { name: "Old Wick", tag: tags[0] }); assert.equal(again.rows[0].name, "Old Wick");
  assert.equal((await s.get(day)).body.rows[0].tag, tags[39]);
  const real = Math.random; Math.random = () => 0.5; try { const t = server(); assert.equal((await t.post(entry())).status, 200); assert.equal((await t.post(entry())).status, 507, "never the same pair twice"); } finally { Math.random = real; }
  assert.equal(withTag("Old Wick", 315), "Old Wick #0315"); assert.deepEqual(crestOf("Old Wick", 315), crestOf("Old Wick", 315)); assert.ok(new Set(tags.map((t) => JSON.stringify(crestOf("Old Wick", t)))).size > 20);
});

test("leaving takes your name and every score, and nobody else's", async () => {
  const s = server(), a = entry(), b = entry(); await s.post(a); await s.post({ ...a, day: day + 1 }); await s.post(b);
  assert.equal((await send(s, "/leave", { id: a.id })).status, 200); assert.equal((await s.get(day)).body.total, 1); assert.equal((await s.get(day + 1)).body.total, 0); assert.equal((await s.env.DB.prepare("SELECT COUNT(*) AS n FROM players").first()).n, 1);
  assert.equal((await send(s, "/leave", { id: "%" })).status, 400); assert.equal((await send(s, "/leave", { id: b.id }, "https://elsewhere.test")).status, 403);
});

test("six words are easy to type, hard to guess, and make a key that is not the words", async () => {
  assert.equal(WORDS.length, 256); assert.equal(new Set(WORDS).size, 256); assert.ok(WORDS.every((w) => /^[a-z]{3,9}$/.test(w)));
  const w = newWords(); assert.equal(readWords(w), w); assert.equal(readWords(`  ${w.toUpperCase().replaceAll(" ", " - ")}, `), w); assert.equal(readWords(w.split(" ").slice(1).join(" ")), null); assert.equal(readWords(w + " moth"), null); assert.equal(readWords(null), null); assert.equal(wrongWord(w.replace(/^\w+/, "mothh")), "mothh");
  const k = await keyOf(w); assert.match(k, /^[0-9a-f]{64}$/); assert.equal(await keyOf(w), k); assert.notEqual(await keyOf(newWords()), k);
});

test("an online save comes back whole, and an old copy never replaces a newer one", async () => {
  const s = server(), key = await keyOf(newWords()), one = toCode(mergeSave({ stubs: 10, runs: 2 })), two = toCode(mergeSave({ stubs: 99, runs: 5 }));
  assert.equal((await send(s, "/load", { key })).status, 404); const a = await send(s, "/save", { key, save: one, rev: 0 }); assert.equal(a.body.rev, 1);
  assert.equal((await send(s, "/save", { key, save: two, rev: 1 })).body.rev, 2);
  const old = await send(s, "/save", { key, save: one, rev: 1 }); assert.equal(old.status, 409); assert.equal(old.body.rev, 2); assert.equal(old.body.save, two); assert.equal((await send(s, "/save", { key, save: one, rev: 0 })).status, 409);
  const back = (await send(s, "/load", { key })).body; assert.equal(fromCode(back.save).stubs, 99); assert.equal(back.save.endsWith(markOf(back.save)), true);
  const race = await Promise.all([one, two].map((save) => send(s, "/save", { key, save, rev: 2 }))); assert.deepEqual(race.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await send(s, "/forget", { key })).status, 200); assert.equal((await send(s, "/load", { key })).status, 404);
  assert.equal((await send(s, "/save", { key, save: one, rev: 7 })).body.rev, 8, "gone from there but not from here");
});

test("only saves are kept, only from the game, and not for ever", async () => {
  const s = server(), key = await keyOf(newWords()), save = toCode(mergeSave({}));
  for (const bad of [{ save: "hello" }, { save: save + "<" }, { save: "TALLOW1." + "a".repeat(20100) + ".b" }, { rev: -1 }, { rev: "1" }, { save: null }, { key: "short" }, { key: null }]) assert.equal((await send(s, "/save", { key, save, rev: 0, ...bad })).status, 400, JSON.stringify(bad).slice(0, 40));
  assert.equal((await send(s, "/load", { key }, "https://elsewhere.test")).status, 403); assert.equal((await s.call("/load?key=" + key)).status, 404); assert.equal((await send(s, "/constructor", { key })).status, 404);
  await s.env.DB.prepare("INSERT INTO saves VALUES ('old', 'x', 1, ?)").bind(Date.now() - 366 * 864e5).run(); await send(s, "/save", { key, save, rev: 0 }); await tidy(s.env.DB); assert.equal((await s.env.DB.prepare("SELECT COUNT(*) AS n FROM saves").first()).n, 1);
  const w = newWords(), st = mergeSave({ cloud: { words: w, rev: 3, at: 5, mark: "abc" } }); assert.deepEqual(st.cloud, { words: w, rev: 3, at: 5, mark: "abc" }); assert.equal(mergeSave({ cloud: { words: "a b c" } }).cloud.words, "");
  assert.ok(!atob(toCode(st).split(".")[1].replace(/-/g, "+").replace(/_/g, "/")).includes(w), "the words are never sent"); assert.ok(!("cloud" in fromCode(toCode(st))));
});

test("a week runs from Monday, adds up every first try, and says where you stand", async () => {
  assert.equal(dateOf(weekStart(1)), "21 December 2026"); for (let d = 1; d < 400; d++) { const s = weekStart(d); assert.ok(s <= d && d < s + 7); assert.equal(new Date(dateOf(s) + " UTC").getUTCDay(), 1); }
  const s = server(), put = (id, d, score, won = 0, at = 1) => s.env.DB.prepare("INSERT INTO entries VALUES (?, ?, 'Old Wick', ?, 100, 1, 0, ?, ?)").bind(d, id, score, won, at).run(), ask = (d, id) => { s.env.recount(); s.env.DB = { ...s.env.DB }; return send(s, "/week", { day: d, id }); }, a = newId(), b = newId();
  const m = weekStart(30); await put(a, m, 3000, 1); await put(a, m + 6, 2000); await put(b, m + 1, 4500); await put(b, m + 7, 9000); await put(b, m - 1, 9000);
  const r = (await ask(m + 3, a)).body; assert.equal(r.day, m); assert.equal(r.total, 2); assert.equal(r.place, 1); assert.deepEqual(r.rows.map((x) => [x.score, x.nights, x.dawns, !!x.me]), [[5000, 2, 1, true], [4500, 1, 0, false]]); assert.ok(!JSON.stringify(r).includes(a));
  for (let i = 0; i < 25; i++) await put(newId(), m, 6000 + i); const low = (await ask(m, b)).body; assert.equal(low.place, 27); assert.equal(low.rows.length, 20); assert.equal(low.total, 27); assert.equal((await ask(m)).body.place, undefined);
  assert.deepEqual((await ask(900)).body, { day: weekStart(900), total: 0, rows: [] }); assert.equal((await ask(0)).status, 400); assert.equal((await send(s, "/week", { day: 5 }, "https://elsewhere.test")).status, 403);
});

/** What the totals say, next to what the scores themselves add up to. */
const totals = async ({ env }) => { const get = async () => JSON.stringify([(await env.DB.prepare("SELECT * FROM tally WHERE n <> 0 ORDER BY day, band").all()).results, (await env.DB.prepare("SELECT * FROM weeks ORDER BY week, id").all()).results]), now = await get(); env.recount(); return [now, await get()]; };

test("the running totals always match the scores, whatever is sent, changed, repeated or taken away", async () => {
  const s = server(), r = createRng(7), ids = Array.from({ length: 30 }, newId), keys = [day - 1, day, day + 1, weekKey(day), rushKey(day)].filter((d) => d > 0);
  for (let i = 0; i < 500; i++) {
    const id = r.pick(ids), d = r.pick(keys), e = { id, name: "Old Wick", day: d, t: 100 + Math.floor(r.next() * 380), kills: Math.floor(r.next() * 3000), bosses: 0, won: false }; e.score = scoreFor(e);
    if (r.chance(0.04)) await send(s, "/leave", { id }); else if (r.chance(0.2)) await Promise.all([s.post(e), s.post(e)]); else await s.post(e);
  }
  const [kept, true_] = await totals(s); assert.equal(kept, true_);
  // The place that is given is the one counting by hand would give.
  for (const d of keys) {
    const all = (await s.env.DB.prepare("SELECT * FROM entries WHERE day = ? ORDER BY score DESC, at").bind(d).all()).results; assert.ok(all.length > 10); assert.equal((await s.get(d)).body.total, all.length);
    for (const m of all) { const { place } = (await s.post({ id: m.id, name: m.name, day: d, score: m.score, t: m.t, kills: m.kills, bosses: 0, won: false })).body; assert.equal(place, 1 + all.filter((x) => x.score > m.score || (x.score === m.score && x.at < m.at)).length); }
  }
});

test("clearing out goes a piece at a time, and leaves the totals right", async () => {
  const s = server(), put = (d, id, at = 1) => s.env.DB.prepare("INSERT INTO entries VALUES (?, ?, 'Old Wick', 900, 90, 0, 0, 0, ?)").bind(d, id, at).run(), later = day + 100, now = Date.now() + 100 * 864e5;
  for (let i = 0; i < 25; i++) { await put(day, `a${i}`); await put(weekKey(day), `a${i}`); await put(rushKey(day), `a${i}`); await put(later, `b${i}`); } s.env.recount();
  const left = async () => (await s.env.DB.prepare("SELECT COUNT(*) AS n FROM entries").first()).n; await tidy(s.env.DB, now, 2, 10); assert.equal(await left(), 80); await tidy(s.env.DB, now, 40, 10); assert.equal(await left(), 25);
  const [kept, true_] = await totals(s); assert.equal(kept, true_);
});

test("one busy address does not shut its neighbours out, but one player and a crowd of new ones are held back", async () => {
  const limit = (most, n = {}) => ({ limit: async ({ key }) => ({ success: (n[key] = (n[key] ?? 0) + 1) <= most }) }), s = server({ PLAYER: limit(3), NEWCOMERS: limit(2) }), a = entry(), b = entry(), c = entry();
  for (const want of [200, 200, 200, 429]) assert.equal((await s.post(a)).status, want); assert.equal((await s.post(b)).status, 200); assert.equal((await s.post(c)).status, 429); assert.equal((await s.get(day)).body.total, 2);
  assert.equal((await send(s, "/save", { key: await keyOf(newWords()), save: toCode(mergeSave({})), rev: 0 })).status, 429);
});

test("a page that was read a moment ago is used again, but never in place of your own newer score", async () => {
  const s = server(), a = entry(); await s.post(a); let n = 0; const { batch } = s.env.DB; s.env.DB.batch = (l) => { n++; return batch(l); };
  for (let i = 0; i < 5; i++) assert.equal((await s.get(day)).body.total, 1); assert.equal(n, 0);
  const seen = await send(s, "/week", { day, id: a.id }); assert.equal(seen.body.rows[0].score, a.score); await new Promise((r) => setTimeout(r, 3));
  if (weekStart(day) === weekStart(day + 1)) { await s.post({ ...a, day: day + 1 }); const w = (await send(s, "/week", { day, id: a.id })).body; assert.equal(w.rows[0].score, a.score * 2); assert.equal(w.rows[0].nights, 2); assert.equal(w.place, 1); }
});

test("the copy kept on the device lists everything the game loads", async () => {
  const { offline } = await import("../scripts/offline.mjs"), { fresh } = await offline(); assert.ok(fresh, "run npm run offline");
});

test("typed names are tidied, kept plain, and refused when they are rude", () => {
  assert.equal(tidyName("  Mary   Ann "), "Mary Ann"); assert.equal(tidyName("O\u2019Brien"), "O'Brien");
  for (const n of ["CJ", "Mary Ann", "O'Brien", "Jean-Luc", "José", "Cassandra", "Dickens", "Scott", "Classy", "Sussex", "Titan", "Therapist", "Moth3r", "Nameless", "CJ 2026"]) assert.equal(whyNot(n), "", n);
  for (const n of ["", "x", "<b>x</b>", "a  b", " ab", "Mary-", "12345", "ab12345", "a\u202eb", "www.site.com", "🕯️🕯️", "W".repeat(17)]) assert.ok(!isName(n), n);
  // Scrambled, so that this file is not a list of them either.
  for (const n of ["ZnVjaw==", "RiB1IGMgaw==", "ZnV1dWNr", "NWhpdA==", "bjFnZ2E=", "YXNzc3M=", "UHV0YW5nIEluYQ==", "R2FnMA=="].map(atob)) assert.ok(!isName(n), n);
  assert.ok(!isName("Admin") && !isName("Tallow"));
});

test("a changed name follows every score, keeps its number if it can, and stops at a takedown", async () => {
  const s = server(), a = entry({ name: "Old Wick" }), b = entry({ name: "Mary", t: 300 }); const { tag } = (await s.post(a)).body.you; await s.post({ ...a, day: day + 1 }); await s.post(b);
  const done = await send(s, "/name", { id: a.id, name: "Josie" }); assert.equal(done.status, 200); assert.deepEqual(done.body.you, { name: "Josie", tag });
  for (const d of [day, day + 1]) assert.ok((await s.get(d)).body.rows.some((r) => r.name === "Josie" && r.tag === tag)); assert.ok((await s.get(day)).body.rows.some((r) => r.name === "Mary"));
  assert.deepEqual((await s.post({ ...a, day: day + 1, name: "Old Wick" })).body.you, { name: "Josie", tag }, "an old device cannot change it back");
  await s.env.DB.prepare("UPDATE players SET tag = ? WHERE id = ?").bind(tag, b.id).run(); const moved = (await send(s, "/name", { id: b.id, name: "Josie" })).body.you; assert.equal(moved.name, "Josie"); assert.notEqual(moved.tag, tag);
  assert.equal((await send(s, "/name", { id: newId(), name: "Josie" })).status, 404); for (const o of [{ id: a.id, name: "Sh1t" }, { id: a.id }, { id: "%", name: "Josie" }]) assert.equal((await send(s, "/name", o)).status, 400); assert.equal((await send(s, "/name", { id: a.id, name: "Anne" }, "https://elsewhere.test")).status, 403);
  await s.env.DB.prepare("INSERT INTO held SELECT id FROM players WHERE id = ?").bind(a.id).run(); assert.equal((await send(s, "/name", { id: a.id, name: "Anne" })).status, 403);
});
