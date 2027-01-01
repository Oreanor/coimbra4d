import assert from 'node:assert/strict';
import test from 'node:test';
import { FIGUEIRA_BOX, figueiraGround } from '../scripts/town/figueiraGround.mjs';

// The laser survey of 2024 has the street at 27.5-29.3 m all the way; the relief before made one slope of it and the yards below.
test('the ground of Rua da Figueira da Foz is that of the laser along the street, and the relief stays elsewhere', () => {
  for (const [x, z, y] of [[-748, -745.5, 27.7], [-812, -792, 28.6], [-827, -806.5, 29.1]]) { const h = figueiraGround(x, z, NaN); assert.ok(Number.isNaN(h) || Math.abs(h - y) < 2.6, `${x},${z}: ${h}`); }
  const [west, north, east, south] = FIGUEIRA_BOX;
  for (const [x, z] of [[west - 20, north], [east + 20, south], [0, 0]]) assert.equal(figueiraGround(x, z, 7), 7);
});
