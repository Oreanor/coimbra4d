import assert from 'node:assert/strict';
import test from 'node:test';
import { SOFIA_BOX, SOFIA_FROM, sofiaGround } from '../scripts/town/sofiaGround.mjs';
import { onFloor } from '../lib/town/sameFloor.ts';

// The ground under Rua da Sofia against the laser of 2024 (ticket 1323). The numbers are the laser's medians on the middle of the street.
const pace = 7.296808, at = (x: number, z: number) => {
  // the four points of the relief round a place, evened out
  const u = (x - SOFIA_BOX[0]) / pace, v = (z - SOFIA_BOX[1]) / pace, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const h = (p: number, q: number) => sofiaGround(SOFIA_BOX[0] + p * pace, SOFIA_BOX[1] + q * pace, NaN);
  return h(i, j) * (1 - a) * (1 - b) + h(i + 1, j) * a * (1 - b) + h(i, j + 1) * (1 - a) * b + h(i + 1, j + 1) * a * b;
};

test('by the churches of Graça and Carmo the street lies where the laser has it', () => {
  for (const [x, z, laser] of [[-452, -474, 21.17], [-441, -460, 21.13], [-407, -410, 20.88], [-394, -390, 20.93]]) { const h = at(x, z); assert.ok(Math.abs(h - laser) < 0.3, `${x}, ${z}: ${h.toFixed(2)}, the laser ${laser}`); }
});

test('the land beyond the street is left alone', () => {
  assert.equal(SOFIA_FROM, 1873);
  for (const [x, z] of [[-600, -500], [-500, -400], [-320, -500], [-280, -250]]) assert.equal(sofiaGround(x, z, 50), 50);
});

test('the houses that go up with the pavement are still known by their floors, before the next bake and after it', () => {
  for (const [seed, was, is] of [[581553514, 20.76, 21.05], [1928315554, 19.55, 19.9], [2123424574, 20.68, 20.98]]) for (const floor of [was, is]) assert.ok(onFloor({ seed, floor }, was), `${seed} ${floor}`);
});
