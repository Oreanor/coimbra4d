import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { guilherme603House, guilherme603Seeds } from '../lib/town/guilherme603.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return Math.max(...[...kit.finish()].map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; })); };
/** Openings of one wall, storey by storey from below. */
const row = (seed: number, wall = 0) => openings(new MeshKit(), of(seed), 2026)[wall].floors.map(f => f.length);

test('every plot of the street is known by its outline, and only so', () => {
  assert.equal(guilherme603Seeds.length, 21);
  for (const seed of guilherme603Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(guilherme603House(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(guilherme603House(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y] of [[1846620053, 97.3], [1181002045, 102.3], [1002953191, 101.5], [1705308416, 101.5], [1458483340, 99.3], [1017349196, 101.8], [1103297924, 101.2], [544803212, 99.8], [1956566910, 98.3], [964289401, 95.2], [169681618, 94], [417455589, 89.9], [652479794, 99.5], [1495957333, 86.3]] as const) {
    const y1 = top(seed); assert.ok(Math.abs(y1 - y) < .6, `${seed}: ${y1}`);
  }
});
test('openings stand in the order the street shows', () => {
  for (const [seed, rows] of [[1181002045, [2, 2, 2]], [1705308416, [3, 3]], [1002953191, [3, 3]], [288571224, [3, 3, 3]], [892802744, [2, 2, 2]], [1103297924, [1, 2, 2]], [544803212, [1, 3, 4]], [964289401, [2, 2, 2, 2]], [652479794, [5, 6, 6, 6]], [169681618, [0, 2, 2]]] as const) assert.deepEqual(row(seed), rows, String(seed));
});
