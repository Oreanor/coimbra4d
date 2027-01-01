import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { ROOF_DETAILS } from '../lib/town/roofDetailsData.ts';

const town: { houses: House[] } = JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const houses = new Map(town.houses.map(h => [h.seed, h]));

type Point = [material: string, x: number, y: number, z: number];
function points(h: House, year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), all: Point[] = [];
  buildHouse(kit, h, year, detail);
  for (const [material, g] of kit.finish()) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) all.push([material, p.getX(i), p.getY(i), p.getZ(i)]);
  }
  return all;
}
/** The same house without its entry in the list. */
function plain(h: House, detail: 0 | 1 | 2) {
  const kept = ROOF_DETAILS[h.seed];
  delete ROOF_DETAILS[h.seed];
  try { return points(h, 2026, detail); } finally { ROOF_DETAILS[h.seed] = kept; }
}
const near = (all: Point[], x: number, z: number, r: number) => all.filter(p => Math.hypot(p[1] - x, p[3] - z) < r).length;

test('every entry still belongs to its house', () => {
  for (const [seed, { no, at }] of Object.entries(ROOF_DETAILS)) {
    const h = houses.get(Number(seed));
    assert.ok(h, `${no}: no such house`);
    assert.ok(h.outline && Math.hypot(h.outline[0][0] - at[0], h.outline[0][1] - at[1]) < .06, `${no}: the plot has changed`);
  }
});

for (const detail of [0, 1, 2] as const) test(`every window, flue, terrace and covering reaches the roof, detail ${detail}`, () => {
  const lost: string[] = [];
  for (const [seed, item] of Object.entries(ROOF_DETAILS)) {
    const h = houses.get(Number(seed))!, was = plain(h, detail), now = points(h, 2026, detail);
    const added = (what: string, x: number, z: number, wide: number, long: number) => {
      const r = Math.hypot(wide, long) / 2 + .12;
      if (near(now, x, z, r) <= near(was, x, z, r)) lost.push(`${item.no} ${what} ${x},${z}`);
    };
    for (const [x, z, wide, long] of item.lights ?? []) added('light', x, z, wide, long);
    for (const [x, z, wide, long, count] of item.solar ?? []) added('solar', x, z, wide * count, long);
    for (const [x, z, wide, deep] of item.flues ?? []) added('flue', x, z, wide, deep);
    for (const [x, z, wide, deep] of item.caps ?? []) added('cap', x, z, wide, deep);
    for (const [x, z, wide, deep] of item.boxes ?? []) added('box', x, z, wide, deep);
    for (const [x, z, radius] of item.lanterns ?? []) added('lantern', x, z, 1.5 * radius, 1.5 * radius);
    for (const [x, z, wide] of item.dormers ?? []) added('dormer', x, z, wide, .4);
    for (const { ring, floor } of item.terraces ?? [])
      if (!ring.every(([x, z]) => now.some(p => p[0] === 'gravel' && Math.hypot(p[1] - x, p[2] - floor, p[3] - z) < .01)))
        lost.push(`${item.no} terrace`);
    const other = item.cover === 'tile' ? /^gravel/ : /^tile/;
    if (item.cover && (!now.some(p => p[0] === item.cover) || now.some(p => other.test(p[0])))) lost.push(`${item.no} cover`);
  }
  assert.deepEqual(lost, []);
});

test('other years keep their roofs', () => {
  for (const seed of Object.keys(ROOF_DETAILS)) {
    const h = houses.get(Number(seed))!, kept = ROOF_DETAILS[h.seed], now = points(h, 1934, 0).length;
    delete ROOF_DETAILS[h.seed];
    try { assert.equal(points(h, 1934, 0).length, now); } finally { ROOF_DETAILS[h.seed] = kept; }
  }
});
