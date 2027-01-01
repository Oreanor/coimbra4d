import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { groundFrom } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { groundOf } from '../scripts/town/ground.mjs';

// The farm of the monks of São Jerónimo: springs, chapel, the monks' house, the main house (sites/coimbra-timeline/dossiers/quinta-sao-jeronimo.md).

const all = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[]).filter((m) => m.site === 'quinta-de-sao-jeronimo'), now = await groundOf('public/today/dem/14', 1450), old = await groundOf('public/y1777/dem/14', 1450);
type V = { name: string; x: number; y: number; z: number };
function built(m: Monument, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(), out: V[] = []; MONUMENTS[m.kind](kit, m, groundFrom(m.at, m.turn, m.floor!, year > 1900 ? now : old), detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const v = { name, x: p.getX(i), y: p.getY(i), z: p.getZ(i) }; assert.ok(Number.isFinite(v.x + v.y + v.z), m.id); out.push(v); } }
  return out;
}
const at = (kind: string, year: number) => all.find((m) => m.kind === kind && stands(m, year))!;
const top = (ps: readonly V[]) => Math.max(...ps.map((p) => p.y));

test('what stands in which year: nothing in 1570, no chapel in 1660, all four from 1777 on', () => {
  const kinds = (year: number) => all.filter((m) => stands(m, year)).map((m) => m.kind.replace('hieronymite', '')).sort();
  assert.deepEqual(kinds(1570), []); assert.deepEqual(kinds(1660), ['House', 'Lodge', 'Springs']);
  for (const year of [1777, 1873, 1934, 2026]) assert.deepEqual(kinds(year), ['Chapel', 'House', 'Lodge', 'Springs'], `${year}`);
});
test('heights are those of the laser at every distance', () => {
  for (const [kind, y] of [['hieronymiteChapel', 134.7], ['hieronymiteLodge', 130.2], ['hieronymiteHouse', 151.6]] as const) { const m = at(kind, 2026); for (const d of [0, 1, 2] as const) assert.ok(Math.abs(top(built(m, d, 2026).filter((p) => p.name === 'tile' && (kind !== 'hieronymiteHouse' || p.x > 0))) + m.floor! - (kind === 'hieronymiteHouse' ? 150.4 : y)) < 0.5, `${kind} at ${d}`); if (kind === 'hieronymiteHouse') assert.ok(Math.abs(top(built(m, 0, 2026).filter((p) => p.name === 'dark')) + m.floor! - y) < 0.3); }
});
test('the springs: three arches at the back, one in the left wall and, before today, one in the right; tiles and crest only from the 18th century', () => {
  const heads = (year: number) => { const ps = built(at('hieronymiteSprings', year), 0, year), T = 1.4; return { tiles: ps.some((p) => p.name === 'mosaicGrey'), crest: top(ps.filter((p) => p.name === 'stone' && Math.abs(p.z + 13.5) < 0.5)), right: ps.filter((p) => p.name === 'stoneOld' && p.x > 7.1 && p.x < 8.5 && p.y > T + 0.9 && p.y < T + 2.6 && p.z > -8.6 && p.z < -5.8).length, rail: ps.some((p) => p.name === 'ironGreen') }; };
  const [a, b, c] = [1660, 1777, 2026].map(heads);
  assert.deepEqual([a.tiles, b.tiles, c.tiles], [false, true, true]); assert.ok(a.crest < 7 && b.crest > 7); assert.ok(a.right > 0 && b.right > 0); assert.equal(c.right, 0); assert.deepEqual([a.rail, b.rail, c.rail], [false, false, true]);
});
test('the chapel stands on the line of the main arch and looks down to it', () => {
  const s = at('hieronymiteSprings', 1777), c = at('hieronymiteChapel', 1777), a = s.turn * Math.PI / 180, dx = c.at[0] - s.at[0], dz = c.at[1] - s.at[1], u = -dx * Math.cos(a) - dz * Math.sin(a);
  assert.ok(Math.abs(u - 1.5) < 1.6, `${u}`); assert.ok(Math.abs(s.turn - c.turn) < 6); assert.ok(c.floor! - s.floor! > 7);
});
test('water lies in the tank, under the terrace, and nothing stands in the way to the arches', () => {
  for (const year of [1660, 1777, 2026]) { const ps = built(at('hieronymiteSprings', year), 0, year); assert.ok(ps.filter((p) => p.name === 'water' && p.z > -7).every((p) => p.y < 1.4)); assert.equal(ps.filter((p) => Math.abs(p.x - 1.5) < 0.8 && p.z < -7 && p.z > -13 && p.y > 1.5 && p.y < 3.4).length, 0); }
});
test('the main house takes its kitchens, lantern and colour only in the 19th century', () => {
  const back = (year: number) => Math.min(...built(at('hieronymiteHouse', year), 0, year).map((p) => p.z)), pink = (year: number) => built(at('hieronymiteHouse', year), 0, year).some((p) => p.name === 'pink');
  assert.ok(back(1777) > -12); assert.ok(back(1873) < -21); assert.ok(!pink(1777) && pink(1873)); assert.ok(top(built(at('hieronymiteHouse', 1660), 0, 1660)) < 5.5);
});
