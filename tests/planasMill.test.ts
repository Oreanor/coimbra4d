import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { STACK } from '../lib/town/monuments/planasMill.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as any[], of = (id: string) => all.find((m) => m.id === id);
const points = (id: string, detail: 0 | 1 | 2, year: number) => {
  const kit = new MeshKit(), it = of(id); MONUMENTS[it.kind](kit, it, () => -1, detail, year);
  return new Map([...kit.finish()].map(([name, g]) => [name, g.getAttribute('position')] as const));
};
const triangles = (id: string, detail: 0 | 1 | 2, year: number) => [...points(id, detail, year).values()].reduce((s, p) => s + p.count / 3, 0);

test('the mill stands in the yards of the convent, not in its garden', () => {
  const mill = of('planas-factory'), xs = mill.outline.map((p: number[]) => p[0]), zs = mill.outline.map((p: number[]) => p[1]);
  const middle = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  assert.ok(Math.hypot(middle[0] + 879, middle[1] - 658) < 35, String(middle));
  assert.deepEqual([mill.from, mill.to], [1888, 2005]);
});

test('its stack keeps its place and height at every distance', () => {
  for (const detail of [0, 1, 2] as const) {
    const brick = points('planas-factory', detail, 1934).get('brick')!;
    let top = -Infinity, x = 0, z = 0;
    for (let i = 0; i < brick.count; i++) { assert.ok(Number.isFinite(brick.getX(i) + brick.getY(i) + brick.getZ(i))); top = Math.max(top, brick.getY(i)); x += brick.getX(i) / brick.count; z += brick.getZ(i) / brick.count; }
    assert.ok(Math.abs(top - STACK.top) < 0.01);
    assert.ok(Math.abs(x - (STACK.x - 75)) < 0.6 && Math.abs(z - (STACK.z - 8.8)) < 0.6, `${x} ${z}`);
  }
});

test('the chapel has no door to the street before 1828', () => {
  for (const detail of [0, 1, 2] as const) {
    assert.ok(!points('conceicao-e-santa-catarina', detail, 1777).has('door'));
    for (const year of [1873, 1934, 2026]) assert.ok(points('conceicao-e-santa-catarina', detail, year).has('door'));
  }
  assert.equal(of('conceicao-e-santa-catarina').from, 1743);
});

test('both are light from afar', () => {
  assert.ok(triangles('planas-factory', 2, 1934) <= 700, String(triangles('planas-factory', 2, 1934)));
  assert.ok(triangles('conceicao-e-santa-catarina', 2, 2026) <= 160, String(triangles('conceicao-e-santa-catarina', 2, 2026)));
});
