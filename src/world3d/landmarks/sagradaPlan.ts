import type { LandmarkSolid } from './registry.ts';

// The Sagrada Família, metres, as it stands in 2026; x along the church to the Glory side (Carrer de
// Mallorca), z to the Passion side (Carrer de Sardenya), the Nativity towards −z. Where the towers
// stand and how wide they are follows the tiles' outlines (scripts/landmark-plan.mjs); how many, how
// high and when built, the Basilica's own booklets (No 10, Bell towers, lanterns and sacristies; No 4).
// Fourteen of the eighteen towers stand: the four of the Glory façade are not begun.

export const SAGRADA = {
  /** the church's axis (z) and the middle of the crossing (x) */
  axis: -8.7, crossing: -0.8,
  nave: { x0: 14, x1: 53.6, half: 22, bay: 7.92, aisle: 30, inner: 9, eaves: 45, ridge: 57 },
  transept: { x0: -15.6, x1: 14, z0: -39, z1: 24.6, half: 8, eaves: 45, ridge: 57 },
  apse: { x: -22.5, r: 21.5, wall: 27, gable: 34, inner: 13, innerWall: 44 },
  /** the central towers: the outline of each as [y, radius], bottom to top, its folds, and the top of its crown */
  jesus: { x: -0.8, z: -8.7, lobes: 12, top: 172.5, outline: [[44, 13.4], [60, 11.2], [85, 10.3], [110, 9.4], [125, 7.9], [138, 5.8], [148, 3.7], [154, 2.5]] as readonly (readonly [number, number])[] },
  mary: { x: -24.2, z: -7.4, lobes: 14, top: 138, outline: [[43, 10.2], [60, 9.2], [80, 8.4], [95, 7], [106, 5.1], [114, 2.9]] as readonly (readonly [number, number])[] },
  evangelists: [
    { name: 'Matthew', x: 10, z: 2.1 }, { name: 'John', x: 9.4, z: -19.9 },
    { name: 'Luke', x: -12.4, z: -19.4 }, { name: 'Mark', x: -11.6, z: 2.7 },
  ],
  evangelist: { lobes: 8, top: 135, outline: [[40, 5], [60, 4.6], [85, 4.1], [105, 3.2], [118, 2], [125, 1.3]] as readonly (readonly [number, number])[] },
  /** the bell towers of the apostles: their middle, top, the last year of building */
  nativity: [
    { name: 'Matthias', x: -17.1, z: -42.1, top: 98.5, from: 1926, to: 1930 }, { name: 'Jude', x: -9.6, z: -42.1, top: 107, from: 1926, to: 1930 },
    { name: 'Simon', x: 5.9, z: -43.2, top: 107, from: 1926, to: 1930 }, { name: 'Barnabas', x: 13.1, z: -43.8, top: 98.5, from: 1911, to: 1925 },
  ],
  passion: [
    { name: 'James the Less', x: -13.5, z: 28.4, top: 107, from: 1962, to: 1977 }, { name: 'Bartholomew', x: -6.5, z: 28.2, top: 112, from: 1962, to: 1977 },
    { name: 'Thomas', x: 7.6, z: 27.1, top: 112, from: 1962, to: 1977 }, { name: 'Philip', x: 14.7, z: 26.7, top: 107, from: 1962, to: 1977 },
  ],
  sacristy: { x: -42.8, z: 23.2, half: 9.2, wall: 19, dome: 40, top: 43 },
  terrace: { x0: 16.5, x1: 46.6, z0: 13, z1: 30.6, y: 5 },
} as const;

/** The parts it went up in, in their order, with the years each took. */
export const SAGRADA_STAGES = [
  { id: 'crypt', from: 1882, to: 1889 },
  { id: 'apse', from: 1890, to: 1894 },
  { id: 'nativity', from: 1895, to: 1911 },
  { id: 'barnabas', from: 1911, to: 1925 },
  { id: 'nativityTowers', from: 1926, to: 1930 },
  { id: 'passion', from: 1954, to: 1964 },
  { id: 'passionTowers', from: 1962, to: 1977 },
  { id: 'nave', from: 1978, to: 2000 },
  { id: 'vaults', from: 2000, to: 2010 },
  { id: 'sacristy', from: 2011, to: 2016 },
  { id: 'mary', from: 2016, to: 2021 },
  { id: 'evangelists', from: 2017, to: 2023 },
  { id: 'jesus', from: 2018, to: 2026 },
] as const;
export type SagradaStage = typeof SAGRADA_STAGES[number]['id'];

type Ring = [number, number][];
const box = (x0: number, z0: number, x1: number, z1: number): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (x: number, z: number, r: number, n = 10): Ring => Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * Math.PI * 2) * r, z + Math.sin(k / n * Math.PI * 2) * r]);

export function sagradaSolids(): LandmarkSolid[] {
  const S = SAGRADA, N = S.nave, T = S.transept, A = S.apse, out: LandmarkSolid[] = [];
  out.push({ rings: [box(N.x0, S.axis - N.half, N.x1, S.axis + N.half)], base: 0, top: N.aisle + 2 });
  out.push({ rings: [box(T.x0, S.axis - N.inner, N.x1, S.axis + N.inner)], base: N.aisle + 2, top: N.eaves + 5 });
  out.push({ rings: [box(T.x0, T.z0, T.x1, T.z1)], base: 0, top: N.aisle + 2 });
  out.push({ rings: [box(S.crossing - T.half, T.z0, S.crossing + T.half, T.z1)], base: N.aisle + 2, top: T.eaves + 5 });
  const half: Ring = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 2 + Math.PI * i / 7; return [A.x + Math.cos(a) * A.r, S.axis + Math.sin(a) * A.r]; });
  out.push({ rings: [[[T.x0, S.axis - A.r], [T.x0, S.axis + A.r], ...half]], base: 0, top: A.wall + 2 });
  out.push({ rings: [round(A.x, S.axis, A.inner)], base: A.wall + 2, top: A.innerWall });
  // the façades with their porches
  out.push({ rings: [box(-21.5, -50, 17.6, -39)], base: 0, top: 24 }, { rings: [box(-14, 24, 15, 32)], base: 0, top: 36 });
  for (const t of [...S.nativity, ...S.passion]) {
    const stone = t.top - 23;
    out.push({ rings: [round(t.x, t.z, 3.5)], base: 0, top: stone * 0.6 }, { rings: [round(t.x, t.z, 2.7)], base: stone * 0.6, top: stone }, { rings: [round(t.x, t.z, 1.3)], base: stone, top: t.top });
  }
  const tower = (x: number, z: number, outline: readonly (readonly [number, number])[], top: number, crown: number) => {
    for (let i = 0; i < outline.length - 1; i++) out.push({ rings: [round(x, z, (outline[i][1] + outline[i + 1][1]) / 2)], base: outline[i][0], top: outline[i + 1][0] });
    out.push({ rings: [round(x, z, crown)], base: outline[outline.length - 1][0], top });
  };
  tower(S.jesus.x, S.jesus.z, S.jesus.outline, S.jesus.top, 2.4);
  tower(S.mary.x, S.mary.z, S.mary.outline, S.mary.top, 1.8);
  for (const e of S.evangelists) tower(e.x, e.z, S.evangelist.outline, S.evangelist.top, 1.5);
  const C = S.sacristy, P = S.terrace;
  out.push({ rings: [box(C.x - C.half, C.z - C.half, C.x + C.half, C.z + C.half)], base: 0, top: C.wall }, { rings: [round(C.x, C.z, C.half * 0.8)], base: C.wall, top: C.wall + 11 }, { rings: [round(C.x, C.z, C.half * 0.4)], base: C.wall + 11, top: C.dome });
  out.push({ rings: [box(P.x0, P.z0, P.x1, P.z1)], base: 0, top: P.y });
  return out;
}
