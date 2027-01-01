import { readFileSync } from 'node:fs';

// Fronts surveyed in 2026 that a house had already in an earlier year: data/same-fronts.json, each with its ground.
// `lidar`: heights of the laser that the form of the house hangs on, `since`: the first year it may be drawn in; `drop`: what of the record is of today only (paint, mostly); `set`: what was otherwise then; `roof`: no front of it is surveyed, only its roof and walls by the laser.
/** @type {Map<number, { no: number, seed: number, since: number, lidar?: { eaves: number, ridge: number }, drop?: string[], set?: Record<string, unknown>, roof?: true, why: string }>} */
const SAME = new Map(JSON.parse(readFileSync(new URL('../../data/same-fronts.json', import.meta.url), 'utf8')).map((r) => [r.seed, r]));
/** Is the house of `year` drawn by the survey of 2026? @param {number} seed @param {number} year */
export const isSame = (seed, year) => year >= (SAME.get(seed)?.since ?? Infinity) && year < 2026;
/** What a house that is drawn by the survey of 2026 carries besides its front: the year of the survey and, where its form hangs on them, the heights of the laser. @param {number} seed @param {number} year */
export const asSurveyed = (seed, year) => { const r = isSame(seed, year) && SAME.get(seed); return r ? { drawnAs: 2026, ...(r.lidar ? { lidar: { ...r.lidar } } : {}) } : {}; };
/** Today's front as the house had it in `year`, or nothing when that is not known. @param {number} seed @param {number} year @param {any} latest */
export function sameFront(seed, year, latest) {
  const r = SAME.get(seed);
  if (!r || !latest || (latest.from !== 2026 && !(r.roof && latest.profile)) || year < r.since) return undefined;
  const front = { ...structuredClone(latest), ...structuredClone(r.set ?? {}) }; // (`from` stays 2026: many rules of the survey ask for that year, and the house is drawn by them)
  for (const key of r.drop ?? []) { delete front[key]; for (const side of Object.values(front.sides ?? {})) delete side[key]; }
  for (const key of ['wall', 'low']) if (r.set?.[key]) for (const side of Object.values(front.sides ?? {})) if (side[key] === latest[key]) side[key] = r.set[key]; // the paint of the house goes round the corner
  return front;
}
