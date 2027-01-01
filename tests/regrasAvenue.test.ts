import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { inRing } from '../src/geometry/planar.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { AVENUE, BEND, BOLLARD, LAWN, LOW, MASTS, regrasCuts, REGRAS_AVENUE_KINDS, ROUND, TERRACE } from '../lib/town/monuments/regrasAvenue.ts';
import { pathOf } from '../lib/town/walls.ts';
import { CITY_ORIGIN } from '../cities/active.ts';
import { oldLand } from '../scripts/oldLand.mjs';

// The avenue beyond the bridge of 1954: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1207
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const streets = read('streets') as Street[], it = (read('monuments') as Monument[]).find((m) => m.id === 'regras-avenue-1954')!, way = pathOf(AVENUE.line), inner = streets.find((s) => s.id === 'rua-joao-das-regras-1960')!, before = pathOf(inner.line);
const { laid } = oldLand(CITY_ORIGIN, 1960);
const made = (detail: Detail) => { const kit = new MeshKit(); REGRAS_AVENUE_KINDS[it.kind](kit, it, (x, z) => laid(x + it.at[0], z + it.at[1], 21) - it.floor!, detail, 1960); return [...kit.finish()].map(([matter, g]) => { const q = g.getAttribute('position'); return { matter, p: Array.from({ length: q.count }, (_, i) => [q.getX(i) + it.at[0], q.getY(i) + it.floor!, q.getZ(i) + it.at[1]] as const) }; }); };

test('the avenue of the module is that of the map, and only between the bridge of 1954 and the works of about 1963', () => {
  const w = streets.find((s) => s.id === AVENUE.id)!; assert.deepEqual([w.kind, w.width, w.line], [AVENUE.kind, AVENUE.width, AVENUE.line]);
  for (const e of [w, inner, it]) assert.deepEqual([e.from, e.to], [1954, 1963]);
  assert.equal(streets.find((s) => s.id === 'avenida-joao-das-regras')!.from, 1963);
});
test('the lawn, the parapet and the masts keep off both roadways', () => {
  for (const p of LAWN) { assert.ok(way.nearest(p).away > 7.5, `the avenue at ${p}: ${way.nearest(p).away}`); assert.ok(before.nearest(p).away > 4.3, `the street at ${p}: ${before.nearest(p).away}`); }
  for (const p of [...TERRACE, ...ROUND, ...BEND]) assert.ok(way.nearest(p).away > 9.15, `${p}`);
  for (const p of [...MASTS, BOLLARD]) { assert.ok(way.nearest(p).away > 6.5, `${p}`); assert.ok(before.nearest(p).away > 3.3, `${p}: ${before.nearest(p).away}`); }
  assert.ok(MASTS.length > 10);
});
test('the street stands on its bank and the gardens lie low, with the land left out between them', () => {
  const cut = (p: P, h: number, year = 1960) => regrasCuts.some((c) => inCut(c, ...p, h, year));
  for (let s = 45; s < 285; s += 10) for (const u of [-9, 0, 5]) { const q = way.spot(s), h = laid(q.x + q.nx * u, q.z + q.nz * u, 15); assert.ok(h > 21.7 && h < 24.4, `${s} ${u}: ${h}`); }
  for (const p of [[-600, 660], [-560, 640], [-500, 600]] as P[]) assert.ok(Math.abs(laid(...p, 21) - 18.5) < 0.3, `${p}: ${laid(...p, 21)}`);
  for (const p of [[-590, 592], [-620, 625], [-650, 640], [-530, 545]] as P[]) { assert.ok(cut(p, 21)); assert.ok(!cut(p, LOW - 0.1)); assert.ok(!cut(p, 21, 1934) && !cut(p, 21, 2026)); }
  for (const p of [[-600, 585], [-650, 620], [-645, 626], [-566, 553]] as P[]) assert.ok(!cut(p, 21), `${p}`);
  const other = oldLand(CITY_ORIGIN, 1934).laid; for (const p of [[-600, 660], [-520, 620]] as P[]) assert.equal(other(...p, 21), 21);
});
test('the wall goes down to the gardens and the parapet has openings one sees through', () => {
  const all = made(0), stone = all.filter((m) => m.matter === 'stoneOld').flatMap((m) => m.p), white = all.filter((m) => m.matter === 'white').flatMap((m) => m.p);
  assert.ok(Math.min(...stone.map((p) => p[1])) < LOW && Math.max(...stone.map((p) => p[1])) > 21.5);
  for (const [x, , z] of stone) assert.ok(way.nearest([x, z]).away > 8.8, `${x}, ${z}: ${way.nearest([x, z]).away}`);
  assert.ok(white.length > 4000, String(white.length)); for (const m of all) for (const p of m.p) assert.ok(p.every(Number.isFinite));
});
test('it is the same each time, and lighter from afar', () => {
  const size = (d: Detail) => made(d).reduce((n, m) => n + m.p.length, 0); assert.deepEqual(made(0), made(0));
  const [a, b, c] = [size(0), size(1), size(2)]; assert.ok(b < a / 2 && c < b, `${a} ${b} ${c}`);
  assert.ok(!inRing(...BOLLARD, LAWN));
});
