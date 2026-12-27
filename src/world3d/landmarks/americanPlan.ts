import type { LandmarkSolid } from './registry.ts';

// What the American landmarks' plans share: boxes, and grand stairs a car rolls up (steps under 0.35 m, no steeper than 0.45).

export type Ring = [number, number][];
export const box = (x0: number, z0: number, x1: number, z1: number): Ring => [[Math.min(x0, x1), Math.min(z0, z1)], [Math.max(x0, x1), Math.min(z0, z1)], [Math.max(x0, x1), Math.max(z0, z1)], [Math.min(x0, x1), Math.max(z0, z1)]];
export const round = (x: number, z: number, r: number, n = 16): Ring => Array.from({ length: n }, (_, k) => [x + Math.cos((k + 0.5) / n * 2 * Math.PI) * r, z + Math.sin((k + 0.5) / n * 2 * Math.PI) * r]);
export const solid = (ring: Ring, base: number, top: number): LandmarkSolid => ({ rings: [ring], base, top });

/** A straight stair along z or x: across `side`, from its foot (at height y0) to its head (at y1). */
export type Stair = { along: 'x' | 'z'; side: readonly [number, number]; foot: number; head: number; y0: number; y1: number };
/** Its steps from the foot up: where each begins, where the next does, its top. */
export function stairSteps(s: Stair, rise = 0.33) {
  const n = Math.max(1, Math.ceil((s.y1 - s.y0) / rise)), at = (i: number) => s.foot + (s.head - s.foot) * i / n;
  return Array.from({ length: n }, (_, i) => ({ from: at(i), to: at(i + 1), low: s.y0 + (s.y1 - s.y0) * i / n, top: s.y0 + (s.y1 - s.y0) * (i + 1) / n }));
}
export function stairSolids(s: Stair, base = Math.min(0, s.y0) - 1): LandmarkSolid[] {
  const dir = Math.sign(s.head - s.foot);
  return stairSteps(s).map(({ from, to, top }) => solid(s.along === 'z' ? box(s.side[0], from, s.side[1], to + dir * 0.05) : box(from, s.side[0], to + dir * 0.05, s.side[1]), base, top));
}
