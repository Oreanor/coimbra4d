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
const FLOOR: Record<number, number> = { 3595: 112.63, 2029: 114.03, 1825: 112.93, 8284: 111.69, 2903: 112.62, 327: 117.17, 6158: 117.61, 2995: 118.19, 2019: 119.3 };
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

test('the roofs of Rua Sousa Refoios stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[2903, 758.5, 436.5, 124.9], [2903, 762.5, 436.5, 122.6], [2903, 753.5, 436.5, 124.6], [1825, 770.5, 467.5, 125.7], [1825, 765.5, 471.5, 124.2], [2029, 798.5, 459.5, 128.9], [2029, 806.5, 456.5, 128.5], [327, 795.5, 430.5, 130.1], [327, 812.5, 436.5, 131.4], [327, 793.5, 445.5, 128.6], [327, 825.5, 441.5, 131.3], [2995, 833.5, 450.5, 124.6], [2019, 866.5, 446.5, 130], [2019, 868.5, 440.5, 130.4], [2019, 861.5, 436.5, 125.9], [2019, 874.5, 441.5, 123.7], [3595, 757.5, 490.5, 116.4]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua Sousa Refoios has its place in the wall', () => {
  const all = (no: number) => openings(new MeshKit(), house(no), 2026).reduce((n, w) => n + w.floors.flat().length, 0);
  for (const [no, count] of [[2029, 27], [1825, 66], [2903, 26], [327, 97], [2019, 22]] as const) assert.equal(all(no), count, `no. ${no}`);
});

test('no volume of Rua Sousa Refoios has more storeys than its house', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}`);
});

test('the houses of Rua Sousa Refoios build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
