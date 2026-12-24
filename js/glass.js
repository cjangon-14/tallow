/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * There is somebody at the window of the Chandlery, and it can be told things.
 * What it is waiting to hear is not written here, only what that turns into, so reading this gives nothing away.
 * To add to it: node scripts/glass.mjs "the words" keeper keeper
 */
import { keyOf } from "./cloud.js";
import { keepers } from "./engine/data.js";

export const answers = {
  "52abfb74db016fc9a92a2f89ac7cbb3780f6f7eee88e2e1f6bf6a47af5545b22": ["judith","yesterday"],
};
/** Capitals, spaces and punctuation do not matter. */
export const tidy = (text) => String(text ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 80);
export const heard = (text) => keyOf(tidy(text), "tallow glass");
/** Who comes in for these words: null if they mean nothing, or the keepers who were not here already. */
export async function tell(store, text, known = answers) {
  const key = tidy(text) && await heard(text);
  if (!key || !Object.hasOwn(known, key)) return null;
  const fresh = known[key].filter((id) => Object.hasOwn(keepers, id) && !store.keepers.includes(id));
  store.keepers.push(...fresh);
  return fresh;
}
