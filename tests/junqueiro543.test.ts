import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Rua Guerra Junqueiro, second part, ticket 543.
type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number] };
const plots = todayOutlines() as Plot[];
const FLOOR: Record<number, number> = { 2441: 82.54, 3153: 83.24, 2438: 82.78, 1339: 84.98, 2221: 83.34, 2958: 83.36, 2232: 87.02, 3463: 83.85, 4552: 83.99, 2992: 84.69, 3077: 82.68, 3047: 83.73, 3360: 82.83, 1841: 81.22, 8268: 84.24 };
const FOOT: Record<number, number> = { 2441: 77.82, 3153: 78.25, 2438: 78.68, 1339: 80.24, 3077: 79.23, 3047: 81.3, 3360: 79.82 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1950, w: l, d: 12, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FOOT[no] ?? FLOOR[no] - .8, front: p.front } as unknown as House;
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
const rows = (no: number, wall = 0) => openings(new MeshKit(), house(no), 2026)[wall].floors.map((f) => f.length);

test('four houses stand behind their gardens, off the line of the pavement', () => {
  // points a metre behind the pavement: the laser of 2024 meets the garden there, never a roof
  for (const [no, x, z] of [[2441, 12, -427.9], [3153, 5, -429.2], [2438, -14, -433.3], [1339, -35.5, -437.6]]) assert.ok(top(no, x, z) < 88, `no. ${no}: ${top(no, x, z).toFixed(2)}`);
});

test('roofs, terraces and the garage stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[2441, 14.5, -420.5, 97.5], [3153, 1.5, -417.5, 96.8], [3463, 5, -440.5, 88.35], [8268, -112.5, -467.5, 86.5], [1841, -159, -505, 99.7], [2232, -75.5, -468.5, 101.6], [3047, -115, -471, 87.6]]) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua Guerra Junqueiro has its place in the wall', () => {
  for (const [no, seen] of Object.entries({ 2441: [3, 4, 4, 4, 4], 3153: [0, 3, 4, 3, 3], 2438: [4, 4, 4, 4, 4], 1339: [3, 1], 2221: [2, 1, 2], 2232: [4, 6, 6], 2992: [5, 5, 5], 3077: [4, 4], 3360: [3, 3], 4552: [3, 3, 3] })) assert.deepEqual(rows(Number(no)), seen, `no. ${no}`);
  const walls = openings(new MeshKit(), house(3047), 2026).map((o) => o.floors.map((f) => f.length)).filter((o) => o.some(Boolean));
  assert.deepEqual(walls, [[0, 2, 2], [1]], 'no. 3047: the house and its gate');
});

test('the houses build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); assert.ok(kit.finish().size > 1, `no. ${no} at ${detail}`); }
});
