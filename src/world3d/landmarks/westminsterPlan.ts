import type { LandmarkSolid } from './registry.ts';

// The Palace of Westminster, metres; x along the river to the north (the Elizabeth Tower's end),
// z to the Thames. Ranges, towers and their places follow the tiles' building parts (OSM, turned
// into this frame by scripts/landmark-plan.mjs), small courts and lean-tos left out. The towers'
// full heights (96.3, 98.5 and 91.4 m) from memory of the standard references.

/** A range: its box, eaves, ridge (0: flat behind the parapet) and which sides are dressed: f +z, b −z, l −x, r +x. */
export type Range = { x0: number; z0: number; x1: number; z1: number; eaves: number; ridge: number; sides: string };
const range = (x0: number, z0: number, x1: number, z1: number, eaves: number, ridge: number, sides: string): Range => ({ x0, z0, x1, z1, eaves, ridge, sides });

export const RANGES: readonly Range[] = [
  // the river front, higher in the middle, and the range behind it
  range(-118, 30, -49, 40, 19, 24, 'fb'), range(-49, 30, 21.7, 40.3, 23, 28.5, 'fb'), range(21.7, 30, 90.5, 40, 19, 24, 'fb'),
  range(-118, 17, -50, 26, 15, 20, 'b'), range(24, 15, 90, 25, 15, 20, 'b'),
  // the end pavilions
  range(-146, 28, -118, 50, 23, 27, 'fblr'), range(90.5, 25, 119.5, 50, 23, 27, 'fblr'),
  // the north and south fronts
  range(-146, -26, -137, 28, 20, 24, 'lr'), range(110.5, -14, 119.5, 25, 20, 24, 'lr'),
  // the Lords, the lobbies and the Commons down the middle
  range(-131, -14.6, -55, 1, 19, 24, 'fb'), range(-55, -9.6, -24, -4, 18, 24, 'fb'), range(-4, -10, 28, -4, 18, 24, 'fb'),
  range(28, -15.2, 71, 1.6, 21, 27, 'fb'), range(71, -20, 114, -4.7, 18, 24, 'fb'),
  // across to the river
  range(-19.5, 3.5, -8, 30, 21, 27, 'lr'), range(17, 0, 25, 30, 20, 26, 'lr'), range(-57, 0, -50, 30, 18, 23, 'lr'),
  // the west fronts and St Stephen's
  range(-126, -45.4, -76.4, -36.4, 18, 24, 'fb'), range(-68.5, -45.4, -19.5, -36.4, 18, 24, 'fb'),
  range(-18.5, -78, -5, -18, 20, 28, 'blr'), range(-5, -44, 34, -20, 11, 0, 'fr'), range(34, -42, 73, -33, 15, 20, 'fbr'),
];

/** Westminster Hall: one great medieval roof over low buttressed walls. */
export const HALL = { x0: -4.7, z0: -71, x1: 70.5, z1: -46, eaves: 14, ridge: 28.5 } as const;

/** The square towers on the fronts: middle, half size, top of the walls. */
export const SMALL_TOWERS: readonly [number, number, number, number][] = [
  [21.7, 34.8, 4.9, 31], [-49.1, 34.8, 4.9, 31],
  [115.2, 45, 4.9, 29], [95.2, 45, 4.9, 29], [-141.9, 45, 4.9, 29], [-122.3, 45, 4.9, 29],
  [-72.5, -40.9, 4.5, 27], [73.3, -67.7, 4.2, 20],
];

export const BIG_BEN = { x: 132.7, z: -14.6, half: 6.1, shaft: 48, stage: 6.85, dial: 54.6, stageTop: 61.6, belfry: 67.2, lantern: 77, lanternTop: 81.5, top: 96.3 } as const;
export const VICTORIA = { x: -136, z: -36.2, half: 9.6, turret: 2.6, wall: 76, turretTop: 98.5, pole: 120 } as const;
export const CENTRAL = { x: -13.5, z: -7, base: 11.4, baseTop: 27, drum: 9.2, drumTop: 48, lantern: 4.6, lanternTop: 61, top: 91.4 } as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const about = (x: number, z: number, h: number) => box(x - h, z - h, x + h, z + h);
const oct = (x: number, z: number, r: number): [number, number][] =>
  Array.from({ length: 8 }, (_, k) => [x + Math.cos((k + 0.5) * Math.PI / 4) * r, z + Math.sin((k + 0.5) * Math.PI / 4) * r] as [number, number]);

export function westminsterSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], B = BIG_BEN, V = VICTORIA, C = CENTRAL;
  for (const r of [...RANGES, HALL]) out.push({ rings: [box(r.x0, r.z0, r.x1, r.z1)], base: 0, top: r.ridge ? (r.eaves + r.ridge) / 2 : r.eaves });
  for (const [x, z, h, top] of SMALL_TOWERS) out.push({ rings: [about(x, z, h)], base: 0, top: top + 3 });
  out.push({ rings: [about(B.x, B.z, B.half)], base: 0, top: B.shaft });
  out.push({ rings: [about(B.x, B.z, B.stage)], base: B.shaft, top: B.belfry });
  out.push({ rings: [about(B.x, B.z, 4)], base: B.belfry, top: B.lanternTop });
  out.push({ rings: [about(B.x, B.z, 1.4)], base: B.lanternTop, top: B.top - 5 });
  // the Sovereign's Entrance is closed by its gates: the tower is solid
  out.push({ rings: [about(V.x, V.z, V.half)], base: 0, top: V.wall });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push({ rings: [oct(V.x + sx * V.half, V.z + sz * V.half, V.turret)], base: 0, top: V.turretTop - 9 });
  out.push({ rings: [oct(C.x, C.z, C.base)], base: 0, top: C.baseTop });
  out.push({ rings: [oct(C.x, C.z, C.drum)], base: C.baseTop, top: C.drumTop });
  out.push({ rings: [oct(C.x, C.z, C.lantern)], base: C.drumTop, top: C.lanternTop });
  out.push({ rings: [oct(C.x, C.z, 1.8)], base: C.lanternTop, top: 80 });
  return out;
}
