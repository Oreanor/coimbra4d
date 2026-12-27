import { rangeSolids, type P2, type Range } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// Seville Cathedral with the Giralda, metres; z runs along the church, +z to its west front on the
// avenue, +x to the south; the Court of the Orange Trees lies on the north (−x). Outlines, bays and the
// main heights follow the tiles (scripts/landmark-plan.mjs); church 116 × 76 m, crossing vault 37 m,
// tower 13.61 m square, its Moorish shaft 50.5 m, 104 m to the tip as published; storeys by eye.
export const SEVILLE = {
  /** half widths: the nave, the double aisles, the chapels' outer wall; tops of the three steps, the depth of the walls */
  nave: 9, aisle: 30, chapels: 38.3, chapelTop: 14.5, aisleTop: 25.5, eaves: 36.5, foot: -7,
  west: 65.7, east: -52, naveEast: -43.4,
  /** the buttress lines west and east of the transept; the transept's sides and ends */
  lines: [18.3, 30.1, 42, 53.9], choir: [-21.2, -31.6, -42], transept: { z0: -10.8, z1: 6.4, end: 41.4 },
  lantern: { z: -2.2, half: 7.5, top: 43.5 },
  /** the west front: the great piers' reach, the platform before it and its steps */
  piers: 73, platform: { half: 40, z: 73.6, rise: 0.35, going: 0.34, count: 8 },
  /** the Royal Chapel: a square under a dome, a round end, two sacristies */
  royal: { z: -51.7, half: 9, top: 30, dome: 7.4, crown: 38, apse: -58.6, r: 8.4, apseTop: 25, side: { x0: 6, x1: 19.6, z0: -62.6, z1: -52, top: 17 } },
  /** the Giralda: middle, half side, the tops of its storeys */
  giralda: { x: -40, z: -52.1, half: 6.8, foot: -5, shaft: 50.5, belfry: 64, clock: 74, stars: 82.5, round: 89, tip: 104 },
  /** the Gate of Forgiveness in the court's north wall */
  gate: { x0: -95, x1: -83.6, z0: 7.1, z1: 15.8, z: 11.45, ground: -3.95, top: 14, belfry: 20, half: 2, spring: 5.4 },
  /** the Chapter House and the Great Sacristy: a tall Renaissance block south-east, its dome, the oval dome */
  chapter: { x0: 38.4, x1: 65.6, z0: -63.6, z1: -11.8, top: 13.5, ground: -0.6, sacristy: { x: 49.4, z: -33.6, half: 11, top: 18, r: 7.6, crown: 29 }, oval: { x: 48, z: -56.4, r: 6, crown: 19 } },
  chapterEnd: { x0: 28.2, x1: 38.6, z0: -63.6, z1: -52.2, top: 13.5 },
  sagrarioDome: { x: -78.5, z: 59.6, r: 7.6, top: 31 },
  /** the court's orange trees: rows and columns, the fountain */
  trees: { x: [-78.5, -71.5, -64.5, -52.5, -46], z: [-22, -14, -6, 2, 21, 29, 37, 44] }, fountain: { x: -58.8, z: 11.4 },
} as const;

/** The ranges round the court and the block of offices at the south-west corner. */
export const SEVILLE_RANGES: readonly Range[] = [
  { id: 'library', q: [[-84.4, -29.2], [-38.6, -29.2], [-38.6, -45], [-85.1, -45]], hill: [-3.9, -1.4, -1.1, -3.7], eaves: 9, ridge: 13, ends: ['run', 'run'], lit: '02', ways: [{ from: [-49.6, -29.2], to: [-49.7, -45], half: 1.8, spring: 3.4 }] },
  { id: 'northEast', q: [[-94.9, -45], [-95, 7.1], [-84, 7.1], [-84.6, -45]], hill: [-3.8, -4, -4, -3.7], eaves: 8, ridge: 11, ends: ['hip', 'run'], lit: '02' },
  { id: 'northWest', q: [[-95.4, 15.8], [-95.6, 49.2], [-83.8, 49.2], [-83.9, 15.8]], hill: [-3.9, -3.2, -3.2, -3.9], eaves: 8, ridge: 11, ends: ['run', 'run'], lit: '02' },
  { id: 'sagrario', q: [[-95.4, 69.8], [-38.4, 69.4], [-38.4, 49.2], [-95.4, 49.2]], hill: [-2.9, -2.8, -2.5, -3.2], eaves: 18, ridge: 22, ends: ['hip', 'run'], lit: '2' },
  { id: 'offices', q: [[45.2, 7.4], [45.2, 54.3], [65.5, 53.5], [65.4, 7]], hill: [-0.9, -2.7, -3.5, -2.2], eaves: 9, ridge: 12, ends: ['hip', 'hip'], lit: '123' },
  { id: 'officesWest', q: [[38.2, 7.4], [38.2, 67], [45.2, 67], [45.2, 7.4]], hill: [-0.6, -2.9, -3, -0.9], eaves: 8, ridge: 10, ends: ['hip', 'hip'], lit: '12' },
];

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function sevilleCathedralSolids(): LandmarkSolid[] {
  const S = SEVILLE, T = S.transept, R = S.royal, G = S.giralda, P = S.platform, out: LandmarkSolid[] = [];
  const add = (ring: P2[], base: number, top: number, lift = 0) => out.push({ rings: [ring], base, top, lift });
  add(box(-S.chapels, S.east, S.chapels, S.west), S.foot, S.chapelTop);
  add(box(-S.aisle, S.east, S.aisle, S.west), S.chapelTop, S.aisleTop + 1);
  add(box(-S.nave, S.naveEast, S.nave, S.west), S.aisleTop, S.eaves + 1);
  add(box(-T.end, T.z0, T.end, T.z1), S.foot, S.eaves + 1);
  const L = S.lantern; add(box(-L.half, L.z - L.half, L.half, L.z + L.half), S.eaves, L.top + 1);
  // the west front's platform with its steps, the piers standing on it
  add(box(-P.half, S.west - 0.5, P.half, P.z), S.foot, 0);
  for (let i = 0; i < P.count; i += 2) add(box(-P.half, P.z - 0.5, P.half, P.z + (i + 2) * P.going), S.foot, -P.rise * (i + 1));
  for (const s of [-1, 1]) {
    const pair = (a: number, b: number, z0: number, z1: number) => box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1);
    add(pair(8.4, 11.4, S.west - 1, S.piers), 0, 38); add(pair(18.4, 20.6, S.west - 1, 70.6), 0, 28); add(pair(29, 31.2, S.west - 1, 69.6), 0, 26);
    for (const z of [T.z0 + 0.4, T.z1 - 0.4]) add(pair(T.end - 1, T.end + 2.8, z - 1.2, z + 1.2), S.foot, 34);
    for (const z of [...S.lines, ...S.choir]) { add(pair(S.aisle, S.chapels, z - 1.2, z + 1.2), S.chapelTop, 18); add(pair(19, 21.6, z - 0.9, z + 0.9), S.aisleTop, 30); }
  }
  // the Royal Chapel
  const e = S.royal.side; add(box(-e.x1, e.z0, e.x1, e.z1), -3, e.top);
  add(box(-R.half, R.apse, R.half, S.naveEast), -3, R.top);
  add(Array.from({ length: 6 }, (_, k): P2 => { const a = -Math.PI * k / 5; return [Math.cos(a) * R.r, R.apse + Math.sin(a) * R.r]; }), -3, R.apseTop);
  add(Array.from({ length: 8 }, (_, k): P2 => { const a = k * Math.PI / 4; return [Math.cos(a) * 6.5, R.z + Math.sin(a) * 6.5]; }), R.top, 35);
  for (const [h, base, top] of [[G.half, G.foot, G.belfry], [4.6, G.belfry, G.clock], [3.4, G.clock, G.stars], [2.4, G.stars, G.round]] as const) add(box(G.x - h, G.z - h, G.x + h, G.z + h), base, top);
  const C = S.chapter, A = C.sacristy, E = S.chapterEnd;
  add(box(C.x0, C.z0, C.x1, C.z1), -4, C.top, C.ground); add(box(E.x0, E.z0, E.x1, E.z1), -4, E.top, C.ground);
  add(box(A.x - A.half, A.z - A.half, A.x + A.half, A.z + A.half), C.top, A.top, C.ground);
  for (const d of [A, C.oval]) add(Array.from({ length: 8 }, (_, k): P2 => { const a = k * Math.PI / 4; return [d.x + Math.cos(a) * d.r, d.z + Math.sin(a) * d.r]; }), C.top, d.crown - 3, C.ground);
  for (const r of SEVILLE_RANGES) out.push(...rangeSolids(r));
  const D = S.sagrarioDome; add(Array.from({ length: 8 }, (_, k): P2 => { const a = k * Math.PI / 4; return [D.x + Math.cos(a) * D.r, D.z + Math.sin(a) * D.r]; }), 18, D.top - 2);
  // the Gate of Forgiveness, open to drive through
  const g = S.gate, y = g.spring + g.half * 0.7;
  add(box(g.x0, g.z0, g.x1, g.z - g.half), -3, g.top, g.ground); add(box(g.x0, g.z + g.half, g.x1, g.z1), -3, g.top, g.ground); add(box(g.x0, g.z - g.half, g.x1, g.z + g.half), y, g.top, g.ground);
  const F = S.fountain; add(Array.from({ length: 8 }, (_, k): P2 => { const a = k * Math.PI / 4; return [F.x + Math.cos(a) * 2.2, F.z + Math.sin(a) * 2.2]; }), -1, 0.8, -3.3);
  return out;
}

export const SEVILLE_CATHEDRAL_ENTRY: Landmark = {
  id: 'seville_cathedral',
  name: 'Севильский собор и Хиральда',
  city: 'Seville',
  country: 'Spain',
  sourceRefs: [
    'OpenFreeMap tile 14/7919/6338 (OSM building parts): anchor, turn, outline, bays, court, Giralda, domes; heights of chapels, aisles 26 m, nave 36 m, crossing 42 m (landmarks/sevilleCathedralPlan)',
    'Wikipedia (es), Catedral de Sevilla: 116 by 76 m, crossing vaults 37 m, court 43 by 81 m, Giralda 104 m on a base of 13.61 m',
    'Wikipedia, Giralda: Moorish shaft 50.51 m; the belfry\'s storeys, the sebka fields, the roofs, doors, trees and colours by eye',
  ],
  dimensionsMeters: [162, SEVILLE.giralda.tip, 145],
  anchor: [-5.9930986, 37.3857879],
  heading: -84.7 * Math.PI / 180,
  bounds: [-97, -8, -68, 67, 105, 77.5],
  lods: [520, 1600],
  clear: box(-97, -68, 67, 74),
  collider: sevilleCathedralSolids(),
  status: 'review_needed',
  assetRequests: [],
};
