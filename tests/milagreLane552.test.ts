import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { lane552House, lane552Seeds } from '../lib/town/milagreLane552.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return [...kit.finish()]; };
// Openings by storey of each wall, counted on the panoramas of March 2022 and January 2023.
const seen: [number, string, number, number[]][] = [
  [1761781810, '3490 yard', 0, [4, 4, 4, 4]], [1761781810, '3490 gable', 1, [1, 0, 0, 0]], [1761781810, '3490 square', 2, [0, 3, 3, 3]], [152093167, '4958', 1, [3]],
  [1645072306, '4672', 0, [3, 4]], [954215795, '5544', 0, [4]], [56506615, '5400', 0, [4]], [56506615, '5400 back', 2, [2]],
];

test('every opening seen from the lane, the yard and the square is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === k)!.floors.map(a => a.length), count, no);
});

test('the roofs reach the heights the laser of 2024 found', () => {
  // (the flats carry a flue over the ridge)
  for (const [seed, no, y] of [[687148750, '4352', 96.8], [152093167, '4958', 100.2], [1645072306, '4672', 100.4], [954215795, '5544', 99.6], [56506615, '5400', 99.6], [794575132, '8090', 98.5], [1966070155, '7574', 99.9]] as const) {
    const top = Math.max(...built(of(seed)).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
    assert.ok(Math.abs(top - y) < .4, `${no}: ${top}`);
  }
});

test('the houses build at every level within reach of their plots, in colours the palette has', () => {
  for (const seed of lane552Seeds) for (const detail of [0, 1, 2] as const) {
    // (the outline as the house is built, by the laser: since ticket 1167 the map's own ends 1.5 m short of three of the walls)
    const plot = lane552House(of(seed)).outline!, xs = plot.map(p => p[0]), zs = plot.map(p => p[1]), reach = seed === 794575132 ? 18 : 4.5; // the shed carries the garden wall
    for (const [key, g] of built(of(seed), detail)) {
      assert.ok(key in PALETTE, `${seed} ${key}`);
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`);
        assert.ok(x > Math.min(...xs) - reach && x < Math.max(...xs) + reach && z > Math.min(...zs) - reach && z < Math.max(...zs) + reach, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

// A new bake can put the floor a little off or far off: the house keeps its own shape or falls back whole to the common rule.
test('a house whose floor has moved still builds, and the record laid on twice changes nothing', () => {
  for (const seed of lane552Seeds) {
    const once = lane552House(of(seed)); assert.deepEqual(lane552House(once).outline, once.outline, String(seed));
    for (const by of [-2, -.5, -.03, .03, .5, 2]) {
      const h = { ...of(seed), floor: of(seed).floor + by };
      for (const detail of [0, 1, 2] as const) for (const [, g] of built(h, detail)) assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed} ${by} level ${detail}`);
      assert.ok(openings(new MeshKit(), h, 2026).length, `${seed} ${by}`); facadeMaterials(h, 2026);
    }
  }
});
