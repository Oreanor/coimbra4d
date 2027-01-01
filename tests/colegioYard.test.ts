import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Monument } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { COLEGIO_YARD_KINDS, YARD_EDGE, yardLevel } from '../lib/town/monuments/colegioYard.ts';
import { COLEGIOS_KINDS } from '../lib/town/monuments/colegios.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const yard = all.find(m => m.kind === 'colegioRainhaYard')!, college = all.find(m => m.kind === 'colegioRainhaSanta')!;
const triangles = (kinds: typeof COLEGIOS_KINDS, m: Monument, detail: 0 | 1 | 2, land: (x: number, z: number) => number) => {
  const kit = new MeshKit(), out: { key: string; p: number[][] }[] = []; kinds[m.kind](kit, m, land, detail, 2026);
  for (const [key, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) out.push({ key, p: [0, 1, 2].map(j => [p.getX(i + j), p.getY(i + j), p.getZ(i + j)]) }); }
  return out;
};
// the land falls from the building to the lane as the relief of today does
const land = (_x: number, z: number) => -0.5 - Math.max(0, z + 6) * 0.2;

test('the yard stands in the frame of the college, from the same year', () => {
  assert.deepEqual([yard.at, yard.turn, yard.floor, yard.from], [college.at, college.turn, college.floor, college.from]);
});

test('the levels of the yard are those the laser measured, to 0.25 m', () => {
  for (const [u, z, y] of [[-34, 1, -1.5], [-26, 3, -1.8], [-22, 4, -1.8], [-18, 4, -1.5], [-14, 4, -1], [-10, 4, -0.5], [-6, 4, -0.2], [0, 4, -0.15], [8, 4, -0.15], [20, 4, -0.2], [28, 4, -0.35], [34, 0, -0.3], [45, -10, -0.4], [54, -12, -0.55]]) assert.ok(Math.abs(yardLevel(u, z) - y) < 0.25, `${u} ${z}: ${yardLevel(u, z)} for ${y}`);
});

test('nothing of the ground shows through the yard, and its wall goes down into the lane', () => {
  for (const detail of [0, 1, 2] as const) {
    const t = triangles(COLEGIO_YARD_KINDS, yard, detail, land); assert.ok(t.length > 50 && t.length < [1500, 1000, 300][detail], `${detail}: ${t.length}`);
    assert.ok(t.every(({ p }) => p.flat().every(Number.isFinite)));
    for (const { key, p } of t) if (key === 'asphalt') for (const [x, y, z] of p) assert.ok(y > land(x, z), `${detail}: ${x} ${y} ${z}`);
    for (const [u, z] of YARD_EDGE) assert.ok(t.some(({ key, p }) => key === 'concrete' && p.some(q => Math.hypot(q[0] - u, q[2] - z) < 0.01 && q[1] < land(u, z) - 0.5)), `${detail}: no wall at ${u}`);
  }
});

test('each flight of steps of the college ends on the yard or on its platform', () => {
  const steps = triangles(COLEGIOS_KINDS, college, 0, land).filter(({ key, p }) => key === 'stone' && p.every(q => q[2] > -5.7 && q[2] < 0.5) && Math.max(...p.map(q => q[1])) - Math.min(...p.map(q => q[1])) < 1e-6);
  for (const [u, level] of [[-14, 0.5], [0, yardLevel(0, 0)], [14, yardLevel(14, -2)]] as const) {
    const near = steps.filter(({ p }) => p.every(q => Math.abs(q[0] - u) < 3.2)), low = Math.min(...near.map(({ p }) => p[0][1]));
    assert.ok(near.length > 10 && low - level > 0 && low - level < 0.27, `${u}: ${low} over ${level}`);
  }
});
