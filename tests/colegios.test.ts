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
