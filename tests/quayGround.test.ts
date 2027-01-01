import assert from 'node:assert/strict';
import test from 'node:test';
import { QUAY_BOX, quayGround } from '../scripts/town/quayGround.mjs';

// The yards and the walk by the Mondego lie at 20-21.6 m in the laser survey of 2024; the relief of the world had a ridge of 24 m there.
test('the ground by the quay is that of the laser, level along the busway, and the relief stays elsewhere', () => {
  for (const [x, z] of [[-620, -23], [-608, -10], [-596, 4], [-584, 18], [-572, 31], [-559, 44]]) {
    const h = quayGround(x, z, 24); assert.ok(h > 20 && h < 22, `${x},${z}: ${h}`);
  }
  const [west, north, east, south] = QUAY_BOX;
  for (const [x, z] of [[west - 20, north], [east + 20, south], [-700, 60], [0, 0]]) assert.equal(quayGround(x, z, 7), 7);
});
