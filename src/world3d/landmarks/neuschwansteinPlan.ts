import type { Landmark, LandmarkSolid } from './registry.ts';

// Neuschwanstein, metres; x along the ridge from the palas (west) to the gatehouse (east), z to
// the Pöllat gorge (south). The plan and the parts' heights follow the tiles (OSM building parts,
// scripts/landmark-plan.mjs); 65 m to the tip of the north stair tower and 45 m of the square
// tower as published. The upper court stands 6 m over the ground at the anchor; the gatehouse
// stands where the hill has already fallen away and goes down with it (`lift`).

type P = [number, number];

/** The hill along the castle's length, over the ground at the anchor (terrarium DEM): x, height. */
const HILL: readonly P[] = [[-80, -1.5], [-60, 1.6], [-40, 2.6], [-15, 1.5], [0, 0], [10, -1.2], [20, -3], [30, -5.4], [40, -8.1], [50, -10.9], [60, -13.9], [70, -17.4]];
export function hillAt(x: number) {
  const i = Math.max(1, Math.min(HILL.length - 1, HILL.findIndex((p) => p[0] > x) < 0 ? HILL.length - 1 : HILL.findIndex((p) => p[0] > x)));
  const [a, b] = [HILL[i - 1], HILL[i]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
  return a[1] + (b[1] - a[1]) * t;
}

export const NEUSCHWANSTEIN = {
  foot: -25, court: 6,
  /** the palas: two gabled blocks that meet at a flat angle; the west one a-b north, d-c south */
  west: { plan: [[-72.7, -6], [-48.2, -10.8], [-48.2, 11.2], [-67.9, 15.4]] as [P, P, P, P], eaves: 32, ridge: 46 },
  east: { x0: -48.2, z0: -7.75, x1: -14.85, z1: 7.25, eaves: 33, ridge: 45 },
  /** the north stair tower, the south one, the turret of the Knights' House: middle, radius, corbel, stage, eaves, tip */
  north: { x: -52.4, z: -11.6, r: 3.9, gallery: 42.4, drum: 2.75, stage: 52.4, eaves: 56.4, top: 65 },
  south: { x: -45.6, z: 9.9, r: 2.45, stage: 37, eaves: 42, top: 52 },
  knight: { x: 9.2, z: -17.8, r: 2.1, stage: 24, eaves: 28, top: 36 },
  /** the gabled bays on the palas: north a, north b, the winter garden, the south one */
  bays: [[-30.3, -14, -25.9, -7.6, 30, 39], [-48.4, -11.2, -43.8, -7.6, 29, 36]] as [number, number, number, number, number, number][],
  garden: [-26, -11.7, -16.8, -7.6, 26, 29] as const, annexe: [-30.1, 7.1, -19.6, 11.2, 20] as const,
  /** the Knights' House: the long range by the court, the tall middle, its sides */
  range: { x0: -17, z0: -13, x1: 29.8, z1: -7.8, eaves: 15.4, ridge: 19.6 },
  hall: { x0: -2.2, z0: -20.8, x1: 7.8, z1: -10.6, eaves: 23.5, ridge: 31 },
  wings: [[-6, -19.4, -2.2, -11, 20.5, 27], [7.8, -16.2, 14.5, -11, 20.5, 27], [-12, -16.6, -6, -11, 15.5, 19.5]] as [number, number, number, number, number, number][],
  square: { x: 34.3, z: -11.4, h: 4.6, shaft: 28, gallery: 33, drum: 3.3, crown: 38.4, top: 45 },
  /** the Bower: its long body, the bay to the court, the round bay to the gorge, the link and the corner tower */
  bower: { x0: -12.7, z0: 11.2, x1: 10.9, z1: 20.2, eaves: 13.6, ridge: 18.6 }, bay: { x0: -3.9, z0: 9.8, x1: 1.5, z1: 15.6, eaves: 14.6, ridge: 19.2 },
  round: { x: -1.3, z: 20.4, r: 2.7, eaves: 15.4, top: 22.5 },
  link: { x0: -19.6, z0: 11.2, x1: -12.7, z1: 15.8, top: 12 }, corner: { x: -12.8, z: 18.3, h: 2.6, eaves: 17, top: 23.5 },
  /** the upper court: its ground and the bulge for the choir of the keep's chapel, never built */
  terrace: [[-14.9, -7.8, 29.7, 21], [29.7, -6.9, 34.2, 12.4]] as [number, number, number, number][],
  choir: [[34.2, -3.8], [37.8, 0], [37.9, 4.9], [34.2, 8.5]] as P[],
  stair: { x0: 29.7, x1: 49, z0: 14, z1: 18.6, foot: -9.4 },
  /** the covered way from the square tower to the gatehouse, in steps down the hill: x0, x1, how far down */
  gallery: [[38.9, 44.8, -2], [44.8, 50.7, -4.4], [50.7, 56.8, -6.8]] as [number, number, number][], galleryZ: [-15, -11.4], galleryEaves: 10.4, galleryRidge: 13.6,
  parapet: { z: 21, x0: 29.7, x1: 61.8, top: 1.4 },
  /** the gatehouse; its upper parts go down with the hill by `drop`, the gate storey by `sill`, so that the road runs in on the ground */
  gate: { x0: 55.6, x1: 63.4, bay: 64.7, z: 2.75, half: 2.6, spring: 2.6, crown: 5.2, storey: 9, drop: -8, sill: -12, eaves: 16, top: 22, flank: 18,
    middle: [-4.5, 9.9], centre: [-1.3, 6.8], wings: [[-15, -4.5], [9.9, 20.4]], wingTop: 12, wingX: [56.7, 63] },
  towers: [[63.1, -14.9], [63.4, 20.6]] as P[], tower: { r: 2.1, corbel: 16.4, top: 20 },
  /** the balcony to the west: how far out of the gable, half its length, its two floors */
  balcony: { out: 1.7, half: 5.6, y0: 15, mid: 19, top: 23 },
} as const;

/** The rock under the walls: along the west and south sides of the palas, under the Bower, round the gatehouse's south end. */
export type Rock = { line: { x: number; z: number; top: number; reach: number }[]; inside: P; ground: number; follows: boolean };
const rock = (inside: P, ground: number, follows: boolean, ...line: [number, number, number, number][]): Rock =>
  ({ line: line.map(([x, z, top, reach]) => ({ x, z, top, reach })), inside, ground, follows });
export const ROCKS: readonly Rock[] = [
  rock([-50, 1], 1.5, false, [-58, -8.9, 4, 1.6], [-65, -7.5, 6, 2.6], [-72.7, -6, 8.4, 6], [-70.4, 4.6, 10.4, 9.5], [-67.9, 15.4, 9, 9], [-58, 13.3, 7.4, 8.5], [-48.6, 11.6, 9.4, 8], [-43, 10.4, 7, 7], [-33, 7.4, 9.6, 8.5],
    [-30.2, 11.2, 7.6, 6], [-20, 13.4, 5.8, 5], [-18.6, 15.8, 5, 5], [-15.6, 18, 7, 5], [-13.6, 20.9, 6.4, 5], [-9.6, 20.9, 7.6, 5], [-5, 20.2, 5, 5], [-1.3, 23, 6.8, 5], [5, 20.2, 4.6, 5], [11, 20.2, 6, 5.5], [20, 21, 4.4, 5], [29.7, 21, 3, 5]),
  rock([30, 0], 0, true, [31, 21.2, 0.2, 4], [40, 21.2, 1, 3.6], [50, 21.2, 0.3, 4.4], [58, 21.2, 1.6, 4], [63, 22.6, 2.2, 4.4], [65.4, 20.4, 1.6, 3.4], [63.2, 13, 0.8, 1.6]),
];

/** The level the rock runs out at: the ground, for one that follows it, else a little over the hill under it. */
export const rockGround = (r: Rock, x: number) => r.follows ? r.ground : Math.min(r.ground, hillAt(x) + 1.2);

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const about = (x: number, z: number, h: number) => box(x - h, z - h, x + h, z + h);
const oct = (x: number, z: number, r: number): P[] => Array.from({ length: 8 }, (_, k) => [x + Math.cos((k + 0.5) * Math.PI / 4) * r, z + Math.sin((k + 0.5) * Math.PI / 4) * r]);

export function neuschwansteinSolids(): LandmarkSolid[] {
  const N = NEUSCHWANSTEIN, G = N.gate, base: number = N.foot, out: LandmarkSolid[] = [];
  const put = (ring: P[], top: number, from = base, lift?: number) => out.push({ rings: [ring], base: from, top, ...(lift === undefined ? {} : { lift }) });
  // the palas: the walls, and the roofs as a narrower block
  put(N.west.plan.map((p): P => [p[0], p[1]]), N.west.eaves + 2);
  put([[-70.9, 1.2], [-48.2, -3.6], [-48.2, 4], [-69.4, 8.2]], N.west.ridge - 3, N.west.eaves);
  const E = N.east;
  put(box(E.x0, E.z0, E.x1, E.z1), E.eaves + 2); put(box(E.x0, -3, E.x1, 2.5), E.ridge - 3, E.eaves);
  put(oct(N.north.x, N.north.z, 4.1), N.north.gallery + 3); put(oct(N.north.x, N.north.z, 3), N.north.eaves + 3, N.north.gallery);
  put(oct(N.south.x, N.south.z, 2.7), N.south.eaves + 3); put(oct(N.knight.x, N.knight.z, 2.2), N.knight.eaves + 3);
  for (const [x0, z0, x1, z1, eaves, ridge] of [...N.bays, ...N.wings]) put(box(x0, z0, x1, z1), (eaves + ridge) / 2);
  put(box(N.garden[0], N.garden[1], N.garden[2], N.garden[3]), N.garden[5]); put(box(N.annexe[0], N.annexe[1], N.annexe[2], N.annexe[3]), N.annexe[4]);
  for (const b of [N.range, N.hall, N.bower, N.bay]) put(box(b.x0, b.z0, b.x1, b.z1), (b.eaves + b.ridge) / 2);
  put(oct(N.round.x, N.round.z, N.round.r), N.round.eaves + 2); put(box(N.link.x0, N.link.z0, N.link.x1, N.link.z1), N.link.top);
  put(about(N.corner.x, N.corner.z, N.corner.h), N.corner.eaves + 2);
  const S = N.square;
  put(about(S.x, S.z, S.h), S.shaft); put(about(S.x, S.z, S.h + 0.6), S.gallery, S.shaft - 0.5); put(oct(S.x, S.z, S.drum), S.top, S.gallery);
  // the upper court and the steps to it
  for (const t of N.terrace) put(box(t[0], t[1], t[2], t[3]), N.court);
  put(N.choir.map((p): P => [p[0], p[1]]), N.court);
  const T = N.stair, parts = 6;
  for (let i = 0; i < parts; i++) put(box(T.x0 + i * (T.x1 - T.x0) / parts, T.z0, T.x0 + (i + 1) * (T.x1 - T.x0) / parts, T.z1), N.court - (i + 0.5) * (N.court - T.foot) / parts);
  for (const [x0, x1, lift] of N.gallery) put(box(x0, N.galleryZ[0], x1, N.galleryZ[1]), 12, base, lift);
  for (let i = 0; i < 4; i++) {
    const w = (N.parapet.x1 - N.parapet.x0) / 4, x = N.parapet.x0 + i * w;
    put(box(x, N.parapet.z - 0.3, x + w, N.parapet.z + 0.3), N.parapet.top, -12, hillAt(x + w / 2));
  }
  // the gatehouse: the walls either side of the gate, and what stands over it
  put(box(G.wingX[0], G.wings[0][0], G.wingX[1], G.wings[0][1]), G.wingTop, -17, G.drop); put(box(G.wingX[0], G.wings[1][0], G.wingX[1], G.wings[1][1]), G.wingTop, -17, G.drop);
  put(box(G.x0, G.middle[0], G.bay - 0.3, G.z - G.half), G.flank, -17, G.drop); put(box(G.x0, G.z + G.half, G.bay - 0.3, G.middle[1]), G.flank, -17, G.drop);
  put(box(G.x0, G.z - G.half, G.bay, G.z + G.half), G.top + 2, G.crown, G.sill);
  for (const [x, z] of N.towers) put(oct(x, z, N.tower.r), N.tower.top, -17, G.drop);
  // the rock: two steps of it, as far out as it stands well clear of the ground
  for (const r of ROCKS) for (let i = 0; i < r.line.length - 1; i++) {
    const [a, b] = [r.line[i], r.line[i + 1]], l = Math.hypot(b.x - a.x, b.z - a.z);
    let nx = (b.z - a.z) / l, nz = -(b.x - a.x) / l;
    if (nx * (a.x - r.inside[0]) + nz * (a.z - r.inside[1]) < 0) { nx = -nx; nz = -nz; }
    const lift = r.follows ? hillAt((a.x + b.x) / 2) : undefined;
    const g = rockGround(r, (a.x + b.x) / 2);
    for (const [d, h] of [[0.3, 0.72], [0.68, 0.34]]) put([[a.x, a.z], [b.x, b.z], [b.x + nx * b.reach * d, b.z + nz * b.reach * d], [a.x + nx * a.reach * d, a.z + nz * a.reach * d]],
      g + (Math.min(a.top, b.top) - g) * h, -16, lift);
  }
  return out;
}

export const NEUSCHWANSTEIN_ENTRY: Landmark = {
  id: 'neuschwanstein',
  name: 'Нойшванштайн',
  city: 'Schwangau',
  country: 'Germany',
  sourceRefs: [
    'OpenFreeMap tile 14/8681/5725 (OSM building parts): anchor, turn, the plan of every range and tower and their heights (landmarks/neuschwansteinPlan); terrarium DEM for the hill',
    'en.wikipedia.org/wiki/Neuschwanstein_Castle: the north stair tower 65 m, the rectangular tower 45 m, five storeys of the palas, the brick gatehouse with a crow-stepped gable, the two-storey west balcony; windows, dormers and the rock by eye',
  ],
  dimensionsMeters: [144, 65, 56],
  anchor: [10.74952, 47.55753],
  // +x to the gatehouse, +z to the Pöllat gorge
  heading: 23.3 * Math.PI / 180,
  bounds: [-86, -26, -24, 72, 65.2, 32],
  lods: [380, 1300],
  clear: box(-76, -23, 68, 26),
  collider: neuschwansteinSolids(),
  status: 'review_needed',
  assetRequests: [],
};
