import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { FONTE_NOVA_KINDS } from '../lib/town/monuments/fonteNova.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const all = (read('monuments') as Monument[]).filter((m) => m.kind === 'maskFountain'), row = (id: string) => all.find((m) => m.id === id)!;
const to = (m: Monument, x: number, z: number): [number, number] => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz]; };
const land = (x: number, z: number) => -0.1 - z * 0.12 + x * 0.05;
function drawn(m: Monument, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(); FONTE_NOVA_KINDS[m.kind](kit, m, land, detail, year);
  const parts = kit.finish(), points: number[][] = []; for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) points.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  return { points, names: [...parts.keys()] };
}
const YEARS: readonly [number, string | null][] = [[1660, null], [1777, 'fonte-nova'], [1873, 'fonte-nova'], [1934, 'fonte-nova-avenue'], [1958, null], [2026, 'fonte-nova-steps']];

test('one fountain a year, on the place it had then', () => {
  for (const [year, id] of YEARS) assert.deepEqual(all.filter((m) => m.from <= year && (m.to ?? 9999) > year).map((m) => m.id), id ? [id] : [], `${year}`);
  // off the survey of 1873-74 and off Alvão's plan; the bow on the plan of 1934; today's map
  for (const [id, near, far] of [['fonte-nova', [101.5, -252.5], 5], ['fonte-nova', [105, -250], 5], ['fonte-nova-avenue', [92, -248], 3], ['fonte-nova-steps', [-183.2, -292], 1.5]] as const) assert.ok(Math.hypot(row(id).at[0] - near[0], row(id).at[1] - near[1]) <= far, id);
});

test('no street of its years runs through it or its trough', () => {
  for (const [year, id] of YEARS) if (id) {
    const m = row(id), corners = [to(m, -3.35, 1.1), to(m, 3.35, 1.1), to(m, 0, 1.1), to(m, -3.35, -0.6), to(m, 3.35, -0.6)];
    for (const s of read('streets') as Street[]) if (s.from <= year && (s.to ?? 9999) > year) for (const [x, z] of corners) for (let i = 1; i < s.line.length; i++) {
      const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((x - p[0]) * d[0] + (z - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
      assert.ok(Math.hypot(x - p[0] - d[0] * t, z - p[1] - d[1] * t) > s.width / 2, `${year} ${s.id}`);
    }
  }
});

test('the proportions of the photograph of 1958', () => {
  const { points } = drawn(row('fonte-nova-avenue'), 0, 1934), half = (y0: number, y1: number) => Math.max(...points.filter(([, y]) => y > y0 && y < y1).map(([x]) => Math.abs(x)));
  const high = Math.max(...points.map(([, y]) => y)); assert.ok(high > 5.4 && high < 5.8, `${high}`);
  // over all 570 px across, 505 px high; the gable's foot 252 px
  assert.ok(Math.abs(2 * half(0.9, 1.3) / high - 570 / 505) < 0.12); assert.ok(Math.abs(2 * half(4.1, 4.2) / high - 252 / 505) < 0.06);
});

test('the chamber of 1749 only on its first place, the tiled wall only today, no water from the masks now', () => {
  const back = (id: string, y: number) => Math.min(...drawn(row(id), 0, y).points.map(([, , z]) => z));
  assert.ok(back('fonte-nova', 1873) < -5 && back('fonte-nova-avenue', 1934) > -0.8);
  assert.ok(drawn(row('fonte-nova-steps'), 0, 2026).names.includes('blue') && !drawn(row('fonte-nova'), 0, 1873).names.includes('blue'));
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const [year, id] of YEARS) if (id) for (const [detail, most] of [[0, 3900], [1, 1150], [2, 320]] as const) {
    const { points, names } = drawn(row(id), detail, year); assert.ok(points.length > 0 && points.flat().every(Number.isFinite)); for (const n of names) assert.ok(n in PALETTE, n);
    assert.ok(points.length / 3 <= most, `${id} detail ${detail}: ${points.length / 3}`); assert.ok(Math.min(...points.map(([x, y, z]) => y - land(x, z))) < -0.25);
  }
});
