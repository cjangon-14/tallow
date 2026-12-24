/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** One-handed movement: WASD or arrows, or a stick for the thumb.
 * The stick is dynamic (appears wherever you press, and follows) or locked (always in the same corner). */
const KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const REACH = 46;

export function createInput(surface, stick, isPlaying, settings) {
  const coarse = matchMedia("(pointer: coarse)"), locked = () => settings.stick === "locked" && coarse.matches;
  /** Where a locked stick sits: clear of the weapons below it, on the side the thumb is. */
  const corner = () => { const low = innerHeight < 500; return [settings.lefty ? innerWidth - (low ? 104 : 88) : low ? 104 : 88, innerHeight - (low ? 118 : 168)]; };
  const held = new Set();
  let skill = false;
  const button = document.getElementById("skill");
  let id = null, ox = 0, oy = 0, sx = 0, sy = 0;
  const knob = stick.firstElementChild;

  addEventListener("keydown", (e) => { if (KEYS[e.code]) { held.add(e.code); if (isPlaying()) e.preventDefault(); } });
  addEventListener("keydown", (e) => { if ((e.code === "Space" || e.code === "KeyE") && isPlaying()) { e.preventDefault(); if (!e.repeat) skill = true; } });
  button.addEventListener("pointerdown", (e) => { e.preventDefault(); if (isPlaying()) skill = true; });
  // For anything that presses buttons without a pointer.
  button.addEventListener("click", (e) => { if (e.detail === 0 && isPlaying()) skill = true; });
  addEventListener("keyup", (e) => held.delete(e.code));
  const clear = () => { skill = false; held.clear(); release(); };
  addEventListener("blur", clear);

  const place = () => { stick.style.transform = `translate(${ox}px, ${oy}px)`; };
  function release() { id = null; sx = sy = 0; stick.hidden = true; knob.style.transform = ""; stick.classList.remove("held"); }
  /** A locked stick waits in its corner, so that a thumb can find it without looking. */
  function rest() {
    if (id !== null) return;
    if (!locked()) { stick.hidden = true; return; }
    [ox, oy] = corner(); place(); stick.hidden = false;
  }
  addEventListener("resize", () => { if (!stick.hidden) { release(); if (isPlaying()) rest(); } });
  function lean(x, y) {
    let dx = x - ox, dy = y - oy;
    const l = Math.hypot(dx, dy);
    if (l > REACH) {
      // Dynamic: drag past the rim and the stick follows, so the thumb never runs out of room.
      if (!locked()) { ox += dx * (1 - REACH / l); oy += dy * (1 - REACH / l); place(); }
      dx *= REACH / l; dy *= REACH / l;
    }
    sx = dx / REACH; sy = dy / REACH;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  surface.addEventListener("pointerdown", (e) => {
    if (!isPlaying() || id !== null || e.button > 0) return;
    const fixed = locked() && e.pointerType !== "mouse";
    // Generous, because nobody looks at their thumb.
    if (fixed) { [ox, oy] = corner(); if (Math.hypot(e.clientX - ox, e.clientY - oy) > 125) return; } else { ox = e.clientX; oy = e.clientY; }
    id = e.pointerId; sx = sy = 0;
    try { surface.setPointerCapture(id); } catch { /* a synthetic pointer cannot be captured */ }
    stick.hidden = false; stick.classList.add("held"); place(); knob.style.transform = "";
    if (fixed) lean(e.clientX, e.clientY);
  });
  surface.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    lean(e.clientX, e.clientY);
  });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) surface.addEventListener(t, (e) => { if (e.pointerId === id) { release(); if (isPlaying()) rest(); } });

  return {
    clear, rest,
    read() {
      const now = skill; skill = false;
      let x = sx, y = sy;
      for (const k of held) { x += KEYS[k][0]; y += KEYS[k][1]; }
      return Math.hypot(x, y) < 0.12 ? { x: 0, y: 0, skill: now } : { x, y, skill: now };
    },
  };
}
