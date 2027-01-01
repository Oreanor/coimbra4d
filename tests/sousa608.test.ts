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
const FLOOR: Record<number, number> = { 2304: 102.08, 8288: 104.37, 1739: 107.27, 1738: 111.07, 543: 111.89, 396: 116.7, 3602: 119.5, 8330: 109.8, 4453: 107.3, 5788: 108.78, 8210: 108.7, 4103: 97.5, 3704: 110.23, 4272: 111.15, 1997: 113.54, 1294: 114.1 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1920, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FLOOR[no] - .2, front: p.front } as unknown as House;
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

test('the roofs stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[2304, 673, 349.5, 117], [2304, 684.5, 360.5, 114], [2304, 683.5, 360.6, 117], [8288, 687, 362.5, 110.1], [1739, 708, 399, 119.3], [1739, 704, 408.5, 110.7], [1738, 761, 375.5, 121.7], [1738, 766, 361.5, 121.3], [543, 746, 420, 122.5], [543, 744.5, 418.2, 123.5], [396, 847.5, 408, 127.9], [396, 830, 408, 128.5], [3602, 865, 420, 122.1], [4453, 744, 362, 110.8], [5788, 724.5, 400, 114.2]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('the east wall of no. 396 stands inside the edge of the survey', () => {
  assert.deepEqual(plots[396].ring.slice(0, 2), [[845.9, 420.1], [852.6, 400.4]]); assert.equal(plots[396].ring.length, 20);
});

test('every opening seen in Rua Sousa Refoios and Rua Aires de Campos has its place in the wall', () => {
  assert.deepEqual(rows(2304, 0), [3, 3, 3]); assert.deepEqual(rows(2304, 5), [1, 1, 1]); assert.deepEqual(rows(1739, 4), [2, 3, 3]); assert.deepEqual(rows(4272, 0), [4, 3]); assert.deepEqual(rows(3704, 0), [2, 0]); assert.deepEqual(rows(3704, 1), [2, 2]); assert.deepEqual(rows(8288, 4), [1]);
  assert.deepEqual(rows(1738, 10), [0, 3, 3]); assert.deepEqual(rows(1738, 0), [1, 3, 3]); assert.deepEqual(rows(543, 2), [3, 4, 4]); assert.deepEqual(rows(1294, 0), [4, 7, 7, 7]); assert.deepEqual(rows(396, 16), [3, 4, 4]); assert.deepEqual(rows(3602, 0), [6]);
});

test('the houses build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().keys()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.filter((m) => !PALETTE[m] && !AS[m]), [], `no. ${no}: finishes the palette does not know`); }
});
