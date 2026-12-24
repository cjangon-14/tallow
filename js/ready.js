/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * The website draws every picture itself, so there is nothing to download. The app comes with the same
 * pictures already drawn, since a phone is slow at it, and leaves them in `tallowArt` before the game starts.
 */
export const ready = globalThis.tallowArt ?? null;
/** The group of pictures called `name`, or the same thing drawn now. */
export const have = (name, draw) => ready?.take(name, draw) ?? draw();
/** The same for something that can wait: `then` gets it now if it was drawn now, or as soon as it has been opened. */
export const later = (name, draw, then) => (ready?.later ? ready.later(name, draw, then) : then(have(name, draw)));

let waiting = false;
/** Does `then` once those groups are there, which is straight away unless they have to be fetched first. */
export function once(names, then) {
  if (waiting) return;
  const coming = ready?.bring(names);
  if (!coming) return then();
  waiting = true; document.body.classList.add("waiting");
  // One that could not be fetched is drawn instead.
  coming.catch(() => {}).then(() => { waiting = false; document.body.classList.remove("waiting"); then(); });
}
