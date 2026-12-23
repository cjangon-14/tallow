/** Names for the board. They are picked, never typed, so nobody can write anything on it that is not here. */
const FIRST = ["Widow", "Old", "Sexton", "Brother", "Sister", "Mother", "Father", "Deacon", "Pale", "Blind", "Quiet", "Last", "Little", "Cousin", "Goodwife", "Warden", "Hollow", "Drowned", "Lame", "Patient", "Verger", "Gaunt", "Weeping", "Honest"];
const LAST = ["Marrow", "Wick", "Ash", "Crowe", "Thorn", "Mould", "Sallow", "Grieve", "Pyke", "Fenn", "Rook", "Candler", "Bone", "Moth", "Yarrow", "Hemlock", "Graves", "Tarn", "Bellows", "Soot", "Lychgate", "Mourne", "Dredge", "Vesper", "Nettle", "Cinder", "Hask", "Loam", "Wren", "Pitch"];

export const isName = (s) => { const [a, b, ...rest] = String(s).split(" "); return !rest.length && FIRST.includes(a) && LAST.includes(b); };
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
