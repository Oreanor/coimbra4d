import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Street } from '../lib/town/city.ts';
import { EDGES, pavementAt, VIEIRA, vieiraEdges1960 } from '../lib/town/monuments/vieira1960.ts';
import { tramSections1960 } from '../lib/town/monuments/tram1960.ts';
import { pavingsOf } from '../lib/town/paving.ts';
import { pathOf } from '../lib/town/walls.ts';

// Rua Padre António Vieira about 1960, with its pavement on one side: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1208
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const streets = read('streets') as Street[], of = (id: string) => streets.find((s) => s.id === id)!, way = pathOf(VIEIRA.line);
const live = (year: number) => streets.filter((s) => s.from <= year && (s.to ?? Infinity) > year);
const made = (detail: Detail, slope = 0, road = of(VIEIRA.id)) => { const kit = new MeshKit(); vieiraEdges1960(kit, road, (x) => slope * x, detail); return [...kit.finish()].map(([matter, g]) => { const q = g.getAttribute('position'); return { matter, at: Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i), q.getZ(i)] as const) }; }); };

test('the street of the module is that of the map, between the burial of the old one and the kerbs of today', () => {
  const w = of(VIEIRA.id); assert.deepEqual([w.kind, w.width, w.line], [VIEIRA.kind, VIEIRA.width, VIEIRA.line]);
  for (const e of [w, of(`${VIEIRA.id}-2`)]) assert.deepEqual([e.from, e.to], [1950, 1975]);
  for (const [year, ids] of [[1934, ['rua-abilio-roque']], [1960, [VIEIRA.id, `${VIEIRA.id}-2`]], [2026, ['rua-padre-antonio-vieira']]] as const) assert.deepEqual(live(year).map((s) => s.id).filter((id) => /abilio-roque|padre-antonio-vieira/.test(id)), ids);
  assert.deepEqual(of(`${VIEIRA.id}-2`).line.at(-1), VIEIRA.line[0]);
});
test('bare setts with a pavement towards the valley and earth by the wall', () => {
  const paving = pavingsOf(live(1960), 1960).get(of(VIEIRA.id))!; assert.equal(paving.way, 'cobbles'); assert.ok(!paving.side);
  const u = ([x, , z]: readonly [number, number, number]) => { const n = way.nearest([x, z]), p = way.spot(n.s); return { s: n.s, u: (x - p.x) * p.nx + (z - p.z) * p.nz }; };
  const parts = made(0), walk = parts.find((p) => p.matter === 'marble')!, earth = parts.find((p) => p.matter === 'pathEarth')!;
  // the normal of the line points to the north, where the villas and the avenue below are
  assert.ok(way.spot(100).nz < -0.5);
  for (const p of walk.at) { const q = u(p); assert.ok(q.u > 3.1 && q.u < 3.1 + pavementAt(q.s) + 0.2, `${q.s.toFixed(0)}: ${q.u.toFixed(2)}`); }
  for (const p of earth.at) assert.ok(u(p).u < -2.9 && u(p).u > -3.1 - EDGES.earth - 0.3);
  assert.ok(pavementAt(100) === 2.5 && pavementAt(300) === 1.35);
});
test('the track keeps to the setts, and its two parts meet at the corner', () => {
  const [a] = tramSections1960(of(VIEIRA.id)), [b] = tramSections1960(of(`${VIEIRA.id}-2`)), line = pathOf(a.line); assert.deepEqual(a.line.at(-1), b.line[0]);
  for (let s = 40; s < line.length; s += 4) { const p = line.spot(s), n = way.nearest([p.x, p.z]); if (n.s > 30 && n.s < way.length - 30) assert.ok(n.away < 2.5, `${s}: ${n.away.toFixed(2)}`); }
});
test('the lane by the last arch of the aqueduct is rolled earth in 1960 and paved today', () => {
  const lane = (year: number) => pavingsOf(live(year), year, read('quarters')).get(of(year < 2000 ? 'rua-do-arco-da-traicao' : 'rua-do-arco-da-traicao-2000'))!.way;
  assert.equal(lane(1960), 'gravel'); assert.notEqual(lane(2026), 'gravel');
});
test('the pavement goes up with the setts where the houses below keep the street level', () => {
  const top = (built?: string) => Math.max(...made(0, 0, { ...of(VIEIRA.id), ...(built && { built }) } as Street).flatMap((p) => p.at.map((q) => q[1]))), steep = (built?: string) => { const kit = new MeshKit(), road = { ...of(VIEIRA.id), ...(built && { built }) } as Street; vieiraEdges1960(kit, road, (_x, z) => 0.5 * z, 0); const g = new Map(kit.finish()).get('marble')!.getAttribute('position'); let y = 0; for (let i = 0; i < g.count; i++) y += g.getY(i) - 0.5 * g.getZ(i); return y / g.count; };
  assert.ok(top() < 0.6); assert.ok(steep('3'.repeat(40)) > steep() + 0.8, `${steep()} ${steep('3'.repeat(40))}`);
});
test('the same each time, lighter from afar, nothing from the air', () => {
  const count = (detail: Detail) => made(detail).reduce((n, p) => n + p.at.length, 0);
  assert.equal(count(0), count(0)); assert.ok(count(1) < count(0)); assert.equal(count(2), 0);
  for (const { at } of made(0, 0.05)) for (const p of at) assert.ok(p.every(Number.isFinite));
});
