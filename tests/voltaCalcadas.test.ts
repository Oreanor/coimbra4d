import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number]; cleared?: boolean };
const plots = todayOutlines() as Plot[];
/** The house of a plot on its street; the heights of the floors are those of the scene. */
const house = (no: number, floor: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1960, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor, foot: floor - 2, front: p.front } as unknown as House;
};
const walls = (no: number, floor: number) => openings(new MeshKit(), house(no, floor), 2026);
const FLOORS: Record<number, number> = { 4536: 52.15, 4485: 54.86, 5883: 55.68, 6285: 56.5, 5591: 56.93, 5691: 57.67, 5972: 57.91, 5803: 58.72, 6307: 59, 3806: 60.32, 1669: 61.65, 1540: 43.72, 613: 47.09, 5410: 48.08, 7775: 48.04, 4180: 48.56, 4866: 48.55, 2111: 48.8, 4370: 52.73, 888: 55.16, 5805: 53.99, 3428: 58.65, 3280: 59.5, 1908: 60.84, 6308: 61.91, 1656: 27.93, 2198: 24.7, 765: 24.74, 4019: 59.51, 5957: 52.92 };

test('the row of Rua da Volta das Calçadas has a door between windows in each house', () => {
  for (const [no, doors, windows] of [[4536, 2, 4], [4485, 2, 4], [5883, 1, 1], [6285, 1, 2], [5591, 1, 2], [5691, 1, 2], [5972, 1, 2], [5803, 1, 2], [6307, 1, 2]]) {
    const ground = walls(no, FLOORS[no])[0].floors[0];
    assert.deepEqual([ground.filter((o) => o.pane === 'door').length, ground.length], [doors, doors + windows], `no. ${no}`);
  }
});

test('the south end of the garage row has two closed gates under a landing and a sliding window', () => {
  const h = house(13889, 60.07), kit = new MeshKit();
  const [lower, upper] = openings(kit, h, 2026)[0].floors;
  assert.equal(lower.length, 0);
  assert.deepEqual(upper.map(o => o.pane), ['door', 'casement']);
  assert.deepEqual(upper[1].grid, [2, 1]);
  assert.ok(upper[0].u < 0 && upper[1].u > 0);
  const mesh = new MeshKit();
  buildHouse(mesh, h, 2026, 0);
  const gates = mesh.finish().get('doorGreen')!.getAttribute('position'), [a, b] = h.outline!;
  const extents = [[Infinity, -Infinity], [Infinity, -Infinity]];
  for (let i = 0; i < gates.count; i++) {
    const u = ((gates.getX(i) - a[0]) * (b[0] - a[0]) + (gates.getZ(i) - a[1]) * (b[1] - a[1])) / h.w;
    const side = extents[Number(u > 3)];
    side[0] = Math.min(side[0], u); side[1] = Math.max(side[1], u);
  }
  assert.ok(extents.every(([a, b]) => b - a > 2));
  assert.ok(extents[1][0] - extents[0][1] > .6);
});

test('the large houses keep every opening seen on their fronts', () => {
  const count = (no: number) => walls(no, FLOORS[no])[0].floors.map((f) => f.length);
  assert.deepEqual(count(2111), [6, 5]);
  assert.deepEqual(count(613), [7, 8, 8]);
  assert.equal(count(3806).reduce((a, b) => a + b), 12);
  assert.equal(count(1669).reduce((a, b) => a + b), 20);
  assert.equal(count(3428).reduce((a, b) => a + b), 9);
  assert.deepEqual(count(888), [0, 3, 3, 3, 3]);
});

test('the two tiled blocks show the openings of their fronts, bays and plastered ends', () => {
  for (const [no, floor] of [[550, 33.28], [546, 34.69]]) {
    const h = house(no, floor), sides = openings(new MeshKit(), h, 2026), at = (i: number) => sides.filter((s) => s.k === i).map((s) => s.floors.map((f) => f.length));
    assert.equal(sides.flatMap((s) => s.floors.flat()).filter((o) => o.pane === 'loggia').length, 6, `no. ${no}, balconies ${JSON.stringify(at(0))}`);
    for (const end of [3, 9]) assert.match(h.front!.sides![end].wall!, /^terracotta/);
    for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); for (const g of kit.finish().values()) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite)); }
  }
});

test('yards and terraces are no houses, and every body builds at each distance', () => {
  assert.equal(plots[7215].cleared, true);
  for (const no of [1908, 6308, 765, 5805]) assert.equal(walls(no, FLOORS[no]).flatMap((s) => s.floors.flat()).length, 0, `no. ${no}`);
  for (const no in FLOORS) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, house(+no, FLOORS[no]), 2026, detail);
    const parts = [...kit.finish().values()];
    assert.ok(parts.length > 0, `no. ${no}`);
    for (const g of parts) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${detail}`);
  }
});
