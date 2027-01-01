import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { BROTERO } from '../lib/town/monuments/brotero.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

const row = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((e: { id: string }) => e.id === 'botanic-brotero');
const made = ([0, 1, 2] as const).map((detail) => { const kit = new MeshKit(); MONUMENTS[row.kind](kit, row, () => 0, detail, 1934); return [...kit.finish()].map(([key, g]) => ({ key, g, p: g.getAttribute('position'), count: (g.index?.count ?? g.getAttribute('position').count) / 3 })); });
const box = (parts: typeof made[0]) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const { p } of parts) for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { assert.ok(Number.isFinite(v)); lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); return [lo, hi]; };

test('Brotero is as tall as the plaster and the survey say, on his own pedestal', () => {
  const marble = made.map((m) => m.filter((e) => e.key === 'marble')), [, hi] = box(marble[0]);
  assert.ok(Math.abs(hi[1] - BROTERO.tall) < 0.03, `top at ${hi[1]}`); assert.equal(row.size[2], BROTERO.tall); assert.equal(row.size[0], BROTERO.half * 2);
  for (const m of marble.slice(1)) assert.ok(Math.abs(box(m)[1][1] - hi[1]) < 0.08, 'the same man from afar');
});

test('he looks at the garden in front of him, and the letters are on that side', () => {
  const iron = box(made[0].filter((e) => e.key === 'iron')), c = -row.size[1] / 2;
  assert.ok(iron[0][2] > c + 0.49 && iron[1][2] < c + 0.54 && Math.abs(iron[0][0] + iron[1][0]) < 0.04); assert.ok(iron[0][1] > 0.94 && iron[1][1] < 1.64);
});

test('few triangles at a distance, and none too many at hand', () => {
  const [near, far, mass] = made.map((m) => m.reduce((s, e) => s + e.count, 0));
  assert.ok(near < 60000 && near > 40000, `near ${near}`); assert.ok(far < 2200, `far ${far}`); assert.ok(mass < 520, `mass ${mass}`);
});
