import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { LOUVRE_ENTRY, louvreSolids, type Quad } from './louvrePlan.ts';
import { box, groundOf, houseRow, houseSolids, lot, ringAt, strip4, wallSolids, type House, type P, type Tree } from './oldPlan.ts';

// The Louvre in three other years, in today's frame (louvrePlan: x along the axis to the east, z to the
// Seine): Philip Augustus' fortress of about 1200 outside his town wall, Charles V's castle of 1380
// with its forest of roofs, now inside the town, and the palace of 1870 with the Tuileries still
// closing its great court. The castle stood under the south-west quarter of today's square court.

/** Today's ground over the pyramid's, every 20 m from x -400, z -200. */
export const louvreGround = groundOf(-400, -200, 20, [
  [-5.3, -5.3, -4.6, -3.1, -1.6, -0.8, 0.1, 0.8, 1.6, 2.3, 2.8, 2.5, 1.6, 1, 0.4, 0, 0, 0, -0.3, -0.5, -0.7, -0.9, -1.1, -1.4, -1.6, -1.8, -2, -1.9, -1.8, -1.8, -1.5, -1.1, -0.3, 1, 1.8, 1.9, 1.8],
  [-6.4, -6.6, -6, -4.4, -2.7, -1.5, -0.5, 0.4, 1.2, 1.8, 2.1, 1.9, 1.3, 0.8, 0.2, -0.2, -0.2, 0.1, 0.1, 0, -0.1, -0.3, -0.7, -1, -1.2, -1.6, -2, -2.3, -2.3, -2.5, -2.5, -2.3, -1.4, 0, 1.1, 1.1, 0.8],
  [-7.1, -7.3, -6.9, -5.6, -4.1, -2.5, -1.2, -0.2, 0.5, 1.1, 1.3, 1.2, 0.8, 0.3, -0.2, -0.5, -0.4, 0.1, 0.5, 0.5, 0.5, 0.3, -0.1, -0.6, -1, -1.4, -2, -2.5, -2.7, -2.9, -3.1, -2.9, -2, -0.3, 0.8, 0.7, 0.1],
  [-7.5, -7.8, -7.6, -6.6, -5.3, -3.7, -2.1, -0.9, -0.2, 0.5, 0.7, 0.6, 0.3, -0.2, -0.7, -0.9, -0.7, 0, 0.7, 1, 1.2, 1.2, 0.8, 0.1, -0.6, -1.3, -2.1, -2.9, -3.3, -3.5, -3.6, -3.2, -2.1, -0.1, 1.1, 0.5, -0.4],
  [-8.1, -8.1, -8, -7.4, -6.2, -4.7, -2.9, -1.7, -0.9, -0.3, 0.1, 0.2, 0.1, -0.3, -1, -1.3, -0.7, 0.2, 1, 1.5, 1.8, 2, 1.7, 0.9, 0, -0.9, -1.9, -3.1, -3.9, -4.6, -4.8, -4.1, -2.2, -0.1, 1.1, 0.3, -0.8],
  [-8.9, -8.7, -8.4, -8, -7, -5.5, -3.6, -2.4, -1.7, -1.2, -0.8, -0.6, -0.1, -0.6, -1.3, -1.3, -0.5, 0.8, 1.6, 2.2, 2.4, 2.5, 2.5, 1.8, 0.8, -0.2, -1.3, -2.7, -3.9, -4.8, -5.1, -4, -1.7, 0.2, 0.7, -0.4, -1.2],
  [-10, -9.6, -9.1, -8.6, -8, -6.5, -4.8, -3.4, -2.7, -2.3, -1.7, -1.3, -0.9, -1.5, -1.9, -1.5, -0.5, 1.4, 2.1, 2.8, 2.8, 2.8, 2.9, 2.5, 1.5, 0.6, -0.3, -1.4, -2.4, -3.3, -2.9, -1.5, 0, 0.6, 0, -1.3, -2],
  [-10.9, -10.6, -10.1, -9.5, -8.9, -7.7, -6.4, -4.9, -4, -3.5, -2.9, -2.6, -2.4, -2.7, -2.8, -2, -0.6, 1.4, 2.3, 3, 3.1, 2.9, 2.9, 2.5, 1.8, 1.2, 0.7, 0.2, -0.1, -0.4, 0.2, 1.2, 1.6, 1.2, -0.1, -1.5, -2.3],
  [-11.9, -11.6, -11.2, -10.6, -9.7, -9, -8.2, -6.5, -5.6, -5.2, -4.6, -4.6, -4.7, -4.9, -4.4, -3.1, -1.1, 0.7, 2, 2.8, 2.8, 2.8, 2.5, 2.1, 1.6, 1.3, 1.3, 1.4, 1.8, 2.4, 3, 3, 2.6, 2, 0.9, -0.3, -1.9],
  [-13, -12.3, -11.9, -11.5, -10.6, -10, -9.5, -8.2, -7.1, -7, -6.7, -6.6, -7, -7.1, -6.4, -4.8, -2.8, -0.7, 1.1, 1.9, 1.8, 1.8, 1.7, 1.4, 1.2, 1.1, 1.3, 1.8, 2.6, 3.4, 3.9, 3.8, 3.4, 3.2, 2.6, 1.4, -0.9],
  [-13.5, -12.7, -12.3, -12.3, -12, -11.1, -10.2, -9.3, -8.2, -8.1, -8.4, -8.5, -8.7, -8.5, -7.6, -6.2, -4.7, -3.1, -1.2, -0.2, 0, 0.3, 0.3, 0.3, 0.5, 0.8, 1, 1.6, 2.3, 3.2, 3.7, 4.1, 4.4, 4.6, 3.9, 1.8, -1.3],
  [-13.2, -12.6, -12.3, -12.8, -13.2, -12.4, -11.3, -10.1, -8.7, -8.8, -9.3, -9.7, -9.9, -9.2, -7.9, -6.7, -5.6, -4.7, -3.3, -2.2, -1.8, -1.4, -1, -0.6, -0.1, 0.3, 0.6, 1.1, 1.8, 2.8, 3.8, 4.5, 5, 4.9, 3.4, 0.3, -3.1],
  [-12.4, -12, -11.8, -12.4, -13.3, -12.9, -11.9, -10.7, -9, -8.9, -9.7, -10.6, -11.1, -9.9, -7.7, -6.3, -5.3, -4.7, -3.8, -3.2, -2.7, -2.4, -1.8, -1.1, -0.4, 0, 0.1, 0.5, 1.2, 2.2, 3.2, 4, 4.1, 3.3, 1.3, -1.9, -4.6],
  [-12, -11.2, -10.9, -11.2, -12, -11.9, -11.4, -10.5, -9.1, -8.6, -9.5, -10.8, -11.5, -9.6, -6.4, -4.9, -4.4, -4, -3.4, -3.4, -3.2, -2.7, -1.7, -0.6, -0.3, -0.4, -0.6, -0.3, 0.3, 0.8, 1.8, 2.2, 2.2, 0.9, -1.2, -3.4, -3.8],
  [-11.2, -10.4, -10.4, -10.4, -10.4, -10.1, -10.3, -9.9, -9, -8.2, -8.9, -9.8, -9.9, -7.7, -5, -3.8, -3.5, -3.2, -3.3, -3.6, -3.5, -2.9, -1.6, -0.4, -0.7, -1.6, -2.3, -1.8, -1, 0, 0, -0.6, -0.2, -1.1, -1.6, -2.2, -2.1],
  [-9.3, -9.2, -8.8, -8.2, -7.9, -8.9, -8.8, -7.7, -6.1, -7.2, -8.5, -8.1, -7.3, -6.3, -4.6, -4.2, -3.1, -3.8, -4.5, -5, -3.8, -1.8, 0, -1.1, -2.7, -3.8, -3.9, -2.9, -2.4, -2.5, -3.7, -2.4, -1.8, -2.6, -3.4, -5.1, -7.7],
  [-11.9, -13.7, -7.6, -7.4, -9.6, -7.7, -5.2, -5.8, -5.9, -7, -4.8, -5.6, -5.3, -4.9, -3.5, -2.6, -2, -4.2, -3.4, -2.1, -0.5, -0.3, -1.5, -3.8, -3.4, -5.9, -5.8, -6.6, -8.4, -11, -14.6, -7.3, -5.8, -9, -12, -15.1, -17.5],
  [-17.6, -20.4, -14.2, -12.8, -17.5, -13.9, -6.9, -10.7, -13.9, -15.6, -5.6, -8.2, -11.7, -5.3, -3.1, -5.4, -8.3, -6.2, 1.5, -0.3, -2.5, -6.8, -11.9, -14.9, -6.8, -10.1, -12.4, -14.7, -17.2, -18.7, -21.3, -16.6, -15, -17.8, -19.5, -20.3, -20.2],
  [-19.6, -19.7, -18.7, -19.5, -20.3, -19.5, -16.4, -18.5, -19.7, -21.2, -15.6, -16.5, -20.6, -14.5, -10.6, -14.8, -18.7, -17.1, -5.5, -10, -14.6, -18.2, -19.9, -21.6, -16.1, -17, -18.8, -19.8, -20.1, -19.8, -19.3, -18.6, -20, -20.1, -19.6, -19, -18.4],
  [-18.6, -18.4, -18.5, -19.4, -18.9, -18.4, -19.6, -20.1, -19.3, -18.7, -19, -20.3, -20.1, -18.9, -19.4, -20.2, -20.2, -20.1, -18, -20.2, -20.9, -20.6, -19.6, -18.8, -18.8, -20.1, -19.6, -19.2, -18.6, -18.4, -18.4, -18.5, -19, -18.5, -18.3, -18.4, -18.6],
]);

/** The castle: the outer faces of its walls, how thick, the floor over the pyramid's ground, the gates, the keep. */
export const CASTLE = {
  x0: 129, z0: 8, x1: 201, z1: 84, thick: 2.2, lift: 1.4, foot: -7, gate: { x: 165, z: 46, half: 1.9, spring: 2.9 }, r: 4.15,
  keep: { x: 166, z: 45.5, r: 7.8, h: 30 }, moat: { wide: 12, bridge: 3.7, kerb: 0.95 },
} as const;
export type CastleYear = 1200 | 1380;
export type Range = { box: readonly [number, number, number, number]; eaves: number; ridge: number; along: 'x' | 'z'; way?: number };
/** Heights of the walls and towers, the ranges against the walls, how far the ditch round the keep reaches. */
export const LOOK: Record<CastleYear, { wall: number; tower: number; ditch: number; ranges: readonly Range[] }> = {
  1200: { wall: 14.5, tower: 18, ditch: 16.8, ranges: [{ box: [131.2, 10.2, 142.4, 70.8], eaves: 10.5, ridge: 17.4, along: 'z' }, { box: [131.2, 70.8, 198.8, 81.8], eaves: 10.5, ridge: 17.2, along: 'x', way: 165 }] },
  1380: { wall: 21, tower: 23, ditch: 13, ranges: [{ box: [131.2, 10.2, 142.4, 81.8], eaves: 20.6, ridge: 30, along: 'z' }, { box: [142.4, 71.2, 198.8, 81.8], eaves: 20.6, ridge: 29.6, along: 'x', way: 165 }, { box: [142.4, 10.2, 198.8, 20], eaves: 20.6, ridge: 29, along: 'x' }, { box: [189.8, 20, 198.8, 71.2], eaves: 20.6, ridge: 28.4, along: 'z', way: 46 }] },
};
/** The ten towers: at the corners, in the middle of the west and north sides, in pairs at the two gates; `up`: over the others in 1380, `cone`: its roof then. */
const G = CASTLE.gate, pair = G.half + CASTLE.r + 0.15;
export const TOWERS: readonly { x: number; z: number; up: number; cone: number; gate?: boolean }[] = [
  { x: 130, z: 9, up: 4.5, cone: 15 }, { x: 200, z: 9, up: 1.5, cone: 13 }, { x: 200, z: 83, up: 2.5, cone: 14 }, { x: 130, z: 83, up: 2.5, cone: 14 },
  { x: 129.4, z: 46, up: 0, cone: 11.5 }, { x: 165, z: 8.4, up: 0, cone: 11.5 },
  { x: G.x - pair, z: 84, up: 0.6, cone: 11, gate: true }, { x: G.x + pair, z: 84, up: 0.6, cone: 11, gate: true }, { x: 201, z: G.z - pair, up: 0.6, cone: 11, gate: true }, { x: 201, z: G.z + pair, up: 0.6, cone: 11, gate: true },
];
/** The great stair on the court side of the north range, open and full of statues. */
export const GREAT_STAIR = { x: 165, z: 22.6, r: 3.6, h: 27, cone: 10 } as const;

const M = CASTLE.moat;
/** The moat's outer kerb, broken at the two bridges, and the low walls on either side of each bridge. */
export const KERBS: readonly P[][] = (() => {
  const x0 = CASTLE.x0 - M.wide, z0 = CASTLE.z0 - M.wide, x1 = CASTLE.x1 + M.wide, z1 = CASTLE.z1 + M.wide, b = M.bridge;
  return [[[x1, G.z - b], [x1, z0], [x0, z0], [x0, z1], [G.x - b, z1]], [[G.x + b, z1], [x1, z1], [x1, G.z + b]],
    [[G.x - b, z1], [G.x - b, 87.4]], [[G.x + b, z1], [G.x + b, 87.4]], [[x1, G.z - b], [204.4, G.z - b]], [[x1, G.z + b], [204.4, G.z + b]]] as P[][];
})();

/** Philip Augustus' town wall east of the castle, from the Tower of the Corner on the river to the north, a gate on the road to the castle. */
export const PHILIP = { line: [[251, 104], [256, 46], [262.4, -100]] as P[], tower: { x: 251, z: 108, r: 5, h: 24 }, half: 1.5, h: 8.6, gate: { z: 46, half: 2.6 }, towers: [[253.4, 78], [257.7, 8], [259.4, -30], [261, -66], [262.4, -100]] as P[], r: 3.4 } as const;
/** Charles V's wall far to the west, with its tower on the river and an opening for the road. */
export const CHARLES = { line: [[-192, 112], [-187, -4], [-181, -138]] as P[], tower: { x: -192, z: 117, r: 5.4, h: 26 }, half: 1.6, h: 8, gate: { z: -4, half: 3 }, towers: [[-190, 66], [-184.6, -58], [-181, -138]] as P[], side: 4.6 } as const;
/** A town wall's line cut in two at its gate. */
export function gateSplit(line: readonly P[], z: number, half: number): [P[], P[]] {
  const i = line.findIndex((p) => p[1] === z), at = (q: P, r: P, d: number): P => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [q[0] + (r[0] - q[0]) * d / l, q[1] + (r[1] - q[1]) * d / l]; };
  return [[...line.slice(0, i), at(line[i], line[i - 1], half)], [at(line[i], line[i + 1], half), ...line.slice(i + 1)]];
}

const g = louvreGround;
/** About 1200: farms and barns on the road west, orchards and vines. */
export const FARMS: readonly House[] = [
  ...houseRow([96, 104], [18, 100], -1, g, 3, { wide: 9.5, deep: 8, eaves: 4.4, gaps: 0.45 }), ...houseRow([86, -58], [86, 6], 1, g, 21, { wide: 10, deep: 7.5, eaves: 4.2, gaps: 0.5 }),
  ...houseRow([-30, -40], [-30, 30], -1, g, 47, { wide: 12, deep: 7.5, eaves: 4, gaps: 0.55 }), ...houseRow([-232, 40], [-300, 34], -1, g, 71, { wide: 12, deep: 8, eaves: 4, gaps: 0.5 }),
];
const grove = (x0: number, z0: number, nx: number, nz: number, step: number, seed: number, size = 1): Tree[] => Array.from({ length: nx * nz }, (_, k): Tree => { const r = (1.7 + lot(seed + k) * 0.7) * size; return [x0 + (k % nx + lot(seed + k + 0.2) * 0.4) * step, z0 + (Math.floor(k / nx) + lot(seed + k + 0.6) * 0.4) * step, r, r * 2 + 1.6 + lot(seed + k + 0.4)]; });
export const ORCHARDS: readonly Tree[] = [...grove(24, 20, 5, 6, 8, 5), ...grove(-86, 50, 5, 5, 8, 9), ...grove(-288, -96, 6, 5, 9, 13), ...grove(118, -78, 9, 3, 9, 17), ...grove(-300, 62, 7, 3, 9, 23)];
/** Vines in rows, fenced: x0, z0, x1, z1. */
export const VINES: readonly (readonly [number, number, number, number])[] = [[-84, -56, -44, -14], [14, -84, 66, -54], [-272, -52, -204, -14]];

/** 1380: the streets between the castle and Charles V's wall, nine metres wide, the houses back to back; a cross street runs from the wall's gate to the castle. */
export const TOWN: readonly House[] = [106, 73, 40, 7, -26, -59].flatMap((x, i) => ([[96, 3], [-9, -100]] as const).flatMap(([a, b], k) => [
  ...houseRow([x, a], [x, b], 1, g, 101 + i * 60 + k * 27, { wide: 8.2 }), ...houseRow([x - 24, a], [x - 24, b], -1, g, 113 + i * 60 + k * 27, { wide: 8.2 }),
]));
/** The king's gardens north of the castle: hedged beds [x0, z0, x1, z1], trees, an arbour in the middle. */
export const GARDENS = { beds: [[122, -72, 154, -46], [122, -38, 154, -12], [176, -72, 208, -46], [176, -38, 208, -12]] as [number, number, number, number][], arbour: [165, -42] as P, trees: grove(214, -74, 3, 7, 9.5, 31, 0.9) } as const;

const castleSolids = (year: CastleYear): LandmarkSolid[] => {
  const C = CASTLE, L = LOOK[year], out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, lift: number = C.lift) => out.push({ rings: [r], base, top, lift });
  const t = C.thick, w = G.half;
  put(box(C.x0, C.z0, C.x1, C.z0 + t), C.foot, L.wall); put(box(C.x0, C.z0, C.x0 + t, C.z1), C.foot, L.wall);
  put(box(C.x0, C.z1 - t, G.x - w, C.z1), C.foot, L.wall); put(box(G.x + w, C.z1 - t, C.x1, C.z1), C.foot, L.wall); put(box(G.x - w, C.z1 - t, G.x + w, C.z1), G.spring + 1.1, L.wall);
  put(box(C.x1 - t, C.z0, C.x1, G.z - w), C.foot, L.wall); put(box(C.x1 - t, G.z + w, C.x1, C.z1), C.foot, L.wall); put(box(C.x1 - t, G.z - w, C.x1, G.z + w), G.spring + 1.1, L.wall);
  for (const s of TOWERS) put(ringAt(s.x, s.z, C.r + 0.2, 12), C.foot, L.tower + (year === 1380 ? s.up : 0));
  for (const r of L.ranges) {
    const [x0, z0, x1, z1] = r.box, top = (r.eaves + r.ridge) / 2;
    if (!r.way) { put(box(x0, z0, x1, z1), C.foot, top); continue; }
    const cutAt = (a: number, b: number) => r.along === 'x' ? box(a, z0, b, z1) : box(x0, a, x1, b), [a, b] = r.along === 'x' ? [x0, x1] : [z0, z1];
    put(cutAt(a, r.way - w), C.foot, top); put(cutAt(r.way + w, b), C.foot, top); put(cutAt(r.way - w, r.way + w), G.spring + 1.1, top);
  }
  const K = C.keep;
  put(ringAt(K.x, K.z, K.r + 0.3, 14), C.foot, K.h);
  // the ditch round the keep: a low wall that stops a car
  const rim = ringAt(K.x, K.z, L.ditch, 16);
  for (let i = 0; i < 16; i++) put(strip4(rim[i], rim[(i + 1) % 16], 0.25), -4, 0.9);
  if (year === 1380) put(ringAt(GREAT_STAIR.x, GREAT_STAIR.z, GREAT_STAIR.r, 10), C.foot, GREAT_STAIR.h);
  for (const k of KERBS) out.push(...wallSolids(k, 0.3, M.kerb, g, 14, -2));
  return out;
};
/** the castle keeps its own level; the bed of the moat and its kerb follow the ground */
const townWall = (w: { line: P[]; half: number; h: number; gate: { z: number; half: number }; tower: { x: number; z: number; r: number; h: number } }, towers: P[][], high: number): LandmarkSolid[] => [
  ...gateSplit(w.line, w.gate.z, w.gate.half).flatMap((l) => wallSolids(l, w.half, w.h, g)),
  { rings: [ringAt(w.tower.x, w.tower.z, w.tower.r, 12)], base: -8, top: w.tower.h, lift: g(w.tower.x, w.tower.z) },
  ...towers.map((r): LandmarkSolid => ({ rings: [r], base: -4, top: high, lift: g(r[0][0], r[0][1]) })),
];

/** The Tuileries: from the pavilion of Flore to that of Marsan, along u, its garden front on v = 0, v to the court. */
const A: P = [-376, 113], B: P = [-346.5, -152], LONG = Math.hypot(B[0] - A[0], B[1] - A[1]);
export const TUILERIES = {
  long: LONG,
  at: (u: number, v: number): P => { const c = (B[0] - A[0]) / LONG, s = (B[1] - A[1]) / LONG; return [A[0] + c * u - s * v, A[1] + s * u + c * v]; },
  /** u0, u1, v0, v1, lift, cornice, roof's top; what it is */
  parts: [
    { u: [-1, 78], v: [2.5, 19], lift: -9.6, eaves: 18, top: 25.6, what: 'gallery' }, { u: [78, 100], v: [0, 23], lift: -10.4, eaves: 20.8, top: 34.5, what: 'pavilion' },
    { u: [100, 118.6], v: [3.5, 18], lift: -11.2, eaves: 13.2, top: 18.6, what: 'low' }, { u: [118.6, 147.4], v: [-1.5, 26], lift: -11.9, eaves: 24, top: 41, what: 'middle' },
    { u: [147.4, 166], v: [3.5, 18], lift: -11.5, eaves: 13.2, top: 18.6, what: 'low' }, { u: [166, 188], v: [0, 23], lift: -10.6, eaves: 20.8, top: 34.5, what: 'pavilion' },
    { u: [188, LONG + 1], v: [2.5, 19], lift: -8.6, eaves: 18, top: 25.6, what: 'gallery' },
  ],
  /** the ways through the middle: u from its middle, half, spring */
  ways: [[-7.4, 1.8, 3.6], [0, 2.3, 4], [7.4, 1.8, 3.6]] as const,
  /** the court's railing on the line of the arch: x, the ends in z, the gaps at the arch and the two side gates */
  grille: { x: -229.4, runs: [[-138, -78], [-70, -18], [9, 58], [66, 98]] as [number, number][] },
} as const;
export const quadAt = (u0: number, u1: number, v0: number, v1: number): Quad => [TUILERIES.at(u0, v0), TUILERIES.at(u1, v0), TUILERIES.at(u1, v1), TUILERIES.at(u0, v1)];
/** The two squares planted before the new Louvre under Napoleon III. */
export const SQUARES = { boxes: [[16, -46, 100, -14], [16, 14, 100, 46]] as [number, number, number, number][] } as const;
export const SQUARE_TREES: readonly Tree[] = SQUARES.boxes.flatMap(([x0, z0, x1, z1], k) => Array.from({ length: 6 }, (_, i): Tree => { const top = i < 3, r = 2.4 + lot(i + k * 40) * 0.5; return [x0 + 5 + (i % 3) * (x1 - x0 - 10) / 2, top ? z0 + 4.5 : z1 - 4.5, r, r * 2 + 2.6]; }));

function tuileriesSolids(): LandmarkSolid[] {
  const T = TUILERIES, out: LandmarkSolid[] = [], put = (q: Quad, base: number, top: number, lift: number) => out.push({ rings: [q.map(([x, z]): P => [x, z])], base, top, lift });
  for (const p of T.parts) {
    const [u0, u1] = p.u, [v0, v1] = p.v, top = p.what === 'middle' || p.what === 'pavilion' ? p.eaves + 1 : (p.eaves + p.top) / 2;
    if (p.what !== 'middle') { put(quadAt(u0, u1, v0, v1), -7, top, p.lift); if (p.what === 'pavilion') put(quadAt(u0 + 4, u1 - 4, v0 + 4, v1 - 4), p.eaves, p.top - 3, p.lift); continue; }
    let from: number = u0; const m = (u0 + u1) / 2;
    for (const [w, half, spring] of T.ways) { put(quadAt(from, m + w - half, v0, v1), -7, top, p.lift); put(quadAt(m + w - half, m + w + half, v0, v1), spring + half * 0.55, top, p.lift); from = m + w + half; }
    put(quadAt(from, u1, v0, v1), -7, top, p.lift); put(quadAt(u0 + 4, u1 - 4, v0 + 4, v1 - 4), p.eaves, p.top - 5, p.lift);
  }
  for (const [a, b] of T.grille.runs) out.push(...wallSolids([[T.grille.x, a], [T.grille.x, b]], 0.3, 3.2, g, 16));
  return out;
}
const trunks = (list: readonly Tree[]): LandmarkSolid[] => list.map(([x, z, , h]) => ({ rings: [ringAt(x, z, 0.4, 5)], base: -1, top: h * 0.6, lift: g(x, z) }));
/** Low hedges and the like: boxes on the ground in stretches. */
const hedged = (list: readonly (readonly [number, number, number, number])[], top: number): LandmarkSolid[] => list.flatMap(([x0, z0, x1, z1]) => {
  const nx = Math.round((x1 - x0) / 14), nz = Math.round((z1 - z0) / 12), out: LandmarkSolid[] = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, c = z0 + (z1 - z0) * j / nz, d = z0 + (z1 - z0) * (j + 1) / nz; out.push({ rings: [box(a, c, b, d)], base: -2, top, lift: g((a + b) / 2, (c + d) / 2) }); }
  return out;
});

const frame = { anchor: LOUVRE_ENTRY.anchor, heading: LOUVRE_ENTRY.heading, city: 'Paris', country: 'France', status: 'review_needed' as const, assetRequests: [] as string[] };
const nothing: P[] = [];
const CASTLE_SOURCES = [
  'fr.wikipedia.org/wiki/Château_du_Louvre and en.wikipedia.org/wiki/Louvre_Castle (after the digs of 1983 to 1985: Fleury, Kruta): walls 78 by 72 m, ten towers 8.15 to 8.4 m wide at the corners, in the middle of the sides and in pairs at the south and east gates; walls 14.5 m high, towers 18 m; the keep 15.6 m wide, 30 m high, its ditch 9 m; the moat 12 m',
  'Its place: the south-west quarter of the square court, its west wall under Lescot\'s wing, laid over the map tiles; within two or three metres',
];
export const LOUVRE_PAST: PastLook[] = [
  {
    of: 'louvre', year: 1200, about: true,
    shows: [
      { id: 'louvre@1200', name: 'Крепость Лувр', ...frame, sourceRefs: [...CASTLE_SOURCES, 'Reconstructions followed: the Louvre museum\'s model and plan of the fortress, Berty\'s plan of 1866. Guesses: the roofs, the ranges\' windows; the moat lies on today\'s ground, which cannot be dug, behind a low kerb'],
        dimensionsMeters: [98, 43, 102], bounds: [115, -9, -6, 215, 43.5, 98], lods: [420, 1500], clear: LOUVRE_ENTRY.clear, collider: castleSolids(1200) },
      { id: 'louvre@1200-land', name: 'Стена Филиппа Августа', ...frame, sourceRefs: ['paris.fr, "Sur la piste de l\'enceinte médiévale Philippe-Auguste, rive droite": the wall ran from the Tower of the Corner on the river to today\'s Oratoire; its height (6 to 8 m and battlements), round towers some 70 m apart; its line here is within ten metres', 'Guesses: every farm, orchard and vineyard west of the castle'],
        dimensionsMeters: [575, 43, 236], bounds: [-312, -18, -107, 268, 34, 116], lods: [420, 1400], clear: nothing,
        collider: [...townWall(PHILIP, PHILIP.towers.map(([x, z]) => ringAt(x, z, PHILIP.r, 10)), 11.5), ...houseSolids(FARMS), ...trunks(ORCHARDS)] },
    ],
  },
  {
    of: 'louvre', year: 1380, about: true,
    shows: [
      { id: 'louvre@1380', name: 'Замок Карла V', ...frame, sourceRefs: [...CASTLE_SOURCES, 'fr.wikipedia.org: Charles V and Raymond du Temple, 1360 to 1371: walls raised to 21 m, towers to 23 m, ranges on all four sides, the great open stair on the north range, the library in the north-west tower, gardens to the north', 'Looks followed: "October" of the Très Riches Heures (about 1412), Viollet-le-Duc\'s plan and Hoffbauer\'s view of 1380. Guesses: the heights of the roofs and chimneys, the court fronts, the beds of the garden; the ditch round the keep is drawn narrower so that one can drive round it'],
        dimensionsMeters: [120, 60, 174], bounds: [115, -9, -76, 245, 60, 98], lods: [420, 1700], clear: LOUVRE_ENTRY.clear, collider: [...castleSolids(1380), ...hedged(GARDENS.beds, 0.9), ...trunks(GARDENS.trees), { rings: [ringAt(...GARDENS.arbour, 3.4, 8)], base: -1, top: 4.4, lift: g(...GARDENS.arbour) }] },
      { id: 'louvre@1380-town', name: 'Город у замка Лувр', ...frame, sourceRefs: ['Hoffbauer\'s and Berty\'s plans: streets ran from the river to the rue Saint-Honoré west of the castle (Froidmanteau, Saint-Thomas); Charles V\'s wall and its Wooden Tower by the river, whose ditch was found under today\'s Carrousel: its line here is moved a few metres off the road', 'Guesses: every house'],
        dimensionsMeters: [320, 45, 265], bounds: [-200, -20, -146, 110, 36, 125], lods: [420, 1300], clear: nothing,
        collider: [...townWall(CHARLES, CHARLES.towers.map(([x, z]) => box(x - CHARLES.side, z - CHARLES.side, x + CHARLES.side, z + CHARLES.side)), 13), ...houseSolids(TOWN)] },
    ],
  },
  {
    of: 'louvre', year: 1870,
    shows: [
      { ...LOUVRE_ENTRY, id: 'louvre@1870', name: 'Лувр Второй империи', sourceRefs: ['Today\'s palace as the Second Empire left it (en.wikipedia.org/wiki/Louvre_Palace), without the glass of 1989; the two planted squares in the great court from photographs of the 1860s, their beds a guess'], collider: [...louvreSolids(false), ...hedged(SQUARES.boxes, 0.7), ...trunks(SQUARE_TREES)] },
      { id: 'louvre@1870-tuileries', name: 'Дворец Тюильри', ...frame, sourceRefs: ['en.wikipedia.org/wiki/Tuileries_Palace: a front of 266 m between the pavilions of Flore and Marsan (as on the tiles), burnt in May 1871; the order of its parts: galleries at the ends, two tall pavilions, low wings of de l\'Orme, the domed Pavilion of the Clock', 'By eye from photographs of the 1860s: every height, the widths of the parts, the windows. The north end wears its last roof, today\'s pavilion of Marsan being of 1874'],
        dimensionsMeters: [175, 56, 275], bounds: [-381, -20, -156, -224, 49, 118], lods: [450, 1700], clear: nothing, collider: tuileriesSolids() },
    ],
  },
];
/** Entries by their ids, for the tests of this file's models. */
export const LOUVRE_PAST_ENTRIES: Record<string, Landmark> = Object.fromEntries(LOUVRE_PAST.flatMap((l) => l.shows).map((s) => [s.id, s]));
