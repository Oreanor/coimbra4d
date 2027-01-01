import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { asSurveyed, isSame, sameFront } from '../scripts/town/sameFronts.mjs';

// The houses round Praça da República in 1960: sites/coimbra-timeline/dossiers/year-1960/praca-da-republica-houses.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const [SQUARE, PALACE, LODGE] = [791345927, 69913203, 1863992589], NORTH = [162643829, 509185176, 1996907827, 2033036508, 2048413187, 1592483796, 1014671765], AZEVEDO = 1501395087, ALL = [SQUARE, PALACE, LODGE, ...NORTH, AZEVEDO];
const now = (seed: number) => town.houses.find((h) => h.seed === seed)!;
const then = (seed: number): House => { const was = now(seed), h: House = { ...was, lidar: undefined, ...asSurveyed(seed, 1960) }; if (was.front) h.front = sameFront(seed, 1960, was.front); return h; };
type Mesh = Map<string, [number, number, number][][]>;
const memo = new Map<string, Mesh>();
const drawn = (seed: number, year: number, detail: 0 | 1 | 2 = 0): Mesh => {
  const key = `${seed} ${year} ${detail}`; if (memo.has(key)) return memo.get(key)!;
  const h = year === 1960 ? then(seed) : now(seed), kit = new MeshKit(), out: Mesh = new Map(); buildHouse(kit, h, year, detail, () => h.floor - .3);
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'), list: [number, number, number][][] = []; for (let i = 0; i < p.count; i += 3) list.push([0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)])); out.set(name, list); }
  memo.set(key, out); return out;
};
const count = (m: Mesh) => [...m.values()].reduce((n, l) => n + l.length, 0);
const top = (m: Mesh) => Math.max(...[...m.values()].flatMap((l) => l.flatMap((t) => t.map((p) => p[1]))));
const has = (m: Mesh, name: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => (m.get(name) ?? []).some((t) => t.every(([x, y, z]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1));

test('the eleven houses are drawn by the survey of 2026 in 1960 and not before', () => {
  for (const seed of ALL) { assert.ok(isSame(seed, 1960) && !isSame(seed, 1934), `${seed}`); assert.equal(then(seed).drawnAs, 2026); }
});
test('no colour is missing from the palette, and each house grows simpler from afar', () => {
  const palette = readFileSync(new URL('../lib/town/palette.ts', import.meta.url), 'utf8');
  for (const seed of ALL) {
    for (const name of drawn(seed, 1960).keys()) if (/^lime|^door|^timber/.test(name)) assert.match(palette, new RegExp(`\\b${name}\\s*:`), name);
    const [near, mid, far] = ([0, 1, 2] as const).map((d) => count(drawn(seed, 1960, d))); assert.ok(near > mid && mid > far, `${seed} ${near} ${mid} ${far}`);
    for (const l of drawn(seed, 1960).values()) for (const t of l) for (const p of t) assert.ok(p.every(Number.isFinite), `${seed}`);
  }
});
test('nº 726 has its gable and a rounded corner of glass and pale wall', () => {
  const m = drawn(SQUARE, 1960); assert.ok(Math.abs(top(m) - 84.1) < .9, `${top(m)}`);
  // the cut corner lies between (521.9, 4.3) and (520.5, 5.7): the wall bulges out before it
  const out = (m.get('ironWhite') ?? []).flat().filter(([x, y, z]) => y > 68 && y < 79 && x < 521.8 && z < 5.6), reach = Math.max(...out.map(([x, , z]) => ((521.2 - x) + (5 - z)) / Math.SQRT2));
  assert.ok(reach > .3 && reach < .6, `${reach}`); assert.ok(has(m, 'iron', 534, 543, 71.3, 72.4, 3, 5.6));
});
test('nº 1112 has the doorway with its round balcony, the shaped gable and the balustrade', () => {
  const m = drawn(PALACE, 1960), cream = m.get('limeCream')!.flat(); assert.ok(m.has('limeRosa') && Math.abs(top(m) - 81.9) < .5, `${top(m)}`);
  const balcony = cream.filter(([x, y]) => x > 487.3 && x < 490.8 && y > 70.4 && y < 71.8), wall = (x: number) => 3 + (498.6 - x) / 17.8 * -1.4; assert.ok(Math.max(...balcony.map(([x, , z]) => wall(x) - z)) > .9);
});
test('the café of nº 1920 had a red front, and only then', () => { assert.ok(drawn(LODGE, 1960).has('limeCrimson')); assert.ok(!drawn(LODGE, 2026).has('limeCrimson')); });
test('the north row is white with doors instead of shop windows, its dormers are not red', () => {
  for (const seed of NORTH) { const m = drawn(seed, 1960); assert.ok(!m.has('teotonioCream') && !m.has('limeHoney') && !m.has('brickRed'), `${seed}`); }
  assert.ok(drawn(162643829, 2026).has('brickRed') && drawn(1592483796, 2026).has('limeHoney'));
  assert.ok(drawn(1014671765, 1960).has('iron'));
});
test('nº 1782 is grey in 1960 and cream today', () => { assert.ok(drawn(AZEVEDO, 1960).has('mosaicGrey') && !drawn(AZEVEDO, 1960).has('doorRed')); assert.ok(!drawn(AZEVEDO, 2026).has('mosaicGrey') && drawn(AZEVEDO, 2026).has('doorRed')); });
