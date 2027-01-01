import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { LAKE, sereiaLake } from '../lib/town/monuments/sereiaLake.ts';
import { SEREIA } from '../lib/town/monuments/sereia.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { sown, type Green } from '../lib/town/greens.ts';

// The round lake of the garden of Santa Cruz: the clipped wall of 1811-86, its arches, what came after (sites/coimbra-timeline/dossiers/sereia-lake.md).

const lake = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[]).find((m) => m.id === 'sereia-lake')!, greens = JSON.parse(readFileSync('data/greens.json', 'utf8')) as Green[];
const middle = [lake.at[0], lake.at[1] + LAKE.middle] as const;
function points(year: number, detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit(), out: { name: string; r: number; a: number; y: number }[] = []; sereiaLake(kit, lake, () => -0.3, detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - LAKE.middle; assert.ok(Number.isFinite(x + z + p.getY(i))); out.push({ name, r: Math.hypot(x, z), a: (Math.atan2(z, x) * 180 / Math.PI + 360) % 360, y: p.getY(i) }); } }
  return out;
}
const wall = (ps: ReturnType<typeof points>) => ps.filter((p) => p.r > 22 && /pitch/.test(p.name));

test('the lake lies where the orthophoto and the laser have it', () => {
  assert.deepEqual(lake.at, [...SEREIA['sereia-lake'].at]); assert.ok(Math.hypot(middle[0] - 720.6, middle[1] + 32.3) < 0.1);
});
test('the wall of cypress is 40 to 50 feet high and has gone by 1934', () => {
  for (const year of [1777, 1873]) for (const detail of [0, 1, 2] as const) { const top = Math.max(...wall(points(year, detail)).map((p) => p.y)) + 0.3; assert.ok(top > 12.2 && top < 15.2, `${year}: ${top}`); }
  for (const year of [1934, 1960, 2026]) assert.equal(wall(points(year)).length, 0);
});
test('every arch is open to a man, and between the arches the wall is close to the ground', () => {
  for (const detail of [0, 1, 2] as const) { const ps = wall(points(1873, detail));
    for (const d of LAKE.arches) { const inIt = ps.filter((p) => Math.abs(p.a - d) < 3.2 && p.y < 2.1); assert.equal(inIt.length, 0, `${d}: ${inIt.length}`); assert.ok(ps.some((p) => Math.abs(p.a - d) < 4.1 && p.y > 2 && p.y < 5), `${d} has no head`); } }
  const low = wall(points(1873)).filter((p) => p.y < 0).map((p) => p.a).sort((a, b) => a - b); let gaps = 0; for (let i = 1; i < low.length; i++) if (low[i] - low[i - 1] > 3.5) gaps++;
  assert.equal(gaps, LAKE.arches.length);
});
test('the wall has no slit: every edge of it is shared by two faces', () => {
  for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(), edges = new Map<string, number>(); sereiaLake(kit, lake, (x, z) => -0.3 + x * 0.03 + z * 0.02, detail, 1777);
    const g = kit.finish().get('pitch')!.getAttribute('position'), key = (i: number) => [g.getX(i), g.getY(i), g.getZ(i)].map((v) => Math.round(v * 500)).join(' ');
    for (let i = 0; i < g.count; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const e = [key(i + a), key(i + b)].sort().join('|'); edges.set(e, (edges.get(e) ?? 0) + 1); }
    // only the foot, which is in the ground, is open
    const open = [...edges].filter(([, n]) => n % 2).map(([e]) => e.split('|').map((v) => v.split(' ').map((c) => +c / 500))); const bad = open.filter((e) => e.some(([x, y, z]) => y > -0.3 + x * 0.03 + z * 0.02 - 0.05)); assert.equal(bad.length, 0, `${detail}: ${bad.length} ${JSON.stringify(bad[0])}`); }
});
test('one orange tree stands on the island while the wall does, then a low hedge goes round', () => {
  const near = (year: number) => sown(greens, [], year, 1450).filter((p) => p.green.id.startsWith('sereia-lake') && Math.hypot(p.x - middle[0], p.y - middle[1]) < 24);
  for (const year of [1777, 1873]) { const all = near(year); assert.deepEqual(all.map((p) => p.id), ['orange']); assert.ok(Math.hypot(all[0].x - middle[0], all[0].y - middle[1]) < 0.3); assert.ok(all[0].row); }
  const box = near(1934); assert.ok(box.length > 100 && box.every((p) => p.id === 'box')); assert.equal(greens.filter((g) => g.id.startsWith('sereia-lake-hedge') && stands(g, 1873)).length, 0);
});
test('the railing is not there before it is told of, and no water is higher than the rim but the fall', () => {
  assert.ok(!points(1777).some((p) => p.name === 'iron')); assert.ok(points(1873).some((p) => p.name === 'iron'));
  const ps = points(1873), rim = Math.max(...ps.filter((p) => p.name === 'stone' && p.r > 15).map((p) => p.y)); assert.ok(ps.filter((p) => p.name === 'water' && Math.abs(p.a - 69) > 5).every((p) => p.y < rim));
});
test('the fountain of four dolphins stands on the island after the plan of 1934, its urn whole in 1974 and broken now', () => {
  const top = (year: number, detail: 0 | 1 | 2 = 0) => { const ps = points(year, detail).filter((p) => p.r < 2.9); return Math.max(...ps.map((p) => p.y)) - Math.max(...points(year, detail).filter((p) => p.name === 'water').map((p) => p.y)); };
  assert.ok(top(1934) < 0.6, `${top(1934)}`);
  for (const detail of [0, 1, 2] as const) { assert.ok(Math.abs(top(1974, detail) - 3.29) < 0.05, `${top(1974, detail)}`); assert.ok(Math.abs(top(2026, detail) - 2.75) < 0.05, `${top(2026, detail)}`); }
  // a snout over the slab on each of the four sides, 3.5 degrees off the compass, and nothing else so far out at that height
  const water = Math.max(...points(2026).filter((p) => p.name === 'water').map((p) => p.y)), far = points(2026).filter((p) => p.r > 0.9 && p.r < 1.5 && p.y > water + 1.45);
  for (let q = 0; q < 4; q++) assert.ok(far.some((p) => Math.abs(p.a - 3.5 - q * 90) < 4), `side ${q}`);
  assert.ok(far.every((p) => { const a = (p.a - 3.5 + 405) % 90 - 45; return Math.abs(a) < 15; }));
  // and a runnel under each: between the beds the floor is lower than their walls
  for (let q = 0; q < 4; q++) assert.ok(!points(2026).some((p) => p.r > 1.6 && p.r < 2.8 && p.y > water + 0.15 && Math.abs(p.a - 3.5 - q * 90) < 10), `runnel ${q}`);
});
