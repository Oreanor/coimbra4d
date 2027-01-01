import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { castro479Seeds } from '../lib/town/castro479.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
// Openings by storey of the main street wall, counted on the panoramas of September 2026.
const seen: [number, string, number, number[]][] = [
  [2141942062, '1682', 3, [3, 3, 3]], [2141942062, '1682', 0, [4, 4, 4]], [1809290506, '2752', 0, [5, 4, 4, 4, 4, 4, 4]], [1673775888, '2513', 0, [3, 3, 3, 3, 3, 3, 3]],
  [1039920787, '2063', 0, [5, 5, 5]], [956700821, '2236', 0, [6, 2, 2, 2, 2]], [723153458, '1444', 4, [5, 5, 5, 5]], [723153458, '1444', 0, [2, 3, 3, 3]],
  [1973644977, '2272', 0, [5, 4, 4, 4]], [1973644977, '2272', 7, [2, 1, 1, 1]], [1982755016, '3025', 0, [5, 2, 2, 2]], [1995654104, '3180', 0, [5, 4, 4, 4]],
  [2140376740, '1394', 0, [6, 5, 6]], [613195428, '2112', 0, [3, 2]], [512175131, '2342', 0, [2, 0]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen)
    assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === k)!.floors.map(a => a.length), count, `${no} edge ${k}`);
});

// Built in two parts: the front up to the terrace, then the storey standing back from it.
test('nº 1905 has three storeys to the street and a fourth behind the terrace', () => {
  const h = of(1507229152), walls = openings(new MeshKit(), h, 2026).filter(w => w.k === 0).map(w => w.floors.map(f => f.length));
  assert.deepEqual(walls, [[2, 3, 3, 0], [0, 0, 0, 3]]);
  const keys = (year: number) => { const kit = new MeshKit(); buildHouse(kit, h, year, 0); return new Set(kit.finish().keys()); };
  assert.ok(keys(2026).has('ironWhite')); assert.ok(!keys(1934).has('ironWhite'));
});

test('the thirteen fronts build at every level without broken points, and stay within reach of their plots', () => {
  assert.equal(castro479Seeds.length, 13);
  for (const seed of castro479Seeds) for (const detail of [0, 1, 2] as const) {
    const h = of(seed), kit = new MeshKit(); buildHouse(kit, h, 2026, detail);
    const xs = h.outline!.map(p => p[0]), zs = h.outline!.map(p => p[1]);
    for (const [key, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`);
        assert.ok(x > Math.min(...xs) - 2.5 && x < Math.max(...xs) + 2.5 && z > Math.min(...zs) - 2.5 && z < Math.max(...zs) + 2.5, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('the glass front of nº 2752 and the balconies belong to 2026 alone', () => {
  const keys = (year: number) => { const kit = new MeshKit(); buildHouse(kit, of(1809290506), year, 0); return new Set(kit.finish().keys()); };
  assert.ok(keys(2026).has('bronzePatina')); assert.ok(!keys(1934).has('bronzePatina'));
});
