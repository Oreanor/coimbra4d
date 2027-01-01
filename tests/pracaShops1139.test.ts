import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pracaShop, roofAt, roofOf, seatOf } from '../lib/town/pracaShops.ts';
import type { House, Monument, Town } from '../lib/town/city.ts';

const load = (year: number) => { const f = new URL(`../public/y${year}/town.json.gz`, import.meta.url); return existsSync(f) ? JSON.parse(gunzipSync(readFileSync(f)).toString()) as Town : undefined; };
const shed = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'alpendre-da-praca')!;
const row = (h: House, year: number) => (openings(new MeshKit(), h, year, () => h.floor)[0] as unknown as { l: number; levels: number[]; floors: { u: number; half: number; pane: string; y1: number }[][] });

test('the shed of 1455: in 1500 and in no other slice, all of it over its plot, posts on the wall and a way in', () => {
  assert.deepEqual([1395, 1500, 1570].map((y) => shed.from <= y && y < shed.to!), [false, true, false]);
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d, h] = shed.size; MONUMENTS[shed.kind](kit, shed, () => -0.5, detail, 1500); let top = 0;
    for (const [key, g] of kit.finish()) {
      assert.ok(PALETTE[key], key); const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) { assert.ok(Math.abs(p.getX(i)) < w / 2 + 0.3 && p.getZ(i) > -d - 0.1 && p.getZ(i) < 0.5, `${key} ${p.getX(i)} ${p.getZ(i)}`); top = Math.max(top, p.getY(i)); }
      // nothing of stone shuts the way in beside the street wall
      if (key === 'rough') for (let i = 0; i < p.count; i++) assert.ok(!(p.getZ(i) > -0.6 && p.getX(i) > w / 2 - 1.75 && p.getX(i) < w / 2 - 0.45), 'the way in');
    }
    assert.ok(Math.abs(top - h) < 0.2, String(top));
  }
});
// without an outline of its own `look.snug` is not read, and 1.2 m around the shed stay bare: the house its wall leans on goes (scripts/town/plots.mjs)
test('the shed keeps no more than its plot: the house beside it stays', { skip: !load(1500) }, () => {
  const ring = shed.outline!; assert.ok(shed.look!.snug && ring.length === 4);
  const beside = load(1500)!.houses.find((h) => h.seed === 340395215); assert.ok(beside, 'the house beside the shed');
  assert.ok(Math.min(...ring.map(([x, z]) => Math.hypot(x - beside.at[0], z - beside.at[1]))) < beside.w / 2 + 1);
});
test('a seat never stands before a door, a roof leaves room for a head', () => {
  const door = { u: 0.66, half: 0.44, pane: 'door' }, stall = { u: -0.75, half: 0.54, pane: 'stall' }, place = seatOf(3.1, [stall, door])!;
  assert.ok(place[1] <= door.u - door.half - 0.1 && place[0] >= -1.55); assert.equal(seatOf(2, [{ u: 0, half: 0.5, pane: 'door' }]), undefined);
  const [a, b] = roofOf(3.1, [stall, door]); assert.ok(a >= -1.5 && a < -1.29 + 1e-9 && b > 1.1 && b <= 1.5);
  assert.equal(roofAt(2.17), undefined); assert.ok(roofAt(2.9)! - 0.3 > 2.1 && roofAt(4)! <= 2.72);
});
for (const year of [1395, 1500]) test(`${year}: the chosen shops stand, and what is added keeps clear of their doors`, { skip: !load(year) }, () => {
  const houses = load(year)!.houses.filter((h) => pracaShop(h, year)); assert.ok(houses.length >= (year === 1395 ? 7 : 6), String(houses.length)); let roofs = 0, seats = 0;
  for (const h of houses) {
    const s = row(h, year), it = pracaShop(h, year)!, holes = s.floors[0], place = it.seat && seatOf(s.l, holes);
    if (it.seat) { assert.ok(place, `seat ${h.seed}`); seats++; for (const o of holes) if (o.pane === 'door' || o.pane === 'halfdoor') assert.ok(place![1] < o.u - o.half || place![0] > o.u + o.half, `${h.seed}`); }
    if (it.roof) { const y = roofAt(h.floors > 1 ? s.levels[1] : 2.7); assert.ok(y, `roof ${h.seed}`); roofs++; }
    for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.1); for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); assert.ok([...g.getAttribute('position').array].every(Number.isFinite)); } }
  }
  assert.ok(roofs >= 3 && seats >= 4, `${roofs} ${seats}`);
});
test('1500: the shops on the square have counters again, as in 1395', { skip: !load(1500) || !load(1395) }, () => {
  const has = (year: number) => new Set(load(year)!.houses.filter((h) => h.kind === 'shop' && h.at[0] > -331 && h.at[0] < -302 && h.at[1] > -6 && h.at[1] < 42 && row(h, year).floors[0].some((o) => o.pane === 'stall')).map((h) => h.seed)), before = has(1395), after = has(1500);
  for (const seed of before) if (load(1500)!.houses.some((h) => h.seed === seed)) assert.ok(after.has(seed), String(seed));
  assert.ok(after.size >= 6, String(after.size));
});
