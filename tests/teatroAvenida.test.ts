import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { AVENIDA_KINDS } from '../lib/town/monuments/teatroAvenida.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const it = (read('monuments') as Monument[]).find((m) => m.id === 'teatro-avenida')!, a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
const to = (x: number, z: number): [number, number] => [it.at[0] + x * oz + z * ox, it.at[1] - x * ox + z * oz];
/** The avenue before it, rising to the east as on the postcard; the yards cut level. */
const land = (x: number, _z: number) => -0.9 + x * 0.04;
function drawn(detail: 0 | 1 | 2) {
  const kit = new MeshKit(); AVENIDA_KINDS[it.kind](kit, it, land, detail, 1934);
  const parts = kit.finish(), all: number[][] = [], of = new Map<string, number[][]>();
  for (const [name, g] of parts) { const p = g.getAttribute('position'), own: number[][] = []; for (let i = 0; i < p.count; i++) own.push([p.getX(i), p.getY(i), p.getZ(i)]); of.set(name, own); all.push(...own); }
  return { all, of };
}

test('it stands from 1892 to about 1990, on the plot the shopping centre took over', () => {
  assert.ok(it.from === 1892 && it.to! > 1988 && it.to! < 1995); assert.equal(it.trust, 'known');
  // the two corners of the plot on the avenue, by the plan of 2002 and by the map of today
  for (const [x, p] of [[-23.45, [182.6, -278.4]], [20.6, [226.3, -272]]] as const) { const q = to(x, 0); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.6, `${q}`); }
});

test('its measures are those of the plan and the postcard', () => {
  const { all, of } = drawn(0), wide = (y0: number, y1: number, z0: number, z1: number) => { const xs = all.filter(([, y, z]) => y > y0 && y < y1 && z > z0 && z < z1).map(([x]) => x); return Math.max(...xs) - Math.min(...xs); };
  assert.ok(Math.abs(wide(4.5, 5.6, -7.9, 0.05) - it.size[0]) < 0.8, 'the front with its wings');
  const lantern = of.get('glass')!.filter(([, y]) => y > 13.5 && y < 15.2); assert.ok(Math.abs(Math.max(...lantern.map(([x]) => x)) - 2.9) < 0.15, 'the lantern');
  const top = Math.max(...of.get('lead')!.map(([, y]) => y)), stage = Math.max(...of.get('tile')!.map(([, y]) => y)); assert.ok(top > 16 && top < 17.6 && stage > top, `${top} ${stage}`);
  assert.ok(Math.min(...all.map(([, , z]) => z)) < -42 && Math.max(...all.map(([, , z]) => z)) < 4);
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const [detail, most] of [[0, 7800], [1, 2500], [2, 420]] as const) {
    const { all, of } = drawn(detail); assert.ok(all.flat().every(Number.isFinite)); for (const n of of.keys()) assert.ok(n in PALETTE, n);
    assert.ok(all.length / 3 <= most, `detail ${detail}: ${all.length / 3}`); assert.ok(Math.min(...all.map(([x, y, z]) => y - land(x, z))) < -0.5);
  }
});

test('its walls keep off the carriageway of the avenue', () => {
  const s = (read('streets') as Street[]).find((q) => q.id === 'avenida-sa-da-bandeira-norte')!;
  for (const x of [-15.85, -6.9, 6.9, 15.85]) { const [px, pz] = to(x, Math.abs(x) < 7 ? 0.9 : 0); let off = Infinity; for (let i = 1; i < s.line.length; i++) { const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((px - p[0]) * d[0] + (pz - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); off = Math.min(off, Math.hypot(px - p[0] - d[0] * t, pz - p[1] - d[1] * t)); } assert.ok(off > 4.5, `${x}: ${off}`); }
});
