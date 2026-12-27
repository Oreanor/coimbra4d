// The houses of Aeminium at the places where something was dug up (lib/town/monuments/romanHouses.ts): their plots, what was found in each, and that no yard lies under the hill.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { ROMAN_HOUSES } from '../lib/town/monuments/romanHouses.ts';
import { PALETTE } from '../lib/town/palette.ts';

type Land = (x: number, z: number) => number;
const data = <T>(name: string): T => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url), 'utf8'));
const all = data<Monument[]>('monuments'), HOUSES = all.filter((m) => ROMAN_HOUSES[m.kind]), stands = <T extends { from: number; to?: number }>(m: T) => m.from <= 100 && 100 < (m.to ?? Infinity);
/** steep down to the back, as by Rua Fernandes Tomás; up to the back and to the right, as in Rua do Norte; level */
const LANDS: Record<string, Land> = { down: (x, z) => 0.5 * Math.min(0, z + 4) - 0.05 * x, up: (x, z) => -0.2 * z + 0.25 * x, level: () => 0 };
function drawn(it: Monument, detail: 0 | 1 | 2, land: Land) {
  const kit = new MeshKit(), of = new Map<string, number[]>(); ROMAN_HOUSES[it.kind](kit, it, land, detail, 100);
  for (const [name, geometry] of kit.finish()) { const p = geometry.getAttribute('position'), list: number[] = []; for (let i = 0; i < p.count; i++) list.push(p.getX(i), p.getY(i), p.getZ(i)); of.set(name, list); }
  return of;
}
const span = (list: number[], axis: number) => { let a = Infinity, b = -Infinity; for (let i = axis; i < list.length; i += 3) { a = Math.min(a, list[i]); b = Math.max(b, list[i]); } return [a, b] as const; };
/** The level faces of a paint: x, z of each corner and the height. */
const floors = (list: number[]) => { const out: [number, number, number][] = []; for (let i = 0; i < list.length; i += 9) if (Math.abs(list[i + 1] - list[i + 4]) < 1e-6 && Math.abs(list[i + 1] - list[i + 7]) < 1e-6) for (const k of [0, 3, 6]) out.push([list[i + k], list[i + k + 1], list[i + k + 2]]); return out; };
const here = (id: string) => { const it = HOUSES.find((m) => m.id === id); assert.ok(it, id); return it; };

test('seven houses stand in the year 100, each keeps to its plot and has its feet in the ground', () => {
  assert.deepEqual(HOUSES.filter(stands).map((m) => m.id).sort(), ['domus-court', 'house-fernandes-tomas', 'house-opposite-trindade', 'house-rua-do-norte', 'house-se-velha', 'house-talhas', 'house-trindade']);
  // (those with a court inside stand on level or nearly level ground, and are not asked of a steep one)
  for (const it of HOUSES) for (const [name, land] of Object.entries(LANDS)) if (name === 'level' || it.size[1] < (name === 'up' ? 12 : 20)) for (const detail of [0, 1, 2] as const) {
    const of = drawn(it, detail, land), points = [...of.values()].flat(), [w, d, h] = it.size, where = `${it.id} ${name} ${detail}`, n = points.length / 9;
    assert.deepEqual([...of.keys()].filter((k) => !PALETTE[k]), [], where); assert.ok(points.every(Number.isFinite), where);
    assert.ok(n > 20 && n <= [4000, 1000, 200][detail], `${where}: ${n} triangles`);
    const [left, right] = span(points, 0), [low, top] = span(points, 1), [back, front] = span(points, 2);
    assert.ok(left > -w / 2 - (it.id === 'house-trindade' ? 1.9 : 0.75) && right < w / 2 + 0.75 && back > -d - 0.75, `${where}: ${left} … ${right}, ${back}`);
    assert.ok(front < (name === 'level' ? 0.9 : 4.5), `${where}: its steps end at ${front}`);
    assert.ok(Math.abs(top - h) < 0.11, `${where}: ${top} and not ${h}`); assert.ok(low < -0.4, `${where} hangs: ${low}`);
  }
});
test('what was dug up is there to be seen', () => {
  const has = (id: string, ...paints: string[]) => { const of = drawn(here(id), 0, LANDS.level); for (const p of paints) assert.ok(of.get(p)?.length, `${id}: no ${p}`); return of; };
  has('house-trindade', 'red', 'yellow', 'white', 'rose');
  const cellar = has('house-se-velha', 'brick', 'soffit'), [z0, z1] = span(cellar.get('brick')!, 2); assert.ok(Math.abs(z1 - z0 - 5) < 0.05, `the walls of the cellar stand ${z1 - z0} m apart, not 5`);
  has('house-talhas', 'rose', 'water'); has('house-fernandes-tomas', 'cobbles', 'rubbleGrey'); has('house-opposite-trindade', 'rubbleGrey', 'limeGrey');
  const court = has('domus-court', 'white', 'blue', 'yellow', 'red', 'rose', 'brick'), [w, e] = span(court.get('blue')!, 0), [n, s] = span(court.get('blue')!, 2);
  assert.ok(w > -5.5 && e < 2.6 && n > -12.7 && s < -8, 'the mosaic lies in the middle, south of the kitchen');
});
test('no yard lies under the hill it is cut into', () => {
  for (const it of HOUSES) for (const land of Object.values(LANDS)) {
    const of = drawn(it, 0, land);
    for (const paint of ['cobbles', 'limeGrey', 'rose', 'earth', 'paving', 'white']) for (const [x, y, z] of floors(of.get(paint) ?? [])) if (y > -2.4 || paint !== 'white') {
      const [w, d] = it.size; if (Math.abs(x) > w / 2 - 0.6 || z > -0.6 || z < -d + 0.6) continue;
      if (it.kind === 'romanHouse' && paint !== 'white') assert.ok(y > Math.min(-0.14, land(x, z)), `${it.id}: ${paint} at ${[x, y, z]} under the land, ${land(x, z)}`);
    }
  }
});
test('they stand clear of the streets, of one another and of what else is there', () => {
  const streets = data<Street[]>('streets').filter(stands), others = all.filter(stands);
  const corner = (m: Monument, u: number, v: number) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * u + ox * v, m.at[1] - ox * u + oz * v] as const; };
  const inside = (m: Monument, [x, z]: readonly [number, number]) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), dx = x - m.at[0], dz = z - m.at[1], v = dx * ox + dz * oz, u = dx * oz - dz * ox; return Math.abs(u) < m.size[0] / 2 && v < 0 && v > -m.size[1]; };
  for (const m of HOUSES.filter(stands)) for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
    const p = corner(m, m.size[0] * (i / 8 - 0.5), -m.size[1] * j / 8);
    for (const o of others) if (o.id !== m.id) assert.ok(!inside(o, p), `${m.id} stands in ${o.id}`);
    for (const s of streets) for (let k = 1; k < s.line.length; k++) { const [[a, b], [c, d]] = [s.line[k - 1], s.line[k]], t = Math.max(0, Math.min(1, ((p[0] - a) * (c - a) + (p[1] - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))), off = Math.hypot(p[0] - a - (c - a) * t, p[1] - b - (d - b) * t) - s.width / 2; assert.ok(off > 0, `${m.id} stands ${-off} m in ${s.id}`); }
  }
});
test('the finds of Rua Fernandes Tomás lie by the numbers of the street, north to south', () => {
  // no. 46 at z 96, nos. 58-66 at 131, no. 76 at 173 (cards of these houses): 72-74 lies between the last two
  const talhas = here('house-talhas'), corner = here('house-fernandes-tomas');
  assert.ok(Math.abs(talhas.at[1] - 131.2) < 0.1 && corner.at[1] > 141 && corner.at[1] < 163);
});
