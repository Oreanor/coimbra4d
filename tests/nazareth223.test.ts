import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { NAZARETH } from '../lib/town/nazareth223.ts';

// The old pharmacy on Rua Ferreira Borges, ticket 223: sites/coimbra-timeline/dossiers/today/ferreira-borges/README.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const h = town.houses.find((o) => o.seed === NAZARETH)!, [[x, z], [a, b]] = h.outline!, l = Math.hypot(a - x, b - z), e = [(a - x) / l, (b - z) / l];
/** Corners of one paint as [along the front, over the pavement, out from the wall]. */
const drawn = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.12); const of = new Map<string, number[][]>(); let n = 0;
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'), v: number[][] = []; n += p.count / 3; for (let i = 0; i < p.count; i++) { const dx = p.getX(i) - x, dz = p.getZ(i) - z; v.push([dx * e[0] + dz * e[1], p.getY(i) - h.floor + 0.12, dx * e[1] - dz * e[0]]); } of.set(name, v); }
  return { of, n };
};
test('the stone frame runs over all three arches and the carved stone stands out over the door', () => {
  const stone = drawn(2026, 0).of.get('marble')!, far = Math.sign(stone.reduce((s, p) => s + p[2], 0));
  const us = stone.map((p) => p[0]); assert.ok(Math.min(...us) < 0.15 && Math.max(...us) > 4.75 && Math.max(...us) < l);
  const key = stone.filter((p) => Math.abs(p[0] - 2.543) < 0.19 && p[1] > 3.09 && p[2] * far > 0.15); assert.ok(key.length > 500, `${key.length}`);
  assert.ok(Math.max(...key.map((p) => p[2] * far)) < 0.26 && Math.max(...key.map((p) => p[1])) < 3.5);
});
test('wood, glass and dark boards fill it, and no stone stands across an opening', () => {
  const { of } = drawn(2026, 0); for (const name of ['doorRed', 'glass', 'timberDark', 'gold']) assert.ok(of.has(name), name);
  for (const [p, q] of [[0.42, 1.594], [1.97, 3.116], [3.464, 4.58]]) assert.ok(!of.get('marble')!.some(([u, v]) => u > p + 0.02 && u < q - 0.02 && v > 0.2 && v < 2.95));
});
test('it is lighter from afar and belongs to today alone', () => {
  const [near, mid, far] = ([0, 1, 2] as const).map((d) => drawn(2026, d).n); assert.ok(near < 14000 && mid < 2500 && far < 200, `${near} ${mid} ${far}`);
  assert.ok(!drawn(1960, 0).of.has('marble'));
});
