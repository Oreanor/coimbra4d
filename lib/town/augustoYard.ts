import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// Travessa Salgueiro Maia, house 765237779 (augusto581.ts): its garden lies two metres under the pavement, behind the low wall of the street (laser of 2024: 97.7-98.4 against 99.9-100.4).
export const SUNK = 98.05, GARDEN: readonly [P, P, P, P] = [[-1366.45, 843.55], [-1357.35, 842.25], [-1358.3, 835.4], [-1367.3, 837.3]];
// The lane ends on a level turning place (99.35) held by a concrete wall over the gardens of Rua José de Almeida Balbino (95.7). The land of the app, in triangles of 14.6 m, is one slope there: it is left out before the wall and laid again lower.
export const TURN: readonly P[] = [[-1354.2, 841.3], [-1348.6, 841.3], [-1346.6, 848.8], [-1354.2, 848.8]], TURN_TOP = 99.36;
/** Four-cornered pieces of the low ground, each corner with its height: down from the drawn land to the foot of the wall. */
type Spot = readonly [number, number, number];
const N = [-1355.5, 841.3, 99.35] as const, W = [-1355.5, 832.5, 97.65] as const, K = [-1352.8, 841.3, 96.4] as const, V = [-1352.8, 832.5, 97.3] as const, C = [-1348.6, 841.3, 96.15] as const, O = [-1348, 832.5, 96.9] as const, E1 = [-1344.9, 841.3, 96.85] as const, S = [-1346.6, 848.8, 97] as const, E2 = [-1342, 848.8, 96.55] as const;
export const LOW: readonly (readonly [Spot, Spot, Spot, Spot])[] = [[N, W, V, K], [K, V, O, C], [C, O, O, E1], [C, E1, E2, S]];
export const RIM: readonly (readonly [Spot, Spot])[] = [[N, W], [W, V], [V, O], [O, E1], [E1, E2], [E2, S]];
const at = (s: Spot): P => [s[0], s[1]];
export const augustoCuts: readonly GroundCut[] = [{ from: 2026, to: 9999, above: SUNK - .3, ring: GARDEN },
  { from: 2026, to: 9999, above: 95.9, ring: [at(N), at(W), at(O), at(E1)] }, { from: 2026, to: 9999, above: 95.9, ring: [at(C), at(E1), at(E2), at(S)] }];
