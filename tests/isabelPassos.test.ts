import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { ISABEL_PASSO_KINDS } from '../lib/town/monuments/passosIsabel.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const read = (n: string) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const all = (read('monuments') as Monument[]).filter((m) => m.kind === 'isabelPasso');

test('one chapel in 1570, three from 1660 to 1934, houses of the map in 2026', () => {
  assert.deepEqual([1500, 1570, 1660, 1777, 1873, 1934, 2026].map((y) => all.filter((m) => m.from <= y && y < (m.to ?? 9999)).map((m) => m.look!.which).sort().join()), ['', 'first', 'first,second,third', 'first,second,third', 'first,second,third', 'first,second,third', '']);
});
test('each stands on its outline, its front to the road, its roof on top', () => {
  for (const m of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d, h] = m.size; ISABEL_PASSO_KINDS[m.kind](kit, m, () => 0, detail, m.from); let top = 0;
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; top = Math.max(top, y); assert.ok(Math.abs(x) < w / 2 + 1.4 && z < 0.3 && z > -d - 0.6, `${m.id} ${detail} ${key} ${x} ${z}`); } }
    assert.ok(Math.abs(top - h) < 0.6, `${m.id} ${top} ${h}`);
  }
});
test('no tiles before 1750, tiles after', () => {
  for (const m of all.filter((k) => k.from < 1750)) for (const year of [1660, 1777]) { const kit = new MeshKit(); ISABEL_PASSO_KINDS[m.kind](kit, m, () => 0, 0, year); assert.equal([...kit.finish()].some(([key]) => key.startsWith('azulejo')), year > 1750, `${m.id} ${year}`); }
});
test('the slope round the second chapel is bare until 1900 (Laurent, 1869)', () => {
  const it = (read('gone-houses') as { id: string; bare?: boolean; to: number; outline: number[][] }[]).find((g) => g.id === 'passo-segundo-open')!; assert.ok(it.bare && it.to === 1900);
});
