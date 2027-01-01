import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { HENRIQUES } from '../lib/town/monuments/henriques.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

const row = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((e: { id: string }) => e.id === 'botanic-henriques');
const made = ([0, 1, 2] as const).map((detail) => { const kit = new MeshKit(); MONUMENTS[row.kind](kit, row, () => 0, detail, 2026); return [...kit.finish()].map(([key, g]) => ({ key, g, p: g.getAttribute('position'), count: (g.index ?? g.getAttribute('position')).count / 3 })); });
const box = (parts: typeof made[0]) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const { p } of parts) for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); return [lo, hi]; };
const c = -row.size[1] / 2;

test('Henriques is as tall as the laser survey says, and stands where it has him', () => {
  for (const m of made) assert.ok(Math.abs(box(m)[1][1] - HENRIQUES.tall) < 0.08, `top at ${box(m)[1][1]}`);
  assert.ok(Math.abs(box(made[0])[1][1] - HENRIQUES.tall) < 0.03); assert.equal(row.size[2], HENRIQUES.tall); assert.equal(row.floor, 84.85);
  const t = row.turn * Math.PI / 180, x = row.at[0] + Math.sin(t) * c, y = row.at[1] - Math.cos(t) * c;
  assert.ok(Math.hypot(x - 302.45, y - 262.3) < 0.1, `middle at ${x}, ${y}`);
});

test('the round platform of slabs is as wide as the survey has it', () => {
  const [lo, hi] = box(made[0]); assert.ok(Math.abs(hi[0] - HENRIQUES.round) < 0.02 && Math.abs(lo[0] + HENRIQUES.round) < 0.02); assert.ok(Math.abs(hi[2] - c - HENRIQUES.round) < 0.02); assert.equal(row.size[0], HENRIQUES.round * 2);
  const GRASS = [84.7, 84.77]; // round it, by the same survey
  assert.ok(row.floor + lo[1] < GRASS[0] - 0.3, 'its edge goes into the ground'); assert.ok(row.floor - GRASS[1] > 0.05 && row.floor - GRASS[0] < 0.2, 'and stands a little over the grass');
});

test('his name and years are on the front of the pedestal, under his feet', () => {
  const iron = box(made[0].filter((e) => e.key === 'iron'));
  assert.ok(iron[0][2] > c + 0.56 && iron[1][2] < c + 0.6 && Math.abs(iron[0][0] + iron[1][0]) < 0.06); assert.ok(iron[0][1] > 1.16 && iron[1][1] < 1.65 && iron[1][0] - iron[0][0] > 0.76 && iron[1][0] - iron[0][0] < 0.88);
});

test('few triangles at a distance, and none too many at hand', () => {
  const [near, far, mass] = made.map((m) => m.reduce((s, e) => s + e.count, 0));
  assert.ok(near < 54000 && near > 40000, `near ${near}`); assert.ok(far < 1900, `far ${far}`); assert.ok(mass < 420, `mass ${mass}`);
});
