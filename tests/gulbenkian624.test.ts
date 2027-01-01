import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { gulbenkianCuts, NORTH, NORTH_YARD, SOUTH, SOUTH_YARD, YARD } from '../lib/town/gulbenkianYard.ts';
import { gulbenkian624Seeds, gulbenkianPlot } from '../lib/town/gulbenkian624.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const box = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return [...kit.finish()].map(([key, g]) => { g.computeBoundingBox(); return [key, g.boundingBox!] as const; }); };
const row = (seed: number, i: number) => openings(new MeshKit(), of(seed), 2026)[0].floors[i].map(o => o.pane === 'door' ? 'd' : o.pane === 'loggia' ? 'l' : o.pane === 'shop' ? 's' : 'w').join('');
const SAND = 1598187788, DARK = 1017331497, BROWN = 396461439, BLUE = 1194768969, RIBBON_W = 906726575, RIBBON_E = 1011314266, LILAC = 484760035, BASE = 1803978225, WEST = 1932426290, CORNER = 972716354;

test('every plot of the avenue is known by its outline, and only so', () => {
  for (const seed of gulbenkian624Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(gulbenkianPlot(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(gulbenkianPlot(moved), moved, String(seed)); }
});
test('the row and the towers stand as high as the laser has them', () => {
  // ridge of the row 143.1-144 under chimneys of 145; heads of the stairs on the towers 145
  for (const seed of [SAND, DARK, BROWN, BLUE, RIBBON_W, RIBBON_E, LILAC, BASE, WEST]) { const top = Math.max(...box(seed).map(([, b]) => b.max.y)); assert.ok(Math.abs(top - (seed === RIBBON_E ? 143.8 : 145)) < .8, `${seed}: ${top}`); }
  const top = Math.max(...box(CORNER).map(([, b]) => b.max.y)); assert.ok(Math.abs(top - 130) < .4, String(top));
});
test('eight floors of flats over the shops, in the order the avenue shows', () => {
  for (const [seed, flats] of [[SAND, 5], [DARK, 5], [BROWN, 7], [BLUE, 13], [LILAC, 4]] as const) for (let i = 1; i <= 8; i++) assert.equal(row(seed, i).length, flats, `${seed}, floor ${i}`);
  assert.equal(row(SAND, 0), 'ssdss'); assert.equal(row(DARK, 0), 'ssdss'); assert.equal(row(BROWN, 0), 'ssdss'); assert.equal(row(LILAC, 0), 'ssdss');
  assert.equal(row(WEST, 0), 's'.repeat(7)); assert.equal(row(BASE, 0), 's'.repeat(19));
});
test('both halves of the ribbon house meet on one line with their balconies at one height', () => {
  const [w, e] = [RIBBON_W, RIBBON_E].map(seed => new Map(box(seed))); const a = w.get('mosaicPearl')!, b = e.get('mosaicPearl')!;
  assert.ok(Math.abs(a.max.x - b.min.x) < .1, `${a.max.x} ${b.min.x}`); assert.ok(Math.abs(a.max.y - b.max.y) < .05); assert.ok(Math.abs(a.min.z - b.min.z) < .05);
});
test('the corner house stands a storey deep in a sunken yard before each wing', () => {
  const plot = of(CORNER), walls = openings(new MeshKit(), plot, 2026), at = (i: number, k: number) => walls[i].floors[k].length;
  // three windows in the basement of each wing and over them, with the door of the flats beside these
  for (const i of [0, 2]) { assert.equal(at(i, 0), 3, `basement ${i}`); assert.equal(at(i, 1), 4, `ground floor ${i}`); } assert.equal(at(1, 0), 0);
  const cut = (x: number, z: number) => gulbenkianCuts.some(c => inCut(c, x, z, 113, 2026));
  for (const [wing, yard] of [[NORTH, NORTH_YARD], [SOUTH, SOUTH_YARD]] as const) { assert.ok(cut(...wing((yard.u0 + yard.u1) / 2, 2))); assert.ok(!cut(...wing((yard.u0 + yard.u1) / 2, yard.v + .3))); }
  assert.ok(!cut(711, -638), 'the ground before the shop stays');
  const kit = new MeshKit(); buildHouse(kit, plot, 2026, 0); let floor = false;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - YARD) < .01 && cut(p.getX(i), p.getZ(i))) floor = true; }
  assert.ok(floor, 'floor of the yard');
});
