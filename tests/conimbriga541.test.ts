import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number] };
const plots = todayOutlines() as Plot[];
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), floor = 20.8;
  return { seed: outlineSeed(p.m), built: 1988, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor, foot: floor - .2, front: p.front } as unknown as House;
};
/** The highest and the lowest surface drawn over a place, m along the front of a plan and back from it. */
const column = (no: number, u: number, d: number): [number, number] => {
  const [p, q] = plots[no].ring, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, x = p[0] + ux * u + uz * d, z = p[1] + uz * u - ux * d, kit = new MeshKit();
  buildHouse(kit, house(no), 2026, 0); let [low, high] = [Infinity, -Infinity];
  for (const g of kit.finish().values()) { const t = g.getAttribute('position'), n = g.index?.count ?? t.count, at = (i: number) => g.index?.getX(i) ?? i;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => at(i + k)).map((k) => [t.getX(k), t.getZ(k), t.getY(k)]), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-4) continue;
      const v = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / area, w = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / area;
      if (v >= 0 && w >= 0 && v + w <= 1) { const y = a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2]); low = Math.min(low, y); high = Math.max(high, y); }
    } }
  return [low, high];
};

test('roofs of the school and the halls stand as the laser of 2024 has them', () => {
  for (const [no, u, d, high] of [[469, 11, 11, 29.75], [490, 4, 11, 28.3], [341, 4, 11, 28.35], [342, 4, 11, 24.65], [597, 10, 2.5, 23.9], [597, 10, 15, 21.9], [3650, 10, 2.8, 23.75], [2602, 2, 6, 23.15], [7734, 2, 2, 24.2]] as const) {
    const y = column(no, u, d)[1]; assert.ok(Math.abs(y - high) < .45, `no. ${no} at ${u}, ${d}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('the pavilions have their storeys and rows of windows', () => {
  const rows = (no: number) => openings(new MeshKit(), house(no), 2026).map((s) => s.floors.map((f) => f.length));
  assert.deepEqual([341, 345, 337, 344, 469, 490].map((no) => plots[no].floors), [2, 2, 2, 2, 2, 2]); assert.equal(plots[342].floors, 1);
  assert.deepEqual(rows(469)[0], [4, 4]); assert.deepEqual(rows(490)[1], [12, 12]); assert.deepEqual(rows(341)[0], [6, 0]); assert.deepEqual(rows(337)[3], [6, 6]);
});

test('one walks under the covered ways and looks into the yard between them', () => {
  const [low, high] = column(185, 12, 3); assert.ok(low > 23.9 && high < 24.4, `${low} ${high}`);
  assert.equal(column(185, 12, -12)[1], -Infinity);
});
