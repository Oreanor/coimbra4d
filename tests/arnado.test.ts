import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { ARNADO_KINDS } from '../lib/town/monuments/arnado.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument, Street } from '../lib/town/city.ts';

const read = (n: string) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8')), all = (read('monuments') as Monument[]).filter((m) => m.site === 'capela-do-arnado'), streets = read('streets') as Street[];
const at = (y: number) => all.filter((m) => m.from <= y && y < (m.to ?? 9999)).map((m) => m.id);
const toWorld = (m: Monument, x: number, z: number) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z]; };
const chapel = all.find((m) => m.id === 'arnado-chapel')!;

test('one thing at a time stands on the Arnado, the chapel still in 1934', () => {
  assert.deepEqual([1395, 1500, 1570, 1660, 1777, 1873, 1934, 1936].map(at), [[], ['arnado-cross-old'], ['arnado-cross'], ['arnado-cross-shut'], ['arnado-chapel-1723'], ['arnado-chapel'], ['arnado-chapel'], []]);
});
test('the chapel lies on its corners of the plan of 1893', () => {
  // sites/coimbra-timeline/fit/costa-arnado.py
  for (const [x, z, p] of [[4.4, 0, [-638.6, -444.6]], [-4.4, 0, [-645.2, -438.8]], [4.4, -26.5, [-655.2, -465.2]], [-4.4, -26.5, [-663.9, -457.8]]] as const) { const q = toWorld(chapel, x, z); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < 2, `${q} ${p}`); }
});
test('the road goes by the chapel, not through it', () => {
  for (const id of ['rua-direita-de-fora-1535', 'rua-direita-de-fora', 'azinhaga-dos-cordoeiros-1700', 'azinhaga-dos-cordoeiros']) {
    const s = streets.find((k) => k.id === id)!;
    for (let i = 1; i < s.line.length; i++) for (let k = 0; k <= 40; k++) {
      const p = [0, 1].map((j) => s.line[i - 1][j] + (s.line[i][j] - s.line[i - 1][j]) * k / 40), a = chapel.turn * Math.PI / 180, dx = p[0] - chapel.at[0], dz = p[1] - chapel.at[1], x = -Math.cos(a) * dx - Math.sin(a) * dz, z = Math.sin(a) * dx - Math.cos(a) * dz;
      assert.ok(Math.abs(x) > 4.4 + s.width / 2 || z > 4.4 || z < -26.5 - s.width / 2, `${id} ${p}`);
    }
  }
});
test('every form is sound and keeps to its plot', () => {
  for (const m of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d] = m.size; ARNADO_KINDS[m.kind](kit, m, () => m.kind === 'arnadoChapel' ? -1.2 : -0.1, detail, m.from);
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok([p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)); assert.ok(Math.abs(p.getX(i)) < w / 2 + 1.5 && p.getZ(i) > -d - 0.6 && p.getZ(i) < 4.6, `${m.id} ${key}`); } }
  }
});
