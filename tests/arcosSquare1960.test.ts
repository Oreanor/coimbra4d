import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { inRing } from '../src/geometry/planar.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { AXIS, HONOUR, SPANS } from '../lib/town/aqueduct.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { GROWTH } from '../lib/town/monuments/arcosCreepers.ts';
import { ARCOS_SQUARE_KINDS, HORSESHOE, KERBS, LAMP, MAST, NORTH_ISLAND, SOUTH_ISLAND, raised } from '../lib/town/monuments/arcosSquare.ts';
import { tramSections1960 } from '../lib/town/monuments/tram1960.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { CORNER, ROWS } from '../lib/town/calcadaCorner1960.ts';
import { OPENINGS, RED } from '../lib/town/redHouse1960.ts';
import { pathOf } from '../lib/town/wallPath.ts';

const json = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
const streets: (Street & { from: number; to?: number })[] = json('streets'), monuments: (Monument & { from: number; to?: number })[] = json('monuments');
const lives = (q: { from: number; to?: number }, year: number) => q.from <= year && (q.to ?? 9999) > year, square = streets.find((q) => q.id === 'arcos-do-jardim-1959')!, entry = monuments.find((q) => q.id === 'arcos-do-jardim-1959-ground')!;
const away = (p: P, line: readonly P[]) => Math.min(...line.slice(1).map((b, i) => { const a = line[i], d: P = [b[0] - a[0], b[1] - a[1]], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t); }));
const build = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); ARCOS_SQUARE_KINDS.arcosSquare(kit, entry, () => 1.6, detail, 1960); return kit.finish(); };

test('the setts reach the piers on both sides of the arches, and the lawn is left out of them', () => {
  const path = pathOf(AXIS), ring = square.line as P[];
  for (const s of [224, 236]) for (const side of [-4, 4]) { const q = path.spot(s); assert.ok(inRing(q.x + q.nx * side, q.z + q.nz * side, ring), `${s} ${side}`); }
  assert.ok(!inRing(484, 310, ring)); assert.ok(inRing(484, 310, HORSESHOE));
  for (const island of [NORTH_ISLAND, SOUTH_ISLAND]) for (const [x, z] of island) assert.ok(inRing(x, z, ring), `${x} ${z}`);
});

test('the track of the alley passes under an arch and clear of the islands and the kerb of the garden', () => {
  const street = streets.find((q) => q.id === 'alameda-do-jardim-botanico-west-1960')!; assert.ok(lives(street, 1960)); assert.ok(!lives(street, 2026));
  assert.ok(lives(streets.find((q) => q.id === 'alameda-do-jardim-botanico-west')!, 2026));
  const [{ line }] = tramSections1960(street), path = pathOf(AXIS), at = Array.from({ length: 400 }, (_, i) => path.spot(180 + i * 0.16)).map((q, i) => ({ s: 180 + i * 0.16, d: away([q.x, q.z], line) })).sort((a, b) => a.d - b.d)[0];
  assert.ok(at.d < 0.3); assert.ok(SPANS.some((q) => at.s > q.a + 1 && at.s < q.b - 1), `the arch at ${at.s}`);
  for (const island of [NORTH_ISLAND, SOUTH_ISLAND]) assert.ok(Math.min(...island.map((p) => away(p, line))) > 1.6);
  assert.ok(Math.min(...KERBS[3].kerb.map((p) => away(p, line))) > 1.4);
});

test('the mast, the lamp and the trees stand on the northern island', () => {
  for (const p of [MAST, LAMP, ...json('greens').filter((q: { id: string }) => q.id.startsWith('arcos-island')).flatMap((q: { at: P[] }) => q.at)]) assert.ok(inRing(p[0], p[1], NORTH_ISLAND), `${p}`);
});

test('the creepers keep to the piers, and the lawn is a low one', () => {
  for (const g of GROWTH) for (const [s, y] of g.ring) if (y < 93.5 && s < 250) assert.ok([...SPANS, { a: HONOUR[0], b: HONOUR[1] }].every((q) => s < q.a + 0.5 || s > q.b - 0.5), `${s} ${y}`);
  for (const [x, z] of HORSESHOE) assert.ok(raised(x, z) >= 0 && raised(x, z) < 1);
});

test('the square is built of known materials and lighter from afar', () => {
  const n = ([0, 1, 2] as const).map((detail) => { let sum = 0; for (const [name, part] of build(detail)) { assert.ok(name in PALETTE, name); const at = part.getAttribute('position'); sum += at.count; for (let i = 0; i < at.count; i++) assert.ok(Number.isFinite(at.getX(i)) && at.getY(i) > -2 && at.getY(i) < 20); } return sum; });
  assert.ok(n[1] < n[0] && n[2] < n[1] * 0.6, n.join(' ')); assert.ok(lives(entry, 1960)); assert.ok(!lives(entry, 2026)); assert.ok(!lives(entry, 1934));
});

test('the red house has its openings in order on both walls, and its steps end at the door', () => {
  const rows = json('same-fronts') as { seed: number; since: number; set?: Record<string, string> }[], red = rows.find((r) => r.seed === RED)!; assert.equal(red.since, 1960);
  for (const k of ['wall', 'corners', 'plinth', 'band']) assert.ok(red.set![k] in PALETTE, k);
  for (const [k, l] of [[6, 7.78], [7, 7.31]] as const) for (const row of OPENINGS[k]) row.forEach(([u, half, y0, y1], i) => { assert.ok(u - half > 0 && u + half < l && y1 > y0); if (i) assert.ok(u - half - (row[i - 1][0] + row[i - 1][1]) > 0.29, `${k} ${u}`); });
  // the steps of today's module end at the sill of both doors
  for (const k of [6, 7] as const) assert.ok(OPENINGS[k][0].some((o) => o[2] === 78.05), `${k}`);
});

test('the corner house of the Calçada has three small windows over two doors and one', () => {
  assert.deepEqual(ROWS.map((r) => r.map((q) => q[4])), [['door', 'window', 'door'], ['window', 'window', 'window']]);
  assert.ok((json('same-fronts') as { seed: number }[]).some((r) => r.seed === CORNER));
});

test('the trunks of the vines stand against the wall', () => {
  const it = monuments.find((q) => q.id === 'arcos-do-jardim-1959-ground')!, kit = new MeshKit(); ARCOS_SQUARE_KINDS.arcosSquare(kit, it, () => 0, 0, 1960);
  const parts = new Map(kit.finish()), wall = pathOf(AXIS);
  for (const [name, out, high] of [['timberWorn', 3.1, 4.6], ['stoneBrown', 3.9, 3.3]] as const) { // (the old trunk towards the town leans out from the wall; the limbs end among the leaves)
    const wood = parts.get(name)!.getAttribute('position'); let top = -9; assert.ok(wood.count > 0, name);
    for (let i = 0; i < wood.count; i++) { const away = wall.nearest([wood.getX(i) + it.at[0], wood.getZ(i) + it.at[1]]).away; top = Math.max(top, wood.getY(i)); assert.ok(away > 1.6 && away < out, `${name} ${away}`); }
    assert.ok(top > high, `${name} ${top}`);
  }
});
