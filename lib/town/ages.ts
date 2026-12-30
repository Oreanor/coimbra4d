import { boxOf } from '../../src/geometry/planar.ts';
import type { Age, House, Town } from './city.ts';
import { houseRing } from './footprint.ts';
import { project } from '../../cities/project.ts';
import { ages as original } from '../../cities/coimbra/ages.ts';

// How old the houses are, to be seen on the houses themselves: a map of the ground on which every house has the number of its epoch, for the town's shader to look
// into (paint.ts). It is only made when somebody asks for it. The years are those of sites/coimbra-timeline/data-in/AGES.md: good for a quarter as a whole, for a
// single house as good as its grade says. Buildings with a name keep their own colours: their years are told on their cards.

/** From old and warm to new and cool; the steps stay apart for the colour-blind too. `to`: the last year of it. */
const scale = project ? project.ages ?? { epochs: [], middle: [0, 0] as const, reach: 1, side: 1 } : original;
export const EPOCHS = scale.epochs;
export const epochOf = (year: number) => EPOCHS.findIndex(({ to }) => year <= to);
/** the number of a house of which no year is known */
export const UNDATED = EPOCHS.length + 1;

/** Map extent in metres, relative to the project's origin. */
export const { side: SIDE, reach: REACH, middle: MIDDLE } = scale;
const CELL = 2 * REACH / SIDE;

/** Whether there is anything to show: the ages are known from the first measured plans on. */
export const aged = (town: Pick<Town, 'houses'>) => EPOCHS.length > 0 && town.houses.some(h => h.age && h.built != null);
/** How many houses there are of each epoch, and at the end those without a year. */
export function countAges(town: Pick<Town, 'houses'>) {
  const all = new Array<number>(EPOCHS.length + 1).fill(0);
  for (const h of town.houses) all[h.age && h.built != null ? epochOf(h.built) : EPOCHS.length]++;
  return all;
}

/** 0: no house; 1 …: its epoch; row by row from the north. */
export function ageMap(town: Pick<Town, 'houses'>, side = SIDE, cell = CELL, middle: readonly [number, number] = MIDDLE): Uint8Array<ArrayBuffer> {
  const map = new Uint8Array(side * side), half = side * cell / 2, to = (v: number, k: 0 | 1) => (v - middle[k] + half) / cell;
  const project = (r: ReturnType<typeof houseRing>) => r.map(([x, z]) => [to(x, 0), to(z, 1)] as const);
  const list = town.houses.map((h: House) => ({ n: h.age && h.built != null ? epochOf(h.built) + 1 : UNDATED, ring: project(houseRing(h)), holes: h.courts?.rings.map(project) }));
  // first a border round each, for the eaves, where nobody stands; then the houses themselves
  for (const { n, ring } of list) ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length], steps = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.7) || 1;
    for (let s = 0; s < steps; s++) {
      const x = Math.floor(ax + (bx - ax) * s / steps), z = Math.floor(az + (bz - az) * s / steps);
      for (let j = Math.max(0, z - 1); j <= Math.min(side - 1, z + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(side - 1, x + 1); i++) if (!map[j * side + i]) map[j * side + i] = n;
    }
  });
  for (const { n, ring, holes } of list) {
    const boundaries = [ring, ...(holes ?? [])];
    const [, minZ, , maxZ] = boxOf(ring);
    const low = Math.max(0, Math.floor(minZ)), high = Math.min(side - 1, Math.ceil(maxZ));
    const cuts: number[] = [];
    for (let j = low; j <= high; j++) {
      const z = j + 0.5;
      cuts.length = 0;
      for (const r of boundaries) r.forEach(([ax, az], i) => { const [bx, bz] = r[(i + 1) % r.length]; if ((az > z) !== (bz > z)) cuts.push(ax + (bx - ax) * (z - az) / (bz - az)); });
      cuts.sort((a, b) => a - b);
      for (let c = 0; c + 1 < cuts.length; c += 2) { const from = Math.max(0, Math.round(cuts[c])), end = Math.min(side, Math.round(cuts[c + 1])); if (end > from) map.fill(n, j * side + from, j * side + end); }
    }
  }
  return map;
}

/** What is known of one house's years. */
export type HouseAge = { built: number; age: Age };
export const ageOf = (h: House | null | undefined): HouseAge | null => h?.age && h.built != null ? { built: h.built, age: h.age } : null;
