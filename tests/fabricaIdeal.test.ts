import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';

const mill = { seed: 2056740802, at: [-811.6, -425.7], turn: 151.7, w: 51.81, d: 30.06, floor: 21.21, foot: 20.4, floors: 3, kind: 'house', built: 1920, joined: [false, false],
  outline: [[-834.4, -413.4], [-788.8, -438], [-803, -464.5], [-848.6, -439.8]] } as unknown as House;
const draw = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, mill, year, detail, () => 20.9);
  let ridge = -Infinity, faces = 0, far = 0; const names = new Set<string>();
  for (const [name, g] of kit.finish()) {
    names.add(name); const p = g.getAttribute('position'); faces += p.count / 3;
    for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); if (name === 'tile') ridge = Math.max(ridge, p.getY(i)); far = Math.max(far, Math.hypot(p.getX(i) + 818.7, p.getZ(i) + 438.95)); }
  }
  return { ridge, faces, names, far };
};

test('the mill A Ideal keeps the laser ridge over its middle and stays on its plot, in both years', () => {
  for (const year of [1934, 2026]) {
    const all = ([0, 1, 2] as const).map((d) => draw(year, d));
    for (const d of all) { assert.ok(Math.abs(d.ridge - 41.2) < .1, `${d.ridge}`); assert.ok(d.far < 31, `${d.far}`); }
    assert.ok(all[0].faces < 45000 && all[1].faces < all[0].faces && all[2].faces < all[1].faces / 2, all.map((d) => d.faces).join());
    assert.deepEqual(openings(new MeshKit(), mill, year), []);
  }
});
test('it was ochre before the fire and is rose since the works, with metal roofs over the middle only today', () => {
  const then = draw(1934, 0).names, now = draw(2026, 0).names;
  assert.ok(then.has('ochre') && !then.has('rose')); assert.ok(now.has('rose') && !now.has('ochre'));
});
test('it stood by 1934, when the second firm moved in', () => {
  const o = readOutlines().find((h: { m: number[] }) => Math.hypot(h.m[0] + 818.7, h.m[1] + 439) < 3)!;
  assert.ok(o.built > 1916 && o.built < 1934); assert.equal(o.floors, 3);
});
