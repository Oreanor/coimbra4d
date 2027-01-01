import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { machado613House, machado613Seeds } from '../lib/town/machado613.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return [...kit.finish()]; };
// Openings by storey of the walls seen from the street, counted on the panoramas of September 2026.
const seen: [number, string, number, number[]][] = [
  [870257312, '3291', 0, [1, 1, 1]], [870257312, '3291 recess', 2, [1, 1, 1]], [166270771, '1268', 0, [2, 2, 2]], [1386792122, '3273', 0, [3, 1, 2]], [1386792122, '3273 recess', 2, [1, 1, 1]],
  [1272063883, '2163', 0, [2, 2, 2]], [1272063883, '2163 recess', 2, [1, 1, 1]], [2096914299, '1956', 0, [2, 1, 2]], [2096914299, '1956 recess', 2, [1, 1, 1]], [694365940, '2599', 0, [2, 1, 2]], [694365940, '2599 recess', 2, [1, 1, 1]],
  [309620486, '2069', 0, [1, 1, 1]], [309620486, '2069 balconies', 2, [2, 2, 2]], [174064903, '2321', 0, [2, 2, 2]], [174064903, '2321 right', 2, [1, 1, 1]], [796967699, '1967', 0, [2, 2, 2]], [796967699, '1967 right', 2, [2, 2, 2]],
  [512841242, '2918', 0, [2, 2, 2]], [188407939, '519', 0, [8, 9, 9, 9, 9]], [188407939, '519 end', 1, [1, 1, 1, 1, 1]], [1994814959, '1376', 0, [3, 3, 3]], [1492648807, '1162', 0, [4, 4, 4]], [1492648807, '1162 end', 18, [3, 3, 3]], [1492648807, '1162 bow, a window', 4, [1, 1, 1]], [1492648807, '1162 bow, the door', 7, [1, 1, 1]], [1492648807, '1162 Rua Diogo Castilho', 14, [5, 5, 5]],
  [1931162255, '999', 0, [3, 2]], [1785890500, '806', 0, [4, 6, 6]], [2054912673, '731', 0, [0, 4, 4, 4]], [2054912673, '731 right', 11, [0, 4, 4, 4]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(q => q.k === k)?.floors.map(a => a.length), count, no);
});

test('the houses build at every level within reach of their plots, in colours the palette has', () => {
  for (const seed of machado613Seeds) for (const detail of [0, 1, 2] as const) {
    // (the gardens and the walls along the pavement go with the house behind them)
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
  for (const seed of machado613Seeds) {
    const once = machado613House(of(seed)), twice = machado613House(once); assert.deepEqual([twice.outline, twice.land, twice.floor], [once.outline, once.land, once.floor], String(seed));
    for (const by of [-2, -.5, -.03, .03, .5, 2]) {
      const h = { ...of(seed), floor: of(seed).floor + by };
      for (const detail of [0, 1, 2] as const) for (const [, g] of built(h, detail)) assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed} ${by} level ${detail}`);
      facadeMaterials(h, 2026);
    }
  }
});
