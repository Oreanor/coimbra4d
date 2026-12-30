import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { outlineSeed, setHouses } from '../scripts/town/plots.mjs';
import type { City, P } from '../lib/town/city.ts';

// Which of today's later houses are drawn in 1934 (sites/coimbra-timeline/data-in/join-1934-vector.mjs, ticket 342).
const read = (f: string) => JSON.parse(readFileSync(new URL(`../sites/coimbra-timeline/data-in/${f}`, import.meta.url), 'utf8'));
const file = JSON.parse(gunzipSync(readFileSync(new URL('../data/outlines.json.gz', import.meta.url))).toString()), stood = file.stood as Record<string, [number, string]>, shares = read('plan34-vector.json').shares as Record<string, number>, sheets = read('sheets-1934.json').houses as Record<string, number>;
const all = readOutlines(), area = (r: P[]) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

test('a house built later stands in 1934 only where the plan of that year has a house', () => {
  // three houses of the Alta: that sheet was read too coarsely to tell a pale roof from a yard
  const coarse = [4412, 5633, 5675];
  const wrong = Object.entries(stood).filter(([n, [, why]]) => why === 'lines' && !(shares[n] >= 0.25 && (!(sheets[n] < 0.25) || coarse.includes(+n))) || (why === 'map' || why === 'neighbours')).map(([n]) => n);
  assert.deepEqual(wrong, []);
  // the houses of 1996-2000 on the ground of the soap works of Santa Clara, a strip of 2003 on the ground of a larger building, and two on open ground
  for (const n of [1711, 1748, 1752, 2842, 2962, 3051, 3172, 3194, 767, 2030]) assert.ok(!stood[n] && all[n].built > 1934, `no. ${n} is not of 1934`);
  // two narrow houses inside a closed row, cut back, and those three
  for (const n of [5233, 5436, ...coarse]) assert.equal(stood[n]?.[1], 'lines', `no. ${n}`);
  for (const n of [5233, 5436, 4412]) assert.ok(all[n].then, `no. ${n} is cut back`);
  // three the ticket asked about: the plan has them
  for (const n of [375, 631, 820]) assert.equal(stood[n]?.[0], 1934, `no. ${n}`);
});

test('what was built on to a house later is not on its ring of 1934', () => {
  const cut = all.filter((o) => o.then); assert.ok(cut.length > 150);
  for (const o of cut) { assert.equal(o.then!.year, 1934); const a = area(o.then!.ring as P[]); assert.ok(a >= 24 && a < o.size, `${o.m}: ${a} of ${o.size}`); }
});

test('a year is laid out with the ring of its own plan, and other years with today\'s', () => {
  const known = { from: -1000, trust: 'guess', source: 'a test' }, city = { streets: [{ ...known, id: 'high', kind: 'street', width: 6, line: [[-100, 0], [100, 0]] }], quarters: [{ ...known, id: 'all', outline: [[-120, -60], [120, -60], [120, 60], [-120, 60]], kind: 'town', built: 0.9, floors: [1, 2], plot: [6, 9] }], walls: [], monuments: [] } as unknown as City;
  const at = (d: number): P[] => [[-20, 5], [-20, 5 + d], [-10, 5 + d], [-10, 5]], ground = (x: number, z: number) => 50 + x * 0.01 + z * 0.02;
  const o = { built: 1960, since: 0, stood: 1934, floors: 2, sure: true, zone: 'outer', old: false, ring: at(20), m: [-15, 15] as P, size: 200, then: { year: 1934, ring: at(10) } } as unknown as ReturnType<typeof readOutlines>[number];
  const depth = (year: number) => { const h = setHouses(city, year, ground, [o], null).find((h: { seed: number }) => h.seed === outlineSeed(o.m)); assert.ok(h, `it stands in ${year}`); return h.d; };
  assert.equal(depth(2026) - depth(1934), 10); // (its front comes up to the street in both)
});
