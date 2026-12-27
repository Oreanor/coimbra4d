import { stepList } from './churchParts.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The church of All Saints by the statue on Mamayev Kurgan (Yu. V. Kossovich, 2000–2005): four round towers at the corners
// and a taller one in the middle, all under gold domes, with deep arched porches between them. +z faces west, to the
// main door; the altar is at −z; the bell arch stands down the slope at +x.

export const SAINTS = {
  foot: -2.6, floor: 1.5,
  tower: { at: 5.6, r: 3.2, sides: 16, wall: 18.6, eaves: 19.4, dome: 23.7, top: 29 },
  middle: { r: 3.3, from: 12, wall: 27.2, eaves: 28, dome: 33, top: 38 },
  /** the porches: the wall at their back, the arch's outer face, half its opening and its springing */
  porch: { back: 4.6, front: 7.1, half: 1.75, orders: [0.3, 0.3, 0.4], spring: 11.6 },
  steps: { landing: 7.6, run: 0.36, rise: 0.25 },
  /** where the ground lies at the foot of each stair: west, south, north */
  doors: [[0, 1, -0.6], [1, 0, -1.3], [-1, 0, 0.7]] as const,
  apse: { d: 6.4, r: 2.1, wall: 7.6, dome: 10.4 },
  belfry: { x: 30.2, z: 5.3, turn: 0.194, lift: -3, half: 3.1, wall: 0.9, arch: 1.7, spring: 3.6, eaves: 6.4, top: 14.2 },
} as const;
export const PORCH_OUT = SAINTS.porch.half + SAINTS.porch.orders.reduce((a, b) => a + b, 0);

const round = (x: number, z: number, r: number, n = 8): [number, number][] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** A block before the face that looks along (nx, nz): `u` along it, `d` out from the middle. */
const block = (nx: number, nz: number, u0: number, u1: number, d0: number, d1: number, x = 0, z = 0): [number, number][] =>
  [[u0, d0], [u1, d0], [u1, d1], [u0, d1]].map(([u, d]) => [x + nz * u + nx * d, z - nx * u + nz * d]);

export function saintsSolids(): LandmarkSolid[] {
  const S = SAINTS, T = S.tower, P = S.porch, out: LandmarkSolid[] = [];
  for (const sx of [1, -1]) for (const sz of [1, -1]) out.push({ rings: [round(sx * T.at, sz * T.at, T.r + 0.3)], base: 0, top: T.eaves });
  out.push({ rings: [block(0, 1, -P.back, P.back, -P.back, P.back)], base: 0, top: P.spring + 2.4 }, { rings: [round(0, 0, S.middle.r + 0.2)], base: P.spring + 2.4, top: S.middle.eaves });
  for (const [nx, nz, foot] of S.doors) {
    for (const s of [1, -1]) out.push({ rings: [block(nx, nz, Math.min(s * P.half, s * PORCH_OUT), Math.max(s * P.half, s * PORCH_OUT), P.back, P.front)], base: 0, top: P.spring + 2.4 });
    for (const [a, b, y] of stepList(S.floor, foot, P.back, S.steps.landing, S.steps.run, S.steps.rise)) if (y > 0.05) out.push({ rings: [block(nx, nz, -P.half, P.half, a, b)], base: 0, top: y });
  }
  out.push({ rings: [block(0, -1, -PORCH_OUT, PORCH_OUT, P.back, P.front)], base: 0, top: P.spring + 2.4 }, { rings: [round(0, -S.apse.d, S.apse.r + 0.35)], base: 0, top: S.apse.wall + 0.6 });
  const B = S.belfry, c = Math.cos(B.turn), s = Math.sin(B.turn);
  for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) out.push({ rings: [block(c, s, p > 0 ? B.arch : -B.half, p > 0 ? B.half : -B.arch, q > 0 ? B.arch : -B.half, q > 0 ? B.half : -B.arch, B.x, B.z)], base: 0, top: B.eaves, lift: B.lift });
  out.push({ rings: [block(c, s, -B.half, B.half, -B.half, B.half, B.x, B.z)], base: B.spring + 1.2, top: B.eaves + 1.6, lift: B.lift });
  return out;
}

export const SAINTS_ENTRY: Landmark = {
  id: 'all_saints_volgograd', name: 'Храм Всех Святых на Мамаевом кургане', city: 'Volgograd', country: 'Russia', status: 'review_needed', assetRequests: [],
  sourceRefs: ['OpenFreeMap tile 14/10218/5644 (OSM): four towers about 7 m across on a square of 18 m, the middle one, the bell arch 7 m square turned by 11°',
    'https://tonkosti.ru/Храм_Всех_Святых_в_Волгограде: 33 m to the top of the middle dome, a cross of 5 m', 'https://sobory.ru/article/?object=02760: 2000–2005, Yu. V. Kossovich',
    'Porches, windows, apse and the bell arch from photographs; the heights between by eye'],
  dimensionsMeters: [20, 38, 20],
  anchor: [44.536822, 48.740636],
  heading: 260.5 * Math.PI / 180,
  bounds: [-9.6, SAINTS.foot, -9.6, 34, SAINTS.middle.top + 0.2, 11.4],
  lods: [220, 750],
  clear: [[-9.5, -9.5], [9.5, -9.5], [9.5, 9.5], [-9.5, 9.5]],
  clearRings: [[[26, 0.8], [34.6, 0.8], [34.6, 9.6], [26, 9.6]]],
  collider: saintsSolids(),
};
