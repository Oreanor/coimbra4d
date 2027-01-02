import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { marnoco662House, marnoco662Seeds } from '../lib/town/marnoco662.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return [...kit.finish()]; };
// Openings by storey of the walls seen from the street, counted on the panoramas of June and September 2026.
const seen: [number, string, number, number[]][] = [
  [1530259168, '1602 left', 0, [0, 2, 2, 0]], [1530259168, '1602 tower', 2, [0, 1, 1, 2]], [1530259168, '1602 right', 4, [0, 2, 2, 0]], [1221811546, '2040', 1, [0, 2, 2]], [793269410, '2422', 0, [0, 3, 3]],
  [201651436, '3054', 0, [0, 3, 2, 2]], [59981135, '1484', 0, [1, 4, 2]], [747819626, '545', 0, [2, 4, 4, 4, 4]], [825981177, '2308', 0, [0, 4, 4, 0]], [825981177, '2308 tower', 2, [0, 1, 1, 1]],
  [357802657, '579', 0, [5, 4, 4]], [2079577775, '1676', 2, [4, 4, 4]], [2116799, '3185', 0, [2, 3, 3]], [2123438442, '2268', 0, [2, 3, 2, 2]], [640406947, '2518', 0, [3, 3, 3]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(q => q.k === k)?.floors.map(a => a.length), count, no);
});

test('the houses build at every level within reach of their plots, in colours the palette has', () => {
  for (const seed of marnoco662Seeds) for (const detail of [0, 1, 2] as const) {
    // (garden walls on the avenue go with the houses behind them)
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]), reach = 45;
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
  for (const seed of marnoco662Seeds) {
    const once = marnoco662House(of(seed)), twice = marnoco662House(once); assert.deepEqual([twice.outline, twice.land, twice.floor], [once.outline, once.land, once.floor], String(seed));
    for (const by of [-2, -.5, -.03, .03, .5, 2]) {
      const h = { ...of(seed), floor: of(seed).floor + by };
      for (const detail of [0, 1, 2] as const) for (const [, g] of built(h, detail)) assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed} ${by} level ${detail}`);
      facadeMaterials(h, 2026);
    }
  }
});

test('the roof of the tower of 3054 ends with the tower, and the end of the low roof at its balcony is a white wall', () => {
  const at = (key: string, test: (x: number, y: number, z: number) => boolean) => { let n = 0; for (const [k, g] of built(of(201651436))) if (k === key) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (test(p.getX(i), p.getY(i), p.getZ(i))) n++; } return n; };
  // over the terrace behind the balcony there is open sky: the cornice went on there for two metres
  for (const key of ['limeOld', 'tile']) assert.equal(at(key, (x, y, z) => y > 131 && x < 850.2 && z < 452), 0, key);
  assert.ok(at('white', (x, y, z) => y > 129.9 && y < 130.4 && Math.hypot(x - 850.3, z - 452.9) < .5) > 0, 'the wall goes up with the roof');
});
