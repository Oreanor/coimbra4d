import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { readPlants } from '../lib/plantData.ts';
import { SPECIES } from '../lib/species.ts';
import { MeshKit } from '../lib/town/build.ts';
import { stands, type Street } from '../lib/town/city.ts';
import { sown, type Green } from '../lib/town/greens.ts';
import { courtPlantLevel } from '../lib/town/monuments/modernUniversity.ts';
import { escolas } from '../lib/town/monuments/escolas.ts';
import { tramRails, tramSection } from '../lib/town/monuments/tram.ts';
import { buildWay, pavingOf } from '../lib/town/ways.ts';

const data = <T>(name: string): T => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url), 'utf8'));
const streets = data<Street[]>('streets').filter((s) => stands(s, 1934));
const greens = data<Green[]>('greens').filter((g) => (g.onSquare && !/^(camoes|aac)-/.test(g.id)) || g.id.startsWith('court-hedge-1870'));
const flat = () => 0;
const pub = process.env.PUB ?? fileURLToPath(new URL('../public/', import.meta.url));

test('the University court has two distinct gardens, then the open terreiro', () => {
  const materials = (year: number) => {
    const kit = new MeshKit();
    escolas(kit, flat, 0, year);
    return kit.finish();
  };
  assert.ok(!materials(1777).has('hedge'));
  assert.ok(materials(1873).has('leaf'));
  assert.ok(materials(1934).has('pathSand'));
  assert.ok(!materials(2026).has('hedge'));
  assert.ok(materials(2026).has('setts'));
});

test('the packed plants include the surveyed trees above the terrace, not buried in the terrain', () => {
  for (const [year, id, n] of [[1873, 'y1873', 57], [1934, 'y1934', 49], [2026, 'today', 16]] as const) {
    const expected = sown(greens, [], year, 300);
    assert.equal(expected.filter((p) => p.id !== 'box').length, n);
    assert.equal(expected.filter((p) => p.id === 'araucaria').length, year === 1934 ? 1 : 0);
    const file = join(pub, id, 'plants.bin.gz');
    if (!existsSync(file)) continue;
    const raw = gunzipSync(readFileSync(file));
    const pl = readPlants(raw), per = raw[3] || 10;
    const key = (x: number, z: number, species: string) => [Math.round(x * per), Math.round(z * per), species].join(',');
    const found = new Map<string, number>();
    for (let i = 0; i < pl.count; i++) {
      if (courtPlantLevel(pl.x[i], pl.y[i], year) === null) continue;
      found.set(key(pl.x[i], pl.y[i], SPECIES[pl.kind[i] >> 3].id), pl.h[i]);
    }
    for (const p of expected) {
      assert.ok(p.row);
      const k = key(p.x, p.y, p.id);
      assert.ok(found.has(k), id + ' missing ' + k);
      assert.ok(Math.abs(found.get(k)! - courtPlantLevel(p.x, p.y, year)!) < 0.02);
    }
  }
});

test('the 1934 tramway is continuous from Estação Nova to Rua Larga and stops before the gate', () => {
  const connections = new Map<string, string[]>();
  for (const way of streets) {
    const section = tramSection(way);
    if (!section) continue;
    const a = section.line[0].join(','), b = section.line.at(-1)!.join(',');
    for (const [p, q] of [[a, b], [b, a]]) connections.set(p, [...(connections.get(p) ?? []), q]);
  }
  const route = new Set<string>();
  let point = '-525,36';
  while (point) {
    assert.ok(!route.has(point));
    route.add(point);
    const onward = connections.get(point)!.filter((p) => !route.has(p));
    assert.ok(onward.length <= 1);
    if (!onward.length) break;
    point = onward[0];
  }
  assert.equal(route.size, connections.size);
  assert.ok(route.has('216.5,89')); // under the arch
  assert.equal(point, '25,141.65');
  assert.ok(!tramSection(streets.find((s) => s.id === 'patio-das-escolas')!));
});

test('a metre of clear gauge, no railway sleepers, and no modern tram lines', () => {
  const kit = new MeshKit();
  tramRails(kit, { line: [[0, 0], [15, 0]] }, flat, flat, 0);
  const parts = kit.finish(), p = parts.get('lead')!.getAttribute('position');
  const offsets = Array.from({ length: p.count }, (_, i) => p.getZ(i));
  const inside = Math.min(...offsets.filter((z) => z > 0)) - Math.max(...offsets.filter((z) => z < 0));
  assert.ok(Math.abs(inside - 1) < 0.001);
  assert.deepEqual([...parts.keys()].sort(), ['iron', 'lead']);
  const street = streets.find((s) => s.id === 'rua-larga-velha')!;
  for (const year of [1873, 1934, 2026]) {
    const k = new MeshKit();
    buildWay(k, street, flat, 0, year);
    assert.equal(k.finish().has('lead'), year === 1934);
  }
  const modern = pavingOf({ kind: 'street', width: 16, id: 'rua-larga' }, 2026);
  assert.equal(modern.way, 'cobbles');
  assert.ok(!modern.lines);
});

test('the 125 risers of the Escadas Monumentais form five flights with four landings', () => {
  const ways = data<Street[]>('streets').filter((s) => s.id.startsWith('escadas-monumentais'));
  const kit = new MeshKit();
  for (const w of ways) buildWay(kit, w, (x) => 98 - (x - 280) * 0.3, 0, 2026, ways);
  const risers = kit.finish().get('stoneOld')!.getAttribute('position');
  assert.equal(risers.count, 125 * 6);
  const at = Array.from({ length: 125 }, (_, i) => {
    const xs = Array.from({ length: 6 }, (_, j) => risers.getX(i * 6 + j));
    return (Math.min(...xs) + Math.max(...xs)) / 2;
  });
  assert.deepEqual(at.flatMap((x, i) => i && x - at[i - 1] > 1 ? [i] : []), [25, 50, 75, 100]);
});
