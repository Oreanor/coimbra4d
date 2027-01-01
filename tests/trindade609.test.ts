import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, openingWatch, type Look } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { trindade609, trindade609House, trindade609Roofs, trindade609Seeds } from '../lib/town/trindade609.ts';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house = (seed: number) => { const h = town.find(x => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const built = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, house(seed), year, detail); return [...kit.finish()]; };
const top = (all: ReturnType<typeof built>) => { let y = -Infinity; for (const [, g] of all) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };

// House and the highest point of it by the laser of 2024.
const tops: Record<number, number> = { 1061196909: 115, 604199426: 114.25, 1244569221: 114.6, 276803710: 118.4, 19142292: 117.7, 706558477: 118.4, 893823069: 120.3, 1223674338: 107.9, 301462457: 116.8, 867842654: 118.8, 813950653: 118.4, 958021525: 118.9,
  932898023: 119.75, 2057093906: 120.15, 674771188: 121, 1846764485: 125.4, 1230456368: 109.25, 33590415: 106.65, 1805361847: 105.8, 1507796688: 108, 62232601: 110.35, 1875830714: 107.85, 2000308103: 107.9, 835308148: 113.35, 709381671: 114.4, 315732363: 106.2 };
test('the houses of Rua Trindade Coelho stand at the height of the laser', () => {
  for (const [seed, want] of Object.entries(tops)) { const y = top(built(+seed)); assert.ok(Math.abs(y - want) < .35, `${seed}: ${y.toFixed(2)} against ${want}`); }
});

// Wall, then its openings storey by storey, as counted on the Street View. Lights drawn on the wall are not among them.
const rows: Record<number, [number, number[]]> = { 1061196909: [0, [2, 4, 4, 4]], 1244569221: [0, [2, 3, 3, 3]], 276803710: [0, [5, 6, 6, 6]], 19142292: [0, [1, 6, 6, 6]], 706558477: [0, [1, 6, 6, 6]], 1406523828: [0, [5, 6, 6, 6]], 301462457: [0, [0, 3, 3]],
  867842654: [1, [2, 5]], 813950653: [8, [2, 2]], 958021525: [0, [0, 1, 2]], 932898023: [0, [6, 6, 4]], 2057093906: [0, [5, 5, 5]], 674771188: [0, [0, 3]], 1571538775: [0, [3, 3, 3]], 1846764485: [0, [5, 6, 8, 8]], 893823069: [0, [8, 8, 8, 8, 8]], 604199426: [4, [2, 5, 5, 5]], 1230456368: [0, [0]] };
test('no window or door of the eighteen fronts is lost', () => {
  assert.deepEqual(trindade609Seeds.toSorted(), Object.keys(rows).map(Number).toSorted());
  for (const [seed, [wall, want]] of Object.entries(rows)) assert.deepEqual(openings(new MeshKit(), house(+seed), 2026)[wall].floors.map(r => r.length), want, seed);
});

test('every material of the street is in the palette, near and far', () => {
  for (const seed of new Set([...trindade609Seeds, ...trindade609Roofs])) for (const detail of [0, 1, 2] as const) for (const [name] of built(seed, detail)) assert.ok(name in PALETTE, `${seed}: ${name}`);
});

test('the front wall stands behind its balconies, not in their edge', () => {
  for (const [seed, by] of [[1244569221, 1.3], [19142292, 1.3], [706558477, 1.3], [301462457, 1.4], [932898023, 1.9]] as const) {
    const h = house(seed), [a, b] = h.outline!, [p, q] = trindade609House(h).outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), off = (c: readonly number[]) => Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l;
    assert.ok(Math.abs(off(p) - by) < .01 && Math.abs(off(q) - by) < .01, `${seed}: ${off(p)} ${off(q)}`);
  }
});

test('the tower keeps its own plan on the terrace', () => {
  const r = trindade609House(house(893823069)).outline!, side = (i: number) => Math.hypot(r[(i + 1) % 4][0] - r[i][0], r[(i + 1) % 4][1] - r[i][1]);
  assert.ok(Math.abs(side(0) - 25.3) < .1 && Math.abs(side(1) - 17.9) < .1);
});

test('a later survey of a roof is kept, other years are left alone', () => {
  const h = house(1061196909), later = { ...h, lidar: { ...h.lidar!, eaves: 90 } } as House;
  assert.equal(trindade609House(later), later);
  assert.notEqual(trindade609House(h), h);
  assert.ok(Math.abs(top(built(1846764485, 0, 1960)) - top(built(1846764485))) > .5 || built(1846764485, 0, 1960).length !== built(1846764485).length);
});

test('the storeys are built where the balconies and belts are drawn', () => {
  for (const seed of trindade609Seeds) {
    const h = trindade609House(house(seed)), want = trindade609(h, { floors: [], roof: {}, holes: () => [] } as unknown as Look).floors, kit = new MeshKit(), ys: number[] = [];
    openingWatch.set(kit, (_, y) => { ys.push(y - h.floor); }); buildHouse(kit, house(seed), 2026, 0); if (!ys.length) continue;
    want.reduce((y, high) => { assert.ok(ys.some(v => Math.abs(v - y) < .15), `${seed}: storey at ${y.toFixed(2)}`); return y + high; }, 0);
  }
});
