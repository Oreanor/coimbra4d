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
const FLOOR: Record<number, number> = { 1494: 127.52, 3029: 128.18, 4411: 126.46, 6798: 124.11, 8410: 123.51, 3530: 127.97, 388: 128.2, 7861: 123.85, 3405: 105.8, 1707: 105.65, 3546: 105.75, 995: 109.57 };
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

test('the roofs of Rua da Cumeada stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[388, 981.5, 78.5, 142.2], [388, 971.9, 89.6, 139.5], [388, 983.9, 67.2, 139.5], [388, 989.5, 77.5, 141.1], [995, 903.5, 79.5, 120.5], [995, 906.5, 84.5, 123.9], [995, 902.5, 90.5, 122.5], [995, 890.9, 85.5, 114], [1707, 902.5, 20.5, 112.2], [1707, 909.5, 22.5, 111.7], [1707, 910.5, 17.5, 110], [3405, 908.5, 8.5, 115.5], [3405, 918.5, 11.5, 112.7], [3546, 901.5, 30.5, 115.7], [3546, 907.5, 35.5, 113.1], [3530, 1001.5, 92.5, 132.8], [3029, 991.5, 109.5, 132.9], [1494, 980.5, 130.5, 130.1], [4411, 967.5, 104.5, 135.5], [4411, 971.5, 107.5, 138.3], [6798, 957.5, 137.5, 129.5], [7861, 980.5, 54.5, 126.8]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua da Cumeada has its place in the wall', () => {
  const all = (no: number) => openings(new MeshKit(), house(no), 2026).reduce((n, w) => n + w.floors.flat().length, 0);
  for (const [no, count] of [[388, 80], [995, 9], [1707, 18], [3405, 8], [3546, 18], [3530, 4], [3029, 2], [4411, 27]] as const) assert.equal(all(no), count, `no. ${no}`);
});

test('no volume of Rua da Cumeada has more storeys than its house', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}`);
});

test('the houses of Rua da Cumeada build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
