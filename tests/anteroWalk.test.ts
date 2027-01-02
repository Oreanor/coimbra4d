import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { anteroBed, anteroEdge, pavement, streetAt, streetOf } from '../lib/town/anteroWalk.ts';

const low = () => 74, high = () => 90;

test('Rua Antero de Quental · the axes of the street go there and back', () => {
  for (const [s, u] of [[0, 0], [37.5, -7.5], [48, 6]]) { const [a, b] = streetOf(...streetAt(s, u)); assert.ok(Math.hypot(a - s, b - u) < 1e-9); }
});
test('Rua Antero de Quental · the south pavement lies at the heights of the laser, its door sills above it', () => {
  // the survey before the door of No. 163, of No. 165 and of 4867
  for (const [s, survey] of [[38, 78.3], [47, 77.35], [31, 79.25]]) assert.ok(Math.abs(pavement(s) - survey) < 0.12, `${s}: ${pavement(s)}`);
  for (let s = 1; s <= 52; s++) { const fall = pavement(s - 1) - pavement(s); assert.ok(fall > 0 && fall < 0.2, `${s}: ${fall}`); }
});
test('Rua Antero de Quental · the bed only fills, in our time, and leaves the north side and the land of the houses alone', () => {
  const bed = anteroBed(low, 2026);
  assert.ok(Math.abs(bed(...streetAt(37, -7)) + 0.25 - pavement(37)) < 1e-9);
  assert.equal(anteroBed(high, 2026)(...streetAt(37, -7)), 90);
  for (const [s, u] of [[37, 1.5], [37, 7], [-4, -7], [49, -7], [37, -9.5]]) assert.equal(bed(...streetAt(s, u)), 74, `${s} ${u}`);
  assert.equal(anteroBed(low, 1960), low); assert.equal(anteroBed(low, 2026), bed);
  assert.equal(anteroBed((_x, _z, use) => use ? 7 : 70, 2026)(...streetAt(37, -7), 'foundation'), 7);
});
test('Rua Antero de Quental · the paving goes on to the south walls, in this street and year only', () => {
  const count = (way: string, year: number) => { const kit = new MeshKit(); anteroEdge(kit, way, low, year, 0); return [...kit.finish()].length; };
  assert.equal(count('rua-antero-de-quental', 2026), 1); assert.equal(count('rua-antero-de-quental', 1960), 0); assert.equal(count('rua-eca-de-queiroz', 2026), 0);
});
