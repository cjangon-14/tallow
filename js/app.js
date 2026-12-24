/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Being an app: a copy kept on the device, a place on the home screen, and new versions when they come. */
const local = ["localhost", "127.0.0.1"].includes(location.hostname);
const inApp = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

let offer = null, waiting = null, asked = false;
export const app = {
  get installed() { return inApp; },
  /** "ask" if the browser can do it, "tell" if only the person can, or null. */
  get install() { return inApp ? null : offer ? "ask" : apple ? "tell" : null; },
  get update() { return !!waiting; },
  async ask() { const o = offer; offer = null; await o?.prompt(); },
  /** The page starts again with the new version, so never do this during a night. */
  renew() { asked = true; waiting?.postMessage("go"); },
};

/** `changed` is called whenever there is something new to say. */
export async function startApp(changed) {
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); offer = e; changed(); });
  addEventListener("appinstalled", () => { offer = null; changed(); });
  // While the game is being worked on, an old copy would only get in the way. Add ?sw to try it.
  if (!("serviceWorker" in navigator) || (local && !new URLSearchParams(location.search).has("sw"))) return;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (asked) location.reload(); });
  try {
    const reg = await navigator.serviceWorker.register("sw.js");
    const ready = (w) => { if (w && navigator.serviceWorker.controller) { waiting = w; changed(); } };
    ready(reg.waiting);
    reg.addEventListener("updatefound", () => { const w = reg.installing; w?.addEventListener("statechange", () => { if (w.state === "installed") ready(w); }); });
    // An app can stay open for days.
    let looked = Date.now();
    document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - looked > 36e5) { looked = Date.now(); reg.update().catch(() => {}); } });
  } catch { /* It still works, just not without a connection. */ }
}
