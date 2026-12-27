import type { Landmark, LandmarkSolid } from './registry.ts';

// The Mound of Immortality in Bryansk (1967-1976): an earth mound of five sides, 12 m high, and on it a white concrete
// star of five blades, 18 m. The frame has +z down the parade alley, between two of the blades; angles from +x to +z.

type P2 = [number, number];
const RAY = Math.PI * 2 / 5;
/** The blades stand along these directions, and the mound's edges run down under them. */
export const RAYS = Array.from({ length: 5 }, (_, i) => 54 * Math.PI / 180 + i * RAY);

export const KURGAN = {
  /** the mound: the corner radius of its top, its height over the ground at the middle, how fast a corner goes out per metre down */
  crown: 13, top: 12, spread: 1.58, foot: -5,
  floor: 10.6,
  /** the star over the mound's top: outlines of a blade as [out, up, half its thickness] */
  leg: [[4.4, 0, 0.6], [8.9, 0, 0.62], [5.1, 5.4, 0.62], [1.2, 4.4, 0.5]],
  tip: [[1.2, 4.4, 0.5], [5.1, 5.4, 0.62], [7.4, 8, 0.62], [3.05, 8.12, 0.6], [0.3, 8.12, 0.18]],
  spire: [[0.3, 8.12, 0.18], [3.05, 8.12, 0.6], [0.78, 18, 0.24], [0.3, 18, 0.18]],
  height: 18,
  /** the red mosaic between the blades: how far out, half its width, from where to where */
  panel: { out: 3.9, half: 2.3, y0: 4.45, y1: 6.85 },
  /** the altar in the front slope: black wall, the platform before it, the steps down */
  altar: { half: 3.95, z0: 20.6, z1: 22.4, y1: 4.5 },
  platform: { half: 6.4, z0: 20.4, z1: 23.6, top: 2.35 },
  steps: { half: 5.2, z1: 27.4, count: 8, low: -0.6 },
  /** the stairs from the platform round the front edges and up the side faces, as the map has them (mirrored in x) */
  stairs: [[6.2, 22.4, 2.35], [15.4, 18.4, 4.95], [12.2, -5.6, 11.95]],
  stairWidth: 1.5,
} as const;

/** A five-sided ring, its corners `r` out, under the blades. */
export const five = (r: number): P2[] => RAYS.map((a) => [Math.cos(a) * r, Math.sin(a) * r]);
/** The corner radius of the mound at a height over the middle's ground. */
export const moundRadius = (y: number) => KURGAN.crown + (KURGAN.top - y) * KURGAN.spread;

export function kurganSolids(): LandmarkSolid[] {
  const K = KURGAN, out: LandmarkSolid[] = [];
  const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  // the slope in tiers a metre high, each as wide as the mound half way up it
  for (let y = 0; y < K.top; y++) out.push({ rings: [five(moundRadius(y + 0.5))], base: y, top: y + 1 });
  // a blade: its leg leans in, the tip stands out over it, the spire above
  const blade = (a: number, r0: number, r1: number, t: number): P2[] => {
    const c = Math.cos(a), s = Math.sin(a), at = (r: number, u: number): P2 => [c * r - s * u, s * r + c * u];
    return [at(r0, -t), at(r1, -t), at(r1, t), at(r0, t)];
  };
  for (const a of RAYS) {
    out.push({ rings: [blade(a, 3.6, 8.2, 0.62)], base: K.top, top: K.top + 2 });
    out.push({ rings: [blade(a, 2, 6.8, 0.62)], base: K.top + 2, top: K.top + 4.4 });
    out.push({ rings: [blade(a, 3, 6.9, 0.62)], base: K.top + 6.2, top: K.top + 8 });
  }
  out.push({ rings: [five(5)], base: K.top + K.panel.y0, top: K.top + K.panel.y1 });
  out.push({ rings: [five(3)], base: K.top + K.panel.y1, top: K.top + 10 });
  out.push({ rings: [five(1.7)], base: K.top + 10, top: K.top + K.height });
  const { altar: A, platform: P, steps: S } = K;
  out.push({ rings: [box(-P.half, P.z0, P.half, P.z1)], base: 0, top: P.top });
  out.push({ rings: [box(-A.half, A.z0, A.half, A.z1)], base: 0, top: A.y1 });
  for (let i = 0; i < 4; i++) out.push({ rings: [box(-S.half, P.z1, S.half, P.z1 + (S.z1 - P.z1) * (i + 1) / 4)], base: 0, top: P.top * (1 - i / 4) });
  return out;
}

export const KURGAN_ENTRY: Landmark = {
  id: 'kurgan_immortality',
  name: 'Курган Бессмертия',
  city: 'Bryansk',
  country: 'Russia',
  sourceRefs: [
    'OpenFreeMap tile 14/9755/5316 (OSM: the star\'s outline, the altar, the stairs and the five-sided path round the mound): anchor, turn, feet of the blades, stairs (landmarks/kurganImmortalityPlan)',
    'tonkosti.ru «Курган Бессмертия»: star 18 m, mound 12 m, five-sided; opened 17 October 1976, begun in May 1967. The blades\' outline and the mosaic measured off a photograph (bryanskobl.ru, 2021)',
  ],
  dimensionsMeters: [77, KURGAN.top + KURGAN.height, 73],
  anchor: [34.364416, 53.26871],
  heading: 299.4 * Math.PI / 180,
  bounds: [-39, KURGAN.foot, -40, 39, KURGAN.top + KURGAN.height, 33],
  lods: [220, 900],
  clear: [[-12, -13], [12, -13], [12, 25], [-12, 25]],
  collider: kurganSolids(),
  status: 'review_needed',
  assetRequests: [],
};
