import { test } from 'node:test';
import assert from 'node:assert/strict';
import { featuresOf, jambWidth, profiles, stoneGround } from '../cities/coimbra/architecture.ts';
import { houseLook } from '../lib/architecture/builders.ts';
import type { House } from '../lib/town/city.ts';

const STONE = ['rough', 'foot'];
const town = (floors: number) => Array.from({ length: 2000 }, (_, i) => ({ seed: 1000003 * (i + 1) % 2147483647, at: [-100, 0], w: 5, d: 9, turn: 0, floor: 30, floors, kind: 'house', joined: [1, 1], open: [] }) as unknown as House);
const look = (h: House, year: number) => houseLook(profiles.medieval, h, featuresOf(h, year, 'medieval'));

test('most old houses with an upper storey stand on stone, some of it under lime', () => {
  for (const year of [1395, 1500]) for (const floors of [2, 3]) {
    const all = town(floors), stone = all.filter((h) => STONE.includes(look(h, year).low!)).length / all.length, jambs = all.filter((h) => look(h, year).wide > 0);
    assert.ok(stone > 0.58 && stone < 0.66, `bare stone ${stone}`);
    assert.ok(jambs.length / all.length > 0.82 && jambs.length / all.length < 0.88, `stone ${jambs.length}`);
    for (const h of jambs) assert.ok([...STONE, 'white'].includes(look(h, year).low!), `${h.seed}: ${look(h, year).low}`);
  }
});

test('low houses, the 12th century and later slices keep their walls', () => {
  assert.equal(stoneGround({ floors: 1 }, 1395), 0.62);
  for (const year of [1185, 1570, 2026]) assert.equal(stoneGround({ floors: 3 }, year), 0.62);
  for (const h of town(2)) { assert.equal(jambWidth(h, 'medieval', 1185), 0); if (!STONE.includes(look(h, 1185).low!)) assert.equal(look(h, 1185).low, look(h, 1185).wall); }
});
