import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cityIn, type City, type House } from '../lib/town/city.ts';
import { featuresOf } from '../cities/coimbra/architecture.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { setHouses } from '../scripts/town/plots.mjs';

// Ticket 1135: in the 1530s the town ordered the houses of Rua da Sofia two storeys over the ground floor, with fronts of stone and lime (Trindade 2004, PDF 21).
const LINE = [[-559.9, -631.8], [-315, -275.7]], off = ([x, z]: readonly number[]) => { const [[ax, az], [bx, bz]] = LINE, l = Math.hypot(bx - ax, bz - az); return Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l; };
/** Houses of two storeys in the years after, m along the street and off it: narrow ones, each by itself. */
const LATER = [60, 120, 180, 240, 300].flatMap((along, i) => [[along, 6.3, 11 + i], [along + 30, -6.3, 31 + i]]);
const ground = (x: number, z: number) => 30 + 0.01 * x - 0.013 * z;
/** The street alone, with the houses of LATER in the year after. */
function street(year: number, ordered: boolean) {
  const city = cityIn(readCity() as City, year), [[ax, az], [bx, bz]] = LINE, l = Math.hypot(bx - ax, bz - az), u = [(bx - ax) / l, (bz - az) / l], n = [-u[1], u[0]];
  const house = (along: number, far: number, seed: number) => ({ seed, at: [ax + u[0] * along + n[0] * far, az + u[1] * along + n[1] * far], turn: Math.atan2(-n[0] * far, n[1] * far) * 180 / Math.PI, w: 5, d: 9, floors: 2, kind: 'house', floor: 0, foot: 0 }) as unknown as House;
  return setHouses({ ...city, streets: city.streets.filter((s) => s.id.startsWith('rua-da-sofia')), monuments: [], walls: [],
    quarters: city.quarters.filter((q) => q.id.startsWith('sofia')).map((q) => ordered ? q : { ...q, ordered: undefined }) }, year, ground, [], null, { year: year + 100, streets: [], houses: LATER.map(([along, far, seed]) => house(along, far, seed)) }) as House[];
}

for (const year of [1570, 1660]) test(`${year}: no house on the line of the street is lower than the order`, () => {
  const on = street(year, true).filter((h) => off(h.at) < 7.25);
  assert.ok(on.length > 8, `${on.length} houses`);
  assert.deepEqual(on.filter((h) => h.floors < 3).map((h) => [h.seed, h.floors]), []);
  assert.ok(on.some((h) => LATER.some(([, , seed]) => seed === h.seed)), 'houses known from later are among them');
  assert.ok(street(year, false).some((h) => off(h.at) < 7.25 && h.floors < 3), 'without the order some are lower');
});

// Ticket 1258: nothing tells of a storey lost by 1777, so a house there has three still, unless it is lower in the years after.
test('1777: a house on the line of the street keeps three storeys, one known to be lower later does not gain any', () => {
  const on = street(1777, true).filter((h) => off(h.at) < 7.25), known = (h: House) => LATER.some(([, , seed]) => seed === h.seed);
  assert.ok(on.filter(known).length > 3 && on.filter(known).every((h) => h.floors === 2), 'those of two storeys later');
  assert.ok(on.filter((h) => !known(h)).length > 3); assert.deepEqual(on.filter((h) => !known(h) && h.floors < 3), []);
  assert.ok(street(1777, false).some((h) => off(h.at) < 7.25 && !known(h) && h.floors < 3), 'without the rule some are lower');
});

test('its fronts are of stone while the order stands', () => {
  const at = (x: number, z: number, seed: number) => ({ seed, at: [x, z], turn: 0, w: 4.5, d: 9, floors: 3, kind: 'house', floor: 20, foot: 20 }) as unknown as House, seeds = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);
  assert.equal(seeds.filter((s) => featuresOf(at(-431.8, -457.3, s), 1570, 'town' as never).timber).length, 0);
  assert.ok(seeds.filter((s) => featuresOf(at(-250, -150, s), 1570, 'town' as never).timber).length > 5);
});
