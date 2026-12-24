/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * How much is drawn, and how often. None of it changes what happens in a night: as many come, and the lamp reaches as
 * far, whatever this is set to. `sharp` is a share of the screen's own sharpness, `fine` how much is drawn besides the night itself.
 */
export const STEPS = [{ sharp: 1, fine: 2 }, { sharp: 0.8, fine: 2 }, { sharp: 0.62, fine: 1 }, { sharp: 0.5, fine: 0 }];
const FIXED = { high: 0, medium: 2, low: 3 };
/** Words a setting may be, in the order a press goes through them. */
export const CHOICES = { stick: ["dynamic", "locked"], graphics: ["auto", "low", "medium", "high"], smooth: ["full", "save"] };
export const following = (key, now) => CHOICES[key][(CHOICES[key].indexOf(now) + 1) % CHOICES[key].length];

/** Dots to draw for each one on the page. A screen with few of its own cannot spare as many. */
export const dots = (own, sharp) => { const most = Math.min(own || 1, 2); return Math.max(most * sharp, Math.min(1, most) * 0.6); };

/** Whether to leave this frame out. `gap` is the least time there should be between two. A little early is near enough. */
export const skips = (since, gap) => since < gap - 3.5;

/**
 * Finds the step that keeps up with the screen, while it is left to itself. Below 60 it gives up whatever it has to.
 * Above that only a little sharpness, since the rest would be missed more than the speed. If a step down did not help,
 * the limit is somewhere else, such as a phone that is saving power, so it goes back and stays there a while.
 */
export function createPacer(start = 0) {
  let step = start, best = Infinity, sum = 0, times = [], tried = null, rest = 0, good = 0, top = 0;
  return {
    /** The step to draw at. */
    step: (graphics) => FIXED[graphics] ?? step,
    /** The time between two frames, in ms. True if the step changed. `gap` as in `skips`. */
    tell(ms, gap = 0) {
      if (ms > 200 || ms <= 0) return false;
      sum += ms; times.push(ms);
      if (sum < 2500) return false;
      const avg = sum / times.length;
      best = Math.min(best, times.sort((a, b) => a - b)[Math.floor(times.length * 0.1)]);
      sum = 0; times = [];
      // What the screen can do, as far as has been seen. Nobody needs more than 144.
      const want = Math.min(Math.max(best, gap, 6.9), 17), was = step;
      if (tried) {
        const { from, avg: before } = tried; tried = null;
        if (avg > before * 0.9) { step = from; rest = 24; good = 0; return true; }
      }
      if (rest > 0) { rest--; return false; }
      if (avg > want * 1.25 && step < (avg > 20 ? STEPS.length - 1 : 1)) {
        // It had gone back up, and that was too much.
        if (good < 0) top = step + 1;
        tried = { from: step, avg }; step++; good = 0;
      } else if (avg < want * 1.08) { if (++good >= 8 && step > top) { step--; good = -8; } }
      else good = Math.min(good, 0);
      return step !== was;
    },
    /** The screen may be a different one from now on. */
    again() { best = Infinity; sum = 0; times = []; tried = null; rest = 0; },
  };
}
/** A phone with little to work with starts lower, so that the first night does not begin badly. */
export const startAt = (memory, cores) => (memory <= 2 || cores <= 4 ? 2 : memory <= 4 ? 1 : 0);
