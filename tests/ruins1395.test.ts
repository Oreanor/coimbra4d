import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildWall } from '../lib/town/walls.ts';
import type { House, Wall } from '../lib/town/city.ts';
// @ts-expect-error -- a script without types
import { FALLEN, remains, withRuins1395 } from '../scripts/town/ruins1395.mjs';

// Ticket 1141: the crown's list of 1395 has 21 of 24 entries of the old Jewry thrown down or bare.
const house = (seed: number, x: number, z: number, outline?: [number, number][]) => ({ seed, at: [x, z], turn: 0, w: 5, d: 8, kind: 'house', floors: 2, outline } as unknown as House);
const inside = ([x, z]: readonly number[], x0: number, x1: number, z0: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1;

test('the walls of a fallen house stay within its plot, and the door is a gap of a metre', () => {
  for (const [h, box] of [[house(1, 0, 0), [-2.5, 2.5, 0, 8]], [house(2, 0, 0, [[3, 0], [-3, 0], [-3, 9], [3, 9]]), [-3, 3, 0, 9]]] as [House, [number, number, number, number]][]) {
    const wall = remains(h, 'x') as Wall, line = wall.line, kit = new MeshKit();
    assert.ok(line.every(p => inside(p, ...box)), JSON.stringify(line));
    assert.ok(Math.abs(Math.hypot(line[0][0] - line.at(-1)![0], line[0][1] - line.at(-1)![1]) - 1) < .03);
    buildWall(kit, wall, () => 20, 0, 1395);
    let top = -Infinity, low = Infinity;
    for (const g of kit.finish().values()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i))); top = Math.max(top, p.getY(i)); low = Math.min(low, p.getY(i)); assert.ok(inside([p.getX(i), p.getZ(i)], box[0] - .02, box[1] + .02, box[2] - .02, box[3] + .02)); }
    }
    assert.ok(top > 21 && top <= 22.31 && low < 20, `${low} to ${top}`);
  }
});

test('as many houses fall in each street as the list has, the nearest to the chapel first', () => {
  const streets = FALLEN.map((f: { street: string; about: [number, number] }) => ({ id: f.street + '-1300', line: [f.about, [f.about[0] + 90, f.about[1]]] }));
  const houses = FALLEN.flatMap((f: { about: [number, number] }, k: number) => Array.from({ length: 30 }, (_, i) => house(100 * (k + 1) + i, f.about[0] + 3 * i, f.about[1] + 4)));
  const town = withRuins1395({ streets, houses, walls: [] }) as { houses: House[]; walls: Wall[] }, standing = new Set(town.houses.map(h => h.seed));
  FALLEN.forEach((f: { ruins: number; bare: number }, k: number) => {
    const fallen = Array.from({ length: 30 }, (_, i) => 100 * (k + 1) + i).filter(seed => !standing.has(seed));
    assert.deepEqual(fallen, Array.from({ length: f.ruins + f.bare }, (_, i) => 100 * (k + 1) + i));
    assert.equal(town.walls.filter(w => fallen.includes(Number(w.id.split('-').at(-1)))).length, f.ruins);
  });
  assert.throws(() => withRuins1395({ streets, houses: [], walls: [] }), /has 0 houses/);
});
