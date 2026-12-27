import type { Landmark, LandmarkSolid } from './registry.ts';

// The Palace of Versailles, metres; z to the town, x along the garden front to the north. The
// ranges round their courts follow the tiles' building outline (scripts/landmark-plan.mjs); 40 m
// to the ridge of the chapel and the 73 m of the Hall of Mirrors as published, the other heights
// by eye from the orders of the fronts. The game's ground climbs 10 m from the garden to the
// courts and falls 12 m to the gates, so every part stands at a level of its own (`lift`, m with
// the relief): the enveloppe low, the arms by the Royal Court higher, the Ministers' wings in steps.

type P = [number, number];

/** What a range looks like: the garden order, the brick and stone of the old château, Gabriel's giant order, plain stone. */
export type Style = 'garden' | 'brick' | 'gabriel' | 'plain';
/** A range: its box, its level, its dressed sides (f +z, r +x, b −z, l −x; a capital: the plain dress of a court or a street) and the lie of its roof. */
export type Range = { x0: number; z0: number; x1: number; z1: number; lift: number; style: Style; sides: string };
const range = (x0: number, z0: number, x1: number, z1: number, lift: number, style: Style, sides: string): Range => ({ x0, z0, x1, z1, lift, style, sides });

const MAIN = -3, OLD = -1, SOUTH = 0.6, NORTH = 1.8;
export const VERSAILLES = {
  levels: { main: MAIN, old: OLD, south: SOUTH, north: NORTH },
  /** heights over a range's own floor: the garden order */
  garden: { ground: 6.1, order: 6.7, capital: 13.9, frieze: 15.5, attic: 18.9, cornice: 19.4, rail: 20.7, top: 23.2 },
  /** the brick fronts: the first floor, the cornice, the break of the mansard and its top */
  brick: { floor: 5.2, cornice: 10.8, break: 15, ridge: 17 },
  gabriel: { ground: 5.8, order: 6.2, capital: 15, frieze: 17, rail: 18.4 },
  plain: { floors: [1, 5.8, 10.6], cornice: 14.2, ridge: 18.4 },
  /** the Marble Court: its paving, one step up from the ground of the Royal Court */
  marble: { x0: -13.3, z0: -47.5, x1: 10.3, z1: -18.2, up: 0.25 },
  /** the parts brought forward on the garden fronts, with columns before the first floor: face, middle, half length, how far out */
  main: { z: -73.6, bays: 23, avant: [[0, 8.9], [-34.8, 6.5], [34.8, 6.5]] as P[] },
  steps: { half: 43, count: 9, rise: 0.62, run: 0.86 },
  /** the end pavilions by the Royal Court (Dufour south, Gabriel north): the box, the bay under the pediment */
  pavilions: [
    { x0: -50.6, z0: 54.6, x1: -29.5, z1: 70, lift: SOUTH, front: [-46.6, -32.2, 74], shoulder: 71.3 },
    { x0: 29.4, z0: 54.6, x1: 52.2, z1: 68, lift: NORTH, front: [33.9, 48.4, 73.2], shoulder: 71.2 },
  ],
  chapel: { x: 73.4, z0: 31.2, z1: 62.6, half: 11.1, nave: 7.2, lift: 2.5, lower: 17.6, rail: 19, clerestory: 28.4, ridge: 40 },
  opera: { x0: 181, z0: 32, x1: 208, z1: 70, ridge: 27 },
  /** the Ministers' wings: x of both faces, the blocks down the slope (z0, z1, level) */
  ministers: [
    { x0: 64.4, x1: 84, blocks: [[88.2, 106.3, 1.4], [106.3, 133, -0.5], [133, 160.1, -2.4], [160.1, 184, -5]] },
    { x0: -80.4, x1: -62.8, blocks: [[91.2, 110, -3], [110, 136.4, -5.2], [136.4, 163, -7.6], [163, 185, -10.4]] },
  ] as { x0: number; x1: number; blocks: [number, number, number][] }[],
  ministersTop: 15.2,
  /** the gilded Royal Gate and the gate of honour: z, half width of the ways through */
  royal: { z: 82, half: 41, curve: 8, way: 4.2, side: 23, sideWay: 3, top: 3.6 },
  honour: { z: 185.5, x0: -62, x1: 64, way: 5.5, top: 3.4 },
} as const;

export const RANGES: readonly Range[] = [
  // the enveloppe on the garden, and inside it the old château round the Marble Court
  range(-50.4, -73.6, 50.4, -55, MAIN, 'garden', 'blr'), range(-51, -55, -34, 12, MAIN, 'garden', 'lr'), range(34, -55, 51, 12, MAIN, 'garden', 'rl'),
  range(-34, -55, 34, -47.5, MAIN, 'brick', ''), range(-34, -47.5, -13.3, -18.1, MAIN, 'brick', 'r'), range(10.3, -47.5, 34, -18.1, MAIN, 'brick', 'l'),
  // the arms along the Royal Court
  range(-34, -18.1, -20.2, 7, OLD, 'brick', 'rf'), range(18.8, -18.1, 34, 7, OLD, 'brick', 'lf'),
  range(-49.9, 7, -30.7, 17.4, SOUTH, 'brick', 'rf'), range(-44.9, 17.4, -33.4, 54.6, SOUTH, 'brick', 'rl'), range(-49.9, 17.4, -44.9, 26.2, SOUTH, 'plain', 'F'),
  range(28.9, 7, 49.4, 54.6, NORTH, 'gabriel', 'lbR'),
  // the south wing
  range(-210.2, 12.6, -45, 36.5, -2, 'garden', 'blF'), range(-211, 36.5, -192.2, 58, -1.2, 'plain', 'LR'), range(-161.4, 36.5, -109.1, 58, -1.2, 'plain', 'LR'), range(-87, 36.5, -63.2, 57, -1.2, 'plain', 'LR'),
  range(-210, 57, -62.6, 70.6, -1.2, 'plain', 'FBrl'),
  // the north wing
  range(50.4, 13, 63, 31.6, 0, 'plain', 'BF'), range(63, 12.4, 210.4, 29.6, 0, 'garden', 'brF'),
  range(121.3, 29.6, 145.7, 54.4, 3.5, 'plain', 'LR'), range(85.2, 54.4, 179, 69, 3.5, 'plain', 'FBl'), range(174.8, 29.6, 210.6, 75, 3.5, 'plain', 'FrL'),
];

/** The bays brought forward on the wings' garden fronts: their wall's z, x0, x1. */
export const FORWARD: readonly { z: number; x0: number; x1: number; out: number; lift: number }[] = [
  { z: 12.6, x0: -210.2, x1: -187, out: 1.4, lift: -2 }, { z: 12.6, x0: -145.2, x1: -129.4, out: 1.4, lift: -2 }, { z: 12.6, x0: -84.6, x1: -66, out: 1.4, lift: -2 },
  { z: 12.4, x0: 63.5, x1: 84.3, out: 1.7, lift: 0 }, { z: 12.4, x0: 124.4, x1: 142.8, out: 3, lift: 0 }, { z: 12.4, x0: 183.6, x1: 206.2, out: 3.6, lift: 0 },
];

/** The ground of the forecourt over the anchor's (terrarium DEM): every 20 m from x = −80, z = 70. */
const FORECOURT = [
  [-0.7, -0.4, 0.1, 0.5, 1.3, 2.7, 3.3, 3.5, 3.2], [-2.4, -2.1, -1.5, -0.9, 0.1, 1.2, 2, 2.6, 2.5], [-4.3, -4, -3.7, -2.7, -1.6, -0.9, -0.1, 0.5, 1],
  [-6.2, -6.2, -5.6, -4.3, -3.6, -3.2, -2.5, -1.7, -0.8], [-8.4, -8.3, -7.7, -6.6, -5.7, -5.2, -4.5, -3.6, -3.1], [-10.3, -10, -9.8, -9.3, -8.4, -7.4, -6.1, -5.2, -5],
  [-12.3, -12.2, -12.1, -11.8, -11.2, -10.1, -8.3, -7.2, -6.6], [-14.2, -14.2, -14.2, -14.2, -13.8, -12.3, -10.8, -9.5, -8.3],
];
export function forecourtAt(x: number, z: number) {
  const u = Math.max(0, Math.min(7.999, (x + 80) / 20)), v = Math.max(0, Math.min(6.999, (z - 70) / 20)), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, G = FORECOURT;
  return (G[j][i] * (1 - s) + G[j][i + 1] * s) * (1 - t) + (G[j + 1][i] * (1 - s) + G[j + 1][i + 1] * s) * t;
}

/** The Royal Gate's railing: straight runs between the ways through, a quarter circle towards the forecourt at either end, a run back to the pavilions. */
export function royalRuns(): [P, P][] {
  const R = VERSAILLES.royal, out: [P, P][] = [];
  for (const s of [-1, 1]) {
    out.push([[s * R.way, R.z], [s * (R.side - R.sideWay), R.z]], [[s * (R.side + R.sideWay), R.z], [s * R.half, R.z]]);
    let last: P = [s * R.half, R.z];
    for (let i = 1; i <= 4; i++) { const a = i * Math.PI / 8, p: P = [s * (R.half + Math.sin(a) * R.curve), R.z + (1 - Math.cos(a)) * R.curve]; out.push([last, p]); last = p; }
    out.push([[s * R.half, R.z], [s * R.half, s < 0 ? 74 : 73.2]]);
  }
  return out;
}
/** The stone boxes at the ends of the Royal Gate (Peace and Abundance on them) and beside the gate of honour: x, z, half, height. */
export const LODGES: readonly [number, number, number, number][] = [[-50.4, 91.4, 1.7, 4.6], [50.4, 91.4, 1.7, 4.6], [-8.4, 185.5, 1.9, 4.2], [8.4, 185.5, 1.9, 4.2]];
export function honourRuns(): [P, P][] {
  const H = VERSAILLES.honour;
  return [[[H.x0, H.z], [-10.3, H.z]], [[10.3, H.z], [H.x1, H.z]]];
}

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const topOf = (style: Style) => style === 'garden' ? VERSAILLES.garden.rail : style === 'brick' ? VERSAILLES.brick.break : style === 'gabriel' ? VERSAILLES.gabriel.rail : VERSAILLES.plain.cornice + 1;

export function versaillesSolids(): LandmarkSolid[] {
  const V = VERSAILLES, out: LandmarkSolid[] = [];
  const put = (ring: P[], base: number, top: number, lift: number) => out.push({ rings: [ring], base, top, lift });
  for (const r of RANGES) put(box(r.x0, r.z0, r.x1, r.z1), -10, topOf(r.style), r.lift);
  for (const f of FORWARD) put(box(f.x0, f.z - f.out, f.x1, f.z), -8, V.garden.frieze, f.lift);
  for (const [x, half] of V.main.avant) put(box(x - half, V.main.z - 1.5, x + half, V.main.z), -8, V.garden.frieze, MAIN);
  // the steps down to the garden, three at a time
  const T = V.steps;
  for (let i = 0; i < T.count; i += 3) put(box(-T.half - i * T.run, V.main.z - (i + 3) * T.run, T.half + i * T.run, V.main.z - i * T.run), -9, -(i + 1.5) * T.rise, MAIN);
  // the Marble Court's floor: level with the ground where the Royal Court runs up to it
  const M = V.marble;
  put(box(M.x0, M.z0, M.x1, M.z1), -6, M.up, MAIN);
  for (const p of V.pavilions) {
    put(box(p.x0, p.z0, p.x1, p.z1), -7, V.gabriel.rail, p.lift);
    put(box(p.front[0], p.z1, p.front[1], p.front[2]), -7, V.gabriel.frieze + 2, p.lift);
  }
  const C = V.chapel, apse: P[] = Array.from({ length: 9 }, (_, k) => [C.x + Math.cos(k * Math.PI / 8) * C.half, C.z1 + Math.sin(k * Math.PI / 8) * C.half]);
  put([[C.x - C.half, C.z0], [C.x + C.half, C.z0], ...apse], -7, C.rail, C.lift);
  put(box(C.x - C.nave, C.z0, C.x + C.nave, C.z1 + C.nave * 0.8), C.rail - 1, C.clerestory + 3, C.lift);
  put(box(V.opera.x0, V.opera.z0, V.opera.x1, V.opera.z1), V.plain.cornice, V.opera.ridge - 3, 3.5);
  for (const w of V.ministers) for (const [z0, z1, lift] of w.blocks) put(box(w.x0, z0, w.x1, z1), -7, V.brick.cornice + 2.5, lift);
  // the railings stand on a low wall; the ways through stay open
  for (const [runs, top] of [[royalRuns(), V.royal.top], [honourRuns(), V.honour.top]] as const) for (const [p, q] of runs) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 12)), nx = (q[1] - p[1]) / l * 0.25, nz = -(q[0] - p[0]) / l * 0.25;
    for (let i = 0; i < n; i++) {
      const a: P = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n], b: P = [p[0] + (q[0] - p[0]) * (i + 1) / n, p[1] + (q[1] - p[1]) * (i + 1) / n];
      put([[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], -2, top, forecourtAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
    }
  }
  for (const [x, z, h, top] of LODGES) put(box(x - h, z - h, x + h, z + h), -3, top, forecourtAt(x, z));
  return out;
}

export const VERSAILLES_ENTRY: Landmark = {
  id: 'versailles',
  name: 'Версальский дворец',
  city: 'Versailles',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile 14/8288/5640 (OSM building outline with its courts): anchor, turn, every range, pavilion and the chapel\'s apse (landmarks/versaillesPlan); terrarium DEM for the levels of the parts',
    'en.chateauversailles.fr: the chapel 42 × 24 m, 40 m to its ridge; the Hall of Mirrors 73 m with 17 windows; en.wikipedia.org/wiki/The_Royal_Gate_of_the_Palace_of_Versailles: the gate\'s place, side portals, quarter circles and stone boxes with Peace and Abundance; the heights of the fronts by eye',
  ],
  dimensionsMeters: [421.4, 42.6, 261.6],
  anchor: [2.121155, 48.804578],
  // +z to the town, +x to the north wing
  heading: 67.6 * Math.PI / 180,
  bounds: [-212.5, -18, -83.5, 212.5, 46, 188.5],
  lods: [450, 1500],
  clear: box(-212, -76, 212, 76),
  clearRings: [box(-82, 88, -60, 187), box(62, 87, 88, 186)],
  collider: versaillesSolids(),
  status: 'review_needed',
  assetRequests: [],
};
