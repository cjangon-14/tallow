/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Progress kept online for whoever asks. The six words are the only way in, and they stay on this device. */
import { BOARD } from "./board.js";

export const WORDS = `acorn adder alder altar amber anvil apron arrow ashes aspen attic autumn badger barley barn barrow basin basket beacon beech beetle bell birch bishop bitter blanket bone bonnet border bottle bramble branch brass bread briar brick bridge bridle bristle broom bucket burrow button candle canvas carpet carrow cattle cedar cellar chalk chapel chimney church cider cinder clover cobweb coffin collar copper cotton cradle crow crypt curtain dagger daisy dawn ditch donkey door dove dusk eagle ember falcon farmer feather fence fern fiddle field finger flannel flint flour flower forest fossil fox frost furnace gallow garden garlic gate ghost ginger glass glove goat goose granite grave gravel hammer harbour harvest hawk hazel heather hedge heron hollow honey hood horn hound husk iron ivory ivy jacket juniper kettle kitchen ladder lamb lantern larch lattice leather ledge lemon lichen lilac linen lizard locket lumber magpie mallet mantle maple marble marsh meadow mill mirror mist mitten monk moss moth mustard myrtle needle nettle nutmeg oak oat onion orchard otter oven owl oyster paddle parish parsley pebble pepper pewter pickle pigeon pillow pine plough plum poplar poppy porch potter prayer quarry quill rabbit rafter rain raven reed ribbon river robin rope rowan rust saddle saffron salt sand satin saucer scarf sexton shadow shawl sheep shovel shutter silver slate smoke snail sorrel sparrow spider spindle spoon stable steeple stone stork straw swallow tallow tankard teapot thatch thimble thistle thorn thunder timber tinder toad tower turnip tunnel velvet vessel vicar vinegar violet walnut weasel wheat whistle willow window winter wolf wood wool yarrow`.split(" ");
const COUNT = 6;

export const newWords = () => [...crypto.getRandomValues(new Uint32Array(COUNT))].map((n) => WORDS[n % WORDS.length]).join(" ");
/** What somebody typed, tidied, or null. Commas, capitals and dashes do not matter. */
export function readWords(text) {
  const list = String(text ?? "").toLowerCase().split(/[^a-z]+/).filter(Boolean);
  return list.length === COUNT && list.every((w) => WORDS.includes(w)) ? list.join(" ") : null;
}
/** The first word that cannot be right, to help find a slip of the pen. */
export const wrongWord = (text) => String(text ?? "").toLowerCase().split(/[^a-z]+/).filter(Boolean).find((w) => !WORDS.includes(w)) ?? null;

const keys = new Map();
/** Slow on purpose, so that nobody holding the database could work backwards to the words. */
export async function keyOf(words, salt = "tallow saves") {
  const id = `${salt}|${words}`;
  if (!keys.has(id)) {
    const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(words), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 210000 }, raw, 256);
    keys.set(id, [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join(""));
  }
  return keys.get(id);
}

async function ask(path, body) {
  const res = await fetch(BOARD + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000), credentials: "omit", referrerPolicy: "no-referrer" });
  const out = await res.json().catch(() => null);
  if (res.ok || res.status === 409) return { ...out, clash: res.status === 409 };
  throw Object.assign(new Error("cloud"), { status: res.status });
}
/** Gives { rev, at }, or { clash, rev, at, save } if something newer is already there. */
export const push = async (words, save, rev) => ask("/save", { key: await keyOf(words), save, rev });
export const pull = async (words) => ask("/load", { key: await keyOf(words) });
export const forget = async (words) => ask("/forget", { key: await keyOf(words) });
/** The end of a save changes whenever anything in it does. */
export const markOf = (save) => save.slice(save.lastIndexOf(".") + 1);
