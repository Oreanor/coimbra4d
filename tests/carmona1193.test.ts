import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { hoods1960, ofQuarter, quarter1960, rowsOf } from '../scripts/town/carmona1960.mjs';
import { drawn1960, outlines1960 } from '../scripts/town/plan1960.mjs';
import { seenOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The quarter of Marechal Carmona in 1960 (ticket 1193): rows of houses alike, as the air photograph has them.
type P = [number, number]; type Lot = { m: P; ring: P[]; floors: number; built: number; then?: { year: number; ring: P[] } };
const today = seenOutlines() as Lot[], then = outlines1960(today as never) as Lot[], mine = then.filter((o) => ofQuarter(o) && o.then?.year === 1960);
const extent = (r: readonly (readonly number[])[], k: number) => [Math.min(...r.map((p) => p[k])), Math.max(...r.map((p) => p[k]))];

test('the quarter stands whole in 1960: oblongs of two storeys, none in another', () => {
  assert.ok(mine.length > 380 && mine.length < 410, String(mine.length)); assert.ok(mine.every((o) => o.floors === 2 && o.ring.length === 4 && o.built <= 1955));
  for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) { const over = [0, 1].map((k) => { const p = extent(mine[i].ring, k), q = extent(mine[j].ring, k); return Math.min(p[1], q[1]) - Math.max(p[0], q[0]); }); assert.ok(Math.min(...over) < 0.06, `${mine[i].m} ${mine[j].m}`); }
});
test('most stand in pairs and in rows of four', () => {
  const size = new Map<number, number>(); for (const r of rowsOf(mine)) size.set(r.list.length, (size.get(r.list.length) ?? 0) + r.list.length);
  assert.ok((size.get(2)! + size.get(4)!) / mine.length > 0.85, JSON.stringify([...size]));
});
test('outside the quarter and in every other year nothing is changed', () => {
  const same = quarter1960(today, drawn1960()) as Lot[]; assert.equal(same.length, today.length);
  for (const [i, o] of same.entries()) if (!ofQuarter(today[i])) assert.equal(o, today[i]);
});
// The town as it is built: public/y1960, or a trial named in TOWN1960.
const FILE = process.env.TOWN1960 ?? 'public/y1960/town.json.gz';
test('in the finished town the rows keep their depth and each its one roof', { skip: !existsSync(FILE) }, () => {
  const houses = (JSON.parse(gunzipSync(readFileSync(FILE)).toString()) as { houses: House[] }).houses.filter((h) => h.hood), put = new Map(mine.map((o) => [outlineSeed(o.m), o.ring])), roofs = new Map<string, number>();
  let met = 0;
  for (const h of houses) {
    const ring = put.get(h.seed); roofs.set(h.hood!.join(), (roofs.get(h.hood!.join()) ?? 0) + 1); if (!ring) continue; met++; // (not one the plan alone has)
    for (const k of [0, 1]) assert.deepEqual(extent(h.outline!, k), extent(ring, k), `${h.seed} was moved`);
  }
  assert.equal(met, mine.length, 'every house of the quarter is under a roof of its row'); // (that needs its two storeys as well)
  const hoodOf = new Map(houses.map((h) => [h.seed, h.hood!.join()]));
  let split = 0;
  for (const { way, list } of rowsOf(mine).filter((r) => r.list.length > 1)) { const [a, b] = extent(list.flatMap((o: { ring: number[][] }) => o.ring), 1 - way); assert.ok(b - a <= 9.7, `${list[0].m} ${b - a}`); split += new Set(list.map((o: { m: [number, number] }) => hoodOf.get(outlineSeed(o.m)))).size > 1 ? 1 : 0; }
  assert.ok(split <= 3, `${split} rows under more than one roof`); // (three are uneven in the outlines themselves)
  assert.ok([...roofs.values()].filter((n) => n === 1).length <= 42, /* 33 houses by themselves, 6 off the plan of 1960 or of other sizes, 3 left over from uneven rows */ `${[...roofs.values()].filter((n) => n === 1).length} roofs over one house`);
});
test('a row has one hipped roof and one floor, and no wall comes through it', () => {
  const h = (x: number, a: number, b: number, floor: number) => ({ at: [x, (a + b) / 2], turn: 90, w: b - a, d: 12, floor, foot: floor - 0.3, floors: 2, seed: 1000 + Math.round(a), kind: 'house', built: 1952, outline: [[x, b], [x, a], [x - 12, a], [x - 12, b]], joined: [false, true] }) as unknown as House;
  const row = hoods1960([h(1500, 1100, 1105, 50), h(1500, 1105, 1110, 50.2), h(1500, 1110, 1115, 50.2), h(1500, 1115, 1120, 50.3)]) as House[];
  assert.deepEqual(new Set(row.map((o) => o.hood!.join())), new Set(['1488,1100,1500,1120'])); assert.equal(new Set(row.map((o) => o.floor)).size, 1);
  for (const o of row) {
    const kit = new MeshKit(); buildHouse(kit, o, 1960, 0, () => o.foot); const [w, n, e, s] = o.hood!, eaves = o.floor + 5.6; let top = -Infinity;
    for (const list of (kit as unknown as { parts: Map<string, number[]> }).parts.values()) for (let i = 0; i < list.length; i += 6) { top = Math.max(top, list[i + 1]); assert.ok(list[i + 1] < eaves + 0.3 + 0.42 * Math.max(0, Math.min(list[i] - w, e - list[i], list[i + 2] - n, s - list[i + 2])), `${list.slice(i, i + 3)}`); }
    assert.ok(o === row[0] || o === row[3] || top > eaves + 2.2, String(top));
  }
});
