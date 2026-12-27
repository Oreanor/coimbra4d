import type { Landmark, LandmarkSolid } from './registry.ts';

// Schönbrunn, metres, from the middle of its court front: +x along the front, −z over the court of
// honour to the gate, +z to the garden. Outline, wings and heights of the tiles (scripts/landmark-plan.mjs),
// drawn evenly about the middle. The three ways through the middle, the arches of the two galleries and
// the great gate stay open.

type P = [number, number];
export type Box = readonly [number, number, number, number];
export const FOOT = -2.6;
/** Heights of the main house: ground floor, cornice, rail, the belvedere over the middle. */
export const RISE = { floor: 6, cornice: 18.9, eaves: 20.3, rail: 21.5, attic: 27.4, top: 28.9 } as const;
/** The main house for x > 0 (mirrored for the other half): the end block, the step, the body, the garden risalit. */
export const END: Box = [51, -29.6, 88.9, 29];
export const STEP: Box = [34.7, -7.6, 51, 24];
export const BODY: Box = [11, 6, 34.7, 25.2];
export const RISALIT: Box = [11, 17, 18.4, 28.9];
export const MID: Box = [-11, 2.9, 11, 28.9];
export const BELVEDERE: Box = [-9.2, 8.8, 9.2, 27];
/** The three ways through the middle: where, half their width, where the arch springs. */
export const WAYS = { at: [-4.4, 0, 4.4], half: 1.6, spring: 3.5 } as const;
/** The stairs: the court's curved flight (its middle line, for x > 0), the balcony it leads to; the garden's balcony and straight flights. */
export const STAIRS = {
  flight: [[12.6, -5.6], [12.9, -3.2], [15, -1.2], [16.9, 0.9], [16.9, 3], [15, 4.5]] as readonly P[], wide: 1.25,
  court: [-14.6, 1.1, 14.6, 3.2] as Box, garden: [-6.6, 28.9, 6.6, 34] as Box, foot: 17.4, deep: 32,
} as const;

/** The low ranges round the court, for x > 0: x0, z0, x1, z1, eaves, ridge; the arch through the gallery runs along x. */
export const LOW = -1.1;
export const GALLERY = { box: [82, -60.3, 89.8, -29.6] as Box, z: -45, half: 2.6, spring: 3, h: 6.4 } as const;
export const RANGES: readonly { box: Box; eaves: number; ridge: number }[] = [
  { box: [81.2, -164.5, 97.4, -60], eaves: 8, ridge: 11.4 },
  { box: [66.7, -194, 97.6, -164], eaves: 8.4, ridge: 12.6 },
  { box: [18, -192.6, 66.7, -173.2], eaves: 7, ridge: 10.6 },
];
/** The cut corner of the court between the two ranges (x > 0). */
export const CORNER: readonly P[] = [[55.6, -173.4], [66.9, -173.4], [66.9, -163.8], [64.4, -163.8]];
/** The two short links to the outbuildings on the east, with a way through each. */
export const LINKS: readonly { box: Box; x: number }[] = [{ box: [97.2, -161.6, 113.2, -155], x: 105 }, { box: [97.2, -109.8, 112.8, -103.4], x: 108.6 }];
/** The great gate: its line, the obelisks, the pillars; the fountains in the court. */
export const GATE = { z: -183, x: 0.5, obelisk: 5.4, pillar: 11.4, end: 17.4 } as const;
export const FOUNTAINS: readonly P[] = [[-40, -116], [40, -116]];

const ringOf = ([x0, z0, x1, z1]: Box): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const mirror = ([x0, z0, x1, z1]: Box, s: number): Box => s > 0 ? [x0, z0, x1, z1] : [-x1, z0, -x0, z1];
export const round = (x: number, z: number, r: number, n: number): P[] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** The curved flight as slabs: from, to, height at the end of each. */
export function flight(steps: number): { a: P; b: P; y: number }[] {
  const L = STAIRS.flight, lens = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])), all = lens.reduce((a, b) => a + b, 0);
  const at = (t: number): P => { let d = t * all, i = 0; while (i < lens.length - 1 && d > lens[i]) d -= lens[i++]; const k = d / lens[i]; return [L[i][0] + (L[i + 1][0] - L[i][0]) * k, L[i][1] + (L[i + 1][1] - L[i][1]) * k]; };
  return Array.from({ length: steps }, (_, i) => ({ a: at(i / steps), b: at((i + 1) / steps), y: RISE.floor * (i + 1) / steps }));
}

export function schonbrunnSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, lift = 0) => out.push({ rings: [r], base, top, lift });
  const R = RISE, W = WAYS, S = STAIRS, G = GALLERY, box = (b: Box, base: number, top: number, lift = 0) => put(ringOf(b), base, top, lift);
  for (const s of [-1, 1]) {
    for (const b of [END, STEP, BODY, RISALIT]) box(mirror(b, s), FOOT, R.rail);
    box(mirror([5.96, MID[1], 11, MID[3]], s), FOOT, R.rail);
    box(mirror([1.6, MID[1], 2.8, MID[3]], s), FOOT, R.floor);
    const f = flight(5);
    for (const { a, b, y } of f) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * S.wide, nz = -(b[0] - a[0]) / l * S.wide; put(([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]] as P[]).map(([x, z]) => [x * s, z]), FOOT, y); }
    box(mirror([11, S.court[1], S.court[2], 6.2], s), FOOT, R.floor);
    // the garden's flights and the piers under both balconies
    for (let i = 0; i < 4; i++) box(mirror([S.garden[2] + (S.foot - S.garden[2]) * i / 4, S.garden[1], S.garden[2] + (S.foot - S.garden[2]) * (i + 1) / 4, S.deep], s), FOOT, R.floor * (4 - i) / 4);
    box(mirror([5.96, S.garden[1], S.garden[2], S.garden[3]], s), FOOT, R.floor);
    for (const [z0, z1] of [[S.court[1], S.court[1] + 0.8], [S.garden[3] - 0.8, S.garden[3]]]) box(mirror([1.75, z0, 2.65, z1], s), FOOT, R.floor);
    // the galleries, the low ranges, the corner
    const [x0, z0, x1, z1] = G.box;
    box(mirror([x0, z0, x1, G.z - G.half], s), FOOT, G.h, LOW); box(mirror([x0, G.z + G.half, x1, z1], s), FOOT, G.h, LOW); box(mirror([x0, G.z - G.half, x1, G.z + G.half], s), G.spring + 1.6, G.h, LOW);
    for (const r of RANGES) box(mirror(r.box, s), FOOT, r.eaves + 1, LOW);
    put(CORNER.map(([x, z]) => [x * s, z]), FOOT, RANGES[2].eaves, LOW);
  }
  box([-W.at[2] - W.half, MID[1], W.at[2] + W.half, MID[3]], W.spring + 1.2, R.rail);
  box(BELVEDERE, R.rail, R.top); box(S.court, R.floor - 0.5, R.floor); box(S.garden, R.floor - 0.5, R.floor);
  for (const { box: [x0, z0, x1, z1], x } of LINKS) { box([x0, z0, x - 1.9, z1], FOOT, 6, LOW); box([x + 1.9, z0, x1, z1], FOOT, 6, LOW); box([x - 1.9, z0, x + 1.9, z1], 4.2, 6, LOW); }
  const T = GATE;
  for (const s of [-1, 1]) {
    put(round(T.x + s * T.obelisk, T.z, 1.3, 4).map(([x, z]) => [x, z]), FOOT, 11, LOW);
    const a = T.x + s * T.pillar, b = T.x + s * T.end;
    box([Math.min(a, b), T.z - 0.35, Math.max(a, b), T.z + 0.35], FOOT, 3.4, LOW);
  }
  for (const [x, z] of FOUNTAINS) { put(round(x, z, 8.6, 12), FOOT, 0.9, LOW); put(round(x, z, 2.4, 8), 0, 3.6, LOW); }
  return out;
}

export const SCHONBRUNN_ENTRY: Landmark = {
  id: 'schonbrunn',
  name: 'Дворец Шёнбрунн',
  city: 'Vienna',
  country: 'Austria',
  sourceRefs: [
    'OpenFreeMap tile 14/8934/5682 (OSM outline and building parts with heights: the main house 25 m, its middle 29 m, the ranges of the court 6 to 8 m): anchor, turn, sizes (landmarks/schonbrunnPlan); terrarium DEM for the lifts',
    'aviewoncities.com/vienna/schonbrunn-palace: the front about 175 m; schoenbrunn.at, architectural history: Pacassi 1743 to 1749, the way through the middle and the stairs; docs/landmarks/palaces.json: 180 by 60 m; storeys, orders and roofs by eye',
  ],
  dimensionsMeters: [212, 34, 229],
  anchor: [16.312318, 48.184979],
  heading: -19.75 * Math.PI / 180,
  bounds: [-98.5, -4, -195, 113.6, 32.4, 35.5],
  lods: [420, 1600],
  clear: [[-99, -195.5], [98.5, -195.5], [98.5, -100], [92, -100], [92, 36], [-91, 36], [-91, -60], [-99, -60]],
  collider: schonbrunnSolids(),
  status: 'review_needed',
  assetRequests: [],
};
