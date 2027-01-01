import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, openingWatch, type Look } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { narigao671, narigao671House, narigao671Roofs, narigao671Seeds } from '../lib/town/narigao671.ts';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house = (seed: number) => { const h = town.find(x => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const built = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, house(seed), year, detail); return [...kit.finish()]; };

// House, wall, then its openings storey by storey. Lights drawn on the wall are not among them.
const rows: [number, number, number[]][] = [
  ...[1749827342, 576654602].flatMap((seed): [number, number, number[]][] => [[seed, 0, [0, 0, 5, 5, 2, 2, 2, 2, 2, 0]], [seed, 1, [0, 0, 0, 3, 2, 2, 2, 2, 2, 0]], [seed, 2, [0, 0, 5, 8, 5, 5, 5, 5, 5, 0]], [seed, 3, [4, 6, 3, 2, 2, 2, 2, 2, 2, 0]]]),
  [470282213, 0, [0, 0, 4, 4, 2, 2, 2, 2]], [470282213, 1, [0, 0, 0, 3, 2, 2, 2, 2]], [470282213, 2, [0, 0, 4, 4, 2, 2, 2, 2]], [470282213, 3, [4, 3, 3, 2, 2, 2, 2, 2]],
  [430214081, 0, [1, 1, 1, 1, 2, 0]], [430214081, 3, [1, 1, 1, 1, 1, 1]], [430214081, 4, [1, 2, 2, 2, 2, 2]], [430214081, 6, [3, 3, 3, 3, 3, 0]],
  [614054685, 0, [2]], [614054685, 3, [2]], [1892473429, 0, [3]], [1676223635, 0, [3]], [334848814, 0, [1]], [334848814, 1, [1]], [1407538511, 0, [1]], [1407538511, 1, [1]], [840955951, 2, [1]],
];
test('no window or door of the fronts is lost', () => {
  for (const [seed, wall, want] of rows) assert.deepEqual(openings(new MeshKit(), house(seed), 2026)[wall].floors.map(r => r.length), want, `${seed} wall ${wall}`);
});

test('all 11 plots of the ticket are taken, every material is in the palette, near and far', () => {
  const all = new Set([...narigao671Seeds, ...narigao671Roofs]); assert.equal(all.size, 11);
  for (const seed of all) for (const detail of [0, 1, 2] as const) for (const [name, g] of built(seed, detail)) { assert.ok(name in PALETTE, `${seed}: ${name}`); assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed}: ${name} is broken`); }
});

test('a later survey of a roof is kept, other years are left alone', () => {
  const h = house(1749827342), later = { ...h, lidar: { ...h.lidar!, eaves: 90 } } as House;
  assert.equal(narigao671House(later), later);
  assert.notEqual(narigao671House(h), h);
  assert.notEqual(built(1749827342, 0, 1960).length, built(1749827342).length);
});

test('the blocks stand as high as the laser has them', () => {
  // ridge, flat rim at a corner, head of the stair
  const tops: [number, number, number, number][] = [[1749827342, 936, -37.6, 139], [576654602, 966, -120.5, 139.1], [470282213, 949.5, -78.5, 135.8], [1749827342, 916, -37.6, 135.35], [430214081, 908.9, -4.5, 128.3]];
  for (const [seed, x, z, want] of tops) {
    let top = -99;
    for (const [, g] of built(seed)) { const p = g.getAttribute('position'), ix = g.getIndex(), n = ix ? ix.count : p.count;
      for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map(e => { const j = ix ? ix.getX(i + e) : i + e; return [p.getX(j), p.getZ(j), p.getY(j)]; }), D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < 1e-6) continue;
        const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (z - a[1])) / D, w = ((b[0] - a[0]) * (z - a[1]) - (x - a[0]) * (b[1] - a[1])) / D; if (u >= 0 && w >= 0 && u + w <= 1) top = Math.max(top, a[2] + u * (b[2] - a[2]) + w * (c[2] - a[2])); } }
    assert.ok(Math.abs(top - want) < .6, `${seed} at ${x}, ${z}: ${top.toFixed(2)}, laser ${want}`);
  }
});

test('the stair wall of 1093 is free: the map calls it shared, the photograph shows six windows and a door', () => {
  assert.equal(narigao671House(house(430214081)).joined, undefined);
});

test('the storeys are built where the balconies and belts are drawn', () => {
  const lost: string[] = [];
  for (const seed of narigao671Seeds) {
    const h = narigao671House(house(seed)), want = narigao671(h, { floors: [], roof: {}, holes: () => [] } as unknown as Look).floors, kit = new MeshKit(), ys: number[] = [];
    openingWatch.set(kit, (_, y) => { ys.push(y - h.floor); }); buildHouse(kit, house(seed), 2026, 0); if (!ys.length) continue;
    want.reduce((y, high) => { if (!ys.some(v => Math.abs(v - y) < .15)) lost.push(`${seed}: storey at ${y.toFixed(2)}, built ${[...new Set(ys.map(v => v.toFixed(2)))]}`); return y + high; }, 0);
  }
  assert.deepEqual(lost, []);
});
