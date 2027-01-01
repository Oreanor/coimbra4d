import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { rosas568Seeds } from '../lib/town/rosas568.ts';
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
const fronts = [4854, 5223, 5289, 4394, 6447, 7026, 7245, 6939, 5639, 5572, 6502, 5387, 1207, 1401];

// Openings by wall and storey, counted on the panoramas of March 2022 and June 2026. The doors of the nine garages, 1401, are an assumption.
const seen: [number, number, number[]][] = [
  [4854, 0, [4]], [5223, 0, [4]], [5289, 0, [4]], [4394, 0, [4]], [6447, 0, [4]], [7026, 0, [3]], [7245, 0, [3]], [6939, 0, [3]], [5639, 0, [1]], [5572, 0, [2]], [5572, 1, [0]],
  [6502, 0, [4]], [5387, 0, [4, 4]], [1207, 0, [5, 5, 5, 5, 5]], [1207, 2, [6, 6, 6, 6, 6]], [1207, 3, [0, 2, 2, 2, 2]], [1207, 1, [0, 2, 2, 2, 2]],
  ...[0, 5, 7, 9, 11, 13, 15, 17, 19].map((k): [number, number, number[]] => [1401, k, [1]]),
];
test('every opening seen from the street is cut, wall by wall and floor by floor', () => {
  const cut = seen.map(([no, k]) => [no, k, openings(new MeshKit(), of(no), 2026).find(w => w.k === k)?.floors.map(a => a.length)]);
  assert.deepEqual(cut, seen);
});

test('fourteen fronts are on record, built at every level close to their plots', () => {
  assert.deepEqual([...rosas568Seeds].sort(), fronts.map(no => outlineSeed(plots[no].m)).sort());
  for (const no of [...fronts, 5413, 7021, 7456, 7189, 6647, 5992, 7599, 7250, 8229, 8251]) for (const detail of [0, 1, 2] as const) {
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
  for (const [no, top] of [[4854, 105.2], [5289, 109], [4394, 109], [6447, 107.2], [7026, 109.5], [7245, 109.5], [6939, 107.5], [5639, 106], [5572, 105.2], [6502, 109.7], [5387, 114.5], [1207, 124.3], [1401, 107.9], [7456, 111.9], [7599, 107.7], [7250, 109.4]] as const) {
    const kit = new MeshKit(); buildHouse(kit, of(no), 2026, 0);
    let high = -Infinity; for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) high = Math.max(high, p.getY(i)); }
    assert.ok(Math.abs(high - top) < .8, `nº ${no}: ${high.toFixed(2)} against ${top}`);
  }
});
