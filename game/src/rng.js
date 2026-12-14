// Seeded randomness: screenshots and tests replay the same lake.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const range = (rng, lo, hi) => lo + rng() * (hi - lo);
export const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
