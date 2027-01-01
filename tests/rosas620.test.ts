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
const FLOOR: Record<number, number> = { 533: 105.6, 898: 101.9, 1753: 102.6, 1950: 105.6, 2640: 105.7, 3673: 101.9, 4444: 105.6, 5828: 103.2, 5954: 103.3, 6741: 101.6, 6974: 103.9 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1940, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FLOOR[no] - .6, front: p.front } as unknown as House;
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

test('the roofs of Bairro Silva Rosas stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[533, 886.5, 20.5, 111.5], [533, 880.5, 32.5, 111.8], [533, 878.5, 42.5, 110.9], [898, 869.5, 3.5, 119.7], [898, 861.5, 9.5, 118.6], [898, 854.5, 17.5, 116.9], [1753, 865.5, 53.5, 107.4], [1753, 866.5, 59.5, 107.3], [1753, 863.5, 65.5, 107.3], [1950, 901.5, 38.5, 111.3], [1950, 902.5, 42.5, 110.3], [1950, 898.5, 48.5, 110.3], [2640, 886.5, 63.5, 120.3], [2640, 887.5, 68.5, 119.8], [3673, 869.5, -13.5, 113.7], [3673, 861.5, -9.5, 112.8], [3673, 866.5, -6.5, 113.8], [4444, 895.5, 51.5, 115.2], [4444, 893.5, 55.5, 115.2], [5828, 888.5, -44.5, 105.5], [5828, 886.5, -38.5, 106.0], [5954, 876.5, -18.5, 105.7], [5954, 878.5, -14.5, 105.6], [6741, 859.5, 70.5, 104.2], [6974, 877.5, 8.5, 107.0], [6974, 875.5, 13.5, 107.6]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Bairro Silva Rosas has its place in the wall', () => {
  const sum = (no: number) => openings(new MeshKit(), house(no), 2026).map((w) => w.floors.map((f) => f.length).join(''));
  for (const [no, wall, count] of [[533, 0, '18'], [533, 1, '3'], [1950, 0, '6'], [4444, 0, '32'], [2640, 0, '3333'], [2640, 1, '1111'], [2640, 2, '0333'], [3673, 0, '33'], [3673, 1, '22'], [898, 0, '14440']] as const) assert.equal(sum(no)[wall], count, `no. ${no}, wall ${wall}`);
});

test('the houses of Bairro Silva Rosas build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
