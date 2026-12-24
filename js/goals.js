/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Things worth doing on purpose. Each is done once, and some of them add something new to every night after. */
import { relics } from "./engine/relics.js";
import { charms, keepers, panes, coats, trails } from "./engine/data.js";
import { vowIds } from "./engine/vows.js";
import { leafIds, lying } from "./engine/leaves.js";
import { placeIds, oldPlaces } from "./engine/places.js";
import { pairIds } from "./engine/pairs.js";
import { rankOf, TOP } from "./engine/mastery.js";

/** How many of the schoolmistress's letters have been found. */
export const lettersRead = (store) => lying("fen").filter((id) => store.seen[id]).length;
/** Where the sun has come up tonight. Somebody who stays out can see it in more than one place. */
const risen = (r) => (r.dawned?.length ? r.dawned : [r.place]);
const dawn = (r) => r.status === "won" || !!r.endless;
export const goals = {
  hands: { name: "Empty Hands", text: "See the dawn without opening a poor box", gives: { relic: "wick" }, done: (r) => dawn(r) && !r.deeds.boxes },
  paid: { name: "Paid in Full", text: "Defeat the Ferryman with Tobias Crake", gives: { relic: "coin" }, done: (r) => r.keeper === "crake" && r.bossKills.includes("ferryman") },
  word: { name: "The Last Word", text: "Defeat the Long Deacon with Isolde Penn", gives: { relic: "clapper" }, done: (r) => r.keeper === "isolde" && r.bossKills.includes("deacon") },
  fires: { name: "Let the Fires Go Out", text: "Defeat the Overseer with Maud Harrow", gives: { relic: "ledger" }, done: (r) => r.keeper === "maud" && r.bossKills.includes("overseer") },
  sworn: { name: "Sworn", text: "See the dawn carrying something cursed", gives: { relic: "mirror" }, done: (r) => dawn(r) && r.relics.some((x) => relics[x.id].rarity === "cursed") },
  rounds: { name: "The Rounds", text: "Dig a grave, ring a bell and pay a shrine in one night", gives: { charm: "penny" }, done: (r) => r.deeds.grave > 0 && r.deeds.bell > 0 && r.deeds.shrine > 0 },
  shift: { name: "The Long Shift", text: "Stay out for 3 minutes after dawn", gives: { charm: "knife" }, done: (r) => !!r.endless && r.t - r.dawnAt >= 180 },
  parishes: { name: "Three Parishes", text: "See the dawn in the Churchyard, the Sunken Fen and the Rendering House", gives: { stubs: 100 }, done: (r, s) => oldPlaces.every((p) => s.dawns.includes(p)) },
  crowd: { name: "A Full House", text: "Kill 5,000 enemies in one night", gives: { stubs: 60 }, done: (r) => r.kills >= 5000 },
  untouched: { name: "Untouched", text: "Go 2 minutes without being hurt", gives: { stubs: 60 }, done: (r) => r.deeds.unhurt >= 120 },
  oils: { name: "Holy Orders", text: "Carry three evolved weapons at once", gives: { stubs: 60 }, done: (r) => r.weapons.filter((w) => w.evolved).length >= 3 },
  third: { name: "Nobody Left to Tell", text: "See the dawn on the third night, or a later one", gives: { stubs: 150 }, done: (r) => dawn(r) && r.nightIndex >= 2 },
};
goals.letters = { name: "Dear Ellen", text: "Find all five letters in the Sunken Fen", gives: { keeper: "ashe" }, done: (r, s) => lettersRead(s) === 5 };
goals.dug = { name: "Dug Up", text: "See the dawn in the Churchyard on the third night, or a later one, with Tobias Crake. Somebody he buried is listening", gives: { keeper: "judith" }, done: (r) => dawn(r) && r.keeper === "crake" && risen(r).includes("yard") && r.nightIndex >= 2 };
goals.book = { name: "The Whole Story", text: "Find every torn page", gives: { stubs: 200, keeper: "yesterday" }, done: (r, s) => leafIds.every((id) => s.seen[id]) };
goals.oath = { name: "Your Word", text: "See the dawn under a vow", gives: { stubs: 50 }, done: (r) => dawn(r) && r.vows?.length > 0 };
goals.oaths = { name: "Hard to Hold", text: "See the dawn under three vows at once", gives: { stubs: 150 }, done: (r) => dawn(r) && r.vows?.length >= 3 };
goals.five = { name: "Martyr", text: "See the dawn under all five vows at once", gives: { pane: "martyr", stubs: 300 }, done: (r) => dawn(r) && vowIds.every((id) => r.vows?.includes(id)) };
goals.everyone = { name: "Every Promise", text: "Keep a vow with every one of the keepers", gives: { stubs: 400 }, done: (r, s) => Object.keys(keepers).every((id) => s.marks?.[id]) };
goals.home = { name: "The Second Cup", text: "Bring somebody home to the Chandlery", gives: { relic: "ribbon" }, done: (r, s) => s.home > 0 };
goals.ladder = { name: "The Last Rung", text: "Climb the chimney and defeat what is at the top", gives: { stubs: 300 }, done: (r) => r.place === "chimney" && r.status === "won" };
goals.both = { name: "Both Ways", text: "See what happens if you light it, and what happens if you do not", gives: { pane: "morning", stubs: 300 }, done: (r, s) => summitIds.every((id) => s.endings?.includes(id)) };
goals.hometime = { name: "Home Time", text: "See the dawn in the Board School. Somebody there would like to come with you", gives: { stubs: 100 }, done: (r, s) => s.dawns.includes("school") };
goals.fairday = { name: "Nobody Goes Home", text: "See the dawn at the Martinmas Fair", gives: { coat: "hire", stubs: 100 }, done: (r, s) => s.dawns.includes("fair") };
goals.fifth = { name: "Still Dark", text: "See the dawn on the fifth night, or a later one", gives: { stubs: 250 }, done: (r) => dawn(r) && r.nightIndex >= 4 };
goals.tenth = { name: "Ten Nights", text: "See the dawn on the tenth night", gives: { coat: "ember", stubs: 600 }, done: (r) => dawn(r) && r.nightIndex >= 9 };
goals.twice = { name: "The Next Parish", text: "Stay out after dawn, and see a second one", gives: { trail: "stars", stubs: 150 }, done: (r) => r.dawned?.length >= 2 };
goals.alldawns = { name: "Everywhere It Is Dark", text: "See the dawn in all five places", gives: { trail: "tickets", stubs: 200 }, done: (r, s) => placeIds.every((p) => s.dawns.includes(p)) };
goals.errand = { name: "While You Are Out", text: "Finish a job for somebody", gives: { stubs: 50 }, done: (r) => r.deeds.jobs > 0 };
goals.errands = { name: "Jack of All Trades", text: "Finish the job in every one of the five places", gives: { stubs: 250 }, done: (r, s) => placeIds.every((id) => s.jobs?.includes(id)) };
goals.stalls = { name: "Every One a Winner", text: "Win at both stalls at the Martinmas Fair in one night", gives: { keeper: "tam", stubs: 50 }, done: (r) => r.deeds.shy > 0 && r.deeds.scales > 0 };
goals.friend = { name: "Old Friends", text: "Come home with the same companion ten times", gives: { stubs: 200 }, done: (r, s) => Object.values(s.friends ?? {}).some((n) => n >= 10) };
goals.walk = { name: "Somebody to Walk With", text: "See the dawn in all five places in one night, and meet whoever is waiting on the road", gives: { coat: "before", stubs: 500 }, done: (r) => !!r.last && r.status === "won" };
goals.escort = { name: "Everybody Home", text: "See the dawn with your companion still beside you", gives: { stubs: 60 }, done: (r) => dawn(r) && !!r.pal && !["down", "lost"].includes(r.pal.state) };
goals.outwalk = { name: "Not Tonight", text: "Get away from the One Before twice in one night", gives: { stubs: 60 }, done: (r) => r.deeds.outwalked >= 2 };
goals.twobytwo = { name: "Two by Two", text: "Find all eight weapon pairs", gives: { stubs: 200 }, done: (r, s) => pairIds.every((id) => s.seen[id]) };
goals.steady = { name: "A Steady Hand", text: "Master any weapon", gives: { stubs: 150 }, done: (r, s) => Object.values(s.mastery ?? {}).some((n) => rankOf(n) === TOP) };
// The only one that Boss Night can finish, and the only place it can be finished.
goals.six = { name: "One After Another", text: "Defeat all six bosses on Boss Night", gives: { stubs: 300 }, rush: true, done: (r) => r.status === "won" };
export const goalIds = Object.keys(goals);
/** The two ways it can end at the top of the chimney, and the one that is at the end of the road. */
export const summitIds = ["lit", "out"], endingIds = [...summitIds, "met"];
/** What it takes to be shown the ladder. */
export const way = (store) => ({ dawns: oldPlaces.filter((id) => store.dawns.includes(id)).length, of: oldPlaces.length, pages: leafIds.filter((id) => store.seen[id]).length, all: leafIds.length });
export const wayUp = (store) => { const w = way(store); return w.dawns === w.of && w.pages === w.all; };
/** How far along somebody is with a keeper who has to be earned, where that can be counted. */
export const nearly = (goal, store) => (goal === "letters" ? `${lettersRead(store)} of 5` : goal === "book" ? `${leafIds.filter((id) => store.seen[id]).length} of ${leafIds.length}` : "");

/** What a save has added to the chests and the level-ups. */
export const unlocked = (done) => done.map((id) => goals[id].gives.relic ?? goals[id].gives.charm).filter(Boolean);
/** The goal that hides a relic or charm, if one does. */
export const goalFor = (id) => goalIds.find((g) => goals[g].gives.relic === id || goals[g].gives.charm === id);

/** Marks off whatever this night has finished, pays for it, and returns the ids that are new. */
export function reach(store, run) {
  if (dawn(run) && !run.rush) for (const id of risen(run)) if (placeIds.includes(id) && !store.dawns.includes(id)) store.dawns.push(id);
  const fresh = goalIds.filter((id) => !store.goals.includes(id) && !!goals[id].rush === !!run.rush && goals[id].done(run, store));
  for (const id of fresh) grant(store, id);
  return fresh;
}
/** Marks one goal as done and hands over whatever it gives. */
export function grant(store, id) {
  store.goals.push(id); store.stubs += goals[id].gives.stubs ?? 0; const who = goals[id].gives.keeper; if (who && !store.keepers.includes(who)) store.keepers.push(who); for (const [one, all] of [["pane", "panes"], ["coat", "coats"], ["trail", "trails"]]) { const it = goals[id].gives[one]; if (it && !store[all].includes(it)) store[all].push(it); }
}
export const giftName = ({ relic, charm, stubs, keeper, pane, coat, trail }) => (coat ? `${coats[coat].name}, a coat, and ${stubs} stubs` : trail ? `${trails[trail].name}, to leave behind you, and ${stubs} stubs` : pane ? `${panes[pane].name} for your lamp, and ${stubs} stubs` : keeper ? `${keepers[keeper].name}, a keeper${stubs ? `, and ${stubs} stubs` : ""}` : relic ? `${relics[relic].name}, a relic` : charm ? `${charms[charm].name}, a charm` : `${stubs} stubs`);
