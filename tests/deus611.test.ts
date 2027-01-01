import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Rua João de Deus, ticket 611.
type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number] };
const plots = todayOutlines() as Plot[];
const FLOOR: Record<number, number> = { 3784: 89.34, 3928: 87.56, 1922: 87.1, 3567: 87.16, 4249: 87.65, 4041: 85.63, 4230: 85.94, 2517: 82.02, 2708: 83.82 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1920, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FLOOR[no] - .8, front: p.front } as unknown as House;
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
const rows = (no: number, wall = 0) => openings(new MeshKit(), house(no), 2026)[wall].floors.map((f) => f.length);

test('roofs, sheds and the terrace stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[3784, 676.5, -220.5, 100.5], [1922, 689.5, -208.5, 100.7], [3567, 672.5, -188.5, 99], [4249, 706.5, -213.5, 89.8], [4230, 709.5, -193.5, 89.7], [4041, 698.5, -194.5, 95.9], [2517, 668.5, -163.5, 95.8], [2708, 704.5, -187.5, 93.1], [2708, 710.5, -178, 85.25]]) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua João de Deus has its place in the wall', () => {
  assert.deepEqual(rows(3784), [2, 2]); assert.deepEqual(rows(3928), [3, 2, 3, 3]); assert.deepEqual(rows(3567), [3, 3]);
  assert.deepEqual(rows(4041), [3, 3]); assert.deepEqual(rows(2708), [5, 2]); assert.deepEqual(rows(2517), [0, 3, 3]);
});

test('the round corner of nº 16 has two windows, its eaves run level, and its dormers stand at the edge of the roof', () => {
  const h = house(3784), w = openings(new MeshKit(), h, 2026); assert.deepEqual([4, 5, 6, 7, 8].map((k) => w[k].floors[1].length), [0, 1, 0, 0, 1]);
  const ring = h.outline as [number, number][], n = ring.length, near = (i: number, u: number, v: number) => { const [a, b] = [ring[i], ring[(i + 1) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return top(3784, a[0] + x * l * u + z * v, a[1] + z * l * u - x * v); };
  for (const i of [0, 3, 4, 5, 6, 7, 8]) { const y = near(i, i === 0 || i === 3 ? .8 : .5, .25); assert.ok(Math.abs(y - 97.6) < .2, `wall ${i}: ${y.toFixed(2)}`); }
  assert.ok(near(0, 2.67 / 9.16, .5) > 99.2); assert.ok(near(3, 4.6 / 8.2, .5) > 99.2);
});

test('the gaps between the houses are closed by their gates, piers and walls, and the ivy follows the slope of the street', () => {
  // a place on the line from a to b: metres along it, and into the lot
  const on = ([ax, az]: readonly number[], [bx, bz]: readonly number[], u: number, v: number) => { const l = Math.hypot(bx - ax, bz - az), x = (bx - ax) / l, z = (bz - az) / l; return [ax + x * u + z * v, az + z * u - x * v] as const; };
  const A = [[676.5, -211.8], [678.3, -210]], B = [[686.5, -200], [691.1, -194.9]], C = [[685.4, -231.5], [678.7, -226.4]], I = [[695.5, -172.1], [681, -188.6]];
  for (const [what, no, [p, q], u, v, high, off] of [['pier by nº 14', 3784, A, 1.62, .42, 91, .05], ['ball on it', 3784, A, 1.81, .23, 91.4, .05], ['gate by nº 14', 3784, A, 1, .14, 90.6, .25], ['pier of the drive', 1922, B, 2.98, .55, 88.55, .05], ['green gate', 1922, B, 1.5, 2.16, 88.4, .05], ['blue gate', 1922, B, 4.3, .2, 86.84, .1],
    ['roof over the brown gate', 3784, C, 7.6, .1, 95.3, .2], ['grey wall, high', 3784, C, 6.2, .15, 94.6, .15], ['grey wall, low', 3784, C, 3.5, .15, 93.8, .15], ['ivy below', 3567, I, 5.5, .2, 85.6, .3], ['ivy above', 3567, I, 16.5, .2, 87.05, .3]] as const) {
    const y = top(no, ...on(p, q, u, v)); assert.ok(Math.abs(y - high) <= off, `${what}: ${y.toFixed(2)}, not ${high}`); }
});

test('the houses build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); assert.ok(kit.finish().size > 1, `no. ${no} at ${detail}`); }
});
