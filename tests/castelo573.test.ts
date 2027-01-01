import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { castelo573Seeds, casteloPlot } from '../lib/town/castelo573.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const drawn = (h: House, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, h, year, 0); return kit.finish(); };
const top = (seed: number) => Math.max(...[...drawn(of(seed))].map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
const GABLETS = 567745095, SEVEN = 1132485730, LOWER = 286321562, LOUVRES = 1567529033, ORANGE = 1775849316, PLUM = 2120055841, FLATS = 1697506290;

test('every plot of the two lanes is known by its outline, and only so', () => {
  for (const seed of castelo573Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(casteloPlot(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(casteloPlot(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y, by] of [[GABLETS, 119.9, .5], [SEVEN, 115.6, .4], [LOWER, 115.6, .4], [LOUVRES, 118.1, .5], [ORANGE, 110.25, .5], [PLUM, 110.2, .5], [FLATS, 122.1, .3], [1711600533, 105, .2], [1558910078, 102.4, .3]] as const)
    assert.ok(Math.abs(top(seed) - y) < by, `${seed}: ${top(seed)}`);
});
test('doors stand between the windows where the lane shows them', () => {
  const row = (seed: number, i = 0) => openings(new MeshKit(), of(seed), 2026)[0].floors[i].map(o => o.pane === 'door' ? 'd' : 'w').join('');
  assert.equal(row(GABLETS), 'wdw'); assert.equal(row(SEVEN), 'wdw'); assert.equal(row(LOWER), 'ww'); assert.equal(row(ORANGE), 'wdw'); assert.equal(row(PLUM), 'wdw');
  for (const seed of [ORANGE, PLUM]) assert.equal(row(seed, 1), 'www', String(seed));
  for (const i of [1, 2, 3]) assert.equal(row(FLATS, i), 'www', String(i));
});
test('both houses of Marco Preto look west over their yards', () => {
  for (const seed of [ORANGE, PLUM]) { const [a, b] = casteloPlot(of(seed)).outline!; assert.ok(Math.abs(a[0] - b[0]) < 1 && a[1] < b[1], String(seed)); }
});
