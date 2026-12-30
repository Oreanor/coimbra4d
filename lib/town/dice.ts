/** 0..1 from a seed: the n-th throw, the same however much of the house is drawn. */
export const dice = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
