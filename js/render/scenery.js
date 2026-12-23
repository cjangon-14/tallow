/** The keepers, the churchyard, and what is left lying in it. */
import { createRng } from "../engine/rng.js";
import { TAU, C, INK, canvas, blob, poly, oval, line, curve, limb, flesh, hand, pressedFace, teeth, flame, candle } from "./draw.js";

/* The keepers ------------------------------------------------------------- */
export const keeper = (id) => {
  const [coat, dark, light] = { maud: ["#5f4029", "#2e1f16", "#8a6240"], crake: ["#434838", "#20241c", "#6b715a"], isolde: ["#612f2c", "#301615", "#8d4c40"], ashe: ["#3b4653", "#1a2028", "#66757f"], judith: ["#8a8471", "#3a352c", "#b9b29a"], yesterday: ["#c39a4d", "#5e431c", "#ecd08a"] }[id];
  return (g, { p, idle }) => {
    const s = idle ? 0 : Math.sin(p), c = idle ? 0 : Math.cos(p), bob = idle ? Math.sin(p) * 0.6 : Math.abs(c) * 2;
    for (const d of [-1, 1]) { const k = s * d, lift = idle ? 0 : Math.max(0, c * d) * 4; limb(g, "#17100d", [[d * 2, -15], [d * 2 + k * 5, -7 - lift * 0.5], [d * 2.5 + k * 9, -1 - lift]], 5.6, 4.6); blob(g, "#100a08", [[d * 2.5 + k * 9 - 3, 1 - lift], [d * 2.5 + k * 9 - 3, -4 - lift], [d * 2.5 + k * 9 + 3, -3 - lift], [d * 2.5 + k * 9 + 7, 1 - lift]]); }
    g.translate(0, -bob);
    // A long coat, patched, with the hem in ribbons.
    poly(g, dark, [[-15 - s * 2, -3], [-11, -24], [-7, -39], [6, -40], [10, -24], [13 - s * 2, -4], [9, -8], [6, -3], [2, -8], [-2, -2], [-6, -8], [-10, -2]]);
    blob(g, coat, [[-10, -8], [-8, -27], [-3, -39], [6, -39], [9, -24], [11 - s, -7], [2, -10]]); blob(g, light, [[4, -14], [4, -28], [6, -37], [8, -26], [9, -12]]);
    for (const x of [-6, -1, 6]) curve(g, dark, 1, [x * 0.7, -28], [x, -18], [x * 1.25 - s, -7]);
    line(g, "#150d09", 2.2, [-9, -21], [9, -20]); g.fillStyle = C.brass; g.fillRect(2, -22.3, 3, 3); g.fillStyle = dark; g.fillRect(-8, -16, 5, 5); line(g, C.linenDark, 0.7, [-8, -16], [-3, -16], [-3, -11]);
    line(g, "#150d09", 1.8, [-5, -38], [8, -21]); blob(g, "#3c2a1b", [[-13, -21], [-7, -23], [-5, -13], [-12, -11]]); line(g, C.linenDark, 0.8, [-12, -18], [-6, -19]);
    if (id === "crake") {
      line(g, C.woodDark, 3, [-15, 1], [-8, -54]); line(g, C.woodLight, 1.1, [-14.3, 0], [-7.4, -52]); blob(g, C.ironDark, [[-12.5, -50], [-12, -67], [-7, -71], [-2, -66], [-4, -50]]); blob(g, C.iron, [[-8, -53], [-7, -67], [-4, -65], [-5, -53]]); oval(g, C.blood, -7.5, -66, 3, 1.6, 0.2); hand(g, C.skinMid, -10.5, -34, 0.2, 5, 4, 0.5, 1.6);
      blob(g, C.skinMid, [[-5, -45], [0, -51], [8, -49], [10, -43], [7, -37], [-3, -38]]); blob(g, C.skin, [[3, -47], [8, -48], [9, -43], [6, -41]]);
      blob(g, "#8d8676", [[-2, -42], [9, -43], [10, -34], [4, -27], [0, -34]]); for (let i = 0; i < 5; i++) line(g, "#b3ac98", 0.8, [1 + i * 1.6, -41], [2 + i, -32 + (i % 2) * 2]);
      blob(g, "#14110e", [[-15, -47], [-4, -51], [16, -47], [2, -46]]); blob(g, "#1e1a16", [[-7, -48], [-6, -59], [1, -61], [7, -59], [8, -48]]); line(g, C.blood, 1.6, [-6, -50], [8, -50]); oval(g, C.hole, 6, -44.8, 1.8, 1.4); oval(g, "#e8c98a", 6.4, -44.8, 0.6); line(g, C.rawDark, 0.9, [3, -47], [4, -41]);
    } else if (id === "isolde") {
      blob(g, "#6d2f1a", [[-9, -40], [-10, -53], [1, -58], [9, -49], [4, -37], [-3, -20 + s], [-9, -12 + s], [-13, -20]]); for (let i = 0; i < 5; i++) curve(g, i % 2 ? "#94472a" : "#431a10", 1, [-5 + i * 2, -54], [-8 + i * 1.6, -38], [-10 + i * 1.5 + s, -18]);
      blob(g, C.skinMid, [[-1, -48], [4, -52], [10, -46], [8, -38], [2, -36], [-1, -40]]); blob(g, C.skin, [[4, -50], [9, -46], [8, -40], [5, -40]]);
      // Cloth over the ears. It has not helped.
      curve(g, C.linen, 3.4, [-6, -51], [1, -56], [8, -51]); line(g, C.linen, 3.2, [-3, -51], [-3, -41]); oval(g, C.blood, -3, -45, 1.8, 2.4); line(g, C.blood, 1, [-3, -43], [-2, -36]);
      oval(g, C.hole, 6.5, -45.5, 1.5, 1.3); oval(g, "#e8c98a", 6.9, -45.5, 0.5); line(g, C.hole, 0.9, [5.5, -40.5], [8, -41]); blob(g, C.brassDark, [[-14, -9], [-12, -18], [-7, -18], [-5, -9]]); blob(g, C.brass, [[-10, -10], [-10, -17], [-7, -16], [-6, -10]]); oval(g, C.brassDark, -9.5, -8, 1.4);
    } else if (id === "judith") {
      // Dressed for it, and the earth has not come out.
      for (const [x, y, a, b] of [[-6, -7, 6, 3], [5, -10, 5, 2.4], [-2, -17, 3, 1.6]]) oval(g, "rgba(52,34,18,.8)", x, y, a, b, 0.2); for (let i = 0; i < 4; i++) line(g, C.linenDark, 0.9, [-6, -34 + i * 3.4], [6, -35.4 + i * 3.4]);
      blob(g, "#0f0c0b", [[-9, -38], [-11, -52], [-1, -60], [9, -54], [8, -46], [1, -43], [-2, -26 + s], [-7, -14 + s], [-13, -22]]); for (let i = 0; i < 5; i++) curve(g, i % 2 ? "#3b322c" : "#1d1714", 1, [-5 + i * 2, -56], [-8 + i * 1.8, -40], [-11 + i * 1.8 + s, -17 + (i % 2) * 3]);
      blob(g, "#a8ab96", [[-1, -48], [4, -53], [9.6, -47], [8.4, -39], [3, -36], [-1, -40]]); blob(g, "#c9cbb4", [[4, -51], [9, -46], [8, -40], [5, -39.5]]); oval(g, "#5d5a4e", 6.3, -45.4, 2.6, 2.4); oval(g, C.hole, 6.6, -45.3, 1.7, 1.6); oval(g, "#dfe9c8", 7, -45.4, 0.75); line(g, C.hole, 1, [4.6, -40.8], [8.4, -41.2]);
      // Two of the nails came up with her.
      for (const [x, y, a] of [[-3, -36, 0.5], [4, -35, -0.4]]) { line(g, C.ironDark, 2, [x, y], [x + Math.sin(a) * 6, y + 6]); line(g, C.iron, 2.4, [x - 1.6, y], [x + 1.6, y]); }
      for (const d of [-1, 1]) poly(g, "#c4b48e", [[-8, -47], [-8 + d * 5.4, -51 + Math.abs(s) * 2], [-8 + d * 4.4, -45]]); line(g, "#2d231b", 1.6, [-8, -49], [-8, -44.6]);
    } else if (id === "yesterday") {
      // Most of it has run down. What is left is holding the shape of a person out of habit.
      for (const [x, y, l] of [[-11, -20, 13], [-5, -10, 9], [7, -12, 10], [11, -23, 12]]) { line(g, "#e0bf74", 3, [x, y], [x + 0.6, y + l]); oval(g, "#f3dc9c", x + 0.6, y + l, 2, 2.6); }
      blob(g, "#a57f3a", [[-8, -36], [-8, -50], [-3, -57], [6, -57], [10, -50], [9, -38], [1, -33]]); blob(g, "#ecd08a", [[-1, -37], [0, -53], [6, -55], [9, -48], [8, -38]]); blob(g, "#fff0bd", [[4, -39], [5, -52], [7.6, -50], [7.6, -41]]);
      for (const x of [2, 7]) { oval(g, C.hole, x, -46, 1.7, 2.3); curve(g, "#8a672c", 1.5, [x, -43.5], [x + 0.4, -39], [x, -35]); oval(g, "#ffb64a", x + 0.2, -45.6, 0.8, 1.1); } oval(g, C.hole, 5, -39.6, 1.5, 2);
      line(g, "#1a0f0a", 1.4, [1, -56], [1.6, -61]); const lean = idle ? Math.sin(p) * 1.4 : -4 - s * 1.5; oval(g, "rgba(255,190,90,.25)", 1.6 + lean * 0.4, -67, 9, 11); blob(g, "#f08a2c", [[-3.4, -60], [-2.6 + lean * 0.4, -67], [1.6 + lean, -77 - c], [5.4 + lean * 0.4, -67], [6.2, -60], [1.6, -57]]); blob(g, "#fff0bd", [[-0.6, -60], [1.6 + lean * 0.6, -69], [3.8, -60], [1.6, -58]]);
    } else if (id === "ashe") {
      // The register, held shut against her side, and birds pinned where a brooch would be.
      poly(g, "#17100c", [[-17, -14], [-15, -29], [-5, -27], [-7, -12]]); poly(g, "#6d1f18", [[-16, -15], [-14, -28], [-6, -26.5], [-8, -13.5]]); line(g, C.linen, 1.4, [-7.4, -13.5], [-5.6, -26]); line(g, C.brass, 1, [-13.5, -23], [-9, -22]); hand(g, C.skinMid, -9, -19, 2.7, 4.6, 4, 0.6, 1.5);
      for (const [x, y] of [[-1, -33], [3, -29]]) poly(g, C.linen, [[x - 3, y - 2], [x, y], [x + 3.4, y - 2.4], [x + 0.6, y + 2]]);
      // Hair scraped into a knot. The rest of it has come down since.
      oval(g, "#2a2623", -7, -53, 5, 4.6); oval(g, "#55504a", -8, -54.5, 2.4, 1.8); blob(g, "#2a2623", [[-6, -40], [-7, -51], [0, -56], [8, -52], [6, -46], [0, -42]]); for (let i = 0; i < 4; i++) curve(g, i % 2 ? "#6b665d" : "#3b3631", 0.9, [-4 + i * 2.4, -54.5], [-6 + i * 1.4, -46], [-6 + i * 0.8 - s, -33 + i * 2]);
      blob(g, C.skinMid, [[-1, -48], [4, -52], [9, -47], [8.4, -39], [3, -35.5], [-1, -40]]); blob(g, C.skin, [[4, -50], [8.4, -46], [7.6, -40], [5, -39]]);
      // A high collar, and it has been let out for her neck.
      poly(g, dark, [[-5, -35], [-3, -40], [6, -37], [8, -34], [1, -32]]); line(g, C.linen, 1.4, [-3, -39.5], [6, -36.6]); oval(g, C.blood, 6.6, -34.8, 1.3);
      // One glass is whole. There is something behind the other.
      oval(g, "#120d0a", 5.8, -45.4, 2.9, 2.8); oval(g, "#f3dfa6", 5.8, -45.4, 2.1, 2); oval(g, C.hole, 6.4, -45.4, 0.8); line(g, C.brass, 0.9, [2.8, -45.6], [-3, -47]); line(g, C.brass, 0.8, [8.6, -45.6], [10, -45.2]); line(g, C.hole, 1, [5, -40.4], [8.2, -40.2]); for (let i = 0; i < 3; i++) line(g, C.hole, 0.6, [5.6 + i, -41.3], [5.6 + i, -39.3]);
    } else {
      blob(g, dark, [[-10, -36], [-11, -51], [-2, -60], [8, -54], [11, -41], [2, -33]]); blob(g, coat, [[-6, -39], [-7, -51], [0, -57], [6, -53], [3, -46], [2, -38]]);
      blob(g, C.hole, [[0, -48], [6, -52], [10, -45], [8, -37], [1, -38]]); blob(g, C.skinMid, [[3, -46], [7, -48], [10, -43], [7, -38], [3, -39]]); oval(g, C.hole, 7, -44.3, 1.5, 1.3); oval(g, "#e8c98a", 7.4, -44.3, 0.5); line(g, C.hole, 0.9, [6, -40.3], [8.6, -40.6]);
      line(g, C.linenDark, 2.6, [-8, -37], [1, -34], [9, -38]); curve(g, C.linenMid, 2.2, [-7, -37], [-13 - s * 2, -31], [-17 - s * 3, -34 + c * 2]);
    }
    // The lamp: always held toward the dark.
    const sw = idle ? Math.sin(p) * 0.05 : s * 0.16; limb(g, dark, [[0, -34], [9, -26], [17, -31]], 6.6, 4.8); limb(g, coat, [[1, -35], [9, -27.5], [16, -31.5]], 4, 3); hand(g, C.skin, 17, -31, 0.4, 4.5, 4, 0.7, 1.5);
    g.save(); g.translate(19, -30); g.rotate(sw); curve(g, C.iron, 1.2, [-4, 5], [0, -4], [4, 5]); poly(g, C.ironDark, [[-6, 6], [-3, 2], [3, 2], [6, 6]]); g.fillStyle = "#ffcf72"; g.fillRect(-4.6, 6, 9.2, 11); oval(g, "#fff6d2", 0, 12.5, 2, 4); g.fillStyle = "#c98f3e"; g.fillRect(-4.6, 14.5, 9.2, 2.5);
    for (const x of [-4.8, 0, 4.8]) line(g, C.ironDark, x ? 1.5 : 0.7, [x, 6], [x, 17]); poly(g, C.ironDark, [[-6.5, 17], [6.5, 17], [5, 20], [-5, 20]]); g.restore();
  };
};

/* The churchyard ---------------------------------------------------------- */
export const skull = (g, x, y, z, rot = 0, col = C.skinMid) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); blob(g, col, [[-6, 0], [-7, -8], [0, -13], [7, -8], [6, 0], [3, 2], [3, 5], [-3, 5], [-3, 2]]); blob(g, C.tooth, [[1, -2], [0, -10], [5, -8], [5, -1]]); oval(g, C.hole, -2.6, -3.5, 2, 2.2); oval(g, C.hole, 2.8, -3.5, 1.9, 2.2); poly(g, C.hole, [[0, -1], [-1, 1], [1.2, 1]]); for (let i = -2; i <= 2; i++) line(g, C.hole, 0.7, [i * 1.2, 2.5], [i * 1.2, 5]); g.restore(); };
export const bone = (g, x, y, a, l, w = 2.2) => { g.save(); g.translate(x, y); g.rotate(a); line(g, C.linenMid, w, [-l / 2, 0], [l / 2, 0]); for (const e of [-1, 1]) for (const f of [-1, 1]) oval(g, C.linenMid, (e * l) / 2, f * w * 0.55, w * 0.75); line(g, C.linen, w * 0.35, [-l / 2, -w * 0.25], [l / 2, -w * 0.25]); g.restore(); };
const dirt = (g, w, h = 5) => { oval(g, "#1d150f", 0, 2, w, h); for (let i = 0; i < 9; i++) oval(g, i % 2 ? "#33271b" : "#271c13", -w * 0.8 + i * w * 0.2, 1 + ((i * 3) % 4) - 1, w * 0.17, h * 0.5); };
const slab = (g, pts, lit) => { poly(g, C.stoneDark, pts.map(([x, y]) => [x - 3, y + 1])); poly(g, C.stone, pts); poly(g, C.stoneLight, lit); };
const moss = (g, r, n, x, y, w, h) => { for (let i = 0; i < n; i++) oval(g, i % 3 ? "#39402a" : "#59603a", x + r.next() * w, y + r.next() * h, r.range(1, 3.4), r.range(0.8, 2)); };

export const props = {
  stoneA(g) { const r = createRng(2); dirt(g, 21); blob(g, C.stoneDark, [[-18, 3], [-18, -30], [-13, -46], [-2, -51], [11, -46], [15, -30], [15, 3]]); blob(g, C.stone, [[-14, 3], [-14, -30], [-9, -44], [1, -49], [13, -44], [17, -30], [17, 3]]); blob(g, C.stoneLight, [[8, 0], [9, -30], [7, -42], [13, -36], [15, -20], [14, 0]]);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) curve(g, C.stoneDark, 1.3, [1 + d * 5, -31 + i], [1 + d * (9 + i), -37 + i * 3], [1 + d * (12 - i), -31 + i * 4]); skull(g, 1, -31, 0.85, 0, C.stoneLight); for (let i = 0; i < 3; i++) line(g, "#2f2c26", 1.1, [-8, -18 + i * 5], [i === 2 ? 3 : 10, -18 + i * 5]); line(g, INK, 1.4, [16, -39], [9, -30], [12, -23], [6, -13]); moss(g, r, 12, -15, -8, 20, 10); },
  stoneB(g) { const r = createRng(5); dirt(g, 22); g.rotate(-0.2); slab(g, [[-14, 5], [-15, -31], [-9, -38], [3, -33], [8, -41], [14, -35], [14, 5]], [[7, 3], [6, -32], [9, -38], [12, -34], [12, 3]]); for (let i = 0; i < 5; i++) line(g, "#2f2c26", 1.1, [-10, -27 + i * 5], [8 - ((i * 5) % 9), -27 + i * 5]); for (let i = 0; i < 4; i++) line(g, C.rawDark, 1.3, [-7 + i * 3.4, -20], [-9 + i * 3.4, -4]); moss(g, r, 14, -14, -5, 26, 9); },
  // Somebody tried to leave.
  grave(g) { oval(g, "#17100c", 0, -2, 42, 15); oval(g, "#030202", 1, -3, 34, 10.5); for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU; oval(g, i % 2 ? "#3b2d1f" : "#291e14", Math.cos(q) * 40, -2 + Math.sin(q) * 13, 7, 4); } poly(g, C.woodDark, [[-22, -2], [-14, -9], [20, -5], [16, 2]]); line(g, C.woodLight, 1, [-18, -4], [17, -2]); flesh(g, [[14, -3], [18, -17], [11, -27]], 4, 2.6); hand(g, C.skin, 11, -27, -1.9, 9, 5, 1.3, 1.6); for (let i = 0; i < 4; i++) line(g, C.rawDark, 1, [-12 + i * 4, -6], [-9 + i * 4, -1]); skull(g, -34, -9, 0.7, -0.4); },
  cross(g) { dirt(g, 15); line(g, C.woodDark, 7, [0, 3], [1, -64]); line(g, C.wood, 3.5, [1.5, 0], [2.5, -63]); line(g, C.woodDark, 6, [-20, -46], [22, -43]); line(g, C.wood, 2.8, [-19, -47], [21, -44]);
    // Ribs, wired on.
    for (let i = 0; i < 5; i++) for (const d of [-1, 1]) curve(g, C.linenMid, 1.7, [1, -40 + i * 4], [1 + d * (10 - i), -42 + i * 4], [1 + d * (7 - i * 0.6), -34 + i * 4]); line(g, C.linen, 2.2, [1, -42], [1, -20]); skull(g, 2, -49, 0.95, 0.25); limb(g, C.linenMid, [[-3, -41], [-19, -45]], 2.2, 1.6); limb(g, C.linenMid, [[5, -41], [21, -43]], 2.2, 1.6); for (const x of [-15, 16, 1]) { oval(g, C.ironDark, x, -45, 2.4); line(g, C.iron, 0.9, [x - 3, -47], [x + 3, -42]); } hand(g, C.linenMid, 21, -43, 1.5, 6, 4, 0.8, 1); hand(g, C.linenMid, -19, -45, 1.7, 6, 4, 0.8, 1); },
  tree(g) { for (const b of [[[-4, -4], [-18, 0], [-32, 6]], [[4, -4], [16, 2], [34, 4]], [[0, -2], [4, 5], [-6, 9]]]) limb(g, "#1c1410", b, 8, 2);
    limb(g, "#1c1410", [[0, 4], [-5, -36], [4, -74]], 19, 9); limb(g, "#3b2c22", [[3, 2], [-1, -36], [6, -72]], 7, 3);
    for (const b of [[[-3, -46], [-24, -70], [-34, -104]], [[2, -60], [26, -80], [28, -116]], [[4, -74], [-6, -98], [3, -126]], [[-16, -62], [-42, -70], [-60, -62]], [[17, -74], [42, -80], [58, -102]], [[-28, -84], [-44, -98], [-46, -114]], [[27, -92], [40, -106], [40, -122]], [[-3, -92], [-16, -108], [-14, -124]]]) { limb(g, "#1c1410", b, 7, 1.6); line(g, "#3b2c22", 1, ...b.map(([x, y]) => [x + 1, y - 1])); }
    for (const [x, y] of [[-34, -104], [28, -116], [3, -126], [58, -102], [-46, -114]]) hand(g, "#1c1410", x, y, -Math.PI / 2 + x * 0.008, 13, 4, 1.3, 1.5);
    // The bark has grown around someone.
    blob(g, "#120b08", [[-9, -28], [-7, -47], [3, -50], [9, -42], [8, -27], [0, -20]]); blob(g, C.skinDark, [[-5, -30], [-4, -44], [3, -46], [6, -38], [5, -28], [0, -24]]); oval(g, C.hole, -1.5, -39, 1.7, 2.4); oval(g, C.hole, 3.5, -39, 1.5, 2.3); oval(g, C.hole, 1, -31, 2.2, 4); for (const y of [-46, -35, -25]) curve(g, "#2b1f18", 2.2, [-9, y], [0, y + 4], [9, y - 1]);
    // Bells and bones, hung to warn the living.
    for (const [x, y, l] of [[-54, -64, 20], [-30, -86, 26], [44, -84, 24]]) line(g, C.linenDark, 0.9, [x, y], [x, y + l]); blob(g, C.brassDark, [[-60, -36], [-57, -45], [-51, -45], [-48, -36]]); oval(g, C.brass, -53, -40, 2, 3); bone(g, -30, -57, 1.3, 12); bone(g, -29, -58, 1.9, 10); skull(g, 44, -54, 0.6, 0.1); },
  pew(g) { g.rotate(-0.06); g.fillStyle = C.woodDark; g.fillRect(-37, -36, 74, 10); g.fillRect(-37, -17, 74, 8); g.fillStyle = C.wood; g.fillRect(-36, -36, 72, 5); g.fillRect(-36, -17, 72, 4); for (const x of [-37, 29]) { g.fillStyle = C.woodDark; g.fillRect(x, -41, 9, 44); g.fillStyle = C.wood; g.fillRect(x + 4, -41, 4, 44); oval(g, C.woodDark, x + 4.5, -41, 6, 4); } poly(g, "#0c0705", [[2, -37], [8, -37], [12, -26], [5, -26]]); poly(g, C.woodLight, [[-3, -37], [2, -37], [5, -30]]); for (let i = 0; i < 5; i++) line(g, C.rawDark, 1.2, [-26 + i * 3.5, -34], [-28 + i * 3.5, -27]); blob(g, C.clothDark, [[-22, -14], [-16, -20], [-6, -18], [-4, -8], [-12, -4], [-24, -5]]); skull(g, 19, -20, 0.75, -0.3); candle(g, -30, -42, 9, 3.5, false); candle(g, -25, -36, 6, 3, false); },
  taper(g) { blob(g, C.waxDark, [[-24, 5], [-16, -5], [14, -5], [25, 5], [0, 9]]); skull(g, -1, -7, 1.35); for (const [x, y, h, w] of [[-14, 0, 14, 5], [13, 0, 20, 6], [-1, -23, 13, 5], [20, 3, 9, 4.5], [-20, 4, 8, 4], [6, 4, 10, 4.5]]) candle(g, x, y, h, w, false); for (const x of [-6, 5, 8]) curve(g, C.waxMid, 2.2, [x * 0.4, -22], [x, -14], [x * 1.1, -5]); },
  fence(g) { line(g, C.ironDark, 3, [-40, -32], [40, -34]); line(g, C.ironDark, 3, [-40, -9], [40, -8]); for (let i = 0; i < 7; i++) { const x = -36 + i * 12, t = i === 4 ? 14 : 0, y = -46 + (i % 2) * 2 + t * 1.5; line(g, C.ironDark, 3, [x + t * 0.3, 3], [x + t, y]); line(g, C.iron, 1, [x + 0.8, 2], [x + t + 0.8, y]); poly(g, C.ironDark, [[x + t - 3.5, y + 1], [x + t, y - 9], [x + t + 3.5, y + 1]]); } skull(g, -24, -49, 0.8, 0.15); line(g, C.blood, 1.6, [-24, -45], [-23, -28]); for (let i = 0; i < 4; i++) curve(g, "#2b3020", 1.4, [-40 + i * 24, 3], [-34 + i * 22, -14], [-42 + i * 25, -30]); },
  // She used to look the other way.
  angel(g) { dirt(g, 24); poly(g, C.stoneDark, [[-20, 3], [-17, -14], [16, -14], [19, 3]]); poly(g, C.stone, [[-8, 2], [-7, -13], [15, -13], [17, 2]]); for (const d of [-1, 1]) for (let i = 0; i < 6; i++) limb(g, i % 2 ? C.stoneDark : C.stone, [[d * 6, -54], [d * (18 + i * 2), -74 + i * 8], [d * (22 - i * 2.2), -46 + i * 7]], 5, 2);
    poly(g, C.stoneDark, [[-13, -12], [-10, -44], [-7, -60], [6, -60], [10, -44], [13, -12]]); blob(g, C.stone, [[-4, -13], [-3, -44], [0, -58], [8, -56], [9, -40], [11, -13]]); for (const x of [-5, 0, 6]) curve(g, C.stoneDark, 1.2, [x * 0.6, -44], [x, -28], [x * 1.2, -13]);
    blob(g, C.stone, [[-8, -61], [-8, -74], [0, -79], [8, -74], [8, -61], [0, -56]]); blob(g, C.stoneLight, [[1, -60], [1, -75], [6, -72], [6, -61]]); limb(g, C.stoneLight, [[-8, -53], [-13, -61], [-4, -68]], 4.5, 3); limb(g, C.stoneLight, [[9, -53], [14, -60], [6, -68]], 4.5, 3); hand(g, C.stoneLight, -4, -68, -0.3, 7, 4, 0.6, 1.9); hand(g, C.stoneLight, 6, -68, Math.PI + 0.3, 6, 3, 0.9, 1.9); for (const x of [-2.5, 3.5]) curve(g, C.rawDark, 1.7, [x, -65], [x - 0.5, -56], [x + 1, -45]); oval(g, C.hole, 0.5, -61, 2.4, 1.6); },
  coffin(g) { g.rotate(0.08); poly(g, "#120b07", [[-15, 4], [-20, -34], [-11, -60], [12, -60], [20, -34], [16, 4]]); poly(g, "#0a0504", [[-11, 1], [-15, -34], [-8, -55], [9, -55], [15, -34], [12, 1]]); blob(g, C.linenDark, [[-8, 0], [-9, -30], [-5, -44], [7, -44], [10, -30], [9, 0]]); for (let i = 0; i < 6; i++) line(g, C.linen, 1.3, [-8, -5 - i * 6], [9, -9 - i * 6]); skull(g, 1, -43, 0.95, -0.15); poly(g, C.woodDark, [[13, 6], [25, -30], [32, -54], [37, -50], [36, -26], [26, 8]]); line(g, C.woodLight, 1.2, [17, 4], [34, -50]); for (let i = 0; i < 4; i++) line(g, C.linen, 1, [21 + i * 2.5, -16 - i * 6], [27 + i * 2, -12 - i * 6]); },
  // A mourner made of sacking. It is never quite how you left it.
  effigy0(g) { dirt(g, 12); limb(g, C.woodDark, [[0, 3], [0, -60]], 5); line(g, C.woodDark, 4.5, [-27, -41], [27, -39]); poly(g, "#3a3024", [[-17, -4], [-14, -40], [-6, -51], [7, -51], [15, -39], [18, -5], [12, -11], [7, -4], [1, -12], [-5, -4], [-11, -11]]); poly(g, "#5a4c38", [[2, -14], [3, -46], [9, -46], [13, -36], [14, -12], [8, -15]]); for (const d of [-1, 1]) { poly(g, "#3a3024", [[d * 10, -46], [d * 28, -44], [d * 30, -33], [d * 24, -36], [d * 19, -31], [d * 12, -36]]); for (let i = -1; i <= 1; i++) line(g, "#8d7748", 0.9, [d * 27, -40], [d * 34, -40 + i * 3]); }
    blob(g, "#6d5d43", [[-9, -50], [-9, -66], [0, -72], [9, -66], [9, -51], [0, -46]]); blob(g, "#8f7c5a", [[2, -52], [2, -67], [7, -64], [7, -53]]); line(g, C.linenDark, 2.2, [-7, -50], [8, -50]); for (const x of [-3.5, 4]) { line(g, INK, 1.3, [x - 1.7, -62], [x + 1.7, -59]); line(g, INK, 1.3, [x + 1.7, -62], [x - 1.7, -59]); } line(g, INK, 1, [-4, -54.5], [5, -54.5]); for (let i = 0; i < 4; i++) line(g, INK, 0.8, [-3 + i * 2.3, -56], [-3 + i * 2.3, -53]); },
  effigy1(g) { props.effigy0(g); for (const x of [-3.5, 4]) { oval(g, C.hole, x, -60.5, 2.6, 3); oval(g, C.skin, x + 0.4, -60.3, 1.2); oval(g, C.hole, x + 0.6, -60.3, 0.6); } flesh(g, [[26, -39], [37, -50], [45, -41]], 3.6, 2); hand(g, C.skin, 45, -41, 0.3, 10, 5, 1.1, 1.4); },
  effigy2(g) { props.effigy1(g); flesh(g, [[-26, -40], [-36, -54], [-28, -67]], 3.6, 2); hand(g, C.skin, -28, -67, -1.2, 10, 5, 1.1, 1.4); blob(g, C.hole, [[-6, -55], [1, -57], [8, -55], [6, -46], [1, -43], [-4, -46]]); teeth(g, -5, -55, 7, -55, 6, 4, 0.9); teeth(g, 6, -46.5, -3, -46.5, 4, 3, 0.9); blob(g, C.blood, [[-4, -45], [6, -45], [4, -28], [1, -20], [-2, -30]]); },
};

/* Lying flat, under everything: [w, h, draw] ------------------------------ */
export const flats = {
  slabs(g) { for (const [x, y, w, h, q] of [[-30, -8, 30, 20, 0.05], [4, -12, 34, 22, -0.06], [-24, 16, 36, 20, -0.04], [16, 14, 26, 20, 0.1]]) { g.save(); g.translate(x, y); g.rotate(q); poly(g, "#1a140f", [[-1, 2], [w, 1], [w + 1, h], [1, h + 1]]); poly(g, "#4b4539", [[0, 0], [w - 2, 1], [w - 1, h - 3], [w * 0.5, h - 2], [2, h - 3]]); line(g, "#665e4e", 1, [2, 1.5], [w - 4, 2]); line(g, "#1a140f", 1, [w * 0.3, 1], [w * 0.45, h * 0.5], [w * 0.36, h - 3]); g.restore(); } },
  bones(g) { for (const [x, y, a, l] of [[-14, 0, 0.3, 20], [6, 8, -0.7, 17], [12, -8, 1.1, 14], [-4, -10, 2.5, 11]]) bone(g, x, y, a, l, 2.6); for (let i = 0; i < 5; i++) curve(g, C.linenMid, 1.7, [-22 + i * 5, 14], [-28 + i * 6, 5], [-18 + i * 5, -2]); skull(g, 22, 8, 0.85, 0.9); },
  roots(g) { for (const b of [[[-46, 8], [-14, -4], [12, 7], [46, -2]], [[-14, -4], [2, -18], [24, -20]], [[12, 7], [22, 18], [40, 20]]]) { curve(g, "#140d09", 6, ...b); curve(g, "#33251a", 3, ...b.map(([x, y]) => [x, y - 1])); } },
  book(g) { g.rotate(-0.3); poly(g, "#2d1310", [[-16, -9], [16, -10], [17, 10], [-15, 11]]); poly(g, C.linenMid, [[-14, -8], [0, -6], [0, 9], [-13, 9]]); poly(g, C.linen, [[0, -6], [14, -9], [15, 8], [0, 9]]); for (let i = 0; i < 5; i++) { line(g, C.linenDark, 0.8, [-12, -4 + i * 2.6], [-2, -3 + i * 2.6]); line(g, C.linenDark, 0.8, [2, -3 + i * 2.6], [13, -5 + i * 2.6]); } blob(g, C.blood, [[2, 0], [8, -5], [13, 1], [8, 7], [4, 5]]); },
  wreath(g) { for (let i = 0; i < 22; i++) { const q = (i / 22) * TAU; oval(g, i % 2 ? "#272a1a" : "#3a3a22", Math.cos(q) * 15, Math.sin(q) * 10, 4, 2, q); } for (let i = 0; i < 5; i++) { const q = i * 1.3; oval(g, C.blood, Math.cos(q) * 15, Math.sin(q) * 10, 3); oval(g, C.raw, Math.cos(q) * 15 + 0.6, Math.sin(q) * 10 - 0.6, 1.3); } line(g, C.linenMid, 2, [4, 10], [9, 20]); line(g, C.linenMid, 2, [3, 10], [0, 21]); },
};

/* What is left lying about ------------------------------------------------ */
export const items = {
  // Rendered fat. Now and then there is a fingernail in it.
  tallow(g) { blob(g, C.waxDark, [[-7, 1], [-6, -6], [0, -9], [6, -5], [7, 1], [0, 3]]); blob(g, C.wax, [[-3, -1], [-3, -6], [1, -8], [5, -4], [4, 0]]); oval(g, "#fff3c8", 2, -5, 1.5, 1); poly(g, C.raw, [[-4, -1], [-2, -4], [0, -1]]); },
  tallowBig(g) { blob(g, C.waxDark, [[-12, 1], [-11, -11], [0, -17], [11, -10], [12, 1], [0, 4]]); blob(g, C.wax, [[-7, -2], [-6, -11], [1, -15], [9, -8], [8, -1], [0, 1]]); pressedFace(g, 0.5, -7, 0.95, 0.1, 1); oval(g, "#fff3c8", 6, -9, 1.7, 1.1); curve(g, C.waxMid, 2, [-8, -6], [-9, 0], [-7, 3]); },
  oil(g) { blob(g, "#2b2519", [[-11, 1], [-11, -16], [-5, -22], [5, -22], [11, -16], [11, 1]]); blob(g, "#d39a36", [[-8, -1], [-8, -13], [0, -15], [8, -13], [8, -1]]); oval(g, C.tooth, 1, -7, 4.6); oval(g, "#56643f", 2, -7, 2.4); oval(g, C.hole, 2.2, -7, 1.2); for (const a of [-2.5, 2.4, 1.2]) line(g, C.blood, 0.7, [1 + Math.cos(a) * 4.3, -7 + Math.sin(a) * 4.3], [1 + Math.cos(a) * 2.6, -7 + Math.sin(a) * 2.6]); g.fillStyle = C.woodDark; g.fillRect(-5, -28, 10, 7); g.fillStyle = C.wood; g.fillRect(-1, -28, 5, 7); line(g, "#e9e0bd", 1.3, [8, -15], [8.5, -4]); },
  broth(g) { bone(g, -5, -16, -1.9, 15, 2.2); bone(g, 2, -17, -1.25, 13, 2); blob(g, C.ironDark, [[-16, -11], [-11, 1], [-5, 3], [5, 3], [11, 1], [16, -11]]); blob(g, C.iron, [[0, -9], [14, -10], [9, 0], [2, 1]]); oval(g, C.ironDark, 0, -11, 15.5, 5); oval(g, "#8f2618", 0, -11, 13, 3.6); oval(g, C.tooth, 6, -12, 3.2, 2.6); oval(g, C.hole, 6.6, -12.3, 1.2); oval(g, "#c8553a", -5, -10.5, 3, 1); },
  // A dead hand with a light in it. The fat knows its own.
  lure(g) { blob(g, C.linenDark, [[-8, 3], [-7, -6], [7, -6], [8, 3]]); line(g, C.blood, 2, [-6, -5], [6, -5]); blob(g, C.skinMid, [[-8, -5], [-9, -15], [0, -18], [8, -14], [7, -5]]); blob(g, C.skin, [[0, -6], [0, -15], [6, -13], [5, -6]]); for (let i = 0; i < 4; i++) { const x = -6.5 + i * 4.2; limb(g, C.skinMid, [[x, -14], [x * 1.2, -25 - (i % 3) * 1.5]], 3.7, 2.5); line(g, C.skin, 1.1, [x + 0.6, -15], [x * 1.2 + 0.5, -24]); flame(g, x * 1.2, -27 - (i % 3) * 1.5, 5); } limb(g, C.skinMid, [[7, -10], [13, -17]], 3.7, 2.5); flame(g, 13.5, -19, 5); },
  passing(g) { blob(g, C.brassDark, [[-16, 2], [-10, -10], [-8, -24], [8, -24], [10, -10], [16, 2]]); blob(g, C.brass, [[-4, 0], [-1, -10], [0, -22], [6, -22], [8, -9], [12, 0]]); line(g, C.brassLight, 1.4, [6, -5], [4, -20]); blob(g, C.hole, [[-7, -2], [-4, -11], [4, -11], [7, -2], [0, 1]]); teeth(g, -5, -9.5, 5, -9.5, 5, 4, 0.9); teeth(g, 6, -1, -5, -1, 5, 4, 0.9); oval(g, C.raw, 0, 3, 3, 4); oval(g, C.brassDark, 0, -26, 3.5); line(g, INK, 1.3, [-6, -22], [-3, -17], [-6, -13]); },
  // Torn out of something, and written on in a hurry.
  leaf(g) {
    g.save(); g.translate(0, -13); g.rotate(-0.16);
    poly(g, "#3a2413", [[-13, -15], [11, -17], [15, 13], [-10, 17]]); poly(g, "#d9c491", [[-12, -15], [-3, -13], [2, -17], [10, -15], [12, -4], [10, 2], [13, 12], [4, 14], [-1, 11], [-10, 15], [-9, 3], [-12, -3]]);
    poly(g, "#f1e2b4", [[-9, -11], [6, -12], [7, 0], [-8, 2]]); for (let i = 0; i < 7; i++) line(g, "#5b3a20", 1.2, [-8, -10 + i * 3.3], [i === 6 ? 0 : 7 - (i % 3) * 2.5, -10.6 + i * 3.3]);
    oval(g, C.blood, 6, 9, 4, 3); oval(g, C.blood, 10, 4, 1.4, 1.4); g.restore();
  },
  // For the poor of the parish. Something behind the slot is looking out.
  poorbox(g) {
    poly(g, C.woodDark, [[-19, 3], [-18, -19], [18, -19], [19, 3]]); poly(g, C.wood, [[-3, 2], [-2, -18], [15, -18], [16, 2]]); line(g, C.woodDark, 1, [-17, -8], [17, -8]);
    blob(g, C.woodDark, [[-21, -18], [-18, -30], [0, -35], [18, -30], [21, -18]]); blob(g, C.wood, [[-1, -20], [1, -32], [14, -29], [17, -20]]);
    for (const x of [-15, 11]) { g.fillStyle = C.ironDark; g.fillRect(x, -32, 4.5, 35); g.fillStyle = C.iron; g.fillRect(x + 2.5, -31, 1.2, 33); }
    g.fillStyle = C.ironDark; g.fillRect(-21, -20, 42, 4); oval(g, C.hole, -1.5, -26, 8, 3); oval(g, C.tooth, 0, -26, 2.7); oval(g, C.hole, 0.7, -26, 1.2);
    blob(g, C.brassDark, [[-6, -16], [5, -16], [6, -5], [0, -1], [-6, -5]]); blob(g, C.brass, [[-1, -15], [4, -15], [4, -6], [0, -3]]); oval(g, C.hole, 0, -11, 1.8); line(g, C.hole, 1.6, [0, -10], [0, -6]);
    curve(g, C.blood, 2, [-8, -23], [-9, -16], [-8, -9]);
  },
  // The same box, and somebody has nailed it shut from the outside.
  cursebox(g) {
    poly(g, "#160b0b", [[-19, 3], [-18, -19], [18, -19], [19, 3]]); poly(g, "#2e1414", [[-3, 2], [-2, -18], [15, -18], [16, 2]]);
    blob(g, "#160b0b", [[-22, -18], [-19, -31], [0, -37], [19, -31], [22, -18]]); blob(g, "#3a1716", [[-1, -20], [1, -34], [15, -30], [18, -20]]);
    oval(g, C.hole, 0, -10, 12, 7); for (let i = 0; i < 5; i++) { poly(g, C.tooth, [[-10 + i * 4.2, -16], [-6.4 + i * 4.2, -16], [-8.2 + i * 4.2, -10]]); poly(g, C.tooth, [[-9 + i * 4, -4], [-5.6 + i * 4, -4], [-7.3 + i * 4, -9.5]]); }
    curve(g, C.ironDark, 4, [-20, -28], [0, -20], [20, -4]); curve(g, C.iron, 1.4, [-20, -29], [0, -21], [20, -5]); curve(g, C.ironDark, 4, [20, -28], [0, -21], [-20, -4]); curve(g, C.iron, 1.4, [20, -29], [0, -22], [-20, -5]);
    oval(g, "#c2301a", 0, -21, 4.6); oval(g, C.hole, 0, -21, 1.6, 3.4);
    for (const x of [-13, 12]) line(g, C.iron, 2.2, [x, -36], [x, -29]);
  },
  reliquary(g) { g.fillStyle = C.woodDark; g.fillRect(-22, -20, 44, 22); g.fillStyle = C.wood; g.fillRect(2, -19, 19, 20); blob(g, C.woodDark, [[-24, -18], [-19, -37], [0, -41], [19, -37], [24, -18]]); blob(g, C.wood, [[0, -20], [2, -36], [15, -34], [19, -20]]); g.fillStyle = C.brassDark; g.fillRect(-23, -22, 46, 4); g.fillStyle = C.brass; for (const x of [-18, 14]) g.fillRect(x, -36, 4, 38); g.fillRect(-22, -21, 44, 1.8); oval(g, C.hole, 0, -14, 10, 11); skull(g, 0, -11, 1.15); for (const x of [-20, 0, 20]) candle(g, x, -36 - (x ? 0 : 1), 5, 3); },
  ember(g) { oval(g, "#7d210b", -2, 0, 8, 5.5); blob(g, "#d8551a", [[-7, 0], [-3, -5], [4, -5], [8, 0], [4, 5], [-4, 5]]); blob(g, "#ffd27a", [[-1, 0], [2, -3.5], [6, 0], [2, 3.5]]); oval(g, "#5a1407", 0.5, -1.5, 1.1, 1.5); oval(g, "#5a1407", 0.5, 2, 1.1, 1.3); },
  nail(g) { line(g, C.ironDark, 4, [-14, 0], [8, 0]); poly(g, C.ironDark, [[6, -2.2], [17, 0], [6, 2.2]]); line(g, "#b8ab96", 1.2, [-13, -1], [12, -0.5]); line(g, C.iron, 4, [-15, -4], [-15, 4]); oval(g, C.blood, 8, 0, 4, 1.7); },
  moth0(g) { for (const d of [-1, 1]) { blob(g, "#8f7f62", [[2, 0], [-6, d * 14], [6, d * 14], [7, d * 3]]); blob(g, "#c4b48e", [[2, d], [-2, d * 10], [4, d * 11], [5, d * 3]]); oval(g, C.hole, 0.5, d * 8, 1.5); blob(g, "#75674f", [[0, 0], [-10, d * 8], [-4, d * 9]]); } line(g, "#2d231b", 3.5, [-7, 0], [4, 0]); oval(g, C.tooth, 5.5, 0, 2.6, 2.3); oval(g, C.hole, 6.3, -1, 0.7); oval(g, C.hole, 6.3, 1, 0.7); },
  moth1(g) { for (const d of [-1, 1]) { blob(g, "#8f7f62", [[2, 0], [-6, d * 6], [6, d * 6], [7, d * 2]]); blob(g, "#c4b48e", [[2, d], [-2, d * 4.5], [4, d * 5], [5, d * 2]]); } line(g, "#2d231b", 3.5, [-7, 0], [4, 0]); oval(g, C.tooth, 5.5, 0, 2.6, 2.3); oval(g, C.hole, 6.3, -1, 0.7); oval(g, C.hole, 6.3, 1, 0.7); },
  // Folded small. You can still read some of the names.
  bird0(g) { for (const d of [-1, 1]) { poly(g, "#3a2413", [[5, 0], [-7, d * 14], [-5, d * 4], [-9, d]]); poly(g, d < 0 ? "#f4e8c4" : "#d3bf8d", [[4, 0], [-6, d * 12], [-4, d * 3.5], [-7, 0]]); line(g, "#7a5a3a", 0.8, [-1, d * 4], [-4, d * 8.5]); line(g, "#7a5a3a", 0.8, [1, d * 3], [-2, d * 7]); } poly(g, "#3a2413", [[14, 0], [4, -3.4], [-14, 0], [4, 3.4]]); poly(g, "#fff6da", [[12, 0], [4, -2], [-11, 0], [4, 2]]); oval(g, C.blood, 7, 0, 1.4); },
  bird1(g) { for (const d of [-1, 1]) { poly(g, "#3a2413", [[5, 0], [-3, d * 7.5], [-6, d * 3], [-9, d]]); poly(g, d < 0 ? "#f4e8c4" : "#d3bf8d", [[4, 0], [-3, d * 6], [-5, d * 2.5], [-7, 0]]); line(g, "#7a5a3a", 0.8, [0, d * 2.4], [-3, d * 4.6]); } poly(g, "#3a2413", [[14, 0], [4, -3.4], [-14, 0], [4, 3.4]]); poly(g, "#fff6da", [[12, 0], [4, -2], [-11, 0], [4, 2]]); oval(g, C.blood, 7, 0, 1.4); },
  candle(g) { candle(g, 0, 9, 15, 6); },
  censer(g) { flame(g, -3, -14, 8, -1); flame(g, 4, -14, 7, 1); blob(g, C.brassDark, [[-14, -2], [-11, -13], [0, -17], [11, -13], [14, -2], [9, 9], [0, 13], [-9, 9]]); blob(g, C.brass, [[0, 10], [2, -14], [9, -11], [12, -2], [8, 7]]); line(g, C.brassDark, 2.4, [-14, -3], [14, -3]); line(g, C.brassLight, 1, [-12, -4.5], [12, -4.5]); oval(g, C.hole, -4.5, 3, 2.4, 2.9); oval(g, C.hole, 4.5, 3, 2.4, 2.9); oval(g, "#f08a2c", -4.5, 3.5, 1.3, 1.6); oval(g, "#f08a2c", 4.5, 3.5, 1.3, 1.6); teeth(g, -5, 7.5, 5, 7.5, 4, 2.6, 0.9); },
  trap(g) { oval(g, "#0d0806", 0, 0, 20, 10); oval(g, C.ironDark, 0, 0, 18.5, 8.8); oval(g, "#1b130d", 0, 0, 15, 6.3); oval(g, C.raw, 0, 0, 5, 2.4); oval(g, C.rawDark, 0.8, 0.4, 3, 1.3); for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU, x = Math.cos(q) * 17, y = Math.sin(q) * 7.6; poly(g, C.tooth, [[x - 2, y + 1], [x + 2, y + 1], [x * 0.92, y - 8]]); } line(g, C.iron, 2, [17, 1], [23, 4]); oval(g, C.iron, 23, 4, 2); },
  trapshut(g) { oval(g, "#0d0806", 0, 0, 20, 8); for (const d of [-1, 1]) curve(g, C.ironDark, 4, [-18, 0], [d * 2 - 4, -20 + d], [18, 0]); curve(g, C.iron, 1.4, [-17, -1], [0, -20], [17, -1]); for (let i = 0; i < 7; i++) poly(g, C.tooth, [[-13 + i * 4.3 - 1.8, -5 - Math.sin((i + 0.5) / 7 * 3.14) * 5], [-13 + i * 4.3 + 1.8, -5 - Math.sin((i + 0.5) / 7 * 3.14) * 5], [-13 + i * 4.3, -13 - Math.sin((i + 0.5) / 7 * 3.14) * 5]]); for (let i = 0; i < 6; i++) poly(g, C.linen, [[-11 + i * 4.3 - 1.8, -3], [-11 + i * 4.3 + 1.8, -3], [-11 + i * 4.3, -11]]); blob(g, C.blood, [[-8, -3], [0, -6], [8, -3], [10, 3], [-9, 3]]); },
  // Red, so it is never mistaken for something to pick up.
  waxball(g) { blob(g, "#7a150c", [[-15, 0], [-6, -9], [6, -9], [12, 0], [6, 9], [-6, 9]]); blob(g, "#c9341c", [[-8, 0], [-3, -7], [6, -7], [10, 0], [6, 7], [-3, 7]]); oval(g, C.hole, 0, -2.5, 1.7, 2.2); oval(g, C.hole, 5.5, -2.5, 1.6, 2.2); oval(g, C.hole, 2.8, 3.6, 2.2, 2.8); line(g, "#ffb08a", 1.6, [5, -7], [9, -3]); },
};

/* Places worth walking to -------------------------------------------------- */
export const sites = {
  grave(g) {
    blob(g, "#1c120b", [[-38, 8], [-30, -8], [0, -13], [32, -8], [38, 8], [0, 18]]); blob(g, "#4a3622", [[-32, 5], [-22, -9], [2, -13], [26, -7], [32, 5], [0, 13]]); for (let i = 0; i < 16; i++) oval(g, i % 2 ? "#6b5030" : "#2a1c11", Math.sin(i * 2.4) * 27, Math.cos(i * 1.7) * 8, 3.4, 2);
    blob(g, "#26231f", [[-17, -10], [-18, -44], [-8, -57], [9, -57], [18, -44], [17, -10]]); blob(g, "#6a6358", [[-13, -12], [-13, -43], [-6, -52], [8, -52], [13, -43], [12, -12]]); skull(g, 0, -36, 1); line(g, "#3a352e", 1.6, [-8, -24], [8, -24]); line(g, "#3a352e", 1.6, [-6, -19], [6, -19]);
    limb(g, C.skinMid, [[14, 6], [19, -7]], 5, 3.6); for (let i = 0; i < 4; i++) line(g, C.skinMid, 2.6, [18 + i * 1.6, -7], [14 + i * 4.4, -17 + Math.abs(i - 1.5) * 2]);
    line(g, INK, 5, [30, -40], [35, 4]); line(g, C.wood, 3, [30, -40], [35, 4]); blob(g, C.ironDark, [[29, 0], [41, -2], [42, 13], [36, 18], [31, 13]]);
  },
  bell(g) {
    for (const x of [-27, 27]) { line(g, INK, 8, [x, 10], [x * 0.72, -62]); line(g, C.wood, 5, [x, 9], [x * 0.72, -61]); }
    line(g, INK, 9, [-28, -61], [28, -61]); line(g, C.woodDark, 6, [-28, -61], [28, -61]);
    blob(g, C.brassDark, [[-25, -8], [-15, -22], [-13, -46], [0, -57], [13, -46], [15, -22], [25, -8]]); blob(g, C.brass, [[-4, -10], [-1, -24], [0, -51], [9, -44], [11, -22], [18, -10]]); line(g, C.brassLight, 1.8, [8, -20], [6, -42]);
    blob(g, C.hole, [[-12, -12], [-8, -29], [8, -29], [12, -12], [0, -7]]); teeth(g, -8, -27, 8, -27, 6, 5, 1); teeth(g, 9, -12, -9, -12, 6, 5, 1); oval(g, C.raw, 0, -5, 4.5, 6);
    curve(g, C.linenMid, 2, [16, -58], [22, -30], [19, 2]); oval(g, C.linenMid, 19, 4, 3, 4);
  },
  shrine(g) {
    blob(g, "#1a1712", [[-32, 10], [-29, -4], [29, -4], [32, 10], [0, 15]]); poly(g, "#5d564b", [[-27, 7], [-24, -6], [24, -6], [27, 7]]);
    blob(g, C.waxDark, [[-20, -2], [-17, -34], [-11, -56], [0, -64], [11, -56], [17, -34], [20, -2]]); blob(g, C.wax, [[-8, -4], [-7, -36], [0, -59], [9, -52], [13, -32], [14, -4]]);
    pressedFace(g, 0, -44, 1.5, 0, 1); limb(g, C.waxMid, [[-14, -26], [-4, -18]], 6, 4.4); limb(g, C.wax, [[14, -26], [4, -18]], 6, 4.4); blob(g, C.hole, [[-9, -18], [9, -18], [6, -10], [-6, -10]]); oval(g, C.blood, 0, -17, 8, 2.4);
    for (const [x, y, h] of [[-26, -2, 13], [-19, 5, 9], [19, 5, 10], [26, -2, 14]]) candle(g, x, y, h, 5);
  },
};

/* The ground -------------------------------------------------------------- */
/** Trodden earth from tiled value noise: no two square feet alike, and no seam. */
/** A tile of ground that repeats without a seam. `look` recolours it and can lay a floor over the top. */
export function groundTile(size, look = {}) {
  const { seed = 4, rgb = [92, 78, 56], blood: gore = 1, blades = 1500, grass = ["rgba(15,11,7,0.6)", "rgba(118,102,66,0.3)", "rgba(52,52,32,0.55)", "rgba(142,122,80,0.2)"], stones = 80, leaves = 26, cracks = 26, floor } = look;
  const c = canvas(size, size), g = c.getContext("2d"), r = createRng(seed), img = g.createImageData(size, size), d = img.data;
  const layers = [[4, 0.42], [9, 0.26], [23, 0.18], [64, 0.14]].map(([n, a]) => ({ n, a, v: Float32Array.from({ length: n * n }, () => r.next()) })), ease = (t) => t * t * (3 - 2 * t);
  const wet = { n: 6, v: Float32Array.from({ length: 36 }, () => r.next()) };
  const at = ({ n, v }, x, y) => { const fx = (x / size) * n, fy = (y / size) * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = ease(fx - ix), ty = ease(fy - iy), a = v[(iy % n) * n + (ix % n)], b = v[(iy % n) * n + ((ix + 1) % n)], e = v[((iy + 1) % n) * n + (ix % n)], f = v[((iy + 1) % n) * n + ((ix + 1) % n)]; return a + (b - a) * tx + (e - a) * ty + (a - b - e + f) * tx * ty; };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let v = 0; for (const l of layers) v += at(l, x, y) * l.a; const m = at(wet, x, y), k = 0.42 + v * 0.95 + (r.next() - 0.5) * 0.09, blood = Math.max(0, m - 0.74) * 1.2 * gore, i = (y * size + x) * 4; d[i] = rgb[0] * k * (1 - blood * 0.1); d[i + 1] = rgb[1] * k * Math.max(0.2, 1 - blood * 1.6); d[i + 2] = rgb[2] * k * Math.max(0.2, 1 - blood * 1.4); d[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  const wrap = (x, y, m, fn) => { for (const ox of [0, x < m ? size : x > size - m ? -size : null]) for (const oy of [0, y < m ? size : y > size - m ? -size : null]) if (ox !== null && oy !== null) fn(x + ox, y + oy); };
  floor?.(g, r, size, wrap);
  for (let i = 0; i < cracks; i++) { const x = r.next() * size, y = r.next() * size, pts = [[0, 0]]; let a = r.next() * TAU; for (let k = 0; k < 6; k++) { a += r.range(-0.8, 0.8); pts.push([pts[k][0] + Math.cos(a) * 11, pts[k][1] + Math.sin(a) * 8]); } wrap(x, y, 70, (u, v) => { line(g, "rgba(12,7,4,0.55)", 1.3, ...pts.map(([p, q]) => [u + p, v + q])); line(g, "rgba(160,136,92,0.13)", 0.8, ...pts.map(([p, q]) => [u + p + 1, v + q + 1.2])); }); }
  for (let i = 0; i < blades; i++) { const x = r.next() * size, y = r.next() * size, h = r.range(3, 10), l = r.range(-5, 5), col = r.pick(grass); wrap(x, y, 14, (u, v) => curve(g, col, 1, [u, v], [u + l * 0.2, v - h * 0.7], [u + l, v - h])); }
  for (let i = 0; i < stones; i++) { const x = r.next() * size, y = r.next() * size, a = r.range(1.4, 4.4); wrap(x, y, 8, (u, v) => { oval(g, "rgba(8,5,4,0.7)", u - 0.8, v + 1.3, a * 1.1, a * 0.75); oval(g, "#5a5142", u, v, a, a * 0.66); oval(g, "#7b705a", u + a * 0.25, v - a * 0.2, a * 0.4, a * 0.22); }); }
  for (let i = 0; i < leaves; i++) { const x = r.next() * size, y = r.next() * size, a = r.next() * TAU; wrap(x, y, 10, (u, v) => { oval(g, r.chance(0.5) ? "#3b2415" : "#4a2f18", u, v, 4, 1.8, a); line(g, "#1d120b", 0.6, [u - Math.cos(a) * 4, v - Math.sin(a) * 4], [u + Math.cos(a) * 4, v + Math.sin(a) * 4]); }); }
  for (let i = 0; i < 7; i++) { const x = r.next() * size, y = r.next() * size, a = r.next() * 3; wrap(x, y, 14, (u, v) => bone(g, u, v, a, 11, 1.7)); }
  return c;
}
