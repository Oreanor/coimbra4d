import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Church of the Holy Sepulchre in the old town of Jerusalem, metres: x runs to the choir (east by north),
// z to the forecourt (south), y from the forecourt's paving. The outline follows the tiles' pieces.
export const SEPULCHRE = {
  /** the round church: middle, the wall round its gallery, the drum's top, dome, the glazed eye, the cross */
  round: { x: -12.2, z: 0.9, r: 11.9, wall: 21, drum: 23.6, dome: 32.2, eye: 33.7, cross: 36.4 },
  /** the choir's crossing: middle, drum, dome */
  choir: { x: 11.4, z: -2, r: 6.6, foot: 20.6, drum: 25.2, dome: 31.2, cross: 33.8 },
  /** the front on the forecourt: ends, face, cornices, top; middles of the two doors, the windows over them */
  front: { x0: 2.7, x1: 22.1, z: 22.8, first: 8, second: 16.1, top: 17.4, doors: [-4.2, 4.2], half: 1.9, spring: 3.7, rise: 2.2, sill: 9.4, high: 12.1 },
  /** the bell tower, cut down to its lower storeys: middle, half side, storeys, the roof's tip */
  tower: { x: -2.9, z: 27, half: 4.3, storeys: [8.6, 15.4, 22.6], tip: 24.8 },
  apse: { x: 28, z: -3.2, r: 6.6, top: 19.6 },
  court: [2.75, 22.95, 22.2, 48.6],
} as const;
/** Blocks of the church under the domes: outline, top; `eaves` windows' sill where they have a row of them. */
export const MASSES: readonly { plan: P2[]; top: number; sill?: number }[] = [
  // the round church's outer ring with chapels and rooms against it; the rooms to the west by the upper street
  { plan: [[-29.6, -18.4], [-19.3, -18.9], [-19.4, -21.1], [-1.3, -24.1], [-1.1, -21], [10.7, -22], [11.1, -16.4], [3.6, -16], [3.6, 19.1], [-6.6, 19.2], [-13.9, 18.6], [-14.2, 24], [-29.6, 23.6]], top: 12.6, sill: 7.6 },
  { plan: [[-37.9, 8.8], [-29.6, 8.8], [-29.6, 23.6], [-37.9, 23.1]], top: 12.2, sill: 9.4 },
  // the choir with the two arms of the crossing, the walk round the apse, the rooms over Calvary
  { plan: [[2.4, -9.2], [28.2, -10], [28.2, 5.2], [2.4, 5.8]], top: 20.6, sill: 15.6 },
  { plan: [[3.8, -16.4], [18.4, -16.9], [18.4, -9.4], [3.8, -9]], top: 19.8, sill: 14.6 },
  { plan: [[4.9, 5.6], [19.7, 5.2], [20.1, 18], [4.9, 18]], top: 19.8 },
  { plan: [[18.4, -16.9], [37.3, -17.1], [38, -7.4], [40, -7.2], [41.2, -5.6], [41.2, 12.1], [36.7, 11.8], [36.7, 6.6], [18.4, 6.4]], top: 10.8, sill: 6 },
  { plan: [[20.1, 6.5], [36.7, 6.7], [36.7, 24.5], [22.4, 24.3], [22.4, 22.8], [20.1, 22.8]], top: 12.4, sill: 7.4 },
  // the row of chapels along the forecourt's west side
  { plan: [[-8.8, 31.4], [2.3, 31.4], [2.3, 38.7], [-1, 41.9], [-6.6, 41.5], [-8.8, 38.8]], top: 8.4, sill: 3.4 },
  // a plain house on the street before the forecourt, its north wall set back so that the street is wide enough
  { plan: [[20.4, 55.2], [28.4, 55.4], [27.9, 60.9], [23.8, 60.6], [23.4, 65.1], [19.4, 64.8]], top: 5.4, sill: 2.4 },
];
/** The outside stair's chapel in the corner of the forecourt, the chapels' round ends towards it. */
export const PORCH = { x0: 17, x1: 22.1, z0: 22.8, z1: 27.8, top: 8.2 } as const;
export const APSES: readonly (readonly [x: number, z: number, r: number])[] = [[2.3, 35.9, 2.1]];

function solids(): LandmarkSolid[] {
  const S = SEPULCHRE, out: LandmarkSolid[] = [], add = (ring: readonly P2[], base: number, top: number) => out.push({ rings: [ring.map(([x, z]): P2 => [x, z])], base, top });
  const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ring = (x: number, z: number, r: number, n = 12): P2[] => Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * Math.PI * 2) * r, z + Math.sin(k / n * Math.PI * 2) * r]);
  for (const m of MASSES) add(m.plan, 0, m.top);
  add(box(S.front.x0, 17.6, S.front.x1, S.front.z), 0, S.front.top);
  add(ring(S.round.x, S.round.z, S.round.r), 12, S.round.drum); add(ring(S.round.x, S.round.z, S.round.r - 2), S.round.drum, 28.6); add(ring(S.round.x, S.round.z, 6), 28.6, 32);
  add(ring(S.choir.x, S.choir.z, S.choir.r), S.choir.foot - 0.2, 27.6); add(ring(S.choir.x, S.choir.z, 4.2), 27.6, 30.4);
  add(ring(S.apse.x, S.apse.z, S.apse.r), 10, S.apse.top);
  const t = S.tower; add(box(t.x - t.half - 0.5, t.z - t.half - 0.5, t.x + t.half + 0.5, t.z + t.half + 0.5), 0, t.storeys[2]);
  add(box(PORCH.x0, PORCH.z0, PORCH.x1, PORCH.z1), 0, PORCH.top); for (const [x, z, r] of APSES) add(ring(x, z, r, 8), 0, 6);
  return out;
}

export const HOLY_SEPULCHRE_ENTRY: Landmark = {
  id: 'holy_sepulchre',
  name: 'Храм Гроба Господня',
  city: 'Jerusalem',
  country: 'Jerusalem',
  sourceRefs: [
    'OpenFreeMap tile 14/9795/6665 (OSM buildings and ways): anchor, turn, outlines of the round church with its dome (23 m across), the choir with its dome, the apse, the bell tower, the forecourt (landmarks/holySepulchrePlan)',
    'Wikipedia, Church of the Holy Sepulchre: Crusader church consecrated in 1149; the bell tower left of the entrance lost its top in 1545 and more in 1719; two doors, the right one walled up; the stair and little domed chapel outside at the front\'s east corner; the round church rebuilt after the fire of 1808, its dome of 1868 on an iron frame, finished anew in 1997',
    'By eye: heights (the tiles give 34 m to the top of both domes, 24 m for the choir, 30 m for the tower, 20 m for the rest), mouldings of the front, windows of the tower, roofs and terraces, the plain rooms round the church, colours. The small wooden ladder under the right window is really there. The house at the corner of the street south of the forecourt is the map\'s, its north wall set back by 2.5 m: the mapped gap is a metre wide',
  ],
  dimensionsMeters: [80, 37, 90],
  anchor: [35.22965, 31.77848],
  heading: 5 * Math.PI / 180,
  // before the doors: the hill rises three metres from there to the street behind the round church
  seat: [8, 28],
  bounds: [-38.6, -1, -24.8, 42, SEPULCHRE.round.cross + 0.4, 65.8],
  lods: [260, 850],
  clear: [[-28.5, -23], [28, -21], [39, -14], [39, 5], [37.5, 23.5], [23, 25], [23, 29], [5.6, 29], [5.6, 49], [2.4, 49], [2.4, 42.5], [-9.6, 42.5], [-9.6, 25], [-28.5, 22.5]],
  clearRings: [[[21, 57], [27, 57], [27, 62], [21, 62]]],
  collider: solids(),
  status: 'review_needed',
  assetRequests: [],
};
