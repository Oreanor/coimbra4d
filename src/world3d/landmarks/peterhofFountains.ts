import { CASCADE_Z, FLIGHT, LEVEL, SAMSON, steps } from './peterhofCascadePlan.ts';
import { parkJets } from './peterhofParkPlan.ts';

// Where the water plays at Peterhof when the fountains are on: each jet from its nozzle, in the frame of its piece.
// Between times the basins lie still; a click on a fountain starts them (rendering/FountainPlay).

/** `up`: how high it rises over the nozzle; `out`: how far it leans or throws, `dir` where to (0 is +z, a quarter +x); `wide`: its thickness. */
export type Jet = { x: number; y: number; z: number; up: number; out?: number; dir?: number; wide?: number };

export const ringJets = (x: number, y: number, z: number, r: number, n: number, jet: { up: number; out: number; wide?: number }, inward = false): Jet[] =>
  Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return { x: x + Math.sin(a) * r, y, z: z + Math.cos(a) * r, dir: inward ? a + Math.PI : a, ...jet }; });

export function cascadeJets(): Jet[] {
  const z = (v: number) => v - CASCADE_Z, out: Jet[] = [
    // out of the lion's jaws
    { x: SAMSON.x, y: SAMSON.top + 2.6, z: z(SAMSON.z) + 0.7, up: 20, wide: 0.42 },
    ...ringJets(SAMSON.x, LEVEL.water + 0.2, z(SAMSON.z), 6.2, 8, { up: 2.6, out: 3.4 }),
    // the Basket before the grotto
    ...ringJets(0, LEVEL.grotto + 0.7, z(47), 3.1, 14, { up: 2.2, out: 2.4, wide: 0.08 }, true), { x: 0, y: LEVEL.grotto + 0.7, z: z(47), up: 4.5, wide: 0.14 },
  ];
  for (const s of [-1, 1]) {
    for (const [i, [a, b, y]] of steps(FLIGHT).entries()) if (i % 2 === 0) for (const x of [FLIGHT.x[0] + 1, FLIGHT.x[1] - 1]) out.push({ x: s * x, y: y + 0.1, z: z((a + b) / 2), up: 3.2, wide: 0.1 });
    // from the basin's rim towards Samson
    for (const zz of [77, 83, 89]) out.push({ x: s * (zz > 85 ? 17.5 : 19.2), y: 0.4, z: z(zz), up: 3.4, out: 9, dir: -s * Math.PI / 2, wide: 0.14 });
  }
  return out;
}

/** The fountains of every piece of the gardens, by its landmark: they start and stop together. */
export const FOUNTAINS: Readonly<Record<string, () => Jet[]>> = {
  peterhof_cascade: cascadeJets,
  ...Object.fromEntries((['canal', 'monplaisir', 'lion', 'marly', 'chess', 'upper'] as const).map((piece) => [`peterhof_${piece}`, () => parkJets(piece)])),
};
/** The water a click must hit: a jet's nozzle and basin within `r` metres. */
export const FOUNTAIN_REACH = 5;
