import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { drawnGround } from './ground.mjs';
import { area, inside } from './outlines.mjs';
import { matches, openings } from './volumes.mjs';

// Today's evidence is attached after the plots have been laid out. A change to a
// footprint must never move a courtyard or let another house grow inside it.
const observations = JSON.parse(readFileSync(new URL('../../data/courts.json', import.meta.url))).houses;

export function withCourts(town, relief) {
  const today = town.year === 2026, seen = today ? [...observations, ...openings] : observations.filter(o => o.since <= town.year);
  if (!seen.length) return town;
  const land = drawnGround(relief);
  const houses = new Map(town.houses.map(h => [h.seed, h]));
  for (const observation of seen) {
    const { seed, no, rings, roof, ground, deck, outline } = observation;
    const h = houses.get(seed);
    if (!h || (outline && (!matches(h, observation) || observations.some(o => o.seed === seed)))) continue;
    if (!h.outline || !rings.every(r => r.every(p => inside(h.outline, ...p)))) {
      throw new Error(`Recheck the footprint of courtyard building ${no}`);
    }
    // The ground at an uphill corner can reach the eaves even when the
    // street door fits. Check the inner walls on the rendered land mesh.
    let high = -Infinity;
    for (const ring of rings) ring.forEach(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length], steps = Math.ceil(Math.hypot(u - x, v - z));
      for (let k = 0; k < steps; k++) high = Math.max(high, land(x + (u - x) * k / steps, z + (v - z) * k / steps));
    });
    h.courts = { rings: rings.map(r => area(r) > 0 ? r : [...r].reverse()), roof, ground, high: Math.ceil(high * 10) / 10, ...(deck != null ? { deck } : {}) };
    if (outline) h.courts.inferred = true;
  }
  if (today) town.yardCover = JSON.parse(gunzipSync(readFileSync(new URL('../../data/yard-cover.json.gz', import.meta.url)))).runs;
  return town;
}

/** The courts of a building that has a model of its own in place of the house: its outline is that of the whole block. */
export const monumentCourts = (m) => observations.filter(o => o.monument === m.id).flatMap(o => o.rings);

/** The original crown finder masked out the whole building, including these trees. */
export function courtCrowns(town) {
  const open = new Set(town.houses.filter(h => h.courts).map(h => h.seed)), standing = new Set(town.monuments.map(m => m.id));
  return observations.filter(o => open.has(o.seed) || standing.has(o.monument)).flatMap(o => o.crowns ?? []).flat().map(v => Math.round(v * 10));
}
