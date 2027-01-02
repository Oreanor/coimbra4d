// The houses measured one by one for 2026 in sites/coimbra-timeline/data-in: eaves, roofs and facades over the sea, each tied to the outline it was measured on.
import { readFileSync } from 'node:fs';

const FILES = ['luz-court', 'couraca-da-estrela', 'corpo-rise', 'olimpio-matematica', 'matematica-apostolos', 'sota-esteireiros', 'azeiteiras', 'sargento-romal-poco', 'becos', 'santo-antonio', 'santo-antonio-577', 'santa-comba-595'];
const read = name => JSON.parse(readFileSync(new URL(`../../sites/coimbra-timeline/data-in/${name}-2026.json`, import.meta.url), 'utf8'));
let all = null, plans = null;
export const surveys = () => all ??= FILES.flatMap(read);
/**
 * Seed of a house and the outline it was drawn on. Beside the surveys these are houses away from their street (plans-2026.json): their walls and roofs are written in code by the number of a
 * wall, and with no street before them the front was whichever side happened to have nothing near it.
 */
export const measuredPlans = () => plans ??= new Map([...surveys(), ...read('plans')].map(r => [r.seed, r.outline]));

/** How far a corner of the measured outline may lie from the map's, m: no more than a front is brought out to its street. */
const MOVED = 3.1;
/**
 * The measured outline, its own front first, where it is still the house of the map: the same corners, all but the two of the front in place. Which side of a house is its front and how far it
 * comes out to the street are found anew with every bake: a wall set up before the houses, or a street drawn a hand wider, turned them round, and their surveys fell out (ticket 1261).
 */
export function measuredPlan(outline, ring) {
  const n = ring.length; if (!outline || outline.length !== n) return null;
  const off = (k, i) => Math.hypot(outline[i][0] - ring[(i + k) % n][0], outline[i][1] - ring[(i + k) % n][1]);
  for (let k = 0; k < n; k++) if (outline.every((_, i) => off(k, i) < (i < 2 ? MOVED : 0.15))) return outline.map(p => [...p]);
  return null;
}
