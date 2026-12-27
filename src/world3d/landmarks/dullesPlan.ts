import type { Landmark, LandmarkSolid } from './registry.ts';

// The main terminal of Washington Dulles, metres; +z to the approach roads, -z to the field.
// The hall, the low strip on the field side and the old control tower follow the tiles' building
// outlines (scripts/landmark-plan.mjs); the columns' spacing and heights, the roof's dip and the
// tower's height as published. Heights count from the ground; the hall's floor is the upper road's.
export const DULLES = {
  /** 31 bays of 40 feet between 32 pairs of columns */
  bay: 12.192, bays: 31, half: 195, floor: 5.8,
  /** the glass at the floor and under the roof, front and back; the end walls */
  front: [22.2, 25.6], back: [-30.4, -33.6], ends: 190.4,
  /** the roof across the building: z and the height of its top, front edge first */
  roof: [[29.4, 24.3], [27.6, 23.3], [25, 21.6], [20, 19.1], [13, 16.9], [5, 15.5], [-4, 14.7], [-13, 14.7], [-22, 15.2], [-29, 16.1], [-34, 17], [-38.4, 18.1]], thick: 0.65,
  /** the columns' tops */
  high: 25.8, low: 18.6,
  strip: -47.6,
  tower: { x: -1.2, z: -90.6, shaft: 4.6, top: 59 },
} as const;

type P2 = [number, number];
const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const dullesColumn = (i: number) => (i - DULLES.bays / 2) * DULLES.bay;

export function dullesSolids(): LandmarkSolid[] {
  const D = DULLES, T = D.tower, out: LandmarkSolid[] = [], F = D.floor;
  out.push({ rings: [box(-D.half, D.strip, D.half, D.front[0] + 0.6)], base: 0, top: F });
  // the glass walls lean out: a step at the floor, the rest under the roof
  out.push({ rings: [box(-D.ends, D.back[0], D.ends, D.front[0])], base: F, top: 14 });
  for (let i = 0; i < D.roof.length - 1; i++) {
    const [a, b] = [D.roof[i], D.roof[i + 1]];
    out.push({ rings: [box(-D.half, b[0], D.half, a[0])], base: Math.min(a[1], b[1]) - D.thick - 0.2, top: Math.max(a[1], b[1]) });
  }
  // the columns stand before the glass, over the walk by the upper road
  for (let i = 0; i <= D.bays; i++) {
    const x = dullesColumn(i);
    out.push({ rings: [box(x - 0.9, D.front[0], x + 0.9, 25.6)], base: 0, top: 16 });
    out.push({ rings: [box(x - 0.8, 24, x + 0.8, 29.9)], base: 16, top: D.high });
    out.push({ rings: [box(x - 0.8, -36.2, x + 0.8, D.back[0])], base: F, top: D.low });
  }
  out.push({ rings: [box(T.x - T.shaft, T.z - T.shaft, T.x + T.shaft, T.z + T.shaft)], base: 0, top: 46 });
  out.push({ rings: [box(-10.3, -102.6, 7.8, -78.6)], base: 45.4, top: 49.4 });
  out.push({ rings: [box(-13.8, -99, 11.4, -82.2)], base: 49.4, top: 53.2 });
  out.push({ rings: [box(T.x - 3, T.z - 3, T.x + 3, T.z + 3)], base: 53.2, top: T.top });
  return out;
}

export const DULLES_ENTRY: Landmark = {
  id: 'dulles_airport',
  hub: 'airport',
  name: 'Аэропорт Даллес',
  city: 'Washington',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tile 14/4667/6264 (OSM buildings): anchor, turn, the hall, the low strip on the field side, the tower\'s place and trays (landmarks/dullesPlan)',
    'Wikipedia, Dulles International Airport Main Terminal: 1240 ft long, bays of 40 ft, columns of 65 and 40 ft over the upper level, the roof\'s dip 26 ft over the floor, the tower 193 ft; the floor\'s height over the ground, the columns\' shape and the glazing by eye',
  ],
  dimensionsMeters: [390, DULLES.tower.top, 132.5],
  anchor: [-77.44781, 38.9528],
  // +z to the approach roads (north), -z to the field
  heading: 179.4 * Math.PI / 180,
  bounds: [-195.6, -3, -102.8, 195.6, DULLES.tower.top, 30.2],
  lods: [420, 1500],
  clear: box(-199, -49, 199, 47),
  clearRings: [box(-14, -98, 12, -84)],
  collider: dullesSolids(),
  status: 'review_needed',
  assetRequests: [],
};
