import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Rua Coelho da Rocha, second part, ticket 592: the western row.
type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number] };
const plots = todayOutlines() as Plot[];
const FLOOR: Record<number, number> = { 4932: 58.28, 5164: 58.94, 4990: 59.83, 4752: 60.01, 5003: 60.69, 5094: 61.36, 4058: 62.12, 3972: 63.1 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1950, w: l, d: 12, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FLOOR[no] - .3, front: p.front } as unknown as House;
};
/** The left corner of the front and a point `u` along it and `v` into the house. */
const FRONT: Record<number, [[number, number], [number, number]]> = { 4932: [[-1290, 459.5], [-1287.7, 453.6]], 5164: [[-1291.8, 465.4], [-1290, 459.5]], 4990: [[-1295.5, 477.7], [-1293.7, 471.8]], 4752: [[-1297.3, 484.1], [-1295.5, 477.7]],
  5003: [[-1301, 496], [-1299.6, 490]], 5094: [[-1303.2, 501.9], [-1301, 496]], 4058: [[-1307.8, 516], [-1305.5, 508.7]], 3972: [[-1310.1, 522.9], [-1307.8, 516]] };
const place = (no: number, u: number, v: number) => { const [a, b] = FRONT[no], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * u + z * v, a[1] + z * u - x * v] as const; };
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

test('eight houses stand behind their gardens: the laser of 2024 meets open ground there', () => {
  for (const no of Object.keys(FRONT).map(Number)) { const [x, z] = place(no, 2.2, -1.25), y = top(no, x, z); assert.ok(y < FLOOR[no] + 7.2 && y < 67, `no. ${no}: ${y.toFixed(2)}`); }
});

test('the roofs stand as high as the laser has them', () => {
  for (const [no, u, v, high] of [[4932, 2, 5.5, 68.6], [5164, 4, 5.5, 68.6], [4990, 2, 7, 70.9], [4752, 4, 6.5, 70.7], [5003, 3, 6.5, 71.6], [5094, 4, 6, 71], [4058, 4, 7, 72.1], [3972, 5.5, 3, 71.9], [3972, 2, 3, 70.7]] as const) {
    const y = top(no, ...place(no, u, v)); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${u}, ${v}: ${y.toFixed(2)}, not ${high}`); }
});

test('five houses have a half that stands back behind its balconies', () => {
  for (const no of [4932, 5164, 5094]) { const holes = openings(new MeshKit(), house(no), 2026)[0].floors.flat() as { recess?: number }[]; assert.equal(holes.filter((o) => o.recess === 1).length, 2, `no. ${no}`); }
  // (open at the corner: the plan of the upper storeys is cut there)
  for (const no of [4990, 4752]) assert.deepEqual(house(no).front!.profile!.parts!.map((p) => p.storeys!.length), [3, 1], `no. ${no}`);
});

test('the houses build at every distance', () => {
  for (const no of Object.keys(FRONT).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); assert.ok(kit.finish().size > 1, `no. ${no} at ${detail}`); }
});
