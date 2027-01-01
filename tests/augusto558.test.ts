import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { augusto558Seeds, augustoStreetPlot } from '../lib/town/augusto558.ts';
import { augustoStreetCuts, BACK_YARD, GALLERY_YARD, SIDE_LANE } from '../lib/town/augustoStreetYard.ts';
import { groundCuts } from '../lib/looks/groundCuts.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = (JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as { houses: House[] }).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
type Point = [string, number, number, number];
const points = (seed: number, detail: 0 | 1 | 2 = 0): Point[] => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()].flatMap(([name, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i): Point => [name, p.getX(i), p.getY(i), p.getZ(i)]); }); };
const close = (a: number, b: number, by: number, what: string) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} and ${b}`);
const PAIR = 1453969989, TILED = 255785040, LOGGIA = 1309301777, TWINS = 1252494285, STAIRS = 1945164942, VINE = 963365235, CORNER = 43955014, GALLERIES = 1397453073, WHITE = 1230986213, OCHRE = 558956585;

test('twenty-seven buildings are there, and are recognised when their plots move a little', () => {
  assert.equal(augusto558Seeds.length, 27);
  for (const seed of augusto558Seeds) { const h = of(seed); assert.ok(h, String(seed)); const moved = augustoStreetPlot({ ...h, outline: h.outline!.map(([x, z]) => [x + .4, z - .3]) }); assert.ok(moved.lidar?.compound, String(seed)); }
});

test('a second look at a plot already placed changes nothing', () => {
  for (const seed of augusto558Seeds) { const once = augustoStreetPlot(of(seed)), twice = augustoStreetPlot(once); assert.deepEqual(twice.outline, once.outline, String(seed)); assert.equal(twice.floor, once.floor); assert.deepEqual(twice.land, once.land); assert.deepEqual(twice.lidar, once.lidar); }
});

test('every plan keeps the turn of the map, or its walls would face inwards', () => {
  for (const seed of augusto558Seeds) { const area = (r: readonly (readonly [number, number])[]) => r.reduce((s, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * z; }, 0); assert.equal(Math.sign(area(augustoStreetPlot(of(seed)).outline!)), Math.sign(area(of(seed).outline!)), String(seed)); }
});

test('the two pairs of joined houses share a wall', () => {
  const ring = (seed: number) => augustoStreetPlot(of(seed)).outline!;
  for (const [a, b] of [[STAIRS, VINE], [WHITE, OCHRE]]) { const p = ring(a), q = ring(b); assert.ok(p.some(([x, z]) => q.some(([u, v]) => Math.hypot(x - u, z - v) < .12)), `${a} ${b}`); }
});

test('the yards and the side lane are cut out of the land, and the street is not', () => {
  assert.equal(augustoStreetCuts.length, 5); for (const c of augustoStreetCuts) assert.ok(groundCuts.includes(c));
  const cut = (x: number, z: number, year = 2026) => augustoStreetCuts.some(c => inCut(c, x, z, 100, year));
  assert.ok(cut(-1297, 700)); assert.ok(cut(-1291, 715)); assert.ok(cut(-1284, 735)); assert.ok(cut(-1327, 660));
  for (const [x, z] of [[-1284.3, 695.6], [-1276.9, 702.8], [-1295.2, 685.4], [-1317.3, 644.4], [-1304.5, 673.2], [-1262.7, 718.1], [-1290, 697]]) assert.ok(!cut(x, z), `${x}, ${z}`);
  assert.ok(!cut(-1297, 700, 1970));
  const lowest = (seed: number, name: string) => Math.min(...points(seed).filter(q => q[0] === name).map(q => q[2]));
  close(lowest(GALLERIES, 'asphalt'), GALLERY_YARD.floor, .01, 'yard of the galleries'); close(lowest(WHITE, 'asphalt'), BACK_YARD.floor, .01, 'yard behind the white block'); close(lowest(CORNER, 'asphalt'), SIDE_LANE.floor, .01, 'side lane');
});

test('walls go down to the floors dug out beside them', () => {
  for (const [seed, y] of [[GALLERIES, 79.62], [WHITE, 81.72], [OCHRE, 81.72], [CORNER, 74.3]] as const) assert.ok(augustoStreetPlot(of(seed)).foot < y, String(seed));
});

test('what each house is known by', () => {
  const has = (seed: number, name: string, when: (q: Point) => boolean) => assert.ok(points(seed).some(q => q[0] === name && when(q)), `${seed} ${name}`);
  has(PAIR, 'iron', q => Math.abs(q[2] - 84.71) < .03); has(TILED, 'glass', q => q[2] > 89 && q[2] < 89.6); has(LOGGIA, 'limeMadder', q => q[2] > 89.3); has(TWINS, 'limeOlive', q => q[2] > 93);
  has(STAIRS, 'limeHoney', q => q[2] > 95); has(VINE, 'sheetRust', q => q[2] > 92); has(GALLERIES, 'glass', q => q[2] > 97.9); has(GALLERIES, 'oliveGreen', q => q[2] > 99.7); has(WHITE, 'timberWorn', q => q[2] > 96); has(OCHRE, 'limeUmber', q => q[2] > 97); has(OCHRE, 'slateDark', q => q[2] > 101);
});
