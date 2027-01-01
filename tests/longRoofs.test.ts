import test from 'node:test';
import assert from 'node:assert/strict';
import { roofProfiles } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

// Ticket 388: a free house 57 m deep had its ridge across, and its long side rose as one gable 15 m high.
const house = (w: number, d: number, more: Partial<House> = {}, seed = 272093070) =>
  ({ at: [0, 0], turn: 0, w, d, floors: 2, seed, kind: 'house', built: 1927, floor: 10, foot: 9, joined: [false, false], ...more }) as House;
const form = (h: House, year = 1934) => roofProfiles(h, year)[0].roof.form;
const seeds = Array.from({ length: 60 }, (_, i) => 1000 + i * 7919);

test('the ridge of a deep free house runs along it, a house in a row keeps its own', () => {
  for (const seed of seeds) assert.notEqual(form(house(10, 40, {}, seed)), 'eaves', `seed ${seed}`);
  const near = (h: Partial<House>, w = 10, d = 40) => seeds.filter((seed) => form(house(w, d, h, seed)) === 'eaves').length;
  assert.ok(near({ joined: [true, true] }) > 0, 'between neighbours the ridge may lie along the street');
  assert.ok(near({}, 12, 14) > 0, 'an ordinary house is not touched');
});
