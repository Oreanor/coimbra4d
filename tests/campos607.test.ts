import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, openingWatch, type Look } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { campos607, campos607House, campos607Roofs, campos607Seeds } from '../lib/town/campos607.ts';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house = (seed: number) => { const h = town.find(x => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const built = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, house(seed), year, detail); return [...kit.finish()]; };

// Wall, then its openings storey by storey, as counted on the Street View. Lights drawn on the wall are not among them.
const rows: Record<number, [number, number[]]> = { 672513512: [0, [12, 12, 12]], 1910074629: [0, [3, 0, 0, 0]], 2134637981: [0, [4, 4, 4]], 310143005: [0, [3, 3]], 77157852: [0, [4, 4, 4, 4]], 960032403: [0, [3, 2, 2, 2]], 252962189: [0, [0, 4, 2]],
  1467320704: [0, [7, 6, 6]], 2038264038: [6, [1, 1]], 678656490: [0, [3, 3]], 262501925: [0, [3, 2]], 329394913: [0, [2, 2]], 1759540163: [0, [4, 4, 4, 2]], 1596658768: [3, [0]] };
test('no window or door of the fourteen fronts is lost', () => {
  assert.deepEqual(campos607Seeds.toSorted(), Object.keys(rows).map(Number).toSorted());
  for (const [seed, [wall, want]] of Object.entries(rows)) assert.deepEqual(openings(new MeshKit(), house(+seed), 2026)[wall].floors.map(r => r.length), want, seed);
});

test('the round corner of nº 11 has three lights to a floor', () => {
  const walls = openings(new MeshKit(), house(672513512), 2026); for (const k of [8, 9, 10]) assert.deepEqual(walls[k].floors.map(r => r.length), [1, 1, 1], `${k}`);
});

test('every material of the street is in the palette, near and far', () => {
  for (const seed of new Set([...campos607Seeds, ...campos607Roofs])) for (const detail of [0, 1, 2] as const) for (const [name] of built(seed, detail)) assert.ok(name in PALETTE, `${seed}: ${name}`);
});

test('the front wall stands behind its balconies, not in their edge', () => {
  for (const [seed, by] of [[1467320704, 2.2], [1759540163, 1.6], [252962189, 3.4]] as const) {
    const h = house(seed), [a, b] = h.outline!, [p, q] = campos607House(h).outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), off = (c: readonly number[]) => Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l;
    assert.ok(Math.abs(off(p) - by) < .05 && Math.abs(off(q) - by) < .05, `${seed}: ${off(p)} ${off(q)}`);
  }
});

test('a later survey of a roof is kept, other years are left alone', () => {
  const h = house(1910074629), later = { ...h, lidar: { ...h.lidar!, eaves: 90 } } as House;
  assert.equal(campos607House(later), later);
  assert.notEqual(campos607House(h), h);
  assert.notEqual(built(1759540163, 0, 1960).length, built(1759540163).length);
});

test('the storeys are built where the balconies and belts are drawn', () => {
  const lost: string[] = [];
  for (const seed of campos607Seeds) {
    const h = campos607House(house(seed)), want = campos607(h, { floors: [], roof: {}, holes: () => [] } as unknown as Look).floors, kit = new MeshKit(), ys: number[] = [];
    openingWatch.set(kit, (_, y) => { ys.push(y - h.floor); }); buildHouse(kit, house(seed), 2026, 0); if (!ys.length) continue;
    want.reduce((y, high) => { if (!ys.some(v => Math.abs(v - y) < .15)) lost.push(`${seed}: storey at ${y.toFixed(2)}, built ${[...new Set(ys.map(v => v.toFixed(2)))]}`); return y + high; }, 0);
  }
  assert.deepEqual(lost, []);
});
