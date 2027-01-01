import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// The drive to the garages of house 4884 (2049992744, coutada565.ts) between nº 12 and nº 14 of Rua Coelho da Rocha, 2026.
// By the laser of 2024 it lies level at 26.5 to 27.2 m, a cutting in the slope, and the path above is held by a wall.
// The drawn land climbs there from 27.4 to 32.6 m and would bury the garages.
type Spot = readonly [x: number, z: number, y: number];
export const coutadaDrive: readonly (readonly Spot[])[] = [
  [[-1095.5, 286.95, 27.2], [-1090.95, 278.7, 27.2], [-1086.2, 282.5, 27.25], [-1089.2, 288.6, 27.25]],
  [[-1089.2, 288.6, 27.25], [-1086.2, 282.5, 27.25], [-1081.9, 285.85, 27.4], [-1085.1, 290.85, 27.42]],
];
// Beside the south wall of nº 14 (house 4219, 775568243): metres along it from its west corner, and out from it.
// The drawn land stands there 1 to 2 m over the laser of 2024 and would bury the lower storey of house 6259.
export const besideFourteen = (u: number, o: number): P => [-1098.5 + .8841 * u - .4674 * o, 294.8 + .4674 * u + .8841 * o];
export const coutadaYardEdge: readonly P[] = [[-4.2, .8], [-3.6, .95], [-1.5, 1.9], [0, 2.1], [1.5, 2.1], [3, 2.1], [4.5, 2.1], [6, 2.1], [7.2, 2.1], [8.2, 2.1]];
/** For each place of the edge the height of the slope there and in four steps up to 5.9 m out: the laser inside, the drawn land along the border. */
export const coutadaSlope: readonly (readonly number[])[] = [
  [32.48, 32.57, 32.66, 32.76, 32.85], [31.13, 31.58, 32.3, 32.45, 32.64], [30.12, 30.79, 31.05, 31.47, 31.83], [29.25, 30.03, 30.2, 30.5, 31.28], [28.95, 29.38, 29.69, 29.93, 30.73],
  [28.24, 28.75, 28.97, 29.3, 30.17], [28.01, 28.42, 28.72, 28.99, 29.62], [27.9, 28.27, 28.55, 28.68, 29.07], [27.85, 28.15, 28.39, 28.45, 28.63], [27.9, 27.99, 28.13, 28.27, 28.41],
];
const cut = (...ring: GroundCut['ring']): GroundCut => ({ from: 2026, to: 9999, above: 26.3, ring });
const at = (x: number, z: number): P => [x, z];
export const coutadaCuts: readonly GroundCut[] = [
  cut(at(-1095.75, 287.1), at(-1090.95, 278.35), at(-1082.15, 285.35), at(-1085.35, 291.05)),
  cut(at(-1102.85, 282.45), at(-1097.95, 274.05), at(-1091.35, 279.75), at(-1095.25, 286.5)),
  // the yard under the landing of nº 14, and the slope beside it
  cut(besideFourteen(-4.2, -.8), besideFourteen(0, -.4), besideFourteen(0, 5.9), besideFourteen(-4.2, 5.9)),
  cut(besideFourteen(0, -.4), besideFourteen(8.2, -.4), besideFourteen(8.2, 5.9), besideFourteen(0, 5.9)),
  cut(besideFourteen(8.2, -.4), besideFourteen(9.75, -.4), besideFourteen(9.75, 2.1), besideFourteen(8.2, 2.1)),
];
