import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { generalLibrary } from '../lib/town/monuments/generalLibrary.ts';
import { GROUPS, PLATE } from '../lib/town/monuments/libraryCarving.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';

const it = { id: 'general-library', kind: 'faculty', at: [0, 0], turn: 0, size: [49.6, 64.1, 20.9], look: { roof: 'rim', eaves: 19.8 } } as unknown as Monument;
type P = [number, number, number];
const drawn = (detail: Detail, year = 2026, whose = it) => {
  const kit = new MeshKit();
  generalLibrary(kit, whose, () => 0, detail, year);
  return [...kit.finish()].map(([material, geometry]) => {
    const p = geometry.getAttribute('position');
    return { material, at: Array.from({ length: p.count }, (_, i): P => [p.getX(i), p.getY(i), p.getZ(i)]) };
  });
};
const least = (q: number[]) => q.reduce((a, b) => Math.min(a, b), Infinity), most = (q: number[]) => q.reduce((a, b) => Math.max(a, b), -Infinity);
const carved = (detail: Detail, year = 2026) => drawn(detail, year).filter((q) => q.material.startsWith('carved')).flatMap((q) => q.at);

test('two groups of three, 3.5 m high, stand on their own pedestals at every distance and in both years', () => {
  for (const year of [1960, 2026])
    for (const detail of [0, 1, 2] as const) {
      const all = carved(detail, year);
      for (const { x, half, deep, plinth, block } of GROUPS) {
        const own = all.filter((p) => Math.abs(p[0] - x) < 2), y = own.map((p) => p[1]), tall = most(y) - plinth[3];
        assert.ok(own.length > 600, `${x} at ${detail}`);
        assert.ok(Math.abs(least(y) - plinth[3]) < 0.03, 'the one in front stands on the plinth');
        assert.ok(tall > 3.6 && tall < 3.9, `${tall} m high`); // the contract: 3.5 m, the block under the two at the back comes to it
        assert.ok(own.every((p) => p[2] > -0.02 && p[2] < deep && Math.abs(p[0] - x) < half + 0.35), 'nothing in the wall, nothing far over the edge');
        // heads: one in the middle in front, two higher behind it
        const top = own.filter((p) => p[1] > block[3] + 2.6);
        for (const side of [-1, 1]) assert.ok(top.some((p) => (p[0] - x) * side > 0.35), 'a head on each side');
      }
    }
});

test('the two groups are not one group twice', () => {
  const all = carved(0), [a, b] = GROUPS.map(({ x }) => all.filter((p) => Math.abs(p[0] - x) < 2));
  assert.notEqual(a.length, b.length);
});

test('six different reliefs are sunk into the slabs beside the doors, none of them through the wall', () => {
  for (const detail of [0, 1] as const) {
    const all = carved(detail), sizes = new Set<number>();
    for (const u of [-14.04, -10.53, -7.02, 7.02, 10.53, 14.04]) {
      const own = all.filter((p) => Math.abs(p[0] - u) <= PLATE.half + 0.001 && p[1] > PLATE.foot - 0.001 && p[1] < PLATE.foot + PLATE.tall + 0.001), z = own.map((p) => p[2]);
      assert.ok(own.length > (detail ? 900 : 20000), `${u}: ${own.length}`);
      assert.ok(least(z) > -0.3 && most(z) < -0.18 + 0.03, `${least(z)} … ${most(z)}`);
      sizes.add(Math.round(own.reduce((n, p) => n + p[1] * (p[2] + 1), 0)));
    }
    assert.equal(sizes.size, 6);
  }
});

test('without its statues the front still has the reliefs', () => {
  const bare = drawn(0, 2026, { ...it, look: { ...it.look, statues: false } } as Monument).filter((q) => q.material.startsWith('carved')).flatMap((q) => q.at);
  assert.ok(bare.length > 100000 && bare.every((p) => Math.abs(p[0]) < 16));
});
