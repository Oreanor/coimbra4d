import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { FRAME, GREAT, PLACE, SMALL, SPHINX_SOLIDS, TOMBS, groundEntry, pyramidEntry, ringOf, smallSolids, solid, templeSolids, tombHeight, tombLift, type Block, type Box, type Great, type Small } from './gizaPastPlan.ts';
import { FIELD, SANDS, furnitureSolids, sandSolids, type SandYear } from './sphinxSandPlan.ts';

// Giza after its first age: the tombs and temples in ruins, the sand at the Sphinx coming and going (sphinxSandPlan),
// the pyramids white until the Middle Ages, then with heaps of their broken casing at their feet.

/** What was left of the tombs, the temples and the ways when the place was given up: heights guessed. */
export const ruinHeight = (t: readonly number[]) => { const s = Math.sin(t[0] * 12.9 + t[1] * 78.2) * 43758.5453; return tombHeight(t) * (0.38 + 0.4 * (s - Math.floor(s))); };
export const RUINED_TEMPLES: Block[] = [
  { box: [-82, -21, -38, 24], lift: 11.6, h: 5.4, deep: 9, stuff: 'white' }, { box: [-147, -21, -84, 24], lift: 13.8, h: 3.6, deep: 7, stuff: 'white' },
  { box: [440, 118, 485, 164], lift: -35.4, h: 9, deep: 6, stuff: 'white' }, { box: [-450, 362, -400, 414], lift: 18.3, h: 4, deep: 9, stuff: 'plaster' },
];
export const RUINED_SMALL: Small[] = [...SMALL.east, ...SMALL.valley, ...SMALL.south].map((p) => ({ x: p.x, z: p.z, side: p.side, h: p.h * (p.side < 25 ? 0.35 : 0.68), steps: p.side < 25 ? 2 : p.steps ?? 5 }));
/** The ways are left as low banks of rock. */
export const RUINED_WAY = { half: 3.4, h: 0.5 } as const;
const ruinSolids = (): LandmarkSolid[] => [
  ...[...TOMBS.east, ...TOMBS.west].map((t) => solid([t[0] - t[2] / 2, t[1] - t[3] / 2, t[0] + t[2] / 2, t[1] + t[3] / 2], tombLift(t), ruinHeight(t))),
  ...templeSolids(RUINED_TEMPLES), ...smallSolids(RUINED_SMALL),
];
/** Broken casing round the three: how high at its middle, on either year. After the earthquake of 1303 visitors saw heaps of it. */
export const RUBBLE = { khufu: 11, khafre: 10, menkaure: 7 } as const;
/** How high it lies at a place over the ground, in the frame of one of them; below nothing: none. */
export function rubbleAt(g: Great, left: number, x: number, z: number) {
  const { base } = GREAT[g], hx = base[0] / 2, hz = base[1] / 2, dx = Math.abs(x) - hx, dz = Math.abs(z) - hz, d = Math.max(dx, dz), H = RUBBLE[g] * left;
  if (d < -9) return -1;
  // highest at the middle of each side, uneven
  const along = dx > dz ? z / hz : x / hx, lumps = Math.sin(x * 0.21 + z * 0.13) * 0.11 + Math.sin(x * 0.09 - z * 0.17 + 2) * 0.13;
  return H * (0.5 + 0.5 * Math.cos(Math.min(1, Math.abs(along)) * Math.PI * 0.8) * 0.8 + lumps) * (1 - Math.max(0, d) / (H * 2.1));
}
function rubbleEntry(id: string, name: string, g: Great, left: number): Landmark {
  const e = pyramidEntry(id, name, g), { base } = GREAT[g], H = RUBBLE[g] * left, r = H * 2.1, [hx, hz] = [base[0] / 2, base[1] / 2], cell = 6, collider: LandmarkSolid[] = [];
  const top = (x0: number, z0: number, x1: number, z1: number) => Math.min(rubbleAt(g, left, x0, z0), rubbleAt(g, left, x1, z0), rubbleAt(g, left, x0, z1), rubbleAt(g, left, x1, z1));
  // rows along each side, as high as they are at their lowest
  for (const s of [-1, 1]) for (let o = 0; o < r; o += 3) for (const across of [false, true]) {
    const h = across ? hz + o : hx, k = across ? hx : hz;
    for (let a = -h; a < h; a += cell * 2) {
      const b = Math.min(h, a + cell * 2), n = s * (k + o), f = s * (k + o + 3), box: Box = across ? [Math.min(n, f), a, Math.max(n, f), b] : [a, Math.min(n, f), b, Math.max(n, f)], y = top(...box);
      if (y > 0.5) collider.push(solid(box, 0, y));
    }
  }
  return { ...e, bounds: [-hx - r - 3, -8, -hz - r - 3, hx + r + 3, H + 3, hz + r + 3], dimensionsMeters: [base[0] + r * 2, H, base[1] + r * 2], sourceRefs: LATER_REFS, clear: [], collider };
}
const LATER_REFS = [
  'M. Lehner, Archaeology of an Image: The Great Sphinx of Giza (Yale 1991): the state of the Sphinx in every age, the stela, the walls, the Roman steps',
  'Accounts of the casing of the pyramids: loosened by the earthquake of 1303, carted to Cairo from 1356 on',
  'Guesses: the depth and spread of the sand in each year, the height of the walls, what was left of the tombs and temples, the shape of the heaps of rubble',
];
const YEARS: { year: number; named: string; about?: boolean; sand: SandYear; cased: boolean; rubble: number }[] = [
  { year: -1400, named: 'около 1400 до н. э.', about: true, sand: '-1400', cased: true, rubble: 0 }, { year: 200, named: 'около 200', about: true, sand: '200', cased: true, rubble: 0 },
  { year: 1400, named: 'около 1400', about: true, sand: '1400', cased: false, rubble: 1 }, { year: 1900, named: 'около 1900', about: true, sand: '1900', cased: false, rubble: 0.7 },
];
/** The place in one of those years. From the Middle Ages on the pyramids and the Sphinx themselves are today's. */
function laterLook(of: string, others: string[], { year, named, about, sand, cased, rubble }: (typeof YEARS)[number]): PastLook {
  const id = `${of}@${year}`, at = { ...FRAME, anchor: [31.13759, 29.97529] as [number, number], heading: 88 * Math.PI / 180, sourceRefs: LATER_REFS };
  const field: Landmark = { ...at, id: `${id}-sand`, name: `Пески у Сфинкса, ${named}`, dimensionsMeters: [FIELD.x1 - FIELD.x0, 21, FIELD.z1 - FIELD.z0], bounds: [FIELD.x0, -20, FIELD.z0, FIELD.x1, 21, FIELD.z1], lods: [500, 1500], clear: [], collider: [...sandSolids(SANDS[sand]), ...(sand === '-1400' || sand === '200' ? furnitureSolids(sand) : [])] };
  const ruins = groundEntry(`${id}-ruins`, `Гиза: гробницы и храмы в развалинах, ${named}`, ruinSolids(), 45, ringOf([-640, -620, 515, 550]), [ringOf([500, 190, 592, 250])]);
  ruins.sourceRefs = LATER_REFS;
  if (cased) return { of, year, about, hides: others, shows: [
    pyramidEntry(id, `Пирамида Хеопса, ${named}`, 'khufu'), pyramidEntry(`${id}-khafre`, `Пирамида Хефрена, ${named}`, 'khafre'), pyramidEntry(`${id}-menkaure`, `Пирамида Микерина, ${named}`, 'menkaure'),
    { ...at, id: `${id}-sphinx`, name: `Большой Сфинкс, ${named}`, dimensionsMeters: [19, 20.4, 73], bounds: [-10.5, -7, -37, 10.5, 20.6, 37], lods: [500, 1500], clear: ringOf([-10, -37, 10, 37]), collider: SPHINX_SOLIDS }, field, ruins] };
  return { of, year, about, stays: true, shows: [ruins, field, ...(['khufu', 'khafre', 'menkaure'] as const).map((g) => rubbleEntry(`${id}-rubble-${g}`, `Гиза: обломки облицовки, ${named}`, g, rubble))] };
}
export const GIZA_LATER: PastLook[] = PLACE.flatMap((of) => YEARS.map((y) => laterLook(of, PLACE.filter((id) => id !== of), y)));
