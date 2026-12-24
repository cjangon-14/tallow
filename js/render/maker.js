/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** The mason's mark. Kept as numbers so that it is cut the same way everywhere. */
const cut = [84, 126, 55, 91, 139, 135, 146, 148];
export const mark = String.fromCharCode(...cut.map((n, i) => n - 17 - i * 3));
export const year = 2026;
/** Cut into stone: the shadow first, then the edge that catches the light. */
export function carve(g, x, y, size, wide) {
  g.save(); g.font = `bold ${size}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "alphabetic";
  const words = mark.toUpperCase(); g.fillStyle = "rgba(196,184,150,.5)"; g.fillText(words, x + 0.4, y + 0.5, wide); g.fillStyle = "#0e0b09"; g.fillText(words, x, y, wide); g.restore();
}
