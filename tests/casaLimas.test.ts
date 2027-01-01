import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';

const villa = { seed: 1507925176, at: [1403.7, -635], turn: 292.4, w: 16.7, d: 20.6, floor: 154.63, foot: 153.28, floors: 3, kind: 'house', built: 1916, joined: [false, false],
  outline: [[1407.5, -644.6], [1399.8, -625.5], [1412.5, -620], [1418.9, -635.5], [1412.5, -637.8], [1413.9, -641.9]] } as unknown as House;
const draw = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, villa, year, detail, () => 155.5);
  const names = new Set<string>(), high: Record<string, number> = {}; let faces = 0, far = 0;
  for (const [name, g] of kit.finish()) {
    names.add(name); const p = g.getAttribute('position'); faces += (g.getIndex()?.count ?? p.count) / 3; high[name] = -Infinity;
    for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); high[name] = Math.max(high[name], p.getY(i)); far = Math.max(far, Math.hypot(p.getX(i) - 1409, p.getZ(i) + 633)); }
  }
  return { names, high, faces, far };
};

test('Casa dos Limas has its tower and slate mansard at the heights of the laser, near and far', () => {
  for (const year of [1934, 2026]) {
    const all = ([0, 1, 2] as const).map((d) => draw(year, d));
    for (const d of all) { assert.ok(Math.abs(d.high.tile - 177.75) < .1, `${d.high.tile}`); assert.ok(Math.abs(d.high.slate - 176.54) < .1, `${d.high.slate}`); assert.ok(d.far < 21, `${d.far}`); }
    assert.ok(all[0].faces < 45000 && all[1].faces < all[0].faces / 2 && all[2].faces < all[1].faces, all.map((d) => d.faces).join());
    assert.deepEqual(openings(new MeshKit(), villa, year), []);
  }
});
test('its walls are pale on the photographs of the 1970s and pink today', () => {
  assert.ok(!draw(1934, 0).names.has('pink')); assert.ok(draw(2026, 0).names.has('pink'));
});
test('it stands since 1916', () => {
  const o = readOutlines().find((h: { m: number[] }) => Math.hypot(h.m[0] - 1409, h.m[1] + 633) < 8)!;
  assert.equal(o.built, 1916); assert.equal(o.floors, 3);
});
