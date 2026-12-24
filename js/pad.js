/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * A controller: Xbox, PlayStation, or anything else a browser calls "standard".
 * It walks and uses the skill during a night, and moves around the menus the rest of the time.
 * The menus know nothing about it. It moves the focus and presses whatever is focused, as a keyboard would.
 */
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, RT = 7, START = 9, DIRS = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };
const DEAD = 0.22, HOLD = 380, AGAIN = 130;
/** What going back means, in order: the first of these on the screen is pressed. */
const BACK = ["resume", "answer:no", "close", "title", "settings", "later"];

/** A stick at rest is never quite at zero, so the middle counts as nothing and the rest starts from there. */
export function lean(x = 0, y = 0) {
  const l = Math.hypot(x, y);
  if (!(l > DEAD)) return { x: 0, y: 0 };
  const k = Math.min(1, (l - DEAD) / (1 - DEAD - 0.06)) / l;
  return { x: x * k, y: y * k };
}
const XBOX = { a: "A", b: "B", y: "Y", start: "Menu", mark: "A", top: "Y", side: "X" };
/**
 * What the buttons are called on the one in your hands. The browser numbers them by where they are, so `a` is always
 * the bottom one and `y` the top one, whatever is printed on them. Nintendo prints its letters the other way round.
 */
export const namesFor = (id = "") => (/045e|xbox|xinput/i.test(id) ? XBOX
  : /057e|nintendo|switch|joy-?con|^pro controller/i.test(id) ? { a: "B", b: "A", y: "X", start: "Plus", mark: "B", top: "X", side: "Y" }
  : /054c|dualsense|dualshock|playstation|wireless controller/i.test(id) ? { a: "Cross", b: "Circle", y: "Triangle", start: "Options", mark: "✕", top: "△", side: "□" } : XBOX);
/** Of some boxes, the one that is next in a direction. Straight ahead is worth more than close by. */
export function nextBox(from, boxes, [dx, dy]) {
  let best = -1, least = Infinity;
  boxes.forEach((b, i) => {
    const ahead = dx ? (dx > 0 ? b.left - from.right : from.left - b.right) : dy > 0 ? b.top - from.bottom : from.top - b.bottom;
    if (ahead < -6) return;
    const aside = dx ? Math.max(0, b.top - from.bottom, from.top - b.bottom) : Math.max(0, b.left - from.right, from.left - b.right);
    const off = dx ? Math.abs(b.top + b.bottom - from.top - from.bottom) / 2 : Math.abs(b.left + b.right - from.left - from.right) / 2;
    const cost = Math.max(0, ahead) + aside * (dx ? 6 : 2.5) + off * 0.12;
    if (cost < least) { least = cost; best = i; }
  });
  return best;
}

/** `o`: { screen, playing(), ready(), pause(), changed(names or null), gone() }. ready() says whether a press can count yet. */
export function createPad(o) {
  const { screen } = o, was = {};
  let on = false, id = "", stick = { x: 0, y: 0 }, skill = false, held = null, heldAt = 0;
  const use = (yes, pad) => { if (yes === on && (!yes || pad.id === id)) return; on = yes; id = pad?.id ?? ""; document.body.classList.toggle("pad", on); o.changed(on ? namesFor(id) : null); };
  // Whatever was touched last is what somebody is playing with.
  for (const t of ["pointerdown", "keydown"]) addEventListener(t, (e) => { if (e.isTrusted) use(false); }, true);
  addEventListener("gamepaddisconnected", (e) => { if (on && e.gamepad.id === id) { use(false); stick = { x: 0, y: 0 }; skill = false; o.gone(); } });

  const usable = () => [...screen.querySelectorAll("button, input, textarea")].filter((e) => !e.disabled && !e.hidden && e.tabIndex >= 0 && e.getClientRects().length);
  const current = () => (screen.contains(document.activeElement) && document.activeElement !== screen ? document.activeElement : null);
  const slow = matchMedia("(prefers-reduced-motion: reduce)");
  function go(dir) {
    const now = current(), all = usable().filter((e) => e !== now);
    if (now?.type === "range" && dir[0]) { now.value = Number(now.value) + dir[0] * 0.05; now.dispatchEvent(new Event("input", { bubbles: true })); return; }
    if (!now) return all[0]?.focus();
    const boxes = all.map((e) => e.getBoundingClientRect()), i = nextBox(now.getBoundingClientRect(), boxes, dir), far = innerHeight * 0.6, b = boxes[i];
    // A long page with nothing to press for a while is read a piece at a time.
    if (dir[1] && (!b || b.top > innerHeight + far * 0.4 || b.bottom < -far * 0.4)) return screen.scrollBy({ top: dir[1] * far, behavior: slow.matches ? "auto" : "smooth" });
    if (!b) return;
    all[i].focus({ preventScroll: true }); all[i].scrollIntoView({ block: b.height > innerHeight * 0.7 ? "start" : "center", behavior: slow.matches ? "auto" : "smooth" });
  }
  const push = (what) => { const b = screen.querySelector(`[data-do="${what}"]:not(:disabled)`); b?.click(); return !!b; };
  function press(n) {
    if (o.playing()) { if (n === START) o.pause(); else if (n === A || n === X || n === RT || n === RB) skill = true; return; }
    if (DIRS[n]) return go(DIRS[n]);
    if (!o.ready()) return;
    if (n === A) { const e = current() ?? screen.querySelector("[data-first]"); if (e?.matches("button")) e.click(); }
    else if (n === B) BACK.some(push);
    else if (n === START) push("resume");
    else if (n === Y) push("reroll");
    else if (n === X) push("banish");
    else if (n === LB || n === RB) { const tabs = [...screen.querySelectorAll(".tabs .tab")], i = tabs.findIndex((t) => t.getAttribute("aria-pressed") === "true"); if (i >= 0) tabs[(i + (n === RB ? 1 : -1) + tabs.length) % tabs.length].click(); }
  }
  return {
    get on() { return on; }, get names() { return namesFor(id); },
    /** Looked at once a frame, because a browser does not say when a button goes down. */
    poll(now, dt) {
      stick = { x: 0, y: 0 };
      // Somebody using a controller in another window is not talking to this one.
      if (!document.hasFocus()) return;
      const pads = [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected && p.buttons.length > 9);
      for (const p of pads) {
        const w = (was[p.index] ??= []), first = !w.length, move = lean(p.axes[0], p.axes[1]);
        const down = p.buttons.map((b) => b.pressed || b.value > 0.5), fresh = down.map((d, i) => (d && !w[i] && !first ? i : -1)).filter((i) => i >= 0);
        was[p.index] = down;
        if (fresh.length || Math.hypot(move.x, move.y) > 0.3) use(true, p);
        if (!on || p.id !== id) continue;
        for (const i of fresh) press(i);
        if (o.playing()) { stick = move; for (const i in DIRS) if (down[i]) { stick = { x: stick.x + DIRS[i][0], y: stick.y + DIRS[i][1] }; } held = null; continue; }
        // Held down, a direction repeats. The stick counts as one too, once it is well over.
        const lx = p.axes[0] ?? 0, ly = p.axes[1] ?? 0, pushed = Math.max(Math.abs(lx), Math.abs(ly)) > 0.55 ? (Math.abs(lx) > Math.abs(ly) ? (lx > 0 ? 15 : 14) : ly > 0 ? 13 : 12) : Object.keys(DIRS).find((i) => down[i]) ?? null;
        if (pushed === null) held = null;
        else if (String(pushed) !== held) { if (!fresh.includes(Number(pushed))) go(DIRS[pushed]); held = String(pushed); heldAt = now + HOLD; }
        else if (now > heldAt) { go(DIRS[pushed]); heldAt = now + AGAIN; }
        const look = lean(p.axes[2], p.axes[3]); if (look.y) screen.scrollTop += look.y * 1100 * dt;
      }
    },
    read() { const s = skill; skill = false; return { ...stick, skill: s }; },
    clear() { skill = false; held = null; },
    rumble(ms) {
      if (!on) return;
      const p = [...(navigator.getGamepads?.() ?? [])].find((q) => q?.id === id), long = Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms;
      p?.vibrationActuator?.playEffect?.("dual-rumble", { duration: Math.min(400, 60 + long), strongMagnitude: Math.min(0.8, 0.15 + long / 260), weakMagnitude: 0.35 })?.catch?.(() => {});
    },
  };
}
