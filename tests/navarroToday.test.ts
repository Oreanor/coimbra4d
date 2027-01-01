import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { BAY, BED, BINS, EDGE, HOUSES, KERB, LANES, MIDDLE, PAINT, ROADWAY, YOUNG, byHouses, kerbAt } from '../lib/town/monuments/navarroToday.ts';
import { pathOf } from '../lib/town/walls.ts';
import { coimbraPaving } from '../cities/coimbra/paving.ts';

// Avenida Navarro with the Metrobus: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1312
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const it = (read('monuments') as Monument[]).find((m) => m.id === 'avenida-navarro-2025')!, streets = read('streets') as Street[];
const made = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, 2026); return new Map([...kit.finish()].map(([name, g]) => { g.applyMatrix4(frameOf(it.at, it.turn ?? 0, 0)); const p = g.getAttribute('position'); return [name, Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])] as const; })); };
/** How far along a line, and how far to the houses in the north-east of it. */
const off = (line: readonly P[], [x, , z]: number[]) => { const n = pathOf(line).nearest([x, z]), a = pathOf(line).spot(n.s), b = pathOf(line).spot(Math.min(n.s + 1, pathOf(line).length)), c = b.x === a.x && b.z === a.z ? pathOf(line).spot(n.s - 1) : a, d = c === a ? b : a, tx = d.x - c.x, tz = d.z - c.z; return { s: n.s, u: ((x - a.x) * tz - (z - a.z) * tx) / Math.hypot(tx, tz) }; };

test('the lines it is measured from are those of the town', () => {
  const line = (id: string) => JSON.stringify(streets.find((s) => s.id === id)!.line);
  assert.ok(line('metrobus-cais').includes(JSON.stringify(LANES).slice(1, -1))); assert.ok(line('avenida-emidio-navarro-cais').includes(JSON.stringify(ROADWAY).slice(1, -1)));
  assert.ok(line('avenida-emidio-navarro-2025').includes(JSON.stringify(HOUSES).slice(1, -1)));
  const way = streets.find((s) => s.id === 'avenida-emidio-navarro-2025')!; assert.ok(Math.abs(way.width / 2 - coimbraPaving(way, 2026).side! - KERB) < 0.01);
});
test('the setts lie in the middle of the red lanes, the bushes in the bed on the side of the park, off the crossings', () => {
  const m = made(0), setts = m.get('setts')!.map((p) => off(LANES, p)), bush = m.get('limeOlive')!.map((p) => off(ROADWAY, p)); assert.ok(setts.length > 200 && bush.length > 3000);
  for (const q of setts) assert.ok(Math.abs(q.u) < MIDDLE.half + 0.1 && q.s > MIDDLE.from - 0.01 && q.s < MIDDLE.to + 0.01, JSON.stringify(q));
  for (const q of bush) assert.ok(q.u < BED.in + 0.1 && q.u > BED.out - 0.2 && BED.runs.some(([a, b]) => q.s > a && q.s < b), JSON.stringify(q));
  for (const q of setts) for (const [a, b] of MIDDLE.low) assert.ok(q.s < a + 0.01 || q.s > b - 0.01, `setts where people cross, ${q.s}`);
  for (const p of m.get('kerb')!) { const q = off(LANES, p); assert.ok(Math.abs(q.u) < EDGE.out + 0.05 && (Math.abs(q.u) > EDGE.in - 0.05 || Math.abs(q.u) < MIDDLE.half + 0.15)); }
});
test('the trees of the row stand in the bed', () => {
  const trees = (read('greens') as { id: string; at?: P[] }[]).filter((g) => /^street-tree-navarro-\d/.test(g.id)).flatMap((g) => g.at!); assert.equal(trees.length, 39);
  for (const [x, z] of trees) { const { u } = off(ROADWAY, [x, 0, z]); assert.ok(u < BED.in && u > BED.out, `${x}, ${z}: ${u.toFixed(2)}`); }
});
test('the bay for cars lies behind the kerb of the houses, a young tree in every square of earth, off the crossings', () => {
  const m = made(0), bay = m.get('settsDark')!.map((p) => off(LANES, p)); assert.ok(bay.length > 300);
  for (const q of bay) { const d = q.u - kerbAt(q.s); assert.ok(d > -0.1 && d < BAY.deep + 0.1 && BAY.runs.some(([a, b]) => q.s > a - 0.2 && q.s < b + 0.2), JSON.stringify(q)); }
  for (const [a, b] of PAINT.houses.cross) for (const [c, d] of BAY.runs) assert.ok(b < c || a > d, `a crossing at ${a} runs into the bay`);
  const casas = (read('greens') as { id: string; at?: P[] }[]).find((g) => g.id === 'navarro-casas-young')!.at!; assert.equal(casas.length, YOUNG.at.length);
  for (const [i, s] of YOUNG.at.entries()) { const [x, z] = byHouses(s, YOUNG.out); assert.ok(Math.hypot(x - casas[i][0], z - casas[i][1]) < 0.1, String(s)); assert.ok(BAY.runs.some(([a, b]) => s > a && s < b), `no bay round the tree at ${s}`); }
  // the four dark spots of the orthophoto by no. 51 are bins, as the street shows: no tree there
  for (const [i, [x, z]] of [[-191, 342.1], [-189.4, 343.8], [-187.9, 345.2], [-186.5, 346.5]].entries()) { const p = byHouses(BINS.at[i], BINS.out); assert.ok(Math.hypot(p[0] - x, p[1] - z) < 0.4); assert.ok(casas.every((t) => Math.hypot(t[0] - x, t[1] - z) > 2)); }
});
test('the white paint lies on the two roadways and over the red lanes only where people cross', () => {
  const paint = made(0).get('white')!.map((p) => off(LANES, p)), cross = PAINT.park.cross.flat(); assert.ok(paint.length > 800);
  for (const q of paint) {
    assert.ok(q.u < kerbAt(q.s) && q.u > -11.2, JSON.stringify(q));
    if (Math.abs(q.u) < EDGE.out) assert.ok(cross.some((s) => Math.abs(s - q.s) < 0.3), JSON.stringify(q));
  }
  for (const k of [1, -1]) assert.ok(paint.filter((q) => q.u * k > 5 && q.u * k < 9.5 && q.s > 190 && q.s < 240).length > 30);
});
test('it is light enough, and lighter from afar', () => {
  const n = ([0, 1, 2] as const).map((d) => [...made(d).values()].reduce((s, p) => s + p.length, 0)); assert.ok(n[0] < 60000 && n[1] < n[0] / 4 && n[2] < n[1], n.join(' '));
});
