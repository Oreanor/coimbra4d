import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { manuel512Seeds } from '../lib/town/manuel512.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, year = 2026, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), year, detail); return [...kit.finish()]; };
const top = (seed: number) => Math.max(...built(seed).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
// Openings by storey of each street wall, counted on the panoramas of June and September 2026.
const seen: [number, string, number, number[]][] = [
  [1337100610, '2998', 0, [5, 6, 6]], [1602403926, '2759', 0, [4, 4, 4, 4]], [1602403926, '2759', 5, [4, 4, 4, 4]], [1602403926, '2759', 6, [1, 1, 1, 1]],
  [1924184964, '2831', 0, [3, 3, 3]], [1348021616, '2900', 0, [4, 2, 2, 2]], [1188218676, '1492', 0, [7, 14, 14]], [1966393077, '3259', 0, [4, 4]],
  [1242698800, '3956', 0, [3, 5]], [1242698800, '3956', 3, [3, 3]], [1242027966, '686', 0, [7, 7, 7, 0]], [1242027966, '686', 1, [5, 5, 5, 0]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen)
    assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === k)!.floors.map(a => a.length), count, `${no} edge ${k}`);
});

test('the halls in the yards are as low as the laser of 2024 found them', () => {
  for (const [seed, no, y] of [[117617603, '3620', 25.65], [4894792, '4842', 26], [1721879842, '7095', 24.3], [1295273005, '7834', 26.6], [1624312882, '1060', 24.9], [354322391, '1282', 24.6]] as const)
    assert.ok(Math.abs(top(seed) - y) < .9, `${no}: ${top(seed)}`);
});

test('the fronts build at every level without broken points, within reach of their plots', () => {
  assert.equal(manuel512Seeds.length, 8);
  for (const seed of manuel512Seeds) for (const detail of [0, 1, 2] as const) {
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]);
    for (const [key, g] of built(seed, 2026, detail)) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`);
        assert.ok(x > Math.min(...xs) - 2 && x < Math.max(...xs) + 2 && z > Math.min(...zs) - 2 && z < Math.max(...zs) + 2, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('the pale green front of nº 686 belongs to 2026 alone', () => {
  const keys = (year: number) => new Set(built(1242027966, year).map(([key]) => key));
  assert.ok(keys(2026).has('limeGreen')); assert.ok(!keys(1934).has('limeGreen'));
});
