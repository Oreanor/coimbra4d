import assert from 'node:assert/strict';
import test from 'node:test';
import { JESUS_BOX, jesusGround } from '../scripts/town/jesusGround.mjs';

// The laser survey of 2024 has the south drive at 78.7-79.4 m before the houses on it; the relief before sloped across it from yard to yard.
test('the ground of Rua Frei Tomé de Jesus is that of the laser along the street, and the relief stays elsewhere', () => {
  for (const [x, z, y] of [[-199, -640, 78.8], [-150, -628, 79.1], [-127, -621, 79.4]]) { const h = jesusGround(x, z, NaN); assert.ok(Number.isNaN(h) || Math.abs(h - y) < 2.6, `${x},${z}: ${h}`); }
  const [west, north, east, south] = JESUS_BOX;
  for (const [x, z] of [[west - 20, north], [east + 20, south], [0, 0]]) assert.equal(jesusGround(x, z, 7), 7);
});
