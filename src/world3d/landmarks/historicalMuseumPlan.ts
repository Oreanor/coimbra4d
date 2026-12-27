import type { Landmark, LandmarkSolid } from './registry.ts';

// The State Historical Museum, metres, in its own frame: z along its length, to Red Square; x to the north-east.
// The outline, the blocks, the two courts and the corner towers are OSM's parts from the tiles, evened out about the
// axis; no measured heights were found, so the tents and their eagles are by eye from the blocks' tagged heights.

/** A block of the building: its plan, the eaves, the ridge of its hipped roof. */
export type Block = { x0: number; z0: number; x1: number; z1: number; eaves: number; ridge: number };
const block = (x0: number, z0: number, x1: number, z1: number, eaves: number, ridge: number): Block => ({ x0, z0, x1, z1, eaves, ridge });

export const MUSEUM = {
  plinth: 1.5,
  wings: [block(-25.6, -45, -14.4, 45.5, 18.5, 23), block(14.4, -45, 25.6, 45.5, 18.5, 23)],
  hall: block(-14.4, -12.9, 14.4, 13.4, 24, 29.5),
  south: block(-14.4, 30, 14.4, 46.2, 22, 27),
  north: block(-14.4, -55, 14.4, -29.2, 23, 31),
  /** a block in the middle of each long side, a little out of it */
  middles: [block(-26.8, -13.5, -14.4, 11.5, 21.5, 29), block(14.4, -13.5, 26.8, 11.5, 21.5, 29)],
  /** to Red Square: the lower corners, and the front between them */
  corners: [block(-26.8, 45.5, -16, 56, 16, 19), block(16, 45.5, 26.8, 56, 16, 19)],
  front: block(-6.6, 46.2, 6.6, 56, 19, 23),
  /** the two great towers of the front: x, z, half side, where the walls end, the tent's top, the eagle's */
  great: { x: 11.2, z: 52.2, half: 4.6, walls: 31, tent: 47, top: 50.5 },
  small: { z: 50.7, x: 21.4, half: 2.9, walls: 23, tent: 32, top: 34.5 },
  /** the porch before the front: the arches and the terrace on them */
  porch: { half: 6.4, z1: 60, top: 7.6 },
  /** eight-sided towers to Manege Square on square feet */
  octagon: { x: 20, z: -51, foot: 6.2, footTop: 11.5, r: 5.6, walls: 26, tent: 39, top: 42 },
  gate: { half: 5.2, z1: -61, top: 11.5, tent: 17.5 },
} as const;

const ring = (b: { x0: number; z0: number; x1: number; z1: number }): [number, number][] => [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];
const square = (x: number, z: number, h: number): [number, number][] => ring({ x0: x - h, z0: z - h, x1: x + h, z1: z + h });

export function museumSolids(): LandmarkSolid[] {
  const M = MUSEUM, out: LandmarkSolid[] = [];
  for (const b of [...M.wings, M.hall, M.south, M.north, ...M.middles, ...M.corners, M.front]) out.push({ rings: [ring(b)], base: -3, top: b.eaves + (b.ridge - b.eaves) * 0.4 });
  for (const s of [-1, 1]) {
    out.push({ rings: [square(s * M.great.x, M.great.z, M.great.half)], base: -3, top: M.great.walls }, { rings: [square(s * M.great.x, M.great.z, 2.2)], base: M.great.walls, top: M.great.tent - 4 });
    out.push({ rings: [square(s * M.small.x, M.small.z, M.small.half)], base: M.corners[0].eaves, top: M.small.walls + 4 });
    out.push({ rings: [square(s * M.octagon.x, M.octagon.z, M.octagon.foot)], base: -3, top: M.octagon.footTop }, { rings: [square(s * M.octagon.x, M.octagon.z, 4.8)], base: M.octagon.footTop, top: M.octagon.walls + 3 });
  }
  out.push({ rings: [ring({ x0: -M.porch.half, z0: 56, x1: M.porch.half, z1: M.porch.z1 })], base: -3, top: M.porch.top });
  out.push({ rings: [ring({ x0: -M.gate.half, z0: M.gate.z1, x1: M.gate.half, z1: -55 })], base: -3, top: M.gate.top });
  return out;
}

export const HISTORICAL_MUSEUM_ENTRY: Landmark = {
  id: 'historical_museum',
  name: 'Исторический музей',
  city: 'Moscow',
  country: 'Russia',
  sourceRefs: ['OpenFreeMap tile z14 (OSM building parts): outline, blocks, courts, corner towers and their tagged heights (landmarks/historicalMuseumPlan); tents and eagles by eye'],
  dimensionsMeters: [53.6, MUSEUM.great.top, 121],
  anchor: [37.617738, 55.755322],
  heading: 44.3 * Math.PI / 180,
  bounds: [-28, -3, -62, 28, MUSEUM.great.top, 61.5],
  lods: [230, 700],
  clear: [[-31, -64], [31, -64], [31, 63], [-31, 63]],
  collider: museumSolids(),
  status: 'review_needed',
  assetRequests: [],
};
