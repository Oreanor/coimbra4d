// What a house of today says of the same house in 1934 and 1960, where it has not been rebuilt since (ticket 1281): its storeys as they are drawn in 2026, its eaves and ridge as measured.
import { readFileSync } from 'node:fs';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { openings, surveyedPlot } from '../../lib/town/houses.ts';

let book;
/** The fewest storeys the inventory of 1947 gives a house, by its seed: sites/coimbra-timeline/dossiers/inventario-1947-419/. */
export const storeys1947 = () => book ??= new Map(JSON.parse(readFileSync(new URL('../../data/storeys-1947.json', import.meta.url), 'utf8')).houses.map(([seed, least]) => [seed, least]));

let heights; const NEAR = 120;
/** Whether a height of the ground is known for that year near by (scripts/old/levels.json), within NEAR m: farther off the ground of the year is rough. */
export const settledIn = (year, [x, z]) => (heights ??= JSON.parse(readFileSync(new URL('../old/levels.json', import.meta.url), 'utf8')).levels).some(([u, v, , , from, to]) => from <= year && to >= year && Math.hypot(u - x, v - z) < NEAR);

/** How many storeys the walls of a house have as they are drawn; 0 where they differ, as with a low wing, or where it is a building of its own. */
const rowsOf = (h, year) => { const rows = new Set(openings(new MeshKit(), h, year, () => h.floor).map((s) => s.levels.length)); return rows.size === 1 ? [...rows][0] : 0; };

/** @param {import('../../lib/town/city.ts').House} h a house of 2026 @param {number} year the year it is asked for @param {import('../../lib/town/city.ts').House} [then] the same house as that year lays it out
 * @returns {{ floors: number, least: number, eaves?: number, ridge?: number, settled: boolean, own: boolean }} `least`: no fewer than these in 1947; `settled`: its ground is known in that year;
 * `own`: its front of that year was made from pictures of the time and has its storeys from them, whatever number the data hold */
export function storeysToday(h, year, then) {
  const it = surveyedPlot(h, 2026), { eaves, ridge } = it.lidar?.eaves ? it.lidar : it.front?.profile ?? {};
  // many fronts made from photographs draw another number than the data hold; where the walls of one house differ, as with a low wing, the data decide
  const floors = rowsOf(h, 2026) || h.floors, own = then && floors !== then.floors && rowsOf({ ...then, floors }, year) === rowsOf(then, year) && rowsOf(then, year) > 0;
  return { floors, own: !!own, least: storeys1947().get(h.seed) ?? 1, eaves, ridge, settled: settledIn(year, h.at) };
}
