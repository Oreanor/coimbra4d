import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { CITY_PARK_KINDS } from '../lib/town/monuments/cityPark.ts';
import { BENCHES, CARPET, HEDGES, KIOSK, LAMPS, LAWNS, OVAL, PALM, QUAY_BEDS, QUAY_LAMPS, ROSETTE, ROUND } from '../lib/town/monuments/cityParkPlan.ts';
import { trainSections, tramSections } from '../lib/town/monuments/tram.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';

// The city park and the walk of Avenida Navarro in 1934, ticket 1049; dossier: sites/coimbra-timeline/dossiers/era-details.md
const data = <T,>(name: string) => JSON.parse(readFileSync(`data/${name}.json`, 'utf8')) as T, now = <T extends { from: number; to?: number }>(all: T[]) => all.filter((it) => it.from <= 1934 && (it.to ?? Infinity) > 1934);
const streets = now(data<Street[]>('streets')), monuments = now(data<Monument[]>('monuments')), street = (id: string) => streets.find((s) => s.id === id)!;
const greens = now(data<{ id: string; at?: P[]; from: number; to?: number }[]>('greens')), trees = greens.filter((g) => /^1934-(alameda|river-walk|park|portagem-young|quay-garden|lousa)/.test(g.id)).flatMap((g) => g.at ?? []);
const inside = ([x, z]: P, ring: readonly P[]) => ring.reduce((c, [a, b], i) => { const [u, v] = ring[(i + ring.length - 1) % ring.length]; return (b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a ? !c : c; }, false);

test('the trees of the avenue and the park keep off the rails and the roadway', () => {
  assert.ok(trees.length > 550, `${trees.length} trees`);
  const lines = [...streets.flatMap((s) => [...tramSections(s), ...trainSections(s)].map((t) => pathOf(t.line))), pathOf(street('linha-da-lousa-1906').line)], road = pathOf(street('avenida-emidio-navarro-1888').line);
  const bad = trees.filter((p) => lines.some((l) => l.nearest(p).away < 2.2) || road.nearest(p).away < 3.6);
  assert.deepEqual(bad, []);
});

test('two rows of planes stand along the tram, one on each side of it and of the railway', () => {
  const tram = pathOf(tramSections(street('alameda-emidio-navarro-1888'))[0].line), rail = pathOf(street('linha-da-lousa-1906').line), row = (id: string) => greens.find((g) => g.id === id)!.at!;
  const near = (p: P) => p[0] > -250 && p[0] < -40;
  const [town, park] = [row('1934-alameda-town-side').filter(near), row('1934-alameda-park-side').filter(near)];
  assert.ok(town.length > 40 && park.length > 25, `${town.length}, ${park.length}`);
  assert.ok(town.every((p) => tram.nearest(p).away < rail.nearest(p).away) && park.every((p) => rail.nearest(p).away < tram.nearest(p).away));
});

test('lawns, beds, lamps and kiosk lie in the park, and nothing stands in a tree', () => {
  const park = street('parque-da-cidade-1926').line, garden = street('jardim-navarro-1888').line;
  for (const [name, ring] of Object.entries(LAWNS)) assert.ok(ring.every((p) => inside(p, park)), `lawn ${name}`);
  for (const p of [CARPET, ROSETTE, PALM, KIOSK, OVAL.at, ...LAMPS, ...HEDGES.flat(), ...BENCHES.map(([x, z]): P => [x, z])]) assert.ok(inside(p, park), `${p}`);
  for (const bed of QUAY_BEDS) assert.ok(bed.every((p) => inside(p, garden)), `${bed[0]}`);
  for (const p of [...LAMPS, ...QUAY_LAMPS]) assert.ok(trees.every(([x, z]) => Math.hypot(x - p[0], z - p[1]) > 1.1), `lamp ${p}`);
  assert.ok(trees.every((t) => Math.hypot(t[0] - KIOSK[0], t[1] - KIOSK[1]) > 3.4 && Math.hypot(t[0] - ROSETTE[0], t[1] - ROSETTE[1]) > ROUND - 0.5));
  // the walks between the lawns are open: no lawn runs into another
  const all = Object.entries(LAWNS); for (const [a, r] of all) for (const [b, s] of all) if (a !== b) assert.ok(!r.some((p) => inside(p, s)), `${a} in ${b}`);
});

test('the oval beds by the landing place lie level: the bank under its strip of street does not lift them', () => {
  // the land as it is there: level up to the strip, then down to the river
  const wall: P[] = [[-341, 260], [-286.5, 311]], [a, b] = wall, l = Math.hypot(b[0] - a[0], b[1] - a[1]), land = (x: number, z: number) => { const d = ((b[0] - a[0]) * (a[1] - z) - (b[1] - a[1]) * (a[0] - x)) / l; return 23 - 6 * Math.max(0, Math.min(1, (10.5 - d) / 14)); };
  const lawns = monuments.find((m) => m.id === 'city-park-lawns-1926')!, [X, Z] = lawns.at;
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); CITY_PARK_KINDS[lawns.kind](kit, { ...lawns, floor: 0 }, (x, z) => land(x + X, z + Z), detail, 1934);
    const high: number[] = []; for (const [, g] of kit.finish()) { const p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) if (n.getY(i) > 0.5 && ['O1', 'O2', 'O3'].some((k) => LAWNS[k].some((q) => Math.hypot(q[0] - p.getX(i) - X, q[1] - p.getZ(i) - Z) < 0.2))) high.push(p.getY(i)); }
    assert.ok(high.length > 20 && Math.max(...high) - Math.min(...high) < 0.12, `${detail}: ${high.length}, ${(Math.max(...high) - Math.min(...high)).toFixed(2)}`);
  }
});

test('each part keeps to its share of triangles and to known materials, over uneven land too', () => {
  const parts = monuments.filter((m) => CITY_PARK_KINDS[m.kind]); assert.deepEqual(parts.map((m) => m.id).sort(), ['city-park-1926', 'city-park-lawns-1926', 'navarro-quay-garden']);
  for (const m of parts) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), ground = (x: number, z: number) => 0.3 * Math.sin(x / 19) + 0.2 * Math.cos(z / 23); CITY_PARK_KINDS[m.kind](kit, m, ground, detail, 1934);
    let n = 0, low = Infinity; for (const [matter, g] of kit.finish()) { assert.ok(PALETTE[matter], matter); const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i))); if (matter === 'lawn' && detail === 0) low = Math.min(low, p.getY(i) - ground(p.getX(i), p.getZ(i))); } }
    assert.ok(n > 4 && n <= [15000, 3000, 300][detail], `${m.id} ${detail}: ${n}`);
    if (detail === 0) assert.ok(low > -0.3, `${m.id}: ${low.toFixed(2)}`);
  }
});
