import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { nicolau594House, nicolau594Seeds } from '../lib/town/nicolau594.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const box = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return [...kit.finish()].map(([key, g]) => { g.computeBoundingBox(); return [key, g.boundingBox!] as const; }); };
/** Openings of one wall, storey by storey from below. */
const row = (seed: number, wall = 0) => openings(new MeshKit(), of(seed), 2026)[wall].floors.map(f => f.length);

test('every plot of the street is known by its outline, and only so', () => {
  assert.equal(nicolau594Seeds.length, 28);
  for (const seed of nicolau594Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(nicolau594House(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(nicolau594House(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y] of [[881509377, 127.35], [370570037, 125.65], [1218080505, 124.25], [1995216804, 117.9], [499437164, 118], [186242478, 120.9], [1081736125, 118], [565782809, 117.9], [12503431, 115.8], [640214557, 116.5], [441334657, 110.9], [996663755, 107.9], [1217766392, 106.1], [1777234074, 99.35]] as const) {
    const top = Math.max(...box(seed).map(([, b]) => b.max.y)); assert.ok(Math.abs(top - y) < .6, `${seed}: ${top}`);
  }
});
test('openings stand in the order the street shows', () => {
  for (const seed of [881509377, 370570037, 1218080505]) assert.deepEqual(row(seed), [2, 4, 4, 4, 4]);
  assert.deepEqual(row(1995216804, 2).slice(2), [3, 4, 4, 4]); assert.deepEqual(row(499437164), [3, 4, 4, 4]);
  assert.deepEqual(row(186242478), [3, 4, 4, 4]); assert.deepEqual(row(186242478, 9).slice(1), [4, 4, 4]); assert.deepEqual(row(1081736125), [7, 7, 7]);
  assert.deepEqual(row(1619734870).slice(2), [3, 3, 3]); assert.deepEqual(row(640214557, 2).slice(3), [5, 5, 5]);
});
