import test from 'node:test';
import assert from 'node:assert/strict';
import type { House } from '../lib/town/city.ts';
import { borgesYard, yardBeside } from '../lib/town/borgesYard.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The yard behind 2780, Rua Ferreira Borges (sites/coimbra-timeline/dossiers/today/ferreira-borges, ticket 1094).
const house = { seed: 331883425, outline: [[-294, 128.8], [-295.4, 140.2], [-281.7, 142.5], [-279.9, 132.5]] } as unknown as House;
type Tri = { name: string; p: number[][] };
const drawn = (year: number, detail: 0 | 1 | 2, h = house) => {
  const kit = new MeshKit(), out: Tri[] = []; borgesYard(kit, h, year, () => 32, detail);
  for (const [name, g] of kit.finish()) { const p = (g.index ? g.toNonIndexed() : g).getAttribute('position'); for (let i = 0; i < p.count; i += 3) out.push({ name, p: [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]) }); }
  return out;
};
/** The highest roof over a place. */
const over = (tris: Tri[], x: number, z: number) => {
  let best = [-Infinity, ''] as [number, string];
  for (const { name, p: [a, b, c] } of tris) {
    const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-9) continue;
    const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d;
    if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
    const y = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]); if (y > best[0]) best = [y, name];
  }
  return best;
};

test('the roofs of the yard stand as the laser has them, at every distance', () => {
  for (const detail of [0, 1, 2] as const) {
    const tris = drawn(2026, detail);
    assert.ok(tris.length > 0 && tris.length < 400); assert.deepEqual([...new Set(tris.map((t) => t.name))].filter((n) => !(n in PALETTE)), []);
    for (const [x, z, y] of [[-281.5, 128.5, 38.1], [-276.5, 130.5, 37.5], [-273.5, 128.5, 38.4], [-275.7, 138.5, 34.8], [-279.5, 141.5, 38], [-273.8, 137.5, 39.3], [-274.5, 140.5, 40.1], [-275, 143.5, 39.4]])
      assert.ok(Math.abs(over(tris, x, z)[0] - y) < .35, `${detail} ${x},${z}: ${over(tris, x, z)}`);
  }
});

test('the yard is of 2026 only, and of that plot only', () => {
  assert.equal(drawn(1934, 0).length, 0);
  assert.equal(drawn(2026, 0, { ...house, outline: [[0, 0], [1, 0], [1, 1]] } as unknown as House).length, 0);
  assert.equal(yardBeside({ ...house, seed: 1 } as House).length, 0); assert.equal(yardBeside(house).length, 3);
});
