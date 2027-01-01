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
const FLOOR: Record<number, number> = { 1834: 82.1, 2574: 82.3, 1806: 83.1, 3937: 83.1, 7955: 82.41, 5313: 77.21, 7032: 75.85, 3144: 79.4, 6992: 80.8 };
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

test('the roofs of Largo da Conchada stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[1806, -202.5, -603.5, 93.73], [1806, -209.5, -605.5, 95.45], [1834, -252.5, -599.5, 93.21], [1834, -246.5, -599.5, 95.01], [2574, -230.5, -623.5, 92.98], [2574, -225.5, -616.5, 93.86], [3144, -259.5, -584.5, 86.05], [3144, -260.5, -579.5, 87.52], [3937, -237.5, -586.5, 93.45], [3937, -237.5, -582.5, 94.46], [5313, -236.5, -657.5, 82.16], [5313, -238.5, -657.5, 82.22], [6992, -248.5, -581.5, 86.65], [6992, -248.5, -579.5, 87.15], [7032, -232.5, -660.5, 82], [7032, -234.5, -661.5, 82.05], [7955, -234.5, -590.5, 85.57], [7955, -234.5, -591.5, 85.68]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Largo da Conchada has its place in the wall', () => {
  assert.deepEqual(rows(1834, 0), [3, 2, 2]); assert.deepEqual(rows(1834, 3), [1, 1, 1]); assert.deepEqual(rows(1834, 4), [5, 5, 5]); assert.deepEqual(rows(1834, 6), [3, 5, 5]); assert.deepEqual(rows(2574, 0), [3, 3, 3]);
  assert.deepEqual(rows(2574, 2), [3, 3, 3]); assert.deepEqual(rows(2574, 4), [2, 2, 2]); assert.equal(rows(3144, 2).at(-1), 4);
  assert.deepEqual(rows(2574, 9), [1, 1, 1]); assert.deepEqual(rows(1806, 0), [1, 1, 1]); assert.deepEqual(rows(1806, 2), [2, 2, 2]); assert.deepEqual(rows(1806, 7), [1, 1, 1]); assert.deepEqual(rows(1806, 16), [3, 5, 5]); assert.deepEqual(rows(1806, 17), [0, 1, 1]);
  assert.deepEqual(rows(3937, 0), [2, 2, 2]); assert.deepEqual(rows(3937, 1), [0, 3, 3]); assert.deepEqual(rows(7955, 0), [3]); assert.deepEqual(rows(5313, 0), [1]); assert.deepEqual(rows(7032, 0), [0]);
});

test('the houses of Largo da Conchada build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().keys()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.filter((m) => !PALETTE[m] && !AS[m]), [], `no. ${no}: finishes the palette does not know`); }
});
