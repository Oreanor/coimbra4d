import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Ground, P } from './city.ts';
import { drape } from './draped.ts';

// Rua Antero de Quental before 2452, 3838, 4622, 4285, 4867 and 4012, 2026. By the laser of 2024 the street is level across to within 0.2 m and falls evenly by a tenth.
// The land is drawn in flat triangles of 14.6 m: a corner behind these houses lies on their yards, eleven metres below, and drew the pavement at the walls down by up to 1.3 m,
// most of all at the door of No. 163. To lift that corner would bury the yards. So the south pavement is laid at the heights of the laser here, and the land under it is left
// as it is (tickets 602 and 1461, sites/coimbra-timeline/dossiers/today/rua-antero-de-quental/walk-1461.md).
// `s` down the street, `u` from its middle to the north, m.
const A: P = [486.6, -195.6], B: P = [440.3, -219.1], LONG = Math.hypot(B[0] - A[0], B[1] - A[1]), E: P = [(B[0] - A[0]) / LONG, (B[1] - A[1]) / LONG];
export const streetAt = (s: number, u: number): P => [A[0] + E[0] * s - E[1] * u, A[1] + E[1] * s + E[0] * u];
export const streetOf = (x: number, z: number): P => [(x - A[0]) * E[0] + (z - A[1]) * E[1], (z - A[1]) * E[0] - (x - A[0]) * E[1]];
const SINCE = 2000, END = 48.5, SOUTH = -9, NORTH = 1;
/** The middle of the street by the survey, every four metres. */
const MIDDLE: readonly number[] = [83.02, 82.45, 81.95, 81.54, 80.99, 80.61, 80.08, 79.73, 79.2, 78.62, 78.26, 77.79, 77.35, 76.84];
/** The pavement is drawn so much over the land it is given (paving.ts), and lies so much under the middle. Before 2452 and 3838
 * the paving is raised over the bend of the land by another tenth. */
const LAID = 0.25, FALL = 0.11, BEND = 0.1;
const unit = (t: number) => Math.min(1, Math.max(0, t));
/** The south pavement by the survey, over the sea. */
export function pavement(s: number) {
  const q = Math.min(MIDDLE.length - 1, Math.max(0, s / 4)), i = Math.min(MIDDLE.length - 2, Math.floor(q));
  return MIDDLE[i] + (MIDDLE[i + 1] - MIDDLE[i]) * (q - i) - FALL - BEND * unit((16 - s) / 4);
}
const BEDS = new WeakMap<Ground, Ground>();
/** The land the streets are laid on here: never lower than drawn. */
export function anteroBed(ground: Ground, year: number): Ground {
  if (year < SINCE) return ground;
  const known = BEDS.get(ground); if (known) return known;
  const bed: Ground = (x, z, use) => {
    const land = ground(x, z, use);
    if (use || x < 432 || x > 494 || z < -226 || z > -182) return land;
    const [s, u] = streetOf(x, z), k = unit((s + 3) / 5) * unit((END - s) / 4) * unit((NORTH - u) / 3) * unit((u - SOUTH) / 0.5);
    return k ? land + Math.max(0, pavement(s) - LAID - land) * k : land;
  };
  BEDS.set(ground, bed); return bed;
}
/** The south front, from 2452 down to 4012. */
const FRONT: readonly P[] = [[488.6, -185.4], [475.8, -192.2], [469, -195.4], [463, -198.6], [456.2, -202.2], [449.8, -205.4], [439.8, -210.9]];
/** The street as drawn ends up to 0.3 m before the walls: the paving goes on to the wall, a hair under its own. */
export function anteroEdge(kit: MeshKit, way: string, ground: Ground, year: number, detail: number) {
  if (year < SINCE || way !== 'rua-antero-de-quental') return;
  kit.material = 'marble';
  for (let i = 1; i < FRONT.length; i++) {
    const [a, b] = [FRONT[i - 1], FRONT[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
    const at = ([x, z]: P, d: number): P => [x + n[0] * d, z + n[1] * d];
    drape(kit, [at(a, -0.12), at(b, -0.12), at(b, 0.7), at(a, 0.7)], (x, z) => ground(x, z) + LAID - 0.03, [2, 4, 12][detail]);
  }
}
