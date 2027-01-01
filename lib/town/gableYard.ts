import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// Rua Guilherme Gomes Fernandes, the white gable house (1846620053, guilherme603.ts). The yard along its south wall
// is level, 91.2 m, and the terrace behind it stands at 93.3 (laser of 2024). The land, drawn in triangles of 14.6 m,
// is a slope between the two and lay over the steps. Metres along the wall from the back, and metres out from it.
const passage = (u: number, v: number): P => [-343.3 + 0.9412 * u + 0.3379 * v, -818.8 - 0.3379 * u + 0.9412 * v];
export const gableCuts: readonly GroundCut[] = [{ from: 2026, to: 9999, above: 90.6, ring: [passage(2.2, -0.34), passage(9.88, -0.34), passage(9.88, 3.5), passage(2.2, 2.85)] }];
