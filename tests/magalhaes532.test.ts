import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number]; cleared?: boolean };
const plots = todayOutlines() as Plot[];
/** The floors of the baked city. */
const FLOORS: Record<number, number> = { 22: 21.12, 33: 21.04, 145: 21.09, 156: 21.06, 212: 21.53, 215: 21.2, 219: 21.26, 256: 21.12, 271: 21.2, 273: 21.14, 354: 21.08, 390: 21.17, 412: 21.12, 415: 20.83, 494: 21.33, 725: 20.98, 754: 21.08, 829: 20.93, 931: 20.88, 1041: 21.98, 1279: 21.43, 1327: 20.77, 2311: 20.6, 3334: 20.96, 8463: 20.97, 8487: 21.06 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), floor = FLOORS[no];
  return { seed: outlineSeed(p.m), built: 1973, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor, foot: floor - 1, front: p.front } as unknown as House;
};
const mesh = (no: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); return kit.finish(); };
/** The highest point of everything drawn over a place of the plan, m. */
const top = (no: number, x: number, z: number) => {
  let y = -Infinity;
  for (const g of mesh(no).values()) { const p = g.getAttribute('position'), n = g.index?.count ?? p.count, at = (i: number) => g.index?.getX(i) ?? i;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => at(i + k)).map((k) => [p.getX(k), p.getZ(k), p.getY(k)]), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-4) continue;
      const v = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / area, w = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / area;
      if (v >= 0 && w >= 0 && v + w <= 1) y = Math.max(y, a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2]));
    } }
  return y;
};
/** A point of a house: metres along its street front and back from it. */
const inside = (no: number, u: number, d: number): [number, number] => { const [p, q] = plots[no].ring, l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l; return [p[0] + x * u + z * d, p[1] + z * u - x * d]; };

test('the flats stand back from the avenue behind a deck over two storeys', () => {
  for (const [no, u] of [[256, 14], [271, 19], [273, 9], [354, 4], [829, 8], [754, 11]]) {
    const deck = top(no, ...inside(no, u, 5)); assert.ok(no === 754 ? deck > 30.5 && deck < 31.2 : deck < 30, `deck of no. ${no}: ${deck}`);
    const roof = top(no, ...inside(no, u, 18.7)); assert.ok(roof > 42 && roof < 44.6, `flats of no. ${no}: ${roof}`);
  }
  assert.ok(top(22, ...inside(22, 20, 4)) < 30); assert.ok(top(22, ...inside(22, 62, 20)) >= 53);
  assert.ok(top(145, ...inside(145, 16, 5)) < 31.5); assert.ok(top(145, ...inside(145, 2, 19)) > 38);
});

test('roofs keep the stair heads, valleys and low backs the laser of 2024 found', () => {
  // place of the plan, m along the front and back from it, and the height there
  for (const [no, u, d, high] of [[22, 8, 15, 47.4], [22, 60, 15, 56.2], [22, 20, 28, 25], [33, 5.5, 40, 36.6], [33, 11.5, 40, 33.5], [33, 17.5, 40, 36.2], [33, 35, 40, 33.4], [212, 31, 12, 47.5], [215, 7, 9, 47.8], [219, 7, 9, 47.5],
    [256, 12, 20, 44], [354, 16, 28, 24.9], [412, 11.6, 13.3, 34.1], [415, 13, 7.5, 48.6], [494, 12, 7.5, 36.2], [931, 8, 5.7, 35.5], [931, 9, 13, 33.7]] as const) {
    const y = top(no, ...inside(no, u, d)); assert.ok(Math.abs(y - high) < .7, `no. ${no} at ${u}, ${d}: ${y.toFixed(1)}, not ${high}`);
  }
});

test('offices and the row of low blocks keep their storeys and ribbons', () => {
  const rows = (no: number) => openings(new MeshKit(), house(no), 2026).find((s) => s.k === 0)!.floors.map((f) => f.length);
  assert.deepEqual([plots[156].floors, plots[412].floors, plots[725].floors, plots[415].floors, plots[1041].floors], [9, 3, 3, 8, 8]);
  for (const no of [412, 725]) { const [ground, first, second] = rows(no); assert.ok(ground >= 4 && first >= 8 && first === second, `no. ${no}`); }
  assert.ok(rows(1041).slice(2).every((n) => n === 14));
});

test('no window of the three tan blocks looks into the low house against it', () => {
  for (const [no, edge, from, to] of [[219, 0, 0, 16.5], [212, 0, 0, 16.5], [215, 0, 23.5, 40]] as const) {
    const s = openings(new MeshKit(), house(no), 2026).find((v) => v.k === edge)!, [a, b] = plots[no].ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    s.floors.forEach((f, i) => { const n = f.filter((o) => o.u + l / 2 > from && o.u + l / 2 < to).length; assert.equal(n > 0, i > 3, `no. ${no}, storey ${i}`); });
  }
});

test('bare ground is no house, and every body builds at each distance', () => {
  assert.equal(plots[3339].cleared, true);
  for (const no in FLOORS) for (const detail of [0, 1, 2] as const) for (const g of mesh(+no, detail).values()) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${detail}`);
});
