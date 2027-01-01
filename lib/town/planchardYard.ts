import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// Hotel wing of 2004 on the grounds of the Quinta das Lágrimas (228877289, planchard589.ts). Metres along its east front from the southern corner (u) and behind it (v).
export const WING = (u: number, v: number): P => [-642.4 - .418 * u - .908 * v, 1319.1 - .908 * u + .418 * v];
/** The garden wing beside it (1364397668): metres along its north-western wall from the house (u) and behind it (v). */
export const GARDEN = (u: number, v: number): P => [-716.8 - .691 * u + .723 * v, 1234.8 + .723 * u + .691 * v];

/** Floor of the baths under the wing, and the two hollows that light them: a court before the east front, a lawn that climbs to the garden on the other side (laser of 2024). */
export const BATHS = 19.75, COURT = { u0: 9, u1: 22.5, v0: -4, v1: 1.45 }, SLOPE = { u0: 9.4, u1: 20.6, v0: 33.35, v1: 49.5, top: 23.2 };
const ring = ({ u0, u1, v0, v1 }: { u0: number; u1: number; v0: number; v1: number }): GroundCut['ring'] => [WING(u0, v0), WING(u1, v0), WING(u1, v1), WING(u0, v1)];
export const planchardCuts: readonly GroundCut[] = [{ from: 2026, to: 9999, above: BATHS - .3, ring: ring(COURT) }, { from: 2026, to: 9999, above: BATHS - .3, ring: ring(SLOPE) }];
