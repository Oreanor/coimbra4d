import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { machado529Seeds } from '../lib/town/machado529.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()]; };
const reach = (seed: number) => { let lo = Infinity, hi = -Infinity; for (const [, g] of built(seed)) { g.computeBoundingBox(); lo = Math.min(lo, g.boundingBox!.min.y); hi = Math.max(hi, g.boundingBox!.max.y); } return [lo, hi]; };
// Openings by storey of each street wall, counted on the panoramas of September 2026.
const seen: [number, string, number[]][] = [
  [468167817, '3179', [3, 4, 3]], [1420302015, '1531', [6, 4]], [1401884009, '1220', [6, 6, 6, 6]], [1579721196, '1729', [5, 3, 6, 6]], [982548724, '2448', [3, 3, 3]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === 0)!.floors.map(a => a.length), count, no);
});

test('the roofs reach the heights the laser of 2024 found', () => {
  for (const [seed, no, y] of [[468167817, '3179', 37.9], [1420302015, '1531', 33.5], [1401884009, '1220', 40.3], [367771219, '2897', 27.05], [1579721196, '1729', 38.4], [982548724, '2448', 36], [857721808, '801', 45.2]] as const)
    assert.ok(Math.abs(reach(seed)[1] - y) < .7, `${no}: ${reach(seed)[1]}`);
});

test('the canopy of the hotel hangs over the pavement, with nothing under it', () => {
  const [lo, hi] = reach(1522924162), floor = of(1522924162).floor;
  assert.ok(lo > floor + 3 && hi < floor + 4.4, `${lo - floor} ${hi - floor}`);
});

test('the fronts build at every level without broken points, within reach of their plots', () => {
  for (const seed of [...machado529Seeds, 1522924162]) for (const detail of [0, 1, 2] as const) {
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

test('no yard window of 1220 looks into the high end of 2897', () => {
  assert.ok(openings(new MeshKit(), of(1401884009), 2026).find(w => w.k === 2)!.floors[1].every(q => q.u <= 6.5));
});
