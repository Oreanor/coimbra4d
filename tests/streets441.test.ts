import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inRing } from '../src/geometry/planar.ts';
import { stands, type House, type P, type Street, type Town } from '../lib/town/city.ts';
import { GUARDS, GUARDS_1500 } from '../lib/town/closes1570.ts';
import { pavingsOf } from '../lib/town/paving.ts';
import { WALK, WALKS } from '../lib/town/pracaWalks.ts';
import { pathOf } from '../lib/town/wallPath.ts';
import { buildWay } from '../lib/town/ways.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Tickets 440 and 441: the streets of 1395 and 1500. The climb from the gate of Almedina to the bishop's palace was paved before the flood of June 1411 (Trindade 2004, p. 128), the Praça had paved walks along its houses (p. 152, n. 104).
const all = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[], of = (year: number) => all.filter((s) => stands(s, year));
const town = (year: number) => { const file = new URL(`../public/y${year}/town.json.gz`, import.meta.url); return existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined; };
const ringOf = (h: House): P[] => h.outline ? [...h.outline] : [[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]].map(([u, v]): P => { const a = h.turn * Math.PI / 180; return [h.at[0] + Math.cos(a) * u - Math.sin(a) * v, h.at[1] + Math.sin(a) * u + Math.cos(a) * v]; });
const flat = (x: number, z: number) => x * 0.01 + z * 0.01;
const size = (way: Street, year: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildWay(kit, way, flat, detail, year); let n = 0; for (const [, g] of kit.finish()) n += g.getAttribute('position').count; return n; };

test('the climb from the gate to the bishop\'s palace is paved in 1395, the street that goes on from it is not', () => {
  const streets = of(1395), map = pavingsOf(streets, 1395), climb = streets.filter((s) => /^(arco-de-almedina|rua-de-quebra-costas|rua-borges-carneiro)-/.test(s.id));
  assert.equal(climb.length, 3); for (const s of climb) { assert.equal(map.get(s)!.way, 'cobbles', s.id); assert.equal(map.get(s)!.middle, 'paving', s.id); }
  assert.equal(map.get(streets.find((s) => s.id === 'rua-fernandes-tomas-900')!)!.way, 'earth');
});
test('about 1500 the climb and the Calçada are cobbled with a course of slabs', () => {
  const streets = of(1500), map = pavingsOf(streets, 1500), ours = streets.filter((s) => /^(arco-de-almedina|rua-de-quebra-costas|rua-borges-carneiro|rua-ferreira-borges)-/.test(s.id));
  assert.equal(ours.length, 4); for (const s of ours) assert.deepEqual([map.get(s)!.way, map.get(s)!.middle], ['cobbles', 'paving'], s.id);
});
test('the guard stones of 1500 are those of 1570 whose corner stands already', { skip: !town(1500) }, () => {
  const streets = of(1500), houses = town(1500)!.houses, ours = GUARDS.filter((g) => GUARDS_1500.has(g[1])); assert.equal(ours.length, 8);
  for (const [id, x, z] of ours) {
    const way = streets.find((s) => s.id === id)!; assert.ok(way, id);
    const near = Math.min(...houses.map((h) => { assert.ok(!inRing(x, z, ringOf(h)), `${x}, ${z}: in house ${h.seed}`); return Math.min(...ringOf(h).map((p) => Math.hypot(p[0] - x, p[1] - z))); }));
    assert.ok(near < 0.8, `${x}, ${z}: ${near.toFixed(2)} m from a corner`); assert.ok(pathOf(way.line).nearest([x, z]).away > way.width / 2, `${x}, ${z}: in the roadway`);
  }
});
for (const year of [1500, 1570, 1660]) test(`the walks of the Praça run along its houses in ${year}, not through them`, { skip: !town(year) }, () => {
  const houses = town(year)!.houses.map((h) => ({ h, ring: ringOf(h) })).filter(({ h }) => Math.hypot(h.at[0] + 315, h.at[1] - 25) < 90);
  for (const [k, line] of WALKS.entries()) { const path = pathOf(line); for (let s = 1; s < path.length - 1; s += 1) { const { x, z } = path.spot(s), a = path.spot(s + 0.5), l = Math.hypot(a.x - x, a.z - z), side = k ? -1 : 1, d = WALK * 0.6, p: P = [x - (a.z - z) / l * side * d, z + (a.x - x) / l * side * d];
    for (const { h, ring } of houses) assert.ok(!inRing(p[0], p[1], ring), `${p.map((v) => v.toFixed(1))}: in house ${h.seed}`); } }
});
test('the walks are drawn till the 17th century, and not from afar', () => {
  const way = of(1500).find((s) => s.id === 'praca-do-comercio-1500')!, bare = { ...way, id: 'some-square' };
  for (const year of [1500, 1660]) assert.ok(size(way, year) > size(bare, year), String(year)); assert.ok(size(way, 1500, 1) < size(way, 1500)); assert.equal(size(way, 1500, 2), size(bare, 1500, 2));
});
