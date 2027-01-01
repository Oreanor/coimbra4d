import assert from 'node:assert/strict';
import test from 'node:test';
import { seated } from '../lib/town/bandeiraFeet.ts';
import type { House } from '../lib/town/city.ts';
import type { Front } from '../lib/town/castro479.ts';

// nº 42 of the avenue (430): its heights were written down over a floor at 51.49 m.
const house = (floor: number, land?: House['land']) => ({ seed: 1006544851, at: [256.6, -183.5], turn: 36.3, w: 30, d: 18, floor, floors: 2, outline: [[268.7, -174.6], [244.5, -192.4], [233.6, -178.1], [257.8, -160.3]], land }) as unknown as House;
const front: Front = { floors: [5, 4], look: {}, rows: { 0: [[{ u: -12, half: .6, y0: 0, y1: 3, pane: 'door' }, { u: 3, half: 1, y0: 1.2, y1: 4, pane: 'plain' }, { u: 27, half: 1, y0: .2, y1: 4, pane: 'shop' }], [{ u: 3, half: .5, y0: 1, y1: 3, pane: 'plain' }]] } };

test('a front on a lower floor keeps its measured heights, and its doors go down with the floor', () => {
  assert.equal(seated(house(51.49), front), front);
  const at = seated(house(50.89), front)!, near = (a: number, b: number) => assert.ok(Math.abs(a - b) < .001, `${a} ${b}`), [door, light, shop] = at.rows[0][0]!;
  near(at.floors[0], 5.6); near(at.floors[1], 4);
  near(door.y0, 0); near(door.y1, 3.6); near(light.y0, 1.8); near(light.y1, 4.6); near(shop.y0, .2);
  assert.deepEqual(at.rows[0][1], front.rows[0][1]);
});
test('a shop window ends at a pavement that climbs over the floor, never higher than it was seen', () => {
  const shops = [.6, 5].map(rise => seated(house(50.89, [[rise, rise, rise], rise, 0, 0]), front)!.rows[0][0]![2].y0);
  assert.ok(Math.abs(shops[0] - .4) < .001 && Math.abs(shops[1] - .8) < .001, shops.join());
});
