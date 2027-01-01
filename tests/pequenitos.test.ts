import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Monument } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PEQUENITOS_KINDS } from '../lib/town/monuments/pequenitos.ts';
import { EAST_ORIGIN, EAST_RINGS, HOUSE, PORCH } from '../lib/town/monuments/pequenitosEastPlan.ts';
import { PATIO_ORIGIN, PATIO_RINGS } from '../lib/town/monuments/pequenitosPatioPlan.ts';
import { inRing } from '../src/geometry/planar.ts';

/** the middle of the way under the tower of Almedina */
const PASSAGE: readonly [number, number][] = [[10.2, 54.3], [9.6, 53.75], [8.0, 55.6], [8.6, 56.15]];

const all = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter(m => m.kind in PEQUENITOS_KINDS);
const points = (m: Monument, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(), out: [number, number, number][] = []; PEQUENITOS_KINDS[m.kind](kit, m, () => 0, detail, 2026);
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  return out;
};

/** What a group takes up on the ground is the same in the plan that one walks by. */
function walked(m: Monument, [U0, V1]: readonly [number, number], rings: readonly (readonly (readonly [number, number])[])[], past = (_u: number, _v: number) => false) {
  const beside = (u: number, v: number, r: readonly (readonly [number, number])[]) => r.some((a, i) => { const b = r[(i + 1) % r.length], [x, z] = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((u - a[0]) * x + (v - a[1]) * z) / (x * x + z * z))); return Math.hypot(u - a[0] - x * t, v - a[1] - z * t) < 0.2; });
  const low = points(m, 0).filter(q => q[1] > 0.3 && q[1] < 1).map(q => [q[0] + U0, q[2] + V1]); assert.ok(low.length > 50);
  assert.deepEqual(low.filter(([u, v]) => !past(u, v) && !rings.some(r => inRing(u, v, r as [number, number][]) || beside(u, v, r))).slice(0, 3), []);
}

test('the park has its six groups and two ponds, none before it was opened in 1940', () => {
  assert.equal(all.length, 8);
  for (const m of all) assert.ok(m.from > 1940, m.id);
});

test('each group keeps to its plan and to the height the laser measured', () => {
  const TOP: Record<string, number> = { pequenitosEstremadura: 9.4, pequenitosDouro: 15.4, pequenitosHalls: 7.65, pequenitosCoimbra: 8.06, pequenitosPatio: 7.74, pequenitosEast: 12.3, pequenitosPond: 0.26 };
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

test('the south half of the House of Coimbra keeps the places the photographs give', () => {
  const m = all.find(q => q.kind === 'pequenitosPatio')!, [U0, V1] = PATIO_ORIGIN;
  for (const detail of [0, 1, 2] as const) {
    const p = points(m, detail).map(q => [q[0] + U0, q[1], q[2] + V1]), mid = (q: number[][], k: number) => (q.reduce((a, b) => Math.min(a, b[k]), 1e9) + q.reduce((a, b) => Math.max(a, b[k]), -1e9)) / 2;
    const near = (name: string, q: number[][], u: number, v: number, e: number) => { assert.ok(q.length, `${name} ${detail}: nothing there`); assert.ok(Math.abs(mid(q, 0) - u) < e && Math.abs(mid(q, 2) - v) < e, `${name} ${detail}: ${mid(q, 0).toFixed(2)} ${mid(q, 2).toFixed(2)}`); };
    near('dome', p.filter(q => q[1] > 5.3 && q[0] > 13 && q[0] < 16.5 && q[2] > 56), 14.7, 58.255, 0.06);
    near('stepped tower', p.filter(q => q[1] > 4.95 && q[0] > 21), 22.82, 59.1, 0.12);
    near('ring over the gable', p.filter(q => q[1] > 5.72 && q[0] < 6.9 && q[2] < 50.5), 6.56, 49.4, 0.05);
    assert.ok(!p.some(q => q[1] > 0.3 && q[1] < 2 && inRing(q[0], q[2], PASSAGE)), `${detail}: the way under the tower of Almedina is shut`);
  }
  walked(m, PATIO_ORIGIN, PATIO_RINGS);
});

test('the east row keeps the places that three cameras and the laser give', () => {
  const m = all.find(q => q.kind === 'pequenitosEast')!, [U0, V1] = EAST_ORIGIN;
  for (const detail of [0, 1, 2] as const) {
    const p = points(m, detail).map(q => [q[0] + U0, q[1], q[2] + V1]), mid = (q: number[][], k: number) => (q.reduce((a, b) => Math.min(a, b[k]), 1e9) + q.reduce((a, b) => Math.max(a, b[k]), -1e9)) / 2, top = (q: number[][]) => q.reduce((h, b) => Math.max(h, b[1]), 0);
    const near = (name: string, q: number[][], u: number, v: number, h: number, e = 0.05) => { assert.ok(q.length, `${name} ${detail}: nothing there`); assert.ok(Math.abs(mid(q, 0) - u) < e && Math.abs(mid(q, 2) - v) < e && Math.abs(top(q) - h) < 0.06, `${name} ${detail}: ${mid(q, 0).toFixed(2)} ${mid(q, 2).toFixed(2)} ${top(q).toFixed(2)}`); };
    near('octagonal turret', p.filter(q => q[1] > 6.4 && q[2] < -1), 21.4, -2.8, 10);
    near('tower of bells', p.filter(q => q[1] > 6 && q[1] < 6.15 && q[2] > 6 && q[2] < 9.5), 22.5, 7.62, 6.1);
    near('gallery of the keep', p.filter(q => q[1] > 8.6 && q[1] < 8.9 && q[2] > 21), 22.43, 23.65, 8.84);
    for (const [i, [u, v]] of HOUSE.slice(0, 3).entries()) near(`tower ${i} of the white house`, p.filter(q => q[1] > 6.7 && q[1] < 8.9 && Math.hypot(q[0] - u, q[2] - v) < 0.6), u, v, 8.56);
    for (const [u, v] of PORCH.slice(1, 3)) near('tower of the porch', p.filter(q => q[1] > 3.9 && Math.hypot(q[0] - u, q[2] - v) < 0.6), u, v, 5.46);
    if (detail < 2) near('cross over the window of Tomar', p.filter(q => q[1] > 3.88 && q[1] < 3.99 && q[0] < 17.9 && Math.abs(q[2] - 2.24) < 0.4), 17.79, 2.24, 3.998);
    for (const c of [-1.67, 5.97]) assert.ok(!p.some(q => q[1] > 0.3 && q[1] < 1.4 && q[0] > 17.5 && q[0] < 18.2 && Math.abs(q[2] - c) < 0.75), `${detail}: an arch of Ribatejo is shut at ${c}`);
  }
  walked(m, EAST_ORIGIN, EAST_RINGS, (u, v) => u < 17.5 && v > -0.5 && v < 6.5); // one steps over the low kerbs of the bed and of the basin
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
