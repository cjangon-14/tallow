/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The parish box: something for the first night finished each day. Seven to a row, and a day missed costs nothing. */
export const BOXES = [40, 60, 80, 100, 120, 150, 350];
export const ROW = BOXES.length;
/** What is under the seventh, the first few times. After that there is only more money. */
export const UNDER = [{ kind: "pane", id: "tithe" }, { kind: "trail", id: "soot" }, { kind: "pane", id: "verger" }];
export const MORE = 250;
/** How long somebody has to last for a night to count, if they do not see the dawn. */
export const LONG = 180;

/** Whether there is one to open today. A clock that was once set wrong must not lock it for years. */
export const waitingToday = (box, day) => day > box.last || box.last > day + 1;
/** How many of this row are open: 0 to 6, or 7 on the day the last one was. */
export const along = (box, day) => (box.n && box.n % ROW === 0 && !waitingToday(box, day) ? ROW : box.n % ROW);
export const enough = (run) => !run.practice && (run.status === "won" || !!run.endless || run.t >= LONG);

/** Opens today's box, if the night was long enough and there is one. Pays, and says what was in it. */
export function openBox(store, run, day) {
  if (!enough(run) || !waitingToday(store.box, day)) return null;
  const at = store.box.n % ROW, row = Math.floor(store.box.n / ROW);
  store.box = { last: day, n: store.box.n + 1 };
  const under = at === ROW - 1 ? UNDER[row] ?? null : null, stubs = BOXES[at] + (at === ROW - 1 && !under ? MORE : 0);
  store.stubs += stubs;
  if (under) { const all = store[`${under.kind}s`]; if (!all.includes(under.id)) all.push(under.id); }
  return { at: at + 1, stubs, under };
}
