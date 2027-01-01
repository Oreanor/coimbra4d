import assert from 'node:assert/strict';
import test from 'node:test';
import { aimAlong, type Look } from '../lib/town/aim.ts';
import type { House, Monument } from '../lib/town/city.ts';

// The eye is 30 m up in the south and looks north, over flat land at 0. North is towards smaller z.
const look = (down: number, aside = 0): Look => {
  const a = down * Math.PI / 180, b = aside * Math.PI / 180;
  return { east: 0, north: 0, fromAlt: 30, e: Math.cos(a) * Math.sin(b), n: Math.cos(a) * Math.cos(b), u: -Math.sin(a) };
};
/** front middle, size; it looks south, so that it lies north of its front */
const building = (id: string, z: number, size: [number, number, number], x = 0) => ({ id, at: [x, z], turn: 180, size, floor: 0 }) as unknown as Monument & { floor: number };
const house = { id: 'house' } as unknown as House;
type Box = { z: [number, number]; x?: [number, number]; top: number; is: House | null };
const scene = (boxes: Box[], monuments: (Monument & { floor: number })[] = []) => ({
  monuments,
  met: (x: number, z: number, y: number) => boxes.find((b) => z <= b.z[0] && z >= b.z[1] && y < b.top && (!b.x || x > b.x[0] && x < b.x[1]))?.is,
  ground: () => 0,
});

test('what the look meets first is what is touched: a house, a building, or the ground', () => {
  const church = building('church', -100, [20, 30, 20]), walls: Box = { z: [-100, -130], top: 20, is: null };
  assert.equal(aimAlong(look(10), scene([walls], [church]))?.monument, church);
  assert.equal(aimAlong(look(10), scene([{ z: [-60, -70], top: 22, is: house }, walls], [church]))?.house, house, 'a house in front of it');
  const bare = aimAlong(look(30), scene([walls], [church]))!;
  assert.ok(!bare.house && !bare.monument && Math.abs(bare.z + 30 / Math.tan(Math.PI / 6)) < 2, `the ground at ${bare.z}`);
  assert.equal(aimAlong(look(-5), scene([])), null, 'the sky');
});
test('over the low nave of a church one touches what stands behind it', () => {
  // the box is as high as its tower, the walls under this look are not
  const church = building('church', -100, [20, 30, 40]), nave: Box = { z: [-100, -130], top: 12, is: null }, behind: Box = { z: [-150, -160], top: 20, is: house };
  assert.equal(aimAlong(look(6), scene([nave, behind], [church]))?.house, house);
});
test('a garden and a court are touched by their ground, a fountain by itself, and a tower before the ranges round it', () => {
  const garden = building('garden', -40, [80, 60, 8]), fountain = building('fountain', -60, [4, 4, 6]);
  assert.equal(aimAlong(look(25), scene([], [garden]))?.monument, garden);
  assert.equal(aimAlong(look(8), scene([{ z: [-150, -160], top: 20, is: house }], [garden]))?.house, house, 'over the garden');
  assert.equal(aimAlong(look(24), scene([], [garden, fountain]))?.monument, fountain);
  const ranges = building('ranges', -80, [90, 90, 20]), tower = building('tower', -80, [6, 6, 34]), stone: Box = { z: [-80, -170], top: 20, is: null };
  assert.equal(aimAlong(look(10), scene([stone], [ranges, tower]))?.monument, tower);
  assert.equal(aimAlong(look(10, 15), scene([stone], [ranges, tower]))?.monument, ranges);
});
