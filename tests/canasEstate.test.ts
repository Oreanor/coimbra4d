import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { CANAS_GATE, LAPA } from '../lib/town/monuments/canasEstate.ts';
import { groundFrom } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { groundOf } from '../scripts/town/ground.mjs';

// Quinta das Canas and the Lapa dos Esteios (sites/coimbra-timeline/dossiers/quinta-das-canas.md).

const all = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[]).filter((m) => m.site === 'quinta-das-canas'), now = await groundOf('public/today/dem/14'), old = await groundOf('public/y1934/dem/14');
type V = { name: string; x: number; y: number; z: number };
function built(m: Monument, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(), out: V[] = []; MONUMENTS[m.kind](kit, m, groundFrom(m.at, m.turn, m.floor!, year > 1950 ? now : old), detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const v = { name, x: p.getX(i), y: p.getY(i), z: p.getZ(i) }; assert.ok(Number.isFinite(v.x + v.y + v.z), m.id); out.push(v); } }
  return out;
}
const at = (kind: string, year: number) => all.find((m) => m.kind === kind && stands(m, year))!;
const top = (ps: readonly V[]) => Math.max(...ps.map((p) => p.y));
/** A point of one monument, metres on the map and over the sea. */
const world = (m: Monument, p: V) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * p.x + ox * p.z, m.floor! + p.y, m.at[1] - ox * p.x + oz * p.z] as const; };

test('what stands in which year, never two states of one thing', () => {
  const kinds = (year: number) => all.filter((m) => stands(m, year)).map((m) => m.kind.replace('canas', '')).sort();
  assert.deepEqual(kinds(1570), []); assert.deepEqual(kinds(1660), ['House', 'Rock', 'Terraces']);
  for (const year of [1777, 1873]) assert.deepEqual(kinds(year), ['Gate', 'House', 'Rock', 'Terraces'], `${year}`);
  for (const year of [1934, 2026]) assert.deepEqual(kinds(year), ['Gate', 'House', 'Rock', 'Terraces', 'Turret'], `${year}`);
});
test('roofs stand as high as the laser found them, at every distance', () => {
  for (const [kind, y] of [['canasHouse', 47.3], ['canasTurret', 46.9]] as const) { const m = at(kind, 2026); for (const d of [0, 1, 2] as const) assert.ok(Math.abs(top(built(m, d, 2026).filter((p) => p.name === 'tile')) + m.floor! - y) < 0.25, `${kind} ${d}`); }
});
test('the terraces go down in three steps to the edge of the rock, and the ledge lies under it', () => {
  const m = at('canasTerraces', 2026), levels = [...new Set(built(m, 1, 2026).filter((p) => p.name === 'pathEarth').map((p) => Math.round((p.y + m.floor!) * 10) / 10))].sort((a, b) => a - b);
  assert.deepEqual(levels, [31.1, 35.6, 37.5]);
  const rock = at('canasRock', 2026), ledge = built(rock, 1, 2026).filter((p) => p.name === 'pathEarth' && p.y < 8).map((p) => p.y + rock.floor!); assert.ok(Math.min(...ledge) > 24 && Math.max(...ledge) < 27);
});
test('the rock hangs over the walk, highest in the south, and one walks under it upright', () => {
  for (const [z, foot, edge, level, brow, head] of LAPA) { assert.ok(edge - Math.max(foot, brow) > 3 || z < 2000 || z > 2070, `${z}`); assert.ok(head - level > 5); }
  assert.ok(LAPA.some(([, foot, , , brow]) => brow - foot > 4));
  const m = at('canasRock', 2026), face = built(m, 0, 2026).filter((p) => /stone(Dark|Brown)/.test(p.name)).map((p) => world(m, p)).filter(([, y, z]) => z > 2050 && z < 2062 && y < 28.1); assert.ok(Math.max(...face.map(([x]) => x)) < 51.5);
});
test('walls, seats and the belvederes on the brow come with the poets, the stones with verses in the 1840s', () => {
  const has = (year: number, name: string) => built(at('canasRock', year), 0, year).some((p) => p.name === name);
  assert.deepEqual([1777, 1830, 1873, 1934].map((y) => [has(y, 'white'), has(y, 'marble'), has(y, 'terracotta')]), [[false, false, false], [true, false, true], [true, true, true], [true, true, true]]);
});
test('the gate is open to a cart, the seats of tiles and the lanterns come later', () => {
  for (const year of [1777, 2026]) { const ps = built(at('canasGate', year), 0, year); assert.equal(ps.filter((p) => p.name !== 'iron' && Math.abs(p.x) < CANAS_GATE.half - 0.05 && Math.abs(p.z) < 0.6 && p.y > 0.3 && p.y < CANAS_GATE.spring - 0.1).length, 0); assert.equal(ps.some((p) => p.name === 'azulejoWhite'), year === 2026); }
  assert.ok(Math.abs(top(built(at('canasGate', 2026), 0, 2026)) - 6.8) < 0.15);
});
test('the three statues stand on the end of the garden towards the city; the seat is white before the tiles', () => {
  for (const year of [1660, 2026]) { const m = at('canasTerraces', year), ps = built(m, 0, year), heads = ps.filter((p) => p.name === 'stoneOld' && p.y > 7.1).map((p) => world(m, p)); assert.ok(heads.length > 50); assert.ok(heads.every(([x, , z]) => Math.hypot(x - 23, z - 1993.5) < 6)); assert.equal(ps.some((p) => p.name === 'azulejoWhite'), year === 2026); }
});
