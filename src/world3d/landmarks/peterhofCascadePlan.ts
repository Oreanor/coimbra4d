import type { LandmarkSolid } from './registry.ts';
import { ringOf, type Box, type P } from './peterhofPlan.ts';

// The Grand Cascade of Peterhof, metres: from the palace's terrace down to the basin with Samson. Plan in the palace's frame
// (+z to the gulf, +x to the west), moved to the piece's own middle at the end; heights over the Lower Park. The basin's
// outline is the map's own; terraces, flights and figures by photographs, their number and places simplified.

/** The piece's own zero lies this far down the axis; its height is the Lower Park's. */
export const CASCADE_Z = 66;
/** The palace's terrace, the chequered one under it, the floor before the grotto, the water of the basin and the canal. */
export const LEVEL = { terrace: 16.15, upper: 10.6, grotto: 5, water: -2, foot: -4 } as const;
export const BODY: Box = [-21, 30.4, 21, 38], GROTTO: Box = [-9.7, 38, 9.7, 40], FLOOR: Box = [-9.7, 40, 9.7, 54];
/** The two flights of water steps (x > 0) and the wide ones under the grotto's floor: from, to, how many, from what height to what. */
export const FLIGHT = { x: [10.6, 17.4], z: [38, 60], n: 7, y: [LEVEL.upper, 1.2] } as const, WIDE = { x: 9.7, z: [54, 62], n: 3, y: [LEVEL.grotto, 0.2] } as const;
/** The stairs for people beside them (x > 0). */
export const STAIR = { x: [22, 32], z: [30.5, 67], n: 48 } as const;
export const SAMSON = { x: 0, z: 84.5, half: 3.9, top: 1.2 } as const;
/** The half-round basin, from its left corner by the wall round to the canal and back. */
export const BASIN: P[] = [
  [-20.8, 71.4], [-20.8, 82.9], [-19.2, 88.9], [-16.5, 94.4], [-13.4, 97.6], [-10.3, 100.2], [-6.4, 102], [5.7, 102.1], [8.5, 100.8], [12.1, 98.3], [16.8, 93.6], [19.3, 88], [20.3, 84], [20.7, 72.4],
  [14.4, 72.4], [11.5, 70.5], [8.1, 68.1], [-7.4, 67.9], [-10.9, 69.7], [-14.4, 72],
];

/** The steps of a flight, top to bottom: [z from, z to, height]. */
export function steps(f: { z: readonly [number, number]; n: number; y: readonly [number, number] }): [number, number, number][] {
  const d = (f.z[1] - f.z[0]) / f.n, h = (f.y[0] - f.y[1]) / f.n;
  return Array.from({ length: f.n }, (_, i) => [f.z[0] + i * d, f.z[0] + (i + 1) * d, f.y[0] - (i + 1) * h]);
}
export const stairSteps = () => steps({ z: STAIR.z, n: STAIR.n, y: [LEVEL.terrace, 0] });

export function cascadeSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], box = ([x0, z0, x1, z1]: Box, top: number, base: number = LEVEL.foot) => out.push({ rings: [ringOf([x0, z0 - CASCADE_Z, x1, z1 - CASCADE_Z])], base, top });
  box(BODY, LEVEL.upper); box(GROTTO, LEVEL.upper); box(FLOOR, LEVEL.grotto);
  for (const [a, b, y] of steps(WIDE)) box([-WIDE.x, a, WIDE.x, b], y);
  for (const s of [-1, 1]) {
    const side = (x0: number, x1: number, z0: number, z1: number, y: number) => box(s > 0 ? [x0, z0, x1, z1] : [-x1, z0, -x0, z1], y);
    for (const [a, b, y] of steps(FLIGHT)) side(9.7, 21, a, b, y);
    for (const [a, b, y] of stairSteps()) side(STAIR.x[0], STAIR.x[1], a, b, y + (LEVEL.terrace / STAIR.n));
  }
  box([-21, 62, 21, 67.4], 0.35);
  box([SAMSON.x - 2.6, SAMSON.z - 2.6, SAMSON.x + 2.6, SAMSON.z + 2.6], SAMSON.top + 4, -5);
  return out;
}
