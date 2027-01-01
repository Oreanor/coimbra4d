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
const FLOOR: Record<number, number> = { 909: 112.6, 919: 113.5, 1148: 113.1, 1736: 114.6, 1819: 113.5, 1892: 113.6, 2294: 114.8, 2596: 113.1, 4809: 93.6, 5261: 111.8, 5423: 111.4, 5997: 110.2, 6114: 112.5, 7010: 110.3, 8140: 105.2 };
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

test('the roofs of Rua Filipe Hodart stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[909, 505.5, -535.5, 126.5], [909, 519.5, -540.5, 126.8], [909, 510.5, -530.5, 125], [909, 522.5, -545.5, 125.2], [919, 466.5, -537.5, 128.1], [919, 478.5, -532.5, 127.7], [919, 477.5, -529.5, 126.2], [919, 485.5, -534.5, 125.5], [1819, 551.5, -530.5, 126.4], [1819, 545.5, -531.5, 123.6], [1892, 476.5, -499.5, 130.9], [1892, 482.5, -505.5, 128.6], [1892, 471.5, -502.5, 129.1], [2596, 536.5, -510.5, 125.4], [1148, 665.5, -637.5, 129.6], [1148, 670.5, -633.5, 128.5], [1148, 668.5, -642.5, 126.2], [6114, 574.5, -577.5, 117], [1736, 575.5, -569.5, 119.5], [5423, 529.5, -553.5, 113.6]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .7, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua Filipe Hodart has its place in the wall', () => {
  assert.deepEqual(rows(909, 1), [3, 3, 5, 5]); assert.deepEqual(rows(909, 2), [1, 1, 1, 1]); assert.deepEqual(rows(909, 11), [3, 3, 5, 5]); assert.deepEqual(rows(919, 0), [3, 3, 3, 3]); assert.deepEqual(rows(919, 1), [1, 1, 1, 1]); assert.deepEqual(rows(919, 10), [1, 3, 3, 3]); assert.deepEqual(rows(919, 11), [2, 0, 2, 2]);
  assert.deepEqual(rows(1148, 1), [2, 2, 2, 2]); assert.deepEqual(rows(1148, 2), [2, 2, 2, 2]); assert.deepEqual(rows(1148, 4), [0, 2, 2, 2]); assert.deepEqual(rows(1819, 2), [3, 2, 2]); assert.deepEqual(rows(1819, 4), [1, 1, 1]); assert.deepEqual(rows(1819, 5), [2, 4, 4]);
  assert.deepEqual(rows(1892, 0), [2, 4, 4, 4, 4]); assert.deepEqual(rows(1892, 5), [3, 3, 3, 3, 3]); assert.deepEqual(rows(1892, 4), [2, 2, 2, 2, 2]); assert.deepEqual(rows(1892, 9), [2, 2, 2, 2, 2]); assert.deepEqual(rows(2596, 3), [1, 0, 0, 0]); assert.deepEqual(rows(5423, 2), [5]);
});

test('the houses of Rua Filipe Hodart build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
