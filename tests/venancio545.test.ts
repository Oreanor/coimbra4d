import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { venancio545Roofs, venancio545Seeds } from '../lib/town/venancio545.ts';
import type { House } from '../lib/town/city.ts';
import { gardenPoints } from './gardenPoints.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()]; };
const top = (seed: number) => Math.max(...built(seed).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
// Openings by storey of each street wall, counted on the panoramas of June and September 2026.
const seen: [number, string, number[]][] = [
  [985208035, '1856', [5, 4]], [834954609, '2964', [5, 5]], [394775551, '5008', [2, 2, 2]], [642294113, '288', [6, 4, 4, 4]], [1681006807, '367', [11, 9]],
  [193314852, '633', [10, 10, 10]], [1537582162, '2529', [6, 5]], [2140096247, '2331', [4, 3, 5, 5, 5]], [2036393322, '2432', [3, 5, 5, 5]],
  [1120288034, '4128', [3, 3, 0]], [798100957, '5550', [2, 2, 2]], [193608409, '3317', [4, 4, 0]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === 0)!.floors.map(a => a.length), count, no);
});

test('the roofs reach the heights the laser of 2024 found', () => {
  for (const [seed, no, y] of [[985208035, '1856', 90.3], [642294113, '288', 93.5], [193314852, '633', 88.6], [1537582162, '2529', 86.1], [1120288034, '4128', 98.3], [1624365886, '4266', 86.1], [1245758939, '7972', 84.3], [48927218, '2230', 88.7], [776502860, '5457', 89.1], [297869068, '1556', 93.1]] as const)
    assert.ok(Math.abs(top(seed) - y) < .7, `${no}: ${top(seed)}`);
});

test('the fronts and roofs build at every level without broken points, within reach of their plots', () => {
  for (const seed of new Set([...venancio545Seeds, ...venancio545Roofs, 1976946130])) for (const detail of [0, 1, 2] as const) {
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]), garden = gardenPoints(of(seed), detail);
    for (const [key, g] of built(seed, detail)) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`); if (garden.has(key, x, z)) continue;
        assert.ok(x > Math.min(...xs) - 1.6 && x < Math.max(...xs) + 1.6 && z > Math.min(...zs) - 1.6 && z < Math.max(...zs) + 1.6, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('the way in to the yard of 234 stands over the street', () => { assert.ok(top(1976946130) > of(1976946130).floor + 4.2); });
