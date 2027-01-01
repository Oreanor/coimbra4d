import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Monument } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PEQUENITOS_KINDS } from '../lib/town/monuments/pequenitos.ts';

const all = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter(m => m.kind in PEQUENITOS_KINDS);
const points = (m: Monument, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(), out: [number, number, number][] = []; PEQUENITOS_KINDS[m.kind](kit, m, () => 0, detail, 2026);
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  return out;
};

test('the park has its four groups and two ponds, none before it was opened in 1940', () => {
  assert.equal(all.length, 6);
  for (const m of all) assert.ok(m.from > 1940, m.id);
});

test('each group keeps to its plan and to the height the laser measured', () => {
  const TOP: Record<string, number> = { pequenitosEstremadura: 9.4, pequenitosDouro: 15.4, pequenitosHalls: 7.65, pequenitosCoimbra: 8.06, pequenitosPond: 0.26 };
  for (const m of all) for (const detail of [0, 1, 2] as const) {
    const p = points(m, detail), [w, d] = m.size, top = p.reduce((h, q) => Math.max(h, q[1]), 0);
    assert.ok(p.every(q => q.every(Number.isFinite)), m.id);
    assert.ok(Math.abs(top - TOP[m.kind]) < 0.35, `${m.id} ${detail}: ${top}`);
    assert.ok(p.every(q => Math.abs(q[0]) < w / 2 + 0.4 && q[2] < 0.4 && q[2] > -d - 0.4), m.id + ' ' + detail);
  }
});

test('the keep is hollow: nothing over its floor in the middle', () => {
  const m = all.find(q => q.kind === 'pequenitosDouro')!, x = -20.45 + 18.4, z = 39.1 - 57.6;
  for (const detail of [0, 1, 2] as const) assert.ok(!points(m, detail).some(q => Math.abs(q[0] - x) + Math.abs(q[2] - z) < 1.2 && q[1] > 6), String(detail));
});

test('the water of the ponds goes round the islands', () => {
  for (const m of all.filter(q => q.kind === 'pequenitosPond')) {
    const kit = new MeshKit(); PEQUENITOS_KINDS[m.kind](kit, m, () => 0, 0, 2026);
    const p = kit.finish().get('water')!.getAttribute('position'); let area = 0;
    for (let i = 0; i < p.count; i += 3) area += Math.abs((p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) - (p.getX(i + 2) - p.getX(i)) * (p.getZ(i + 1) - p.getZ(i))) / 2;
    assert.ok(area > 80 && area < 0.6 * m.size[0] * m.size[1], `${m.id}: ${area}`);
  }
});

test('the House of Coimbra keeps the places measured on the photograph and by the laser', () => {
  const m = all.find(q => q.kind === 'pequenitosCoimbra')!, U0 = 14.65, V1 = 46.7;
  for (const detail of [0, 1, 2] as const) {
    const p = points(m, detail), span = (q: number[][], k: number) => [q.reduce((a, b) => Math.min(a, b[k]), 1e9), q.reduce((a, b) => Math.max(a, b[k]), -1e9)];
    const tower = p.filter(q => q[1] > 6.2), [a, b] = span(tower, 0), [c, d] = span(tower, 2); // only the tower rises over the roofs
    assert.ok(Math.abs((a + b) / 2 + U0 - 8.65) < 0.05 && Math.abs((c + d) / 2 + V1 - 41.665) < 0.05, `${detail}: tower at ${(a + b) / 2 + U0}, ${(c + d) / 2 + V1}`);
    assert.ok(b - a > 1.2 && b - a < 1.6, `${detail}: tower ${b - a} m wide`);
    const roof = p.filter(q => q[1] > 5.9 && q[1] < 6.15 && q[0] + U0 > 9.6); assert.ok(roof.length && roof.every(q => q[0] + U0 < 14.5), String(detail)); // the higher ridge is to the west
  }
});

test('the Via Latina keeps the places measured on the postcard', () => {
  const m = all.find(q => q.kind === 'pequenitosCoimbra')!, U0 = 14.65, V1 = 46.7;
  for (const detail of [0, 1, 2] as const) {
    const p = points(m, detail).map(q => [q[0] + U0, q[1], q[2] + V1]), span = (q: number[][]) => [q.reduce((a, b) => Math.min(a, b[0]), 1e9), q.reduce((a, b) => Math.max(a, b[0]), -1e9)];
    const porch = span(p.filter(q => q[2] > 41.45 && q[1] > 2.45 && q[1] < 2.9 && q[0] > 11 && q[0] < 19)); // the cornice of the porch stands before the walls beside it
    assert.ok(Math.abs((porch[0] + porch[1]) / 2 - 14.9) < 0.03 && porch[1] - porch[0] > 2.8 && porch[1] - porch[0] < 3.4, `${detail}: porch ${porch}`);
    const stone = p.filter(q => q[2] > 41.3 && q[1] > 4.2 && q[1] < 4.35 && Math.abs(q[0] - 14.9) < 0.2); assert.ok(stone.length, `${detail}: no stone on the gable`);
    const stair = p.filter(q => q[2] > 42.7 && q[1] < 0.2 && q[0] > 12 && q[0] < 18), [a, b] = span(stair); assert.ok(Math.abs((a + b) / 2 - 14.9) < 0.03, `${detail}: steps ${a} ${b}`);
    assert.ok(stair.every(q => q[2] < 43.75), String(detail));
  }
});

test('the side to the ponds keeps the heights that the postcard and the laser give', () => {
  const m = all.find(q => q.kind === 'pequenitosEstremadura')!, U0 = 1.5, V1 = 12.4;
  for (const detail of [0, 1, 2] as const) {
    const p = points(m, detail).map(q => [q[0] + U0, q[1], q[2] + V1]), top = (u0: number, u1: number, v0: number, v1: number) => p.filter(q => q[0] > u0 && q[0] < u1 && q[2] > v0 && q[2] < v1).reduce((h, q) => Math.max(h, q[1]), 0);
    const fine = detail < 2; // the merlons are left out far away
    for (const [name, h, far, ...box] of [['raised wall', 7.6, 7.15, -1.05, 4.35, -6.25, -5.15], ['west pier', 5.88, 5.43, -4.85, -3.25, -6.45, -6], ['east pier', 5.9, 5.43, 6.35, 7.8, -6.75, -6.3], ['pillar', 5.22, 5.22, 4.9, 5.8, -7.9, -7.2], ['frame', 4.8, 4.8, -2.5, 4.6, -6.72, -6.68]] as const) {
      const got = top(...box as unknown as [number, number, number, number]); assert.ok(Math.abs(got - (fine ? h : far)) < 0.06, `${name} ${detail}: ${got}`);
    }
  }
});
