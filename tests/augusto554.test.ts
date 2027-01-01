import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { augusto554Seeds, augustoUpperPlot } from '../lib/town/augusto554.ts';
import { augusto558Seeds } from '../lib/town/augusto558.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = (JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as { houses: House[] }).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
type Point = [string, number, number, number];
const points = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026): Point[] => { const kit = new MeshKit(); buildHouse(kit, of(seed), year, detail); return [...kit.finish()].flatMap(([name, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i): Point => [name, p.getX(i), p.getY(i), p.getZ(i)]); }); };
const GREY = 1754161722, WHITE = 1204377706, BROWN = 1604380761, BAND = 185721646, CUBE = 1519833038, STEPS = 975723205, TILES = 136237973, BOUGAIN = 1040487599, HIPPED = 1511976993, N88 = 825389333, N86 = 536843608, N82 = 1662005550, KIOSK = 668418461, STORE = 2106032582;

test('twenty-eight buildings are there, none of them of the first part, and are recognised when their plots move a little', () => {
  assert.equal(augusto554Seeds.length, 28); assert.ok(!augusto554Seeds.some(s => augusto558Seeds.includes(s)));
  for (const seed of augusto554Seeds) { const h = of(seed); assert.ok(h, String(seed)); const moved = augustoUpperPlot({ ...h, outline: h.outline!.map(([x, z]) => [x + .4, z - .3]) }); assert.ok(moved.lidar?.compound, String(seed)); }
});

test('a second look at a plot already placed changes nothing', () => {
  for (const seed of augusto554Seeds) { const once = augustoUpperPlot(of(seed)), twice = augustoUpperPlot(once); assert.deepEqual(twice.outline, once.outline, String(seed)); assert.equal(twice.floor, once.floor); assert.deepEqual(twice.land, once.land); assert.deepEqual(twice.lidar, once.lidar); }
});

test('every plan keeps the turn of the map, and the ground at each of its corners is known', () => {
  for (const seed of augusto554Seeds) { const area = (r: readonly (readonly [number, number])[]) => r.reduce((s, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return s + (x - r[0][0]) * (v - r[0][1]) - (u - r[0][0]) * (z - r[0][1]); }, 0), h = augustoUpperPlot(of(seed)); assert.equal(Math.sign(area(h.outline!)), Math.sign(area(of(seed).outline!)), String(seed)); assert.equal(h.land!.length, h.outline!.length, String(seed)); }
});

test('the joined houses share a wall', () => {
  const ring = (seed: number) => augustoUpperPlot(of(seed)).outline!;
  for (const [a, b] of [[GREY, WHITE], [STEPS, TILES], [N88, N86]]) { const p = ring(a), q = ring(b), off = Math.min(...p.flatMap(([x, z]) => q.map((c, i) => { const d = q[(i + 1) % q.length], l = Math.hypot(d[0] - c[0], d[1] - c[1]), t = Math.max(0, Math.min(1, ((x - c[0]) * (d[0] - c[0]) + (z - c[1]) * (d[1] - c[1])) / l / l)); return Math.hypot(x - c[0] - t * (d[0] - c[0]), z - c[1] - t * (d[1] - c[1])); }))); assert.ok(off < .2, `${a} ${b} ${off}`); }
});

test('every colour used has a name, at every distance', () => {
  for (const seed of augusto554Seeds) for (const detail of [0, 1, 2] as const) for (const name of new Set(points(seed, detail).map(q => q[0]))) assert.ok(PALETTE[name as keyof typeof PALETTE], `${seed} ${name}`);
});

test('what each house is known by', () => {
  const has = (seed: number, name: string, when: (q: Point) => boolean) => assert.ok(points(seed).some(q => q[0] === name && when(q)), `${seed} ${name}`);
  has(GREY, 'white', q => Math.abs(q[2] - 103.9) < .03); has(WHITE, 'iron', q => Math.abs(q[2] - 102.88) < .03); has(BROWN, 'oxblood', q => q[2] > 106.9); has(BROWN, 'limeDark', q => q[2] > 108.7); has(BAND, 'limeTerra', q => q[2] > 110.8);
  has(CUBE, 'limeFaint', q => q[2] > 100.1); has(CUBE, 'slateDark', q => q[2] > 101.3); has(STEPS, 'tile', q => q[2] > 101); has(STEPS, 'azulejoLilac', () => true); has(TILES, 'mosaicUmber', q => q[2] > 98); has(BOUGAIN, 'limeCrimson', () => true); has(HIPPED, 'ironGreen', q => q[2] > 102);
  has(N88, 'ironGreen', q => q[2] < 102); has(N86, 'tileGreen', q => q[2] < 103.4); has(N82, 'white', q => q[2] > 107); has(KIOSK, 'sheetTar', q => q[2] > 100.5); has(STORE, 'stoneBrown', q => q[2] > 107.8 && q[1] < -1204);
});

test('the slopes and the eaves drawn over the walls are of one tile', () => {
  for (const seed of [...augusto554Seeds, ...augusto558Seeds]) { const names = new Set(points(seed).map(q => q[0]).filter(name => /^(cap)?tile(Old|Pale)?$/i.test(name))); assert.ok(!['tileOld', 'tilePale', 'capTileOld', 'capTilePale'].some(name => names.has(name)), `${seed} ${[...names].join()}`); }
});

test('the gates and the street wall of the house with the bougainvillea carry crossed iron', () => {
  // bars that lean: pairs of iron points close together in height and place would be all there is of upright ones
  const gate = points(BOUGAIN).filter(q => q[0] === 'iron' && q[1] < -1218.1 && q[3] < 785.6 && q[2] > 94.1 && q[2] < 95.3), heights = new Set(gate.map(q => q[2].toFixed(1)));
  assert.ok(heights.size > 8, `${heights.size} heights`);
});
