import type { Landmark, LandmarkSolid } from './registry.ts';

// Jewel Changi, metres; +z to the ring road, -z to Terminal 1, the airport train runs through
// along x. The oval of the base and the height are the tiles' building outline
// (scripts/landmark-plan.mjs); the shape of the roof (a ring vault with a funnel down to an
// opening off its middle) and the grid of triangles follow the structural engineers' accounts.
export const JEWEL = {
  rx: 101, rz: 76.4,
  /** where the glass starts, its crest and the lip of the opening: heights, and parts of the oval's radius */
  foot: 6.4, crest: 37, lip: 27.5, crestAt: 0.43, lipAt: 0.075,
  /** the opening lies off the middle, towards the ring road */
  shift: 8,
  /** the four gateways: the angle of each, half its width in radians, how far the glass lifts over it */
  gates: [[0, 0.17], [Math.PI / 2, 0.2], [Math.PI, 0.17], [-Math.PI / 2, 0.2]], arch: 7.6,
  /** the walkways' porches on the outline: middle, half sizes, turn */
  porches: [[92.4, 36.1, 6.5, 6.4, -0.526], [-92.5, 49.4, 8, 4.6, 0.64]],
} as const;

type P2 = [number, number];
/** A point at angle `a`, `r` of the way out to the base's edge. */
export const jewelPoint = (a: number, r: number): P2 => [Math.cos(a) * JEWEL.rx * r, Math.sin(a) * JEWEL.rz * r + JEWEL.shift * (1 - r) ** 2];
/** How far out the glass stands at a height on its way up. */
export const jewelReach = (y: number) => JEWEL.crestAt + (1 - JEWEL.crestAt) * Math.sqrt(Math.max(0, 1 - ((y - JEWEL.foot) / (JEWEL.crest - JEWEL.foot)) ** 2));
const oval = (r: number): P2[] => Array.from({ length: 28 }, (_, k) => jewelPoint(k / 28 * Math.PI * 2, r));
export const jewelPorch = ([x, z, hx, hz, a]: readonly number[]): P2[] =>
  [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([u, v]) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]);

export function jewelSolids(): LandmarkSolid[] {
  const J = JEWEL, out: LandmarkSolid[] = [{ rings: [oval(0.985)], base: 0, top: J.foot }];
  const steps = [J.foot, 13, 19, 25, 30, 34];
  for (let i = 0; i < steps.length - 1; i++) out.push({ rings: [oval(jewelReach((steps[i] + steps[i + 1]) / 2))], base: steps[i], top: steps[i + 1] });
  // the top of the ring, open over the funnel
  out.push({ rings: [oval(jewelReach(35.4)), oval(0.2).reverse()], base: 34, top: J.crest });
  for (const p of J.porches) out.push({ rings: [jewelPorch(p)], base: 0, top: 5 });
  return out;
}

export const JEWEL_CHANGI_ENTRY: Landmark = {
  id: 'jewel_changi',
  hub: 'airport',
  name: 'Джуэл Чанги',
  city: 'Singapore',
  country: 'Singapore',
  sourceRefs: [
    'OpenFreeMap tile 14/12924/8130 (OSM building 0-37 m): anchor, turn, the oval 203 x 153 m, the height (landmarks/jewelChangiPlan)',
    'STRUCTURE magazine, "Engineering an Icon", and Buro Happold: a semi-inverted ring vault about 200 x 150 m, triangular panels, the opening off the middle, the edge beam arching up over the gateways; the depth of the funnel, the base storey and the size of the panels (about twice the real) by eye',
  ],
  dimensionsMeters: [205, JEWEL.crest, 157],
  anchor: [103.98975, 1.36022],
  // +z to the ring road (south-south-west), -z to Terminal 1
  heading: -27.4 * Math.PI / 180,
  bounds: [-105.2, -3, -81, 105.2, JEWEL.crest + 0.4, 81],
  lods: [380, 1300],
  clear: oval(1.02),
  collider: jewelSolids(),
  status: 'review_needed',
  assetRequests: [],
};
