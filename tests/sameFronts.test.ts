import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { asSurveyed, isSame, sameFront } from '../scripts/town/sameFronts.mjs';

// Fronts of 2026 kept for 1960 as well: data/same-fronts.json, sites/coimbra-timeline/dossiers/year-1960/avenida-navarro-south.md.
type Row = { no: number; seed: number; since: number; drop?: string[]; /** Its front is drawn by this module, not by a record: tests/bandeira1960.test.ts looks at those. */ code?: string; why: string };
const named = JSON.parse(readFileSync(new URL('../data/same-fronts.json', import.meta.url), 'utf8')) as Row[], rows = named.filter((r) => !r.code);
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const now = (seed: number) => town.houses.find((h) => h.seed === seed)!;
const then = (seed: number): House => { const was = now(seed), h: House = { ...was, lidar: undefined, ...asSurveyed(seed, 1960) }; if (was.front) h.front = sameFront(seed, 1960, was.front); return h; };
const box = (h: House, year: number, detail: 0 | 1 | 2 = 0) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.3); let high = -Infinity, n = 0;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) high = Math.max(high, p.getY(i)); }
  return { high, n };
};
test('each row names one house that stood in that year, with its ground', () => {
  // (of some houses the register has a later year, but they stand on the town plan of 1960)
  const all = readOutlines(), early = new Set<number>(JSON.parse(readFileSync(new URL('../data/plan-1960.json', import.meta.url), 'utf8')).early); assert.equal(new Set(named.map((r) => r.seed)).size, named.length);
  for (const r of named) { const o = all[r.no]; assert.equal(outlineSeed(o.m), r.seed, `${r.no}`); assert.ok((o.built <= r.since || early.has(r.seed)) && r.why.length > 40, `${r.no} ${o.built}`); }
});
test('only these houses take their front of today into 1960, and into 1934 only those named for it', () => {
  for (const r of rows) { assert.ok(isSame(r.seed, 1960) && isSame(r.seed, 1934) === (r.since === 1934) && !isSame(r.seed, 2026), `${r.no}`); if (now(r.seed).front) assert.ok(sameFront(r.seed, 1960, now(r.seed).front), `${r.no}`); assert.equal(!!sameFront(r.seed, 1934, now(r.seed).front), r.since === 1934 && !!now(r.seed).front); }
  assert.equal(sameFront(1, 1960, now(36665985).front), undefined); assert.equal(sameFront(36665985, 1960, { from: 1873 }), undefined);
});
test('a paint of today is left behind and the house keeps its measured height', () => {
  for (const r of rows) {
    const h = then(r.seed), old = box(h, 1960), is = box({ ...now(r.seed) }, 2026);
    for (const key of r.drop ?? []) assert.ok(!(key in h.front!) && Object.values(h.front!.sides ?? {}).every((side) => !(key in side)), `${r.no} ${key}`);
    if (r.no !== 1576 && r.no !== 3689 /* (a storey less then: calcadaRow1960.ts) */) assert.ok(Math.abs(old.high - is.high) < (({ 2230: 0.9, 6219: 0.7, 4883: 0.9, 5249: 1.4, 5840: 0.7 } as Record<number, number>)[r.no] ?? 0.6), /* (spikes of clay on the red house then, and other chimneys on 6219, 4883, 5249 and 5840: redHouse1960.ts, calcadaRow1960.ts, museumSlope.ts) */ `${r.no} ${old.high} ${is.high}`);
    assert.ok(box(h, 1960, 1).n < old.n && box(h, 1960, 2).n < box(h, 1960, 1).n, `${r.no}`);
  }
});
test('the ruin of 1576 is a whole house in 1960, with a roof and its pediment', () => {
  const h = then(1908497252); assert.ok(!h.front!.retained && h.front!.pediment);
  const kit = new MeshKit(); buildHouse(kit, h, 1960, 0, () => h.floor - 0.3); assert.ok([...kit.finish()].some(([name]) => name.startsWith('tile') || name.startsWith('cap')));
});
// The square of the station: sites/coimbra-timeline/dossiers/year-1960/station-square-houses.md.
const paints = (h: House, year: number) => { const kit = new MeshKit(); buildHouse(kit, h, year, 0, () => h.floor - 0.3); return new Set([...kit.finish()].map(([name]) => name)); };
test('the Hotel Bragança is ochre and blue on both dates, under its flat roof', () => {
  for (const [h, year] of [[then(1683463952), 1960], [now(1683463952), 2026]] as const) { const p = paints(h, year); for (const name of ['ochre', 'limeSlate', 'red', 'iron']) assert.ok(p.has(name), `${year} ${name}`); assert.ok(![...p].some((n) => n.startsWith('tile'))); }
});
test('the garage has its lights in 1960 and the walled-up ones today, under walls of one height', () => {
  const was = paints(then(304538796), 1960), is = paints(now(304538796), 2026);
  assert.ok(was.has('limeGrey') && !was.has('pink')); assert.ok(is.has('pink') && !is.has('limeGrey'));
});
test('the plan of 1960 no longer draws one house over four', () => {
  const plan = JSON.parse(readFileSync(new URL('../data/plan-1960.json', import.meta.url), 'utf8')) as { drawn: number[][]; walls: number[] };
  const i = plan.drawn.findIndex((r) => r[1] === -5084 && r[2] === -382); assert.ok(i >= 0 && plan.walls.includes(i));
});
test('the blind wall over the garage has its niche and slits on both dates, and no pink in 1960', () => {
  const [a, b] = [now(2044589668).outline![2], now(2044589668).outline![3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (const [h, year] of [[then(2044589668), 1960], [now(2044589668), 2026]] as const) {
    const kit = new MeshKit(); buildHouse(kit, h, year, 0, () => h.floor - 0.3); const g = new Map(kit.finish()), p = g.get('dark')!.getAttribute('position'), us = new Set<number>();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - a[0], z = p.getZ(i) - a[1], u = x * e[0] + z * e[1]; if (p.getY(i) > h.floor + 12.5 && Math.abs(x * e[1] - z * e[0]) < 1.2 && u > 0 && u < l) us.add(Math.round(u * 10)); }
    assert.ok(us.size >= 12, `${year} ${[...us]}`); assert.equal(g.has('pink'), year === 2026);
  }
});
