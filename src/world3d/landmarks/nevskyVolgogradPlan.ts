import { stepList } from './churchParts.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The cathedral of Alexander Nevsky in Volgograd: the Neo-Byzantine church of 1901–1916, blown up in 1932, built anew in
// 2016–2021. A cross in terracotta brick: the portal under its belfry at +z (south-west), the altar at −z, two arms under grey
// domes at ±x, four stair turrets at the corners and the great drum with its gold dome in the middle.

export const NEVSKY = {
  foot: -2.6, floor: 1.35, eaves: 11.4,
  /** the low storey round the crossing, its corners cut */
  low: [[-9.8, 13], [9.8, 13], [13.2, 9.6], [13.2, -10.9], [9.6, -15.6], [-9.6, -15.6], [-13.2, -10.9], [-13.2, 9.6]] as [number, number][],
  porch: { half: 9.8, z: 19.2, upper: 6.9, upperZ: 18.6, cornice: 19.4, gable: 4.6, door: { half: 2.5, spring: 6 } },
  belfry: { z: 13.4, r: 4.4, from: 19.4, wall: 34, eaves: 35, dome: 38.9, top: 43.4 },
  /** an arm of the cross, [out, along]; the altar's reaches further */
  arm: [[8, -9.8], [15.5, -9.5], [19.3, -5.4], [20.7, 0], [19.3, 5.4], [15.5, 9.5], [8, 9.8]] as [number, number][],
  altar: [[12, -9.7], [20, -9.9], [25, -6.7], [27, -3.9], [27, 3.9], [25, 6.7], [20, 9.9], [12, 9.7]] as [number, number][],
  half: { arm: 12.4, altar: 17.6, r: 6.4, wall: 23.2, eaves: 24, dome: 28.8, top: 30.8 },
  core: { half: 9.6, top: 30, arch: 7, spring: 21.2 },
  turret: { at: 9.3, r: 3, wall: 27.6, lantern: 2.5, eaves: 32, dome: 34.4, top: 37 },
  drum: { r: 9.3, from: 30, wall: 44.8, eaves: 45.8, dome: 51.9, top: 58 },
  plaza: 37,
} as const;

/** How the round square lies: with the hill, falling to the east. */
export const plaza = (x: number, z: number) => -0.04 * x + 0.02 * z;
const LEVEL = 35;

const ring = (x: number, z: number, r: number, n = 10): [number, number][] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** An arm's plan turned to its side: out along (nx, nz). */
export const armPlan = (plan: readonly (readonly [number, number])[], nx: number, nz: number): [number, number][] => plan.map(([d, u]) => [nz * u + nx * d, -nx * u + nz * d]);
export const PORTAL_STEPS = { landing: 21.2, run: 0.42, rise: 0.17, half: 7 };
export const SIDE_STEPS = { half: 1.7, landing: 1.3, run: 0.4, rise: 0.2 };

export function nevskySolids(): LandmarkSolid[] {
  const N = NEVSKY, out: LandmarkSolid[] = [], tall = N.eaves + 1.5;
  out.push({ rings: [N.low.map(([x, z]) => [x, z])], base: 0, top: tall }, { rings: [box(-N.porch.half, 12.9, N.porch.half, N.porch.z)], base: 0, top: N.eaves + 0.6 }, { rings: [box(-N.porch.upper, 9, N.porch.upper, N.porch.upperZ)], base: N.eaves + 0.6, top: N.porch.cornice + 1.5 });
  for (const s of [1, -1]) out.push({ rings: [armPlan(N.arm, s, 0)], base: 0, top: tall }, { rings: [ring(s * N.half.arm, 0, N.half.r)], base: tall, top: N.half.eaves + 2 });
  out.push({ rings: [armPlan(N.altar, 0, -1)], base: 0, top: tall }, { rings: [ring(0, -N.half.altar, N.half.r)], base: tall, top: N.half.eaves + 2 });
  out.push({ rings: [box(-N.core.half, -N.core.half, N.core.half, N.core.half)], base: tall, top: N.core.top }, { rings: [ring(0, 0, N.drum.r + 0.2, 16)], base: N.core.top, top: N.drum.eaves + 2 });
  for (const x of [1, -1]) for (const z of [1, -1]) out.push({ rings: [ring(x * N.turret.at, z * N.turret.at, N.turret.r + 0.1, 8)], base: tall, top: N.turret.eaves });
  out.push({ rings: [ring(0, N.belfry.z, N.belfry.r + 0.2, 8)], base: N.porch.cornice + 1.5, top: N.belfry.eaves });
  for (const [a, b, y] of stepList(N.floor, plaza(0, 22), N.porch.z, PORTAL_STEPS.landing, PORTAL_STEPS.run, PORTAL_STEPS.rise)) if (y > 0.1) out.push({ rings: [box(-PORTAL_STEPS.half, a, PORTAL_STEPS.half, b)], base: 0, top: y });
  return out;
}

// the ground round the square, from the relief (m above the sea), every 30° from +x towards +z
const ROUND = [33, 34, 34.9, 35.9, 37.6, 38.9, 38.1, 36.9, 35, 32.4, 31.2, 32.2];
const at = (k: number, r: number): [number, number] => [Math.cos(k * Math.PI / 6) * r, Math.sin(k * Math.PI / 6) * r];
const inner = (k: number): [number, number, number] => { const [x, z] = at(k, NEVSKY.plaza + 0.5); return [x, z, LEVEL + plaza(x, z)]; };
const outer = (k: number): [number, number, number] => [...at(k, 50), ROUND[k % 12]];

export const NEVSKY_ENTRY: Landmark = {
  id: 'nevsky_volgograd', name: 'Собор Александра Невского в Волгограде', city: 'Volgograd', country: 'Russia', status: 'review_needed', assetRequests: [],
  sourceRefs: ['OpenFreeMap tile 14/10217/5646 (OSM): the outline, 41.6 by 47 m', 'Esri World Imagery: the great dome about 19–20 m across, the round square 75 m',
    'https://experience.tripster.ru/sights/59753-aleksandro-nevskij-sobor/, https://sobory.ru/article/?object=24337: 1901–1916, blown up in 1932, rebuilt 2016–2021; 58 m high',
    'Storeys, turrets, domes and belfry measured on photographs against the width of the great dome; ornament simplified'],
  dimensionsMeters: [41.4, 58, 46.2],
  anchor: [44.513557, 48.709405],
  heading: -47.3 * Math.PI / 180,
  bounds: [-NEVSKY.plaza - 0.1, NEVSKY.foot - 1.6, -NEVSKY.plaza - 0.1, NEVSKY.plaza + 0.1, NEVSKY.drum.top + 0.2, NEVSKY.plaza + 0.1],
  lods: [330, 1100],
  clear: [[-21, -28], [21, -28], [21, 24], [-21, 24]],
  grounds: [{ from: [0, -36], to: [0, 36], half: 36 }],
  level: [Array.from({ length: 12 }, (_, k) => inner(k)), ...Array.from({ length: 12 }, (_, k) => [inner(k), outer(k), outer(k + 1), inner(k + 1)])],
  collider: nevskySolids(),
};
