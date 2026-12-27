import type { Landmark, LandmarkSolid } from './registry.ts';
import { box, solid, stairSolids, type Ring, type Stair } from './americanPlan.ts';

// The Lincoln Memorial, metres; +z east, to the pool and the Capitol, +x north; y = 0 the ground round the terrace.
// Outlines are the map's: terrace, stylobate, colonnade, the attic. Published (National Park Service, Wikipedia):
// 189.7 by 118.5 ft over the steps, 99 ft high; 36 columns 44 ft high and 7 ft 5 in thick at the foot, two more in the
// way in; terrace wall 14 ft; the hall 60 by 74 ft and 60 ft high, eight Ionic columns of 50 ft; the statue 19 ft high
// and as wide, on a pedestal of 10 ft; tripods 11 ft. The hall stands open: a car can climb the steps and drive in.

export const LINCOLN = {
  terrace: [39.4, -28.4, 28.6] as [number, number, number],
  /** the three great steps: half sizes and top of each */
  steps: [[30.6, 20.6, 5.6], [29.8, 19.7, 6.8], [28.8, 18.55, 8]] as [number, number, number][],
  axis: [27.2, 17] as [number, number],
  y: { terrace: 4.4, floor: 8, cap: 21.4, frieze: 22.6, cornice: 24, attic: 30, roof: 26.8, ceiling: 26.2 },
  attic: [21.8, 13.7] as [number, number],
  /** the hall: walls outside and inside, the way in */
  hall: { out: [22.2, 12.9], in: [20.8, 11.4], door: 6.7, lintel: 20.4 } as { out: [number, number]; in: [number, number]; door: number; lintel: number },
  /** the two rows of columns inside, before the side halls */
  rows: { x: 9.3, z: [-8, -2.9, 2.2, 7.3], r: 0.85, cap: 23.2 },
  statue: { z: -6.6, half: [2.6, 2.75], base: 10.2, top: 17.2 } as { z: number; half: [number, number]; base: number; top: number },
  cheek: [12.2, 15] as [number, number],
} as const;

export const LINCOLN_STAIRS: Stair[] = [
  { along: 'z', side: [-12.2, 12.2], foot: 46, head: 32, y0: -1.2, y1: 4.4 },
  { along: 'z', side: [-12.2, 12.2], foot: 26.9, head: 18.55, y0: 4.4, y1: 8 },
];
/** The blocks to either side of the steps: z from, to, top. */
export const CHEEKS: [number, number, number][] = [[18.55, 23.2, 8], [23.2, 32.6, 5.6], [32.6, 38.6, 4.4], [38.6, 45, 1.4]];

/** The colonnade's axes: twelve along, eight across. */
export function lincolnColumns(): [number, number][] {
  const [ax, az] = LINCOLN.axis, out: [number, number][] = [];
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) out.push([-ax + i * 2 * ax / 11, s * az]);
  for (let i = 1; i < 7; i++) for (const s of [-1, 1]) out.push([s * ax, -az + i * 2 * az / 7]);
  return out;
}

export function lincolnMemorialSolids(): LandmarkSolid[] {
  const L = LINCOLN, Y = L.y, H = L.hall, out: LandmarkSolid[] = [], put = (ring: Ring, base: number, top: number) => { out.push(solid(ring, base, top)); };
  const [tx, tz0, tz1] = L.terrace, [ox, oz] = H.out, [ix, iz] = H.in;
  put(box(-tx, tz0, tx, tz1), 0, Y.terrace); put(box(-L.cheek[1], tz1, L.cheek[1], 32), 0, Y.terrace);
  for (const [hx, hz, top] of L.steps) put(box(-hx, -hz, hx, hz), 0, top);
  for (const s of LINCOLN_STAIRS) out.push(...stairSolids(s, 0));
  for (const s of [-1, 1]) for (const [z0, z1, top] of CHEEKS) put(box(s * L.cheek[0], z0, s * L.cheek[1], z1), 0, top);
  for (const [x, z] of lincolnColumns()) put(Array.from({ length: 8 }, (_, k): [number, number] => [x + Math.cos((k + 0.5) / 4 * Math.PI) * 1.18, z + Math.sin((k + 0.5) / 4 * Math.PI) * 1.18]), Y.floor, Y.cap);
  for (const s of [-1, 1]) {
    put(box(s * L.axis[0] - 1.2, -L.axis[1] - 1.2, s * L.axis[0] + 1.2, L.axis[1] + 1.2), Y.cap, Y.cornice); put(box(-L.axis[0], s * L.axis[1] - 1.2, L.axis[0], s * L.axis[1] + 1.2), Y.cap, Y.cornice);
    put(box(s * ix, -oz, s * ox, oz), Y.floor, Y.attic); put(box(s * H.door, iz, s * ox, oz), Y.floor, Y.attic); put(box(s * 2.47 - 1.1, 11, s * 2.47 + 1.1, 13.2), Y.floor, H.lintel);
    for (const z of L.rows.z) put(box(s * L.rows.x - 0.85, z - 0.85, s * L.rows.x + 0.85, z + 0.85), Y.floor, L.rows.cap);
  }
  put(box(-ox, -oz, ox, -iz), Y.floor, Y.attic); put(box(-H.door, iz, H.door, oz), H.lintel, Y.attic); put(box(-ix, -iz, ix, iz), Y.ceiling, Y.roof);
  const S = L.statue; put(box(-S.half[0], S.z - S.half[1], S.half[0], S.z + S.half[1]), Y.floor, 14); put(box(-1.6, S.z - 2, 1.6, S.z + 1), 14, S.top);
  return out;
}

export const LINCOLN_MEMORIAL_ENTRY: Landmark = {
  id: 'lincoln_memorial',
  name: 'Мемориал Линкольна',
  city: 'Washington',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tile 14/4685/6268 (OSM building parts): anchor, turn, terrace, stylobate, colonnade, attic, the steps (landmarks/lincolnMemorialPlan)',
    'National Park Service, Lincoln Memorial Building Statistics; Wikipedia, Lincoln Memorial: 189.7 x 118.5 ft, 99 ft high, 36 columns 44 ft by 7 ft 5 in, terrace wall 14 ft, hall 60 x 74 x 60 ft, inner columns 50 ft, statue 19 ft on a pedestal of 10 ft, tripods 11 ft',
    'By eye: the entablature and attic, the side halls, the shape of the statue, the lower flight of steps',
  ],
  dimensionsMeters: [78.8, 30.2, 72],
  anchor: [-77.050172, 38.889271],
  heading: Math.PI / 2,
  bounds: [-40.2, -3.2, -29.2, 40.2, 30.6, 46.8],
  lods: [420, 1400],
  clear: box(-41, -30, 41, 47),
  clearRings: [box(-24, 36, 24, 81)],
  collider: lincolnMemorialSolids(),
  status: 'review_needed',
  assetRequests: [],
};
