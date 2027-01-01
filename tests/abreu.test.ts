import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const rows = read('../data/monuments.json') as Monument[], gone = read('../data/gone-houses.json') as { id: string; from: number; to: number; outline: [number, number][] }[];
const it = rows.find((m) => m.id === 'mirante-abreus')!, gate = rows.find((m) => m.id === 'bridge-gate')!;
const model = (detail: Detail, slope = 0) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, (x, z) => slope * (x + z), detail, 1873); return kit.finish(); };

test('the look-out stands from the fall of the bridge tower to the clearing of the square', () => {
  assert.equal(it.from, gate.to);
  const house = gone.filter((h) => h.id.startsWith('portagem-square-west'));
  assert.equal(it.to, 1875);
  for (const year of [1660, 1777, 1836, 1837, 1873]) assert.equal(house.filter((h) => h.from <= year && year < h.to).length, 1, `${year}`);
  for (const year of [1777, 1875, 1934, 2026]) assert.ok(!(it.from <= year && year < it.to!), `${year}`);
});

test('it takes the strip cut off the house, neither overlapping it nor leaving a gap', () => {
  const area = (p: [number, number][]) => Math.abs(p.reduce((s, [x, z], i) => { const [u, w] = p[(i + 1) % p.length]; return s + x * w - u * z; }, 0)) / 2;
  const [before, after] = ['portagem-square-west', 'portagem-square-west-1837'].map((id) => area(gone.find((h) => h.id === id)!.outline));
  const cut = before - after, strip = 11.5 * 3;
  assert.ok(Math.abs(cut - strip) < 2.5, `${cut} ${strip}`);
});

test('the meshes are finite on a slope, in known colours, and lighter from afar', () => {
  const counts = ([0, 1, 2] as const).map((detail) => {
    let n = 0;
    for (const [material, g] of model(detail, 0.05)) {
      assert.ok(PALETTE[material], material); n += g.getAttribute('position').count;
      for (const k of ['position', 'normal']) assert.ok(g.getAttribute(k).array.every(Number.isFinite));
    }
    return n;
  });
  assert.ok(counts[0] > counts[1] && counts[1] > counts[2] && counts[2] < counts[0] / 6, `${counts}`);
});

test('the gable is 9.4 m over the floor and nothing stands out into the lane by more than a hand', () => {
  let top = -Infinity, out = -Infinity, back = Infinity;
  for (const g of model(0).values()) { g.computeBoundingBox(); const b = g.boundingBox!; top = Math.max(top, b.max.y); out = Math.max(out, b.max.z); back = Math.min(back, b.min.z); }
  assert.ok(Math.abs(top - 9.42) < 0.05, `${top}`); assert.ok(out < 0.3, `${out}`); assert.ok(back > -3.01, `${back}`);
});
