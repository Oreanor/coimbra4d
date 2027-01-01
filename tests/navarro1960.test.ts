import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { House, P, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { HOTEL, TIVOLI, TOWER } from '../lib/town/navarro1960.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { middle, readOutlines } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';

// Avenida Navarro between the station and the Astoria in 1960: sites/coimbra-timeline/dossiers/year-1960/avenida-navarro-houses.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const gone = JSON.parse(readFileSync(new URL('../data/gone-houses.json', import.meta.url), 'utf8')) as { id: string; from: number; to: number; floors: number; outline: P[] }[];
const today = (seed: number): House => { const h = { ...town.houses.find((q) => q.seed === seed)! }; delete h.lidar; delete h.front; return h; };
const past = (id: string): House => {
  const g = gone.find((q) => q.id === id)!, [a, b] = g.outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (a[1] - b[1]) / w, nz = (b[0] - a[0]) / w;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: (Math.atan2(-nx, nz) * 180 / Math.PI + 360) % 360, w, d: 20, floor: 21.5, foot: 20, floors: g.floors, seed: outlineSeed(middle(g.outline) as [number, number]), kind: 'house', outline: g.outline } as unknown as House;
};
const box = (h: House, year: number, detail: Detail) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.3); const g = new Map(kit.finish()); let high = -Infinity, n = 0;
  for (const [name, q] of g) { assert.ok(name in PALETTE || name.startsWith('cap') || name.startsWith('tile'), name); const p = q.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i))); high = Math.max(high, p.getY(i)); } }
  return { g, n, high };
};
test('the two houses pulled down since have the seeds their fronts are kept by, and stood in 1960', () => {
  for (const [id, seed] of [['plan60-587', TOWER], ['coimbra-hotel', HOTEL]] as const) { const g = gone.find((q) => q.id === id)!; assert.equal(past(id).seed, seed); assert.ok(g.from <= 1960 && g.to > 1960); }
});
test('the cinema is of 1953, a hall stood on its ground from 1929, and the bank is younger than the hotel', () => {
  const all = readOutlines(), of = (seed: number) => all.find((o) => outlineSeed(o.m) === seed)!;
  assert.equal(of(TIVOLI).built, 1953); assert.equal(of(TIVOLI).stood, 1929); assert.ok(of(1443721831).built > 1960);
});
for (const [name, h, low, high] of [['the house with the tower', past('plan60-587'), 37.5, 39], ['the Cinema Tivoli', today(TIVOLI), 36, 38], ['the Coimbra Hotel', past('coimbra-hotel'), 41, 43], ['nº 348', today(1634689117), 45, 49]] as const)
  test(`${name}: its height off the photographs, lighter with distance`, () => {
    const [near, mid, far] = ([0, 1, 2] as const).map((d) => box(h, 1960, d));
    for (const b of [near, mid, far]) assert.ok(b.high > low && b.high < high, `${b.high}`);
    assert.ok(near.n > mid.n && mid.n > far.n, `${near.n} ${mid.n} ${far.n}`); assert.ok(near.g.has('glass') || near.g.has('glassClear'));
  });
test('the cinema has its large window only in 1960', () => {
  assert.ok(box(today(TIVOLI), 1960, 0).g.has('dark')); assert.notEqual(box(today(TIVOLI), 1960, 0).n, box(today(TIVOLI), 1934, 0).n);
});
