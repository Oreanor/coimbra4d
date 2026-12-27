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
    assert.ok(all.length / 3 <= most, `detail ${detail}: ${all.length / 3}`); assert.ok(Math.min(...all.map(([x, y, z]) => y - land(x, z))) < -0.5);
  }
});
