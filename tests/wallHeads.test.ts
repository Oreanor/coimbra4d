import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import type { P, RoofPlane } from '../lib/town/city.ts';
import { eavesRun, wallHeads } from '../lib/town/wallHeads.ts';

// Ten metres square, the walls 8 m high. The roof falls from the street (z = 0) to the yard (z = 10).
const ring: P[] = [[0, 0], [10, 0], [10, 10], [0, 10]], v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const falling: RoofPlane[] = [[0, -0.1, 8.02]];
const area = (pieces: THREE.Vector3[][]) => pieces.reduce((sum, p) => sum + p.slice(2).reduce((s, c, i) => s + p[i + 1].clone().sub(p[0]).cross(c.clone().sub(p[0])).length() / 2, 0), 0);

test('a roof above the walls leaves them alone', () => {
  assert.equal(wallHeads(ring, [[0, 0, 8.5]], undefined, 0, 8, 3), undefined);
  assert.equal(wallHeads(ring, [[0, 0, 7.98]], undefined, 0, 8, 3), undefined, 'a few centimetres are the thickness of the tiles');
});

test('the yard wall comes down with its storeys and the side walls are cut along the slope', () => {
  const heads = wallHeads(ring, falling, undefined, 0, 8, 2)!;
  assert.deepEqual([...heads.low.keys()].sort(), [1, 2, 3], 'the street front keeps its height');
  assert.ok(Math.abs(heads.drop.get(2)! - 0.98) < 1e-6);
  assert.ok(!heads.drop.has(1) && !heads.drop.has(3));
  assert.ok(Math.abs(heads.over(5, 5) - 7.52) < 1e-6);
});

test('storeys are not pressed below the height of a room', () => {
  const heads = wallHeads(ring, falling, undefined, 0, 8, 3)!;
  assert.ok(heads.low.has(2) && !heads.drop.has(2));
});

test('a wall with a parapet keeps its height and tells how low the roof is behind it', () => {
  const heads = wallHeads(ring, falling, undefined, 0, 8, 3, (side) => side === 2)!;
  assert.ok(!heads.low.has(2) && !heads.drop.has(2));
  assert.ok(Math.abs(heads.behind.get(2)! - 7.02) < 1e-6);
});

test('only what is under the roof is left of a wall', () => {
  const { trim } = wallHeads(ring, falling, undefined, 0, 8, 3)!, a = v(10, 0, 0), b = v(10, 0, 10), c = v(10, 8, 10), d = v(10, 8, 0);
  assert.equal(trim(a, b, v(10, 5, 5)), null, 'a face wholly under the roof is not touched');
  const left = [trim(a, b, c), trim(a, c, d)].map((p) => area(p!)).reduce((p, q) => p + q);
  // 8 m at the street down to 7.02 m at the yard; the slope reaches the head of the wall 0.2 m from the street
  assert.ok(Math.abs(left - (80 - 9.8 * 0.98 / 2)) < 1e-3, `${left}`);
  assert.deepEqual(trim(v(10, 8, 9), v(10, 8, 10), v(10, 9, 10)), []);
});

test('two roofs side by side leave the wall under either of them', () => {
  // a low roof to the west, a high one to the east, each held by its own planes
  const heads = wallHeads(ring, [[0, 0, 6], [-4, 0, 26], [0, 0, 9], [4, 0, -11]], [[0, 1], [2, 3]], 0, 8, 2)!, { over, trim } = heads;
  assert.ok(Math.abs(over(1, 5) - 6) < 1e-6 && Math.abs(over(9, 5) - 9) < 1e-6);
  const kept = [trim(v(0, 0, 0), v(10, 0, 0), v(10, 8, 0)), trim(v(0, 0, 0), v(10, 8, 0), v(0, 8, 0))].map((p) => p ? area(p) : 40).reduce((p, q) => p + q);
  assert.ok(kept < 80 - 2 * 4 && kept > 80 - 2 * 6, `${kept}`);
});

test('the cornice follows a gentle slope and does not climb a gable', () => {
  assert.deepEqual(eavesRun([[0, 7.5], [1, 8.5]], 10, 8).map((r) => [r.a, r.b, r.from, r.to]), [[-5, 0, 7.5, 8], [0, 5, 8, 8]]);
  assert.deepEqual(eavesRun([[0, 5], [0.5, 8], [1, 5]], 10, 8), []);
});
