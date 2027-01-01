import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { Town } from '../lib/town/city.ts';
import { aventalRows } from '../lib/town/avental.ts';
import { openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const townOf = (id: string) => JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;
const front = (town: Town, seed: number, year: number) => openings(new MeshKit(), town.houses.find(h => h.seed === seed)!, year).find(s => s.floors.length && s.face === 'front')!.floors;

test('houses with panels under the sill have them on the storeys the book or the photograph names', () => {
  const today = townOf('today');
  assert.deepEqual(front(today, 378681492, 2026).slice(1, 3).map(r => r.map(o => o.apron)), [['stone', 'stone', 'stone'], ['stone', 'stone', 'stone']]); // Borges Carneiro 28-32
  const [, first, second] = front(today, 1293422462, 2026); // Fernandes Tomás 79-81: a balcony between two plain windows, two panels above
  assert.deepEqual(first.map(o => !!o.balcony), [false, true, false]); assert.deepEqual(second.map(o => o.apron), ['stone', 'stone']);
});

/** What the book or the card counts: panels on each storey over the ground floor of the front. */
test('the front has as many panels as the source names', () => {
  const counts = (id: string, seed: number, year: number) => front(townOf(id), seed, year).slice(1).map(r => r.filter(o => o.apron).length);
  for (const [id, year] of [['today', 2026], ['y1934', 1934]] as const) {
    assert.deepEqual(counts(id, 1799514705, year).slice(0, 2), [5, 6]); // Corpo de Deus 47-49
    assert.deepEqual(counts(id, 984434150, year).slice(0, 2), [2, 2]); // Joaquim António de Aguiar 65-67
    assert.deepEqual(counts(id, 2029477993, year).slice(0, 3), [2, 2, 2]); // the same street, 66-68
  }
  for (const [seed, n] of [[1618333790, 1], [707973136, 2], [542202736, 2], [1906625611, 2], [1561144332, 3]]) assert.equal(counts('y1934', seed, 1934).reduce((a, b) => a + b, 0), n, String(seed));
});

test('a window with a panel has a sill to stand on, no balcony, and room beside the next', () => {
  for (const [id, year] of [['today', 2026], ['y1934', 1934]] as const) for (const h of townOf(id).houses) {
    if (!aventalRows(h, year)) continue;
    for (const s of openings(new MeshKit(), h, year)) for (const row of s.floors.slice(1)) row.forEach((o, i) => {
      if (o.apron) assert.ok(!o.balcony && !o.rail && o.y0 >= .3 && o.y1 - o.y0 > .6, `${h.seed} ${year} ${o.y0} ${o.y1}`);
      if (i && (o.apron || row[i - 1].apron)) assert.ok(o.u - o.half > row[i - 1].u + row[i - 1].half, `${h.seed} ${year}`);
    });
  }
});

test('the panels of the book are those of 1934: other years keep their own', () => {
  assert.equal(aventalRows({ seed: 1436117271 } as never, 2026), undefined); assert.ok(aventalRows({ seed: 1436117271 } as never, 1934)); assert.equal(aventalRows({ seed: 1548500741 } as never, 1873), undefined);
});
