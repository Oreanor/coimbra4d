// Ticket 1310: nº 726, 1112, 1920 and 1782 of Praça da República in 2026 have the measured walls of 1960 in today's paint.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings, openingWatch } from '../lib/town/houses.ts';
import { coveredOpenings } from '../scripts/town/covered.mjs';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find((h) => h.seed === seed)!;
const parts = (seed: number, detail: 0 | 1 | 2 = 0) => { const k = new MeshKit(), h = of(seed); buildHouse(k, h, 2026, detail, () => h.floor - .3); return new Map(k.finish()); };

test('each house has the paint of 2026 and not that of 1960', () => {
  for (const [seed, now, then] of [
    [791345927, ['limeOld', 'stoneAnca', 'limeGrey', 'wine'], ['limeDove', 'limeRose']],
    [69913203, ['limePeach', 'limeSand', 'wine'], ['limeRosa', 'limeCream']],
    [1863992589, ['limeRose', 'limeBlush'], ['limeCrimson']],
    [1501395087, ['limeOld', 'stoneSeNew', 'doorRed', 'white'], ['mosaicGrey']],
  ] as const) {
    const p = parts(seed);
    for (const c of now) assert.ok(p.has(c), `${seed}: ${c}`);
    for (const c of then) assert.ok(!p.has(c), `${seed}: ${c} is of 1960`);
  }
});

test('the windows of nº 726 on Rua Alexandre Herculano stand where they were measured', () => {
  const h = of(791345927), side = openings(new MeshKit(), h, 2026)[0];
  assert.deepEqual(side.floors.map((r) => r.length), [2, 2, 2]);
  const tops = side.floors.map((r, i) => r.map((o) => h.floor + side.levels[i] + o.y1)), feet = side.floors.map((r, i) => r.map((o) => h.floor + side.levels[i] + o.y0));
  for (const [i, y0, y1] of [[1, 71.9, 74.2], [2, 76.15, 78.3]] as const) { for (const y of feet[i]) assert.ok(Math.abs(y - y0) < .15, `foot ${y}`); for (const y of tops[i]) assert.ok(Math.abs(y - y1) < .15, `head ${y}`); }
});

test('the yard wall of nº 726 has one bay', () => {
  const h = of(791345927), yard = openings(new MeshKit(), h, 2026).filter((s) => Math.abs(s.l - 10.95) < .05 && s.floors.some((r) => r.length));
  assert.equal(yard.length, 1); assert.deepEqual(yard[0].floors.map((r) => r.length), [0, 1, 1]);
});

test('the roof windows and chimneys of today stay on nº 726 and 1920', () => {
  for (const seed of [791345927, 1863992589]) for (const c of ['glassRoof', 'lead']) assert.ok(parts(seed).has(c), `${seed}: ${c}`);
  // (one dormer, over the yard: its walls reach above the gutter at 81 m; none over Rua Alexandre Herculano)
  const p = parts(791345927).get('ironWhite')!.getAttribute('position'), xs: number[] = []; for (let i = 0; i < p.count; i++) if (p.getY(i) > 81.6) xs.push(p.getX(i));
  assert.ok(xs.some((x) => x > 551) && !xs.some((x) => x < 524), `${xs.length}`);
});

test('from afar the houses are simpler', () => {
  for (const seed of [791345927, 69913203, 1863992589, 1501395087]) { const n = [0, 1, 2].map((d) => [...parts(seed, d as 0 | 1 | 2).values()].reduce((s, g) => s + g.getAttribute('position').count, 0)); assert.ok(n[0] > n[1] && n[1] >= n[2], `${seed}: ${n}`); }
});

test('the stone round the windows of nº 1782 follows them down the lower wall', () => {
  const kit = new MeshKit(), rows: any[] = []; openingWatch.set(kit, (f, y, holes) => rows.push({ f, y, holes }));
  buildHouse(kit, of(1501395087), 2026, 0); assert.ok(rows.length); assert.deepEqual(coveredOpenings(kit.parts, rows), []);
});

test('the balcony doors of nº 726 and 1112 are casements down to the floor, not sheets of glass', () => {
  for (const [seed, n] of [[791345927, 6], [69913203, 1]] as const) {
    const doors = openings(new MeshKit(), of(seed), 2026).flatMap((s) => s.floors.slice(1).flatMap((r) => r.filter((o) => o.y1 - o.y0 > 2.55)));
    assert.equal(doors.length, n, `${seed}`); for (const o of doors) assert.equal(o.pane, 'casement', `${seed}`);
  }
});
