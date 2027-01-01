import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { CELAS_KERBS } from '../lib/town/monuments/celasBed.ts';
import { GATES, LINE, PIERS as POSTS, WALLS } from '../lib/town/monuments/celasFences.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { EDGES, pavementAt, VIEIRA } from '../lib/town/monuments/vieira1960.ts';
import { FENCE, PIERS, topAt, vieiraFence1960 } from '../lib/town/monuments/vieiraFence.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';

// What closed the gardens on two streets about 1960: sites/coimbra-timeline/dossiers/year-1960/fences.md, ticket 1217
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
type Part = { matter: string; at: [number, number, number][] };
const parts = (draw: (kit: MeshKit) => void): Part[] => { const kit = new MeshKit(); draw(kit); return [...kit.finish()].map(([matter, g]) => { const q = g.getAttribute('position'); return { matter, at: Array.from({ length: q.count }, (_, i): [number, number, number] => [q.getX(i), q.getY(i), q.getZ(i)]) }; }); };
const points = (p: Part[], ...matters: string[]) => p.filter((q) => !matters.length || matters.includes(q.matter)).flatMap((q) => q.at);
const near = (way: ReturnType<typeof pathOf>, [x, , z]: readonly [number, number, number]) => { const n = way.nearest([x, z]), p = way.spot(n.s); return { s: n.s, u: (x - p.x) * p.nx + (z - p.z) * p.nz }; };

const road = (read('streets') as Street[]).find((s) => s.id === VIEIRA.id)!, street = pathOf(VIEIRA.line), SEA = 75;
const vieira = (detail: Detail) => parts((kit) => vieiraFence1960(kit, road, () => SEA, detail));
const bed = (read('monuments') as Monument[]).find((m) => m.id === 'celas-fences-1956')!, villas = pathOf(LINE);
const celas = (detail: Detail) => parts((kit) => MONUMENTS[bed.kind](kit, bed, () => 0, detail, 1960));

test('the fence towards the valley stands behind the pavement and the wall of the garden behind the strip of earth', () => {
  const all = vieira(0), half = VIEIRA.width / 2;
  for (const p of points(all, 'brickRed', 'iron')) { const { s, u } = near(street, p); assert.ok(u > half + pavementAt(s) - 0.35 && u < half + pavementAt(s) + 1, `${s.toFixed(0)}: ${u.toFixed(2)}`); }
  for (const p of points(all, 'lawn')) assert.ok(near(street, p).u < -half - EDGES.earth);
  // nothing of it over the roadway or the pavement
  for (const p of points(all)) { const { s, u } = near(street, p); assert.ok(u > half + pavementAt(s) - 1 || u < -half - EDGES.earth + 0.05, `${s.toFixed(0)}: ${u.toFixed(2)}`); }
});
test('its bays and heights are those of the card', () => {
  for (let i = 0; i + 1 < PIERS.length; i++) { const l = PIERS[i + 1] - PIERS[i]; assert.ok(l > 4.5 && l < 7, `${PIERS[i]}: ${l}`); }
  const all = vieira(0), base = Math.min(...points(all, 'brickRed').map((p) => p[1])) + 0.6, top = (...m: string[]) => Math.max(...points(all, ...m).map((p) => p[1])) - base;
  assert.ok(Math.abs(top('brickRed') - FENCE.pier) < 0.1, String(top('brickRed'))); assert.ok(Math.abs(top('iron') - FENCE.points) < 0.1, String(top('iron')));
  // the wall of the garden goes up with the street, 3.3 to 5 m high where it was measured
  for (let s = 30; s < 190; s += 10) assert.ok(topAt(s + 10) > topAt(s));
});
test('the villas at Celas: the fence follows the kerb at the breadth of the pavement, without a gap or a gate in a wall', () => {
  const kerb = pathOf(CELAS_KERBS[0].kerb);
  for (let s = 2; s < 44; s += 3) { const p = villas.spot(s); assert.ok(Math.abs(kerb.nearest([p.x, p.z]).away - CELAS_KERBS[0].wide) < 0.5, `${s}: ${kerb.nearest([p.x, p.z]).away}`); }
  const spans = [...WALLS, ...GATES].map(({ from, to }) => [from, to]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + 1 < spans.length; i++) { const gap = spans[i + 1][0] - spans[i][1]; assert.ok(gap > -0.01 && gap < 0.75, `${spans[i]} ${spans[i + 1]}`); if (gap > 0.01) assert.ok(POSTS.some(([s, r]) => s - r <= spans[i][1] + 0.1 && s + r >= spans[i + 1][0] - 0.1), `no pier between ${spans[i]} and ${spans[i + 1]}`); }
  assert.ok(spans[spans.length - 1][1] < villas.length);
});
test('the villas at Celas: heights of the card, and only in the years of the open square', () => {
  const [x0, z0] = bed.at, own = celas(0).map((p) => ({ ...p, at: p.at.map(([x, y, z]): [number, number, number] => [x + x0, y, z + z0]) })), ground = Math.min(...points(own, 'plaster').map((p) => p[1])) + 0.9;
  for (const [s, , high] of POSTS) { const top = Math.max(...points(own, 'stone').filter((p) => Math.abs(near(villas, p).s - s) < 0.4).map((p) => p[1])); assert.ok(Math.abs(top - ground - high) < 0.35, `${s}: ${(top - ground).toFixed(2)} for ${high}`); }
  for (const p of points(own)) assert.ok(Math.abs(near(villas, p).u - 0.12) < 0.5);
  assert.deepEqual([bed.from, bed.to], [1945, 1975]);
});
test('known colours, the same each time, lighter from afar, nothing from the air', () => {
  for (const draw of [vieira, celas]) {
    const count = (d: Detail) => points(draw(d)).length; assert.equal(count(0), count(0)); assert.ok(count(1) < count(0) / 2, `${count(1)} of ${count(0)}`); assert.equal(count(2), 0);
    for (const d of [0, 1] as const) for (const p of draw(d)) { assert.ok(p.matter in PALETTE, p.matter); assert.ok(p.at.every((q) => q.every(Number.isFinite))); }
  }
});
test('the young trees stand in the pavement and the old ones behind the wall', () => {
  const greens = read('greens') as { id: string; at: [number, number][]; from: number; to: number }[], of = (id: string) => greens.find((g) => g.id === id)!;
  for (const [x, z] of of('celas-villas-young-1956').at) { const { u } = near(villas, [x, 0, z]); assert.ok(u < -1.2 && u > -2.1, String(u)); }
  for (const [x, z] of of('seminary-wall-trees-1956').at) assert.ok(near(street, [x, 0, z]).u < -VIEIRA.width / 2 - EDGES.earth - 2);
});
