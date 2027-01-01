import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { JOINTS, LODGING } from '../lib/town/monuments/claraLodging.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], it = all.find(m => m.id === 'santa-clara-lodging')!;
const drawn = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(), at: [number, number, number][] = []; let faces = 0; MONUMENTS[it.kind](kit, it, () => -2, detail, year);
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); faces += p.count / 3; for (let i = 0; i < p.count; i++) at.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  assert.ok(at.flat().every(Number.isFinite));
  return { faces, x: [Math.min(...at.map(p => p[0])), Math.max(...at.map(p => p[0]))], high: (a: number, b: number) => Math.max(...at.filter(p => p[0] > a && p[0] < b && p[2] < 0.1).map(p => p[1])) };
};

test('the lodging stands from the end of the 17th century to today, in one place', () => {
  assert.ok(it.from > 1691 && it.from < 1777 && !it.to);
  for (const y of [1777, 1873, 1934, 2026]) { const d = drawn(y, 0); assert.ok(Math.abs(d.x[0] - JOINTS.south) < 0.7 && Math.abs(d.x[1] - JOINTS.church) < 0.7, `${y}: ${d.x}`); }
});

test('its roofs are as the laser survey has them, the southern tower only today', () => {
  { const d = drawn(1873, 1); assert.ok(Math.abs(d.high(-36, -0.5) - LODGING.ridge) < 0.3 && d.high(0.5, 22) >= LODGING.highRidge); }
  assert.ok(drawn(1934, 0).high(-35.5, -32) < 14.5 && drawn(2026, 0).high(-35.5, -32) > 15);
});

test('it is lighter from afar', () => { for (const y of [1873, 2026]) { const f = ([0, 1, 2] as const).map(d => drawn(y, d).faces); console.log(y, f); assert.ok(f[0] < 30000 && f[1] < f[0] * 0.6 && f[2] < f[1] * 0.5); } });
