import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, openingWatch, type Look } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { antero617, antero617House, antero617Roofs, antero617Seeds } from '../lib/town/antero617.ts';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house = (seed: number) => { const h = town.find(x => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const built = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, house(seed), year, detail); return [...kit.finish()]; };

// House, wall, then its openings storey by storey. Lights drawn on the wall are not among them.
const rows: [number, number, number[]][] = [
  [8878935, 0, [5, 4, 3, 3]], [93434382, 0, [3, 3, 3]], [93434382, 4, [3, 3, 3]], [93434382, 5, [3, 3, 3]], [93434382, 6, [0, 6, 6]],
  [93434382, 7, [3, 3, 3]], [161780948, 0, [3, 3]], [211859778, 0, [3, 3]], [256840182, 0, [3, 3]], [398946424, 0, [5]],
  [398946424, 1, [6]], [398946424, 2, [9]], [398946424, 3, [4]], [398946424, 6, [3]],
  [398946424, 8, [2]], [1155959621, 2, [1, 2]], [408207774, 0, [1]], [410548371, 0, [3]], [627288511, 0, [5, 1]],
  [777893126, 0, [0, 5, 5, 5]], [777893126, 1, [0, 3, 3, 3]], [777893126, 2, [0, 4, 4, 4]], [777893126, 3, [0, 3, 3, 3]], [937087765, 0, [4, 5, 5, 4]],
  [937459147, 0, [6, 6, 6]], [937459147, 1, [2, 2, 2]], [937459147, 2, [0, 1, 1]], [937459147, 4, [2, 3, 3]], [937459147, 6, [0, 1, 1]],
  [937459147, 7, [1, 2, 2]], [993229592, 0, [1]], [1045800406, 0, [5, 5]], [1058714449, 0, [4]], [1074954928, 0, [1]],
  [1155959621, 0, [3, 3]], [1266219993, 0, [2, 1, 2]], [1375027547, 0, [0, 1, 3]], [1375027547, 2, [0, 3, 3]], [1375027547, 3, [0, 2, 2]],
  [1375027547, 4, [0, 2, 3]], [1375027547, 5, [0, 3, 3]], [1393362400, 0, [4, 3, 3]], [1404642704, 0, [3]], [1449760734, 0, [1]],
  [1533821383, 0, [1, 1]], [1533821383, 1, [3, 3]], [1533821383, 2, [0, 2]], [1533821383, 3, [0, 1]], [1533821383, 4, [0, 1]],
  [1533821383, 5, [0, 1]], [1533821383, 6, [0, 1]], [1533821383, 8, [2, 2]], [1533821383, 9, [0, 1]], [1568647702, 0, [3, 3]],
  [1599385296, 0, [3, 3, 3]], [1601548258, 0, [3, 3]], [1601548258, 9, [3, 3]], [1601548258, 11, [1, 1]], [1880919484, 0, [1]],
  [1923250643, 0, [1]],
];
test('no window or door of the fronts is lost', () => {
  for (const [seed, wall, want] of rows) assert.deepEqual(openings(new MeshKit(), house(seed), 2026)[wall].floors.map(r => r.length), want, `${seed} wall ${wall}`);
});

test('all 32 plots of the ticket are taken, every material is in the palette, near and far', () => {
  const all = new Set([...antero617Seeds, ...antero617Roofs]); assert.equal(all.size, 32);
  for (const seed of all) for (const detail of [0, 1, 2] as const) for (const [name, g] of built(seed, detail)) { assert.ok(name in PALETTE, `${seed}: ${name}`); assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed}: ${name} is broken`); }
});

test('a later survey of a roof is kept, other years are left alone', () => {
  const h = house(777893126), later = { ...h, lidar: { ...h.lidar!, eaves: 90 } } as House;
  assert.equal(antero617House(later), later);
  assert.notEqual(antero617House(h), h);
  assert.notEqual(built(777893126, 0, 1960).length, built(777893126).length);
});

test('the yard behind the rough wall is not a house', () => {
  // 7219 stood two storeys high; on the Street View it is a yard at the level of the street.
  let top = -1e9; for (const [, g] of built(954365688)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i)); }
  assert.ok(top < 100, `top ${top.toFixed(1)}`);
});

test('the storeys are built where the balconies and belts are drawn', () => {
  const lost: string[] = [];
  for (const seed of antero617Seeds) {
    const h = antero617House(house(seed)), want = antero617(h, { floors: [], roof: {}, holes: () => [] } as unknown as Look).floors, kit = new MeshKit(), ys: number[] = [];
    openingWatch.set(kit, (_, y) => { ys.push(y - h.floor); }); buildHouse(kit, house(seed), 2026, 0); if (!ys.length) continue;
    want.reduce((y, high) => { if (!ys.some(v => Math.abs(v - y) < .15)) lost.push(`${seed}: storey at ${y.toFixed(2)}, built ${[...new Set(ys.map(v => v.toFixed(2)))]}`); return y + high; }, 0);
  }
  assert.deepEqual(lost, []);
});
