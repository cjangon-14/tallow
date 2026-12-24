/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
/** Hashed spatial grid, rebuilt every step. Buckets are reused, not reallocated. */
const CELL = 48;
const SIZE = 4096;
const hash = (cx, cy) => ((cx * 73856093) ^ (cy * 19349663)) & (SIZE - 1);

export function createGrid() {
  const buckets = Array.from({ length: SIZE }, () => []);
  const used = [];
  return {
    rebuild(items) {
      for (const h of used) buckets[h].length = 0;
      used.length = 0;
      for (const it of items) {
        const h = hash(Math.floor(it.x / CELL), Math.floor(it.y / CELL));
        if (buckets[h].length === 0) used.push(h);
        buckets[h].push(it);
      }
    },
    /** Calls fn(item) for every item in cells touching the square. May include far items. */
    near(x, y, r, fn) {
      const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL);
      const y0 = Math.floor((y - r) / CELL), y1 = Math.floor((y + r) / CELL);
      for (let cy = y0; cy <= y1; cy++) {
        for (let cx = x0; cx <= x1; cx++) {
          const b = buckets[hash(cx, cy)];
          for (let i = 0; i < b.length; i++) {
            const it = b[i];
            // Different cells can share a bucket: only report each item from its own cell.
            if (Math.floor(it.x / CELL) === cx && Math.floor(it.y / CELL) === cy) fn(it);
          }
        }
      }
    },
  };
}
