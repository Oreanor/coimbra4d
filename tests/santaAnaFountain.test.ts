import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { SANTANA_KINDS } from '../lib/town/monuments/santaAnaFountain.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const it = (read('monuments') as Monument[]).find((m) => m.id === 'fonte-de-santa-ana')!, a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
const to = (x: number, z: number): [number, number] => [it.at[0] + x * oz + z * ox, it.at[1] - x * ox + z * oz];
/** The ground there in 1873: 97.6 behind it, 98 before it. */
const land = (x: number, z: number) => -0.35 + (z + 3.9) * 0.08 + x * 0;
function drawn(detail: 0 | 1 | 2) {
  const kit = new MeshKit(); SANTANA_KINDS[it.kind](kit, it, land, detail, 1873);
  const parts = kit.finish(), all: number[][] = []; for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  return { all, names: [...parts.keys()] };
}

test('it stands where both plans have it, in the years Loureiro gives', () => {
  const [x, z] = to(0, -it.size[1] / 2 + 0.65); for (const p of [[592.2, 352.5], [593.5, 353.5]]) assert.ok(Math.hypot(x - p[0], z - p[1]) < 2, `${x} ${z}`);
  assert.ok(it.from >= 1807 && it.from <= 1814 && it.to === 1926); // Loureiro I, pp. 43-44 assert.equal(it.trust, 'restored');
});

test('its shape is that of the print: 7 m of stone, a swelling body, a neck half as wide, a cap wider than the neck', () => {
  const { all } = drawn(0), half = (y0: number, y1: number) => Math.max(...all.filter(([, y, z]) => y > y0 && y < y1 && z < 0.1).map(([x]) => Math.abs(x)));
  assert.ok(half(1.9, 2.1) > half(1.4, 1.5) && half(4.4, 4.7) < half(1.9, 2.1) * 0.5 && half(5.85, 5.95) > half(4.4, 4.7) * 1.5);
  const high = Math.max(...all.map(([, y]) => y)); assert.ok(high > 8 && high < 9, `${high}`);
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const [detail, most] of [[0, 1900], [1, 600], [2, 200]] as const) {
    const { all, names } = drawn(detail); assert.ok(all.length > 0 && all.flat().every(Number.isFinite)); for (const n of names) assert.ok(n in PALETTE, n);
    assert.ok(all.length / 3 <= most, `detail ${detail}: ${all.length / 3}`); assert.ok(Math.min(...all.map(([x, y, z]) => y - land(x, z))) < -0.3);
  }
});

test('the surveyed road of 1873 goes by it, not through it', () => {
  const W = it.size[0] / 2, corners = [to(-W, 1.3), to(W, 1.3), to(-W, -it.size[1]), to(W, -it.size[1])], roads = (read('streets') as Street[]).filter((s) => s.id === 'estrada-de-santana-1845'); assert.equal(roads.length, 1);
  for (const s of roads) for (const [x, z] of corners) for (let i = 1; i < s.line.length; i++) {
    const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((x - p[0]) * d[0] + (z - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)));
    assert.ok(Math.hypot(x - p[0] - d[0] * t, z - p[1] - d[1] * t) > s.width / 2, `${s.id} at ${x} ${z}`);
  }
});
