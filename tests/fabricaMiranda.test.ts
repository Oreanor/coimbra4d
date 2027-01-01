import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';

const mill = { seed: 472683829, at: [-1082.5, -701.2], turn: 229.5, w: 57.6, d: 34.74, floor: 17.72, foot: 17.06, floors: 3, kind: 'house', built: 1901, joined: [false, false],
  outline: [[-1101.2, -723.1], [-1063.8, -679.3], [-1053.3, -688.4], [-1081.1, -721.2], [-1065.6, -734.9], [-1074.8, -745.4]] } as unknown as House;
const draw = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, mill, year, detail, () => year === 2026 ? 17.8 : 16.3);
  let ridge = -Infinity, faces = 0; const names = new Set<string>();
  for (const [name, g] of kit.finish()) {
    names.add(name); const p = g.getAttribute('position'); faces += p.count / 3;
    for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); if (name === 'tile') ridge = Math.max(ridge, p.getY(i)); }
  }
  return { ridge, faces, names };
};

test('the Miranda mill has the ridge of the laser today and of the old photograph in 1934, and is lighter far off', () => {
  for (const year of [1934, 2026]) {
    const [near, mid, far] = ([0, 1, 2] as const).map((d) => draw(year, d));
    for (const d of [near, mid, far]) assert.ok(Math.abs(d.ridge - (year === 1934 ? 34.9 : 34.4)) < .02);
    assert.ok(near.faces < 25000 && mid.faces < near.faces && far.faces < mid.faces / 2, `${near.faces} ${mid.faces} ${far.faces}`);
  }
  assert.ok(draw(2026, 0).names.has('blue') && !draw(1934, 0).names.has('blue'), 'the painted fields are of today');
  assert.deepEqual(openings(new MeshKit(), mill, 2026), []);
});
test('windows and doors stand at the heights read off the photographs, and no roof or wall lies across the tall ones', () => {
  const kit = new MeshKit(); buildHouse(kit, mill, 2026, 0, () => 17.8);
  const [a, b] = mill.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), along = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const glass: number[][] = [], over: string[] = [];
  for (const [name, g] of kit.finish()) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i += 3) {
      const c = [0, 1, 2].map((k) => { const x = p.getX(i + k) - mid[0], z = p.getZ(i + k) - mid[1]; return { u: x * along[0] + z * along[1], d: x * along[1] - z * along[0], y: p.getY(i + k) }; });
      const flat = c.every((q) => Math.abs(q.d) < .6); if (!flat) continue;
      if (name === 'glass') glass.push([Math.min(...c.map((q) => q.y)), Math.max(...c.map((q) => q.y)), c[0].u]);
      // the pane of the middle window in the small gable, seen straight on
      else if (name === 'tile' || name === 'white') { const s = (m: typeof c[0], n: typeof c[0]) => (n.u - m.u) * (31.98 - m.y) - (n.y - m.y) * (.25 - m.u), k = [s(c[0], c[1]), s(c[1], c[2]), s(c[2], c[0])]; if (Math.abs(c[0].d) < .02 && (k.every((v) => v > 1e-6) || k.every((v) => v < -1e-6))) over.push(name); }
    }
  }
  const tops = [...new Set(glass.map(([, y]) => y.toFixed(2)))].sort();
  for (const y of ['23.60', '28.40', '31.00', '32.06']) assert.ok(tops.includes(y), `${y} in ${tops}`);
  assert.deepEqual(over, []);
});
test('it was built in 1900-01, by the plan and the licence', () => {
  const o = readOutlines().find((h: { m: number[] }) => Math.hypot(h.m[0] + 1073, h.m[1] + 715) < 8)!;
  assert.equal(o.built, 1901); assert.equal(o.floors, 3);
});
