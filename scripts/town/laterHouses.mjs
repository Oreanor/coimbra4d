// Houses of today that were not there yet in 1934 or 1960, or whose storeys of that year are not known from today's (data/later-houses.json, ticket 1281).
import { readFileSync } from 'node:fs';

/** The parts of the old town, by the zones of scripts/town/outlines.mjs: there "rebuilt" in the census is mostly an old house done up. */
const OLD_TOWN = new Set(['baixa', 'erva', 'sofia', 'hill', 'montarroio']);
let list;
const LIST = () => list ??= (({ later, kept, prior }) => ({ later, from: new Map(later.map(([, seed, from]) => [seed, from])), kept: new Set(kept.map(([, seed]) => seed)), prior: new Set(prior.map(([, seed]) => seed)) }))(JSON.parse(readFileSync(new URL('../../data/later-houses.json', import.meta.url), 'utf8')));

/** The outlines with the years of those houses put right, `seed`: outlineSeed of plots.mjs. Where a plan has another house on the ground, `stood` says from which year.
 * @template {{ m: [number, number], built: number }} T @param {T[]} outlines @param {(m: [number, number]) => number} seed @returns {T[]} */
export function redated(outlines, seed) {
  const all = outlines.slice();
  for (const [no, id, from, to, built, stood, grade] of LIST().later) { const o = all[no]; if (o && seed(o.m) === id) all[no] = { ...o, built, age: [from, to, grade], ...(stood ? { stood } : {}) }; }
  return all;
}

/** From which year at the earliest a house of the list stands; 0 where it is not in it. */
export const laterFrom = (seed) => LIST().from.get(seed) ?? 0;

/** Is this house of 2026 the one that stood there in `year`, so that its storeys are those of today? Not when its years are later, however surely;
 * nor when it was wholly rebuilt since (the fourth of its `age`), but for the old town and the houses seen to be old. @param {{ seed: number, zone?: string }} h @param {string} [zone] */
export function stoodIn(h, year, zone) {
  const { kept, prior } = LIST(), [since, , , made] = h.age ?? [];
  return !(since > year) && !(laterFrom(h.seed) > year) && !prior.has(h.seed) && (!(made?.[0] > year) || OLD_TOWN.has(zone) || kept.has(h.seed));
}
