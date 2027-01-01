import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { inRing } from '../src/geometry/planar.ts';
import type { Detail } from '../lib/town/build.ts';
import type { P, Street } from '../lib/town/city.ts';
import { BEDS, COURSE, COURSES, ISLAND, KERB, onPlate, seNovaPaving } from '../lib/town/monuments/seNovaPaving.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { pathOf } from '../lib/town/walls.ts';

// The square before the New Cathedral from 1956 on: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1209
const streets = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[], square = streets.find((s) => s.id === 'largo-da-feira-dos-estudantes')!, way = pathOf(KERB);
const made = (detail: Detail, bed = (_x: number, _z: number) => 96.7) => { const kit = new MeshKit(); seNovaPaving(kit, bed, detail); return new Map(kit.finish()); };
const points = (g: { getAttribute(name: string): { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } }) => { const q = g.getAttribute('position'); return Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i), q.getZ(i)] as const); };

test('the base of the square is asphalt in 1960 and today, and the setts are laid beside the loop', () => {
  for (const year of [1960, 2026]) assert.equal(pavingOf(square, year).way, 'asphalt');
  const parts = made(0); for (const m of ['asphalt', 'setts', 'settsDark', 'stone', 'lawn'] as const) assert.ok(parts.has(m), m);
  // the middle of the loop is a pale island, round it the asphalt is free
  assert.ok(inRing(111, 0, ISLAND as P[])); for (const p of [[97, 0], [111, 10], [126, 0], [111, -9]] as P[]) assert.ok(inRing(p[0], p[1], KERB as P[]) && !inRing(p[0], p[1], ISLAND as P[]), String(p));
});
test('the dark courses follow the kerb at every 1.3 m and keep out of the loop and the grass', () => {
  for (const w of COURSES) for (const [x, z] of w) {
    const { away } = way.nearest([x, z]), k = (away - 0.1) / COURSE; assert.ok(Math.abs(k - Math.round(k)) < 0.12, `${x.toFixed(1)}, ${z.toFixed(1)}: ${away.toFixed(2)}`);
    assert.ok(away < 0.3 || !inRing(x, z, KERB as P[])); assert.ok(!BEDS.some((b) => inRing(x, z, b as P[])));
  }
  assert.ok(Math.max(...COURSES.flat().map((p) => way.nearest(p).away)) > 9);
});
test('behind the head of the grass bank it lies on the level plate, elsewhere on the land', () => {
  assert.ok(onPlate([84, 0]) > 8 && onPlate([94, 0]) < 0 && onPlate([110, 0]) < 0);
  // the land runs the step of the bank together and lies lower there: the setts must not follow it
  for (const detail of [0, 1, 2] as const) for (const [x, y, z] of points(made(detail, (px) => (px > 95 ? 96.8 : 96.8 - (95 - px) * 0.2)).get('setts')!)) if (onPlate([x, z]) > 0.05) assert.ok(y > 96.82 && y < 97.1, `${detail}: ${x.toFixed(1)}, ${z.toFixed(1)} at ${y.toFixed(2)}`);
});
test('the same each time and lighter from afar', () => {
  const size = (d: Detail) => [...made(d).values()].reduce((n, g) => n + g.getAttribute('position').count, 0);
  assert.equal(size(0), size(0)); assert.ok(size(1) < size(0) * 0.6 && size(2) < size(1) * 0.5); assert.ok(size(0) < 27000, String(size(0)));
});

test('the square ends at the low wall, clear of the pavement at the foot of the stairs, and the church of São João has its yard', () => {
  for (const [x, z] of [[63, 8], [66, 10], [68, 25], [74, 12]]) assert.ok(!inRing(x, z, square.line), `${x}, ${z}`);
  assert.ok(inRing(84, 8, square.line));
  const yard = streets.find((s) => s.id === 'largo-doutor-jose-rodrigues-yard')!;
  assert.ok(inRing(50, 20, yard.line) && !inRing(63, 15, yard.line));
  for (const year of [1960, 2026]) assert.equal(pavingOf({ ...yard }, year).way, 'paving');
  // one carriageway from the tower of the church to the kerb of the terrace, 5.2 m from its wall
  const road = streets.find((s) => s.id === 'largo-doutor-jose-rodrigues-2')!, edge = pathOf(road.line);
  for (const p of [[62.1, -17.2], [65.2, 0.5], [68.2, 18.3], [70.2, 30.1]] as P[]) assert.ok(Math.abs(edge.nearest(p).away - road.width / 2) < 0.2, `${p}: ${edge.nearest(p).away}`);
  assert.equal(pavingOf(road, 1960).side, undefined);
});
