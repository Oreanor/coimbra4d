import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { asToday, outlineSeed, setHouses } from '../scripts/town/plots.mjs';
import { settledIn, storeys1947 } from '../scripts/town/storeysToday.mjs';
import { laterFrom, redated, stoodIn } from '../scripts/town/laterHouses.mjs';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { seenOutlines } from '../scripts/town/seen.mjs';
import { outlines1960 } from '../scripts/town/plan1960.mjs';
import type { House } from '../lib/town/city.ts';

// Ticket 1281: a house of 1934 or 1960 that still stands has the storeys counted or measured on it today, and the slices before 1934 stay as they were.
type City = Parameters<typeof setHouses>[0];
const known = { from: -1000, trust: 'guess', source: 'a test' };
const city = { streets: [{ ...known, id: 'high', kind: 'street', width: 6, line: [[-100, 0], [100, 0]] }], monuments: [], walls: [],
  quarters: [{ ...known, id: 'q', kind: 'town', floors: [1, 3], built: 0.5, plot: [6, 9], outline: [[-100, -60], [100, -60], [100, 60], [-100, 60]] }] } as unknown as City;
const lot = (x: number, built: number, floors: number) => ({ built, since: 0, floors, sure: false, zone: 'outer', old: built < 1900, ring: [[x, 5], [x, 15], [x + 9, 15], [x + 9, 5]], m: [x + 4.5, 10], size: 90 });
const lots = [lot(-60, 1890, 3), lot(-30, 1890, 3), lot(0, 1950, 2), lot(30, 1890, 3)] as never, [tall, dug, young, plain] = ([[-55.5, 10], [-25.5, 10], [4.5, 10], [34.5, 10]] as [number, number][]).map((m) => outlineSeed(m));
const level = (x: number, z: number) => 50 + x * 0.01 + z * 0.02, set = (year: number, ground: (x: number, z: number) => number, after: unknown = null) => setHouses(city, year, ground, lots, null, after as never) as House[];
const plainToday = set(2026, level), now = plainToday.map((h) => h.seed === tall ? { ...h, floors: 6, lidar: { eaves: h.floor + 18, ridge: h.floor + 20, previous: 3 } } : h.seed === dug ? { ...h, floor: h.floor - 3, land: h.land!.map((v) => Array.isArray(v) ? v.map((y) => y + 3) : v + 3), floors: 4 } : h.seed === young ? { ...h, floors: 1, lidar: { eaves: h.floor + 3, ridge: h.floor + 4, previous: 2 } } : h);
const today = { year: 2026, streets: city.streets, houses: now }, at = (list: House[], seed: number) => list.find((h) => h.seed === seed)!;

test('the storeys of today stand in 1934 and 1960, above what is usual in the quarter too, up to the eaves measured today', () => {
  for (const year of [1934, 1960]) {
    const houses = set(year, level, today), h = at(houses, tall); assert.equal(h.floors, 6); assert.equal(h.guessed, 3); assert.deepEqual(h.tops, [h.floor + 18, h.floor + 20]);
    assert.equal(openings(new MeshKit(), h, year, level).find((s) => s.k === 0)!.levels.length, 6);
    const size = (it: House) => { const kit = new MeshKit(); buildHouse(kit, it, year, 0, level); let n = 0; for (const [, q] of kit.finish()) n += q.getAttribute('position').count; return n; }; assert.ok(size(h) > size({ ...h, guessed: undefined }), 'an old house keeps its small panes');
    assert.equal(at(houses, plain).guessed, undefined); assert.ok(houses.every((it) => !('stands' in it) && !('lidar' in it)));
  }
  assert.equal(at(set(1960, level, today), young).floors, 1); assert.ok(!at(set(1934, level, today), young));
});
test('where the ground has not changed it stands on the threshold of today, with all its storeys', () => {
  const h = at(set(1934, level, today), dug), now = at(today.houses, dug); assert.equal(h.floors, 4); assert.equal(h.floor, now.floor);
  const old = at(set(1934, level), dug), high = (it: House) => it.land!.flat().map((y) => +(y + it.floor).toFixed(2)); assert.deepEqual(high(h), high(old), 'the ground round it stays where it was');
});
test('a house later than the slice keeps the estimate, however surely it is dated and whatever a plan draws there', () => {
  const later = (grade: string) => ({ ...today, houses: today.houses.map((h) => h.seed === tall ? { ...h, age: [1971, 1978, grade] } : h) });
  for (const grade of ['B', 'C', 'D']) assert.equal(at(set(1960, level, later(grade)), tall).floors, 3, grade);
});
test('a house wholly rebuilt since keeps the estimate, but in the old town, where that is mostly an old house done up', () => {
  const rebuilt = { ...today, houses: today.houses.map((h) => h.seed === tall ? { ...h, age: [1881, 1990, 'B', [1971, 1980]] } : h) };
  const town = (zone: string) => setHouses(city, 1960, level, (lots as { zone: string }[]).map((o) => ({ ...o, zone })) as never, null, rebuilt as never) as House[];
  assert.equal(at(town('outer'), tall).floors, 3); assert.equal(at(town('hill'), tall).floors, 6);
  const made = (seed: number, from: number) => ({ seed, age: [1880, 1995, 'B', [from, from + 9]] });
  // Av. Dias da Silva, a block of the 1980s; Rua Antero de Quental, an old house done up; the same rebuilt before the year asked for; Pátio da Inquisição, in the old town, whose front nobody has seen
  assert.ok(!stoodIn(made(1578099670, 1981) as never, 1960, 'outer')); assert.ok(stoodIn(made(27985046, 1981) as never, 1960, 'north')); assert.ok(stoodIn(made(1578099670, 1951) as never, 1960, 'outer')); assert.ok(!stoodIn(made(553184367, 1991) as never, 1960, 'sofia'));
});
test('a block of today whose term of building spans the slice is dated after it', () => {
  type Lot = ReturnType<typeof readOutlines>[number]; const plain = readOutlines(), all = seenOutlines() as Lot[], plan = outlines1960(all as never) as Lot[], no = (seed: number, list = all) => list.find((o) => outlineSeed(o.m) === seed)!;
  // Rua dos Combatentes, blue tiles: 1919-80 in the outlines, bare ground on the plan of 1960
  assert.ok(no(1723264365, plain).built < 1934); assert.ok(no(1723264365).built > 1960 && laterFrom(1723264365) === 1961); assert.ok(!no(1723264365).stood); assert.ok(!stoodIn({ seed: 1723264365 }, 1960, 'outer'));
  // where the plan has another house on the ground, that one stands there: not the block itself, and not with its years
  const block = no(2123438442, plan); assert.ok(block.built > 1960 && block.stood === 1960 && block.age![0]! > 1960);
  const early = no(724192690, plan); assert.ok(early.built > 1960 && early.stood === 1960);
  // an old house with such a term stays as it is: Rua da Figueira da Foz 66
  assert.deepEqual(no(1745418821).age, no(1745418821, plain).age); assert.ok(stoodIn({ seed: 1745418821 }, 1934, 'outer'));
  assert.equal(redated([], outlineSeed).length, 0);
});
test('from a street up the slope the lowest storey is not seen', () => {
  const now = at(today.houses, dug), h = at(set(1934, level), dug), said = { floors: 4, eaves: now.floor + 12, ridge: now.floor + 14 };
  const back = asToday({ ...h, turn: (h.turn + 180) % 360 }, now, said); assert.equal(back.floors, 3); assert.equal(back.floor, h.floor); assert.equal(asToday(h, now, said).floors, 4);
  assert.equal(asToday(h, now, { ...said, own: true }), h, 'a front made from pictures of the year keeps its storeys');
});
test('far from any known height of the year the whole house goes with its floor', () => {
  const rough = { ...city, storeysToday: (h: House) => ({ floors: h.floors, least: h.seed === plain ? 5 : 1, ...h.lidar, settled: false }) } as unknown as City;
  const h = at(setHouses(rough, 1934, (x: number, z: number) => level(x, z) + 2, lots, null, today as never) as House[], tall), now = at(today.houses, tall);
  assert.equal(h.floors, 6); assert.ok(h.floor - now.floor > 1.5); assert.ok(Math.abs(h.tops![0] - h.floor - 18) < 0.01);
  assert.equal(at(setHouses(rough, 1960, level, lots, null, today as never) as House[], plain).floors, 5, 'no fewer than the inventory of 1947 gives');
});
test('the book of 1947 and the heights of the ground are read', () => {
  assert.ok(storeys1947().size > 140); assert.equal(storeys1947().get(1006449074), 4); assert.ok(settledIn(1934, [-303, 15])); assert.ok(!settledIn(1934, [1487, -818]));
});
test('1873 goes on from the earlier estimate', () => {
  const houses = set(1934, level, today), next = (list: House[]) => set(1873, level, { year: 1934, streets: city.streets, houses: list });
  // (what 1934 was before this rule: the same town without the storeys of today)
  const before = set(1934, level, { ...today, houses: today.houses.map((h) => h.seed === dug || h.seed === tall || h.seed === young ? { ...at(now, h.seed), floors: h.lidar?.previous ?? 3, floor: at(plainToday, h.seed).floor } : h) });
  assert.ok(houses.some((h) => h.guessed) && houses.some((h) => h.reckoned) && !before.some((h) => h.guessed));
  assert.deepEqual(next(houses), next(before)); assert.ok(next(houses).every((h) => !h.guessed && !h.tops && !h.reckoned));
});
