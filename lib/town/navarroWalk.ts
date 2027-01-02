import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Ground, P } from './city.ts';
import { drape } from './draped.ts';
import type { GroundCut } from './groundCut.ts';

// The pavement before the long house (№625, longHouse2026.ts) and the tourist office left of it. By the laser of 2024 it goes evenly down, 24.0 m at the left end of the office to
// 22.5 m at the right end of the house, and is nearly level across. The land is drawn in flat triangles of 14.6 m; two of their corners lie on the hill behind the houses and heaped
// the pavement up to 1.9 m over the survey, over the green door of the office and the feet of the windows. To lower those corners would sink Couraça da Estrela behind by up to 4 m.
// So the street is laid at the heights of the laser here, and the land is left out above it (ticket 1330, sites/coimbra-timeline/dossiers/today/long-house-1330/README.md).
// `s` along the front from the left corner of the long house, `d` out from it, m.
const A: P = [-284, 249.2], B: P = [-260.3, 271.6], LONG = Math.hypot(B[0] - A[0], B[1] - A[1]), E: P = [(B[0] - A[0]) / LONG, (B[1] - A[1]) / LONG];
export const walkAt = (s: number, d: number): P => [A[0] + E[0] * s - E[1] * d, A[1] + E[1] * s + E[0] * d];
export const walkOf = (x: number, z: number): P => [(x - A[0]) * E[0] + (z - A[1]) * E[1], (z - A[1]) * E[0] - (x - A[0]) * E[1]];
/** `s`, and the height of the survey 1.5 and 9 m before the wall. */
const ROWS: readonly (readonly [s: number, near: number, far: number])[] = [[-24, 24.2, 24.02], [-18, 24.05, 23.91], [-12, 23.86, 23.76], [-6, 23.6, 23.59], [0, 23.5, 23.33], [6, 23.33, 23.14], [12, 23.16, 22.94], [18, 22.98, 22.78], [24, 22.83, 22.63], [30, 22.68, 22.51], [34, 22.5, 22.45]];
const unit = (t: number) => Math.min(1, Math.max(0, t));
export function surveyed(s: number, d: number) {
  const k = ROWS.findIndex((r) => r[0] > s), i = k < 0 ? ROWS.length - 1 : Math.max(1, k), [a, b] = [ROWS[i - 1], ROWS[i]], t = unit((s - a[0]) / (b[0] - a[0])), over = unit((d - 1.5) / 7.5);
  return (a[1] + (b[1] - a[1]) * t) * (1 - over) + (a[2] + (b[2] - a[2]) * t) * over;
}
/** The left end of the office, and how far out the pavement is laid apart from the land. */
const OFFICE = -18.5, LEFT = -28, RIGHT = 33.5, OUT = 10, SINCE = 1934;
/** How much of the height is that of the survey. It goes out under the houses, and at the left end slowly: the paving is raised over every sharp bend of the land (bedOf). */
function share(s: number, d: number) {
  return unit((s - LEFT + Math.min(0, d)) / 10) * unit((RIGHT - s) / 3) * unit((OUT - d) / 3) * unit((d + 9.2) / 9);
}
/** A paving is raised where the land a few metres on swells or drops (bedOf): not for what lies under the two houses and the hotel. */
export const beforeWalls = (x: number, z: number) => { const [s, d] = walkOf(x, z); return s < OFFICE - 0.1 || s > 45 || d > -0.5 || d < -20; };
/** The streets are drawn so much over the land they are given (liftOf in paving.ts). */
const LAID = 0.1;
/** and their pavements so much over the roadway */
const KERB = 0.14;
/** The pavement at a place, over the sea: null where the land is as good. The street of 1934 lay otherwise at the square, so then only the fall across is the survey’s. */
export function walkLevel(x: number, z: number, land: Ground, year: number): number | null {
  if (year < SINCE || x < -314 || x > -252 || z < 220 || z > 286) return null;
  const [s, d] = walkOf(x, z), k = share(s, d); if (!k) return null;
  const level = year < 1950 ? land(...walkAt(s, OUT)) + LAID + surveyed(s, d) - surveyed(s, OUT) : surveyed(s, d);
  return (land(x, z) + LAID) * (1 - k) + level * k;
}
const BEDS = [new WeakMap<Ground, Ground>(), new WeakMap<Ground, Ground>()] as const;
/** The land the streets and what stands on them are laid on here. */
export function navarroBed(ground: Ground, year: number): Ground {
  if (year < SINCE) return ground;
  const beds = BEDS[year < 1950 ? 0 : 1], known = beds.get(ground); if (known) return known;
  const bed: Ground = (x, z, use) => { const level = use ? null : walkLevel(x, z, ground, year); return level === null ? ground(x, z, use) : level - LAID; };
  beds.set(ground, bed); return bed;
}
/** A hand inside the walls, so that no edge of a triangle comes through them. */
const ring = (a: P, b: P, c: P, d: P): GroundCut['ring'] => [walkAt(...a), walkAt(...b), walkAt(...c), walkAt(...d)];
export const navarroCuts: readonly GroundCut[] = [ring([LEFT, -1], [OFFICE + 0.05, -4.2], [OFFICE + 0.05, OUT], [LEFT, OUT]), ring([OFFICE, -0.35], [RIGHT, -0.35], [RIGHT, OUT], [OFFICE, OUT])].map((r) => ({ from: SINCE, to: Infinity, above: 20, ring: r }));

/** The same for what stands beside it in axes of its own, turned by 180°, which run as those of the town. */
export const besideWalk = (ground: Ground, at: P, floor: number, year: number): Ground => {
  const bed = navarroBed((x, z, use) => ground(x - at[0], z - at[1], use) + floor, year);
  return (x, z, use) => bed(x + at[0], z + at[1], use) - floor;
};
/** What one walks on here, for the land is not drawn. Before 1950 a little low: there the street itself is the floor (streetFloor in streetGrade.ts). */
export const walkFloor = (year: number) => ({ height: 23, replace: true, ring: (year < 1950 ? [[LEFT, 1.3], [0, 0.1], [RIGHT, 0.1], [RIGHT, OUT], [LEFT, OUT]] : [[LEFT, -1], [-19.6, -4.2], [-18.4, 0.5], [0, 0], [RIGHT - 1, 0], [RIGHT, 0.5], [RIGHT, OUT], [LEFT, OUT]] as P[]).map(([s, d]) => walkAt(s, d)),
  slope: (x: number, z: number, land?: number | null) => {
    const [s, d] = walkOf(x, z), level = surveyed(s, d); if (land == null) return level;
    return year < 1950 ? Math.min(land, land + (level - 0.5 - land) * share(s, d)) : walkLevel(x, z, () => land, year) ?? land;
  } });
/** The streets as drawn end up to 0.3 m before the walls, and the land is left out there: the paving goes on to the wall, a hair under theirs. */
export function walkEdge(kit: MeshKit, way: string, ground: Ground, year: number, detail: number) {
  if (year < SINCE || way !== (year < 1955 ? 'avenida-emidio-navarro-1888' : year < 2025 ? 'avenida-emidio-navarro' : 'avenida-emidio-navarro-2025')) return;
  const left = year < 1955 ? 0 : OFFICE, kerb = year < 2025 ? KERB : 0;
  kit.material = 'marble'; drape(kit, [walkAt(left, -0.3), walkAt(RIGHT - 1, -0.3), walkAt(RIGHT - 1, 0.8), walkAt(left, 0.8)], (x, z) => ground(x, z) + LAID + kerb - 0.02, [2, 4, 12][detail]);
}
