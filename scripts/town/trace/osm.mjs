// Today's streets round the forum off the vector tiles that scripts/land.mjs fetched (© OpenStreetMap contributors, by OpenFreeMap):
// every way with its name where it has one, in metres from the forum, cut at the tiles' edges.   node scripts/town/trace/osm.mjs <folder with v-14-x-y.pbf> <out.json> [reach, m]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { MIDDLE, TILE } from '../ground.mjs';

const [folder, out, reach = '2300'] = process.argv.slice(2), R = Number(reach), ways = [], names = [], water = [], houses = [];
const [cx, cy] = MIDDLE.map(Math.floor), away = Math.ceil(R / TILE);
for (let y = cy - away; y <= cy + away; y++) for (let x = cx - away; x <= cx + away; x++) {
  const file = `${folder}/v-14-${x}-${y}.pbf`;
  if (!existsSync(file)) { console.log('no tile', x, y); continue; }
  const { layers } = new VectorTile(new PbfReader(new Uint8Array(readFileSync(file))));
  /** Tiles overlap a little: lines are cut where one ends, so that the next goes on from the same place. */
  const cut = (l, n) => { const out = []; let run = []; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[i + 1]; if (!b) { if (run.length) run.push(a); break; } let t0 = 0, t1 = 1; for (const [d, p] of [[b.x - a.x, a.x], [b.y - a.y, a.y]]) { if (!d) { if (p < 0 || p > n) t0 = 2; continue; } const u = -p / d, v = (n - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } const at = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); if (t0 >= t1) { if (run.length > 1) out.push(run); run = []; continue; } if (!run.length || t0 > 0) { if (run.length > 1) out.push(run); run = [at(t0)]; } else if (!run.length) run = [a]; if (t1 < 1) { run.push(at(t1)); out.push(run); run = []; } else if (i + 2 < l.length) run.push(b); } if (run.length > 1) out.push(run); return out; };
  const metres = (feature) => (feature.type === 2 ? feature.loadGeometry().flatMap((l) => cut(l, feature.extent)) : feature.loadGeometry()).map((l) => l.map((p) => [(x + p.x / feature.extent - MIDDLE[0]) * TILE, (y + p.y / feature.extent - MIDDLE[1]) * TILE].map((v) => Math.round(v * 10) / 10)));
  const read = (name, take) => { const layer = layers[name]; for (let i = 0; i < (layer?.length ?? 0); i++) { const f = layer.feature(i); take(f, metres(f).filter((l) => l.some(([a, b]) => Math.hypot(a, b) < R))); } };
  read('transportation', (f, ls) => ls.forEach((line) => ways.push({ class: f.properties.class, sub: f.properties.subclass, brunnel: f.properties.brunnel, surface: f.properties.surface, area: f.type === 3 || undefined, line })));
  read('transportation_name', (f, ls) => ls.forEach((line) => names.push({ name: f.properties.name, class: f.properties.class, line })));
  read('water', (f, ls) => ls.forEach((line) => water.push({ class: f.properties.class, line })));
  read('building', (f, ls) => ls.forEach((line) => houses.push(line)));
}
writeFileSync(out, JSON.stringify({ ways, names, water, houses }));
console.log(ways.length, 'ways,', names.length, 'named,', new Set(names.map((n) => n.name)).size, 'names,', houses.length, 'house rings');
