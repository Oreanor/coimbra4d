import type { LandmarkSolid } from './registry.ts';

// The Arc de Triomphe, metres; x along the long front, z to the Champs-Élysées. Published sizes
// (49.54 high, 44.82 by 22.21; the great arch 29.19 by 14.62, the small ones 18.68 by 8.44) from
// memory of the standard references; the heights of the mouldings are by eye, NOT surveyed.
export const ARC = {
  hx: 22.4, hz: 11.1, great: 7.31, greatTop: 29.19, small: 4.22, smallTop: 18.68,
  cornice: 36, attic: 38, crown: 46.4, top: 49.54,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Four piers, the masses over the small arches, the top over the great one: a car drives through both ways. */
export function arcSolids(): LandmarkSolid[] {
  const A = ARC, out: LandmarkSolid[] = [];
  for (const sx of [-1, 1]) {
    const x0 = Math.min(sx * A.great, sx * A.hx), x1 = Math.max(sx * A.great, sx * A.hx);
    for (const sz of [-1, 1]) out.push({ rings: [box(x0, Math.min(sz * A.small, sz * A.hz), x1, Math.max(sz * A.small, sz * A.hz))], base: 0, top: A.smallTop - 1 });
    out.push({ rings: [box(x0, -A.hz, x1, A.hz)], base: A.smallTop - 1, top: A.greatTop - 2 });
  }
  out.push({ rings: [box(-A.hx, -A.hz, A.hx, A.hz)], base: A.greatTop - 2, top: A.top });
  return out;
}
