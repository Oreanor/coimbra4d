import type { Landmark, LandmarkSolid } from './registry.ts';

// The church of Santa Cruz in Coimbra as it stands: the Manueline front with the stone arch set before its door, the
// nave, the chancel and the sacristy, the tall square block behind them (the reliquary chapel) and the ranges round
// the Cloister of Silence. The town hall and the café beside it stay the map's own houses. landmarks/santaCruzPast
// takes the front, the nave, the chancel and the cloister from here for the monastery of 1650.
//
// Frame: +x south along the front, +z west to the square; y = 0 the ground at the anchor, in the middle of the nave.
// The church stands on its own floor, `FLOOR` lower, down where its door is; the hill climbs to the east and south.

type P = [number, number];
export const SANTA_CRUZ_FRAME = { anchor: [-8.42874, 40.21094] as [number, number], heading: -81.25 * Math.PI / 180 };

/** The ground over the anchor's, every ten metres (the map's own relief). */
const RELIEF = { x0: -110, z0: -140, step: 10, nx: 16, heights: [15.4,13.2,10.9,8.8,7.3,6.1,5.2,4.7,4.5,4.7,5.5,6.9,8.7,10.7,13,15.5,14.5,12.4,10.1,8.2,6.7,5.6,4.8,4.3,4.1,4.3,5.1,6.4,8.1,10.1,12.4,14.8,13.6,11.7,9.5,7.7,6.4,5.3,4.5,4,3.8,4,4.8,6.1,7.7,9.6,11.7,13.9,12.8,11,9.1,7.4,6.2,5.1,4.3,3.8,3.6,3.8,4.5,5.8,7.3,9.1,11.1,13.2,11.9,10.4,8.7,7.3,6.1,5,4.2,3.6,3.3,3.4,4.1,5.3,6.7,8.4,10.3,12.3,11.1,9.7,8.3,7.2,6,4.9,4.1,3.4,2.9,3,3.7,4.8,6.1,7.7,9.5,11.4,10.2,9.1,7.9,6.9,5.9,4.8,3.9,3.1,2.6,2.6,3.2,4.2,5.5,7,8.7,10.6,9.5,8.4,7.4,6.5,5.4,4.4,3.5,2.8,2.3,2.2,2.7,3.6,4.8,6.4,8.1,10,9,7.9,6.9,6,4.9,3.9,3,2.3,1.8,1.7,2.1,2.9,4.1,5.7,7.5,9.5,8.7,7.5,6.5,5.5,4.3,3.3,2.5,1.9,1.4,1.3,1.5,2.2,3.4,5,6.8,8.9,8.4,7.3,6.1,5,3.8,2.8,2,1.4,1,0.8,1,1.7,2.8,4.4,6.3,8.3,8.1,7,5.8,4.6,3.3,2.3,1.5,0.9,0.5,0.4,0.6,1.2,2.4,4,5.7,7.7,7.7,6.7,5.5,4.2,2.9,1.9,1.1,0.5,0.1,0,0.2,0.8,1.9,3.4,5.1,6.9,7.3,6.3,5.2,3.8,2.5,1.4,0.6,0.1,-0.3,-0.4,-0.2,0.4,1.4,2.9,4.4,6.1,6.7,5.8,4.7,3.3,2,0.9,0.2,-0.3,-0.6,-0.7,-0.6,0,1,2.2,3.7,5.2,6,5.1,4,2.6,1.3,0.4,-0.3,-0.7,-1,-1.1,-0.9,-0.4,0.4,1.6,2.9,4.4,5.2,4.2,3.1,1.8,0.6,-0.2,-0.8,-1.2,-1.4,-1.4,-1.3,-1,-0.3,0.7,1.9,3.4,4.2,3.2,2.1,0.9,-0.1,-0.8,-1.4,-1.6,-1.8,-1.8,-1.8,-1.5,-1.1,-0.4,0.8,2.2,3,2,1,0,-0.8,-1.5,-1.9,-2.1,-2.2,-2.3,-2.3,-2.2,-1.9,-1.4,-0.5,0.8,1.8,0.8,-0.1,-0.9,-1.6,-2.1,-2.5,-2.7,-2.8,-2.8,-2.8,-2.7,-2.6,-2.3,-1.6,-0.6] };
export function groundAt(x: number, z: number) {
  const g = RELIEF, nz = g.heights.length / g.nx;
  const fx = Math.min(g.nx - 1.0001, Math.max(0, (x - g.x0) / g.step)), fz = Math.min(nz - 1.0001, Math.max(0, (z - g.z0) / g.step));
  const i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, h = (p: number, q: number) => g.heights[q * g.nx + p];
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
}

export const CRUZ = {
  /** the church floor over the ground at the anchor */
  floor: -0.9,
  /** heights over the church floor: the scan of the front in the CES project, and old photographs scaled on it */
  front: {
    x: 0.2, half: 9.2, z: 18.9, back: 14.9,
    /** the towers' inner edge from the middle, the string courses, the change to eight sides, the cornice, the tip */
    tower: { inner: 5.3, bands: [5.7, 10.2], shoulder: 17.4, top: 22.3, tip: 28 },
    recess: { z: 17.9, top: 21.2 }, middle: { z: 18.5, half: 3.1, top: 23.2, rail: 24.3, cross: 28.9 },
    door: { half: 2.75, spring: 4.6, rise: 2.75, head: 4.9 },
    window: { half: 1.9, y0: 11.9, spring: 14.7, rise: 1.9 },
    /** the free-standing piers of the portal */
    pier: { u: 5.25, z: 19.25, r: 0.6, top: 16.6 },
  },
  /** the arch of about 1800 before the door */
  arch: { z0: 20.3, z1: 21.5, half: 3.3, open: 1.8, spring: 4.3, top: 6.7, peak: 9.2 },
  nave: { x0: -6.8, x1: 7.1, z0: -19.4, z1: 15.2, wall: 17.4, rail: 18.6, ridge: 20.2 },
  chancel: { x0: -5.9, x1: 6.6, z0: -36, z1: -19.4, eaves: 14.6, ridge: 17.8 },
  sacristy: { x0: 6.6, x1: 18.6, z0: -36.7, z1: -19.9, eaves: 12.8, ridge: 16.6 },
  /** the square block east of the chancel, of about 1731, and the low piece in its corner */
  relics: { x0: -8.5, x1: 7.2, z0: -52.6, z1: -36.4, eaves: 16.4, ridge: 21 },
  lean: { x0: 7.2, x1: 16.6, z0: -45.2, z1: -36.7, eaves: 9.4, ridge: 11.6 },
  /** the Cloister of Silence: its open court, the depth of its walks, heights over its own floor */
  court: { x0: -37.2, x1: -13.1, z0: -46.9, z1: -23, walk: 4.2, floor: 1, bays: 5, lower: 6.1, upper: 9.6 },
} as const;

/** A range of the monastery: a box with a roof; `lift`: its floor over the ground at the anchor, heights over that floor. */
export type Range = {
  box: readonly [number, number, number, number]; lift: number; eaves: number; ridge: number;
  /** the two ends of the roof along its ridge (towards −x or −z first): a gable, a hip, or closed by what stands there */
  ends?: readonly ['gable' | 'hip' | 'open', 'gable' | 'hip' | 'open'];
  /** the ridge's way, when not along the longer side */
  along?: 'x' | 'z';
  /** faces with windows: f front (+z), r right (+x), b back, l left; `hide`: faces another house stands against, not drawn */
  dress?: string; hide?: string;
  /** rows of windows: sill, head, half width */
  rows?: readonly (readonly [number, number, number])[]; bay?: number;
};

const C = CRUZ.court;
/** Today's ranges round the cloister: the old refectory and dormitory to the north, the chapter house range to the east. */
export const CLOISTER_RANGES: readonly Range[] = [
  { box: [-57.3, -51.2, -43, -17], lift: 1.6, eaves: 11.4, ridge: 15.4, ends: ['open', 'gable'], dress: 'lf', hide: 'r', rows: [[1.4, 2.7, 0.55], [5.6, 7.6, 0.6], [8.9, 10.4, 0.5]], bay: 4.1 },
  { box: [-57.6, -64.6, -8.6, -51.2], lift: 3, eaves: 11, ridge: 14.8, ends: ['gable', 'open'], dress: 'bl', hide: 'f', rows: [[1.4, 2.9, 0.55], [5, 7, 0.6], [8.3, 9.8, 0.5]], bay: 4.4 },
  { box: [-8.6, -67.8, 13.2, -52.7], lift: 4, eaves: 9, ridge: 12.8, ends: ['open', 'hip'], dress: 'br', hide: 'l', rows: [[1.3, 2.7, 0.55], [5, 6.9, 0.6]], bay: 4.4 },
];

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const solid = (ring: P[], top: number, lift: number, base = 0, ...holes: P[][]): LandmarkSolid => ({ rings: [ring, ...holes], base, top, lift });
export const rangeSolid = (r: Range): LandmarkSolid => solid(box(...r.box), r.eaves + (r.ridge - r.eaves) * 0.45, r.lift);

/** The church alone: `old` without the arch before the door, `relics` with the square block behind the chancel. */
export function churchSolids(old: boolean): LandmarkSolid[] {
  const { front: F, arch: A, nave: N, chancel: H, sacristy: S, relics: R, lean: L, floor } = CRUZ, t = F.tower.inner, out: LandmarkSolid[] = [];
  const add = (x0: number, z0: number, x1: number, z1: number, top: number, base = 0) => out.push(solid(box(x0, z0, x1, z1), top, floor, base));
  add(F.x - F.half, F.back, F.x - t, F.z, F.tower.top); add(F.x + t, F.back, F.x + F.half, F.z, F.tower.top);
  add(F.x - t, F.back, F.x + t, F.recess.z, F.recess.top); add(F.x - F.middle.half, F.recess.z, F.x + F.middle.half, F.middle.z, F.middle.top);
  for (const s of [-1, 1]) add(F.x + s * F.pier.u - 0.7, F.z, F.x + s * F.pier.u + 0.7, F.pier.z + 0.7, 14);
  add(N.x0, N.z0, N.x1, F.back, N.rail);
  add(H.x0, H.z0, H.x1, H.z1, (H.eaves + H.ridge) / 2); add(S.x0, S.z0, S.x1, S.z1, (S.eaves + S.ridge) / 2);
  if (!old) {
    // one drives nowhere under the arch, but a walker or a bike may pass
    for (const s of [-1, 1]) add(F.x + Math.min(s * A.open, s * A.half), A.z0, F.x + Math.max(s * A.open, s * A.half), A.z1, A.top);
    add(F.x - A.open, A.z0, F.x + A.open, A.z1, A.top, A.spring + A.open * 0.7);
    add(R.x0, R.z0, R.x1, R.z1, (R.eaves + R.ridge) / 2); add(L.x0, L.z0, L.x1, L.z1, L.eaves);
  }
  return out;
}
/** The walks round the Cloister of Silence, open to its court; `sides`: how far the walks run out to what stands behind them. */
export const cloisterSolid = (x0: number, z0: number, x1: number, z1: number) =>
  solid(box(x0, z0, x1, z1), C.upper + 0.6, C.floor, 0, box(C.x0, C.z0, C.x1, C.z1));

export const santaCruzSolids = (): LandmarkSolid[] => [
  ...churchSolids(false), cloisterSolid(-43, -51.2, -8.6, -18.3), ...CLOISTER_RANGES.map(rangeSolid),
  solid(box((C.x0 + C.x1) / 2 - 1.7, (C.z0 + C.z1) / 2 - 1.7, (C.x0 + C.x1) / 2 + 1.7, (C.z0 + C.z1) / 2 + 1.7), 1.1, C.floor),
];

export const SANTA_CRUZ_ENTRY: Landmark = {
  id: 'santa_cruz_coimbra',
  name: 'Церковь Санта-Круш',
  city: 'Coimbra', country: 'Portugal',
  sourceRefs: [
    'Plan and place: the outlines of the map tiles (church 38.8 × 18.4 m with its front)',
    'Heights of the front: read off the laser-scan elevation shown by the project "Santa Cruz" (CES, University of Coimbra, 2018-22) on the width of the tiles, within about half a metre',
    'Forms of the front, the portal, the arch and the cloister: photographs of the 19th century and today\'s; the statues are masses, not portraits',
    'By eye: heights of the nave, chancel, sacristy, the square block and the ranges round the cloister; their windows',
  ],
  dimensionsMeters: [76, 30, 91],
  ...SANTA_CRUZ_FRAME,
  bounds: [-60, -4, -69, 19.5, 29.6, 22.5],
  lods: [320, 1100],
  clear: [[-7.6, 16.5], [-9.8, 16.5], [-9.8, 19.8], [10.2, 19.8], [10.2, 15.9], [7.05, 15.9], [7.05, -18.6], [19.8, -18.6], [18.3, -46], [15.6, -53.5], [12.6, -69.5], [-60.2, -69.5], [-60.2, -16.9], [-8, -18.6]],
  collider: santaCruzSolids(),
  status: 'review_needed',
  assetRequests: [],
};
