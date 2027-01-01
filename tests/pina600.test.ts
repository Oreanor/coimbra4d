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
const FLOOR: Record<number, number> = { 2317: 95.4, 3222: 97.3, 1621: 99.9, 4157: 102, 5569: 102.3, 621: 103.2, 795: 106.8, 2686: 110.9, 5476: 118.6, 5848: 118.7, 7049: 119.2, 5832: 112.8, 5975: 112.6, 6844: 109.6, 4920: 108.4, 777: 101.2, 7341: 118.2 };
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

test('the roofs of Rua Dom Manuel de Bastos Pina stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[621, 420.5, -357.5, 119.51], [621, 433.5, -358.5, 118.25], [777, 368.5, -370.5, 104.07], [795, 455.5, -344.5, 124.27], [795, 464.5, -346.5, 125.6], [1621, 386.5, -345.5, 112.96], [1621, 392.5, -342.5, 113.47], [2317, 364.5, -335.5, 111.2], [2317, 368.5, -332.5, 110.06], [2686, 465.5, -373.5, 124.72], [2686, 470.5, -379.5, 125.08], [3222, 377.5, -342.5, 111.47], [4157, 400.5, -345.5, 113.11], [4157, 404.5, -345.5, 112.18], [4920, 408.5, -376.5, 116.55], [5476, 449.5, -378.5, 127.42], [5832, 421.5, -381.5, 120.24], [5848, 451.5, -387.5, 125.62], [5975, 430.5, -378.5, 119.91], [6844, 419.5, -375.5, 115.7], [7049, 454.5, -397.5, 124.48], [7341, 496.5, -438.5, 121.63]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua Dom Manuel de Bastos Pina has its place in the wall', () => {
  assert.deepEqual(rows(2317, 0), [0, 7, 7, 7]); assert.deepEqual(rows(3222, 0), [0, 3, 3, 3]); assert.deepEqual(rows(1621, 0), [0, 5, 5, 5]); assert.deepEqual(rows(4157, 0), [4, 4]);
  assert.deepEqual(rows(795, 0), [5, 5, 5]); assert.deepEqual(rows(2686, 0), [2, 2, 2, 2]); assert.deepEqual(rows(2686, 1), [2, 1, 1, 1]); assert.equal(rows(621, 0).reduce((s, n) => s + n, 0), 13); assert.equal(rows(5569, 0)[0], 0);
});

test('the houses of Rua Dom Manuel de Bastos Pina build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().keys()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.filter((m) => !PALETTE[m] && !AS[m]), [], `no. ${no}: finishes the palette does not know`); }
});
