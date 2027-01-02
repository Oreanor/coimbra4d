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
const FLOOR: Record<number, number> = { 188: 126.68, 321: 124.9, 1141: 140.03, 1238: 138.62, 1559: 136.9, 1727: 132.36, 1822: 133.18, 2924: 135.47, 3012: 137.31, 3471: 135.78, 3709: 133.72, 3769: 131.23, 3810: 132.56, 4081: 132.99, 4362: 135.09, 4435: 133.93, 4814: 137.97, 4872: 134.14, 5095: 130.77, 5537: 138.96, 5646: 136.25, 5900: 130.18, 6001: 133.23, 6768: 130.65, 7759: 133.28, 7856: 126.32, 7993: 126.47 };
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
const rows = (no: number, wall: number) => openings(new MeshKit(), house(no), 2026)[wall].floors.map((f) => f.length);

test('the roofs of Rua Adolfo Coelho stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[188, 740.5, -385.5, 149.4], [188, 726.5, -386.5, 146.3], [188, 760.5, -390.5, 146.3], [188, 744.5, -376.5, 131.3], [188, 755.5, -379.5, 147], [321, 700.5, -345.5, 137.4], [321, 712.5, -346.5, 139.3], [1141, 765.5, -437.5, 150.1], [1141, 776.5, -445.5, 144.2], [1141, 759.5, -434.5, 146], [1238, 735.5, -450.5, 148.7], [1238, 742.5, -452.5, 148.3], [2924, 693.5, -431.5, 145.6], [3012, 779.5, -475.5, 146.7], [3012, 772.5, -470.5, 143.7], [1822, 689.5, -396.5, 145.8], [1822, 697.5, -392.5, 143.8], [1822, 689.9, -393, 148.2], [1822, 693.6, -400.2, 149.7], [4362, 685.5, -425.5, 142.5], [5095, 655.5, -407.5, 134.2], [5646, 785.5, -426.5, 134.4], [5900, 750.5, -511.5, 135.4]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .8, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Rua Adolfo Coelho has its place in the wall', () => {
  const sum = (no: number) => openings(new MeshKit(), house(no), 2026).map((w) => w.floors.map((f) => f.length).join(''));
  assert.ok(sum(3810).includes('333')); assert.ok(sum(4435).includes('133')); assert.ok(sum(1559).some((v) => v === '353')); assert.ok(sum(3471).includes('44')); assert.ok(sum(3709).includes('022')); assert.ok(sum(321).filter((v) => v.endsWith('5555')).length >= 2); void rows;
});

test('the villa of no. 1822 has its door in the garden, its porch on the street and a loggia at two corners', () => {
  // by the length of the wall: the street, the turret, the front door, the south loggia and its open end, the east side and the corner loggia. Dossier, "Ревью 3"
  const all = openings(new MeshKit(), house(1822), 2026), wall = (l: number) => { const w = all.find((v) => Math.abs(v.l - l) < .01); assert.ok(w, `a wall of ${l} m`); return w.floors.map((f) => f.map((o) => o.pane[0]).sort().join('')); };
  assert.deepEqual(wall(11.218), ['d', 'ccd', 'ccd']); assert.deepEqual(wall(5.675), ['', 'c', 'c']); assert.deepEqual(wall(5.1), ['', 'cd', 'cc']); assert.deepEqual(wall(13.005), ['cd', 'cd']); assert.deepEqual(wall(1.3), ['d', 'd']); assert.deepEqual(wall(15.827), ['', 'ccc', 'ccd']); assert.deepEqual(wall(2.354), ['', '', 'd']);
});

test('no volume has more storeys than its house, or its walls fall back to the windows of the town', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const p of plots[no].front?.profile?.parts ?? []) assert.ok((p.storeys?.length ?? 0) <= plots[no].floors, `no. ${no}: ${p.storeys?.length} storeys in a house of ${plots[no].floors}`);
});

test('the houses of Rua Adolfo Coelho build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().entries()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.map(([m]) => m).filter((m) => !PALETTE[m] && !AS[m]), []);
    for (const [m, g] of made) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `no. ${no}, ${m}`); }
});

test('the plan of every house of Rua Adolfo Coelho begins with the wall its openings are counted from', () => {
  // that the build of the town keeps this wall first is in appointedFronts.test.ts
  for (const [no, x, z] of [[3810, 656.9, -418.4], [4435, 669.2, -419.3], [4362, 688.8, -420.7], [2924, 687.9, -433], [1559, 695.6, -427.1], [3471, 710.7, -417], [1238, 742.1, -460.8], [1727, 676, -378.7], [1822, 685.1, -396.5], [3012, 773.2, -465.4], [3709, 770.4, -481.8], [4081, 769, -490], [1141, 760.8, -428.9], [188, 723, -394.7], [321, 692.9, -345.4], [4872, 779.1, -423], [5095, 647.3, -407], [6001, 791.4, -493.7], [6768, 780.4, -501.9]] as const) { const [a] = plots[no].ring; assert.ok(Math.hypot(a[0] - x, a[1] - z) < .8, `no. ${no} begins at ${a}`); }
});
