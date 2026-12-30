import * as coimbra from '../cities/coimbra/reach.ts';
import { legacyId } from '#city-defaults';
import { project } from '../cities/project.ts';

// Untagged snapshots predate city projects. Portable quarters have already
// been checked against their boundaries and use the extent of the actual lots.
export function yardReach(cityId: string = legacyId) {
  return cityId === legacyId ? coimbra.YARD_REACH : Infinity;
}

export const ROUND = project?.settings.geography.nearRadius ?? coimbra.ROUND;
export const WING = project ? [] : coimbra.WING;
export const SOWN = project ? [] : coimbra.SOWN;
const inWing = (x: number, z: number) => { let on = false; for (let i = 0, j = WING.length - 1; i < WING.length; j = i++) { const [a, b] = WING[i], [c, d] = WING[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };
/** Whether a place is in the town that is built and that the eye may go over. */
export const inReach = (x: number, z: number) => Math.hypot(x, z) <= ROUND || inWing(x, z);
/** The nearest place to this one that is in reach: itself, or a point on the edge. */
export function keptIn(x: number, z: number): [number, number] {
  if (inReach(x, z)) return [x, z];
  const out = Math.hypot(x, z), best: [number, number] = [x * ROUND / out, z * ROUND / out]; let least = out - ROUND;
  for (let i = 0; i < WING.length; i++) {
    const [a, b] = WING[i], [c, d] = WING[(i + 1) % WING.length], l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)), p = a + (c - a) * t, q = b + (d - b) * t, far = Math.hypot(x - p, z - q);
    if (far < least) { least = far; best[0] = p; best[1] = q; }
  }
  return best;
}
/** How far past the edge of the town a place lies, m: 0 in it. */
export function offReach(x: number, z: number) { if (inReach(x, z)) return 0; const [a, b] = keptIn(x, z); return Math.hypot(x - a, z - b); }
export const isSown = (x: number, z: number) => SOWN.some(([a, b, far]) => Math.hypot(x - a, z - b) <= far);
