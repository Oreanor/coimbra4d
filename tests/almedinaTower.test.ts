import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildWall } from '../lib/town/walls.ts';
import { readCity } from '../scripts/town/bake.mjs';

// The tower of Almedina: the plan of 1943 with its scale (gaps1-129), OpenStreetMap's outline, the laser survey of 2024.
const wall = readCity().walls.find((w: { gates: { id: string }[] }) => w.gates.some((g) => g.id === 'almedina'));
const O = [-0.39, -0.921], C = [-258.3, 27.85];
/** Points of the tower about its own middle: along its front, along its way, height. */
function points(year: number, low: number, high: number) {
  const kit = new MeshKit(), out: number[][] = [];
  buildWall(kit, wall, () => 31, 0, year);
  for (const g of kit.finish().values()) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) - C[0], z = p.getZ(i) - C[1], y = p.getY(i);
      if (y > low && y < high && Math.hypot(x, z) < 11) out.push([x * -O[1] + z * O[0], x * O[0] + z * O[1], y]);
    }
  }
  return out;
}
const span = (list: number[][], i: number) => Math.max(...list.map((p) => p[i])) - Math.min(...list.map((p) => p[i]));

test('the tower of Almedina has the size of the plan of 1943 and the heights of the laser survey', () => {
  // between the belt and the eaves only the walls and their thin mouldings
  const walls = points(2026, 50.4, 51.6);
  assert.ok(Math.abs(span(walls, 0) - 12.5) < 0.6, `wide ${span(walls, 0).toFixed(2)}`);
  assert.ok(Math.abs(span(walls, 1) - 12.8) < 0.6, `deep ${span(walls, 1).toFixed(2)}`);
  const top = Math.max(...points(2026, 40, 70).filter((p) => Math.hypot(p[0], p[1]) < 1.5).map((p) => p[2]));
  assert.ok(Math.abs(top - 57.2) < 0.5, `top ${top.toFixed(2)}`);
});

test('the round-headed door over the stairs is at its height only once the stairs were built', () => {
  // the landing before the door: 43 m, on the south side (away from the front)
  const landing = (year: number) => points(year, 42.9, 43.1).filter((p) => p[1] < -6.6).length;
  assert.ok(landing(2026) > 0); assert.ok(landing(1777) > 0); assert.equal(landing(1570), 0);
});
