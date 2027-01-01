import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { pais520Seeds } from '../lib/town/pais520.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, year = 2026, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), year, detail); return [...kit.finish()]; };
// Openings by storey of each street wall, counted on the panoramas of June and September 2026.
const seen: [number, string, number, number[]][] = [
  [1027827263, '1508', 0, [5, 9]], [1027827263, '1508', 3, [3, 4]], [1027827263, '1508', 4, [0, 0]], [436582825, '3389', 0, [3, 4, 4, 4]], [1052815772, '1810', 0, [4, 4, 4, 4]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === k)!.floors.map(a => a.length), count, `${no} edge ${k}`);
});

test('the low yard buildings stand where the laser of 2024 found them', () => {
  for (const [seed, no, y] of [[987838854, '6594', 28], [1571571573, '5790', 28.7], [1347095996, '5556', 26.95]] as const) {
    const top = Math.max(...built(seed).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
    assert.ok(Math.abs(top - y) < .7, `${no}: ${top}`);
  }
});

test('the fronts build at every level without broken points, within reach of their plots', () => {
  for (const seed of pais520Seeds) for (const detail of [0, 1, 2] as const) {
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

test('no yard window opens into the house behind it', () => {
  for (const [seed, no, k, floors] of [[1052815772, '1810', 2, [0, 1, 2, 3]], [1347095996, '5556', 0, [0, 1]], [987838854, '6594', 2, [0, 1]], [1027827263, '1508', 2, [0]], [512175131, '2342', 2, [0]]] as const)
    for (const i of floors) assert.equal(openings(new MeshKit(), of(seed), 2026).find(w => w.k === k)?.floors[i]?.length ?? 0, 0, `${no} edge ${k} storey ${i}`);
});
