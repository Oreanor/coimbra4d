import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument, Town } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { novoGroups, novoSites } from '../lib/town/monuments/novoSites.ts';

const college = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter(it => it.id.startsWith('colegio-novo'));
const stands = (year: number) => { const town = { year, monuments: college.filter(it => (it.from ?? 0) <= year && (it.to ?? 9999) > year) } as unknown as Town; novoSites(town); return town.monuments; };
const points = (it: Monument, detail: 0 | 1 | 2, year: number) => {
  const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => -1, detail, year);
  return [...kit.finish()].flatMap(([matter, g]) => { const f = g.index ? g.toNonIndexed() : g, p = f.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ matter, v: new Vector3().fromBufferAttribute(p, i) })); });
};
const span = (all: readonly Vector3[], k: 'x' | 'y' | 'z') => all.reduce((a, v) => [Math.min(a[0], v[k]), Math.max(a[1], v[k])], [9e9, -9e9]);
const carved = (all: ReturnType<typeof points>) => all.filter(p => p.matter === 'carvedAncaPale').map(p => p.v);

test('each saint stands as long as its host', () => {
  const ids = (year: number) => stands(year).filter(it => it.kind === 'novoFigures').map(it => it.id).sort();
  assert.deepEqual(ids(1600), []); assert.deepEqual(ids(1606), ['novo-arch-augustine', 'novo-arch-theotonius']);
  assert.deepEqual(ids(1873), Object.keys(novoGroups).sort()); assert.deepEqual(ids(2026), ['novo-augustine', 'novo-canon']);
  for (const it of stands(1873).filter(m => m.kind === 'novoFigures')) { const host = college.find(m => m.id === novoGroups[it.id].host)!; assert.deepEqual([it.at, it.turn, it.floor, it.from, it.to], [host.at, host.turn, host.floor, host.from, host.to]); }
});

test('near at hand the carving takes the place of the plain mass, and is not too heavy', () => {
  const all = stands(1873), host = all.find(it => it.id === 'colegio-novo')!; let sum = 0;
  for (const it of all.filter(m => m.kind === 'novoFigures')) { const n = points(it, 0, 1873).length / 3; sum += n; assert.ok(n > 8000 && n < 24000, `${it.id} ${n}`); assert.equal(points(it, 1, 1873).length + points(it, 2, 1873).length, 0); }
  assert.ok(sum < 80000, String(sum)); assert.equal(carved(points(host, 0, 2026)).length, 0);
  const plain = carved(points(host, 1, 2026));
  for (const [id, side] of [['novo-augustine', -1], ['novo-canon', 1]] as const) {
    const there = plain.filter(v => v.x * side > 0), own = carved(points(all.find(it => it.id === id)!, 0, 1873));
    for (const k of ['x', 'z'] as const) { const [a, b] = span(there, k), [c, d] = span(own, k); assert.ok(Math.abs((a + b) / 2 - (c + d) / 2) < 0.3, `${id} ${k}`); }
  }
});

test('each has its height and stays inside its niche', () => {
  const all = stands(1873);
  // (height with the plinth, m; the bishop's with his mitre 1.96 on the photograph of 1973)
  for (const [id, high, half] of [['novo-augustine', 1.96, .5], ['novo-canon', 1.9, .5], ['novo-arch-theotonius', 1, .4], ['novo-arch-augustine', 1.02, .4]] as const) {
    const { feet, turn } = novoGroups[id], v = carved(points(all.find(it => it.id === id)!, 0, 1873)), a = turn * Math.PI / 180, [low, top] = span(v, 'y');
    assert.ok(Math.abs(top - low - high) < .03, `${id} ${top - low}`); assert.ok(Math.abs(low - feet[1]) < .06, `${id} ${low}`);
    const across = v.map(p => (p.x - feet[0]) * Math.cos(a) - (p.z - feet[2]) * Math.sin(a)), out = v.map(p => (p.x - feet[0]) * Math.sin(a) + (p.z - feet[2]) * Math.cos(a));
    assert.ok(Math.min(...across) > -half && Math.max(...across) < half, `${id} ${Math.min(...across)} ${Math.max(...across)}`);
    assert.ok(Math.min(...out) > -.34 && Math.max(...out) < .5, `${id} ${Math.min(...out)} ${Math.max(...out)}`);
  }
});
