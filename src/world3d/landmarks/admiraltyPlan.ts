import type { LandmarkSolid } from './registry.ts';

// The Admiralty, metres; z to the Alexander Garden, x towards the Winter Palace. Two ranges bent
// round one another like brackets, with the lane between them that was a canal; the ranges, the
// porticoes' places and the tower follow the tiles' building outline (scripts/landmark-plan.mjs).
// 72.5 m to the ship on the spire.

export type Range = { x0: number; z0: number; x1: number; z1: number; sides: string };
const range = (x0: number, z0: number, x1: number, z1: number, sides: string): Range => ({ x0, z0, x1, z1, sides });

/** The ranges and which sides have windows: f +z, r +x, b −z, l −x. */
export const RANGES: readonly Range[] = [
  // the outer bracket: the garden front, the two wings to the river
  range(-203.8, -9.7, -15, 7.8, 'fbl'), range(15, -9.7, 201.8, 7.8, 'fbr'),
  range(-201, -134, -185.2, -9.7, 'lr'), range(184, -132, 201.8, -9.7, 'lr'),
  // the inner one along the lane
  range(-170, -48.5, -4.6, -24.4, 'fb'), range(4.6, -48.6, 168.3, -25, 'fb'),
  range(-170, -134.2, -151, -48.5, 'lr'), range(149, -133.2, 168.3, -48.5, 'lr'),
];

/** The brought-forward parts with columns: middle, half width, which way, how many columns; `rise` of the gable. */
export type Front = { x: number; z: number; nx: number; nz: number; half: number; deep: number; count: number; rise: number };
export const FRONTS: readonly Front[] = [
  ...[-148.5, 148.5].map((x) => ({ x, z: 7.8, nx: 0, nz: 1, half: 18.6, deep: 5.4, count: 12, rise: 5.4 })),
  ...[-101.6, 101.8, -194.6, 193.8].map((x) => ({ x, z: 7.8, nx: 0, nz: 1, half: 9.1, deep: 3.2, count: 6, rise: 0 })),
  { x: -201, z: -72.3, nx: -1, nz: 0, half: 19, deep: 5.6, count: 12, rise: 5.4 }, { x: 201.8, z: -73.5, nx: 1, nz: 0, half: 18.6, deep: 5.6, count: 12, rise: 5.4 },
];

/** The pavilions where the brackets' ends meet on the embankment, an arch across the lane between them. */
export const PAVILIONS: readonly { x0: number; x1: number; z0: number; z1: number; pass: number }[] = [
  { x0: -204, x1: -147.7, z0: -158, z1: -134, pass: -177.6 }, { x0: 146.3, x1: 205.4, z0: -154.4, z1: -132, pass: 176.2 },
];

export const ADMIRALTY = {
  base: 1.4, first: 6, capital: 14.6, cornice: 17, roof: 20.4, column: 0.62,
  pass: 4.4,
  tower: { hx: 15, z0: -12, z1: 11.8, arch: 3.9, spring: 8.4, top: 23.5, hall: 8.6, ring: 7.6, columns: 24.6, capital: 33.4, attic: 37.6, drum: 5.2, dome: 41.4, lantern: 46.6, spire: 49.4, tip: 69.6, all: 72.5 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The box of a brought-forward part. */
export function frontBox(f: Front): [number, number, number, number] {
  const a = [f.x - f.nz * f.half, f.z - f.nx * f.half], b = [f.x + f.nz * f.half + f.nx * f.deep, f.z + f.nx * f.half + f.nz * f.deep];
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
}

export function admiraltySolids(): LandmarkSolid[] {
  const A = ADMIRALTY, T = A.tower, out: LandmarkSolid[] = [];
  for (const r of RANGES) out.push({ rings: [box(r.x0, r.z0, r.x1, r.z1)], base: 0, top: A.cornice + 1 });
  for (const f of FRONTS) out.push({ rings: [box(...frontBox(f))], base: 0, top: A.cornice + 1 });
  for (const p of PAVILIONS) {
    out.push({ rings: [box(p.x0, p.z0, p.pass - A.pass, p.z1)], base: 0, top: A.cornice + 2 }, { rings: [box(p.pass + A.pass, p.z0, p.x1, p.z1)], base: 0, top: A.cornice + 2 });
    out.push({ rings: [box(p.pass - A.pass, p.z0, p.pass + A.pass, p.z1)], base: 9.5, top: A.cornice + 2 });
  }
  // the tower: its arch goes right through, from the garden to the court
  for (const s of [-1, 1]) out.push({ rings: [box(Math.min(s * T.arch, s * T.hx), T.z0, Math.max(s * T.arch, s * T.hx), T.z1)], base: 0, top: T.top });
  out.push({ rings: [box(-T.arch, T.z0, T.arch, T.z1)], base: T.spring + 1.5, top: T.top });
  const h = (v: number) => box(-v, -v, v, v);
  out.push({ rings: [h(T.hall)], base: T.top, top: T.attic }, { rings: [h(T.drum)], base: T.attic, top: T.lantern });
  out.push({ rings: [h(1.3)], base: T.lantern, top: 58 });
  return out;
}
