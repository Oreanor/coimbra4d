import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// Corner house at Rua Padre Manuel da Nóbrega (972716354, gulbenkian624.ts). Before each wing lies a sunken yard a storey below the pavement (laser of 2024: 111.3-111.5 against 112.6-113.4). Metres along the wing (u) and out from its wall (v).
export const NORTH = (u: number, v: number): P => [721.2 - .596 * u - .803 * v, -652.8 + .803 * u - .596 * v];
export const SOUTH = (u: number, v: number): P => [712.5 + .496 * u - .868 * v, -633.7 + .868 * u + .496 * v];
export const YARD = 111.45, NORTH_YARD = { u0: .75, u1: 11.1, v: 4.3 }, SOUTH_YARD = { u0: 3.05, u1: 13.6, v: 3.95 };
const ring = (at: typeof NORTH, { u0, u1, v }: typeof NORTH_YARD): GroundCut['ring'] => [at(u0, 0), at(u1, 0), at(u1, v), at(u0, v)];
export const gulbenkianCuts: readonly GroundCut[] = [{ from: 2026, to: 9999, above: YARD - .25, ring: ring(NORTH, NORTH_YARD) }, { from: 2026, to: 9999, above: YARD - .25, ring: ring(SOUTH, SOUTH_YARD) }];
