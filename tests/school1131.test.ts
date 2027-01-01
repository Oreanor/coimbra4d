import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { SCHOOL } from '../lib/town/school1131.ts';
import { TRADE, trade1934Plot } from '../lib/town/trade1131.ts';
import { posy, mercury } from '../lib/town/mercury1131.ts';
import type { House } from '../lib/town/city.ts';

const read = (id: string): House[] => JSON.parse(gunzipSync(readFileSync(`public/${id}/town.json.gz`)).toString()).houses;
const towns: [number, House[]][] = [[2026, read('today')], [1934, read('y1934')]];
const of = (houses: House[], seed: number) => houses.find(h => h.seed === seed)!;
const points = (h: House, year: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(), out: number[][] = []; buildHouse(kit, h, year, detail);
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([p.getX(i), p.getY(i), p.getZ(i)]); } return out; };
const near = (all: number[][], [x, z]: readonly [number, number], r: number) => all.filter(p => Math.hypot(p[0] - x, p[2] - z) < r);

test('the school has its eight axes, the portal and the avenue side in both years', () => {
  for (const [year, houses] of towns) {
    const walls = openings(new MeshKit(), of(houses, SCHOOL), year).map(w => w.floors.map(r => r.length));
    assert.deepEqual(walls[0], [5, 8, 8], `${year}: Rua da Manutenção Militar`);
    for (const rows of [[1, 0, 2], [3, 3, 3]]) assert.ok(walls.some(w => String(w) === String(rows)), `${year}: ${rows}`);
  }
});
test('the clock gable with the crown stands over the corner, the roof stays under it', () => {
  for (const [year, houses] of towns) for (const detail of [0, 1, 2] as const) {
    const all = points(of(houses, SCHOOL), year, detail), top = (at: readonly [number, number], r: number) => Math.max(...near(all, at, r).map(p => p[1]));
    assert.ok(all.every(p => p.every(Number.isFinite)));
    assert.ok(Math.abs(top([126.2, -286.4], 2) - 57.57) < .1, `${year}: ${top([126.2, -286.4], 2)}`);
    const roof = Math.max(...all.filter(p => Math.hypot(p[0] - 126.2, p[2] + 286.4) > 4).map(p => p[1])); // (the ridges of the laser of 2024)
    assert.ok(Math.abs(roof - 54.85) < .3, `${year}: ${roof}`);
  }
});
test('the merchants had a free-standing house of 21 m in 1934, today it is 30 m long', () => {
  const [[, today], [, old]] = towns, h = trade1934Plot(of(old, TRADE));
  assert.equal(h.w, 21); assert.equal(h.land!.length, 4);
  assert.ok(h.land!.flat().every(Number.isFinite));
  assert.deepEqual(openings(new MeshKit(), of(old, TRADE), 1934)[0].floors.map(r => r.length), [6, 5]);
  assert.equal(of(today, TRADE).w, 30.04);
  assert.deepEqual(openings(new MeshKit(), of(today, TRADE), 2026)[0].floors.map(r => r.length), [6, 9]);
});
test('the carving over the middle is the same in both years', () => {
  const tops = towns.map(([year, houses]) => Math.max(...near(points(of(houses, TRADE), year), [256.6, -183.5], 1.5).map(p => p[1])));
  for (const y of tops) assert.ok(Math.abs(y - 66.08) < .1, tops.join(' '));
  for (const detail of [0, 1, 2]) { const kit = new MeshKit(), wall = { point: (u: number, at: number) => [u, at] as const }; mercury(kit, wall, 0, 0, detail); posy(kit, wall, 4, 0, .36, 0, detail); assert.ok(kit.finish().size > 0); }
});
test('the houses carry the years of their papers', () => {
  const at = (x: number, z: number) => readOutlines().find(o => o.ring.some(([a, b]) => Math.hypot(a - x, b - z) < .1))!;
  assert.equal(at(233.6, -178.1).built, 1911); assert.equal(at(139.2, -293).built, 1907);
});
test('four dormers stand on the slope to the avenue, each pier of the parapet has its vase', () => {
  const h = of(towns[0][1], TRADE), all = points(h, 2026), [a, b] = h.outline!, w = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / w, (b[1] - a[1]) / w];
  // along the front and behind it
  const at = all.map(([x, y, z]) => [(x - a[0]) * e[0] + (z - a[1]) * e[1], Math.abs((x - a[0]) * e[1] - (z - a[1]) * e[0]), y - h.floor]);
  const top = (u: number, near: number, far: number) => Math.max(...at.filter(p => Math.abs(p[0] - u) < 1.2 && p[1] > near && p[1] < far && p[2] > 10.9).map(p => p[2]));
  for (const u of [3, 8.1, 23.85, 28.1]) assert.ok(Math.abs(top(u, 3.3, 3.75) - 13.56) < .05, `dormer ${u}: ${top(u, 3.3, 3.75)}`);
  for (const u of [.34, 5.25, 24.75, 29.66]) assert.ok(Math.abs(top(u, 0, .5) - 12.1) < .25, `vase ${u}: ${top(u, 0, .5)}`);
});
