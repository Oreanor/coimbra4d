import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { forno534Roofs } from '../lib/town/forno534.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()]; };
const top = (seed: number) => Math.max(...built(seed).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));

test('every opening seen from the lane is cut, floor by floor', () => {
  // 4533 has its arched door and cellar lights drawn on the wall below the floor.
  for (const [seed, no, count] of [[1134504641, '4533', [2]], [1665956474, '5325', [4]], [1317480394, '4937', [3, 3]], [610217600, '4275', [3]]] as const)
    assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === 0)!.floors.map(a => a.length), count, no);
});

test('the roofs reach the heights the laser of 2024 found', () => {
  for (const [seed, no, y] of [[46489622, '7072', 89.8], [1387900229, '8326', 91.4], [281776267, '7301', 93.2], [123304367, '6385', 97], [1317480394, '4937', 99.2], [8879778, '4629', 98.4], [1298596178, '5609', 104.8], [1714996233, '6710', 103.1], [1624389936, '3304', 106.6]] as const)
    assert.ok(Math.abs(top(seed) - y) < .7, `${no}: ${top(seed)}`);
});

test('nothing is built over the garden path of 6829 in 2026', () => assert.equal(built(1689634586).length, 0));

test('the houses build at every level without broken points, within reach of their plots', () => {
  for (const seed of forno534Roofs) for (const detail of [0, 1, 2] as const) {
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]);
    for (const [key, g] of built(seed, detail)) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`);
        assert.ok(x > Math.min(...xs) - 1.5 && x < Math.max(...xs) + 1.5 && z > Math.min(...zs) - 1.5 && z < Math.max(...zs) + 1.5, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('no yard window of 6385 looks into the roof of 7301', () => {
  assert.ok(openings(new MeshKit(), of(123304367), 2026).find(w => w.k === 0)!.floors[1].every(q => q.u > -2));
});
