import type { LandmarkSolid } from './registry.ts';

// The Winter Palace, metres; z to Palace Square, x to the Small Hermitage. The ranges round the
// great court and the small ones follow the tiles' building outline (scripts/landmark-plan.mjs);
// 23.5 m to the cornice's balustrade. With it the Alexander Column out on the square, 47.5 m.

/** A block of the palace: its box and which sides are dressed: f +z, r +x, b −z, l −x; in capitals the plain court fronts. */
export type Block = { x0: number; z0: number; x1: number; z1: number; sides: string };
const block = (x0: number, z0: number, x1: number, z1: number, sides: string): Block => ({ x0, z0, x1, z1, sides });

export const BLOCKS: readonly Block[] = [
  // to the square: the two ends brought forward, the ranges, and the middle with the gates
  block(-104, 47, -74, 83, 'flb'), block(-74, 62.6, -36.8, 78.8, 'fB'), block(39.6, 62.6, 75, 78.8, 'fB'), block(75, 47, 118.3, 82.7, 'fr'),
  // the west side, to the Admiralty
  block(-82, -53.5, -50.4, 47, 'lR'), block(-105.4, -92.3, -51, -53.5, 'blf'),
  // the river front
  block(-51, -85.6, 52.4, -60.2, 'bF'), block(52.4, -91.4, 119, -44.8, 'brf'),
  // the east side with the cathedral's wing
  block(52.5, -44.8, 75, 47, 'L'), block(75, -17, 118, 8, 'fbr'), block(75, 28.4, 113, 47, 'br'),
];

export const PALACE = {
  base: 1, first: 8.4, cornice: 21.6, parapet: 23.6, roof: 25.6,
  /** the middle of the south front: three passages under it into the court */
  gates: { x0: -36.8, x1: 39.6, z0: 62.6, z1: 86.8, x: 1.4, step: 6.6, half: 2.2, spring: 4.2 },
  dome: { x: 93, z: -4.5, r: 5.2, drum: 34, top: 45.5 },
  column: { x: 1.4, z: 188, step: 5, base: 9.2, r: 1.8, shaft: 38, top: 47.5 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const about = (x: number, z: number, h: number) => box(x - h, z - h, x + h, z + h);

/** Where the palace's walls stand along the gates' front, the passages left out: pairs of x. */
export function gatePiers(): [number, number][] {
  const G = PALACE.gates, out: [number, number][] = [];
  let from: number = G.x0;
  for (const k of [-1, 0, 1]) { out.push([from, G.x + k * G.step - G.half]); from = G.x + k * G.step + G.half; }
  out.push([from, G.x1]);
  return out;
}

export function winterPalaceSolids(): LandmarkSolid[] {
  const P = PALACE, G = P.gates, C = P.column, D = P.dome, out: LandmarkSolid[] = [];
  for (const b of BLOCKS) out.push({ rings: [box(b.x0, b.z0, b.x1, b.z1)], base: 0, top: P.parapet });
  for (const [a, b] of gatePiers()) out.push({ rings: [box(a, G.z0, b, G.z1)], base: 0, top: G.spring + 1.4 });
  out.push({ rings: [box(G.x0, G.z0, G.x1, G.z1)], base: G.spring + 1.4, top: P.parapet });
  out.push({ rings: [about(D.x, D.z, D.r)], base: P.parapet, top: D.drum + 4 });
  out.push({ rings: [about(C.x, C.z, C.step)], base: 0, top: 1.2 }, { rings: [about(C.x, C.z, 2.9)], base: 1.2, top: C.base }, { rings: [about(C.x, C.z, C.r)], base: C.base, top: C.top - 1 });
  return out;
}
