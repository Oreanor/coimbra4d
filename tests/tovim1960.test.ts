import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { P, Street } from '../lib/town/city.ts';
import { PAVEMENT, TOVIM_ROAD, tovimPavement } from '../lib/town/monuments/tovim1960.ts';
import { NORTH, tramSections1960 } from '../lib/town/monuments/tram1960.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { pathOf } from '../lib/town/walls.ts';

// The road of the tram to Tovim: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1210
const streets = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[], of = (id: string) => streets.find((s) => s.id === id)!;
const beside = (road: Street, [x, z]: P) => { const way = pathOf(road.line), n = way.nearest([x, z]), p = way.spot(n.s); return { s: n.s, u: (x - p.x) * p.nx + (z - p.z) * p.nz }; };

test('8.3 m of setts level with the earth beside them, and nobody lays a city pavement there', () => {
  for (const id of ['rua-brigadeiro-correia-cardoso', TOVIM_ROAD, 'rua-brigadeiro-correia-cardoso-4']) {
    const w = of(id), p = pavingOf(w, 1960); assert.deepEqual([p.way, p.walk], ['cobbles', 'earth']); assert.ok(Math.abs(w.width - 2 * p.side! - 8.3) < 1e-9 && p.high! < 0.05);
    assert.notEqual(pavingOf(w, 2026).way, 'cobbles');
  }
});
test('the track keeps to the northern edge, and a car clears the setts and the houses', () => {
  const east = of(TOVIM_ROAD), [{ line }] = tramSections1960(east);
  for (const p of line.slice(1)) { const { u } = beside(east, p); assert.ok(Math.abs(u + NORTH) < 0.15, `${p}: ${u}`); }
  assert.ok(8.3 / 2 - NORTH > 1.05 + 0.4);
  const west = of('rua-brigadeiro-correia-cardoso'); for (const p of tramSections1960(west)[0].line) { const way = pathOf(west.line), { away } = way.nearest(p); assert.ok(away < 2.6, `${p}: ${away}`); }
});
test('one pavement, before the two houses on the other side, and up to their walls', () => {
  const road = of(TOVIM_ROAD); for (const c of [[2476.1, -721.2], [2472, -727.4], [2479.9, -715.1]] as P[]) { const { s, u } = beside(road, c); assert.ok(s > PAVEMENT.from && s < PAVEMENT.to && Math.abs(u - PAVEMENT.outer) < 0.2, `${s} ${u}`); }
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); tovimPavement(kit, road, () => 0, detail); const parts = new Map(kit.finish()), n = parts.size;
    if (n) assert.ok(parts.has('slabWorn') && parts.has('stone'));
    if (detail === 2) assert.equal(n, 0); else assert.ok(n > 0);
  }
});
