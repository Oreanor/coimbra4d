import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { flores483Holes } from '../lib/town/flores483.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
// Openings by storey, counted on the panoramas of March 2022.
const seen: [number, string, number[]][] = [
  [1932331864, '2497', [4, 5, 5, 5]], [1474665188, '5396', [3, 2, 2, 2]], [149140567, '4253', [3, 3, 3]], [1166006668, '6747', [3, 3, 3]],
  [1520638127, '2085', [4, 4, 5]], [30408455, '7653', [2, 2]], [345984096, '7711', [2, 1, 2]], [2057555749, '6796', [2, 2, 2]],
  [1320225180, '5890', [1, 2]], [1687904243, '5231', [3, 2, 2, 2]], [409747940, '7057', [2, 1, 1]], [247671142, '7201', [2, 1, 1]],
  [807750149, '5240', [3, 3]], [1883442242, '5238', [3, 3]],
];

test('every opening seen in Rua das Flores is cut in the wall, none is dropped by the rules of the slope', () => {
  for (const [seed, no, count] of seen) {
    const front = openings(new MeshKit(), of(seed), 2026).find(w => w.k === 0)!;
    assert.deepEqual(front.floors.map(a => a.length), count, no);
  }
});

test('the fronts of the panorama serve 2026 alone', () => {
  const h = of(1166006668), at = (year: number) => {
    const kit = new MeshKit(); buildHouse(kit, h, year, 0); return new Set(kit.finish().keys());
  };
  assert.ok(at(2026).has('doorGreen')); assert.ok(!at(1934).has('doorGreen'));
});

test('no wall is opened towards the house at 21-23, and both of its doors are there', () => {
  for (const [seed, k] of [[1166006668, 1], [345984096, 3], [78996869, 1], [78996869, 3], [1320225180, 4]])
    for (let i = 0; i < 3; i++) assert.deepEqual(flores483Holes({ seed } as House, k, i, 7), []);
  assert.equal(flores483Holes({ seed: 78996869 } as House, 0, 0, 3.72)!.filter(o => o.pane === 'door').length, 2);
});
