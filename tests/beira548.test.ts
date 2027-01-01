import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { beira548Seeds } from '../lib/town/beira548.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import type { House } from '../lib/town/city.ts';
import { gardenPoints } from './gardenPoints.ts';

// The records themselves, laid over the last baked snapshot: the test does not wait for a new bake.
const baked = new Map<number, House>(JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses.map((h: House) => [h.seed, h]));
const plots = todayOutlines();
const of = (no: number): House => {
  const o = plots[no], { lidar: _, ...h } = baked.get(outlineSeed(o.m))! as House & { lidar?: unknown };
  // The ground is kept wall by wall: turn it with the ring, which now begins at the street. The bake does so by itself.
  const near = h.outline!.map(p => Math.hypot(p[0] - o.ring[0][0], p[1] - o.ring[0][1])), by = near.indexOf(Math.min(...near));
  if (h.land?.length === h.outline!.length) h.land = [...h.land.slice(by), ...h.land.slice(0, by)] as typeof h.land;
  return { ...h, outline: o.ring, floors: o.floors, front: o.front, blindEdges: o.front?.blindEdges } as House;
};
const fronts = [1609, 3859, 2371, 4604, 3031, 2817, 2692, 2337, 3235, 780, 1135, 7046, 7780, 7996];

// Openings by wall and storey, counted on the panoramas of September 2026.
// Of the basement of 1609 two lights stand behind the piers of the fence; they repeat the axes above.
const seen: [number, number, number[]][] = [
  [1609, 0, [4, 4, 4]], [3859, 0, [3, 3, 3]], [3859, 5, [0, 3, 3]], [2371, 0, [1, 1, 4]], [4604, 0, [4]],
  [3031, 0, [2, 2]], [3031, 2, [1, 1]], [2817, 0, [1, 1]], [2817, 2, [1, 1]], [2692, 0, [1, 1]], [2692, 2, [2, 2]],
  [2337, 0, [1, 1]], [2337, 2, [2, 2]], [3235, 0, [2, 4, 4]], [3235, 2, [0, 1, 1]], [780, 0, [0, 4, 4, 4, 4, 4]], [780, 1, [2, 4, 4, 4, 4, 4]], [1135, 0, [4, 4, 4, 4, 4, 4]], [1135, 1, [2, 3, 3, 3, 3, 3]],
  [7046, 0, [1]], [7780, 0, [1]], [7996, 0, [2]],
];
test('every opening seen from the street is cut, wall by wall and floor by floor', () => {
  const cut = seen.map(([no, k]) => [no, k, openings(new MeshKit(), of(no), 2026).find(w => w.k === k)?.floors.map(a => a.length)]);
  assert.deepEqual(cut, seen);
});

test('fourteen fronts are on record, built at every level close to their plots', () => {
  assert.deepEqual([...beira548Seeds].sort(), fronts.map(no => outlineSeed(plots[no].m)).sort());
  for (const no of [...fronts, 724, 368, 3156, 3216, 4048, 4360, 4634, 7674, 8111, 8169]) for (const detail of [0, 1, 2] as const) {
    const h = of(no), kit = new MeshKit(); buildHouse(kit, h, 2026, detail);
    assert.equal(h.front?.from, 2026, `nº ${no}`);
    const xs = h.outline!.map(p => p[0]), zs = h.outline!.map(p => p[1]), garden = gardenPoints(h, detail);
    for (const [key, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${no} ${key}`); if (garden.has(key, x, z)) continue;
        assert.ok(x > Math.min(...xs) - 2.6 && x < Math.max(...xs) + 2.6 && z > Math.min(...zs) - 2.6 && z < Math.max(...zs) + 2.6, `${no} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('the roofs rise to the laser of 2024', () => {
  // 3031 with its clay finials: they stand .85 m over the ridge, which the laser gives at 34.4.
  for (const [no, top] of [[1609, 35.4], [3859, 34.9], [2371, 35], [4604, 26.5], [3031, 35.25], [2692, 34.4], [2817, 34.4], [3235, 32.3], [780, 45.1], [1135, 45.2], [724, 96], [368, 100.1], [3216, 32.1], [7996, 24.2]] as const) {
    const kit = new MeshKit(), garden = gardenPoints(of(no), 0); buildHouse(kit, of(no), 2026, 0);
    let high = -Infinity; for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (!garden.has(name, p.getX(i), p.getZ(i))) high = Math.max(high, p.getY(i)); }
    assert.ok(Math.abs(high - top) < .8, `nº ${no}: ${high.toFixed(2)} against ${top}`);
  }
});

test('the spire of nº 3031 stands over its tower, and no bracket over its roof', () => {
  const kit = new MeshKit(); buildHouse(kit, of(3031), 2026, 0); let n = 0;
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    if (y > 33.9) { n++; assert.ok(Math.hypot(x - 149.75, z - 695.11) < .9, `${y.toFixed(2)} at ${x.toFixed(1)}, ${z.toFixed(1)}`); }
    // Out from the wall of the loggia only the tiles go above the eaves.
    const out = (155.7 - x) * -.772 + (z - 700.7) * -.635, u = (155.7 - x) * .635 + (700.7 - z) * .772;
    if (name === 'limeSand' && out > .05 && u < 5.8) assert.ok(y < 30.1, `a bracket at ${y.toFixed(2)}`);
  } }
  assert.ok(n > 0);
});
