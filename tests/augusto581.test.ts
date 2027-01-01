import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { augusto581Seeds, augustoPlot } from '../lib/town/augusto581.ts';
import { augustoCuts, GARDEN, SUNK } from '../lib/town/augustoYard.ts';
import { groundCuts } from '../lib/looks/groundCuts.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = (JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as { houses: House[] }).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
type Point = [string, number, number, number];
const points = (seed: number, detail: 0 | 1 | 2 = 0): Point[] => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()].flatMap(([name, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i): Point => [name, p.getX(i), p.getY(i), p.getZ(i)]); }); };
const close = (a: number, b: number, by: number, what: string) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} and ${b}`);
const GREEN = 1086061710, SLATE = 765237779, SHUTTERS = 412134117, PORCH = 1654770665, OCHRE = 1237789824, GARAGE = 1204630479;

test('all nine are there, and are recognised when their plots move a little', () => {
  assert.equal(augusto581Seeds.length, 9);
  for (const seed of augusto581Seeds) { const h = of(seed); assert.ok(h, String(seed)); const moved = augustoPlot({ ...h, outline: h.outline!.map(([x, z]) => [x + .4, z - .3]) }); assert.ok(moved.lidar?.compound, String(seed)); }
});

test('a second look at a plot already placed changes nothing', () => {
  for (const seed of augusto581Seeds) { const once = augustoPlot(of(seed)), twice = augustoPlot(once); assert.deepEqual(twice.outline, once.outline); assert.equal(twice.floor, once.floor); assert.deepEqual(twice.land, once.land); }
});

test('the walls of each pair meet and do not overlap', () => {
  const ring = (seed: number) => augustoPlot(of(seed)).outline!;
  for (const [a, b] of [[SLATE, PORCH], [SHUTTERS, GREEN]]) { const p = ring(a), q = ring(b); assert.ok(p.some(([x, z]) => q.some(([u, v]) => Math.hypot(x - u, z - v) < .06)), `${a} ${b}`); }
});

test('the garden of the eastern slate house and the low ground under the turning place are cut out, and only they', () => {
  assert.equal(augustoCuts.length, 3); for (const c of augustoCuts) assert.ok(groundCuts.includes(c));
  const cut = (x: number, z: number, year = 2026) => augustoCuts.some(c => inCut(c, x, z, 100, year));
  assert.ok(cut(-1362, 840)); assert.ok(!cut(-1362, 845)); assert.ok(!cut(-1370, 842)); assert.ok(!cut(-1356, 841)); assert.ok(cut(-1351, 838)); assert.ok(cut(-1345, 846)); assert.ok(!cut(-1351, 845)); assert.ok(!cut(-1341, 840)); assert.ok(!cut(-1362, 840, 1970));
  close(Math.min(...points(SLATE).filter(q => q[0] === 'lawn').map(q => q[2])), SUNK, .01, 'floor of the garden'); assert.equal(GARDEN.length, 4);
});

test('a green balcony with its stair, black ones, white bars, and a parapet over the garage', () => {
  const has = (seed: number, name: string, test: (q: Point) => boolean) => points(seed).some(q => q[0] === name && test(q));
  assert.ok(has(GREEN, 'ironGreen', q => q[2] > 103.3 && q[2] < 103.9)); assert.ok(has(SHUTTERS, 'iron', q => Math.abs(q[2] - 104.74) < .02));
  assert.ok(has(PORCH, 'ironWhite', q => q[2] > 102.3 && q[2] < 102.7)); assert.ok(has(OCHRE, 'iron', q => Math.abs(q[2] - 98.35) < .02));
  close(Math.max(...points(GARAGE).filter(q => q[0] === 'limeCream').map(q => q[2])), 97.75, .02, 'parapet');
  // the turning place on its concrete wall, 3 m over the garden
  const wall = points(GREEN).filter(q => q[0] === 'concrete' && q[3] < 842); close(Math.max(...wall.map(q => q[2])), 99.75, .01, 'wall'); assert.ok(Math.min(...wall.map(q => q[2])) < 96); assert.ok(has(GREEN, 'asphalt', q => Math.abs(q[2] - 99.36) < .01));
  // the green balcony keeps off the neighbour's wall
  for (const [, x, y, z] of points(GREEN).filter(q => q[0] === 'ironGreen' && q[2] > 102.5)) assert.ok(x > -1361, `${x} ${y} ${z}`);
});
