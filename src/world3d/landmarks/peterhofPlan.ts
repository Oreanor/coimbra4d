import type { LandmarkSolid } from './registry.ts';

// Peterhof, metres. The frame of the whole estate is the Grand Palace's: its middle, +z down the axis over the cascade and
// the canal to the Gulf of Finland, +x to the west. The model's zero is the ground before the palace, UPPER over the sea.
// Outlines are the map's own (OpenStreetMap through OpenFreeMap), storeys and roofs by photographs.

export type P = [number, number];
export type Box = readonly [x0: number, z0: number, x1: number, z1: number];
export const PETERHOF = { anchor: [29.908791, 59.884478] as [number, number], heading: 165.1 * Math.PI / 180 };
/** Walls go this deep: the ground falls away before the palace. */
export const FOOT = -5;
/** Heights of the main house: ground floor, main floor's moulding, eaves; the taller middle; the two pavilions beside it. */
export const RISE = { floor: 4.9, eaves: 14.6, middle: 17.4, knee: 18.2, ridge: 21, wing: 12.8, gallery: 6.4, rail: 7.5, end: 12.4 } as const;

export const MAIN: Box = [-68.6, 1.7, 68.6, 18];
export const MIDDLE: Box = [-10, 0.6, 10, 18.6];
/** The pavilions either side of the middle (x > 0): towards the sea and towards the Upper Garden. */
export const RISALIT: Box = [10.3, 8, 26, 21.7], SOUTH: Box = [10.8, -2.3, 23, 8];
/** The outer bodies' front, a step before the main wall (x > 0). */
export const OUTER: Box = [48.5, 1.5, 68.8, 18.7];
/** The wings to the Upper Garden and the pavilions at their ends (x > 0). */
export const WING: Box = [56.6, -12, 73.2, 6], WING_END: Box = [56.2, -21.5, 79.2, -11];
export const LINK: Box = [68.2, 4.4, 77.4, 14.8], GALLERY: Box = [77, 6.4, 110, 12.7], END: Box = [110, 4.1, 139.8, 14.9], TOWER: Box = [118.1, 2.6, 131.7, 16];
/** The terrace before the palace, its edge towards the park. */
export const TERRACE = { edge: 30.5, half: 140, top: 0.15, foot: -7.5, stairs: [21, 33] } as const;

export const ringOf = ([x0, z0, x1, z1]: Box): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const mirror = ([x0, z0, x1, z1]: Box, s: number): Box => s > 0 ? [x0, z0, x1, z1] : [-x1, z0, -x0, z1];
export const round = (x: number, z: number, r: number, n: number): P[] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

export function palaceSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], box = (b: Box, base: number, top: number) => out.push({ rings: [ringOf(b)], base, top }), R = RISE;
  box(MAIN, FOOT, R.eaves + 0.3); box(MIDDLE, FOOT, R.middle + 0.3);
  for (const s of [-1, 1]) {
    for (const b of [RISALIT, SOUTH, OUTER]) box(mirror(b, s), FOOT, R.eaves + 0.3);
    box(mirror(WING, s), FOOT, R.wing + 0.2); box(mirror(WING_END, s), FOOT, R.wing + 0.2);
    box(mirror(LINK, s), FOOT, R.gallery + 1.4); box(mirror(GALLERY, s), FOOT, R.gallery); box(mirror(END, s), FOOT, R.floor); box(mirror(TOWER, s), FOOT, R.end + 0.3);
  }
  // the terrace: up to the stairs down into the park on either side of the cascade
  box([-TERRACE.half, 12, TERRACE.half, TERRACE.edge], TERRACE.foot, TERRACE.top);
  return out;
}
