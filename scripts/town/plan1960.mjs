import { readFileSync } from 'node:fs';
import { outlineSeed } from './plots.mjs';
import { seenOutlines } from './seen.mjs';
import { laterFrom } from './laterHouses.mjs';
import { ofQuarter, quarter1960 } from './carmona1960.mjs';

// What the town plan of 1960 says of every house (data/plan-1960.json, made by sites/coimbra-timeline/data-in/plan-1960): only the slice of that year is laid out by it.
const YEAR = 1960;
let read;
const PLAN = () => read ??= (({ open, early, walls, drawn, ...rest }) => ({ ...rest, open: new Set(open), early: new Set(early), drawn: drawn.map(([floors, ...flat], i) => {
  const outline = Array.from({ length: flat.length / 2 }, (_, k) => [flat[2 * k] / 10, flat[2 * k + 1] / 10]);
  return { id: `plan60-drawn-${i}`, from: YEAR - 5, to: YEAR + 5, floors, kind: size(outline) > 500 ? 'hall' : 'house', trust: 'known', outline,
    source: 'Town plan of 1960 (J. M. de Ascensão) as redrawn in lines by R. Gonçalves 2010, fig. 32: the outline, to about 1 m. Storeys and front are a guess' };
}).filter((_, i) => !walls.includes(i)) }))(JSON.parse(readFileSync(new URL('../../data/plan-1960.json', import.meta.url), 'utf8')));
const size = (ring) => Math.abs(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

/** Did today's house stand already in the plan, though its guessed year is later? */
export const early1960 = (seed) => PLAN().early.has(seed);
/** The buildings of the plan that are gone since, as data/gone-houses.json has them. */
export const drawn1960 = () => PLAN().drawn;
/** Today's outlines with the years the plan allows: later where it has open ground, before it where it has the house. */
export function outlines1960(outlines = seenOutlines()) {
  const { open, early } = PLAN();
  const dated = outlines.map((o) => {
    if (ofQuarter(o)) return o; // (the air photograph shows these, also where the plan has open ground)
    const seed = outlineSeed(o.m), { since, stood, then, ...bare } = o;
    if (open.has(seed)) return { ...bare, since: 0, built: Math.max(o.built, YEAR + 1), age: [YEAR + 1, Math.max(YEAR + 1, o.age?.[1] ?? YEAR + 30), 'B'] };
    if (early.has(seed) && o.built > YEAR && !(laterFrom(seed) > YEAR)) { // (not a block of today seen to be later: there the plan has the house before it)
      const from = Math.min(o.age?.[0] ?? YEAR - 15, YEAR - 5); return { ...o, built: Math.max(from, YEAR - 5), age: [from, YEAR, 'B'] }; }
    return o;
  });
  return quarter1960(dated, drawn1960());
}
/** A works or a store of the plan is a hall, not a house with a hipped roof as high as it is wide. */
export const works1960 = (houses) => houses.map((h) => h.kind === 'hall' && !h.built ? { ...h, built: YEAR - 10 } : h);
