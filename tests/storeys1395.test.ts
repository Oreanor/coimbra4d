import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { House } from '../lib/town/city.ts';
import { lowTowardsCastle, onStrip, strip } from '../scripts/town/storeys1395.mjs';
import { calcada, praca } from '../scripts/town/calcada.mjs';

// Ticket 390: from the cathedral square to the palace and the castle 14 of 17 houses of the crown's register of 1395 have one storey.
const way = { id: 'rua-larga-velha-900', width: 6, line: [[0, 0], [400, 0]] }, other = { id: 'rua-dos-estudos-velha-900', width: 5, line: [[0, 60], [400, 60]] };
const house = (i: number, o: Partial<House> = {}): House => ({ seed: i + 1, at: [10 + i * 9, 4], turn: 0, w: 5 + (i % 7) * 0.4, d: 8, floor: 90, foot: 89, floors: 2, kind: 'house', joined: [true, true], ...o });
const row = Array.from({ length: 34 }, (_, i) => house(i)), count = (l: readonly House[], n: number) => l.filter((h) => h.floors === n).length;

test('28 of 34 houses on the strip have one storey about 1395; the broad and the corner ones keep two', () => {
  const houses = [...row.slice(1), house(0, { w: 5, open: [1] }), house(40, { at: [100, 64], w: 3 })], out = lowTowardsCastle(houses, [way, other], 1395) as House[], ours = onStrip(out, [way, other]) as House[];
  assert.equal(ours.length, 34); assert.equal(count(ours, 1), 28); assert.equal(count(ours, 2), 6);
  assert.equal(out.find((h) => h.seed === 1)!.floors, 2, 'the corner'); assert.ok(Math.min(...ours.filter((h) => h.floors === 2 && h.seed !== 1).map((h) => h.w)) >= Math.max(...ours.filter((h) => h.floors === 1).map((h) => h.w)));
  assert.equal(out.find((h) => h.seed === 41)!.floors, 2, 'another street is not asked');
});
test('nobody gets a storey, what the slope would bury keeps two, and other years are left alone', () => {
  const low = row.map((h) => ({ ...h, floors: 1 })); assert.equal(count(lowTowardsCastle(low, [way], 1395) as House[], 1), 34);
  const buried = row.map((h, i) => i < 10 ? { ...h, land: [0, 0, 2.4, 2.4] } : h); assert.equal(count(lowTowardsCastle(buried, [way], 1395) as House[], 2), 10);
  for (const year of [1000, 1500, 1570]) assert.equal(lowTowardsCastle(row, [way], year), row);
  assert.deepEqual(strip.shares, [14, 3]);
});
test('on the Calçada of 1500 it is said which heights are written of', () => {
  // (the three fronts that stand on a lot of the register of 1532 have its number, `register`, and its storeys: ticket 1136)
  for (const l of calcada.frontages) assert.equal(l.storeys, l.lot === '47' || l.register ? 'document' : 'share', l.lot);
  assert.deepEqual(calcada.frontages.filter((l: { register?: string }) => l.register).map((l: { register?: string, floors: number }) => [+l.register!, l.floors]), [[34, 2], [39, 1], [42, 1]]); assert.ok(praca.lots.every((l: { storeys?: string }) => l.storeys === 'document'));
  assert.deepEqual(praca.lots.map((l: { floors: number }) => l.floors), [4, 3, 4, 5]);
});
