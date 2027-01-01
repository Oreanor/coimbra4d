import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { CRATES, CRUZ_STALLS, POSTS, SHEETS, TABLES, cruzTownOf, townOf } from '../lib/town/monuments/feiraSquare.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { inRing } from '../src/geometry/planar.ts';

// Largo da Feira in the 1870s: sites/coimbra-timeline/dossiers/era-details-1873.md, ticket 445
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const it = (read('monuments') as Monument[]).find((m) => m.id === 'largo-da-feira-stalls-1873')!, square = (read('streets') as Street[]).find((s) => s.id === 'largo-da-feira')!.line;
const trees = (read('greens') as { id: string; at?: P[]; from: number; to: number }[]).filter((g) => g.id.startsWith('largo-da-feira-1873-'));
const made = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, 1873); return new Map([...kit.finish()].map(([name, g]) => { g.applyMatrix4(frameOf(it.at, it.turn ?? 0, 0)); const p = g.getAttribute('position'); return [name, Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])] as const; })); };

test('the stalls stand in the open square, and a little over a man high', () => {
  for (const p of [...POSTS.map((q) => q.at), ...TABLES.flat(), ...SHEETS.flatMap((q) => q.corners.map(([u, d]): P => [u, d]))]) assert.ok(inRing(...townOf(p), square), p.join(', '));
  const m = made(0), cloth = m.get('white')!.concat(m.get('limeCream')!); assert.ok(cloth.length > 500); for (const [, y] of cloth) assert.ok(y > 0.9 && y < 2.75, `${y}`);
  for (const points of m.values()) for (const [x, y, z] of points) assert.ok(y > -0.15 && y < 2.85 && inRing(x, z, square), `${x.toFixed(1)}, ${y.toFixed(2)}, ${z.toFixed(1)}`);
});
test('there is a young tree in every crate, and they all go with the slice of 1873', () => {
  assert.equal(trees.length, 11); for (const g of trees) assert.ok(g.from <= 1873 && g.to < 1934);
  for (const { at } of CRATES) { const [x, z] = townOf(at); assert.ok(trees.some((g) => g.at!.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.25)), at.join(', ')); }
  assert.ok(it.from! <= 1873 && it.to! < 1934);
});
test('from afar only the canvases are left', () => { const n = ([0, 1, 2] as const).map((d) => [...made(d).values()].reduce((s, p) => s + p.length, 0)); assert.ok(n[1] < n[0] / 4 && n[2] < n[1], n.join(' ')); assert.ok(!made(2).has('iron')); });
test('the two stalls stand in the square before Santa Cruz, clear of the railing of the pit', () => {
  const cruz = (read('monuments') as Monument[]).find((m) => m.id === 'santa-cruz-stalls-1873')!, place = (read('streets') as Street[]).find((q) => q.id === 'praca-8-de-maio')!.line;
  const kit = new MeshKit(); MONUMENTS[cruz.kind](kit, cruz, () => 0, 0, 1873);
  for (const g of kit.finish().values()) { g.applyMatrix4(frameOf(cruz.at, cruz.turn ?? 0, 0)); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(inRing(p.getX(i), p.getZ(i), place), `${p.getX(i)}, ${p.getZ(i)}`); assert.ok(p.getY(i) > -0.15 && p.getY(i) < 2.9); } }
  for (const [, d] of [...CRUZ_STALLS.tables.flat(), ...CRUZ_STALLS.sheets.flatMap((q) => q.legs!)]) assert.ok(d > 9);
  assert.ok(Math.hypot(cruzTownOf([0, 0])[0] + 277.6, cruzTownOf([0, 0])[1] + 202.3) < 0.1);
});
