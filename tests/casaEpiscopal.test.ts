import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Monument } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { CASA_EPISCOPAL_KINDS } from '../lib/town/monuments/casaEpiscopal.ts';

// The bishop's house of 1961 on Rua do Brasil (ticket 1082), against the laser survey of 2024. Heights over its floor, 45.9 m.
const m = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[]).find((it) => it.id === 'casa-episcopal')!;
const points = (detail: 0 | 1 | 2) => {
  const kit = new MeshKit(), out: [string, number, number, number][] = []; CASA_EPISCOPAL_KINDS[m.kind](kit, m, () => 0, detail, 2026);
  for (const [key, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([key, p.getX(i), p.getY(i), p.getZ(i)]); }
  return out;
};

// (shown from 1960: the town plan of that year, Ascensão's, already has it; the bishop moved in in 1961)
test('the house stands from the plan of 1960 and keeps to its own plan', () => {
  assert.equal(m.from, 1960);
  for (const detail of [0, 1, 2] as const) for (const [, x, y, z] of points(detail)) {
    assert.ok(Number.isFinite(x + y + z)); assert.ok(x > -26.5 && x < 31.5 && z < 6.5 && z > -36.6 && y < 17, `${detail}: ${x} ${y} ${z}`);
  }
});

test('the ridges stand where the laser has them', () => {
  const p = points(0).filter(([k]) => k === 'tile');
  for (const [name, x, z, y] of [['street', -10, -5.4, 11.05], ['east block', 16.7, -8.2, 11.9], ['east range', 13.45, -25, 10.5], ['west range', -8.8, -20, 10.5], ['north-west', -16.45, -29, 10.45]] as const)
    assert.ok(p.some((q) => Math.hypot(q[1] - x, q[3] - z) < 10 && Math.abs(q[2] - y) < 0.05), name);
});

test('three round columns carry the porch', () => {
  const p = points(0).filter(([k, , y]) => k === 'limeCream' && Math.abs(y - 6.8) < 0.01);
  for (const x of [16.7, 20.2, 23.8]) assert.ok(p.filter((q) => Math.abs(Math.hypot(q[1] - x, q[3] + 0.55) - 0.46) < 0.01).length >= 16, String(x));
});
