/** One-handed movement: WASD or arrows, or a stick that appears wherever you press. */
const KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const REACH = 46;

export function createInput(surface, stick, isPlaying) {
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

  function release() { id = null; sx = sy = 0; stick.hidden = true; }
  surface.addEventListener("pointerdown", (e) => {
    if (!isPlaying() || id !== null || e.button > 0) return;
    id = e.pointerId; ox = e.clientX; oy = e.clientY; sx = sy = 0;
    try { surface.setPointerCapture(id); } catch { /* a synthetic pointer cannot be captured */ }
    stick.hidden = false;
    stick.style.transform = `translate(${ox}px, ${oy}px)`;
    knob.style.transform = "";
  });
  surface.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - ox, dy = e.clientY - oy;
    const l = Math.hypot(dx, dy);
    // Drag past the rim and the stick follows, so the thumb never runs out of room.
    if (l > REACH) { ox += dx * (1 - REACH / l); oy += dy * (1 - REACH / l); dx *= REACH / l; dy *= REACH / l; stick.style.transform = `translate(${ox}px, ${oy}px)`; }
    sx = dx / REACH; sy = dy / REACH;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) surface.addEventListener(t, (e) => { if (e.pointerId === id) release(); });

  return {
    clear,
    read() {
      const now = skill; skill = false;
      let x = sx, y = sy;
      for (const k of held) { x += KEYS[k][0]; y += KEYS[k][1]; }
      return Math.hypot(x, y) < 0.12 ? { x: 0, y: 0, skill: now } : { x, y, skill: now };
    },
  };
}
