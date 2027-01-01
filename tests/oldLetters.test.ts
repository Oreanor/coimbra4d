import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { OLD_LETTERS } from '../lib/town/monuments/oldLetters.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const it = (read('monuments') as Monument[]).find((m) => m.id === 'old-letters')!, a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
const to = (x: number, z: number): [number, number] => [it.at[0] + x * oz + z * ox, it.at[1] - x * ox + z * oz];
/** The street before it falls to the west, the ground beside it to the south. */
const land = (x: number, z: number) => -0.9 - x * 0.025 + Math.min(0, z - 10) * 0.12;
function drawn(detail: 0 | 1 | 2) {
  const kit = new MeshKit(); OLD_LETTERS[it.kind](kit, it, land, detail, 1934);
  const all: number[][] = [], of = new Map<string, number[][]>();
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'), own: number[][] = []; for (let i = 0; i < p.count; i++) own.push([p.getX(i), p.getY(i), p.getZ(i)]); of.set(name, own); all.push(...own); }
  return { all, of };
}

test('it stands in 1934, its front on the way out of the Porta Férrea', () => {
  assert.ok(it.from <= 1912 && it.to === 1951);
  // the corners of its front, by the plan of 1934 laid on the Camões monument and the gate
  for (const [x, p] of [[23.2, [21.6, 161.5]], [-23.2, [67.6, 155.7]]] as const) { const q = to(x, 0); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < 1, `${q}`); }
});

test('its measures are those of the drawings', () => {
  const { all, of } = drawn(0), wall = all.filter(([, y, z]) => y > 5 && z < 1.2), xs = wall.map(([x]) => x), top = (m: string) => Math.max(...of.get(m)!.map(([, y]) => y));
  assert.ok(Math.abs(Math.max(...xs) - Math.min(...xs) - it.size[0]) < 1.6, 'the front with its cornices');
  assert.ok(Math.abs(top('stone') - 20.6) < 0.3 && Math.abs(top('glassRoof') - 21.5) < 0.2, `${top('stone')}`);
  assert.ok(Math.min(...all.map(([, , z]) => z)) > -39 && Math.max(...all.map(([, , z]) => z)) < 14.8);
});

test('lawns and stairs lie between the doors and the street, no house stands there', () => {
  const lawn = drawn(0).of.get('lawn')!; assert.ok(lawn.every(([x, y, z]) => Math.abs(x) <= 23.21 && z > 0 && z < 10.8 && y < 0.01 && y > land(x, z) - 0.05));
  for (const u of [-12.95, 0, 12.95]) assert.ok(!lawn.some(([x, , z]) => Math.abs(x - u) < 1.4 && z > 5.1), `a stair at ${u}`);
  assert.ok(Number(it.look?.clear) >= 14);
  // and the lawns keep off the carriageway
  const s = (read('streets') as Street[]).find((q) => q.id === 'rua-larga-velha')!;
  for (const x of [-23, -12, 0, 12, 23]) { const [px, pz] = to(x, 10.7); let off = Infinity; for (let i = 1; i < s.line.length; i++) { const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((px - p[0]) * d[0] + (pz - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); off = Math.min(off, Math.hypot(px - p[0] - d[0] * t, pz - p[1] - d[1] * t)); } assert.ok(off > s.width / 2, `${x}: ${off}`); }
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const [detail, most] of [[0, 12500], [1, 4200], [2, 760]] as const) {
    const { all, of } = drawn(detail); assert.ok(all.flat().every(Number.isFinite)); for (const n of of.keys()) assert.ok(n in PALETTE, n);
    // the building keeps the share it had before the relief was carved; the carving over the door has a share of its own
    const old = of.get('stoneOld') ?? []; let carved = 0; for (let i = 0; i < old.length; i += 3) { const [x, y, z] = [0, 1, 2].map((k) => (old[i][k] + old[i + 1][k] + old[i + 2][k]) / 3); if (Math.abs(x) < 5 && y > 12.5 && z > -1) carved++; }
    assert.ok(carved <= [3100, 300, 4][detail], `carving, detail ${detail}: ${carved}`);
    assert.ok(all.length / 3 - carved <= most, `detail ${detail}: ${all.length / 3 - carved}`); assert.ok(Math.min(...all.map(([x, y, z]) => y - land(x, z))) < -0.5);
  }
});

test('the relief stands where the survey of 1934 and two photographs have it', () => {
  const near = drawn(0), cut = (all: number[][], x0: number, x1: number, y0: number, y1: number) => all.filter(([x, y, z]) => x > x0 && x < x1 && y > y0 && y < y1 && z > 0.3);
  const stone = near.of.get('stoneOld')!, span = (p: number[][], k: number) => [Math.min(...p.map((q) => q[k])), Math.max(...p.map((q) => q[k]))];
  // the woman: her head a little right of the axis, its crown under the arch; she reaches no farther than the piers
  const group = cut(stone, -2.6, 2.6, 13, 16.6), [low, high] = span(group, 1), [left, right] = span(group, 0), [, out] = span(group, 2);
  assert.ok(Math.abs(high - 16.25) < 0.15 && low < 13.2, `${low} ${high}`); assert.ok(left > -1.7 && right < 1.8, `${left} ${right}`); assert.ok(out < 1.2, `${out}`);
  const crown = group.filter(([, y]) => y > high - 0.1), middle = crown.reduce((t, [x]) => t + x, 0) / crown.length; assert.ok(Math.abs(middle - 0.22) < 0.12, `${middle}`);
  // the owl on her raised hand
  const owl = cut(stone, -1.4, -0.75, 15.1, 16.6); assert.ok(owl.length > 100); assert.ok(Math.abs(span(owl, 1)[1] - 15.89) < 0.1, `${span(owl, 1)[1]}`);
  // the bowl and its boughs keep inside the gable, over the arch and under the slope
  const lamp = cut(stone, -2.2, 2.2, 18, 20.4); assert.ok(lamp.length > 600); for (const [x, y] of lamp) assert.ok(y < 20.32 - 0.505 * Math.abs(x) - 0.55, `${x} ${y}`);
  // farther off the group is still there, in a few faces
  assert.ok(cut(drawn(1).of.get('stoneOld')!, -2.6, 2.6, 13, 16.6).length > 200);
});
