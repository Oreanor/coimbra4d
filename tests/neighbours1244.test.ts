import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cityIn, type City, type House } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { openSides, setHouses } from '../scripts/town/plots.mjs';

// Ticket 1244: a house without an outline of its own was walked the other way round, looked for its neighbours inside itself and found none.
type P = [number, number];
const ground = (x: number, z: number) => 30 + 0.04 * x - 0.11 * z, HOUSE = { w: 6, d: 9 };
/** A street along x with houses to its south (+z), their fronts to the north: three in a row at 20, 26 and 32, one by itself at 60. `outline`: none, or its corners from either end of the front. */
function town(outline?: 'left' | 'right') {
  const street = { id: 'test-street', from: 1500, trust: 'known', source: 'test', kind: 'street', width: 6, line: [[0, 0], [80, 0]] }, quarters = [[16.9, 35.1], [56.9, 63.1]].map(([a, b], i) => ({ id: 'test-' + i, from: 1500, trust: 'known', source: 'test', kind: 'town', built: 1, floors: [3, 3], plot: [5, 9], outline: [[a, 1], [b, 1], [b, 13], [a, 13]] })); // (no ground beside them for another)
  const plan = (x: number): P[] => { const row: P[] = [[x + 3, 3.2], [x - 3, 3.2], [x - 3, 12.2], [x + 3, 12.2]]; return outline === 'right' ? row : [row[1], row[0], row[3], row[2]]; };
  const later = [20, 26, 32, 60].map((x, i) => ({ seed: 500 + i * 7, at: [x, 3.2], turn: 0, ...HOUSE, floors: 3, kind: 'house', floor: 0, foot: 0, ...(outline ? { outline: plan(x) } : {}) })) as unknown as House[];
  const city = cityIn(readCity() as City, 1570), houses = setHouses({ ...city, streets: [street], quarters, monuments: [], walls: [] } as unknown as City, 1570, ground, [], null, { year: 1660, streets: [], houses: later }) as House[];
  return [500, 507, 514, 521].map((seed) => houses.find((h) => h.seed === seed)!);
}
// a house that looks north has its left hand, seen from the street, to the east
const EAST = 0, WEST = 1;

for (const outline of [undefined, 'left', 'right'] as const) test(`the neighbours are seen on the right side: ${outline ?? 'no'} outline`, () => {
  const [first, middle, last, alone] = town(outline); assert.ok(first && middle && last && alone, 'all four stand');
  assert.deepEqual(middle.joined, [true, true]);
  assert.equal(first.joined![0] !== first.joined![1], true); assert.equal(last.joined![0] !== last.joined![1], true); assert.notDeepEqual(first.joined, last.joined);
  const side = first.joined![EAST] ? 'east' : 'west'; assert.equal(side, 'east', 'the first of the row has its neighbour to the east');
  assert.equal(last.joined![WEST], true);
  assert.equal(middle.floors, 3, 'a narrow house in a row keeps its storeys');
});

test('what the drawing makes of it: no window on a shared wall', () => {
  for (const outline of [undefined, 'right'] as const) for (const h of town(outline).slice(0, 3)) {
    const sides = openings(new MeshKit(), h, 1570);
    for (const [k, face] of [[0, 'left'], [1, 'right']] as const) if (h.joined![k]) assert.equal(sides.filter((s) => s.face === face).flatMap((s) => s.floors.flat()).length, 0, `${h.seed} ${face}`);
  }
});

test('open sides are found whichever way the corners go round', () => {
  // free to a street on the east only: what stands in the west is somebody else's
  const STREET = 1, HOUSE = 5, grid = { at: (x: number) => x > 3.2 ? STREET : HOUSE, whose: (x: number) => x > -3 ? 1 : 9 }, ring: P[] = [[3, 0], [-3, 0], [-3, 9], [3, 9]], other: P[] = [ring[1], ring[0], ring[3], ring[2]];
  const first = openSides(ring, 0, grid as never, 1), second = openSides(other, 0, grid as never, 1), edge = (r: P[], k: number) => (r[k][0] + r[(k + 1) % 4][0]) / 2;
  for (const [r, open] of [[ring, first], [other, second]] as const) assert.deepEqual(open.map((o) => edge(r, typeof o === 'number' ? o : o[0])), [3]);
});

test('the floor goes by the street before the door, not by the ground behind the front wall', () => {
  const plain = town(), traced = town('right'); plain.forEach((h, i) => assert.ok(Math.abs(h.floor - traced[i].floor) < 0.011, `${h.seed}: ${h.floor}, ${traced[i].floor}`));
  plain.forEach((h, i) => assert.deepEqual(h.land, traced[i].land, `${h.seed}: the land round it`));
});
