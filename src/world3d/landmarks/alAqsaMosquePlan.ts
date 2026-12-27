import { box, from, MOUNT_HEADING, mountPlace, mountSolids } from './jerusalemMountPlan.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// Al-Aqsa Mosque on the south wall of the great platform, metres, in the plan of the whole Mount
// (jerusalemMountPlan); heights over the court. The outline follows the tiles, the bays of the porch and
// the aisles divide it evenly.
export const AQSA = {
  /** the long middle line; the hall's sides, north and south ends; how deep the porch is */
  x: -10.7, x0: -38.5, x1: 17.1, z0: 167.9, z1: 248.9, porch: 174.6,
  /** the porch: half of its middle bay, tops of the side bays and the middle one, arches [half, springing, rise] */
  middle: 4.8, side: 9.6, high: 12.2, big: [3.5, 5, 3.6], small: [2.75, 4.5, 2.9],
  /** the nave: half width, walls, ridge; the aisle beside it and the two outer ones: far edge, roof at either edge */
  nave: 5.9, eaves: 15.6, ridge: 19, aisles: [{ to: 13.4, low: 11.8, high: 13 }, { to: 27.8, low: 9.2, high: 10.4 }],
  /** the crossing before the south wall: from, half its arms' reach, its walls; the drum and the dome */
  cross: 226, arm: 18.6, tall: 15.6, drum: { x: -10.8, z: 237.1, r: 7.7, top: 21.4 }, dome: { top: 31, tip: 34.6 },
} as const;
/** The halls on either side along the south wall, the low rooms at the east end: outline, top, windows. */
export const WINGS: readonly { plan: P2[]; top: number }[] = [
  { plan: box(-77.5, 229.4, -38.5, 248.9), top: 7.8 },
  { plan: box(17.1, 223.2, 41.5, 248.7), top: 8.2 },
  { plan: [[41.5, 236.9], [55.4, 236.9], [55.4, 239.6], [69.1, 238.6], [69.1, 248.8], [41.5, 248.7]], top: 5.2 },
];
/** The round fountain between the mosque and the steps to the raised platform. */
export const FOUNTAIN = { x: -4, z: 124, r: 4.4 } as const;
/** The model's zero on the plan: before the porch. */
export const ZERO: P2 = [-10.7, 160];

/** The middles of the porch's seven bays from the west, and whether it is the middle one. */
export const BAYS = Array.from({ length: 7 }, (_, i) => { const w = (AQSA.x1 - AQSA.x0 - AQSA.middle * 2) / 6; return { x: i < 3 ? AQSA.x0 + (i + 0.5) * w : i > 3 ? AQSA.x1 - (6.5 - i) * w : AQSA.x, big: i === 3 }; });

function solids(): LandmarkSolid[] {
  const { out, add } = mountSolids(ZERO), A = AQSA, x = A.x;
  // the porch: piers between its arches, what they carry, the wall with the doors behind
  let edge: number = A.x0; for (const b of BAYS) { const h = b.big ? A.big[0] : A.small[0]; add(box(edge, A.z0, b.x - h, A.z0 + 1.6), 0, A.side); edge = b.x + h; } add(box(edge, A.z0, A.x1, A.z0 + 1.6), 0, A.side);
  add(box(A.x0, A.z0, A.x1, A.porch), 7.6, A.side); add(box(x - A.middle, A.z0, x + A.middle, A.porch), 9, A.high); for (const [a, b] of [[A.x0, A.x0 + 0.9], [A.x1 - 0.9, A.x1]]) add(box(a, A.z0, b, A.porch), 0, A.side);
  // the hall: outer aisles, the aisles by the nave, the nave, the crossing
  add(box(A.x0, A.porch, A.x1, A.z1), 0, A.aisles[1].high); add(box(x - A.aisles[0].to, A.porch, x + A.aisles[0].to, A.z1), 0, A.aisles[0].high); add(box(x - A.nave, A.porch, x + A.nave, A.cross), 0, 17.2); add(box(x - A.arm, A.cross, x + A.arm, A.z1), 0, A.tall + 0.6);
  const ring = (r: number): P2[] => Array.from({ length: 12 }, (_, k) => [A.drum.x + Math.cos(k * Math.PI / 6) * r, A.drum.z + Math.sin(k * Math.PI / 6) * r]);
  add(ring(A.drum.r + 0.3), A.tall, 26.5); add(ring(5.4), 26.5, 30);
  for (const w of WINGS) add(w.plan, 0, w.top);
  add(Array.from({ length: 12 }, (_, k): P2 => [FOUNTAIN.x + Math.cos(k * Math.PI / 6) * FOUNTAIN.r, FOUNTAIN.z + Math.sin(k * Math.PI / 6) * FOUNTAIN.r]), 0, 1.4);
  return out;
}

export const AL_AQSA_MOSQUE_ENTRY: Landmark = {
  id: 'al_aqsa_mosque',
  name: 'Мечеть Аль-Акса',
  city: 'Jerusalem',
  country: 'Jerusalem',
  sourceRefs: [
    'OpenFreeMap tile 14/9795/6665 (OSM buildings and ways): the outline of the mosque with its side halls, the place of its dome (landmarks/jerusalemMountPlan)',
    'Wikipedia, Al-Aqsa Mosque: about 83 by 56 m, seven aisles with the middle one twice as wide under a gabled roof, a front of 1065, a porch of seven arches of 1217–18 with a later middle, a dome covered with lead, pale limestone; the hall mostly of 1035–66 with parts rebuilt in 1938–42',
    'By eye, from photographs remembered: all heights (the tiles give 20 m for the hall and 35 m for the dome), the porch\'s arches and battlements, slopes of the aisles\' roofs, windows and buttresses, the side halls\' windows, the round fountain and its place',
  ],
  dimensionsMeters: [147, 36, 130],
  anchor: mountPlace(...ZERO),
  heading: MOUNT_HEADING,
  bounds: [-67.5, -1, -42.5, 80.5, AQSA.dome.tip + 0.5, 90],
  lods: [320, 1000],
  clear: from(ZERO, [[-79, 228], [-39.5, 228], [-39.5, 165.5], [18, 165.5], [18, 222], [42, 222], [42, 235.5], [70, 235.5], [70, 250.5], [-79, 250.5]]),
  collider: solids(),
  status: 'review_needed',
  assetRequests: [],
};
