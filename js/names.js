/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * Names for the board: typed, or picked from the lists below. The page and the server both check them with this file,
 * and the server's answer is the one that counts. No filter catches everything, so a name can also be taken down: see the README.
 */
const FIRST = ["Widow", "Old", "Sexton", "Brother", "Sister", "Mother", "Father", "Deacon", "Pale", "Blind", "Quiet", "Last", "Little", "Cousin", "Goodwife", "Warden", "Hollow", "Drowned", "Lame", "Patient", "Verger", "Gaunt", "Weeping", "Honest"];
const LAST = ["Marrow", "Wick", "Ash", "Crowe", "Thorn", "Mould", "Sallow", "Grieve", "Pyke", "Fenn", "Rook", "Candler", "Bone", "Moth", "Yarrow", "Hemlock", "Graves", "Tarn", "Bellows", "Soot", "Lychgate", "Mourne", "Dredge", "Vesper", "Nettle", "Cinder", "Hask", "Loam", "Wren", "Pitch"];

export const LONGEST = 16;
// Words that are refused, scrambled only so that nobody has to read them here. To add one: atob, add it after a space, btoa.
const words = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))).split(" ");
/** Refused wherever they turn up in a name. */
const INSIDE = words("ZnVjayBmdWsgc2hpdCBjdW50IG5pZ2dlciBuaWdnYSBmYWdnb3QgcmV0YXJkIHdob3JlIHNsdXQgYml0Y2ggYmFzdGFyZCBkaWNraGVhZCBjb2Nrc3VjayBibG93am9iIGhhbmRqb2IgZGlsZG8gdmFnaW5hIHB1c3N5IHBvcm4gd2FuayByYXBpc3QgbW9sZXN0IHBhZWRvIGhpdGxlciBuYXppIGppenogY3Vtc2hvdCB0cmFubnkgd2V0YmFjayBtb3RoZXJmIGFzc2hvbGUgYXJzZWhvbGUgYm9sbG9jayB0d2F0IHB1dGFuZyB0YW5naW5hIGthbnRvdCBqYWtvbCBwb2twb2sgdGFyYW50YWRvIGludXRpbCBoaW5kb3QgbWllcmRhIHBlbmRlam8gY2Ficm9uIG1hcmljb24gam9kZXIgcHV0YWluIHNhbG9wZSBlbmN1bGUgc2NobGFtcGUgZm90emUgaHVyZW5zb2huIGNhenpvIHN0cm9uem8ga2lsbHlvdXJzZWxm");
/** Refused as a word, or as the whole name. Inside longer words they are usually innocent. */
const ALONE = words("YXNzIGFyc2UgY29jayBkaWNrIGN1bSBzZXggc2V4eSBhbmFsIGFudXMgdGl0IHRpdHMgYm9vYiBib29icyByYXBlIHJhcGVkIGZhZyBmYWdzIGR5a2UgaG9tbyBzcGljIGtpa2UgZ29vayBjb29uIHBha2kgbmVncm8gaG9lIHByaWNrIGt5cyBpc2lzIHRpdGUgdGFlIHBla3BlayBwYWt5dSBsZWNoZSBtZXJkZSBwdXRlIHBvcnJhIHB1dG8gY2/DsW8gY3VsbyBodHRwIGh0dHBzIHd3dyBjb20gbmV0IG9yZyBnZyBhZG1pbiBhZG1pbmlzdHJhdG9yIG1vZCBtb2RlcmF0b3Igb3duZXIgc3lzdGVtIG9mZmljaWFsIHN1cHBvcnQgc3RhZmYgdGFsbG93IG51bGwgdW5kZWZpbmVkIHB1a2UgdGl0aSBib2JvIHVsb2wgZ2FnbyBwdXRhIHZlcmdhIGNoaW5rIGJlYW5lciBwZW5pcyBra2sgc3VpY2lkZSBwZWRvIGJha2xhIGJ1cmF0IG5pZ2EgbmlnYXM=");
const LOOKS = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b" };
const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[0-9]/g, (d) => LOOKS[d] ?? "");
const once = (s) => s.replace(/(.)\1+/g, "$1");
const NARROW = INSIDE.map(once);
/** Innocent words with one of those inside them. */
const FINE = /therapist|shii?takes?|scunthorpe|cockburn/g;
function rude(name) {
  const p = plain(name), parts = p.split(/[^a-z]+/).filter(Boolean), whole = parts.join("").replace(FINE, "");
  if (INSIDE.some((w) => whole.includes(w))) return true;
  // Stretched letters. Short words would catch too much this way.
  if (once(whole) !== whole && NARROW.some((w, i) => w.length > 3 && once(whole).includes(w) && !INSIDE[i].includes("oo"))) return true;
  return [...parts, whole, ...name.toLowerCase().split(/[^a-z]+/)].some((x) => [x, x.replace(/(.)\1{2,}/g, "$1"), x.replace(/(.)\1{2,}/g, "$1$1")].some((y) => ALONE.includes(y)));
}

/** What somebody typed, without stray spaces or odd widths. */
export const tidyName = (s) => String(s ?? "").normalize("NFKC").replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();
const SHAPE = /^[A-Za-z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f0-9]+(?:[ '-][A-Za-z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f0-9]+)*$/;
const listed = (s) => { const [a, b, ...rest] = s.split(" "); return !rest.length && FIRST.includes(a) && LAST.includes(b); };
/** Why a tidied name cannot be used, in words, or an empty string if it can. */
export function whyNot(name) {
  if (listed(name)) return "";
  if (name.length < 2) return "Use at least 2 letters.";
  if (name.length > LONGEST) return `Use ${LONGEST} letters or fewer.`;
  if (!SHAPE.test(name)) return "Use letters and numbers, with single spaces, hyphens or apostrophes between them.";
  if ((name.match(/[0-9]/g) ?? []).length > 4) return "Use 4 numbers or fewer.";
  if (name.replace(/[^A-Za-z\u00c0-\u024f]/g, "").length < 2) return "Use at least 2 letters.";
  return rude(name) ? "That name cannot go on the board. Try another." : "";
}
export const isName = (s) => typeof s === "string" && tidyName(s) === s && !whyNot(s);
/** Two people can share a name, but never the number after it. */
export const withTag = (name, tag) => (tag ? `${name} #${String(tag).padStart(4, "0")}` : name);
const MARKS = ["bell", "moths", "candles", "rosary", "lens", "skull", "hook", "knife", "watch", "thimble", "spade", "eye", "coin", "ring", "mirror", "molar", "censer", "heart"];
const CLOTHS = ["#5e1f1a", "#1f4a3c", "#24406b", "#5a3a7a", "#7a5a18", "#2f5e66", "#6b2f52", "#4a5226", "#7a3f1c", "#3b3b46"];
/** The mark and cloth that go with a name and number. Always the same ones. */
export function crestOf(name, tag) {
  let h = 2166136261;
  for (const c of `${name}${tag}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return { mark: MARKS[h % MARKS.length], cloth: CLOTHS[(h >>> 9) % CLOTHS.length] };
}
/** Three to choose from, none of them sharing a word. */
export function someNames(random = Math.random) {
  const pull = (list) => list.splice(Math.floor(random() * list.length), 1)[0], a = [...FIRST], b = [...LAST];
  return [0, 1, 2].map(() => `${pull(a)} ${pull(b)}`);
}
