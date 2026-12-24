/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The parish register: everything you have met, found or stood in, and what is written beside it. */
import { evolutions } from "./engine/data.js";
import { leafIds, allLeaves, carried, LAST } from "./engine/leaves.js";
import { pairs } from "./engine/pairs.js";
import { story } from "./story.js";
import { homecomings } from "./homes.js";

export const REWARD = 3; // stubs for each new entry

const dead = {
  kneeler: "They were told that if they kept still and burned slowly, somebody would come.",
  chorister: "Eleven of them, on the choir roll. You have counted more than that.",
  snuffer: "Employed to put out the candles after evensong. Nobody told him to stop.",
  handmaid: "She had two hands when she went into service.",
  still: "The photographer asked them not to move. That was in 1871.",
  weeper: "The veil is to spare you, not her.",
  tub: "The parish was hungry that winter, and then it was not.",
  bearer: "Six men carried your grandfather. This is the one who came back.",
  wife: "She dips a wick for every child in the parish. She has never run out.",
  blister: "The doctor wrote: do not lance.",
  under: "Buried face down, so that if they dug, they would dig the wrong way. They worked it out.",
  saint: "Carved from a living model. The mason would not say which part.",
  drowned: "There is a list of who went into the water. It is shorter than the list of who came out.",
  stilt: "There are no herons in this county.",
  stoker: "He was cold once. He has made arrangements.",
  melted: "Somebody opened the mould a day too soon.",
  sweep: "They sent the small ones up first. Nobody wrote down which of them came out at the top.",
  taper: "There is a person all the way through it, like the lettering in a stick of rock.",
  usher: "He taught the little ones to sit up straight. He kept count of how many times.",
  dunce: "He was told to face the wall until he was sorry. He is not sorry.",
  cloak: "There is a name sewn into the collar, and a mitten on a string through each sleeve.",
  barker: "He was paid to shout until everybody had come in. Nobody has told him that they all have.",
  galloper: "Carved in Lynn from a single block. The teeth were added later, and not by the carver.",
  juggler: "He learned with apples, then knives, then fire. He says fire is the only one that wants to be caught.",
  verger: "He carried the iron staff in front of the coffins. When they ran out of coffins he went on walking.",
  digger: "He measures people while they are talking to him. He has never been out by more than an inch.",
  mute: "They were paid to stand at the door and look sorry. A shilling a day, and gloves.",
  dipped: "Forty coats, and between each one and the next she let them have a little rest.",
};
/** The ones that are not part of the crowd. */
const dark = {
  listener: "The organist went blind in the spring, and then he played better. He is still waiting for one wrong note.",
  tall: "The boy in the corner said that there was a tall man standing behind him. There was.",
  grip: "They were buried two deep. The ones underneath would like to change places.",
  thief: "It only wants to look at its own hands.",
};
/** What was waiting at home, the first time each of them got there. */
const homes = Object.fromEntries(Object.entries(homecomings).map(([who, h]) => [`home-${who}`, h.lines.join(" ")]));
const great = {
  deacon: "He measured himself against the door frame every Sunday. The marks go up past the lintel.",
  ferryman: "Everyone paid. Nobody was told there was no other side.",
  overseer: "His last order was to keep the fires burning at any cost. They looked around for something to burn.",
  headmaster: "He knew every child by name, and what each of them would fetch.",
  showman: "He promised that nobody would go home disappointed. Nobody has gone home.",
  render: "She only ever wanted there to be enough light for everybody.",
  morning: "Three hundred and six lamplighters. You know some of the hands.",
  before: "Its coat is the same as yours, and has been mended in the same places.",
};
const found = {
  molar: "It is not yours. You checked.", stub: "Still warm.", dirt: "From a plot with your surname on it.", heel: "The other shoe is still out there, walking.",
  gut: "The cat would like it back.", snuffbox: "It is not snuff.", thimble: "It was worn by whoever sewed the mouths shut.", splinter: "It came off the inside of the lid.",
  ear: "If you whisper to it, somebody else answers.", leech: "They only take the bad blood. They are very full.", seal: "The letter it closed was addressed to you.",
  hymn: "The numbers do not match any hymn in the book.", ring: "She was buried with it. Twice.", toe: "It points.", purse: "Somebody tried to take it with them. They got as far as the gate.",
  hook: "Stamped with the number of a stall in the market. You used to buy your meat there.", thorns: "It was made to fit a child.", tongue: "It knows a different version of events.",
  stomach: "Whoever left it here was not hungry any more.", watch: "It stopped at the moment you picked it up.", heart: "It beats a little faster when you are near.",
  drinker: "It has never once been filled.", choir: "One mouth and nine voices, and none of them belongs to it.", thumb: "Mother Render has not noticed that it is gone. She will.", robber: "It belonged to a man who could not bear to leave anything behind.",
  ledger: "Paid by the grave. The last page has your handwriting on it.", coin: "The Ferryman always gives it back. He has nowhere to spend it.", clapper: "The bell still rings without it.", ribbon: "Her father tied it straight, this time.", wick: "Plaited from hair. Somebody kept a lock of yours.", mirror: "It shows the room as it was before you came in.",
  oath: "You do not remember saying it.", caul: "You were born with it on. They told your mother it was lucky.", veil: "It is easier not to see them.", debt: "It was your father's. Now it is yours.", jaw: "It works by itself, at night.", hunger: "It was never about food.",
};
const ground = {
  yard: "Three hundred and twelve graves. The sexton's book says there should be ninety.",
  fen: "The path was marked with white posts. Somebody has been moving them.",
  works: "It closed in the spring, after the inspection. The inspector is still here.",
  school: "There are eleven coats in the cloakroom, and a twelfth peg with nothing on it.",
  fair: "It came for one week, in November. The grass under the stalls has gone on growing round the wheels.",
  road: "There are forty lamp posts on it. The last one stands outside the works gate.",
  chimney: "It was built a good deal taller than the plans, and nobody remembers adding to it.",
};

export const pages = [
  { id: "leaves", title: "Torn pages", lines: Object.fromEntries(allLeaves.map((id) => [id, story[id][1]])), count: () => "" },
  { id: "dead", title: "The congregation", lines: dead, count: (n) => `${n.toLocaleString("en")} killed` },
  { id: "great", title: "The great ones", lines: great, count: (n) => `Defeated ${n === 1 ? "once" : `${n} times`}` },
  { id: "dark", title: "What comes for the lamp", lines: dark, count: (n) => `Met ${n === 1 ? "once" : `${n} times`}` },
  { id: "homes", title: "Going in", lines: homes, count: () => "" },
  { id: "places", title: "Places", lines: ground, count: (n) => `${n} ${n === 1 ? "night" : "nights"} spent here` },
  { id: "relics", title: "Relics", lines: found, count: (n) => `Found ${n === 1 ? "once" : `${n} times`}` },
  { id: "anointed", title: "Evolved weapons", lines: Object.fromEntries(Object.entries(evolutions).map(([id, e]) => [id, e.blurb])), count: (n) => `Carried on ${n} ${n === 1 ? "night" : "nights"}` },
  { id: "pairs", title: "Weapon pairs", lines: Object.fromEntries(Object.entries(pairs).map(([id, p]) => [id, p.line])), count: (n) => `Carried on ${n} ${n === 1 ? "night" : "nights"}` },
];
export const TOTAL = pages.reduce((n, p) => n + Object.keys(p.lines).length, 0);
export const foundIn = (seen, page) => Object.keys(page.lines).filter((id) => seen[id] > 0).length;
export const foundAll = (seen) => pages.reduce((n, p) => n + foundIn(seen, p), 0);

/** Writes a night into the register and returns the ids that are new. `noted` is what this night already wrote, so it can be told twice. */
export function record(seen, run, noted = {}) {
  const fresh = [], add = (id, n = 1) => { const more = n - (noted[id] ?? 0); if (more <= 0) return; noted[id] = n; if (!seen[id]) fresh.push(id); seen[id] = (seen[id] ?? 0) + more; };
  // On Boss Night they are only passing through.
  if (!run.rush) for (const id of new Set([...(run.dawned ?? []), run.place])) add(id);
  for (const [id, n] of Object.entries(run.tally)) if (dead[id] || great[id]) add(id, n);
  for (const [id, n] of Object.entries(run.met ?? {})) if (dark[id]) add(id, n);
  if (run.indoors && homes[`home-${run.keeper}`]) add(`home-${run.keeper}`);
  for (const r of run.relics) add(r.id, r.n);
  for (const w of run.weapons) if (w.evolved) add(w.evolved);
  for (const id of run.pairs ?? []) add(id);
  for (const id of [...(run.read ?? []), ...(run.rush ? [] : run.bossKills.map(carried))]) if (allLeaves.includes(id) && !(seen[id] && !noted[id])) add(id);
  // The last one is only there to be found when the rest have been read, and the sun is up.
  if (!seen[LAST] && !run.rush && (run.status === "won" || run.endless) && leafIds.every((id) => id === LAST || seen[id])) add(LAST);
  return fresh;
}
/** Everything that can put a light out and has a page of its own. */
export const deadly = [...Object.keys(dead), ...Object.keys(great), ...Object.keys(dark)];
/** Only real entries, only whole counts. */
export function cleanSeen(raw) {
  const out = {};
  if (raw && typeof raw === "object") for (const p of pages) for (const id of Object.keys(p.lines)) if (Object.hasOwn(raw, id) && Number.isFinite(raw[id]) && raw[id] >= 1) out[id] = Math.floor(raw[id]);
  return out;
}
