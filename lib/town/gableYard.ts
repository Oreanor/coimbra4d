import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// Rua Guilherme Gomes Fernandes, the white gable house (1846620053, guilherme603.ts). The yard along its south wall
// is level, 91.2 m, and the terrace behind it stands at 93.3 (laser of 2024). The land, drawn in triangles of 14.6 m,
// is a slope between the two and lay over the steps. Metres along the wall from the back, and metres out from it.
const passage = (u: number, v: number): P => [-343.3 + 0.9412 * u + 0.3379 * v, -818.8 - 0.3379 * u + 0.9412 * v];
/** The blue house (964289401) stands in a yard of its own, 80.3 m, two metres and more under the pavement that its fence runs along (the same laser): the balcony is reached over it by a bridge.
 *  The land was a slope from the road to the wall and covered the windows of the basement. From the fence at its north end round to the wall of the house. */
export const BLUE_YARD = { floor: 80.3, ring: [[-252, -695.9], [-248.85, -683.25], [-245.9, -683.6], [-247.8, -696.7]] } as const;
/** The lane under the west end of the flats 470282213 (narigao671.ts) lies level at 108.05 m (the laser); the land rose to 108.7 at its garages and covered half of their doors.
 *  From the wall 5.5 m out, where the two meet. */
export const GARAGE_LANE = { floor: 108.06, ring: [[931.83, -79.77], [935.36, -89.02], [930.04, -91.05], [926.51, -81.8]] } as const;
export const gableCuts: readonly GroundCut[] = [{ from: 2026, to: 9999, above: GARAGE_LANE.floor - .1, ring: GARAGE_LANE.ring as unknown as GroundCut['ring'] }, { from: 2026, to: 9999, above: BLUE_YARD.floor - .2, ring: BLUE_YARD.ring as unknown as GroundCut['ring'] }, { from: 2026, to: 9999, above: 90.6, ring: [passage(2.2, -0.34), passage(9.88, -0.34), passage(9.88, 3.5), passage(2.2, 2.85)] }];
