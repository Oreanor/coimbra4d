import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// The sunk gardens before nos. 76, 78 and 80 of Rua Guerra Junqueiro (houses 2441, 3153 and 2438 in junqueiroWalls.ts), 2026: strips of 3.4 m between the wall on the pavement
// and the house, by the laser of 2024 at 79.0 to 80.1 m with the pavement at 84 m, and the gap between nos. 78 and 80. The drawn land falls from the pavement to the back yards in cells of 14.6 m and would
// bury the lower windows, which the street view of June 2026 (eMGD8r-aZewBPiYZrpo3BA) shows over the railing (ticket 1249).
/** Beds along the front from its left corner and out of it, from `d0` behind the wall to `d1` at the wall of the pavement, and the level of the garden. */
export interface Garden { seed: number; corners: readonly [P, P]; beds: readonly (readonly [from: number, to: number, d0: number, d1: number])[]; floor: number }
export const junqueiroGardens: readonly Garden[] = [
  { seed: 177414128, corners: [[20.2, -424.8], [8.8, -427.1]], beds: [[.1, 11.65, 0, 3.2]], floor: 79 },
  // the second bed is the gap between the houses, as far as the back yards
  { seed: 295089717, corners: [[8.8, -427.1], [-2.785, -429.545]], beds: [[0, 15.5, 0, 3.35], [11.84, 15.5, -10, 0]], floor: 80.1 },
  { seed: 654739910, corners: [[-7.6, -430.3], [-22.977, -433.244]], beds: [[-1.45, 15.65, 0, 3.45], [-1.45, 0, -10, 0]], floor: 79.2 },
];
/** The place `u` along the front of a garden and `d` out of it. */
export const inGarden = ({ corners: [a, b] }: Garden, u: number, d: number): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * u - z * d, a[1] + z * u + x * d]; };
// the cut goes on a little under the wall: the glass stands back in it
export const junqueiroCuts: readonly GroundCut[] = junqueiroGardens.flatMap((g) => g.beds.map(([a, b, d0, d1]): GroundCut => ({ from: 2026, to: 9999, above: g.floor - .4, ring: [inGarden(g, a, d0 - .4), inGarden(g, b, d0 - .4), inGarden(g, b, d1), inGarden(g, a, d1)] })));
