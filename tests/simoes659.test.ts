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
const FLOOR: Record<number, number> = { 272: 107.99, 1095: 108.28, 1776: 108.26, 1875: 108.33, 1924: 108.56, 2601: 108.2, 2604: 110.2, 4390: 106.41, 4906: 111.61, 4977: 111.66, 6282: 107.82, 8247: 108.41 };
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

test('the roofs of Rua Augusto Filipe Simões stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[2601, 706.5, 421.5, 124.0], [2601, 707.5, 418.5, 124.2], [2601, 713.5, 420.5, 123.1], [2601, 712.5, 424.5, 123.0], [1095, 713.5, 438.5, 121.1], [1095, 720.5, 441.5, 122.9], [1095, 727.5, 445.5, 121.1], [1095, 716.5, 449.5, 120.9], [2604, 722.5, 463.5, 121.8], [2604, 729.5, 460.5, 120.2], [2604, 725.5, 457.5, 118.9], [2604, 731.5, 464.5, 119.0], [1875, 726.5, 475.5, 122.5], [1875, 729.5, 486.5, 121.6], [1875, 731.5, 478.5, 122.0], [1924, 737.5, 497.5, 121.6], [1924, 742.5, 497.5, 122.7], [1924, 748.5, 493.5, 120.6], [1924, 736.5, 503.5, 121.1], [1776, 736.5, 515.5, 115.1], [1776, 741.5, 514.5, 121.1], [1776, 745.5, 516.5, 121.8], [1776, 742.5, 521.5, 120.6], [2601, 717.5, 419.5, 123], [2601, 714.5, 425.5, 123], [1875, 736.5, 476.5, 121.2], [1776, 746.5, 521.5, 121.5], [1776, 741.5, 517.5, 121.7], [272, 700.5, 470.5, 113.6], [272, 705.5, 490.5, 114.3], [272, 690.5, 441.5, 113.5], [6282, 683.5, 425.5, 111.2], [4390, 692.5, 473.5, 110.6], [4906, 747.5, 470.5, 113.8], [4977, 735.5, 436.5, 112.8]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua Augusto Filipe Simões has its place in the wall', () => {
  const all = (no: number) => openings(new MeshKit(), house(no), 2026).reduce((n, w) => n + w.floors.flat().length, 0);
  for (const [no, count] of [[2601, 29], [1095, 49], [1875, 36], [1924, 24], [1776, 18], [2604, 20]] as const) assert.equal(all(no), count, `no. ${no}`);
});

test('no volume of Rua Augusto Filipe Simões has more storeys than its house', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}`);
});

test('the houses of Rua Augusto Filipe Simões build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
