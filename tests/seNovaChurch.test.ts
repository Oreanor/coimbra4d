import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { NOVA_CHOIR } from '../lib/town/monuments/modernChurches.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import type { Monument } from '../lib/town/city.ts';

const all: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
function draw(id: string, year: number, detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit(), m = all.find((it) => it.id === id)!, out: [string, number, number, number][] = [];
  MONUMENTS[m.kind](kit, m, () => 0, detail, year);
  for (const [k, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([k, p.getX(i), p.getY(i), p.getZ(i)]); }
  return out;
}
/** The highest corner within a box, of any material or one. */
const top = (v: ReturnType<typeof draw>, [x0, z0, x1, z1]: number[], k?: string) => Math.max(...v.filter((p) => (!k || p[0] === k) && p[1] >= x0 && p[1] <= x1 && p[3] >= z0 && p[3] <= z1).map((p) => p[2]));
const near = (a: number, b: number, e: number, what: string) => assert.ok(Math.abs(a - b) <= e, `${what}: ${a.toFixed(2)}, the survey has ${b}`);

test('the New Cathedral keeps to the heights of the laser survey', () => {
  for (const detail of [0, 1, 2] as const) {
    const v = draw('se-nova', 2026, detail);
    near(top(v, [-14, -31.95, 14, -12.3], 'tile'), 24.4, 0.4, 'the ridge of the nave');
    near(top(v, [8.6, -49.4, 14.4, -32], 'tile'), 23.7, 0.4, 'the arms of the crossing');
    near(top(v, [-9, -71.4, 9, -60], 'tile'), 24, 0.4, 'the chancel');
    near(top(v, [-14.2, -13, -7.6, -6]), detail === 2 ? 35 : 35.8, 0.9, 'a tower');
    near(top(v, [-8, -46, 8, -36]), 36.8, 0.6, 'the lantern');
  }
  near(top(draw('se-nova', 2026), [-15, -1, 15, 1]), 40.9, 0.3, 'the cross');
});

test('the chancel was lengthened after Elsden’s survey', () => {
  const end = (year: number) => Math.min(...draw('se-nova', year).map((p) => p[3]));
  assert.ok(end(NOVA_CHOIR - 1) > -60.3);
  assert.ok(end(1777) < -70.9 && end(1777) > -72);
});

test('the church of 1660 has no dome and its front no upper part', () => {
  const v = draw('se-nova-nave', 1660);
  assert.ok(top(v, [-9, -50, 9, -33]) < 12);
  assert.ok(top(v, [-6, -1, 6, 1], 'stone') < 21);
});

test('the corridor behind the church stays open under the lengthened chancel', () => {
  for (const year of [1660, 1777, 1873, 1934, 2026]) {
    const monuments = all.filter((m) => ['jesus-college', 'se-nova', 'se-nova-nave', 'se-nova-sacristy', 'se-nova-cloister'].includes(m.id) && m.from <= year && year < (m.to ?? Infinity));
    const s = new Solids({ year, houses: [], walls: [], monuments: monuments as never }), j = monuments.find((m) => m.id === 'jesus-college')!, t = j.turn * Math.PI / 180, floor = j.floor ?? 0;
    for (let x = -22; x <= 18; x += 0.5) assert.equal(s.blocked(toLngLat(j.at[0] - Math.cos(t) * x - Math.sin(t) * 4.35, j.at[1] - Math.sin(t) * x + Math.cos(t) * 4.35), floor + 1.7, () => floor), false, `${year}, x ${x}`);
  }
});
