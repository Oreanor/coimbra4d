import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { existsSync, readFileSync } from 'node:fs';
import type { House, Street, Town } from '../lib/town/city.ts';
import { GROWS, REACH, handedYards, inLand, pavedOf, yardsOf, type Yards } from '../lib/town/yards.ts';
import { YEARS } from '../lib/town/years.ts';

// The ground between the houses (lib/town/yards.ts): what the rule must keep to in any year.

const at = (y: Yards, x: number, z: number) => { const i = Math.floor((x - y.x0) / y.cell), j = Math.floor((z - y.z0) / y.cell), k = (j * y.wide + i) * 4; assert.ok(i >= 0 && j >= 0 && i < y.wide && j < y.high, `${x}, ${z} is off the chart`); return { bare: y.data[k] / 255, what: y.data[k + 1] / 255, edge: (y.data[k + 2] - 128) / 16, rows: y.data[k + 3] >> 2, grows: GROWS[y.data[k + 3] & 3] }; };
const house = (id: number, x: number, z: number, turn = 180): House => ({ id, at: [x, z], turn, w: 7, d: 9, floors: 2, kind: 'house', wall: 'limewash', roof: 'gable', seed: id * 7919 + 13, level: 0 }) as unknown as House;
const lane: Street = { id: 'lane', kind: 'lane', width: 5, line: [[-60, 0], [60, 0]] } as unknown as Street;
/** a row of houses on both sides of a lane, and one far from any */
const row = (year: number, more: Partial<Town> = {}): Town => ({ year, streets: [lane], walls: [], monuments: [], houses: [...Array.from({ length: 12 }, (_, i) => [house(i + 1, -48 + i * 8, 3.2, 0), house(i + 40, -48 + i * 8, -3.2, 180)]).flat(), house(99, 20, 160)], ...more }) as Town;

test('a way of earth is bare all along, a house stands on bare ground, and the meadow comes back softly', () => {
  const y = yardsOf(row(1500));
  for (let x = -58; x < 58; x += 1.5) { const on = at(y, x, 0.3); assert.equal(on.bare, 1); assert.ok(on.edge < -0.8, `${on.edge}`); assert.ok(on.what > 0.2 && on.what < 0.6); }
  // by the walls the ground is trodden
  for (let i = 0; i < 12; i++) assert.ok(at(y, -48 + i * 8, 13.4).bare > 0.5);
  // out from the town: bare ground, then less, then none, with no step on the way
  for (const x of [-40, 0, 24]) { let last = 1; for (let z = 13; z < 45; z += y.cell) { const { bare } = at(y, x, z); assert.ok(Math.abs(bare - last) < 0.6, `a step at ${x}, ${z}`); last = bare; } assert.equal(last, 0); }
});
test('it is the same each time, and no larger than it is let be', () => {
  const town = row(1660), a = yardsOf(town), b = yardsOf(structuredClone(town));
  assert.deepEqual(a, b);
  const small = yardsOf(town, 9000);
  assert.ok(small.wide * small.high < 9600); assert.ok(small.cell > 1); assert.equal(small.data.length, small.wide * small.high * 4);
  assert.equal(handedYards(a)[0], a.data.buffer);
  assert.deepEqual([...yardsOf({ ...town, houses: [], streets: [], monuments: [] }).data], [0, 128, 255, 0]);
});
test('gardens keep off the walls and the ways', () => {
  for (const year of [1000, 1500, 1777, 1934]) {
    const y = yardsOf(row(year)); let gardens = 0;
    for (let k = 0; k < y.data.length; k += 4) if (y.data[k + 1] > 215) { gardens++; assert.ok(y.data[k + 2] > 128 + 12, `${year}: a bed against a wall or on a way`); }
    assert.ok(gardens > 60, `${year}: ${gardens} places of gardens`);
  }
});
test('even after the last overlays, beds have breadth and leave no partial mask around a cleared plot', () => {
  for (const year of [1570, 1934, 2026]) {
    const { data, wide } = yardsOf(row(year));
    const bed = (i: number) => data[i * 4 + 1] === 255;
    for (let i = 0; i < data.length / 4; i++) {
      if (!bed(i)) { assert.ok(data[i * 4 + 1] <= 128); continue; }
      assert.ok([1, -1].some(a => [wide, -wide].some(b => bed(i + a) && bed(i + b) && bed(i + a + b))));
    }
  }
  const blocks = row(2026);
  const { data } = yardsOf({ ...blocks, houses: blocks.houses.map(h => ({ ...h, floors: 6 })) });
  assert.equal(data.some((x, i) => i % 4 === 1 && x > 128), false);
});
test('today the yards by the blocks are paved, and before the 19th century hardly any', () => {
  const share = (year: number) => { const y = yardsOf(row(year)); let laid = 0, all = 0; for (let k = 0; k < y.data.length; k += 4) if (y.data[k + 2] > 128 && y.data[k + 2] < 160 && y.data[k] > 200) { all++; if (y.data[k + 1] < 40) laid++; } return laid / all; };
  assert.ok(share(2026) > 0.35, `${share(2026)}`); assert.ok(share(1500) < 0.2, `${share(1500)}`);
});
test('only ways of the bare ground itself are left to it', () => {
  assert.equal(inLand(lane, 1500), true); assert.equal(inLand(lane, 2026), false);
  assert.equal(inLand({ ...lane, kind: 'bridge' }, 1500), false); assert.equal(inLand({ ...lane, kind: 'steps' }, 1500), false);
  assert.equal(inLand({ ...lane, line: [[0, 0], [REACH + 10, 0]] }, 1500), false, 'one that goes on past the chart is built');
});
test('the towns there are: all on their charts, their ways bare, their edges off the chart’s own', () => {
  for (const { id, year } of YEARS) {
    const file = new URL(`../public/${id}/town.json.gz`, import.meta.url);
    if (!existsSync(file)) continue;
    const town = JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town, y = yardsOf(town, 700_000);
    for (const s of town.streets) if (inLand(s, year) && s.kind !== 'square' && s.width > y.cell * 2.5) for (const [x, z] of s.line) assert.equal(at(y, x, z).bare, 1, `${year} ${s.id}`);
    for (let i = 0; i < y.wide; i++) for (const j of [0, y.high - 1]) assert.ok(y.data[(j * y.wide + i) * 4] < 40, `${year}: the chart ends in a yard`);
  }
});
test('nothing grows on the ground a building has paved itself, and the ring is told in its own metres', () => {
  const m = { id: 'm', kind: 'block', at: [20, 200], turn: 90, size: [10, 10, 5], look: { pad: false, paved: '-6,9 6,9 6,-14 -6,-14' } } as unknown as Town['monuments'][number];
  // its front looks east: what is out before it lies at a greater x, its right hand as one looks at it to the north
  assert.deepEqual(pavedOf(m).map((p) => p.map(Math.round)), [[29, 206], [29, 194], [6, 194], [6, 206]]);
  const y = yardsOf(row(2026, { monuments: [m] })), plain = yardsOf(row(2026, { monuments: [{ ...m, look: { pad: false } }] }));
  for (const [x, z] of [[27, 203], [20, 200], [8, 196]]) { const on = at(y, x, z); assert.equal(on.bare, 1); assert.ok(on.edge < 0); assert.ok(at(plain, x, z).bare < 0.5); }
  assert.ok(at(y, 38, 200).bare < 0.5 && at(y, 20, 212).bare < 0.5);
});

test('Portable yard rules select gardens by project rather than historical year', () => {
  const yards = { garden: 1, vines: 1, paved: 0, lawn: 0, fallow: 0, laid: false };
  const a = yardsOf(row(2026, { cityId: 'first', yards, streets: [] }));
  const b = yardsOf(row(2026, { cityId: 'second', yards: { ...yards, garden: 0, paved: 1 }, streets: [] }));
  const old = yardsOf(row(100, { cityId: 'first', yards, streets: [] }));
  assert.deepEqual(a.data, old.data);
  let vines = 0;
  for (let k = 0; k < a.data.length; k += 4) {
    if (a.data[k+1] > 215 && (a.data[k+3] & 3) === 1) vines++;
    assert.ok(b.data[k+1] <= 215);
  }
  assert.ok(vines > 60);
});

test('Portable yards and bare lanes follow the quarter beyond the old city limits', () => {
  const town = row(1500, { cityId: 'other' });
  const base = yardsOf(town);
  for (const [dx, dz] of [[2050, 0], [-2050, 0], [0, 2050], [0, -2050]]) {
    const moved = structuredClone(town);
    for (const h of moved.houses) h.at = [h.at[0] + dx, h.at[1] + dz];
    for (const s of moved.streets) s.line = s.line.map(([x, z]) => [x + dx, z + dz]);
    const chart = yardsOf(moved);
    assert.deepEqual([chart.wide, chart.high], [base.wide, base.high]);
    assert.deepEqual([chart.x0, chart.z0], [base.x0 + dx, base.z0 + dz]);
    // Texture noise follows world coordinates. The distance to the road must follow the geometry.
    for (let k = 2; k < chart.data.length; k += 4) assert.equal(chart.data[k], base.data[k]);
    assert.equal(at(chart, dx, dz).bare, 1);
    for (const { at: [x, z] } of moved.houses) assert.ok(at(chart, x, z).bare > 0.5);
    assert.ok(inLand(moved.streets[0], moved.year, moved.cityId));
    // The outlying lot at z=160 remains inside Coimbra's bounds on the northward shift.
    const legacy = { ...moved, houses: moved.houses.slice(0, -1), cityId: undefined };
    assert.equal(yardsOf(legacy).wide, 1);
    assert.equal(yardsOf({ ...legacy, cityId: 'coimbra' }).wide, 1);
  }
});

test('A portable city keeps distant lots in one bounded chart, including empty snapshots', () => {
  const town = row(1500, { cityId: 'other', streets: [], houses: [] });
  assert.deepEqual([...yardsOf(town).data], [0, 128, 255, 0]);
  town.houses = [house(1, -2450, -1200), house(2, 2450, 1200)];
  const chart = yardsOf(town, 90_000);
  assert.ok(chart.wide * chart.high <= 90_000);
  assert.ok(chart.cell > 1);
  for (const h of town.houses) at(chart, ...h.at);
});
