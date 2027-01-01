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
const FLOOR: Record<number, number> = { 474: 114.94, 778: 116.4, 1269: 110.8, 1527: 116.48, 1636: 101.77, 1973: 93.67, 2324: 116.32, 3263: 114.59, 3775: 115.16, 8004: 99.25 };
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

test('the roofs of Azinhaga dos Alpões stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[3263, 900.5, 239.5, 126.5], [3263, 901.5, 231.5, 127.1], [3775, 908.5, 240.5, 127.4], [2324, 920.5, 245.5, 131.4], [2324, 918.5, 234.5, 131.2], [1527, 932.5, 243.5, 138.4], [1527, 936.5, 240.5, 140.3], [1527, 930.5, 249.5, 135.4], [778, 967.5, 288.5, 127.9], [778, 978.5, 283.5, 133.7], [778, 978.5, 291, 130.9], [474, 996.5, 282.5, 137.3], [474, 1009.5, 279.5, 133.8], [474, 986.5, 286.5, 136.6], [1636, 992.5, 301.5, 109.5], [1269, 1030.5, 276.5, 111.9], [1269, 1040.5, 284.5, 110.5], [1973, 1046.5, 295.5, 109.4], [8004, 1048.5, 276.5, 102.3]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Azinhaga dos Alpões has its place in the wall', () => {
  const all = (no: number) => openings(new MeshKit(), house(no), 2026).reduce((n, w) => n + w.floors.flat().length, 0);
  for (const [no, count] of [[3263, 12], [3775, 13], [2324, 26], [1527, 71], [778, 34], [474, 138]] as const) assert.equal(all(no), count, `no. ${no}`);
});

test('no volume of Azinhaga dos Alpões has more storeys than its house', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}`);
});

test('the houses of Azinhaga dos Alpões build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
