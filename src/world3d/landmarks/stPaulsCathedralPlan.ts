import type { Landmark, LandmarkSolid } from './registry.ts';

// St Paul's Cathedral, London, metres: Christopher Wren's; the anchor is the middle of the dome, z runs
// along the church, +z to its west front on Ludgate Hill, +x to the south. The plan (nave, transepts with
// their round porches, corner blocks, west chapels and towers, apse) and the dome's rings follow the tiles
// (scripts/landmark-plan.mjs); 111 m to the cross, transepts 75 m, walls 33 m to the parapet as published.
type P2 = [number, number];
export const PAULS = {
  /** the two storeys of the order: the plinth's top, the lower capitals' and cornice's tops, the upper order's feet, capitals, cornice, the parapet */
  plinth: 2.4, cap0: 13.2, cornice0: 15.8, foot1: 17.2, cap1: 26.6, cornice1: 29.2, parapet: 31,
  /** half widths: nave and choir, corner blocks by the crossing, transepts (their half breadth and reach), west chapels */
  nave: 19.2, corner: { x: 25.5, z: 25.3 }, transept: { z: 18.7, x: 37.5 }, chapel: { x: 27.2, z0: 54, z1: 70.4 },
  east: -63.4, apse: { r: 8.8, bulge: 6.6 },
  /** the high vessel behind the screen walls: half width, eaves, ridge; the aisles' roof */
  vessel: 7.9, eaves: 30, ridge: 35, aisleRoof: 22, thick: 1.3,
  tower: { x: 20.4, z: 77.4, half: 6.9, stage: 40, belfry: 51, tip: 67.7 },
  portico: { back: 77.4, z: 84.6, half: 14.4, upper: 10.4, pairs: [2.9, 8.1, 13.1], ridge: 36.4 },
  steps: { half: 17.4, z: 86.4, rise: 0.4, going: 0.48, count: 6 },
  porch: { x: 36.4, r: 6.6 },
  /** the dome: the round foot, the ring of columns, the drum and its gallery, the shell, the golden gallery, the cross */
  dome: { foot: 20.6, base: 39.6, cap: 50, gallery: 52.8, drum: 16.7, attic: 63.4, golden: 85.4, eye: 4.1, tip: 111, columns: 32, ring: 19.4 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const pair = (s: number, a: number, b: number, z0: number, z1: number) => box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1);
const round = (x: number, z: number, r: number, n: number, a0 = 0, a1 = Math.PI * 2): P2[] => Array.from({ length: a1 - a0 > 6.2 ? n : n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

/** The outer wall's corners on the south side (+x), from the west chapel to the apse; the north side mirrors them. */
export const PAULS_WALL: readonly P2[] = [
  [PAULS.chapel.x, PAULS.chapel.z1], [PAULS.chapel.x, PAULS.chapel.z0], [PAULS.nave, PAULS.chapel.z0], [PAULS.nave, PAULS.corner.z], [PAULS.corner.x, PAULS.corner.z], [PAULS.corner.x, PAULS.transept.z],
  [PAULS.transept.x, PAULS.transept.z], [PAULS.transept.x, -PAULS.transept.z], [PAULS.corner.x, -PAULS.transept.z], [PAULS.corner.x, -PAULS.corner.z], [PAULS.nave, -PAULS.corner.z], [PAULS.nave, PAULS.east], [PAULS.apse.r, PAULS.east],
];

export function stPaulsCathedralSolids(): LandmarkSolid[] {
  const S = PAULS, T = S.tower, D = S.dome, Q = S.portico, W = S.steps, foot = -3, out: LandmarkSolid[] = [], add = (ring: P2[], base: number, top: number) => out.push({ rings: [ring], base, top });
  add(box(-S.nave, S.east, S.nave, S.chapel.z1), foot, S.aisleRoof + 1);
  add(box(-S.chapel.x, S.chapel.z0, S.chapel.x, S.chapel.z1), foot, S.parapet);
  add(box(-S.corner.x, -S.corner.z, S.corner.x, S.corner.z), foot, S.parapet);
  add(box(-S.transept.x, -S.transept.z, S.transept.x, S.transept.z), foot, S.parapet);
  // the screen walls over the aisles' roofs, the vessel between them
  for (const s of [-1, 1]) { add(pair(s, S.nave - S.thick, S.nave, S.east, -S.corner.z), S.aisleRoof, S.parapet); add(pair(s, S.nave - S.thick, S.nave, S.corner.z, S.chapel.z0), S.aisleRoof, S.parapet); }
  add(box(-S.vessel, S.east, S.vessel, Q.back), S.aisleRoof, 33);
  add([...round(0, S.east, 1, 8, Math.PI, Math.PI * 2)].map(([x, z]): P2 => [x * S.apse.r, S.east + (z - S.east) * S.apse.bulge]), foot, 27);
  // the west front: the wall between the towers, the solid ends and the columns of the portico, the steps
  add(box(-T.x, S.chapel.z1 - 1, T.x, Q.back), foot, S.parapet);
  for (const s of [-1, 1]) {
    add(pair(s, T.x - T.half, T.x + T.half, T.z - T.half, T.z + T.half), foot, S.parapet);
    add(round(s * T.x, T.z, 5.6, 8), S.parapet, T.belfry); add(round(s * T.x, T.z, 2.8, 8), T.belfry, 62);
    add(pair(s, 10.4, Q.half, Q.back - 1, Q.z + 0.9), S.plinth, S.cornice0);
    for (const u of Q.pairs.slice(0, 2)) add(pair(s, u - 1.5, u + 1.5, Q.z - 0.8, Q.z + 0.8), S.plinth, S.cornice0);
    // the transepts' round porches: the steps, the columns' ring over them
    add(round(s * S.porch.x, 0, S.porch.r + 1.6, 8, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5), foot, S.plinth - 0.6);
    add(round(s * S.porch.x, 0, S.porch.r + 0.4, 8, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5), S.cap0 - 0.5, S.cornice0 + 2);
    for (let k = 0; k < 6; k++) { const a = (s > 0 ? 0 : Math.PI) + (k - 2.5) * 0.56; add(round(s * S.porch.x + Math.cos(a) * S.porch.r, Math.sin(a) * S.porch.r, 0.75, 6), S.plinth, S.cap0); }
  }
  add(box(-Q.half, Q.back - 1, Q.half, Q.z + 1), S.cap0, S.cornice0 + 1.4);
  add(box(-Q.upper, Q.back - 1, Q.upper, Q.z + 0.6), S.cornice0, 33);
  add(box(-W.half, Q.back - 1, W.half, W.z), foot, S.plinth);
  for (let i = 0; i < W.count; i += 2) add(box(-W.half, W.z - 1, W.half, W.z + (i + 2) * W.going), foot, S.plinth - W.rise * (i + 1.5));
  // the dome
  add(round(0, 0, D.foot, 16), S.parapet - 1, D.gallery);
  add(round(0, 0, D.drum + 0.4, 16), D.gallery, 70); add(round(0, 0, 12.6, 12), 70, 79); add(round(0, 0, 6.6, 10), 79, 86); add(round(0, 0, 3.2, 8), 86, 102);
  return out;
}

export const ST_PAULS_CATHEDRAL_ENTRY: Landmark = {
  id: 'st_pauls_cathedral',
  name: 'Собор Святого Павла в Лондоне',
  city: 'London',
  country: 'United Kingdom',
  sourceRefs: [
    'OpenFreeMap tile 14/8187/5448 (OSM building parts): anchor, turn, outline, the dome\'s rings and their heights, towers, porches (landmarks/stPaulsCathedralPlan)',
    'Wikipedia, St Paul\'s Cathedral: 111 m to the cross, 158 m long, 75 m across the transepts, about 33 m to the parapet, two storeys of coupled pilasters, a two-storey portico of coupled columns',
    'By eye: the storeys\' single levels, 32 columns round the drum with every fourth bay filled, the towers\' stages and height (67.7 m), windows, statues, colours',
  ],
  dimensionsMeters: [91, PAULS.dome.tip, 160],
  anchor: [-0.0983103, 51.5137858],
  heading: -83.7 * Math.PI / 180,
  bounds: [-46, -3.5, -71, 46, PAULS.dome.tip + 0.5, 90],
  lods: [560, 1700],
  clear: box(-44, -71, 44, 87),
  collider: stPaulsCathedralSolids(),
  status: 'review_needed',
  assetRequests: [],
};
