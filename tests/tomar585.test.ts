import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { tomar585Seeds, tomarPlot } from '../lib/town/tomar585.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const drawn = (h: House, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, h, year, 0); return kit.finish(); };
const top = (seed: number) => Math.max(...[...drawn(of(seed))].map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
const WHITE = 2088908766, PALE = 806070561, FRIEZE = 441619621, BRICK = 1071857698, YELLOW = 1500837936, SHUTTERS = 511543478, PLAIN = 1598511533, BALCONY = 405669377;

test('every plot of the street is known by its outline, and only so', () => {
  for (const seed of tomar585Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(tomarPlot(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(tomarPlot(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y, by] of [[WHITE, 100.8, .4], [PALE, 102, .5], [FRIEZE, 96.7, .4], [BRICK, 95.6, .4], [YELLOW, 96.1, .4], [SHUTTERS, 96.2, .4], [PLAIN, 96.1, .5], [BALCONY, 96, .4], [1276435713, 92.9, .3], [1814290062, 99.1, .3]] as const)
    assert.ok(Math.abs(top(seed) - y) < by, `${seed}: ${top(seed)}`);
});
test('the four houses of the row stand in one line', () => {
  const ends = [BALCONY, PLAIN, SHUTTERS, YELLOW].map(s => tomarPlot(of(s)).outline!);
  for (let i = 1; i < ends.length; i++) { const a = ends[i - 1][1], b = ends[i][0]; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < .05, String(i)); }
});
test('four windows to a storey in the street wall of the gabled house, at the heights measured', () => {
  const [[ax, az], [bx, bz]] = of(PALE).outline!, l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, seen = new Set<string>();
  for (const [key, g] of drawn(of(PALE))) if (key.startsWith('glass')) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) - ax, z = p.getZ(i) - az; if (Math.abs(x * uz - z * ux) < .3 && Math.abs(p.getY(i) - 95.85) < .1) seen.add([3.3, 5.85, 8.68, 11.13].findIndex(u => Math.abs(x * ux + z * uz - u) < .6).toString()); } }
  assert.deepEqual([...seen].sort(), ['0', '1', '2', '3']);
});
test('each house on the street keeps its door as an opening between its windows', () => {
  const row = (seed: number) => openings(new MeshKit(), of(seed), 2026)[0].floors[0].map(o => o.pane === 'door' ? 'd' : 'w').join('');
  for (const seed of [WHITE, FRIEZE, YELLOW, SHUTTERS, PLAIN, BALCONY]) assert.equal(row(seed), 'wdw', String(seed));
  assert.equal(row(BRICK), 'wwwd');
});
