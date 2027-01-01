import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { bandeira540Seeds } from '../lib/town/bandeira540.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const walls = (seed: number) => openings(new MeshKit(), of(seed), 2026).map(w => w.floors.map(r => r.length));

// Openings of each storey on the avenue, ground floor first, as counted on the views of June and September 2026 (the tower of 1980: 2015 and 2023).
const street: Record<number, number[]> = {
  1344385466: [6, 8, 8, 10], 608855377: [2, 4, 4, 4], 899635791: [7, 5, 5], 2101250898: [4, 5, 5, 5], 1480082598: [5, 6, 6], 208642568: [2, 5, 5, 5],
  1546334709: [2, 3, 3, 3], 2143203937: [3, 3, 3, 3], 1006544851: [6, 9], 1315342117: [4, 4, 0], 1345066673: [5, 5, 3], 2023913993: [5, 5], 37962306: [4, 4],
  1527816753: [6, 6, 6], 364499035: [3, 3], 2134586642: [3, 3], 969286049: [5, 5, 5], 753869993: [5, 5, 5], 1678914604: Array(10).fill(4), 382535953: [5, 7, 7],
};
test('the lower Avenida Sá da Bandeira keeps the bays of every front', () => {
  for (const [seed, rows] of Object.entries(street)) { assert.ok(bandeira540Seeds.includes(+seed)); assert.deepEqual(walls(+seed)[0], rows, seed); }
});
test('a house of two heights keeps the windows of each part', () => {
  const has = (seed: number, rows: number[]) => assert.ok(walls(seed).some(w => String(w) === String(rows)), `${seed}: ${rows}`);
  has(1217985486, [3, 3, 2, 2, 2]); has(1217985486, [3, 3, 3, 3, 3]); // tower, wings
  has(1312427605, [3, 3, 3]); has(1312427605, [3, 3, 0]); // the house and its terrace
});
test('the terrace of nº 34–42 stays well under its other half', () => {
  const h = of(1312427605), [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), kit = new MeshKit(), high = [-Infinity, -Infinity];
  buildHouse(kit, h, 2026, 0);
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) {
    const u = ((p.getX(i) - a[0]) * (b[0] - a[0]) + (p.getZ(i) - a[1]) * (b[1] - a[1])) / l, k = u > 9 ? 1 : u < 6 ? 0 : -1;
    if (k >= 0) high[k] = Math.max(high[k], p.getY(i));
  } }
  assert.ok(high[0] - high[1] > 4, high.map(y => y.toFixed(1)).join(' / '));
});
