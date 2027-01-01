import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { AS, PALETTE } from '../lib/town/palette.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number] };
const plots = todayOutlines() as Plot[];
const FLOOR: Record<number, number> = { 194: 103.6, 1568: 108.4, 2833: 106.6, 3677: 109.4, 3680: 110.9, 2454: 111.6, 2728: 113, 2659: 102.8, 4503: 104.1, 4560: 105.3, 2548: 106, 4351: 106.1, 4431: 105.2, 5897: 107.5, 3834: 113.5, 5707: 114.9, 7179: 115.6, 5390: 115.5, 5951: 111.1, 5131: 109.7, 7392: 110.5 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1940, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FLOOR[no] - .2, front: p.front } as unknown as House;
};
/** The highest surface drawn over a place. */
const top = (no: number, x: number, z: number) => {
  const kit = new MeshKit(); buildHouse(kit, house(no), 2026, 1); let high = -Infinity;
  for (const g of kit.finish().values()) { const t = g.getAttribute('position'), n = g.index?.count ?? t.count, at = (i: number) => g.index?.getX(i) ?? i;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => at(i + k)).map((k) => [t.getX(k), t.getZ(k), t.getY(k)]), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-4) continue;
      const v = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / area, w = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / area;
      if (v >= 0 && w >= 0 && v + w <= 1) high = Math.max(high, a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2]));
    } }
  return high;
};
const rows = (no: number, wall: number) => openings(new MeshKit(), house(no), 2026)[wall].floors.map((f) => f.length);

test('the roofs of Rua de Santa Teresa stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[194, 761.5, 245.5, 112.2], [194, 757.5, 261.5, 111.5], [194, 763.5, 265.5, 109.7], [194, 777.5, 257.5, 111.3], [1568, 809.5, 251.5, 133.5], [1568, 808.5, 255.5, 130.1], [2833, 790.5, 288.5, 118.9], [3677, 823.5, 244.5, 120.3], [3680, 837.5, 242.5, 123.3],
    [2454, 853.5, 229.5, 123.8], [2454, 842.5, 227.5, 121], [2728, 890.5, 234.5, 124.5], [2659, 741.5, 302.5, 116.4], [4560, 774.5, 290.5, 109.85], [4431, 796.5, 228.5, 111.2], [2548, 801.5, 237.5, 111.3], [5897, 778.5, 303.5, 112.3], [3834, 884.5, 263.5, 122]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua de Santa Teresa has its place in the wall', () => {
  assert.deepEqual(rows(194, 0), [3]); assert.deepEqual(rows(2833, 0), [1, 3, 3]); assert.deepEqual(rows(3677, 0), [3]); assert.deepEqual(rows(3680, 0), [2, 3, 3]); assert.deepEqual(rows(2454, 7), [1, 1, 1]); assert.deepEqual(rows(2728, 0), [4, 3]);
  assert.deepEqual(rows(3834, 0), [0, 2]); assert.equal(openings(new MeshKit(), house(4503), 2026).flatMap((w) => w.floors.flat()).length, 4); assert.deepEqual(rows(4560, 0), [2]); assert.equal(rows(1568, 0).slice(1).every((n) => n === 5), true);
});

test('the houses of Rua de Santa Teresa build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().keys()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.filter((m) => !PALETTE[m] && !AS[m]), [], `no. ${no}: finishes the palette does not know`); }
});

test('no volume has more storeys than its house, or its walls fall back to the windows of the town', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}: ${p.storeys?.length} storeys in a house of ${plots[no].floors}`);
  const all = openings(new MeshKit(), house(1568), 2026); assert.equal(all[all.length - 1].floors.flat().length, 0, 'the west end of no. 1568 is blind');
});
