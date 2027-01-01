import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { groundFrom, MeshKit } from '../lib/town/build.ts';
import { bandeira1960Seeds } from '../lib/town/bandeira1960.ts';
import type { Ground, House, Monument, P, Street, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { along, AXIS, benchesOf, ISLANDS, lampsOf, lawnsOf, OUTLINE, PARTED, pondRing, PONDS, PONDS_FROM } from '../lib/town/monuments/bandeiraGarden.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';
import { asSurveyed, isSame } from '../scripts/town/sameFronts.mjs';

// Avenida Sá da Bandeira about 1960, ticket 1188: sites/coimbra-timeline/dossiers/year-1960/avenida-sa-da-bandeira-houses.md
const data = <T,>(name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')) as T, stands = (it: { from?: number; to?: number }, year: number) => (it.from ?? -Infinity) <= year && year < (it.to ?? Infinity);
const inside = ([x, z]: P, ring: readonly P[]) => ring.reduce((c, [a, b], i) => { const [u, v] = ring[(i + ring.length - 1) % ring.length]; return (b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a ? !c : c; }, false);
const away = (p: P, ring: readonly P[]) => pathOf([...ring], true).nearest(p).away;
const streets = data<Street[]>('streets'), monuments = data<Monument[]>('monuments'), greens = data<{ id: string; at?: P[]; from: number; to?: number }[]>('greens');
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const rows = data<{ no: number; seed: number; since: number; code?: string }[]>('same-fronts').filter((r) => r.code?.startsWith('bandeira'));
const drawn = (h: House, year: number, detail: 0 | 1 | 2 = 0) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.3); let n = 0, high = -Infinity; const names = new Set<string>();
  for (const [name, g] of kit.finish()) { names.add(name); const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed} ${name}`); high = Math.max(high, p.getY(i)); } }
  return { n, high: high - h.floor, names };
};
const then = (seed: number): House => ({ ...town.houses.find((h) => h.seed === seed)!, ...asSurveyed(seed, 1960) });

for (const year of [1940, 1960]) test(`${year}: the lawns keep inside their kerb, off each other, and hold the ponds`, () => {
  const lawns = lawnsOf(year), kerbs = year < PARTED ? [OUTLINE] : ISLANDS;
  for (const [i, l] of lawns.entries()) {
    assert.ok(kerbs.some((k) => l.every((p) => inside(p, k))), `lawn ${i} at ${l[0]}`);
    for (const p of l) assert.ok(lawns.every((o, k) => k === i || (!inside(p, o) && away(p, o) > 0.8)), `lawn ${i} at ${p} touches another`);
  }
  for (const { at } of PONDS) assert.ok(lawns.some((l) => pondRing(at).every((p) => inside(p, l) && away(p, l) > 0.35)), `pond ${at}`);
  for (const [s, d] of [...lampsOf(year), ...benchesOf(year)]) assert.ok(kerbs.some((k) => inside([s, d], k) && away([s, d], k) > 0.8) && lawns.every((l) => !inside([s, d], l)), `${s} ${d} stands on a walk`);
});
test('the streets across the garden are free, and the squares of data/streets.json are the islands of the model', () => {
  const now = streets.filter((s) => stands(s, 1960)), squares = now.filter((s) => /^jardim-sa-da-bandeira-1955-/.test(s.id)); assert.equal(squares.length, 3);
  for (const [i, s] of squares.entries()) { assert.equal(s.line.length, ISLANDS[i].length); for (const [k, p] of ISLANDS[i].entries()) assert.ok(Math.hypot(along(p)[0] - s.line[k][0], along(p)[1] - s.line[k][1]) < 0.2, `${s.id} ${k}`); }
  for (const id of ['jardim-sa-da-bandeira', 'avenida-sa-da-bandeira-largo']) assert.ok(!now.some((s) => s.id === id) && streets.some((s) => s.id === id && stands(s, 1934)), id);
  const cross = now.filter((s) => s.id.startsWith('avenida-sa-da-bandeira-cross-')); assert.equal(cross.length, 2);
  for (const g of greens) if (g.at && stands(g, 1960)) for (const p of g.at) {
    for (const s of cross) assert.ok(pathOf(s.line).nearest(p).away > s.width / 2 - 0.1, `${g.id} ${p} in the roadway`);
    for (const { at } of PONDS) assert.ok(!inside(p, pondRing(at).map(along)), `${g.id} ${p} in a pond`);
  }
});
test('the garden is drawn in known colours with level water, near by and farther off; no pond in 1934', () => {
  const it = monuments.find((m) => m.id === 'jardim-sa-da-bandeira-lawns')!, land: Ground = (x, z) => 56.4 + 0.058 * ((x - 340.8) * 0.8 + (z + 158.4) * 0.6), ground = groundFrom(it.at, it.turn, it.floor!, land);
  for (const [detail, most] of [[0, 42000], [1, 9000], [2, 1300]] as const) for (const year of [1934, PONDS_FROM, 1960]) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, ground, detail, year); let n = 0; const levels = new Set<string>();
    for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); const p = g.getAttribute('position'); n += p.count / 3; if (name === 'water') for (let i = 0; i < p.count; i++) levels.add(p.getY(i).toFixed(2)); }
    assert.equal(levels.size, year < PONDS_FROM ? 0 : 3, `${year} ${detail}`); assert.ok(n < most, `${year}: ${n} triangles at ${detail}`);
  }
  assert.ok(Math.abs(AXIS) < 1);
});
test('the theatre has its canopy from 1937 on, high enough to walk under', () => {
  const it = monuments.find((m) => m.id === 'teatro-avenida')!, build = (year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, year); let n = 0, low = Infinity; for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); n += p.count / 3; if (name === 'lead') for (let i = 0; i < p.count; i++) if (p.getZ(i) > 1.5) low = Math.min(low, p.getY(i)); } return { n, low }; };
  for (const detail of [0, 1, 2] as const) { assert.ok(build(1960, detail).n > build(1934, detail).n); assert.ok(build(1960, detail).low > 3 && build(1960, detail).low < 4.5, `${build(1960, detail).low}`); }
});
test('the houses of the avenue wear their fronts of today in 1960, but for what the slides show otherwise', () => {
  assert.ok(rows.length >= 42);
  for (const r of rows) {
    assert.ok(isSame(r.seed, 1960) && !isSame(r.seed, 1934), `${r.no}`); const h = then(r.seed); assert.equal(h.drawnAs, 2026, `${r.no}`);
    const was = drawn(h, 1960), is = drawn({ ...h, drawnAs: undefined }, 2026); assert.ok(Math.abs(was.high - is.high) < 1.3, `${r.no} ${was.high} ${is.high}`);
    assert.ok(drawn(h, 1960, 1).n < was.n && drawn(h, 1960, 2).n < drawn(h, 1960, 1).n, `${r.no}`); for (const name of was.names) assert.ok(name in PALETTE, `${r.no} ${name}`);
    if (!bandeira1960Seeds.includes(r.seed)) assert.deepEqual([was.n, [...was.names].sort()], [is.n, [...is.names].sort()], `${r.no}`);
  }
  // the dark red, the deep blue and the olive of today are later
  for (const [seed, gone, now] of [[742133898, 'cobalt', 'limeIce'], [1996703973, '', 'limeIce'], [751300676, '', 'limeBlush'], [382535953, '', 'white']] as const) { const p = drawn(then(seed), 1960).names; assert.ok(p.has(now), `${seed} ${now}`); if (gone) assert.ok(!p.has(gone), `${seed} ${gone}`); }
});
/** From the middle of either street to its kerb, metres, and the trunk's own room behind it. */
const KERB = 4.4, TRUNK = 0.3;
test('the little trees of both pavements stand between the kerb and the houses, off the carriageway and the garden', () => {
  const greens = data<{ id: string; at?: P[]; from: number; to?: number }[]>('greens'), streets = data<Street[]>('streets');
  for (const [id, street, count] of [['avenida-sa-da-bandeira-plums-1940', 'avenida-sa-da-bandeira-norte', 40], ['avenida-sa-da-bandeira-sul-plums-1947', 'avenida-sa-da-bandeira-sul', 10]] as const) {
    const row = greens.find((g) => g.id === id)!, axis = pathOf(streets.find((s) => s.id === street)!.line);
    assert.ok(stands(row, 1960) && !stands(row, 1934) && row.at!.length >= count, id);
    for (const p of row.at!) { const { away } = axis.nearest(p); assert.ok(away > KERB + TRUNK && away < 8, `${id}: ${p} is ${away.toFixed(1)} m from the middle of the street`); }
  }
});
