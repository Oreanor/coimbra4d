import type { Landmark, LandmarkSolid } from './registry.ts';

// Chhatrapati Shivaji Maharaj Terminus, metres; z west to the street, x south. A C round a garden,
// its outline from the tiles (scripts/landmark-plan.mjs), the anchor in the garden: the ground falls
// from +1.2 at the porch to −8 at the south wing's corner, so the floors are measured from the porch's
// ground, `lift` over the anchor's, and the walls stand on a tall basement.
export const CSMT = {
  /** the main range, the two wings (x from–to), how far they come out, the floor's and the footings' level */
  x0: -51.6, x1: 52.9, back: -57, front: -16.6, wings: [[-51.6, -25.5], [26.7, 52.9]] as const, street: 16.8, foot: -10.7, lift: 1.2,
  floors: [0, 7, 13.4, 19.4], parapet: 20.8, ridge: 29,
  /** the porch one drives through, along x: the lane's middle and half width, the arch */
  porch: { x: 0.4, half: 6.6, z: -7.3, top: 10.4, lane: -12.35, gap: 3.7, spring: 5, rise: 4 },
  /** the tower, its gable, its turrets, the eight-sided drum and dome, the statue */
  tower: { x: 0.4, half: 10, z0: -36.6, top: 29, turret: 37 },
  dome: { z: -26.6, r: 7.6, spring: 38, crown: 52, top: 58.6 },
} as const;

const C = CSMT;
const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const oct = (x: number, z: number, r: number): [number, number][] =>
  Array.from({ length: 8 }, (_, k) => [x + Math.cos((k + 0.5) * Math.PI / 4) * r, z + Math.sin((k + 0.5) * Math.PI / 4) * r] as [number, number]);
/** The round turrets at the corners of the wings and of the main range. */
export const TURRETS: readonly [number, number][] = [
  ...C.wings.flatMap(([a, b]): [number, number][] => [[a + 0.4, C.street - 0.4], [b - 0.4, C.street - 0.4]]), [C.x0 + 0.4, C.back + 0.4], [C.x1 - 0.4, C.back + 0.4],
];

export function csmtSolids(): LandmarkSolid[] {
  const P = C.porch, T = C.tower, D = C.dome, roof = (C.parapet + C.ridge) / 2, x0 = P.x - P.half, x1 = P.x + P.half;
  const out: LandmarkSolid[] = [{ rings: [box(C.x0, C.back, C.x1, C.front)], base: C.foot, top: roof }];
  for (const [a, b] of C.wings) out.push({ rings: [box(a, C.front, b, C.street)], base: C.foot, top: roof });
  for (const [x, z] of TURRETS) out.push({ rings: [oct(x, z, 2)], base: C.foot, top: 27 });
  // the porch: two front piers and the outer jambs, the room over the lane
  for (const [a, b] of [[x0, x0 + 2.4], [x1 - 2.4, x1]]) out.push({ rings: [box(a, P.lane + P.gap, b, P.z)], base: C.foot, top: P.top });
  out.push({ rings: [box(x0, C.front, x1, P.z)], base: P.spring + P.rise, top: P.top });
  out.push({ rings: [box(T.x - T.half, T.z0, T.x + T.half, C.front)], base: roof, top: T.top });
  for (const sx of [-1, 1]) for (const z of [T.z0 + 0.6, C.front - 0.6]) out.push({ rings: [oct(T.x + sx * (T.half - 0.6), z, 1.9)], base: C.parapet, top: T.turret + 2 });
  out.push({ rings: [oct(T.x, D.z, D.r + 0.4)], base: T.top, top: 44 }, { rings: [oct(T.x, D.z, D.r * 0.6)], base: 44, top: D.crown - 1 }, { rings: [oct(T.x, D.z, 1.2)], base: D.crown - 1, top: D.top - 0.6 });
  return out.map((s) => ({ ...s, base: (s.base ?? 0) + C.lift, top: s.top + C.lift }));
}

export const CSMT_ENTRY: Landmark = {
  id: 'csmt_mumbai',
  hub: 'station',
  name: 'Вокзал Чхатрапати-Шиваджи',
  city: 'Mumbai',
  country: 'India',
  sourceRefs: [
    'OpenFreeMap tile 14/11506/7313 (OSM building and roads): anchor, turn, the C-shaped outline and the porch with the lane under it (landmarks/mumbaiCsmtPlan); the C plan, eight-sided ribbed dome with the statue of Progress, corner turrets of the wings, arcades as in Wikipedia; the heights and the dressing by eye',
  ],
  dimensionsMeters: [108.7, 69.5, 78.5],
  anchor: [72.83521, 18.93985],
  // +z to the street (west), +x to the south
  heading: -84.4 * Math.PI / 180,
  bounds: [-53.7, C.foot + C.lift, -59.3, 55, C.dome.top + C.lift + 0.2, 19.2],
  lods: [330, 1150],
  clear: box(-53, -58, 54, 18),
  collider: csmtSolids(),
  status: 'review_needed',
  assetRequests: [],
};
