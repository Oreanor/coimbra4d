import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import type { Monument, P, Street, Town } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { CABINET, LEVEL, ROOF, STOPS, lengthOf, levelAt, onStop } from '../lib/town/monuments/metrobusStop.ts';
import { ISLAND, KERB, LANE, OUT, SOUTH } from '../lib/town/monuments/republicaToday.ts';
import { REPUBLICA_LANES } from '../lib/town/republicaLanes.ts';
import { pathOf } from '../lib/town/walls.ts';
import { inRing } from '../src/geometry/planar.ts';
import { coimbraPaving } from '../cities/coimbra/paving.ts';

// Praça da República as made anew with the Metrobus: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1334
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const every = read('monuments') as Monument[], streets = read('streets') as Street[], of = (id: string) => every.find((m) => m.id === id)!;
const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const made = (id: string, detail: 0 | 1 | 2) => { const kit = new MeshKit(), it = of(id); MONUMENTS[it.kind](kit, it, () => 0, detail, 2026); return new Map([...kit.finish()].map(([name, g]) => { g.applyMatrix4(frameOf(it.at, it.turn ?? 0, 0)); const p = g.getAttribute('position'); return [name, Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])] as const; })); };
const square = streets.find((s) => s.id === 'praca-da-republica-hoje')!.line as P[], along = (line: readonly P[], by = 1): P[] => { const path = pathOf(line); return Array.from({ length: Math.ceil(path.length / by) + 1 }, (_, i) => { const p = path.spot(Math.min(path.length, i * by)); return [p.x, p.z]; }); };
const houses = town.houses.filter((h) => h.outline && Math.hypot(h.at[0] - 510, h.at[1] + 45) < 90);

test('the red lanes keep to the lines of the map within what is measured, and meet end to end', () => {
  const raw = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/metrobus-2026.json', import.meta.url), 'utf8')).busway as { way: string; line: P[] }[];
  for (const [id, { line }] of Object.entries(REPUBLICA_LANES)) { const map = pathOf(raw.find((w) => w.way === id)!.line); for (const p of line) assert.ok(map.nearest(p).away < 1.3, `${id} ${p}`); }
  const l = (id: number) => REPUBLICA_LANES[id].line; assert.deepEqual(l(1356334934)[0], l(1560648624).at(-1)); assert.deepEqual(l(1554775967).at(-1), l(1560648624)[3]); assert.ok(l(1560648623).some(([x, z]) => x === l(1554775967)[0][0] && z === l(1554775967)[0][1]));
});
test('round the square the red lies against its kerb, not on it', () => {
  const edge = pathOf(square, true), path = pathOf(LANE.line), from = path.nearest([500, -11]).s, to = path.nearest([549.5, -58]).s;
  for (let s = from; s < to; s += 2) { const p = path.spot(s), gap = edge.nearest([p.x, p.z]).away - LANE.width / 2; assert.ok(!inRing(p.x, p.z, square) && gap > 0.03 && gap < 1.9, `${p.x.toFixed(1)}, ${p.z.toFixed(1)}: ${gap.toFixed(2)}`); }
});
test('the kerb and the island stand outside of the red lane, open where people cross', () => {
  const m = made('praca-da-republica-2026', 0), path = pathOf(LANE.line), stones = [...m.get('kerb')!].filter(([x, , z]) => SOUTH.every(([kerb, back]) => !inRing(x, z, [...kerb, ...back]) && pathOf([...kerb, ...back], true).nearest([x, z]).away > 0.05));
  assert.ok(stones.length > 200);
  for (const [x, , z] of stones) { const u = path.nearest([x, z]).away; assert.ok(u > OUT - 0.06 && u < OUT + ISLAND.wide + 0.06, `${x.toFixed(1)}, ${z.toFixed(1)}: ${u.toFixed(2)}`); assert.ok(z < -47.6 || z > -42.4, `a kerb across the crossing, ${z}`); }
  assert.ok(KERB.to[1] - ISLAND.from[1] > 5);
});
test('the pavements in the south leave the cars one lane and reach the houses', () => {
  const kerb = pathOf(LANE.line);
  for (const [line] of SOUTH) for (const [x, z] of along(line)) { if (x < 480 || (x > 499 && x < 521.4) || x > 538) continue; const free = kerb.nearest([x, z]).away - OUT - KERB.wide; assert.ok(free > 3.3 && free < 9, `${x.toFixed(1)}, ${z.toFixed(1)}: ${free.toFixed(1)} m`); }
  for (const [line] of SOUTH) for (const p of line) assert.ok(houses.every((h) => !inRing(p[0], p[1], h.outline!)), `a kerb within a house, ${p}`);
});
test('the platforms: low, sloped at the ends, off the houses and off the square', () => {
  for (const [id, stop] of Object.entries(STOPS)) {
    const L = lengthOf(stop); assert.ok(Math.abs(L - (id.endsWith('north') ? 46.8 : 28.3)) < 0.3); assert.ok(levelAt(stop, 0) === LEVEL.low && levelAt(stop, L) === LEVEL.low && levelAt(stop, stop.roof + 5) === LEVEL.high);
    for (let s = 0; s <= L; s += 2) for (const u of [-stop.half, stop.half]) { const [x, z] = onStop(stop, s, u); assert.ok(!inRing(x, z, square) && houses.every((h) => !inRing(x, z, h.outline!)), `${id} ${s} ${u}`); }
    assert.ok(stop.roof > stop.tip + LEVEL.ramp - 1 && stop.roof + ROOF.long < L - LEVEL.ramp + 1);
    const m = made(id, 0), sheet = m.get('ribAsh')!, high = Math.max(...sheet.map((p) => p[1])); assert.ok(high > 3 && high < 3.3, high.toFixed(2));
    // the roof stays over the platform; a yellow strip runs on the side of the buses
    for (const [x, , z] of sheet) { const q = pathOf([stop.a, stop.b]).nearest([x, z]); assert.ok(q.away < stop.half + 0.01 && q.s > stop.roof - 0.01 && q.s < stop.roof + ROOF.long + 0.01); }
    assert.ok(CABINET.from + CABINET.long < ROOF.long);
  }
  const lane = pathOf(REPUBLICA_LANES[1560648624].line), blind = made('republica-stop-north', 0).get('ochre')!; for (const [x, , z] of blind) assert.ok(lane.nearest([x, z]).away < 3.3 || x < 492, `${x}, ${z}`);
});
test('stone setts round the square', () => { const way = streets.find((s) => s.id === 'praca-da-republica-faixa')!; assert.equal(coimbraPaving(way, 2026).way, 'settsDark'); });
test('light enough, lighter from afar', () => {
  for (const id of ['praca-da-republica-2026', ...Object.keys(STOPS)]) { const n = ([0, 1, 2] as const).map((d) => [...made(id, d).values()].reduce((s, p) => s + p.length, 0)); assert.ok(n[0] < 9000 && n[1] < n[0] && n[2] < n[1], `${id}: ${n.join(' ')}`); }
});
