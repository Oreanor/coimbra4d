import type { LandmarkSolid } from './registry.ts';

// St Isaac's Cathedral, metres; x along the cathedral to the altar, z to St Isaac's Square. The
// body, the four porticoes and the bell towers stand where the tiles' building parts have them
// (scripts/landmark-plan.mjs); 101.5 m to the cross, columns 17 m, the drum's gallery at 41 m.
export const ISAAC = {
  x0: -40.7, x1: 36.9, z0: -25.3, z1: 25.9,
  base: 2.6, capital: 19.6, cornice: 23.6, attic: 31, roof: 33.5,
  /** the great porticoes (z) and the lesser (x): half width and how far out */
  great: { half: 19.3, out: 14.6 }, less: { half: 19.3, out: 8 },
  /** the bell towers' blocks: middles and half sizes; the belfry on each */
  towers: [[25.2, -24.8], [-26.1, -24.8], [25, 26], [-26.3, 26]] as [number, number][], towerHx: 6.3, towerHz: 7.8, belfry: 4.7, belfryTop: 46, towerTop: 59,
  podium: 19.4, podiumTop: 41, columnRing: 16.6, drum: 12.4, gallery: 54, galleryTop: 57.4, spring: 68, dome: 13, domeTop: 83.6, lanternTop: 92.5, top: 101.5,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number): [number, number][] => Array.from({ length: 16 }, (_, k) => [Math.cos(k * Math.PI / 8) * r, Math.sin(k * Math.PI / 8) * r]);

export function isaacSolids(): LandmarkSolid[] {
  const I = ISAAC, out: LandmarkSolid[] = [], g = I.great, l = I.less, cx = (I.x0 + I.x1) / 2, cz = (I.z0 + I.z1) / 2;
  out.push({ rings: [box(I.x0, I.z0, I.x1, I.z1)], base: 0, top: I.attic });
  for (const [x, z] of I.towers) {
    out.push({ rings: [box(x - I.towerHx, z - I.towerHz, x + I.towerHx, z + I.towerHz)], base: 0, top: I.attic });
    out.push({ rings: [box(x - I.belfry, z - I.belfry, x + I.belfry, z + I.belfry)], base: I.attic, top: 52 });
  }
  // the porticoes: a step up, the columns' rows walked between, the gable overhead
  const porch = (ring: [number, number][]) => out.push({ rings: [ring], base: 0, top: I.base }, { rings: [ring], base: I.capital, top: I.cornice + 4 });
  porch(box(cx - g.half, I.z1, cx + g.half, I.z1 + g.out)); porch(box(cx - g.half, I.z0 - g.out, cx + g.half, I.z0));
  porch(box(I.x1, cz - l.half, I.x1 + l.out, cz + l.half)); porch(box(I.x0 - l.out, cz - l.half, I.x0, cz + l.half));
  for (let i = 0; i < 8; i++) {
    const u = -g.half + 1.4 + i * (g.half - 1.4) * 2 / 7, r = 1;
    for (const z of [I.z1 + g.out - 1.4, I.z0 - g.out + 1.4]) out.push({ rings: [box(cx + u - r, z - r, cx + u + r, z + r)], base: 0, top: I.capital });
    for (const x of [I.x1 + l.out - 1.4, I.x0 - l.out + 1.4]) out.push({ rings: [box(x - r, cz + u - r, x + r, cz + u + r)], base: 0, top: I.capital });
  }
  out.push({ rings: [round(I.podium)], base: I.attic, top: I.podiumTop });
  out.push({ rings: [round(I.columnRing + 1)], base: I.podiumTop, top: I.galleryTop });
  out.push({ rings: [round(I.dome)], base: I.galleryTop, top: 76 });
  out.push({ rings: [round(8)], base: 76, top: I.domeTop });
  out.push({ rings: [round(2.6)], base: I.domeTop, top: I.lanternTop });
  return out;
}
