import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inReach, ROUND } from '../lib/reach.ts';
import { split } from '../sites/coimbra-timeline/data-in/wing-split.mjs';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import type { City, P } from '../lib/town/city.ts';

// The houses of the wing to the east and south (sites/coimbra-timeline/data-in/wing-AGES.md): the last rows of data/outlines.json.gz, off OpenStreetMap.
type Outline = ReturnType<typeof readOutlines>[number];
/** the old wing of the Quinta da Boavista, a manor (data/cards/quinta-da-boavista.json) */
const BOAVISTA = (o: Outline) => Math.hypot(o.m[0] - 547, o.m[1] - 2154) < 5;
const FIRST = 8491, file = JSON.parse(gunzipSync(readFileSync(new URL('../data/outlines.json.gz', import.meta.url))).toString()), all: Outline[] = readOutlines(), wing = all.slice(FIRST), whole = wing.filter((o) => o.part === undefined);
const inside = (r: P[], x: number, z: number) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };

test('the houses of the round town keep their numbers, and those of the wing come after them, all in reach', () => {
  // (the drawing of every year, the floors and the ages name a house by its number)
  const known: Record<number, [number, number]> = { 0: [-1503, -271], 1: [1533, 656], 2: [-735, 354], 3: [1537, 509], 4: [-1019, 656], 1000: [1246, -63], 2500: [446, -284], 4000: [-612, 554], 6000: [1257, -1111], 8490: [1441, 905] };
  for (const [n, [x, z]] of Object.entries(known)) assert.ok(Math.hypot(all[+n].m[0] - x, all[+n].m[1] - z) < 3, `no. ${n} is at ${all[+n].m.map(Math.round)}`);
  assert.equal(file.ages.length, file.houses.length); assert.ok(whole.length > 5000);
  for (const [i, o] of wing.entries()) assert.ok(inReach(...o.m) && (Math.hypot(...o.m) > ROUND - 60), `no. ${FIRST + i} at ${o.m.map(Math.round)}`);
  // what is a piece of a house comes after the last whole one and is as old as it
  for (const [no, main] of Object.entries(file.parts as Record<string, number>)) { assert.ok(+no >= FIRST + whole.length && main >= FIRST && main < FIRST + whole.length); assert.deepEqual([file.houses[+no][0], file.ages[+no]], [file.houses[main][0], file.ages[main]]); }
});

test('no house of the wing stands on another, and none is cut at an edge or there twice', () => {
  const CELL = 40, at = new Map<string, number[]>(), box = all.map((o) => [Math.min(...o.ring.map((p) => p[0])), Math.min(...o.ring.map((p) => p[1])), Math.max(...o.ring.map((p) => p[0])), Math.max(...o.ring.map((p) => p[1]))]);
  const cells = (b: number[]) => { const out: string[] = []; for (let i = Math.floor(b[0] / CELL); i <= b[2] / CELL; i++) for (let j = Math.floor(b[1] / CELL); j <= b[3] / CELL; j++) out.push(`${i}/${j}`); return out; };
  for (const [n, b] of box.entries()) for (const k of cells(b)) { const l = at.get(k); if (l) l.push(n); else at.set(k, [n]); }
  const bad: string[] = [];
  for (let n = FIRST; n < all.length; n++) {
    const a = box[n], near = new Set(cells(a).flatMap((k) => at.get(k)!)); near.delete(n);
    for (const m of near) {
      if (m >= FIRST && m < n) continue; const b = box[m], x0 = Math.max(a[0], b[0]), z0 = Math.max(a[1], b[1]), x1 = Math.min(a[2], b[2]), z1 = Math.min(a[3], b[3]); if (x1 - x0 < 0.8 || z1 - z0 < 0.8) continue;
      let both = 0; const step = Math.max(0.25, Math.min(x1 - x0, z1 - z0) / 24); for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) if (inside(all[n].ring, x, z) && inside(all[m].ring, x, z)) both += step * step;
      if (both > Math.max(1.5, Math.min(all[n].size, all[m].size) * 0.06)) bad.push(`${n} and ${m}: ${both.toFixed(1)} m2`);
    }
  }
  assert.deepEqual(bad, []);
});

test('the years of the wing: few old houses, along the old roads, no estate before its time, the blocks tall', () => {
  const by = (year: number) => whole.filter((o) => o.built <= year), within = (x0: number, z0: number, x1: number, z1: number) => (o: Outline) => o.m[0] > x0 && o.m[0] < x1 && o.m[1] > z0 && o.m[1] < z1;
  assert.ok(by(1873).length > 20 && by(1873).length < 150, `${by(1873).length} houses in 1873`); assert.ok(by(1934).length > 150 && by(1934).length < 600, `${by(1934).length} houses in 1934`);
  for (const o of by(1934)) assert.ok(o.floors < 5 && (o.size < 900 || o.age?.[2] === 'A' || BOAVISTA(o)), `${o.m.map(Math.round)}: ${o.floors} floors, ${Math.round(o.size)} m2 in 1934`);
  assert.ok(by(1934).filter(within(1700, -1250, 2150, -750)).length > 40, 'Olivais was a village'); // round the church of Santo Antonio
  const norton = whole.filter(within(1320, 1040, 1640, 1270)); assert.ok(norton.length > 100 && norton.filter((o) => o.built < 1944).length <= norton.length * 0.02, 'Bairro Norton de Matos was begun in 1944');
  const flats = whole.filter((o) => o.size > 250 && within(1680, 170, 2080, 660)(o)); assert.ok(flats.filter((o) => o.floors > 4).length > flats.length * 0.4, 'Solum is of tall flats');
  const portela = whole.filter((o) => o.size > 250 && o.built > 2000 && within(1400, 2200, 1960, 2960)(o)); assert.ok(portela.length > 20 && portela.filter((o) => o.floors > 4).length > portela.length * 0.6, `Quinta da Portela is of tall flats: ${portela.filter((o) => o.floors > 4).length} of ${portela.length}`);
});

test('what was looked at one by one is in the file: no garage before the motor car, nothing that is gone, no neighbour swallowed', () => {
  const data = (f: string) => JSON.parse(readFileSync(new URL(`../sites/coimbra-timeline/data-in/${f}`, import.meta.url), 'utf8')), ways: string[] = data('wing-osm.json').houses.map((h: { way: string }) => h.way), checked = data('wing-checked.json').houses as Record<string, [number, number, number, string, number, number | null, string, string]>;
  assert.equal(ways.length, whole.length); assert.equal(new Set(ways).size, ways.length);
  for (const [no, kind] of Object.entries(file.use as Record<string, string>)) if (kind === 'garages') assert.ok(file.houses[+no][0] >= 1946, `garages ${no} of ${file.houses[+no][0]}`);
  for (const way of Object.keys(data('wing-dates.json').out)) assert.ok(!ways.includes(way), `${way} is gone`);
  for (const [way, [from, to, year, , , floors]] of Object.entries(checked)) { const i = ways.indexOf(way), row = file.houses[FIRST + i]; assert.ok(i >= 0, way); assert.ok(from <= year && year <= to, way); assert.equal(row[0], year, way); if (floors !== null) assert.equal(row[1], floors, way); }
  for (const way of ['way/919001346', 'way/1110463838']) assert.ok(ways.includes(way)); // bent round a neighbour, with its middle in it
  const quinta = whole.filter((o) => Math.hypot(o.m[0] - 555, o.m[1] - 2140) < 40 && o.size > 300); assert.deepEqual(quinta.map((o) => [o.built < 1900, o.size > 900]).sort(), [[false, false], [false, true], [true, true]], 'Quinta da Boavista: an old wing and the hotel school');
});

test('beyond the round town only the houses of the map stand, each from its year, wherever its street', () => {
  const at = (x: number, z: number, w: number, d: number): P[] => [[x, z], [x, z + d], [x + w, z + d], [x + w, z]], known = { from: -1000, trust: 'guess' as const, source: 'a test' };
  const old = (built: number, ring: P[], more = {}) => ({ built, since: built, floors: 2, sure: true, zone: 'outer', old: false, ring, m: [(ring[0][0] + ring[2][0]) / 2, (ring[0][1] + ring[2][1]) / 2] as P, size: 100, ...more }) as unknown as Outline;
  const city = { streets: [{ ...known, id: 'high', kind: 'street', width: 6, line: [[-100, 0], [100, 0]] }], quarters: [{ ...known, id: 'all', outline: [[-120, -60], [120, -60], [120, 60], [-120, 60]], kind: 'town', built: 0.9, floors: [1, 2], plot: [6, 9] }], walls: [], monuments: [] } as unknown as City;
  const ground = (x: number, z: number) => 50 + x * 0.01 + z * 0.02, near = [old(1700, at(-20, 5, 10, 10))], far = [old(1700, at(1900, 1500, 10, 10)), old(1990, at(1960, 1500, 90, 80), { size: 7200, use: 'hall' }), old(1950, at(1900, -1300, 12, 9))];
  for (const year of [1777, 1934, 2026]) {
    const without = setHouses(city, year, ground, near, null), now = setHouses(city, year, ground, [...near, ...far], null);
    assert.deepEqual(now.filter((h) => Math.hypot(...h.at) < ROUND), without, `${year}: the houses of the town have moved`); // though the ground that is looked over is larger
    assert.equal(now.length - without.length, far.filter((o) => o.built <= year).length, String(year));
    if (year > 2000) assert.ok(now.some((h) => h.kind === 'hall'), 'a shed is said to be one');
  }
});

test('a house tall in one place and low in another is cut into pieces of one height', () => {
  const block: P[] = [[0, 0], [0, 20], [40, 20], [40, 0]], cut = split(block, 6, [{ floors: 1, size: 200, ring: [[30, 0], [30, 20], [40, 20], [40, 0]] }]) as { ring: P[]; floors: number }[];
  const area = (r: P[]) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  assert.deepEqual(cut.map((r) => [r.floors, Math.round(area(r.ring))]), [[6, 600], [1, 200]]);
  assert.equal(split(block, 6, [{ floors: 6, size: 200, ring: [[30, 0], [30, 20], [40, 20], [40, 0]] }]), null);
});
