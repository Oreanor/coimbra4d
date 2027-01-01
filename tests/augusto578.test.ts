import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { augusto578Seeds, augustoLowerPlot } from '../lib/town/augusto578.ts';
import { augusto554Seeds } from '../lib/town/augusto554.ts';
import { augusto558Seeds } from '../lib/town/augusto558.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = (JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as { houses: House[] }).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
type Point = [string, number, number, number];
const points = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026): Point[] => { const kit = new MeshKit(); buildHouse(kit, of(seed), year, detail); return [...kit.finish()].flatMap(([name, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i): Point => [name, p.getX(i), p.getY(i), p.getZ(i)]); }); };
const TILED = 188887055, CREAM = 995679132, ROUND = 437188246, WHITE = 1201908106, N74 = 1697837283, PEELED = 1658658516, BLUE = 31852204, YELLOW = 140744108, RED_FOOT = 1857246025, N9 = 1013884909, LONG = 1790190812, RUIN = 1592281618;

test('twenty-seven buildings are there, none of them of the first two parts, and are recognised when their plots move a little', () => {
  assert.equal(augusto578Seeds.length, 27); assert.ok(!augusto578Seeds.some(s => augusto558Seeds.includes(s) || augusto554Seeds.includes(s)));
  for (const seed of augusto578Seeds) { const h = of(seed); assert.ok(h, String(seed)); const moved = augustoLowerPlot({ ...h, outline: h.outline!.map(([x, z]) => [x + .4, z - .3]) }); assert.ok(moved.lidar?.compound, String(seed)); }
});

test('a second look at a plot already placed changes nothing', () => {
  for (const seed of augusto578Seeds) { const once = augustoLowerPlot(of(seed)), twice = augustoLowerPlot(once); assert.deepEqual(twice.outline, once.outline, String(seed)); assert.equal(twice.floor, once.floor); assert.deepEqual(twice.land, once.land); assert.deepEqual(twice.lidar, once.lidar); }
});

test('every plan keeps the turn of the map, and the ground at each of its corners is known', () => {
  for (const seed of augusto578Seeds) { const area = (r: readonly (readonly [number, number])[]) => r.reduce((s, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return s + (x - r[0][0]) * (v - r[0][1]) - (u - r[0][0]) * (z - r[0][1]); }, 0), h = augustoLowerPlot(of(seed)); assert.equal(Math.sign(area(h.outline!)), Math.sign(area(of(seed).outline!)), String(seed)); assert.equal(h.land!.length, h.outline!.length, String(seed)); }
});

test('the joined houses share a wall', () => {
  const ring = (seed: number) => augustoLowerPlot(of(seed)).outline!;
  for (const [a, b] of [[N74, PEELED]]) { const p = ring(a), q = ring(b), off = Math.min(...p.flatMap(([x, z]) => q.map((c, i) => { const d = q[(i + 1) % q.length], l = Math.hypot(d[0] - c[0], d[1] - c[1]), t = Math.max(0, Math.min(1, ((x - c[0]) * (d[0] - c[0]) + (z - c[1]) * (d[1] - c[1])) / l / l)); return Math.hypot(x - c[0] - t * (d[0] - c[0]), z - c[1] - t * (d[1] - c[1])); }))); assert.ok(off < .2, `${a} ${b} ${off}`); }
});

test('every colour used has a name, at every distance', () => {
  for (const seed of augusto578Seeds) for (const detail of [0, 1, 2] as const) for (const name of new Set(points(seed, detail).map(q => q[0]))) assert.ok(PALETTE[name as keyof typeof PALETTE], `${seed} ${name}`);
});

test('what each house is known by', () => {
  const has = (seed: number, name: string, when: (q: Point) => boolean) => assert.ok(points(seed).some(q => q[0] === name && when(q)), `${seed} ${name}`);
  has(TILED, 'render', q => q[2] > 113); has(TILED, 'lichen', q => q[2] > 113); has(TILED, 'glassFrost', q => q[2] > 110); has(TILED, 'limeDark', q => q[2] > 115); has(CREAM, 'doorMaroon', q => q[2] > 111.8); has(CREAM, 'limeDark', q => q[2] > 113); has(CREAM, 'glass', q => q[2] > 111 && q[1] > -1279);
  has(ROUND, 'tileGreen', q => Math.abs(q[2] - 109.68) < .1); has(ROUND, 'terracotta', q => q[2] < 107.1); has(ROUND, 'limeGrey', q => q[2] > 111.8); has(WHITE, 'slateDark', q => q[2] > 110); has(WHITE, 'iron', q => q[2] > 108.5); has(PEELED, 'tileOld', q => q[2] > 107.5); has(BLUE, 'azulejoLilac', q => q[2] > 101); has(N9, 'azulejoLilac', q => q[2] > 101.5); has(N9, 'brickRed', q => q[2] < 99.4);
  has(YELLOW, 'ironPale', q => q[2] > 99.5); has(RED_FOOT, 'clay', q => q[2] < 99.1); has(LONG, 'tile', q => Math.abs(q[2] - 107.2) < .3); has(RUIN, 'timberDark', q => q[2] > 99.3);
});

test('the eave of the rounded house is level all along the bend', () => {
  const green = points(ROUND).filter(q => q[0] === 'tileGreen' && q[2] > 109); assert.ok(green.length > 50); assert.ok(Math.max(...green.map(q => q[2])) - Math.min(...green.map(q => q[2])) < .3);
});
