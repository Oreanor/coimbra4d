// Run from the repository root with node --experimental-strip-types.
// Review only. An inner ring can also be a skylight, a roof garden or an
// atrium under glass. Read only the closed ways of the two local extracts.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fromLngLat } from '../../../scripts/town/ground.mjs';
import { area, inside, middle } from '../../../scripts/town/outlines.mjs';
import { houseRing } from '../../../lib/town/solids.ts';
import { yardsOf } from '../../../lib/town/yards.ts';

const nodes = new Map(), ways = new Map(), relations = new Map();
for (const name of ['today26-osm-2026-12-25', 'step5-osm-2026-12-26']) {
  const dir = 'sites/coimbra-timeline/library/' + name + '/';
  for (const file of readdirSync(dir).filter(f => f.endsWith('.xml'))) {
    const xml = readFileSync(dir + file, 'utf8');
    for (const [, id, lat, lng] of xml.matchAll(/<node id="(\d+)"[^>]*?lat="([^"]*)" lon="([^"]*)"/g)) {
      nodes.set(id, fromLngLat([+lng, +lat]).map(v => Math.round(v * 10) / 10));
    }
    for (const [, id, way] of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
      ways.set(id, [...way.matchAll(/<nd ref="(\d+)"/g)].map(m => m[1]));
    }
    for (const [, id, rel] of xml.matchAll(/<relation id="(\d+)"[^>]*>([\s\S]*?)<\/relation>/g)) {
      if (/k="building(:part)?"/.test(rel) && /role="inner"/.test(rel)) relations.set(id, rel);
    }
  }
}

const town = JSON.parse(gunzipSync(readFileSync((process.env.PUB ?? 'public') + '/today/town.json.gz')));
const houses = town.houses.map(h => ({ h, outline: houseRing(h) })), candidates = [];
for (const [relation, rel] of relations) {
  const rings = role => [...rel.matchAll(/type="way" ref="(\d+)" role="([^"]*)"/g)]
    .filter(m => m[2] === role).map(m => ways.get(m[1]) ?? [])
    .filter(ns => ns.length > 3 && ns[0] === ns.at(-1))
    .map(ns => ns.slice(1).map(n => nodes.get(n))).filter(r => r.every(Boolean));
  const outers = rings('outer');
  for (const ring of rings('inner')) {
    const [x, z] = middle(ring);
    if (!outers.some(o => inside(o, x, z))) continue;
    const match = houses.find(({ outline }) => inside(outline, x, z) && ring.every(p => inside(outline, ...p)));
    if (!match) continue;
    const { h } = match, open = !!h.courts?.rings.some(r => inside(r, x, z));
    candidates.push({ relation, seed: h.seed, x: Math.round(x), z: Math.round(z), area: Math.abs(area(ring)), open,
      ...(process.argv.includes('--json') ? { ring } : {}) });
  }
}
if (process.argv.includes('--json')) {
  process.stdout.write(JSON.stringify(candidates));
} else {
  const opened = candidates.filter(c => c.open);
  console.log({ candidates: candidates.length, houses: new Set(candidates.map(c => c.seed)).size,
    open: opened.length, openArea: Math.round(opened.reduce((sum, c) => sum + c.area, 0)),
    pending: candidates.length - opened.length });
  if (process.argv.includes('--list')) console.table(candidates.sort((a, b) => b.area - a.area));
}

if (process.argv.includes('--cover')) {
  const before = yardsOf({ ...town, yardCover: undefined });
  const after = yardsOf(town);
  let green = 0, bare = 0;
  for (let k = 0; k < after.data.length; k += 4) {
    if (after.data[k] === before.data[k] && after.data[k + 1] === before.data[k + 1]) continue;
    if (after.data[k] < 50) green++;
    else bare++;
  }
  console.log({ cell: after.cell, green, bare, changedArea: Math.round((green + bare) * after.cell ** 2) });
}
