import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { ALMEIDA, almeidaSquare, EARTH, KERB, POSTS } from '../lib/town/monuments/chanterenneSquare.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), 'utf8'));
const entry = (read('monuments.json') as Monument[]).find((m) => m.id === 'almeida-square')!;
const streets = read('streets.json') as Street[] | { streets: Street[] }, all = Array.isArray(streets) ? streets : streets.streets;
const ring = all.find((s) => s.id === 'rua-nicolau-chanterenne-square')!.line as P[];
const inside = ([x, z]: P) => ring.reduce((odd, a, i) => { const b = ring[(i + 1) % ring.length]; return a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
const build = (detail: 0 | 1 | 2, slope = 0) => { const kit = new MeshKit(); almeidaSquare(kit, entry, (x) => slope * x, detail, 2026); return kit.finish(); };
const box = (parts: ReturnType<typeof build>, name: string) => { const g = parts.get(name)!; g.computeBoundingBox(); return g.boundingBox!; };

test('the posts, the kerb and the earth lie on the paved square', () => {
  for (const p of [...POSTS.slice(0, -1), ...KERB, ...EARTH]) assert.ok(inside(p), `${p} is off the square`);
  for (let i = 1; i < POSTS.length; i++) assert.ok(Math.hypot(POSTS[i][0] - POSTS[i - 1][0], POSTS[i][1] - POSTS[i - 1][1]) > 0.9);
});

test('the bust stands on its plinth before the white wall, as measured', () => {
  const near = build(0), bronze = box(near, 'bronze');
  assert.ok(Math.abs(bronze.min.y - ALMEIDA.slab) < 0.02, `the bust begins at ${bronze.min.y}`);
  assert.ok(Math.abs(bronze.max.y - 2.77) < 0.08, `the bust ends at ${bronze.max.y}`);
  assert.ok(bronze.min.z > 0.2 && bronze.max.z < 0.9, 'the bust is clear of the wall and over the platform');
  for (const detail of [0, 1, 2] as const) for (const name of build(detail).keys()) assert.ok(name in PALETTE, name);
});

test('the posts go down with a slope', () => {
  const iron = box(build(0, 0.03), 'iron'); // the posts run 20 m along the slope
  assert.ok(iron.min.y < -0.3 && iron.max.y > 0.7);
});

test('only the wall and its platform are kept free of houses, not the whole square', () => {
  // A box of 24 by 14 m here cut two corners off house 767279103 behind the square, and the town could not be built.
  const plot = entry.outline!; assert.ok(entry.look?.snug, 'without look.snug the build keeps a strip free round the plot');
  for (const p of plot) assert.ok(inside(p), `${p} is off the square`);
  for (const [i, long] of [[0, 5.22], [1, 1.47]] as const) assert.ok(Math.abs(Math.hypot(plot[i + 1][0] - plot[i][0], plot[i + 1][1] - plot[i][1]) - long) < 0.05);
});
