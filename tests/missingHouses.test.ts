import assert from 'node:assert/strict';
import test from 'node:test';
import { missingHouses } from '../scripts/town/missingHouses.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';

type Plot = { ring: [number, number][]; m: [number, number]; floors: number; front?: { profile: { eaves: number; ridge: number } } };
const fresh = () => { const plots: Plot[] = []; missingHouses(plots); return plots; };

test('eight houses of today are added behind the list, and only once', () => {
  const plots = fresh();
  assert.equal(plots.length, 8); // four of ticket 474, four blocks of flats of ticket 1278
  missingHouses(plots);
  assert.equal(plots.length, 8, 'a second run finds them there');
});

test('their rings run the way of the map and keep to the measured size', () => {
  const size = (r: [number, number][]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  assert.deepEqual(fresh().map(o => Math.round(size(o.ring))), [-290, -397, -332, -561, -7, -81, -96, -23]); // the fifth: of 13881 only the street wall stands (ticket 1369)
});

test('an outline that is not the known one is left alone', () => {
  const plots: Plot[] = []; plots[4068] = { ring: [[0, 0], [1, 0], [1, 1]], m: [0.5, 0.5], floors: 9 };
  missingHouses(plots);
  assert.equal(plots[4068].floors, 9); assert.equal(plots[4068].front, undefined);
});

test('the outline over a garden path stays without a house, and only while it is that outline', () => {
  const at = (first: number[]) => { const plots: Plot[] = []; plots[8176] = { ring: [first, [507.3, 1526.6], [502.7, 1522.1], [500.9, 1523.9]], m: [504.1, 1525.3] } as unknown as Plot; missingHouses(plots); return plots[8176] as Plot & { cleared?: boolean }; };
  assert.equal(at([505.5, 1528.5]).cleared, true); assert.equal(at([1, 1]).cleared, undefined);
});

test('every outline named as empty is found on the map of today', () => {
  const all = todayOutlines() as { cleared?: boolean }[];
  for (const no of [8176, 2283, 8005, 2143, 8161]) assert.equal(all[no]?.cleared, true, `${no}`);
});
