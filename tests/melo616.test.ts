import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { melo616Seeds, meloPlot } from '../lib/town/melo616.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return Math.max(...[...kit.finish()].map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; })); };
const row = (seed: number, i: number) => openings(new MeshKit(), of(seed), 2026)[0].floors[i].map(o => o.pane === 'door' ? 'd' : o.pane === 'loggia' ? 'l' : o.pane === 'shop' ? 's' : 'w').join('');
const CONVENT = 1481523669, GATE = 1132054422, ROSE = 822354538, SHOPS = 1217586326, GREY = 1912396031, MANSARD = 770008633, YELLOW = 1176361961, NARROW = 218275074, LOGGIA = 603041542, ARCADE = 1917061516, KEEP = 76582509;

test('every plot of the street is known by its outline, and only so', () => {
  for (const seed of melo616Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(meloPlot(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(meloPlot(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y, by] of [[CONVENT, 128.6, .6], [GATE, 122.9, .4], [ROSE, 120.9, .5], [GREY, 121.3, .4], [MANSARD, 118.4, .4], [YELLOW, 117.3, .5], [NARROW, 115.4, .5], [LOGGIA, 115.6, .5], [ARCADE, 134.2, .4]] as const)
    assert.ok(Math.abs(top(seed) - y) < by, `${seed}: ${top(seed)}`);
});
test('openings stand in the order the street shows', () => {
  assert.equal(row(ROSE, 0), 'wdw'); assert.equal(row(ROSE, 1), 'www');
  assert.equal(row(SHOPS, 0), 'dsds'); for (const i of [1, 2, 3]) assert.equal(row(SHOPS, i), 'ww', String(i));
  assert.equal(row(MANSARD, 0), 'wdww'); assert.equal(row(MANSARD, 1), 'wwww');
  assert.equal(row(NARROW, 1), 'ww'); assert.equal(row(LOGGIA, 2), 'lww'); assert.equal(row(KEEP, 2), 'w');
});
test('the car shelter at the head of the street has one storey, not three', () => {
  assert.equal(meloPlot(of(GATE)).floors, 1); assert.ok(top(GATE) < 123.3);
});
