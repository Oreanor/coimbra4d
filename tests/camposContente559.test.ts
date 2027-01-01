import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { campos559House, campos559Seeds } from '../lib/town/camposContente559.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return [...kit.finish()]; };
// Openings by storey of each wall, counted on the panoramas of 2020, 2023 and 2026.
const seen: [number, string, number, number[]][] = [
  [150362838, '2309 square', 0, [0, 5, 4, 4]], [557346624, '2134 square', 0, [0, 5, 4, 4]], [1582630080, '1814 square', 0, [5, 4, 4, 4]], [602120245, '1705 square', 2, [5, 4, 4, 4]],
  [1677248167, '1780 square', 1, [5, 4, 4, 4]], [1309126636, '1795 square', 0, [5, 4, 4, 4]], [1677248167, '1780 gable', 0, [2, 2, 2, 2]], [602120245, '1705 gable', 1, [2, 2, 2, 2]],
  [1433475617, '3123 gable', 0, [0, 4, 4, 4]], [1433475617, '3123 south', 1, [3, 3, 3, 3]], [1433475617, '3123 north', 3, [3, 3, 3, 3]],
  [514011270, '5067', 0, [4]], [1777897717, '5945', 1, [4]], [1777897717, '5945 garden', 3, [2]], [878585331, '5172', 1, [4]], [945885972, '4907', 1, [3]],
];

test('every opening seen from the square and the streets is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(q => q.k === k)?.floors.map(a => a.length), count, no);
});

test('the roofs reach the heights the laser of 2024 found', () => {
  for (const [seed, no, y] of [[150362838, '2309', 110], [557346624, '2134', 111.15], [1582630080, '1814', 111], [602120245, '1705', 112.4], [1677248167, '1780', 113.35], [1309126636, '1795', 114.25], [1433475617, '3123', 109], [1231741823, '756', 113.15], [820898032, '6745', 105.1], [2111644206, '5854', 104], [1862362196, '6013', 104.5], [950772761, '4666', 105.25]] as const) {
    // (the tiles or the flat top, not the chimneys)
    const all = built(of(seed)), tiled = all.filter(([key]) => key.startsWith('tile')), top = Math.max(...(tiled.length ? tiled : all).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
    assert.ok(Math.abs(top - y) < .45, `${no}: ${top}`);
  }
});

test('the houses build at every level within reach of their plots, in colours the palette has', () => {
  for (const seed of campos559Seeds) for (const detail of [0, 1, 2] as const) {
    // (the gardens, the beds and the fences go with the house beside them)
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]), reach = 14;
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

test('a house whose floor has moved still builds, and the record laid on twice changes nothing', () => {
  for (const seed of campos559Seeds) {
    const once = campos559House(of(seed)); assert.deepEqual(campos559House(once).outline, once.outline, String(seed));
    for (const by of [-2, -.5, -.03, .03, .5, 2]) {
      const h = { ...of(seed), floor: of(seed).floor + by };
      for (const detail of [0, 1, 2] as const) for (const [, g] of built(h, detail)) assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed} ${by} level ${detail}`);
      assert.ok(openings(new MeshKit(), h, 2026).length, `${seed} ${by}`); facadeMaterials(h, 2026);
    }
  }
});
