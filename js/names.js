/** Names for the board. They are picked, never typed, so nobody can write anything on it that is not here. */
const FIRST = ["Widow", "Old", "Sexton", "Brother", "Sister", "Mother", "Father", "Deacon", "Pale", "Blind", "Quiet", "Last", "Little", "Cousin", "Goodwife", "Warden", "Hollow", "Drowned", "Lame", "Patient", "Verger", "Gaunt", "Weeping", "Honest"];
const LAST = ["Marrow", "Wick", "Ash", "Crowe", "Thorn", "Mould", "Sallow", "Grieve", "Pyke", "Fenn", "Rook", "Candler", "Bone", "Moth", "Yarrow", "Hemlock", "Graves", "Tarn", "Bellows", "Soot", "Lychgate", "Mourne", "Dredge", "Vesper", "Nettle", "Cinder", "Hask", "Loam", "Wren", "Pitch"];

export const isName = (s) => { const [a, b, ...rest] = String(s).split(" "); return !rest.length && FIRST.includes(a) && LAST.includes(b); };
/** Three to choose from, none of them sharing a word. */
export function someNames(random = Math.random) {
  const pull = (list) => list.splice(Math.floor(random() * list.length), 1)[0], a = [...FIRST], b = [...LAST];
  return [0, 1, 2].map(() => `${pull(a)} ${pull(b)}`);
}
