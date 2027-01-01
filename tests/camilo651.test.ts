import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { camilo651House, camilo651Seeds } from '../lib/town/camilo651.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return [...kit.finish()]; };
// Openings by storey of the walls seen from the street, counted on the panoramas of June and September 2026.
const seen: [number, string, number, number[]][] = [
  [846457813, '1608', 0, [0]], [1411454216, '282', 0, [0]], [147014805, '5025', 0, [0]], [802729206, '226', 0, [0]], [1168682811, '1246', 0, [5]], [1168682811, '1246 lane', 1, [2]],
  [173007327, '539', 0, [7]], [173007327, '539 link', 6, [2]], [1912069495, '6007', 0, [0]], [389152183, '2127', 0, [2]], [270701018, '6530', 0, [2]],
  [2029943855, '710 street', 0, [0, 2, 2]], [2029943855, '710 south', 9, [1, 1, 1]], [2029943855, '710 corner', 6, [1, 1, 1]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  for (const [seed, no, k, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(q => q.k === k)?.floors.map(a => a.length), count, no);
});

test('the houses build at every level within reach of their plots, in colours the palette has', () => {
  for (const seed of camilo651Seeds) for (const detail of [0, 1, 2] as const) {
    // (the long walls of the barracks go with the watch house, the garden wall down the street with the garage)
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]), reach = seed === 147014805 ? 80 : seed === 389152183 ? 42 : 14;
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

test('the court of 539 stays open down to its floor', () => {
  // (the middle of it, on the orthophotograph of 2025)
  const [x, z] = [592.3, 556.9]; let top = -Infinity;
  for (const [, g] of built(of(173007327))) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i += 3) {
      const [a, b, c] = [0, 1, 2].map(k => [p.getX(i + k), p.getZ(i + k), p.getY(i + k)]), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(area) < 1e-6) continue;
      const u = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / area, v = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / area;
      if (u >= 0 && v >= 0 && u + v <= 1) top = Math.max(top, a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]));
    }
  }
  assert.ok(Math.abs(top - 96) < .2, String(top));
});

test('a house whose floor has moved still builds, and the record laid on twice changes nothing', () => {
  for (const seed of camilo651Seeds) {
    const once = camilo651House(of(seed)), twice = camilo651House(once); assert.deepEqual([twice.outline, twice.land, twice.floor], [once.outline, once.land, once.floor], String(seed));
    for (const by of [-2, -.5, -.03, .03, .5, 2]) {
      const h = { ...of(seed), floor: of(seed).floor + by };
      for (const detail of [0, 1, 2] as const) for (const [, g] of built(h, detail)) assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed} ${by} level ${detail}`);
      facadeMaterials(h, 2026);
    }
  }
});
