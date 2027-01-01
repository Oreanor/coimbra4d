import assert from 'node:assert/strict';
import test from 'node:test';
import { RIBAS_BOX, ribasGround } from '../scripts/town/ribasGround.mjs';

// The ground under Rua de Sobre Ribas against the laser of 2024 (ticket 1322). The numbers are the laser's medians on the middle of the lane.
const pace = 7.296808, at = (x: number, z: number, year: number) => {
  // the four points of the relief round a place, evened out
  const u = (x - RIBAS_BOX[0]) / pace, v = (z - RIBAS_BOX[1]) / pace, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const h = (p: number, q: number) => ribasGround(RIBAS_BOX[0] + p * pace, RIBAS_BOX[1] + q * pace, NaN, year);
  return h(i, j) * (1 - a) * (1 - b) + h(i + 1, j) * a * (1 - b) + h(i, j + 1) * (1 - a) * b + h(i + 1, j + 1) * a * b;
};

test('before the palace of Sub-Ripas the lane lies where the laser has it', () => {
  for (const [x, z, laser] of [[-224, -42, 52.36], [-222, -36, 52.43], [-221, -66, 56.61], [-223, -61, 55.53]]) { const h = at(x, z, 2026); assert.ok(Math.abs(h - laser) < 0.6, `${x}, ${z}: ${h.toFixed(2)}, the laser ${laser}`); }
});

test('the years before the lane and the land beyond it are left alone, and the later years share one ground', () => {
  assert.equal(ribasGround(-222, -47, 50, 650), 50); assert.equal(ribasGround(-260, -47, 50, 2026), 50); assert.equal(ribasGround(-222, 60, 50, 1500), 50);
  for (const year of [1570, 1777, 1934]) assert.equal(ribasGround(-219, -47, 0, year), ribasGround(-219, -47, 0, 2026));
  assert.ok(ribasGround(-219, -47, 0, 1500) > 52);
});
