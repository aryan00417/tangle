// Deterministic PRNG (Mulberry32) so wobbly shapes, card tilts, and torn edges
// stay consistent across renders instead of flickering randomly.

export function hashString(input = 'tangle') {
  let h = 2166136261;
  const str = String(input);
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seedInput = 'tangle') {
  let a = typeof seedInput === 'number' ? seedInput >>> 0 : hashString(seedInput);
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededRange(seedInput, min, max) {
  const rng = createRng(seedInput);
  return min + rng() * (max - min);
}
