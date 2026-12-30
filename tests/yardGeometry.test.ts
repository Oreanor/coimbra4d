import assert from 'node:assert/strict';
import test from 'node:test';
import type { P, Town } from '../lib/town/city.ts';
import { gridVisitor, plotGrid, quarterGrid } from '../lib/town/yardGeometry.ts';
import { inRing, segmentDistanceSquared } from '../src/geometry/planar.ts';

test('district rows keep concavities, half-open boundaries and the last overlapping owner', () => {
  const quarters: NonNullable<Town['quarters']> = [
    { id: 'a', kind: 'town', built: 1, outline: [[-16, -16], [24, -16], [24, 24], [0, 0], [-16, 24]] },
    { id: 'b', kind: 'loose', built: 0.3, outline: [[-8, -8], [0, -8], [0, 8], [-8, 8]] },
    { id: 'c', kind: 'farms', built: 0, outline: [[-16, -16], [24, -16], [24, 24]] },
  ];
  const { quarterAt, townAt } = quarterGrid(quarters, -32, -32, 96, 96);
  for (let z = -32; z <= 64; z += 8) for (let x = -32; x <= 64; x += 8) {
    const expected = quarters.findLast(q => q.kind !== 'farms' && inRing(x, z, q.outline));
    assert.equal(quarterAt(x, z), expected, `owner at ${x}, ${z}`);
  }
  assert.equal(townAt(64, 64), null);
  assert.ok(townAt(0, 0)! > 0);
});

test('nearest walls agree with an exhaustive search, including equal distances and repeated vertices', () => {
  const grid = { wide: 19, high: 13, cell: 1, x0: -9.5, z0: -6.5 };
  const over = gridVisitor(grid);
  const left: P[] = [[-6, -2], [-2, -2], [-2, 2], [-6, 2]];
  const right: P[] = [[2, -2], [6, -2], [6, -2], [6, 2], [2, 2]];
  const { wall, whose } = plotGrid([
    { at: [-4, -2], turn: 0, w: 4, d: 4 },
    { at: [4, -2], turn: 0, w: 4, d: 4, ring: right },
  ], grid.wide * grid.high, 24, over);
  const distance = (x: number, z: number, ring: P[]) => inRing(x, z, ring) ? 0 :
    Math.sqrt(Math.min(...ring.map((p, i) => segmentDistanceSquared([x, z], p, ring[(i + 1) % ring.length]))));
  for (let k = 0; k < wall.length; k++) {
    const x = k % grid.wide - 9, z = Math.floor(k / grid.wide) - 6;
    const a = distance(x, z, left), b = distance(x, z, right);
    // Each accepted wall is stored in the Float32 chart before the next
    // candidate is compared. At x=0, z=0 the exact tie stays with the first.
    assert.equal(whose[k], b < Math.fround(a) ? 1 : 0, `owner at ${x}, ${z}`);
    assert.equal(wall[k], Math.fround(Math.min(a, b)), `distance at ${x}, ${z}`);
  }
});
