import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { letters, ORATORS, PEDESTAL } from '../lib/town/monuments/letters.ts';
import { faculty } from '../lib/town/monuments/modernBlocks.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';

const it = { id: 'letters', kind: 'faculty', at: [0, 0], turn: 0, size: [65.05, 61.35, 21.5], look: {} } as unknown as Monument;
const points = (detail: Detail, year: number, build = letters, whose = it) => {
  const kit = new MeshKit();
  build(kit, whose, () => 0, detail, year);
  return [...kit.finish()].map(([material, geometry]) => {
    const p = geometry.getAttribute('position');
    return { material, at: Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]) };
  });
};
const least = (q: number[]) => q.reduce((a, b) => Math.min(a, b), Infinity), most = (q: number[]) => q.reduce((a, b) => Math.max(a, b), -Infinity);
const carved = (detail: Detail, year: number) => points(detail, year).filter((q) => q.material.startsWith('carved')).flatMap((q) => q.at);

test('four different statues stand on their pedestals at every distance and in both years', () => {
  for (const year of [1960, 2026])
    for (const detail of [0, 1, 2] as const) {
      const all = carved(detail, year), tall = ORATORS.map(([x]) => {
        const own = all.filter((p) => Math.abs(p[0] - x) < 1.2), y = own.map((p) => p[1]);
        assert.ok(own.length > 200, `${x} at ${detail}`);
        assert.ok(Math.abs(least(y) - PEDESTAL.top) < 0.02, `the plinth of ${x} lies on its pedestal`);
        assert.ok(own.every((p) => Math.abs(p[2] - PEDESTAL.out) < 0.75));
        return most(y) - PEDESTAL.foot;
      });
      // 3.3 m the young historian, 3.6 m the orator with his head up
      for (const h of tall) assert.ok(h > 3.2 && h < 3.65, String(h));
      assert.ok(new Set(tall.map((h) => h.toFixed(2))).size === 4, 'not one figure four times');
      assert.ok(all.every((p) => ORATORS.some(([x]) => Math.abs(p[0] - x) < 1.2)));
    }
});

test('the pedestals stand in the steps, whose platform reaches them', () => {
  const floor = points(0, 2026).filter((q) => q.material === 'paving').flatMap((q) => q.at);
  const level = floor.filter((p) => Math.abs(p[1] - 0.86) < 0.01).map((p) => p[2]);
  assert.ok(Math.abs(most(level) - 8.85) < 0.01);
  assert.ok(most(floor.map((p) => p[2])) > PEDESTAL.out + PEDESTAL.deep, 'the last steps pass before the pedestals');
});

test('nothing stands before the Department of Physics where no statue ever stood', () => {
  const physics = { id: 'physics', kind: 'faculty', at: [0, 0], turn: 0, size: [98.6, 98.4, 21.2], look: { roof: 'tile', eaves: 19, level: true } } as unknown as Monument;
  const all = points(0, 2026, faculty, physics).flatMap((q) => q.at), front = most(all.filter((p) => p[1] > 8 && p[1] < 14).map((p) => p[2]));
  assert.ok(!all.some((p) => p[2] > front + 1.2 && p[1] > 2 && p[1] < 6));
});
