import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { LAZARO_KINDS } from '../lib/town/monuments/saoLazaro.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument, Street } from '../lib/town/city.ts';

const read = (n: string) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8')), all = (read('monuments') as Monument[]).filter((m) => m.site === 'hospital-de-sao-lazaro'), streets = read('streets') as Street[];
const at = (y: number) => all.filter((m) => m.from <= y && y < (m.to ?? 9999)).map((m) => m.id);
const toWorld = (m: Monument, x: number, z: number) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z]; };

test('the leper house stands from its will to 2009', () => {
  assert.deepEqual([1185, 1395, 1500, 1570, 1777, 1873, 1934, 2026].map(at), [[], ['lazaro-hospital-old'], ['lazaro-hospital-old', 'lazaro-lourenco'], ['lazaro-hospital-1505', 'lazaro-lourenco'], ['lazaro-hospital-1700', 'lazaro-lourenco'], ['lazaro-hospital-1840'], ['lazaro-hospital'], []]);
});
test('the ward for men lies on its remains of 2004', () => {
  // sites/coimbra-timeline/fit/lazaro-1803.py: north-west corners of the long roof, and its south-east end
  const m = all[0], S = 0.078, p = (px: number, py: number) => toWorld(m, (1271 - py) * S - 14.3, (px - 640) * S);
  for (const [q, t] of [[p(597, 1271), [-801, -754]], [p(349, 1271), [-786.9, -740.8]]]) assert.ok(Math.hypot(q[0] - t[0], q[1] - t[1]) < 0.5, `${q}`);
});
test('no road or lane runs through a wall', () => {
  const inside = (o: readonly (readonly [number, number] | readonly number[])[], x: number, z: number) => o.reduce((odd, [a, b], i) => { const [c, d] = o[(i + 1) % o.length]; return b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a ? !odd : odd; }, false);
  for (const s of streets) if (s.kind !== 'square' && s.line.some((p) => Math.hypot(p[0] + 795, p[1] + 740) < 80)) for (const m of all) {
    // (in a year that is shown: the lane of today came when the ward was going)
    if (![1395, 1500, 1570, 1660, 1777, 1873, 1934].some((y) => [s, m].every((t) => (t.from ?? 0) <= y && y < (t.to ?? 9999)))) continue;
    const [w, d] = m.size, o = m.outline ?? [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]].map(([x, z]) => toWorld(m, x, z));
    for (let i = 1; i < s.line.length; i++) for (let k = 0; k <= 60; k++) { const [x, z] = [0, 1].map((j) => s.line[i - 1][j] + (s.line[i][j] - s.line[i - 1][j]) * k / 60); assert.ok(!inside(o, x, z), `${s.id} ${m.id} ${x} ${z}`); }
  }
});
test('every form is sound and keeps to its plot', () => {
  for (const m of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d] = m.size; LAZARO_KINDS[m.kind](kit, m, () => -1.2, detail, m.from);
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok([p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)); assert.ok(Math.abs(p.getX(i)) < w / 2 + 1 && p.getZ(i) > -d - 1 && p.getZ(i) < 1, `${m.id} ${key} ${p.getX(i)} ${p.getZ(i)}`); } }
  }
});
