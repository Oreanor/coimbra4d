import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { navarroVillaSeeds } from '../lib/town/navarroVillas.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { asSurveyed, sameFront } from '../scripts/town/sameFronts.mjs';

// The villas of Avenida Emídio Navarro: ticket 1175, sites/coimbra-timeline/dossiers/year-1960/avenida-navarro-south.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const now = (seed: number) => town.houses.find((h) => h.seed === seed)!;
const then = (seed: number, year: number): House => { const h = now(seed); return { ...h, lidar: undefined, ...asSurveyed(seed, year), front: sameFront(seed, year, h.front) ?? h.front }; };
/** What is painted so, and how far before the street wall it lies: [triangles, lowest, highest, farthest out]. */
const drawn = (h: House, year: number, detail: 0 | 1 | 2 = 0) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.3);
  const [[x, z], [a, b]] = h.outline!, l = Math.hypot(a - x, b - z), e = [(a - x) / l, (b - z) / l], of = new Map<string, number[]>(); let n = 0;
  for (const [name, g] of kit.finish()) {
    const p = g.getAttribute('position'), r = [p.count / 3, Infinity, -Infinity, -Infinity]; n += p.count / 3;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) - h.floor, out = -((p.getX(i) - x) * -e[1] + (p.getZ(i) - z) * e[0]); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], y); r[3] = Math.max(r[3], Math.abs(out) < 3 ? Math.abs(out) : 0); }
    of.set(name, r);
  }
  return { of, n };
};
const TILED = 1497822372, ARCHES = 407454258, FOUR = 802625518, FLOWERS = 351622151, GABLE = 1921755288, RUIN = 1908497252, POINTED = 36665985, PEDIMENT = 435383363;
test('all eleven houses stand in the town of today and are drawn lighter from afar', () => {
  assert.equal(navarroVillaSeeds.length, 11);
  for (const seed of navarroVillaSeeds) { assert.ok(now(seed), `${seed}`); const [a, b, c] = ([0, 1, 2] as const).map((k) => drawn(now(seed), 2026, k).n); assert.ok(a > b && b > c && a < 15000 && c < (seed === RUIN ? 3000 : 1500), `${seed} ${a} ${b} ${c}`); }
});
test('what makes each of them known is there', () => {
  const of = (seed: number) => drawn(now(seed), 2026).of;
  const t = of(TILED); for (const name of ['azulejoStraw', 'azulejoWhite', 'render', 'iron']) assert.ok(t.has(name), name); assert.ok(t.get('limeSand')![2] > 13.5); // the urns over the attic
  assert.ok(of(ARCHES).get('limeTan')![2] > 11.5 && of(ARCHES).has('iron')); const four = of(FOUR); assert.ok(four.has('azulejoEmerald') && four.get('limeSand')![2] > 18 && four.get('limeSand')![3] > 0.8);
  assert.ok(of(FLOWERS).has('limeCelery')); assert.ok(of(GABLE).get('limeCream')![2] > 15); assert.ok(of(POINTED).has('limeTerra')); assert.ok(of(PEDIMENT).has('ironGreen'));
  const ruin = of(RUIN); assert.ok(ruin.has('rust') && ![...ruin.keys()].some((k) => k.startsWith('tile') || k === 'glass' && ruin.get(k)![2] > 5)); // a wall alone, its upper windows empty
});
test('tiles and mouldings are those of the house in 1960 too, the paint is not', () => {
  for (const seed of navarroVillaSeeds) { const is = drawn(now(seed), 2026).of, was = drawn(then(seed, 1960), 1960).of; for (const name of ['azulejoStraw', 'azulejoEmerald', 'iron', 'rust', 'render']) if (is.has(name)) assert.ok(was.has(name), `${seed} ${name}`); }
  assert.ok(!drawn(then(POINTED, 1960), 1960).of.has('limeTerra'));
});
test('the house of the Hotel Jardim is of 1902, not of 1955, and has its front in 1934', () => {
  const o = readOutlines()[2721]; assert.equal(o.built, 1902); assert.ok(!o.then);
  assert.equal(then(TILED, 1934).drawnAs, 2026); assert.ok(drawn(then(TILED, 1934), 1934).of.has('azulejoStraw'));
  for (const seed of [128961552, 1488650564, 1555641944]) assert.deepEqual(asSurveyed(seed, 1934), {}); // worked on or raised later
});
