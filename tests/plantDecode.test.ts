import test from 'node:test';
import assert from 'node:assert/strict';
import { readPlants } from '../lib/plantData.ts';

test('plant columns respect sliced files and own their decoded data', () => {
  const raw = Uint8Array.of(1, 0, 0, 10, 236, 255, 30, 0, 196, 9, 7, 127, 0, 255);
  for (const offset of [0, 1, 2, 4]) {
    const bytes = new Uint8Array(raw.length + offset + 3).fill(255);
    bytes.set(raw, offset);
    const view = bytes.subarray(offset, offset + raw.length);
    assert.throws(() => readPlants(view.subarray(0, -1)), /plants:/);
    const result = readPlants(view);
    bytes.fill(0);
    assert.deepEqual(result, {
      count: 1, x: Float32Array.of(-2), y: Float32Array.of(3), h: Float32Array.of(0),
      kind: Uint8Array.of(7), size: Float32Array.of(1), turn: Float32Array.of(0), tone: Float32Array.of(1),
    });
  }
});
