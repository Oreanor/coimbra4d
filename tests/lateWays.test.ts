import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, Street, Town } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';
import { besideLate, GARDENS, holes, lateStreet, STONES } from '../lib/town/lateWays.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { buildWay } from '../lib/town/ways.ts';
import { pathOf } from '../lib/town/walls.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const town = (id: string): Town | undefined => { const f = new URL(`../public/${id}/town.json.gz`, import.meta.url); return existsSync(f) ? JSON.parse(gunzipSync(readFileSync(f)).toString()) : undefined; };
const before = town('aeminium'), after = town('y650'), skip = before && after ? false : 'the towns of 100 and 650 are not built';
const box = (h: Pick<House, 'at' | 'turn' | 'w' | 'd'>, x: number, z: number) => { const a = h.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - h.at[0], dz = z - h.at[1]; return [dx * c + dz * s, -dx * s + dz * c]; };

test('Roman stones stand against walls and in nobody\'s way', { skip }, () => {
  const ways = after!.streets.filter((w) => w.line.length > 1 && w.kind !== 'square').map((w) => ({ w, path: pathOf(w.line) }));
  for (const [x, z] of STONES) {
    assert.ok(ways.every(({ w, path }) => w.width < 4 || path.nearest([x, z]).away > w.width / 2 - 0.8), `${x}, ${z}: in the roadway`);
    for (const h of after!.houses) {
      const [u, v] = box(h, x, z); if (Math.abs(u) > h.w / 2 + 1 || v > h.d || v < -2.5) continue;
      if (!h.outline) assert.ok(v < -0.2 || Math.abs(u) > h.w / 2 + 0.2, `${x}, ${z}: in house ${h.seed}`);
      for (const o of openings(new MeshKit(), h, 650)[0].floors[0]) if (v > -1.5 && o.y0 < 1) assert.ok(Math.abs(o.u - u) > o.half + 0.9, `${x}, ${z}: before a door of ${h.seed}`);
    }
  }
});

test('a garden lies where a house of 100 stood and none of 650 does', { skip }, () => {
  for (const g of GARDENS) {
    const was = before!.houses.find((h) => h.seed === g.of)!; assert.deepEqual([was.at, was.turn, was.w, was.d], [[...g.at], g.turn, g.w, g.d]);
    assert.ok(!after!.houses.some((h) => h.seed === g.of));
    for (const h of after!.houses) { const a = h.turn * Math.PI / 180; for (const [u, v] of [[-h.w / 2, 0.1], [h.w / 2, 0.1], [0, h.d / 2]]) { const [p, q] = box(g, h.at[0] + Math.cos(a) * u - Math.sin(a) * v, h.at[1] + Math.sin(a) * u + Math.cos(a) * v); assert.ok(Math.abs(p) > g.w / 2 - 0.3 || q < 0.3 || q > g.d - 0.3, `${g.of}: house ${h.seed} stands on it`); } }
  }
});

test('the streets of 650 alone have holes, stones and gardens, all of finite shape', { skip }, () => {
  const ways = after!.streets; let bits = 0;
  for (const way of ways) {
    if (way.line.length < 2) continue;
    const path = pathOf(way.line);
    for (const h of holes(way, path.length)) { bits++; assert.ok(Math.abs(h.u) + h.b < way.width / 2 && h.s + h.a < path.length + 1); }
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(); lateStreet(kit, way, path, (x) => x * 0.1, detail, () => true); besideLate(kit, way, path, (x) => x * 0.1, detail);
      for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); const p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + n.getX(i) + n.getY(i))); }
    }
  }
  assert.ok(bits > 20, `${bits} holes`);
  const east = ways.find((w) => w.id === 'decumanus-maximus-east') as Street, count = (year: number) => { const kit = new MeshKit(); buildWay(kit, east, () => 0, 0, year, ways); return [...kit.finish().keys()]; };
  assert.ok(count(650).includes('bedEarth') && !count(100).includes('bedEarth'));
});
