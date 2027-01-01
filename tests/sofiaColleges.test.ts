import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { college } from '../lib/town/monuments/modernChurches.ts';
import type { Monument } from '../lib/town/city.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
function drawn(id: string, year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(); college(kit, all.find(m => m.id === id)!, () => 0, detail, year);
  return kit.finish();
}
/** The highest point over a place in the college's own frame. */
function over(parts: ReturnType<typeof drawn>, x: number, z: number) {
  let top = -Infinity;
  for (const g of parts.values()) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i += 3) {
      const [ax, az, bx, bz, cx, cz] = [p.getX(i), p.getZ(i), p.getX(i + 1), p.getZ(i + 1), p.getX(i + 2), p.getZ(i + 2)], q = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(q) < 1e-6) continue;
      const a = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / q, b = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / q;
      if (a >= 0 && b >= 0 && a + b <= 1) top = Math.max(top, a * p.getY(i) + b * p.getY(i + 1) + (1 - a - b) * p.getY(i + 2));
    }
  }
  return top;
}
const open: [string, number, [number, number][], [number, number][]][] = [
  // college, year, open to the sky, under a roof
  ['graca', 1570, [[31, -21], [-20, -20], [-20, -30]], [[31, -5], [13, -20], [0, -42]]],
  ['graca', 1934, [[31, -21], [-20, -15], [4, -30]], [[-20, -28], [5, -18], [0, -42], [47, -43]]],
  ['graca', 2026, [[31, -21], [-20, -15]], [[-20, -28], [-20, -52], [4, -30], [47, -43]]],
  ['carmo-first', 1570, [[13, -16], [-9, -18], [9, -36], [0, -51]], [[-8, -28], [0, -63]]],
  ['carmo', 1934, [[13, -16], [-9, -18], [9, -36], [0, -51]], [[-8, -28], [0, -63], [34, -63], [-13, -40], [38, -50]]],
  ['carmo', 2026, [[13, -16], [-9, -18], [9, -38.6], [0, -51], [-10, -35]], [[-8, -28], [0, -63], [-13, -40], [38, -50], [-9, -14]]],
  ['espirito-santo', 1570, [[-17, -20], [9, -18], [-5, -50]], [[-5, -18]]],
  ['espirito-santo', 1934, [[-17, -20], [9, -18], [-5, -42]], [[-5, -18], [-7, -.5], [-22, -3]]],
  ['espirito-santo', 1873, [[-17, -20], [9, -18], [-5, -42]], [[-5, -18], [-5, -50]]],
];
test('the colleges of Rua da Sofia have the courts of their surveys', () => {
  for (const [id, year, sky, roof] of open) {
    const parts = drawn(id, year, 1);
    for (const [x, z] of sky) assert.ok(over(parts, x, z) < 1, `${id} ${year}: ${x}, ${z} is roofed`);
    for (const [x, z] of roof) assert.ok(over(parts, x, z) > 6, `${id} ${year}: nothing over ${x}, ${z}`);
  }
});
test('they are whole numbers and known materials at every distance', () => {
  for (const [id, year] of open) for (const detail of [0, 1, 2] as const) {
    let n = 0;
    for (const [name, g] of drawn(id, year, detail)) {
      assert.ok(PALETTE[name as keyof typeof PALETTE], name); assert.ok(Number.isFinite(g.boundingSphere!.radius)); n += g.getAttribute('position').count / 3;
    }
    assert.ok(n < [15000, 3000, 500][detail], `${id} ${year}, detail ${detail}: ${n} triangles`);
  }
});
test('the street front of Espírito Santo stands in one plane, as measured off the photographs', () => {
  for (const year of [1934, 2026]) {
    // how far forward a wall of plaster, lime or tile stands at (x, y): the wall itself, not the stone set on it
    const parts = drawn('espirito-santo', year, 0);
    const wall = (x: number, y: number) => {
      let z = -Infinity;
      for (const [name, g] of parts) if (/^(lime|azulejo)/.test(name)) {
        const p = g.getAttribute('position');
        for (let i = 0; i < p.count; i += 3) {
          const v = [0, 1, 2].map(k => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]), [a, b, c] = v, q = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
          if (Math.abs(q) < 1e-6) continue;
          const s = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / q, t = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / q;
          if (s >= 0 && t >= 0 && s + t <= 1) z = Math.max(z, s * a[2] + t * b[2] + (1 - s - t) * c[2]);
        }
      }
      return z;
    };
    for (const [x, y] of [[-13.5, 4.6], [-13.5, 9.5], [-22, 13.6], [-9, 9], [0, 9], [15, 9]]) assert.ok(Math.abs(wall(x, y)) < .05, `${year}: the wall at ${x}, ${y} stands at ${wall(x, y)}`);
    // the end windows of the arcade: open above their sill, wall below it; the door beside them goes to the ground
    for (const [x, y, open] of [[-12.35, 1.6, true], [-12.35, .5, false], [-14.7, .5, true], [-31.65, .5, year === 2026]] as const) assert.equal(wall(x, y) < -.1, open, `${year}: ${x}, ${y}`);
  }
});
