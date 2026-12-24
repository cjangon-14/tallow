/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/**
 * All sound is synthesised here with the Web Audio API: no samples, no downloads.
 * It should sound like wood, wax, bone and bells: low and warm. Bare noise reads as static, so it is kept dark and quiet.
 * Ambience follows the director's tension; cues are panned to where they come from.
 */
import { boons } from "./engine/boons.js";
import { cookAll, cookOne, soundIds, climb, marks } from "./impacts.js";

/** How loud the mood is next to the fighting. Set by measuring both, not by ear. */
const MOOD = 0.62;
/** How much louder the whole mix is made at the very end, and the most that can ever come out, where 1 is everything the speaker has. */
const LOUD = { phone: 1.05, computer: 0.7 }, TOP = 0.8, BEND = 0.5;
const rnd = (a, b) => a + Math.random() * (b - a);

export function createAudio(settings) {
  // A phone has a speaker the size of a fingernail and a slower processor, so it gets less bass, a smaller room and fewer sounds at once.
  const phone = matchMedia("(pointer: coarse)").matches, MANY = phone ? 26 : 90;
  let voices = 0;
  const count = (node) => { voices++; node.onended = () => { voices--; }; };
  let ctx = null, master, amb, mood, duck, sfx, made, wet, noiseBuf, darkBuf, drone, wind, dread, choirGain, ring;
  let beat = 0, breath = 6, hymn = 14, place = 5, hushT = 0, tension = 0, lastAt = {}, row = { drip: 0, dripAt: -9, kill: 0, killAt: -9 };

  /** Pass an OfflineAudioContext to measure the mix without speakers. */
  const RATE = 48000;
  let early = null;
  function noises(at) {
    const len = at.sampleRate * 3, noiseBuf = at.createBuffer(1, len, at.sampleRate), n = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) n[i] = Math.random() * 2 - 1;
    // The same noise with the sizzle taken out, for everything that is struck, thrown or burning.
    const darkBuf = at.createBuffer(1, len, at.sampleRate), d = darkBuf.getChannelData(0);
    for (let i = 0, a = 0, b = 0; i < len; i++) { a += (n[i] - a) * 0.2; b += (a - b) * 0.45; d[i] = b * 2.6; }
    return { noiseBuf, darkBuf };
  }
  const makeSounds = (at) => ({ ...noises(at), made: cookAll(at) });
  /** Works the sounds out a few at a time while somebody is reading, so that the first press does not have to wait for them. */
  function prepare() {
    if (ctx || early || typeof AudioBuffer === "undefined") return;
    const at = { sampleRate: RATE, createBuffer: (numberOfChannels, length, sampleRate) => new AudioBuffer({ numberOfChannels, length, sampleRate }) }, mine = (early = { made: {} }), left = [...soundIds];
    const next = () => { if (early !== mine) return; if (!mine.noiseBuf) Object.assign(mine, noises(at)); else if (left.length) { const id = left.pop(); mine.made[id] = cookOne(at, id); } else { mine.done = true; return; } setTimeout(next, 16); };
    setTimeout(next, 60);
  }

  function start(context) {
    if (ctx) { if (ctx.state === "suspended") ctx.resume?.(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!context && !Ctx) return;
    // Phones that are asked for the quickest sound cannot always keep up, and the gaps crackle. A few hundredths of a second are not noticed.
    ctx = context || new Ctx({ latencyHint: phone ? 0.06 : "interactive" });
    // Ready beforehand, if there was time and this device plays at the usual rate.
    const got = early?.done && ctx.sampleRate === RATE ? early : makeSounds(ctx); early = null;
    ({ noiseBuf, darkBuf, made } = got);

    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -17; limit.knee.value = 8; limit.ratio.value = 14; limit.attack.value = 0.004; limit.release.value = 0.3;
    // The limiter lets the first instant of a loud sound through, so round that off too. Nothing ever leaves here above TOP,
    // however much is going on, so a small speaker is never pushed past what it can do. Under BEND it is not touched at all.
    const half = ctx.createGain(), round = ctx.createWaveShaper();
    half.gain.value = LOUD[phone ? "phone" : "computer"] / 4;
    round.curve = Float32Array.from({ length: 4097 }, (_, i) => { const v = (i / 2048 - 1) * 4, a = Math.abs(v); return Math.sign(v) * (a < BEND ? a : BEND + (TOP - BEND) * Math.tanh((a - BEND) / (TOP - BEND))); });
    // Phone speakers cannot play what is under this. They only rattle.
    const floor = filter("highpass", phone ? 200 : 45, 0.7);
    // What they can play, they are given a little more of.
    const mid = filter("peaking", 1300, 0.7); mid.gain.value = phone ? 4 : 0;
    master = ctx.createGain(); master.connect(floor); floor.connect(mid); mid.connect(limit); limit.connect(half); half.connect(round); round.connect(ctx.destination);
    // Everything that is mood goes through one door, which closes a little whenever something lands.
    duck = ctx.createGain(); duck.connect(master);
    amb = ctx.createGain(); amb.connect(duck);
    mood = ctx.createGain(); mood.connect(duck);
    sfx = ctx.createGain();
    const warm = filter("highshelf", 2400), top = filter("lowpass", 6500, 0.5); warm.gain.value = phone ? -4 : -7; sfx.connect(warm); warm.connect(top); top.connect(master);

    // A cold stone room.
    wet = ctx.createGain(); wet.gain.value = 0.55;
    if (phone) {
      // Two walls answering each other. A tenth of the work of a real room, and all that a small speaker shows of one.
      const dull = filter("lowpass", 1500, 0.5), send = ctx.createGain(); send.gain.value = 0.4; wet.connect(dull); dull.connect(send); send.connect(master);
      for (const [far, back] of [[0.067, 0.42], [0.109, 0.36]]) { const wall = ctx.createDelay(0.2), again = ctx.createGain(); wall.delayTime.value = far; again.gain.value = back; dull.connect(wall); wall.connect(again); again.connect(wall); again.connect(send); }
    } else {
      const ir = ctx.createBuffer(2, ctx.sampleRate * 2.8, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const k = i / d.length; lp += ((Math.random() * 2 - 1) - lp) * (0.55 - k * 0.45); d[i] = lp * Math.pow(1 - k, 2.6); } }
      const conv = ctx.createConvolver(); conv.buffer = ir; wet.connect(conv); conv.connect(master);
    }

    drone = bus(0.0); wind = bus(0.0); dread = bus(0.0); choirGain = bus(2.2);
    // Most of the mood is lower than a phone can play, so there it has three higher voices as well.
    const lp = filter("lowpass", phone ? 330 : 190, 2); lp.connect(drone);
    for (const [f, g, type] of [[41.2, 0.5, "sawtooth"], [43.4, 0.42, "sawtooth"], [61.9, 0.25, "sawtooth"], [82.1, 0.16, "triangle"], [116.8, 0.09, "sawtooth"], ...(phone ? [[207.7, 0.3, "triangle"], [246.9, 0.24, "triangle"], [293.7, 0.12, "triangle"]] : [])]) osc(type, f, g, lp);
    lfo(0.07, 80, lp.frequency); lfo(0.11, 0.05, drone.gain);
    const w = loopNoise(), bp = filter("bandpass", 420, 1.6); w.connect(bp); bp.connect(wind);
    lfo(0.09, 230, bp.frequency); lfo(0.053, 0.02, wind.gain);
    // Four notes that should not be next to each other.
    const trem = ctx.createGain(); trem.gain.value = 0.7; trem.connect(dread); lfo(5.3, 0.3, trem.gain);
    for (const f of [349.2, 370, 523.3, 554.4, 739.9]) osc("sine", f * rnd(0.996, 1.004), 0.16, trem);
    ring = bus(0); osc("sine", 3150, 1, ring);
    mix();
  }

  const bus = (v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(amb); return g; };
  const filter = (type, f, q = 1) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; for (const k of ["frequency", "Q", "gain", "detune"]) x[k].automationRate = "k-rate"; return x; };
  function osc(type, f, g, to) { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.value = f; v.gain.value = g; o.connect(v); v.connect(to); o.start(); return o; }
  function lfo(f, depth, param) { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.value = f; v.gain.value = depth; o.connect(v); v.connect(param); o.start(); }
  function loopNoise() { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(); return s; }

  function mix() {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(settings.volume * (phone ? 0.75 : 0.9), t, 0.05);
    amb.gain.setTargetAtTime(settings.ambience * MOOD * (phone ? 1.1 : 1), t, 0.05);
    mood.gain.setTargetAtTime(settings.ambience * 1.1, t, 0.05);
    sfx.gain.setTargetAtTime(settings.effects * 1.4, t, 0.05);
  }

  /* One-shots ------------------------------------------------------------- */
  function out(pan, send, to = sfx) {
    const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan || 0)); p.connect(to);
    if (send) { const s = ctx.createGain(); s.gain.value = send * settings.effects; p.connect(s); s.connect(wet); }
    return p;
  }
  /** One of the recordings. No two in a row are quite the same. */
  function strikeOf(id, { gain = 0.5, rate = 1, pan = 0, send = 0, vary = 0.07 } = {}) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), takes = made[id];
    s.buffer = takes[Math.floor(Math.random() * takes.length)]; s.playbackRate.value = rate * rnd(1 - vary, 1 + vary); g.gain.value = gain;
    s.connect(g); g.connect(out(pan, send)); count(s); s.start();
  }
  /** The mood steps back for a moment. */
  function dip(deep, back) { const t = ctx.currentTime, to = 1 - (1 - deep) * 0.4; duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(to, t, 0.012); duck.gain.setTargetAtTime(1, t + 0.07, back); }
  function env(g, t, peak, a, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  function tone({ type = "sine", f, to = f, dur = 0.3, gain = 0.2, a = 0.005, pan = 0, send = 0, at = 0, bus: b = sfx }) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    env(g, t, gain, a, dur); o.connect(g); g.connect(out(pan, send, b)); count(o); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss({ kind = "bandpass", f = 1000, to = f, q = 1, dur = 0.2, gain = 0.2, a = 0.004, pan = 0, send = 0, at = 0, bus: b = sfx }) {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), x = filter(kind, f, q), g = ctx.createGain();
    s.buffer = darkBuf; x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    env(g, t, gain, a, dur); s.connect(x); x.connect(g); g.connect(out(pan, send, b)); count(s); s.start(t, Math.random() * 1.5, dur + 0.05);
  }
  // The small sounds of a crowd wait their turn. The ones that matter do not come through here.
  const every = (name, gap) => { const t = ctx.currentTime; if (t - (lastAt[name] ?? -9) < gap || voices > MANY) return false; lastAt[name] = t; return true; };

  /** Speech with the voice taken out: noise through two moving formants, in syllables. */
  function whisper(pan, dur = 2.1, gain = 1.6) {
    const t = ctx.currentTime, s = ctx.createBufferSource(), a = filter("bandpass", 1500, 5), b = filter("bandpass", 2900, 7), g = ctx.createGain(), p = out(pan, 0.5);
    s.buffer = noiseBuf; s.loop = true; s.connect(a); s.connect(b); a.connect(g); b.connect(g); g.connect(p);
    g.gain.setValueAtTime(0.0001, t);
    for (let k = 0.05; k < dur - 0.15;) {
      const d = rnd(0.07, 0.2), v = gain * rnd(0.4, 1) * Math.sin((k / dur) * Math.PI);
      a.frequency.setTargetAtTime(rnd(700, 2100), t + k, 0.02); b.frequency.setTargetAtTime(rnd(2300, 3700), t + k, 0.02);
      g.gain.linearRampToValueAtTime(v, t + k + d * 0.35); g.gain.linearRampToValueAtTime(v * 0.08, t + k + d);
      k += d + (Math.random() < 0.2 ? 0.16 : 0.01);
    }
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    p.pan.linearRampToValueAtTime(Math.max(-1, Math.min(1, pan * 0.35)), t + dur);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  /** A few voices holding a hymn they no longer know. */
  function sing(notes, each = 2.4, gain = 0.05, bend = 1) {
    notes.forEach((f, i) => {
      for (const det of [0.992, 1, 1.011]) {
        const t = ctx.currentTime + i * each, o = ctx.createOscillator(), a = filter("bandpass", 640, 5), b = filter("bandpass", 1080, 7), g = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain();
        o.type = "sawtooth"; o.frequency.setValueAtTime(f * det, t); o.frequency.linearRampToValueAtTime(f * det * bend, t + each * 1.3);
        v.frequency.value = rnd(4.2, 5.6); vg.gain.value = f * 0.009; v.connect(vg); vg.connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + each * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + each * 1.35);
        o.connect(a); o.connect(b); a.connect(g); b.connect(g); g.connect(choirGain); const s = ctx.createGain(); s.gain.value = 0.5 * settings.ambience; g.connect(s); s.connect(wet);
        o.start(t); v.start(t); o.stop(t + each * 1.4); v.stop(t + each * 1.4);
      }
    });
  }
  const bell = (f, gain, dur = 3.2, pan = 0, at = 0) => [[1, 1], [2.02, 0.5], [2.41, 0.42], [3.03, 0.25], [0.5, 0.5], [4.2, 0.16]].slice(0, phone ? 5 : 6).forEach(([m, g]) => tone({ f: f * m, dur: dur / Math.sqrt(m), gain: gain * g, a: 0.003, pan, send: 0.4, at }));
  const thud = (gain, pan = 0, at = 0) => { tone({ f: 120, to: 42, dur: 0.24, gain, pan, send: 0.5, at }); hiss({ kind: "lowpass", f: 900, to: 160, dur: 0.12, gain: gain * 0.7, pan, send: 0.4, at }); };
  function shriek(gain, dur) {
    for (let i = 0; i < 7; i++) { const f = 520 * Math.pow(1.0595, i * 1.5) * rnd(0.98, 1.02); tone({ type: "sawtooth", f, to: f * rnd(1.5, 2.1), dur: dur * rnd(0.8, 1.1), gain: gain * 0.16, a: 0.012, pan: rnd(-0.8, 0.8), send: 0.5 }); }
    hiss({ f: 1800, to: 3400, q: 0.8, dur, gain: gain * 0.6, a: 0.01, send: 0.5 }); tone({ f: 70, to: 32, dur: dur * 1.2, gain: gain * 0.9, a: 0.004 });
  }

  const sounds = {
    hit: (e, pan) => {
      if (e.crit && every("crit", 0.09)) { strikeOf("crit", { gain: 0.24, pan }); dip(0.55, 0.2); }
      else if (every("hit", 0.06)) { strikeOf("hit", { gain: 0.15, pan, vary: 0.13 }); dip(0.7, 0.16); }
    },
    die: (e, pan) => { if (e.boss) { shriek(0.7, 2.2); strikeOf("heavy", { gain: 0.9, send: 0.4 }); dip(0.15, 0.9); return; }
      const t = ctx.currentTime; row.kill = t - row.killAt < 1.6 ? row.kill + 1 : 1; row.killAt = t;
      // Marked rather than counted out loud: a deep bell that climbs each time.
      if (marks(row.kill)) { const n = row.kill < 100 ? [10, 25, 50].indexOf(row.kill) : Math.min(6, 2 + row.kill / 100); bell(131 * climb(n), 0.13, 1.6); strikeOf("heavy", { gain: 0.3, rate: 1.5 }); dip(0.35, 0.4); }
      if (every("die", 0.055)) { strikeOf("kill", { gain: 0.21, pan, rate: 1 + Math.min(row.kill, 40) * 0.004, vary: 0.1 }); dip(0.5, 0.22); if (Math.random() < 0.13) tone({ type: "sawtooth", f: rnd(170, 260), to: rnd(80, 120), dur: 0.36, gain: 0.03, a: 0.04, pan, send: 0.7 }); } },
    throw: () => every("throw", 0.12) && hiss({ f: 900, to: 420, q: 1.4, dur: 0.14, gain: 0.3 }),
    nails: () => every("nails", 0.12) && [0, 0.025].forEach((at) => tone({ type: "triangle", f: rnd(2100, 2700), to: 1500, dur: 0.08, gain: 0.035, at })),
    // The late ones. Iron that does not give, a mace going up, a spade going in, and earth that is about to.
    clank: (e, pan) => every("clank", 0.16) && [523, 811, 1190].forEach((f, i) => tone({ type: "triangle", f: f * rnd(0.96, 1.04), to: f * 0.97, dur: 0.22 - i * 0.05, gain: 0.05 - i * 0.012, a: 0.003, pan, send: 0.3 })),
    hoist: (e, pan) => { if (every("hoist", 0.25)) { [0, 0.16, 0.33].forEach((at) => tone({ type: "sawtooth", f: 74 + at * 60, to: 92 + at * 80, dur: 0.24, gain: 0.07, a: 0.06, at, pan, send: 0.3 })); bell(98, 0.06, 1.6, pan, 0.2); } },
    spade: (e, pan) => every("spade", 0.2) && [0, 0.3].forEach((at) => { hiss({ f: 900, to: 320, q: 1.4, dur: 0.22, gain: 0.3, a: 0.03, at, pan }); tone({ type: "triangle", f: 480, to: 390, dur: 0.12, gain: 0.05, at, pan }); }),
    digs: () => { hiss({ kind: "lowpass", f: 150, to: 420, dur: 1.4, gain: 0.3, a: 0.9 }); tone({ f: 48, to: 70, dur: 1.4, gain: 0.18, a: 0.8 }); },
    // Four stitches, one after another, and something small dropped on the floor.
    unpicked: () => { [0, 0.12, 0.23, 0.33].forEach((at) => hiss({ f: 1900, to: 1200, q: 5, dur: 0.06, gain: 0.4, a: 0.004, at })); hiss({ kind: "lowpass", f: 900, to: 300, dur: 0.3, gain: 0.2, a: 0.06, at: 0.42 }); tone({ type: "triangle", f: 390, to: 210, dur: 0.14, gain: 0.14, at: 0.7 }); },
    swing: () => every("swing", 0.1) && hiss({ f: 340, to: 1300, q: 1.1, dur: 0.2, gain: 0.24, a: 0.05 }),
    toll: (e) => every("toll", 0.2) && bell(e.big ? 98 : 262, e.big ? 0.2 : 0.075, e.big ? 3.6 : 1.7),
    salt: () => every("salt", 0.2) && hiss({ kind: "highpass", f: 4200, dur: 0.26, gain: 0.045, a: 0.03 }),
    birds: () => every("birds", 0.18) && [0, 0.045, 0.1].forEach((at) => hiss({ f: rnd(700, 1000), q: 1.6, dur: 0.05, gain: 0.16, at, pan: rnd(-0.3, 0.3) })),
    moths: () => every("moths", 0.4) && [0, 0.05, 0.1, 0.15, 0.2].forEach((at) => hiss({ f: 2400, q: 3, dur: 0.04, gain: 0.05, at, pan: rnd(-0.4, 0.4) })),
    burst: (e, pan) => { if (every("burst", 0.08)) { strikeOf("hit", { gain: 0.16, rate: 0.7, pan }); hiss({ kind: "lowpass", f: 2200, to: 170, dur: 0.3, gain: 0.17, pan }); } },
    take: (e) => {
      if (e.kind === "tallow") {
        if (!every("tallow", 0.05)) return;
        const t = ctx.currentTime; row.drip = t - row.dripAt < 0.7 ? row.drip + 1 : 0; row.dripAt = t;
        // Climbs while they keep coming, and gets out of the way when there are a great many.
        return strikeOf("drip", { gain: 0.13 / (1 + Math.max(0, row.drip - 10) * 0.05), rate: climb(row.drip), vary: 0.004 });
      }
      if (e.kind === "leaf") { [0, 0.07, 0.16].forEach((at) => hiss({ kind: "highpass", f: 2600, to: 5200, dur: 0.09, gain: 0.3, a: 0.02, at })); bell(294, 0.06, 1.6); }
      else if (boons[e.kind]) { thud(0.28, 0, 0.14); [0, 0.08, 0.17].forEach((at, i) => tone({ type: "triangle", f: [262, 330, 392][i], to: [262, 330, 392][i], dur: 0.42, gain: 0.13, a: 0.015, at, send: 0.4 })); bell(523, 0.06, 1.8, 0, 0.2); }
      else if (e.kind === "oil") { hiss({ kind: "lowpass", f: 400, to: 1700, dur: 0.7, gain: 0.2, a: 0.25 }); } else if (e.kind !== "reliquary") [0, 0.09, 0.2].forEach((at) => tone({ f: 330 - at * 500, to: 200, dur: 0.12, gain: 0.12, at }));
    },
    hurt: () => { strikeOf("heavy", { gain: 0.5, rate: 1.7 }); dip(0.35, 0.35); hiss({ f: 1300, to: 500, q: 2, dur: 0.22, gain: 0.17 }); },
    snuff: () => { hiss({ f: 1500, to: 500, q: 0.8, dur: 0.5, gain: 0.3, a: 0.02, send: 0.3 }); },
    crouch: (e, pan) => every("crouch", 0.25) && [0, 0.06, 0.11, 0.19, 0.24].forEach((at) => hiss({ f: rnd(900, 2300), q: 9, dur: 0.035, gain: 0.6, at, pan, send: 0.3 })),
    spit: (e, pan) => every("spit", 0.2) && tone({ type: "sawtooth", f: 190, to: 95, dur: 0.24, gain: 0.05, pan, send: 0.5 }),
    pop: (e, pan) => { if (every("pop", 0.07)) { hiss({ kind: "lowpass", f: 1300, to: 120, dur: 0.32, gain: 0.32, pan, send: 0.2 }); strikeOf("kill", { gain: 0.4, rate: 0.72, pan }); dip(0.45, 0.25); } },
    swell: (e, pan) => every("swell", 0.2) && tone({ type: "sawtooth", f: 90, to: 260, dur: 0.75, gain: 0.045, a: 0.4, pan, send: 0.3 }),
    beckon: (e, pan) => { if (every("beckon", 0.5)) { tone({ f: 311, to: 294, dur: 1.2, gain: 0.06, a: 0.4, pan, send: 0.9 }); tone({ f: 370, to: 349, dur: 1.2, gain: 0.045, a: 0.5, pan, send: 0.9 }); } },
    raise: (e, pan) => every("raise", 0.12) && hiss({ kind: "lowpass", f: 300, to: 900, dur: 0.4, gain: 0.16, a: 0.2, pan }),
    dig: (e, pan) => every("dig", 0.2) && [0, 0.12, 0.26, 0.38, 0.52].forEach((at) => hiss({ kind: "lowpass", f: rnd(240, 420), to: 110, dur: 0.12, gain: 0.32, at, pan })),
    erupt: (e, pan) => every("erupt", 0.1) && thud(0.6, pan),
    hooks: () => every("hooks", 0.2) && [0, 0.05, 0.1, 0.16].forEach((at) => tone({ type: "triangle", f: rnd(620, 900), to: 420, dur: 0.07, gain: 0.035, at })),
    thud: (e, pan) => { if (every("slam", 0.12)) { thud(0.4, pan); strikeOf("kill", { gain: 0.2, rate: 0.7, pan }); } },
    reach: () => every("reach", 0.3) && hiss({ kind: "lowpass", f: 180, to: 620, dur: 0.38, gain: 0.2, a: 0.2, send: 0.3 }),
    grab: (e, pan) => every("grab", 0.12) && hiss({ kind: "lowpass", f: 700, to: 140, dur: 0.2, gain: 0.2, pan }),
    wheel: () => every("wheel", 0.5) && [0, 0.14, 0.27, 0.39, 0.5].forEach((at) => hiss({ kind: "lowpass", f: rnd(200, 300), to: 100, dur: 0.12, gain: 0.24, at })),
    bolt: (e, pan) => { if (every("bolt", 0.12)) { hiss({ kind: "lowpass", f: 1500, to: 130, dur: 0.45, gain: 0.2, pan, send: 0.4 }); thud(0.24, pan); } },
    saltburst: (e, pan) => every("saltburst", 0.15) && hiss({ kind: "lowpass", f: 1900, to: 300, dur: 0.2, gain: 0.14, pan }),
    fling: () => every("fling", 0.2) && [0, 0.05, 0.11].forEach((at) => tone({ type: "triangle", f: rnd(1300, 1900), to: 900, dur: 0.06, gain: 0.03, at })),
    settrap: () => every("settrap", 0.3) && tone({ type: "square", f: 640, to: 420, dur: 0.04, gain: 0.025 }),
    jaws: (e, pan) => { if (every("jaws", 0.09)) { tone({ type: "square", f: 880, to: 260, dur: 0.07, gain: 0.07, pan, send: 0.3 }); hiss({ f: 2600, to: 900, q: 3, dur: 0.09, gain: 0.25, pan }); strikeOf("crit", { gain: 0.24, rate: 0.85, pan }); } },
    stitch: () => every("stitch", 0.12) && [0, 0.03, 0.06].forEach((at) => tone({ type: "triangle", f: 700 + at * 7000, to: 520, dur: 0.05, gain: 0.03, at })),
    breath: (e, pan) => every("breath", 0.09) && hiss({ kind: "lowpass", f: 500, to: 1900, dur: 0.34, gain: 0.2, a: 0.05, pan, send: 0.2 }),
    snap: (e, pan) => every("snap", 0.09) && [0, 0.03].forEach((at) => hiss({ f: rnd(1500, 2300), q: 6, dur: 0.03, gain: 0.4, at, pan })),
    clamp: (e, pan) => every("clamp", 0.12) && bell(rnd(168, 180), 0.12, 0.9, pan),
    heave: (e, pan) => every("heave", 0.3) && tone({ type: "sawtooth", f: 62, to: 118, dur: 0.85, gain: 0.09, a: 0.5, pan, send: 0.4 }),
    slam: (e, pan) => { if (every("slam", 0.1)) { strikeOf("heavy", { gain: 0.85, pan, send: 0.3 }); dip(0.3, 0.5); hiss({ kind: "lowpass", f: 420, to: 90, dur: 0.4, gain: 0.3, pan, send: 0.3 }); } },
    weep: (e, pan) => every("weep", 0.3) && tone({ f: rnd(420, 470), to: 330, dur: 0.6, gain: 0.035, a: 0.2, pan, send: 0.8 }),
    level: () => { dip(0.2, 1.1); strikeOf("heavy", { gain: 0.22, rate: 1.25, send: 0.2 }); [196, 233, 294, 392].forEach((f, i) => bell(f, 0.045, 1.6, 0, i * 0.075)); },
    evolve: () => { dip(0.1, 1.6); strikeOf("heavy", { gain: 0.85, send: 0.5 }); [392, 466, 587, 784].forEach((f, i) => bell(f, 0.07, 2.6, 0, 0.12 + i * 0.1)); bell(98, 0.2, 4); sing([233, 277, 349], 0.7, 0.07); },
    reliquary: () => { hiss({ f: 500, to: 180, q: 7, dur: 0.8, gain: 0.7, a: 0.2, send: 0.5 }); bell(147, 0.2, 2.4); strikeOf("heavy", { gain: 0.4, rate: 1.6 }); },
    vent: (e, pan) => { if (every("vent", 0.12)) { const far = Math.min(1, Math.abs(pan) / 2); hiss({ kind: "lowpass", f: 260, to: 1500, dur: 1.3, gain: 0.34 * (1 - far * 0.7), a: 0.12, pan, send: 0.3 }); tone({ f: 70, to: 44, dur: 0.7, gain: 0.24 * (1 - far * 0.7), pan }); } },
    wade: () => every("wade", 0.4) && [0, 0.13].forEach((at) => hiss({ kind: "lowpass", f: 900, to: 260, dur: 0.24, gain: 0.26, a: 0.03, at })),
    grind: (e, pan) => every("grind", 0.3) && hiss({ kind: "lowpass", f: 180, to: 420, dur: 1, gain: 0.42, a: 0.5, pan, send: 0.4 }),
    grab: (e, pan) => every("grab", 0.12) && hiss({ kind: "lowpass", f: 1100, to: 240, dur: 0.28, gain: 0.3, a: 0.02, pan, send: 0.3 }),
    stab: (e, pan) => { if (every("stab", 0.1)) { hiss({ f: 1800, to: 700, q: 3, dur: 0.1, gain: 0.35, pan }); tone({ type: "triangle", f: 1300, to: 500, dur: 0.07, gain: 0.07, pan }); } },
    splat: (e, pan) => every("splat", 0.1) && hiss({ kind: "lowpass", f: 620, to: 130, dur: 0.3, gain: 0.32, pan }),
    // A box in the dark, with something loose in it.
    box: (e) => [0, 0.09, 0.2, 0.62, 0.7, 0.83].forEach((at) => { const pan = Math.cos(e.a) * 0.95; hiss({ f: rnd(700, 1500), q: 7, dur: 0.06, gain: 0.95, at, pan, send: 0.5 }); tone({ type: "triangle", f: rnd(1500, 2200), to: 1100, dur: 0.06, gain: 0.08, at, pan, send: 0.5 }); }),
    guards: () => { thud(0.5); sing([174.6, 164.8], 0.7, 0.06, 0.97); },
    thorns: () => { hiss({ f: 1500, to: 3200, q: 2, dur: 0.16, gain: 0.22 }); thud(0.3); },
    // The reel: a ratchet of bone on wood. Better things ring as they go by, and the last few are the loudest.
    spin: () => { dip(-0.6, 3.2); strikeOf("kill", { gain: 0.5, rate: 0.8 }); hiss({ f: 380, to: 1500, q: 4, dur: 0.5, gain: 0.5, a: 0.1, send: 0.3 }); },
    tick: (e) => { if (!every("tick", 0.032)) return; const slow = e.p ** 2; strikeOf("hit", { gain: 0.2 + slow * 0.2, rate: 1.9 - slow * 0.5, vary: 0.05 }); tone({ type: "triangle", f: 1250 - slow * 350, to: 700, dur: 0.05, gain: 0.1 + slow * 0.12 }); if (e.n > 1) bell(e.n > 2 ? 784 : 587, 0.05 + slow * 0.05, 0.6); },
    // What it stopped on. Each rarity is a bigger event than the one below it, not only a louder one.
    land: (e) => {
      dip(-0.8, [0.5, 0.8, 1.4, 2.4][e.n]); strikeOf("heavy", { gain: [0.5, 0.6, 0.8, 1][e.n], rate: [1.5, 1.3, 1.1, 0.9][e.n], send: 0.3 });
      [[196, 247], [196, 294, 392], [196, 294, 392, 587], [196, 294, 392, 587, 784, 1175]][e.n].forEach((f, i) => bell(f, [0.13, 0.14, 0.15, 0.16][e.n], 1.4 + e.n * 0.6, 0, i * 0.075));
      if (e.n > 1) sing(e.n > 2 ? [294, 392, 466, 587] : [294, 392], 0.5, 0.11);
      if (e.n > 2) { tone({ f: 98, to: 392, dur: 1.3, gain: 0.2, a: 0.5, send: 0.5 }); bell(98, 0.3, 5); }
    },
    reveal: () => { hiss({ kind: "lowpass", f: 700, to: 2600, dur: 0.24, gain: 0.3, a: 0.06 }); strikeOf("hit", { gain: 0.3, rate: 0.8 }); },
    whisper: (e) => whisper(Math.cos(e.a)),
    voice: (e) => whisper(Math.cos(e.a), 1.8, 1.9),
    gutter: () => { hiss({ kind: "lowpass", f: 700, to: 110, dur: 0.8, gain: 0.32, send: 0.3 }); tone({ f: 58, to: 38, dur: 1.8, gain: 0.32, a: 0.08 }); },
    hush: (e) => { hushT = e.dur; },
    "burst-out": () => { hushT = 0; thud(0.8); },
    scream: () => shriek(0.42, 1.1),
    face: (e) => {
      const kind = e.kind ?? "face"; dip(0.05, 1.6);
      if (kind === "hand") { strikeOf("heavy", { gain: 1, send: 0.3 }); thud(1); shriek(0.6, 0.7); tone({ type: "triangle", f: 900, to: 1500, dur: 0.6, gain: 0.07, a: 0.1, at: 0.35 }); }
      else if (kind === "hang") { [0, 0.05].forEach((at) => strikeOf("heavy", { gain: 0.7, rate: 1.4 + at })); shriek(1.05, 0.9); [0, 0.13, 0.24, 0.33].forEach((at) => hiss({ f: 700 + at * 900, q: 9, dur: 0.07, gain: 0.7, at, send: 0.4 })); }
      else if (kind === "eyes") { [0, 0.03, 0.07, 0.1, 0.14, 0.19].forEach((at) => hiss({ f: rnd(700, 1700), q: 6, dur: 0.05, gain: 0.8, at, pan: rnd(-0.8, 0.8) })); [233, 247, 262, 277, 294, 311].forEach((f, i) => tone({ type: "sawtooth", f: f * 2, to: f * 2.1, dur: 1, gain: 0.12, a: 0.02, at: 0.08, pan: i / 3 - 0.8, send: 0.5 })); thud(0.9, 0, 0.08); }
      // Something breathing in for longer than it should, and then not.
      else if (kind === "press") { hiss({ f: 320, to: 1500, q: 2, dur: 1.28, gain: 0.7, a: 1.2, send: 0.3 }); tone({ f: 52, to: 104, dur: 1.28, gain: 0.4, a: 1.2 }); setTimeout(() => { if (ctx) { shriek(1.3, 0.9); thud(1); } }, 1290); }
      else if (kind === "wick") { hiss({ f: 2600, to: 1200, q: 1, dur: 0.3, gain: 0.5, a: 0.02 }); shriek(1.1, 0.95); hiss({ kind: "lowpass", f: 900, to: 2200, dur: 0.9, gain: 0.5, a: 0.1 }); }
      else if (kind === "tall") { thud(1); [349, 370, 392, 415].forEach((f, i) => tone({ type: "sawtooth", f, to: f * 1.5, dur: 0.8, gain: 0.17, a: 0.01, pan: i * 0.5 - 0.75, send: 0.5 })); shriek(0.7, 0.8); tone({ f: 58, to: 30, dur: 1.4, gain: 0.7 }); }
      else if (kind === "listener") { tone({ type: "sawtooth", f: 92, to: 41, dur: 1.1, gain: 0.7, a: 0.01, send: 0.3 }); tone({ type: "sawtooth", f: 139, to: 58, dur: 1, gain: 0.5, a: 0.01, send: 0.3 }); hiss({ f: 900, to: 300, q: 1, dur: 1, gain: 0.9, a: 0.01 }); shriek(0.8, 0.8); thud(1); }
      else { shriek(1.25, 1.05); thud(0.8); }
    },
    terror: (e) => {
      dip(0.2, 2);
      if (e.id === "listener") { hiss({ kind: "lowpass", f: 800, to: 80, dur: 1.4, gain: 0.4, a: 0.02, send: 0.4 }); tone({ f: 49, to: 37, dur: 5, gain: 0.36, a: 0.2 }); }
      else if (e.id === "tall") { sing([155.6, 164.8, 155.6], 1.4, 0.08, 1.04); tone({ f: 44, to: 42, dur: 4, gain: 0.34, a: 0.8 }); }
      else if (e.id === "grip") { [0, 0.06, 0.13, 0.22].forEach((at) => hiss({ kind: "lowpass", f: rnd(260, 480), to: 110, dur: 0.16, gain: 0.6, at })); strikeOf("heavy", { gain: 0.8, rate: 0.8 }); shriek(0.3, 0.6); }
      else { hiss({ f: 1500, to: 500, q: 0.8, dur: 0.4, gain: 0.4, a: 0.02 }); [0, 0.12, 0.24, 0.36].forEach((at, i) => tone({ type: "triangle", f: 620 + (i % 2) * 90, to: 520, dur: 0.1, gain: 0.12, at, send: 0.6 })); }
    },
    // Its tongue against its teeth, to find out where you are.
    click: (e, pan) => { const g = 0.25 + e.near * 0.75; (e.sure ? [0, 0.05, 0.1, 0.14] : [0, 0.09, 0.21]).forEach((at) => hiss({ f: rnd(1100, 1900), q: 10, dur: 0.03, gain: g, at, pan, send: 0.4 })); if (e.near > 0.6 && !e.sure) hiss({ f: 480, to: 300, q: 2, dur: 0.8, gain: 0.3 * e.near, a: 0.3, pan }); },
    scuttle: (e, pan) => { thud(0.24, pan); hiss({ f: rnd(1200, 1900), q: 6, dur: 0.04, gain: 0.35, pan }); },
    watched: () => { strikeOf("heavy", { gain: 0.35, rate: 1.5 }); },
    unwatched: () => { [370, 392].forEach((f) => tone({ type: "sawtooth", f, to: f * 1.12, dur: 0.5, gain: 0.07, a: 0.3, send: 0.4 })); },
    pull: (e, pan) => { hiss({ kind: "lowpass", f: 520 + e.n * 60, to: 160, dur: 0.18, gain: 0.5, a: 0.01 }); strikeOf("kill", { gain: 0.35, rate: 0.7 + e.n * 0.05 }); },
    giggle: (e, pan) => [0, 0.1, 0.2, 0.32].forEach((at, i) => tone({ type: "triangle", f: rnd(560, 760) - i * 40, to: 430, dur: 0.09, gain: 0.1, at, pan, send: 0.6 })),
    terrorend: (e) => { if (e.good) { bell(196, 0.1, 2.4); hiss({ kind: "lowpass", f: 160, to: 700, dur: 1, gain: 0.26, a: 0.5, send: 0.3 }); } },
    footsteps: (e) => { followT = e.dur; pace = 0.3; went = 0; },
    behind: () => { followT = 9; pace = 0.2; tone({ f: 46, to: 44, dur: 6, gain: 0.26, a: 2 }); whisper(0, 1.4, 0.9); },
    unbehind: () => { followT = 0; hiss({ kind: "lowpass", f: 420, to: 120, dur: 1, gain: 0.2, a: 0.2, send: 0.4 }); },
    // Birds, and the bells for a morning that is not there. They go flat before the light does.
    falsedawn: () => { hushT = 0; [131, 196, 262, 330].forEach((f, i) => tone({ f, to: f * 0.97, dur: 5 - i * 0.3, gain: 0.1, a: 1.6 + i * 0.3, send: 0.6 })); for (let i = 0; i < 9; i++) tone({ f: rnd(1700, 2300), to: rnd(2300, 2900), dur: 0.09, gain: 0.05, at: 1.2 + i * rnd(0.2, 0.4), pan: rnd(-0.8, 0.8), send: 0.6 }); [262, 330, 392].forEach((f, i) => bell(f, 0.06, 3, 0, 1.6 + i * 0.8)); },
    dusk: () => { dip(0.05, 2); thud(1); tone({ f: 131, to: 33, dur: 2.6, gain: 0.5, a: 0.01, send: 0.4 }); hiss({ kind: "lowpass", f: 1600, to: 70, dur: 1.6, gain: 0.5, a: 0.01, send: 0.4 }); },
    stares: () => { hushT = 4.2; [0, 0.5, 0.9, 1.2, 1.4, 1.55].forEach((at) => hiss({ f: rnd(500, 1300), q: 8, dur: 0.05, gain: 0.4, at, pan: rnd(-0.9, 0.9), send: 0.5 })); },
    // A child, or something that has heard one.
    calling: (e) => { const pan = Math.cos(e.a) * 0.9; [[523, 392, 0], [494, 370, 1.05], [466, 311, 2.2]].forEach(([f, to, at], i) => { for (const m of [1, 2.01]) tone({ type: "triangle", f: f * m, to: to * m, dur: 0.75 + i * 0.12, gain: 0.09 / m, a: 0.12, at, pan, send: 0.9 }); }); },
    knock: (e) => [0, 0.42, 0.84].forEach((at) => { thud(0.5, Math.cos(e.a) * 0.95, at); }),
    procession: (e) => sing([196, 185, 174.6, 164.8], 2.6, 0.06, 0.985),
    watcher: () => { tone({ f: 49, to: 46, dur: 5, gain: 0.28, a: 1.8 }); hiss({ f: 260, to: 210, q: 4, dur: 4.5, gain: 0.15, a: 1.6, send: 0.5 }); },
    arrive: () => { tone({ type: "sawtooth", f: 92, to: 87, dur: 2.4, gain: 0.06, a: 0.8, send: 0.7 }); tone({ type: "sawtooth", f: 130, to: 123, dur: 2.4, gain: 0.05, a: 0.8, send: 0.7 }); },
    elite: () => bell(116, 0.12, 3.4),
    hour: () => bell(87, 0.2, 5),
    boss: (e) => { bell(65, 0.32, 6); shriek(0.34, 2); sing(e.type === "render" ? [233, 220, 233, 207] : e.type === "ferryman" ? [130.8, 146.8, 123.5] : e.type === "overseer" ? [98, 92.5, 98, 87.3] : e.type === "headmaster" ? [196, 164.8, 174.6, 130.8] : e.type === "showman" ? [196, 246.9, 293.7, 246.9, 185] : e.type === "morning" ? [261.6, 329.6, 311.1, 392, 370] : [174.6, 164.8, 155.6], 2.2, 0.08, 0.97); },
    phase2: () => shriek(0.75, 1.8), rage: () => shriek(0.55, 1.6),
    net: (e, pan) => hiss({ f: 900, to: 260, q: 2, dur: 0.35, gain: 0.4, pan }),
    flood: () => { hiss({ kind: "lowpass", f: 240, to: 900, dur: 1.6, gain: 0.45, a: 0.5, send: 0.4 }); thud(0.4); },
    // Chains, and then the two halves of it falling open.
    hatch: () => { [0, 0.11, 0.2, 0.31].forEach((at) => tone({ type: "triangle", f: 700 + at * 900, to: 420, dur: 0.1, gain: 0.05, at, send: 0.5 })); strikeOf("heavy", { gain: 0.6, rate: 0.8, send: 0.4 }); bell(82, 0.16, 3.4, 0, 0.4); hiss({ kind: "lowpass", f: 180, to: 520, dur: 2.2, gain: 0.3, a: 0.9, at: 0.4, send: 0.3 }); },
    // Its eyes: a chord that swells until it is too much, and then stops.
    opens: () => { [131, 196, 247, 294].forEach((f, i) => tone({ f, to: f * 1.02, dur: 3, gain: 0.09, a: 2.4, send: 0.4 })); sing([392, 415], 1.3, 0.05); },
    noon: () => { dip(0.4, 0.9); hiss({ kind: "lowpass", f: 900, to: 160, dur: 1.1, gain: 0.34, a: 0.03, send: 0.4 }); bell(131, 0.16, 2.6); },
    ray: () => every("ray", 0.12) && hiss({ kind: "lowpass", f: 1300, to: 240, dur: 0.4, gain: 0.32, a: 0.01, send: 0.2 }),
    sunrise: () => { [131, 196, 262, 330, 392].forEach((f, i) => tone({ f, to: f, dur: 7 - i * 0.6, gain: 0.09, a: 1.6 + i * 0.5, send: 0.6 })); [262, 330, 392, 523].forEach((f, i) => bell(f, 0.07, 4, 0, 1.4 + i * 0.7)); },
    starlight: () => { hiss({ kind: "lowpass", f: 420, to: 130, dur: 1, gain: 0.2, a: 0.02 }); [523, 659, 784, 988, 784].forEach((f, i) => bell(f, 0.035, 4.4, (i - 2) * 0.35, 1.6 + i * 0.85)); tone({ f: 98, to: 98, dur: 7, gain: 0.1, a: 2.6, send: 0.6 }); },
    stoke: () => { bell(98, 0.16, 2.4); hiss({ kind: "lowpass", f: 200, to: 1700, dur: 1.5, gain: 0.42, a: 0.9 }); },
    bossstate: (e, pan) => { if (e.state === "reach") hiss({ f: 300, to: 2100, q: 5, dur: 0.85, gain: 0.3, a: 0.7, pan, send: 0.4 }); else if (e.state === "sing") sing([311, 293], 0.8, 0.12, 0.96); else if (e.state === "wind") tone({ type: "sawtooth", f: 64, to: 150, dur: 0.95, gain: 0.16, a: 0.7, pan }); else if (e.state === "sink" || e.state === "rise") hiss({ kind: "lowpass", f: 900, to: 160, dur: 0.7, gain: 0.4, a: 0.05, pan }); else if (e.state === "cast") tone({ type: "triangle", f: 90, to: 210, dur: 0.9, gain: 0.14, a: 0.6, pan }); else if (e.state === "stamp") thud(0.5); else if (e.state === "sermon") sing([155.6, 164.8], 0.9, 0.1); },
    strike: () => every("strike", 0.1) && strikeOf("heavy", { gain: 0.6, rate: 1.2 }), splash: () => every("splash", 0.1) && hiss({ kind: "lowpass", f: 700, to: 140, dur: 0.4, gain: 0.28 }),
    work: (e, pan) => { if (e.kind === "grave") { hiss({ f: 700, to: 240, q: 1.6, dur: 0.26, gain: 0.3, a: 0.05, pan }); thud(0.16, pan, 0.16); } else if (e.kind === "bell") bell(131, 0.05, 1.4, pan); else tone({ f: 98, to: 92, dur: 0.6, gain: 0.14, a: 0.1, pan, send: 0.6 }); },
    offering: () => { tone({ f: 196, to: 98, dur: 0.5, gain: 0.16, a: 0.02, send: 0.5 }); hiss({ kind: "lowpass", f: 600, to: 150, dur: 0.8, gain: 0.14, a: 0.1, send: 0.4 }); },
    bargain: () => { bell(73, 0.26, 5); shriek(0.12, 1.4); },
    sworn: () => { shriek(0.4, 1.1); thud(0.8); },
    left: () => hiss({ kind: "lowpass", f: 500, to: 120, dur: 0.9, gain: 0.2, a: 0.2, send: 0.5 }),
    hap: (e) => { bell(e.id === "funeral" ? 98 : 110, 0.24, 5); if (e.id === "feast") shriek(0.16, 1.2); else hiss({ kind: "lowpass", f: 260, to: 900, dur: 2.4, gain: 0.3, a: 1, send: 0.5 }); if (e.id === "funeral") sing([196, 175, 165], 2.4, 0.04); },
    // A small bell with a rope that needs oil, and then the big one.
    pray: () => { [0, 0.3, 0.6].forEach((at) => bell(330, 0.09, 1, 0, at)); },
    kneel: () => { dip(0.25, 1.1); bell(98, 0.24, 3.4); sing([196, 233], 0.9, 0.05); },
    amen: () => bell(392, 0.05, 1.6),
    spill: (e, pan) => every("spill", 0.7) && hiss({ kind: "lowpass", f: 260, to: 170, dur: 0.6, gain: 0.26, a: 0.2, pan, send: 0.2 }),
    gust: () => hiss({ kind: "lowpass", f: 220, to: 760, dur: 2.2, gain: 0.34, a: 0.9, send: 0.4 }),
    // Each one is a step higher than the last.
    lamplit: (e, pan) => { hiss({ kind: "lowpass", f: 240, to: 900, dur: 0.4, gain: 0.26, a: 0.06, pan }); bell([262, 294, 349, 392, 523][e.n - 1], 0.1, 2.2, pan * 0.4); },
    job: () => { bell(196, 0.12, 2.6); bell(294, 0.09, 2.4, 0, 0.16); },
    jobseen: () => bell(165, 0.09, 3),
    jobstep: (e, pan) => { thud(0.2, pan, 0.14); bell([262, 294, 330, 392, 440, 494, 523, 587][(e.n - 1) % 8], 0.1, 1.8, pan * 0.4); },
    jobdone: () => [262, 330, 392, 523].forEach((f, i) => bell(f, 0.08, 2.6, 0, i * 0.1)),
    joblost: () => tone({ f: 165, to: 98, dur: 1, gain: 0.18, a: 0.04, send: 0.4 }),
    cry: (e, pan) => tone({ type: "triangle", f: 466, to: 330, dur: 0.5, gain: 0.1, a: 0.04, pan, send: 0.4 }),
    // A penny whistle, badly.
    stall: () => [392, 494, 587, 784].forEach((f, i) => tone({ type: "triangle", f, to: f * 0.99, dur: 0.2, gain: 0.1, a: 0.02, at: i * 0.12, send: 0.3 })),
    stallover: (e) => (e.good ? [392, 494, 587, 784] : [330, 294, 247]).forEach((f, i) => tone({ type: "triangle", f, to: f * 0.99, dur: 0.3, gain: 0.11, a: 0.02, at: i * 0.13, send: 0.4 })),
    headup: (e, pan) => tone({ type: "triangle", f: 220, to: 440, dur: 0.12, gain: 0.12, a: 0.01, pan }),
    headhit: (e, pan) => { strikeOf("hit", { gain: 0.45, rate: 0.9, pan }); bell(330 + e.n * 40, 0.09, 1.2, pan * 0.4); },
    headmiss: (e, pan) => tone({ type: "triangle", f: 240, to: 130, dur: 0.2, gain: 0.1, a: 0.01, pan }),
    weighed: (e) => { thud(0.3, 0, 0.12); if (e.good) { bell(523, 0.12, 1.8); bell(659, 0.08, 1.8, 0, 0.1); } else tone({ f: 196, to: 131, dur: 0.4, gain: 0.16, a: 0.02 }); },
    catch: (e, pan) => every("catch", 0.05) && tone({ type: "triangle", f: Math.min(900, 330 + e.n * 14), to: 300, dur: 0.09, gain: 0.12, a: 0.006, pan }),
    thrown: () => { hiss({ f: 500, to: 1500, q: 1.1, dur: 0.28, gain: 0.3, a: 0.03 }); [0.08, 0.14, 0.2].forEach((at) => thud(0.4, 0, at)); },
    alllit: () => [262, 330, 392, 523].forEach((f, i) => bell(f, 0.07, 2.8, 0, 0.25 + i * 0.11)),
    doorbell: () => { [0, 0.16, 0.36].forEach((at, i) => bell(784 - i * 60, 0.05, 1.1, 0, at)); hiss({ kind: "lowpass", f: 420, to: 160, dur: 0.9, gain: 0.16, a: 0.1, at: 0.1 }); },
    path: () => { bell(196, 0.16, 3); bell(294, 0.1, 3); },
    // Wood, and then the nails in it.
    blocked: (e) => { strikeOf("heavy", { gain: 0.42, rate: 1.1 }); thud(0.3, 0, 0.12); bell(e.left ? 440 : 294, 0.05, 0.9, 0, 0.03); },
    boonend: () => tone({ type: "triangle", f: 330, to: 208, dur: 0.45, gain: 0.07, a: 0.03, send: 0.4 }),
    skillready: () => tone({ type: "triangle", f: 523, to: 520, dur: 0.5, gain: 0.05, a: 0.02, send: 0.6 }),
    skill: (e) => {
      dip(0.2, 0.9);
      // Shutters thrown back, and a warm light that opens out like a breath.
      if (e.id === "flare") { strikeOf("hit", { gain: 0.3, rate: 0.7 }); tone({ f: 98, to: 196, dur: 0.9, gain: 0.3, a: 0.09, send: 0.3 }); tone({ type: "triangle", f: 147, to: 294, dur: 1, gain: 0.12, a: 0.14, send: 0.4 }); hiss({ kind: "lowpass", f: 180, to: 620, dur: 0.8, gain: 0.3, a: 0.16 }); [294, 392, 587].forEach((f, i) => bell(f, 0.05, 1.8, 0, 0.1 + i * 0.08)); }
      // A shoulder, a coat, and boots.
      else if (e.id === "charge") { tone({ f: 150, to: 70, dur: 0.4, gain: 0.4, a: 0.01 }); hiss({ kind: "lowpass", f: 240, to: 560, dur: 0.45, gain: 0.35, a: 0.08 }); [0, 0.13, 0.26].forEach((at) => tone({ f: 120, to: 78, dur: 0.1, gain: 0.3, at })); }
      // The bell on her desk, twice, and names read under the breath.
      else if (e.id === "rollcall") { bell(392, 0.12, 1.6); bell(392, 0.09, 1.8, 0, 0.2); whisper(-0.4, 1.4, 1.5); whisper(0.4, 1.7, 1.3); tone({ f: 131, to: 98, dur: 1, gain: 0.16, a: 0.06, send: 0.3 }); }
      // Earth giving way, and something under it breathing in.
      else if (e.id === "pit") { strikeOf("heavy", { gain: 0.3, rate: 0.8, send: 0.2 }); tone({ f: 110, to: 58, dur: 2.2, gain: 0.3, a: 0.2, send: 0.3 }); hiss({ kind: "lowpass", f: 520, to: 120, dur: 1.8, gain: 0.3, a: 0.1, send: 0.3 }); whisper(0, 2, 1.4); }
      // Three small hoops of brass, and somebody counting under his breath.
      else if (e.id === "catch") { [392, 494, 587].forEach((f, i) => tone({ type: "triangle", f, to: f * 1.01, dur: 0.24, gain: 0.12, a: 0.015, at: i * 0.09, send: 0.3 })); tone({ f: 131, to: 196, dur: 0.5, gain: 0.24, a: 0.04 }); }
      // A dawn, with everything in it.
      else if (e.id === "daybreak") { [131, 196, 262, 330].forEach((f, i) => tone({ f, to: f * 1.01, dur: 3.4 - i * 0.3, gain: 0.13, a: 0.7 + i * 0.12, send: 0.5 })); bell(262, 0.12, 4, 0, 0.5); bell(392, 0.08, 3.6, 0, 0.7); }
      // One great bell, and then the air goes out of the room.
      else { bell(98, 0.22, 4.5); tone({ f: 233, to: 82, dur: 1.4, gain: 0.14, a: 0.05, send: 0.5 }); }
    },
    // The One Before: slow boots on a floor that is not there, and a lamp being blown out for as long as it can manage.
    hunter: () => { dip(0.4, 1.6); hiss({ kind: "lowpass", f: 520, to: 90, dur: 2.6, gain: 0.34, a: 0.7, send: 0.5 }); tone({ f: 52, to: 41, dur: 4.2, gain: 0.3, a: 0.6 }); sing([155.6, 146.8], 2, 0.05, 0.96); },
    tread: (e, pan) => { const g = 0.1 + e.near * 0.42; tone({ f: 86, to: 46, dur: 0.17, gain: g, a: 0.006, pan }); hiss({ kind: "lowpass", f: 300, to: 120, dur: 0.12, gain: g * 0.5, a: 0.01, at: 0.05, pan, send: 0.3 }); },
    unhunted: () => { hiss({ kind: "lowpass", f: 160, to: 520, dur: 1.6, gain: 0.22, a: 0.8, send: 0.4 }); bell(147, 0.09, 3); },
    caught: () => { dip(0.3, 1.2); thud(0.9); tone({ f: 110, to: 34, dur: 1.6, gain: 0.4, a: 0.02, send: 0.4 }); hiss({ kind: "lowpass", f: 900, to: 90, dur: 1.4, gain: 0.34, a: 0.02 }); },
    flick: () => hiss({ kind: "lowpass", f: 600, to: 160, dur: 0.3, gain: 0.24, a: 0.02 }),
    lampout: () => { hiss({ kind: "lowpass", f: 800, to: 80, dur: 1.4, gain: 0.36, a: 0.02, send: 0.4 }); tone({ f: 55, to: 36, dur: 3.6, gain: 0.34, a: 0.1 }); whisper(-0.7, 1.6, 1.8); whisper(0.7, 2, 1.8); },
    closer: () => { thud(0.8); sing([233, 246.9, 220], 0.7, 0.07, 0.97); },
    double: () => { tone({ f: 131, to: 124, dur: 3.4, gain: 0.12, a: 1.2, send: 0.6 }); whisper(0.3, 1.1, 1.2); },
    undouble: () => hiss({ kind: "lowpass", f: 420, to: 120, dur: 0.8, gain: 0.2, a: 0.1, send: 0.4 }),
    // Two halves of something put together: two bells that are nearly the same, and then are.
    bound: () => { dip(0.1, 1.6); strikeOf("heavy", { gain: 0.6, rate: 0.8, send: 0.5 }); bell(147, 0.14, 3.4, -0.4); bell(149, 0.14, 3.4, 0.4); [294, 392, 494, 587].forEach((f, i) => bell(f, 0.08, 3, 0, 0.3 + i * 0.12)); sing([196, 294, 392], 0.8, 0.06); },
    pair: () => { dip(0.1, 1.2); strikeOf("heavy", { gain: 0.45, rate: 1.1, send: 0.4 }); bell(294, 0.1, 2.6, -0.5); bell(297, 0.1, 2.6, 0.5); [392, 494].forEach((f, i) => bell(f, 0.09, 2.8, 0, 0.32 + i * 0.12)); },
    ringed: () => { hiss({ f: 1300, to: 900, q: 2, dur: 0.5, gain: 0.16, a: 0.08 }); bell(330, 0.07, 1.4); },
    rubbed: () => hiss({ kind: "lowpass", f: 900, to: 300, dur: 0.4, gain: 0.2, a: 0.05 }),
    // The organ, a little flat.
    rollup: () => [392, 494, 587, 494, 370].forEach((f, i) => tone({ type: "triangle", f, to: f * 0.985, dur: 0.24, gain: 0.07, a: 0.02, at: i * 0.17, send: 0.4 })),
    knives: (e, pan) => hiss({ f: 3000, to: 1500, q: 2, dur: 0.16, gain: 0.12, a: 0.004, pan, send: 0.2 }),
    hail: (e, pan) => every("hail", 0.4) && [330, 294].forEach((f, i) => tone({ type: "triangle", f, to: f * 0.8, dur: 0.22, gain: 0.08, a: 0.02, at: i * 0.16, pan, send: 0.5 })),
    roundabout: (e, pan) => every("roundabout", 0.8) && [0, 0.2, 0.42].forEach((at, i) => tone({ type: "triangle", f: 170 + i * 30, to: 240 + i * 36, dur: 0.3, gain: 0.05, a: 0.05, at, pan, send: 0.4 })),
    parish: () => [131, 196, 262, 330].forEach((f, i) => tone({ f, to: f, dur: 4 - i * 0.5, gain: 0.08, a: 0.8 + i * 0.3, send: 0.6 })),
    schoolbell: () => [0, 0.17, 0.34, 0.51, 0.68].forEach((at, i) => bell(i % 2 ? 349 : 392, 0.11, 0.9, 0, at)),
    crouch: (e, pan) => every("crouch", 0.15) && hiss({ kind: "lowpass", f: 260, to: 620, dur: 0.6, gain: 0.24, a: 0.3, pan }),
    // Button, and Wren.
    dug: (e, pan) => { [0, 0.09, 0.18].forEach((at) => hiss({ kind: "lowpass", f: 700, to: 260, dur: 0.1, gain: 0.22, at, pan })); [0.34, 0.5].forEach((at) => tone({ type: "triangle", f: 260, to: 170, dur: 0.1, gain: 0.2, a: 0.008, at, pan })); },
    bite: (e, pan) => every("bite", 0.4) && tone({ type: "triangle", f: 210, to: 110, dur: 0.12, gain: 0.16, a: 0.006, pan }),
    palhurt: (e, pan) => every("palhurt", 0.3) && tone({ type: "triangle", f: e.id === "dog" ? 520 : 440, to: 300, dur: 0.16, gain: 0.12, a: 0.01, pan }),
    paldown: (e, pan) => { tone({ type: "triangle", f: 480, to: 190, dur: 0.6, gain: 0.18, a: 0.02, pan, send: 0.4 }); bell(147, 0.14, 2.6); },
    palup: () => [262, 330, 392].forEach((f, i) => bell(f, 0.08, 1.8, 0, i * 0.1)),
    pallost: () => { sing([196, 174.6, 155.6], 1.4, 0.06, 0.97); bell(98, 0.16, 4); },
    rest: () => { [196, 247, 294].forEach((f, i) => bell(f, 0.09, 2.6, 0, i * 0.14)); },
    elsewhere: () => { hiss({ kind: "lowpass", f: 200, to: 700, dur: 1.4, gain: 0.3, a: 0.6, send: 0.5 }); bell(110, 0.16, 3.4); },
    relight: () => { hiss({ kind: "lowpass", f: 160, to: 700, dur: 1.1, gain: 0.3, a: 0.4, send: 0.3 }); tone({ f: 131, to: 262, dur: 1.2, gain: 0.2, a: 0.3, send: 0.4 }); bell(131, 0.2, 4); },
    dead: () => { hiss({ f: 1400, to: 260, q: 0.8, dur: 1.2, gain: 0.35, a: 0.03, send: 0.4 }); tone({ f: 82, to: 30, dur: 3.4, gain: 0.42, a: 0.05, send: 0.4 }); sing([155.6, 146.8, 130.8], 2.2, 0.06, 0.96); },
    won: () => { [0, 1, 2, 3].forEach((i) => bell(174.6, 0.18, 4.5, 0, i * 1.5)); sing([174.6, 207.7, 233, 261.6, 246.9], 1.8, 0.07); },
    // Stubs across a counter, and the drawer.
    paid: () => { [0, 0.06, 0.13].forEach((at, i) => tone({ type: "triangle", f: 330 + i * 40, to: 210, dur: 0.07, gain: 0.16, at })); tone({ f: 150, to: 84, dur: 0.18, gain: 0.32, at: 0.22 }); bell(523, 0.05, 1.2, 0, 0.24); },
    // A knife across a palm, and one bell, a long way down.
    vow: () => { hiss({ f: 1500, to: 620, q: 1.2, dur: 0.16, gain: 0.12, a: 0.02 }); thud(0.3, 0, 0.18); bell(98, 0.16, 3.4, 0, 0.1); bell(147, 0.06, 2.6, 0, 0.1); },
    refused: () => [0, 0.12].forEach((at) => tone({ f: 118, to: 92, dur: 0.1, gain: 0.26, at })),
    burnt: () => { hiss({ f: 900, to: 3200, q: 1.2, dur: 0.5, gain: 0.34, a: 0.02 }); strikeOf("heavy", { gain: 0.3, rate: 0.8 }); },
    oldlamp: () => { [220, 233].forEach((f, i) => bell(f, 0.08, 3, 0, i * 0.3)); },
    // Each kind of card is taken with a sound of its own.
    chosen: (e) => {
      strikeOf("heavy", { gain: 0.4, rate: 1.5 });
      if (e.kind === "weapon") { hiss({ f: 2600, to: 1100, q: 3, dur: 0.2, gain: 0.3, a: 0.004 }); bell(220, 0.09, 1.2); }
      else if (e.kind === "charm") [330, 392].forEach((f, i) => bell(f, 0.08, 1.6, 0, i * 0.08));
      else if (e.kind === "evolve") [196, 294, 392, 587].forEach((f, i) => bell(f, 0.1, 2.4, 0, i * 0.06));
    },
    ui: () => tone({ type: "triangle", f: 210, to: 150, dur: 0.07, gain: 0.17 }),
  };

  function play(e, run) {
    if (!ctx || !sounds[e.t]) return;
    const pan = run && e.x !== undefined ? (e.x - run.player.x) / 260 : 0;
    sounds[e.t](e, pan);
  }

  const clicks = (list, f, gain, pan, q = 7, dur = 0.035) => list.forEach((at) => hiss({ f: f * rnd(0.85, 1.15), q, dur, gain, at, pan, send: 0.3 }));
  /** A throat with nobody's words in it. */
  function throat(f, to, dur, gain, pan, vowel = 620, at = 0) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), x = filter("bandpass", vowel, 3.4), g = ctx.createGain(), w = ctx.createOscillator(), wg = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(to, t + dur); w.frequency.value = rnd(4, 7); wg.gain.value = f * 0.02; w.connect(wg); wg.connect(o.frequency);
    env(g, t, gain, dur * 0.3, dur); o.connect(x); x.connect(g); g.connect(out(pan, 0.5)); count(o); o.start(t); w.start(t); o.stop(t + dur + 0.05); w.stop(t + dur + 0.05);
  }
  /** What each of them sounds like when it is only walking about. One at a time, from wherever it is. `v` is louder when it is close. */
  const murmurs = {
    kneeler: (v, p) => [0, 0.42, 0.78].forEach((at, i) => throat([98, 104, 92][i], [101, 98, 87][i], 0.4, 0.22 * v, p, 420, at)),                 // the same three words
    chorister: (v, p) => clicks([0, 0.05, 0.1, 0.15, 0.2, 0.25], 2300, 0.45 * v, p),                                                          // teeth
    snuffer: (v, p) => { tone({ type: "triangle", f: 392, to: 370, dur: 0.7, gain: 0.05 * v, a: 0.2, pan: p, send: 0.6 }); hiss({ f: 520, to: 300, q: 2, dur: 0.6, gain: 0.16 * v, a: 0.2, pan: p }); }, // breathing into a bell
    handmaid: (v, p) => { clicks([0, 0.07, 0.17, 0.22], 1500, 0.4 * v, p); [0.1, 0.24].forEach((at) => tone({ type: "triangle", f: rnd(1500, 1900), to: 1300, dur: 0.09, gain: 0.025 * v, at, pan: p })); },   // knuckles, and her keys
    weeper: (v, p) => [0, 0.34, 0.6].forEach((at, i) => throat(340 - i * 22, 262 - i * 14, 0.3, 0.12 * v, p, 900, at)),                            // trying not to
    still: (v, p) => { hiss({ kind: "lowpass", f: 1500, to: 500, dur: 0.12, gain: 0.3 * v, pan: p }); clicks([0, 0.34], 1100, 0.45 * v, p, 4, 0.05); },    // a shutter
    tub: (v, p) => [0, 0.2, 0.52].forEach((at) => tone({ f: rnd(62, 84), to: rnd(110, 150), dur: 0.22, gain: 0.1 * v, a: 0.05, at, pan: p })),      // something moving about in there
    bearer: (v, p) => [0, 0.17, 0.5].forEach((at) => { tone({ f: 168, to: 112, dur: 0.09, gain: 0.26 * v, a: 0.003, at, pan: p, send: 0.4 }); clicks([at], 700, 0.2 * v, p, 3); }), // knocking, from inside the lid
    wife: (v, p) => { hiss({ f: 2100, to: 900, q: 1.2, dur: 0.24, gain: 0.2 * v, a: 0.02, pan: p }); throat(247, 233, 0.8, 0.09 * v, p, 760, 0.2); },     // a match, and a tune
    blister: (v, p) => [0, 0.11, 0.19, 0.33].forEach((at) => tone({ f: rnd(200, 290), to: rnd(330, 430), dur: 0.07, gain: 0.12 * v, a: 0.01, at, pan: p })),
    under: (v, p) => [0, 0.16, 0.34].forEach((at) => hiss({ kind: "lowpass", f: rnd(260, 400), to: 120, dur: 0.12, gain: 0.26 * v, a: 0.02, at, pan: p })),
    saint: (v, p) => hiss({ kind: "lowpass", f: 380, to: 210, dur: 0.9, gain: 0.14 * v, a: 0.3, pan: p, send: 0.4 }),                              // stone on stone
    drowned: (v, p) => { throat(110, 82, 0.8, 0.16 * v, p, 360); [0.1, 0.3, 0.44, 0.6].forEach((at) => tone({ f: rnd(260, 380), to: rnd(420, 600), dur: 0.06, gain: 0.08 * v, at, pan: p })); },
    stilt: (v, p) => { clicks([0, 0.09], 1300, 0.5 * v, p, 6, 0.05); throat(208, 156, 0.36, 0.12 * v, p, 1100, 0.16); },
    stoker: (v, p) => { hiss({ f: 1100, to: 500, q: 1.2, dur: 0.34, gain: 0.22 * v, a: 0.06, pan: p }); hiss({ kind: "lowpass", f: 500, to: 900, dur: 0.4, gain: 0.16 * v, a: 0.12, at: 0.4, pan: p }); }, // a shovel, and what it feeds
    melted: (v, p) => [0, 0.26, 0.4].forEach((at) => hiss({ kind: "lowpass", f: 620, to: 180, dur: 0.18, gain: 0.3 * v, a: 0.03, at, pan: p })),
    usher: (v, p) => { [0, 0.28].forEach((at) => tone({ f: 330, to: 210, dur: 0.05, gain: 0.2 * v, a: 0.002, at, pan: p, send: 0.4 })); throat(131, 123, 0.3, 0.12 * v, p, 700, 0.5); }, // a cane on a desk, and somebody's surname
    dunce: (v, p) => throat(196, 185, 0.9, 0.1 * v, p, 480),
    cloak: (v, p) => hiss({ kind: "lowpass", f: 700, to: 260, dur: 0.6, gain: 0.13 * v, a: 0.2, pan: p }),
    barker: (v, p) => [0, 0.16, 0.34].forEach((at, i) => throat(175 + i * 18, 156 + i * 12, 0.18, 0.18 * v, p, 980, at)),
    galloper: (v, p) => { [0, 0.12, 0.24].forEach((at) => tone({ f: 190, to: 120, dur: 0.06, gain: 0.2 * v, a: 0.003, at, pan: p })); tone({ type: "triangle", f: 392, to: 380, dur: 0.4, gain: 0.05 * v, a: 0.05, at: 0.3, pan: p, send: 0.6 }); },
    juggler: (v, p) => [330, 415, 392].forEach((f, i) => throat(f, f * 0.94, 0.13, 0.1 * v, p, 1200, i * 0.13)),
    sweep: (v, p) => [0, 0.13, 0.27].forEach((at) => hiss({ f: 1200, to: 800, q: 1.5, dur: 0.1, gain: 0.2 * v, a: 0.03, at, pan: p })),
    taper: (v, p) => hiss({ kind: "lowpass", f: 420, to: 1000, dur: 0.6, gain: 0.14 * v, a: 0.2, pan: p }),
    dipped: (v, p) => { throat(87, 78, 0.8, 0.16 * v, p, 300); hiss({ kind: "lowpass", f: 420, to: 160, dur: 0.4, gain: 0.24 * v, a: 0.1, pan: p }); },
    verger: (v, p) => { [0, 0.62].forEach((at) => { tone({ f: 74, to: 44, dur: 0.24, gain: 0.2 * v, a: 0.004, at, pan: p }); tone({ type: "triangle", f: 640, to: 600, dur: 0.16, gain: 0.04 * v, at: at + 0.02, pan: p, send: 0.4 }); }); }, // two iron steps
    digger: (v, p) => { throat(123, 110, 0.34, 0.14 * v, p, 520); hiss({ f: 800, to: 300, q: 1.4, dur: 0.24, gain: 0.26 * v, a: 0.04, at: 0.4, pan: p }); },
    mute: (v, p) => { dip(0.45, 0.8); tone({ f: 58, to: 55, dur: 1.1, gain: 0.05 * v, a: 0.4, pan: p }); },                                       // everything else, a little quieter
  };
  let talkT = 2, lastTalk = null;
  /** Whoever is nearest that has not just had a turn. A phone has room for fewer. */
  function talk(run, dt) {
    if ((talkT -= dt) > 0) return;
    talkT = phone ? rnd(2.2, 3.8) : rnd(1.1, 2.4);
    if (voices > MANY * 0.6) return;
    let who = null, best = 420;
    for (const e of run.enemies) { if (e.dead || e.hidden || e.boss || !murmurs[e.type]) continue; const d = Math.hypot(e.x - run.player.x, e.y - run.player.y) + (e.type === lastTalk ? 260 : 0) - (e.elite ? 80 : 0); if (d < best) { best = d; who = e; } }
    if (!who) return;
    lastTalk = who.type; const d = Math.hypot(who.x - run.player.x, who.y - run.player.y); murmurs[who.type](0.35 + 0.65 * Math.max(0, 1 - d / 420), (who.x - run.player.x) / 260);
  }

  /** Somebody else's feet, a little behind yours. When you stop, they need one more step to notice. */
  let followT = 0, pace = 0, went = 0;
  function walkers(run, dt) {
    if (followT <= 0) return;
    followT -= dt; const p = run.player, foot = (gain, at = 0) => { const pan = -p.fx * 0.5; tone({ f: 82, to: 48, dur: 0.15, gain, a: 0.006, at, pan }); hiss({ kind: "lowpass", f: 420, to: 150, dur: 0.11, gain: gain * 0.7, a: 0.01, at: at + 0.03, pan, send: 0.35 }); };
    if (p.moving) { went += dt; if ((pace -= dt) <= 0) { pace = 0.46; foot(0.2); } }
    else if (went > 0.8) { went = 0; foot(0.34, 0.34); if (Math.random() < 0.5) foot(0.42, 0.95); }
  }

  /** Called every frame. `run` may be null on menus. */
  function update(run, dt, active) {
    if (!ctx) return;
    const t = ctx.currentTime, live = run && active;
    const set = (g, v, k = 0.6) => g.gain.setTargetAtTime(v, t, k);
    hushT = Math.max(0, hushT - (live ? dt : 0));
    const quiet = live && hushT > 0;
    tension = live ? run.director.tension : tension * (1 - Math.min(1, dt));
    set(drone, quiet ? 0 : 0.15 + tension * 0.12, quiet ? 0.06 : 0.7);
    set(wind, quiet ? 0 : 0.17 - tension * 0.05, quiet ? 0.06 : 0.9);
    set(dread, quiet ? 0 : live ? Math.pow(tension, 1.7) * 0.085 : 0.004, quiet ? 0.05 : 1.1);
    if (live) walkers(run, dt);
    if (live && !quiet && !run.hush) talk(run, dt);
    set(ring, quiet ? 0.0045 : 0, 0.25);
    if (!live) return;

    // Heartbeat: how badly it is going, or how badly it is about to.
    const fear = Math.max(1 - run.player.hp / run.player.maxHp, quiet ? 0.75 : tension * 0.85);
    if ((beat -= dt) <= 0) {
      beat = 1.15 - fear * 0.62;
      if (fear > 0.28) { const v = 0.12 + fear * 0.32; tone({ f: 74, to: 44, dur: 0.15, gain: v, a: 0.008, bus: mood }); tone({ f: 66, to: 40, dur: 0.17, gain: v * 0.75, a: 0.008, at: 0.19, bus: mood }); }
    }
    // Something breathing, from wherever the nearest unlit thing really is.
    if ((breath -= dt) <= 0) {
      breath = rnd(4.5, 9);
      let near = null, bd = 420;
      for (const e of run.enemies) { const d = Math.hypot(e.x - run.player.x, e.y - run.player.y); if (d > run.light && d < bd) { bd = d; near = e; } }
      if (near && !quiet) { const pan = (near.x - run.player.x) / 260; hiss({ f: 620, to: 400, q: 3, dur: 0.95, gain: 0.15, a: 0.4, pan, send: 0.3, bus: mood }); hiss({ f: 430, to: 720, q: 3, dur: 0.8, gain: 0.1, a: 0.35, pan, send: 0.3, at: 1.1, bus: mood }); }
    }
    // Dripping in the fen; chains and settling iron in the rendering house.
    if ((place -= dt) <= 0) {
      place = rnd(2.5, 7); const pan = rnd(-0.9, 0.9);
      if (quiet) return;
      if (run.place === "fen") [0, rnd(0.2, 0.5)].forEach((at) => tone({ f: rnd(700, 1100), to: rnd(1300, 1700), dur: 0.07, gain: 0.05, at, pan, send: 0.7, bus: mood }));
      // Something thick, turning over.
      else if (run.climb) [0, rnd(0.3, 0.6)].forEach((at) => tone({ f: rnd(90, 130), to: rnd(190, 260), dur: 0.16, gain: 0.09, a: 0.02, at, pan, send: 0.4, bus: mood }));
      // Chalk, or a desk lid, in a room with nobody in it.
      else if (run.place === "school") Math.random() < 0.5 ? [0, 0.16, 0.3, 0.52].forEach((at) => hiss({ f: rnd(1100, 1500), to: 900, q: 3, dur: 0.1, gain: 0.05, a: 0.03, at, pan, send: 0.6, bus: mood })) : tone({ f: 150, to: 80, dur: 0.12, gain: 0.12, a: 0.004, pan, send: 0.7, bus: mood });
      // Three notes out of an organ that nobody is turning.
      else if (run.place === "fair") [392, 330, 370].slice(0, 1 + Math.floor(Math.random() * 3)).forEach((f, i) => tone({ type: "triangle", f, to: f * 0.96, dur: 0.4, gain: 0.035, a: 0.05, at: i * 0.32, pan, send: 0.8, bus: mood }));
      else if (run.place === "works") [0, 0.11, 0.27].forEach((at) => tone({ type: "triangle", f: rnd(900, 1500), to: 700, dur: 0.12, gain: 0.03, at, pan, send: 0.7, bus: mood }));
    }
    if ((hymn -= dt) <= 0) { hymn = rnd(26, 44); if (!quiet) sing([[196, 233, 220, 185], [174.6, 207.7, 196, 164.8], [220, 207.7, 174.6, 185]][Math.floor(Math.random() * 3)], 3, 0.028, 0.985); }
  }

  return { start, prepare, mix, play, update, whisper: (p) => ctx && whisper(p), suspend: () => ctx?.suspend?.(), resume: () => ctx?.resume?.(), ready: () => !!ctx };
}
