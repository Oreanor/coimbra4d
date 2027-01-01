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
const FLOOR: Record<number, number> = { 59: 24.35, 238: 23, 475: 23.01, 1280: 32.16, 1378: 34.46, 1426: 33.81, 1931: 35.59, 2267: 31.22, 2560: 26.31, 2819: 32.65, 3083: 27.58, 3562: 22.54, 3767: 29.12, 3797: 26.34, 5260: 36.72, 5365: 24.78, 5443: 27.54, 5811: 29.68, 6255: 30.7, 6501: 30.62, 6548: 24.42, 7231: 32.85, 2671: 27.3 };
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

test('the roofs of Rua de Dom João stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[59, 550.5, 1206.5, 34.4], [59, 551.5, 1212.5, 34.8], [59, 546.5, 1217.5, 33.6], [59, 528.5, 1222.5, 35.6], [59, 490.5, 1229.5, 32.8], [238, 588.5, 1211.5, 26.4], [475, 603.5, 1213.5, 23.6], [1280, 648.5, 1021.5, 59.5], [1280, 654.5, 1025.5, 59.8], [1378, 611.5, 985.5, 38.1], [1426, 636.5, 1004.5, 62.1], [1426, 638.5, 1007.5, 61.9], [1426, 644.5, 1009.5, 61.9], [1931, 617.5, 953.5, 48.8], [1931, 617.5, 955.5, 48.8], [1931, 619.5, 972.5, 41.4], [2267, 614.5, 1034.5, 40.7], [2267, 614.5, 1037.5, 40.8], [2267, 613.5, 1040.5, 40.5], [2560, 606.5, 1113.5, 31.2], [2560, 610.5, 1117.5, 31.2], [2819, 617.5, 1019.5, 41.7], [2819, 611.5, 1021.5, 41.6], [3083, 613.5, 1090.5, 42.9], [3083, 612.5, 1094.5, 42.8], [3562, 613.5, 1198.5, 25.4], [3562, 615.5, 1204.5, 25.4], [3562, 618.5, 1210.5, 25.4], [3767, 616.5, 1076.5, 33.3], [3797, 625.5, 1113.5, 29.6], [3797, 623.5, 1115.5, 29.8], [5260, 604.5, 975.5, 39.5], [5365, 581.5, 1166.5, 29.1], [5443, 632.5, 1094.5, 36.3], [5443, 631.5, 1098.5, 36.4], [5811, 647.5, 1058.5, 32.4], [6255, 592.5, 1044.5, 32.8], [6501, 609.5, 1047.5, 37.7], [6548, 614.5, 1190.5, 27.9], [7231, 620.5, 1010.5, 36], [2671, 621.5, 1092.5, 41.2], [2671, 623.5, 1094.5, 41.8], [2671, 620.5, 1097.5, 40.6]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua de Dom João has its place in the wall', () => {
  const all = (no: number) => openings(new MeshKit(), house(no), 2026).reduce((n, w) => n + w.floors.flat().length, 0);
  for (const [no, count] of [[59, 37], [238, 3], [475, 1], [1280, 88], [1378, 12], [1426, 93], [1931, 21], [2267, 16], [2560, 3], [2671, 34], [2819, 14], [3083, 29], [3562, 4], [3767, 2], [3797, 3], [5260, 3], [5365, 1], [5443, 3], [5811, 2], [6255, 1], [6501, 5], [6548, 1], [7231, 1]] as const) assert.equal(all(no), count, `no. ${no}`);
});

test('the yard and the two car parks stay without a house', () => {
  for (const no of [1204, 4471, 1792]) assert.equal((plots[no] as { cleared?: boolean }).cleared, true, `no. ${no}`);
});

test('the street goes through the house over it', () => {
  // in the middle of the way the lowest thing over the ground is the ceiling, 30.2 m
  const kit = new MeshKit(); buildHouse(kit, house(2671), 2026, 0); let low = Infinity;
  for (const g of kit.finish().values()) { const t = g.getAttribute('position'), n = g.index?.count ?? t.count, at = (i: number) => g.index?.getX(i) ?? i;
    for (let i = 0; i < n; i += 3) { const k = [0, 1, 2].map((j) => at(i + j)), x = k.map((j) => t.getX(j)), z = k.map((j) => t.getZ(j)), area = (x[1] - x[0]) * (z[2] - z[0]) - (z[1] - z[0]) * (x[2] - x[0]); if (Math.abs(area) < 1e-4) continue;
      const v = ((620.2 - x[0]) * (z[2] - z[0]) - (1094 - z[0]) * (x[2] - x[0])) / area, w = ((x[1] - x[0]) * (1094 - z[0]) - (z[1] - z[0]) * (620.2 - x[0])) / area; if (v >= 0 && w >= 0 && v + w <= 1) low = Math.min(low, t.getY(k[0]) + v * (t.getY(k[1]) - t.getY(k[0])) + w * (t.getY(k[2]) - t.getY(k[0]))); } }
  assert.ok(Math.abs(low - 30.19) < .05, low.toFixed(2));
});

test('no volume of Rua de Dom João has more storeys than its house', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}`);
});

test('the houses of Rua de Dom João build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
