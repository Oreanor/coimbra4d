import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { pavement } from './maioSquare.ts';
import { facade, v3, type MeshKit } from './modernParts.ts';

// Praça do Comércio with two bare islands down its middle, between the garden it had till about 1915 (gaps1-528, gaps1-529) and the car park of about 1970
// (portugal-723). Measured off the postcard "Hilda" 19 (delcampe-441546095), taken from the steps of São Tiago: its camera was worked out from sixteen corners
// of the houses on both sides, good to 5 px of 1500, its tilt of 1.5 degrees from their upright edges, its height from the paving as the laser has it. The number plate on it is later than 1936, so for 1934 all this is a guess, for 1960 it is not (coimbra-76).
// The same from a little higher: coimbra-560. Dossier: sites/coimbra-timeline/dossiers/era-details.md. In the town's metres, the entry's frame is turned to its axes.

/** The island with the pillar box, from its round north end down the west side. */
export const NEAR: P[] = [[-317.8, -16.7], [-317.95, -17.5], [-318.5, -18.15], [-319.4, -18.3], [-320.2, -18], [-320.65, -17.2], [-320.8, -16.4], [-318.95, -0.7], [-318.6, 0.2], [-318, 0.75], [-316.6, 1.05], [-315.8, 0.5], [-315.6, -0.4]];
/** The one towards São Bartolomeu, cut off aslant at its south end. */
export const FAR: P[] = [[-314.7, 5.9], [-315.1, 5.3], [-315.9, 4.95], [-317, 5.1], [-317.4, 5.8], [-317.45, 6.6], [-315.5, 26.3], [-315.1, 26.7], [-314.1, 26.6], [-312.9, 23.1]];
/** Pavements before the houses: kerbs from north to south, behind each of them the ground up to (and a little into) the walls. */
const EAST: P[] = [[-311.2, -28.5], [-310.5, -22], [-309.7, -13], [-308.8, -4], [-308.2, 8], [-307.6, 22], [-307.1, 33], [-306.9, 38], [-306.3, 40.8], [-305.2, 42.2]], EAST_BACK: P[] = [[-304.2, 42.2], [-303.3, 33.5], [-303.3, 28.5], [-302.8, 18.9], [-302.4, 7], [-302.4, -1.4], [-304.7, -7.9], [-307.4, -20.7], [-308.3, -26], [-308.6, -28.5]];
const WEST: P[] = [[-329.2, -18.4], [-328.2, -14.3], [-327.1, -8.2], [-325.7, -1.6], [-325.6, -0.2], [-326.1, 1], [-327.2, 1.8]], WEST_BACK: P[] = [[-329.4, 2], [-329.9, -2.5], [-329.9, -18.4]];
const HOSPITAL: P[] = [[-327.4, 7.6], [-326.2, 7.6], [-325.2, 8.3], [-324.6, 10], [-321.6, 27.5], [-319.6, 39.5], [-317.6, 51], [-317, 56], [-317.1, 59.6], [-317.8, 61.6]], HOSPITAL_BACK: P[] = [[-319.8, 61.8], [-319.9, 60], [-321.2, 51.3], [-323.5, 39.9], [-328.3, 9.8]];
/** Posts with two globes, one in the middle of each island, and the arm of each across it. */
export const LAMPS: { at: P; arm: number }[] = [{ at: [-318, -8.3], arm: 0.2 }, { at: [-315.3, 16.3], arm: 0.09 }];
export const BOX: P = [-318.15, -16.2];

const SQUARE = { id: 'praca-do-comercio', kind: 'square', width: 0, line: [], from: 1770, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];

/** A smooth post on a bell-shaped foot, an arm across its top with a ball in the middle, a globe with a knob on either end: 4.7 m. */
function lamp(kit: MeshKit, [x, z]: P, arm: number, y: number, detail: Detail) {
  const c = Math.cos(arm), s = Math.sin(arm), ARM = 3.9, OUT = 0.42;
  kit.material = 'concrete';
  turned(kit, x, z, detail ? [[0.17, y - 0.05], [0.075, y + 0.35], [0.06, y + ARM + 0.1]] : [[0.2, y - 0.05], [0.2, y + 0.05], [0.17, y + 0.1], [0.115, y + 0.32], [0.09, y + 0.38], [0.078, y + 0.46], [0.062, y + 3.64], [0.085, y + 3.68], [0.085, y + 3.74], [0.06, y + 3.78], [0.07, y + 3.98], [0.035, y + 4.02], [0.075, y + 4.1], [0.06, y + 4.17], [0, y + 4.24]], detail ? 4 : 8);
  const at = (u: number, e: number, h: number) => v3(x + c * u - s * e, y + h, z + s * u + c * e), w = 0.03;
  for (const e of [1, -1]) kit.quad(at(-OUT, w * e, ARM - w), at(OUT, w * e, ARM - w), at(OUT, w * e, ARM + w), at(-OUT, w * e, ARM + w), v3(-s * e, 0, c * e));
  for (const e of [1, -1]) kit.quad(at(-OUT, -w, ARM + w * e), at(OUT, -w, ARM + w * e), at(OUT, w, ARM + w * e), at(-OUT, w, ARM + w * e), v3(0, e, 0));
  for (const k of [-1, 1]) {
    const [gx, gz] = [x + c * OUT * k, z + s * OUT * k];
    if (!detail) { kit.material = 'concrete'; turned(kit, gx, gz, [[0, y + ARM - 0.13], [0.03, y + ARM - 0.08], [0.045, y + ARM], [0.05, y + ARM + 0.06], [0.1, y + ARM + 0.19]], 6); }
    kit.material = 'white';
    turned(kit, gx, gz, detail ? [[0.07, y + ARM + 0.14], [0.19, y + ARM + 0.4], [0, y + ARM + 0.76]] : [[0.09, y + ARM + 0.19], [0.155, y + ARM + 0.27], [0.19, y + ARM + 0.4], [0.18, y + ARM + 0.51], [0.115, y + ARM + 0.59], [0.12, y + ARM + 0.62], [0.05, y + ARM + 0.66], [0.04, y + ARM + 0.69], [0.05, y + ARM + 0.73], [0, y + ARM + 0.78]], detail ? 5 : 10);
  }
}
/** The pillar box of the post: a drum on a stouter foot, a flat cap that stands out, a slot under it and the plate of the door. */
export function pillarBox(kit: MeshKit, [x, z]: P, y: number, detail: Detail, colour: MeshKit['material'] = 'brickRed', [nx, nz]: P = [1, 0]) {
  const n = detail ? 6 : 16;
  kit.material = colour;
  turned(kit, x, z, detail ? [[0.21, y - 0.05], [0.19, y + 0.45], [0.19, y + 1.45], [0.26, y + 1.47], [0.24, y + 1.53], [0, y + 1.56]]
    : [[0.215, y - 0.05], [0.215, y + 0.4], [0.195, y + 0.44], [0.19, y + 1.2], [0.2, y + 1.22], [0.2, y + 1.25], [0.19, y + 1.27], [0.19, y + 1.44], [0.215, y + 1.46], [0.26, y + 1.47], [0.265, y + 1.5], [0.25, y + 1.53], [0.12, y + 1.555], [0, y + 1.56]], n);
  if (detail) return;
  // (that of Praça do Comércio looks to the houses in the east)
  const f = facade(kit, x + 0.186 * nx, z + 0.186 * nz, nx, nz);
  f.block(-0.11, 0.11, y + 0.52, y + 1.12, 0, 0.02);
  f.block(-0.09, 0.09, y + 1.36, y + 1.39, 0, 0.035); kit.material = 'iron'; f.panel(-0.075, 0.075, y + 1.315, y + 1.35, 0.012);
}

const gardenComercio: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 20.8, own = ([x, z]: P): P => [x - x0, z - z0], town: Ground = (x, z) => ground(x - x0, z - z0) + floor;
  const bed = bedOf(town, liftOf(SQUARE, detail), [4, 8, 20][detail]), y = (x: number, z: number) => bed(x + x0, z + z0) - floor;
  // (from afar every other corner will do)
  const thin = (l: P[]) => detail === 2 ? l.filter((_, i) => i % 2 === 0 || i === l.length - 1) : l;
  for (const [kerb, back, side] of [[NEAR, [], -1], [FAR, [], -1], [EAST, EAST_BACK, -1], [WEST, WEST_BACK, 1], [HOSPITAL, HOSPITAL_BACK, 1]] as [P[], P[], number][]) pavement(kit, thin(kerb).map(own), thin(back).map(own), y, side, detail, x0, z0);
  if (detail === 2) return;
  const on = (p: P) => y(...p) + [0.13, 0.16][detail];
  for (const { at, arm } of LAMPS) { const p = own(at); lamp(kit, p, arm, on(p), detail); }
  const p = own(BOX); pillarBox(kit, p, on(p), detail);
};
export const COMERCIO_SQUARE_KINDS: Record<string, Builder> = { gardenComercio };
