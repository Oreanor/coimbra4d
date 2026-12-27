import type { Landmark, LandmarkSolid } from './registry.ts';

// The Doge's Palace, metres, from its courtyard: +x along the lagoon front to the east, +z to the
// lagoon. Outline, wings and heights of the tiles (scripts/landmark-plan.mjs). Two arcaded fronts, to
// the lagoon and to the Piazzetta, stand on columns one can drive between. The ground of Venice is level
// (trueGround), the columns run a little way on down into it.

type P = [number, number];
export type Quad4 = readonly [P, P, P, P];
/** The two fronts' outer faces, the arcades' depth; the eastern wing leans with the canal. */
export const BODY = { west: -43, east: 30.6, south: 43.9, north: -33.6, deep: 4.6, courtWest: -25.2, courtEast: 10, courtSouth: 17.1, end: -58.8, canalNorth: 35.2, canalSouth: 32.2, foot: -4.5 } as const;
/** Heights of the storeys: the arcade's spring, crown and floor; the loggia's; the wall; the battlements. */
export const RISE = { cap: 3.6, crown: 5.9, floor: 6.7, spring: 9.7, tracery: 13.1, wall: 13.7, cornice: 24, top: 24.7, ridge: 29.6 } as const;
/** The fronts: bays below, where the tall windows and the balcony stand along them (from the middle, to the right as seen). */
export const FRONTS = {
  south: { bays: 17, windows: [-29, -20, -11, 11, 20, 29], low: [20, 29] as number[] },
  west: { bays: 18, windows: [-31, -21.4, -11.8, 11.8, 21.4, 31], low: [] as number[] },
} as const;
/** How far each part stands over the courtyard's ground. */
export const LIFT = { front: 0, court: 0, canal: 0 } as const;

/** The eastern wing's end behind the church's choir [x0, z0, x1, z1]. */
export const NORTH: readonly [number, number, number, number][] = [[25.7, -75.2, 35.8, -57.8], [10.4, -66.3, 25.8, -57.8]];

/** The gate between palace and church and the passage behind it. */
export const PORTA = { x0: -37, x1: -24.6, x2: -12.4, x3: -4.5, z0: -41, z1: -33.6, way: 1.7, z: -37.3, spring: 3.4 } as const;
export const STAIR = { x0: -1.8, x1: 7.8, x2: 10, z0: -39.7, z1: -35.2, top: 6 } as const;
/** The Bridge of Sighs over the canal to the prison. */
export const SIGHS = { x0: 32.6, x1: 43, z0: -16.4, z1: -13, foot: 7, top: 12.6 } as const;
/** The two granite columns by the water: the winged lion's and Saint Theodore's [x, z, lift]. */
export const PILLARS: readonly [number, number, number][] = [[-55.6, 57.6, 0], [-76.8, 58.9, 0]];
export const WELLS: readonly P[] = [[-7.6, -9], [-7.6, 6]];

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const ring = (x: number, z: number, r: number, n: number): P[] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** The middles of the arcades' columns: `t` from 0 to the number of bays along a front. */
export function columnAt(front: 'south' | 'west', t: number): P {
  const B = BODY, long = front === 'south' ? B.east - B.west : B.south - B.north, s = Math.min(long - 0.6, Math.max(0.6, t / FRONTS[front].bays * long));
  return front === 'south' ? [B.west + s, B.south - 0.5] : [B.west + 0.5, B.north + s];
}

export function dogesPalaceSolids(): LandmarkSolid[] {
  const B = BODY, R = RISE, out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, lift: number) => out.push({ rings: [r], base, top, lift });
  const x = B.west + B.deep, z = B.south - B.deep, roof = R.cornice + 2.4, F = LIFT.front;
  put(box(x, B.courtSouth, B.east, z), B.foot, roof, F); put(box(x, B.north, B.courtWest, B.courtSouth), B.foot, roof, F);
  put(box(B.west, z, B.east, B.south), R.crown - 0.4, R.top, F); put(box(B.west, B.north, x, z), R.crown - 0.4, R.top, F);
  // the arcades' ends
  put(box(B.east - 0.9, z, B.east, B.south), B.foot, R.top, F); put(box(B.west, B.north, x, B.north + 0.9), B.foot, R.top, F);
  for (const front of ['south', 'west'] as const) for (let i = front === 'south' ? 0 : 1; i < FRONTS[front].bays; i++) {
    const [cx, cz] = front === 'south' ? columnAt(front, i) : columnAt(front, FRONTS.west.bays - i);
    put(ring(cx, cz, 0.62, 6), B.foot, R.crown, F);
  }
  put([[B.courtEast, B.end], [B.canalNorth, B.end + 0.6], [B.canalSouth, 23.4], [B.courtEast, 23.4]], B.foot, roof, LIFT.canal);
  for (const [x0, z0, x1, z1] of NORTH) put(box(x0, z0, x1, z1), B.foot, roof, LIFT.canal);
  put(box(-5.4, -57, B.courtEast, -51), B.foot, 14, LIFT.court);
  const G = PORTA;
  put(box(G.x0, G.z0, G.x3, G.z - G.way), B.foot, 12, LIFT.court); put(box(G.x0, G.z + G.way, G.x3, G.z1 + 1.2), B.foot, 12, LIFT.court); put(box(G.x0, G.z - G.way, G.x3, G.z + G.way), G.spring + 0.9, 12, LIFT.court);
  put(box(G.x0, G.z0, G.x0 + 3, G.z1), 11, 17, LIFT.court); put(box(G.x2, G.z0, G.x3, G.z1 + 2), 11, 17, LIFT.court);
  const S = STAIR;
  for (let i = 0; i < 4; i++) put(box(S.x0 + (S.x1 - S.x0) * i / 4, S.z0, i === 3 ? S.x2 : S.x0 + (S.x1 - S.x0) * (i + 1) / 4, S.z1), -2, S.top * (i + 1) / 4, LIFT.court);
  put(box(SIGHS.x0, SIGHS.z0, SIGHS.x1, SIGHS.z1), SIGHS.foot, SIGHS.top, LIFT.canal);
  for (const [px, pz, lift] of PILLARS) { put(ring(px, pz, 2.6, 8), -3, 1.1, lift); put(ring(px, pz, 1.1, 6), 1, 17, lift); }
  for (const [wx, wz] of WELLS) put(ring(wx, wz, 1.3, 6), -1, 1.4, 0);
  return out;
}

export const DOGES_PALACE_ENTRY: Landmark = {
  id: 'doges_palace',
  name: 'Дворец дожей',
  city: 'Venice',
  country: 'Italy',
  sourceRefs: [
    'OpenFreeMap tile 14/8753/5865 (OSM outline and building parts with heights: the wings 28 to 30 m, the gate 17 m, the two columns\' steps): anchor, turn, sizes (landmarks/dogesPalacePlan); terrarium DEM for the lifts',
    'ca.wikipedia.org/wiki/Palau_Ducal (Wikiwand): the lagoon front 71.5 m long on seventeen arches; the Piazzetta front alike; docs/landmarks/palaces.json: about 24 m to the battlements; storeys, windows and lozenges by eye',
  ],
  dimensionsMeters: [122, 34, 137],
  anchor: [12.340394, 45.433985],
  heading: 15.9 * Math.PI / 180,
  bounds: [-80, -10, -76.5, 44, 31.6, 62],
  lods: [320, 1200],
  clear: [[-43.6, -41.2], [-4, -41.2], [-4, -58], [9.5, -60], [9.5, -67], [25, -67], [25, -76.5], [37, -76.5], [33, 24], [31.4, 44.8], [-43.6, 44.8]],
  clearRings: [ring(-55.6, 57.6, 4, 8), ring(-76.8, 58.9, 4, 8)],
  collider: dogesPalaceSolids(),
  status: 'review_needed',
  assetRequests: [],
};
