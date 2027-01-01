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
    const m = row(id), [w, front, back] = year === 2026 ? [3.53, 1.1, -1.25] : [3.35, 1.1, -0.6], corners = [to(m, -w, front), to(m, w, front), to(m, 0, front), to(m, -w, back), to(m, w, back)];
    for (const s of read('streets') as Street[]) if (s.from <= year && (s.to ?? 9999) > year) for (const [x, z] of corners) for (let i = 1; i < s.line.length; i++) {
      const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((x - p[0]) * d[0] + (z - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
      assert.ok(Math.hypot(x - p[0] - d[0] * t, z - p[1] - d[1] * t) > s.width / 2, `${year} ${s.id}`);
    }
  }
});

test('the measures of the front, off three photographs of 1958 and a view of today solved together', () => {
  const { points } = drawn(row('fonte-nova-avenue'), 0, 1934), half = (y0: number, y1: number, z = -9) => Math.max(...points.filter(([, y, d]) => y > y0 && y < y1 && d > z).map(([x]) => Math.abs(x)));
  const top = (x0: number, x1: number) => Math.max(...points.filter(([x]) => Math.abs(x) >= x0 && Math.abs(x) <= x1).map(([, y]) => y)), near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 0.05, `${what}: ${a} for ${b}`);
  near(top(0, 9), 5.81, 'the crown'); near(half(4.19, 4.22), 1.426, 'the cornice'); near(half(0.88, 0.91, 0.5), 2.66, 'the trough'); near(top(2.8, 3.05), 2.86, 'the pyramids'); near(half(2.1, 2.17), 3.19, 'the pedestals'); near(Math.max(...points.filter(([, y]) => y > 0.8).map(([, , z]) => z)), 1.08 + 0.045, 'the rim');
});

test('masks that pour, arms and a tablet carved by themselves at arm\'s length', () => {
  const { points } = drawn(row('fonte-nova-avenue'), 0, 1934), carved = (x0: number, x1: number, y0: number, y1: number) => points.filter(([x, y, z]) => x > x0 && x < x1 && y > y0 && y < y1 && z > 0.005).length / 3;
  for (const s of [-1, 1]) assert.ok(carved(Math.min(s * 0.35, s * 0.95), Math.max(s * 0.35, s * 0.95), 1.24, 2.0) > 2000, `mask ${s}`);
  assert.ok(carved(-0.4, 0.4, 2.7, 3.66) > 2000, 'the arms of the town'); assert.ok(carved(-0.5, 0.5, 4.21, 5.81) > 2000, 'the arms of the king'); assert.ok(carved(-0.7, 0.7, 2.08, 2.62) > 600, 'the tablet');
});

test('the chamber of 1749 only on its first place; the niche and its tiles only today', () => {
  const back = (id: string, y: number) => Math.min(...drawn(row(id), 0, y).points.map(([, , z]) => z));
  assert.ok(back('fonte-nova', 1873) < -5 && back('fonte-nova-avenue', 1934) > -0.8);
  const now = drawn(row('fonte-nova-steps'), 0, 2026), high = now.points.reduce((t, [, y]) => Math.max(t, y), 0); assert.ok(now.names.includes('azulejoBlue') && !drawn(row('fonte-nova'), 0, 1873).names.includes('azulejoBlue'));
  // the beam of the niche at 33.0 m and the landing at 26.27 m on the laser survey; the obelisks stand some 1.3 m over it
  assert.ok(Math.abs(high - 8) < 0.15, `${high}`); assert.ok(now.points.some(([x, y]) => Math.abs(Math.abs(x) - 3.8) < 0.1 && Math.abs(y - 6.73) < 0.08));
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const [year, id] of YEARS) if (id) for (const [detail, most] of [[0, year === 2026 ? 54000 : 36000], [1, 1500], [2, 600]] as const) {
    const { points, names } = drawn(row(id), detail, year); assert.ok(points.length > 0 && points.flat().every(Number.isFinite)); for (const n of names) assert.ok(n in PALETTE, n);
    assert.ok(points.length / 3 <= most, `${id} detail ${detail}: ${points.length / 3}`); assert.ok(points.reduce((t, [x, y, z]) => Math.min(t, y - land(x, z)), 9) < -0.25);
  }
});
