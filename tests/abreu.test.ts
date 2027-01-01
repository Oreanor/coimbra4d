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

test('the houses and the yard behind it meet without overlapping, and only the right third of it has a house at its back', () => {
  const of = (id: string) => gone.find((h) => h.id === id)!.outline, ids = ['portagem-square-west-1837', 'portagem-square-second-1837', 'portagem-rainha-1837', 'portagem-quay-low', 'portagem-abreu-yard'];
  const inside = (p: [number, number][], x: number, z: number) => p.reduce((c, [u, w], i) => { const [a, b] = p[(i + 1) % p.length]; return (w > z) !== (b > z) && x < (a - u) * (z - w) / (b - w) + u ? !c : c; }, false);
  const a = it.turn! * Math.PI / 180, out = [Math.sin(a), -Math.cos(a)], at = (u: number, d: number) => [it.at[0] + out[1] * u + out[0] * d, it.at[1] - out[0] * u + out[1] * d] as const;
  for (let x = -356; x < -328; x += 0.37) for (let z = 168; z < 200; z += 0.37) { const n = ids.filter((id) => inside(of(id), x, z)); assert.ok(n.length < 2, `${x},${z}: ${n}`); }
  for (const u of [-5, -3, -1, 0.5]) { const [x, z] = at(u, -3.4); assert.ok(inside(of('portagem-abreu-yard'), x, z) || u < -4, `${u}`); assert.ok(!inside(of('portagem-square-west-1837'), x, z), `${u}`); }
  for (const u of [2.2, 4, 5.4]) { const [x, z] = at(u, -3.4); assert.ok(inside(of('portagem-square-west-1837'), x, z), `${u}`); }
  // nothing but the low house at its left side, and the tree in the yard
  { const [x, z] = at(-6.3, -1); assert.ok(inside(of('portagem-quay-low'), x, z)); }
  const tree = (read('../data/greens.json') as { id: string; at: [number, number][]; from: number; to: number }[]).find((g) => g.id === 'portagem-abreu-tree')!;
  assert.ok(inside(of('portagem-abreu-yard'), ...tree.at[0])); assert.equal(tree.to, it.to);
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

test('the ground between it and the end of the bridge is kept open', () => {
  const yard = (read('../data/gone-houses.json') as { id: string; yard?: boolean; from: number; to: number; outline: [number, number][] }[]).filter((h) => h.yard && h.from <= 1873 && 1873 < h.to);
  const inside = (p: [number, number][], x: number, z: number) => p.reduce((c, [u, w], i) => { const [a, b] = p[(i + 1) % p.length]; return (w > z) !== (b > z) && x < (a - u) * (z - w) / (b - w) + u ? !c : c; }, false);
  const a = it.turn! * Math.PI / 180, out = [Math.sin(a), -Math.cos(a)];
  // five metres before its wall, beyond the lane that runs along it
  for (const u of [-2, 2, 5]) { const x = it.at[0] + out[0] * 8 - out[1] * u, z = it.at[1] + out[1] * 8 + out[0] * u; assert.ok(yard.some((h) => inside(h.outline, x, z)), `${u}: ${x.toFixed(1)},${z.toFixed(1)}`); }
});
