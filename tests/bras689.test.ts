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
const FLOOR: Record<number, number> = { 659: 33.25, 2091: 32.41, 5256: 36.68, 6969: 33.4, 6115: 32.6, 6243: 32.8, 7552: 33.1, 4770: 32.1, 3022: 31.6, 5471: 31, 6701: 30.6, 6760: 32.9, 7944: 35.4 };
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

test('the roofs of Rua Frei Brás de Braga stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[659, 588, 1000, 54.2], [659, 594, 999, 54.7], [659, 582, 1006, 53.6], [659, 602, 998, 53.6], [659, 600, 994.5, 51], [2091, 551, 1026, 43.5], [2091, 561, 1017, 45.5], [2091, 560.3, 1023.5, 42.4], [2091, 557.5, 1014, 44.5],
    [5256, 519, 1013, 45.5], [6115, 592, 1020.5, 35.4], [6243, 603, 1015.5, 35.4], [7552, 611, 1012.6, 36.2], [4770, 571, 1030, 34.6], [3022, 583, 1034, 34.3], [5471, 594, 1039, 33.6], [6760, 539.5, 1045, 34.95], [7944, 537, 1015, 38]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua Frei Brás de Braga has its place in the wall', () => {
  const all = (no: number) => openings(new MeshKit(), house(no), 2026).reduce((n, w) => n + w.floors.flat().length, 0);
  for (const [no, count] of [[659, 146], [2091, 33], [5256, 10], [6115, 1], [6243, 1], [7552, 1], [4770, 1], [3022, 1], [5471, 1], [6701, 1], [6760, 1], [7944, 1]] as const) assert.equal(all(no), count, `no. ${no}`);
});

test('no volume of Rua Frei Brás de Braga has more storeys than its house', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}`);
});

test('the houses of Rua Frei Brás de Braga build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});
