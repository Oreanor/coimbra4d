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
const FLOOR: Record<number, number> = { 2621: 100.67, 6165: 100.84, 3454: 100.7, 4727: 100.89, 7595: 102.2, 6994: 102.3, 4713: 104.39, 1242: 108.8, 2346: 102.61, 4442: 104.97, 5079: 102.15 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1920, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FLOOR[no] - .2, front: p.front } as unknown as House;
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

test('the villa, its garden and its neighbours stand as high as the laser of 2024 has them', () => {
  for (const [no, x, z, high] of [[1242, 714.5, 363.5, 124.4], [1242, 720.5, 369.5, 120], [1242, 733.5, 367.5, 118], [1242, 711.5, 374.5, 108.8], [4713, 706.5, 362.5, 108.75], [2346, 712.5, 347.5, 106.1], [2346, 724.5, 349.5, 117.8], [4442, 689.5, 354.5, 117.4], [5079, 720.5, 331.5, 105.5]] as const) {
    const y = top(no, x, z); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${x}, ${z}: ${y.toFixed(2)}, not ${high}`);
  }
});

test('every opening seen in Largo de Santana has its place in the wall', () => {
  assert.deepEqual(rows(6165, 0), [4, 2, 3]); assert.deepEqual(rows(2621, 0), [3, 3, 3]); assert.deepEqual(rows(3454, 2), [6, 6, 6]);
  assert.deepEqual(rows(4713, 0), [3]); assert.deepEqual(rows(2346, 0).slice(0, 1), [1]);
});

test('the houses build at every distance', () => {
  for (const no of Object.keys(FLOOR).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); const made = [...kit.finish().keys()]; assert.ok(made.length > 1, `no. ${no} at ${detail}`); assert.deepEqual(made.filter((m) => !PALETTE[m] && !AS[m]), [], `no. ${no}: finishes the palette does not know`); }
});

test('the drives of no. 2346 are paved over the land as it is drawn', () => {
  const land = (x: number, z: number) => 102.6 + (x - 712) * .07 + (z - 336) * .09, kit = new MeshKit(); buildHouse(kit, house(2346), 2026, 0, land); let seen = 0;
  for (const [finish, g] of kit.finish()) if (finish === 'limeGrey') { const t = g.getAttribute('position'); for (let i = 0; i < t.count; i++) { const over = t.getY(i) - land(t.getX(i), t.getZ(i)); if (over < .5) { seen++; assert.ok(over > .05, `${over.toFixed(2)} at ${t.getX(i).toFixed(1)}, ${t.getZ(i).toFixed(1)}`); } } }
  assert.ok(seen > 100, `${seen}`);
});

test('the tiles on the gable of no. 2621 stop at the stack that goes up in its plane', () => {
  const kit = new MeshKit(); buildHouse(kit, house(2621), 2026, 0); const [[px, pz], [qx, qz]] = house(2621).outline!.slice(3, 5), l = Math.hypot(qx - px, qz - pz), cap = kit.finish().get('capTile'); assert.ok(cap); const t = cap.getAttribute('position');
  for (let i = 0; i < t.count; i++) { const x = t.getX(i) - px, z = t.getZ(i) - pz, u = (x * (qx - px) + z * (qz - pz)) / l, off = Math.abs(x * (qz - pz) - z * (qx - px)) / l; assert.ok(off > .3 || u < 2.8 || u > 4.45, `a row at ${u.toFixed(2)} m`); }
});
