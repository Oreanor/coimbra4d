// The ways of today's town in reach (lib/reach.ts) straight from OpenStreetMap, whole and with their tags, where the tiles of osm.mjs only have cut pieces.
//   node --experimental-strip-types scripts/town/trace/wing-osm.mjs <answer of Overpass, json>   ->   scripts/town/trace/wing.json
// Asked of https://overpass-api.de/api/interpreter on 26.12.2026:
//   [out:json];(way["highway"](40.1780,-8.44687,40.2290,-8.3890);way["railway"](…);way["busway"](…););out body geom;
// © OpenStreetMap contributors, ODbL. Kept: what a car, a bus or a train goes on, named ways and stairs for walkers; metres from the forum. wing.mjs makes streets of it.
import { readFileSync, writeFileSync } from 'node:fs';
import { inReach, keptIn } from '../../../lib/reach.ts';
import { fromLngLat } from '../ground.mjs';

/** the great roads go on so far beyond the town's edge, so that none is cut off before one's eyes, m */
const ON = 350, BIG = /^(trunk|primary|secondary|tertiary|busway)(_link)?$/;
const TAGS = ['name', 'highway', 'railway', 'service', 'oneway', 'lanes', 'width', 'junction', 'bridge', 'tunnel', 'layer', 'surface', 'area', 'sidewalk', 'covered', 'access', 'step_count', 'construction', 'start_date', 'parking:both', 'parking:left', 'parking:right'];
const one = (v) => Math.round(v * 10) / 10, { elements } = JSON.parse(readFileSync(process.argv[2], 'utf8')), ways = [];
for (const { type, id, tags, nodes, geometry } of elements) {
  if (type !== 'way') continue;
  const line = geometry.map((g) => fromLngLat([g.lon, g.lat]).map(one)), kind = tags.highway ?? (tags.railway ? 'rail' : null);
  if (!kind || /^(platform|corridor|elevator|proposed)$/.test(kind) || kind === 'rail' && !/abandoned|disused|razed|rail/.test(tags.railway)) continue;
  if (/^(footway|path)$/.test(kind) && !tags.name && !tags.bridge && (tags.footway || line.every((p) => Math.hypot(...p) < 1500)) || kind === 'cycleway' && !tags.name) continue; // (walks without a name only in the wing, for the houses no road comes to)
  if (/parking_aisle|drive-through|emergency/.test(tags.service ?? '')) continue;
  const near = ([x, z]) => { if (inReach(x, z)) return true; if (!BIG.test(kind)) return false; const [a, b] = keptIn(x, z); return Math.hypot(a - x, b - z) < ON; };
  if (line.some(near)) ways.push({ id, tags: Object.fromEntries(TAGS.filter((t) => tags[t] !== undefined).map((t) => [t, tags[t]])), nodes, line: line.flat() });
}
writeFileSync(new URL('wing.json', import.meta.url), `{"note":"© OpenStreetMap contributors, ODbL, 26.12.2026; line: x, z, x, z …, metres from the forum, x east, z south","ways":[\n${ways.map((w) => JSON.stringify(w)).join(',\n')}\n]}\n`);
console.log(ways.length, 'ways');
