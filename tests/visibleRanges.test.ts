import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { VisibleRanges, LandRanges } from '../lib/visibleRanges.ts';

for (const bytes of [2, 4]) test(`ordered visible runs, ${bytes}-byte indices`, () => {
  const runs = new VisibleRanges(bytes, 9), geometry = new THREE.BufferGeometry();
  const drawn: number[] = [];
  const renderer = {
    getContext: () => ({ TRIANGLES: 4, UNSIGNED_SHORT: 2, UNSIGNED_INT: 4 }),
    extensions: { get: () => ({
      multiDrawElementsWEBGL(mode: number, counts: Int32Array, c: number, type: number, offsets: Int32Array, o: number, n: number) {
        assert.equal(type, bytes);
        for (let i = 0; i < n; i++) drawn.push(offsets[o + i], counts[c + i]);
      },
    }) },
    info: { update: (count: number) => assert.equal(count, 18) },
  } as unknown as THREE.WebGLRenderer;
  for (const start of [3, 9, 21, 27, 45, 48, 51]) runs.add(start, start + 3);
  runs.begin(geometry, false);
  assert.deepEqual(geometry.drawRange, { start: 3, count: 51 });
  runs.begin(geometry, true);
  assert.deepEqual(geometry.drawRange, { start: 3, count: 9 });
  runs.finish(renderer);
  assert.deepEqual(drawn, [21 * bytes, 9, 45 * bytes, 9]);
  runs.clear();
  for (let i = 0; i < 80; i++) runs.add(i * 12, i * 12 + 3);
  runs.begin(geometry, false);
  assert.equal(geometry.drawRange.count, 79 * 12 + 3);
  runs.begin(geometry, true);
  drawn.length = 0;
  renderer.info.update = count => assert.equal(count, 23 * 3 + 55 * 12 + 3);
  runs.finish(renderer);
  assert.equal(drawn.length, 48);
  assert.deepEqual(drawn.slice(-2), [24 * 12 * bytes, 55 * 12 + 3]);
  runs.clear();
  runs.begin(geometry, true);
  assert.equal(geometry.drawRange.count, 0);
});

for (const bytes of [2, 4]) test(`one extra draw skips only the largest hidden gap, ${bytes}-byte indices`, () => {
  const runs = new VisibleRanges(bytes, 9), geometry = new THREE.BufferGeometry();
  for (const start of [3, 21, 90, 93, 120]) runs.add(start, start + 3);
  runs.begin(geometry, false);
  assert.equal(runs.splitLargest(geometry, 67), false);
  assert.equal(geometry.drawRange.count, 120);
  assert.equal(runs.splitLargest(geometry, 66), true);
  assert.deepEqual(geometry.drawRange,{ start: 3, count: 21 });
  const draws: number[][] = [];
  runs.finishTail({
    getContext: () => ({ TRIANGLES: 4, UNSIGNED_SHORT: 2, UNSIGNED_INT: 4,
      drawElements: (...args: number[]) => draws.push(args) }),
    info: { update: (count: number) => assert.equal(count, 33) },
  } as unknown as THREE.WebGLRenderer);
  assert.deepEqual(draws, [[4, 33, bytes, 90 * bytes]]);
});

test('land selection follows the floating origin, relief and the two-metre margin', () => {
  const land = new LandRanges({
    boxes: new Float32Array([10, 0, 0, 11, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 5, 6]),
    ends: new Uint32Array([3 << 6, (6 << 6) | 1]),
  }, 4);
  const geometry = new THREE.BufferGeometry(), view = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4());
  const select = (x: number, relief: number) => {
    land.choose(view, new THREE.Matrix4().makeTranslation(x, 0, 0), relief).begin(geometry, true);
    return { ...geometry.drawRange };
  };
  assert.deepEqual(select(0, 1), { start: 0, count: 0 });
  assert.deepEqual(select(3, 0), { start: 3, count: 3 });
  assert.deepEqual(select(-10, 1), { start: 0, count: 3 });
  assert.deepEqual(select(-10, 1), { start: 0, count: 3 });
  const scaled = new THREE.Matrix4().makeScale(2, 1, 2).setPosition(-20, 0, 0);
  land.choose(view, scaled, 1).begin(geometry, false);
  assert.deepEqual(geometry.drawRange, { start: 0, count: 3 });
});
