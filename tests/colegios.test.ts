import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Monument } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { COLEGIOS_KINDS } from '../lib/town/monuments/colegios.ts';

const all = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter(m => m.kind in COLEGIOS_KINDS);
const points = (m: Monument, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(), out: [number, number, number][] = []; COLEGIOS_KINDS[m.kind](kit, m, () => 0, detail, 2026);
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  return out;
};

type V = [number, number, number];
const triangles = (m: Monument, detail: 0 | 1 | 2) => { const p = points(m, detail); return Array.from({ length: p.length / 3 }, (_, i) => p.slice(i * 3, i * 3 + 3) as [V, V, V]); };
/** How high a triangle stands over a place of the plan; nothing if it is not over it. */
const over = ([a, b, c]: [V, V, V], x: number, z: number) => { const d = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); if (Math.abs(d) < 1e-9) return -99; const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / d, w = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / d; return u < 0 || w < 0 || u + w > 1 ? -99 : a[1] + u * (b[1] - a[1]) + w * (c[1] - a[1]); };

test('the two colleges by Rua do Brasil open in 1941 and 1963, not in 1950', () => {
  assert.deepEqual(all.map(m => [m.kind, m.from]), [['colegioRainhaSanta', 1941], ['colegioTeotonio', 1963]]);
});

test('each college keeps to its plan and to the height the laser measured', () => {
  const TOP: Record<string, number> = { colegioRainhaSanta: 20.8, colegioTeotonio: 25.3 };
  for (const m of all) for (const detail of [0, 1, 2] as const) {
    const p = points(m, detail), top = Math.max(...p.map(q => q[1]));
    assert.ok(p.every(q => q.every(Number.isFinite)), m.id);
    assert.ok(Math.abs(top - TOP[m.kind]) < 0.6, `${m.id} ${detail}: ${top}`);
    assert.ok(p.every(q => Math.abs(q[0]) < m.size[0] / 2 + 1.5 && q[2] < 6.5 && q[2] > -m.size[1] - 1), m.id + ' ' + detail);
  }
});

test('Rainha Santa Isabel has a tower at each end, higher than its eaves', () => {
  const p = points(all[0], 0);
  for (const s of [-1, 1]) assert.ok(p.some(q => q[0] * s > 23 && q[0] * s < 28 && q[2] > -8 && Math.abs(q[1] - 20.5) < 0.1), `tower ${s}`);
});

test('the long roof of Rainha Santa Isabel and its ten box dormers lie where the laser has them', () => {
  // heights off the points of 2024: the plane of either slope, then the lid of each dormer a metre behind its face
  for (const detail of [0, 1, 2] as const) {
    const t = triangles(all[0], detail), top = (x: number, z: number) => Math.max(...t.map(v => over(v, x, z)));
    for (const [x, z, y] of [[-7.5, -18, 18.74], [7.4, -21, 17.18], [12.3, -22.5, 16.36], [-7.5, -13, 18.38], [2.5, -11, 17.13]]) assert.ok(Math.abs(top(x, z) - y) < 0.15, `${detail}: the roof at ${x}, ${z} is ${top(x, z).toFixed(2)}, the laser has ${y}`);
    for (const x of [-14.1, -9.7, -5.1, -0.1, 5.1, 9.95, 14.65]) assert.ok(Math.abs(top(x, -20.6) - 17.8) < 0.15, `${detail}: dormer behind at ${x}: ${top(x, -20.6).toFixed(2)}`);
    for (const x of [-4.95, 0, 5.15]) assert.ok(Math.abs(top(x, -11.3) - 17.83) < 0.15, `${detail}: dormer in front at ${x}: ${top(x, -11.3).toFixed(2)}`);
    assert.ok(t.length <= [15000, 3000, 460][detail], `${detail}: ${t.length} triangles`);
  }
});
