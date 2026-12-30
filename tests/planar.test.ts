import assert from 'node:assert/strict';
import test from 'node:test';
import {
  boxOf, circleHitsPolygon, inEvenOdd, inPolygon, inRing, polygonPenetrationDepth,
  scanRing, segmentDistanceSquared,
} from '../src/geometry/planar.ts';
import { WaterCollisionController } from '../src/game/WaterCollisionController.ts';
import { offsetPosition, type Position } from '../src/game/VehicleController.ts';
import { inTilePolygon, inTileRing } from '../src/world3d/tiles/plane.ts';

const square = (a: number, b: number): Position[] => [[a, a], [b, a], [b, b], [a, b]];

test('raw tile points and projected pairs agree on boundaries and holes', () => {
  const rings = [square(-4, 4), square(-2, 2)];
  const tile = rings.map(ring => ring.map(([x, y]) => ({ x, y })));
  for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) {
    assert.equal(inTileRing(x, y, tile[0]), inRing(x, y, rings[0]));
    assert.equal(inTilePolygon(x, y, tile), inPolygon([x, y], rings));
  }
});

test('a polygon excludes every hole, while even-odd water can contain islands and separate pools', () => {
  const rings = [square(0, 10), square(2, 8), square(4, 6), square(12, 14)];
  assert.equal(inPolygon([1, 1], rings), true);
  assert.equal(inPolygon([3, 3], rings), false);
  for (const x of [5, 13]) {
    assert.equal(inPolygon([x, x], rings), false);
    assert.equal(inEvenOdd(x, x, rings), true);
  }
  assert.equal(inPolygon([0, 0], []), false);
  assert.equal(inEvenOdd(3, 3, rings), false);
});

test('scan rows and individual probes agree on concave outlines, corners and horizontal edges', () => {
  const shape: Position[] = [[-4, 0], [4, 0], [4, 4], [2, 4], [0, 2], [-2, 4], [-4, 4], [-4, 0]];
  assert.deepEqual(boxOf(shape, 1), [-5, -1, 5, 5]);
  const hits: number[] = [];
  for (const ring of [shape, [...shape].reverse()]) {
    for (const z of [0, 1, 2, 3, 4, 5]) {
      scanRing(ring, z, hits);
      if (z === 3) assert.deepEqual(hits, [-4, -1, 1, 4]);
      if (z >= 4) assert.deepEqual(hits, []);
      for (let x = -5; x <= 5; x += 0.5) {
        const filled = hits.some((a, i) => i % 2 === 0 && x >= a && x < hits[i + 1]);
        assert.equal(filled, inRing(x, z, ring), `x=${x}, z=${z}`);
      }
    }
  }
});

test('a tangent circle makes contact without penetration, including inside a courtyard', () => {
  const rings = [square(0, 10), square(2, 8)];
  assert.equal(segmentDistanceSquared([3, 4], [0, 0], [0, 0]), 25);
  assert.equal(segmentDistanceSquared([3, 4], [0, 0], [2, 0]), 17);
  for (const point of [[-1, 5], [3, 5]] as const) {
    assert.equal(circleHitsPolygon(point, 1, rings), true);
    assert.equal(polygonPenetrationDepth(point, 1, rings), 0);
    assert.equal(polygonPenetrationDepth(point, 1.5, rings), 0.5);
  }
  assert.equal(polygonPenetrationDepth([1, 5], 1, rings), 2);
  assert.equal(polygonPenetrationDepth([1, 5], 1, []), 0);
});

test('moving the water cache updates the longitude scale and the bridge together', () => {
  const water = new WaterCollisionController();
  for (const origin of [[0, 0], [-8, 60]] as Position[]) {
    const at = (x: number, z: number) => offsetPosition(origin, x, z);
    const bank = square(-20, 20).map(([x, z]) => at(x, z));
    water.update(origin, [[bank]], [{ line: [at(-25, 0), at(25, 0)], half: 3 }]);
    assert.equal(water.covers(at(18, 0)), true);
    assert.equal(water.covers(at(18, 0), true), false);
    assert.equal(water.covers(at(18, 5), true), true);
    assert.equal(water.covers(at(22, 0)), false);
    assert.ok(Math.abs(water.depthAt(at(10, 0))! - 1.5) < 1e-6);
    assert.equal(water.resolve(at(25, 8), at(16, 8), 0).stopped, true);
    assert.equal(water.resolve(at(16, 8), at(25, 8), 0).stopped, false);
  }
});
