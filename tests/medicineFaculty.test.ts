import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { faculty } from '../lib/town/monuments/modernBlocks.ts';
import type { Monument } from '../lib/town/city.ts';

const item = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'medicine')!;
function drawn(detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit(), tris: { m: string; p: number[][] }[] = [];
  faculty(kit, item, (x, z) => x < -45.3 ? Math.max(-8.6, z * 0.1) : z < -81 ? -3 : z > 0 ? 0 : -2.7, detail, 2026);
  for (const [m, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i += 3) tris.push({ m, p: [0, 1, 2].map((k) => [a.getX(i + k), a.getY(i + k), a.getZ(i + k)]) }); }
  return tris;
}
/** The highest thing over a point of the plan. */
function over(tris: ReturnType<typeof drawn>, x: number, z: number) {
  let best = -Infinity;
  for (const { p: [a, b, c] } of tris) {
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue;
    const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) best = Math.max(best, a[1] * u + b[1] * v + c[1] * (1 - u - v));
  }
  return best;
}

test('Medicine has the heights of the laser survey: ranges, corner block, pavilion, open court', () => {
  for (const detail of [0, 1, 2] as const) {
    const t = drawn(detail);
    for (const [x, z, y] of [[0, -10, 22.9], [-35.4, -45, 22.9], [0, -72.5, 22.9], [42.5, -60, 22.6], [49, -15, 23.75], [44.3, -95, 22.8], [39.5, -120, 26.2], [0, -45, -2.7], [27, -42, 15.75], [30, -16.5, 19.65], [30, -69, 21.15], [49, -73, 22.85]])
      assert.ok(Math.abs(over(t, x, z) - y) < 0.5, `detail ${detail}: ${over(t, x, z).toFixed(2)} over ${x}, ${z}, not ${y}`);
    // nothing on the square before the wing
    assert.equal(over(t, 20, -95), -Infinity);
  }
});

test('each street front of Medicine has its rows of windows', () => {
  const glass = drawn().filter(({ m }) => m === 'glass').map(({ p }) => [0, 1, 2].map((k) => (Math.min(...p.map((q) => q[k])) + Math.max(...p.map((q) => q[k]))) / 2));
  const axes = (keep: (q: number[]) => boolean, along: 0 | 2) => new Set(glass.filter(keep).map((q) => Math.round(q[along] * 2) / 2)).size;
  for (const y of [2.875, 7.2, 11.545, 16.175]) {
    const level = (q: number[]) => Math.abs(q[1] - y) < 0.2;
    assert.ok(axes((q) => level(q) && Math.abs(q[0] + 45.3) < 0.5, 2) >= 16, `west ${y}`);
    assert.equal(axes((q) => level(q) && Math.abs(q[2] + 81) < 0.5 && q[0] < 33.1, 0), 21, `north ${y}`);
    assert.ok(axes((q) => level(q) && Math.abs(q[0] - 53.9) < 0.5 && q[2] < -29.5 && q[2] > -80, 2) >= 13, `east ${y}`);
  }
});

test('The stairs of the Rua Larga stand in niches and the side street keeps the axes of the photograph', () => {
  const tris = drawn(), glass = tris.filter(({ m }) => m === 'glass').map(({ p }) => [0, 1, 2].map((k) => (Math.min(...p.map((q) => q[k])) + Math.max(...p.map((q) => q[k]))) / 2));
  for (const x of [-32.17, 40.16]) assert.ok(glass.some((q) => Math.abs(q[0] - x) < 1.2 && q[2] < -0.9 && q[2] > -1.1 && q[1] > 8 && q[1] < 10), `the tall light at ${x} is a metre behind the wall`);
  for (const n of [0, 5, 16]) assert.ok(glass.some((q) => Math.abs(q[0] + 45.3) < 0.5 && Math.abs(q[1] - 7.2) < 0.1 && Math.abs(q[2] + 9.43 + n * 3.64) < 0.1), `axis ${n} of the Rua de São João`);
  assert.equal(new Set(tris.filter(({ m, p }) => m === 'dark' && p.every((q) => q[0] < -44.8 && q[2] > -6 && q[2] < -2)).map(({ p }) => p.map((q) => q[1]).sort((a, b) => a - b)[0].toFixed(1))).size, 11, 'eleven rows of small lights at the corner');
});

test('The group of Medicine stands against the corner on its plinth: a woman between two smaller men', () => {
  for (const detail of [0, 1, 2] as const) {
    const points = drawn(detail).filter(({ m }) => m.startsWith('carvedAnca')).flatMap(({ p }) => p).filter((q) => q[0] < -45 && q[2] > -8), span = [0, 1, 2].map((k) => points.reduce(([lo, hi], q) => [Math.min(lo, q[k]), Math.max(hi, q[k])], [Infinity, -Infinity]));
    const near = (z: number, half: number) => Math.max(...points.filter((q) => Math.abs(q[2] - z) < half && q[0] < -45.96).map((q) => q[1]));
    assert.ok(Math.abs(span[1][1] - 9.45) < 0.45, `detail ${detail}: the staff ends at ${span[1][1].toFixed(2)} m`);
    assert.ok(Math.abs(span[1][0] - 2) < 0.12, 'bare feet on the plinth'); assert.ok(span[0][0] > -45.3 - 1.4, 'it stands out by less than a metre and a half');
    assert.ok(span[0][1] < -45.25 && span[2][0] > -6 && span[2][1] < -1.7, 'before the wall and under its lights');
    assert.ok(Math.abs(near(-3.68, 0.2) - 7.85) < 0.3, `her head: ${near(-3.68, 0.2).toFixed(2)}`); assert.ok(Math.abs(near(-2.57, 0.12) - 5.85) < 0.35, `the head of Galen: ${near(-2.57, 0.12).toFixed(2)}`);
  }
});

test('Portraits stand on the slanting sides of both stairs, a figure in each side bay of the porch, bronze reliefs beside the door', () => {
  for (const detail of [0, 1] as const) {
    const stone = drawn(detail).filter(({ m, p }) => m === 'carvedAncaPale' && p[0][2] > -1.2 && p[0][0] > -40).flatMap(({ p }) => p);
    for (const [u, levels] of [[-32.17, [11.6, 8.75, 5.9]], [40.16, [11.75, 9.05, 6.35]]] as const) for (const s of [-1, 1]) for (const y of levels)
      assert.ok(stone.some((q) => Math.abs(q[0] - u - s * 2.55) < 0.7 && Math.abs(q[1] - y) < 0.4), `detail ${detail}: no portrait at ${u}, ${s}, ${y}`);
    if (!detail) assert.ok(stone.every((q) => q[2] < 0.05), 'the portraits keep within the niche');
  }
  const all = drawn(), porch = all.filter(({ m, p }) => m === 'carvedAncaPale' && p[0][2] < -100).flatMap(({ p }) => p), bronze = all.filter(({ m, p }) => m === 'bronzeWarmWorn' && p[0][0] > 53.9).flatMap(({ p }) => p);
  for (const z of [-115.6, -125]) assert.ok(porch.some((q) => Math.abs(q[2] - z) < 1.2), `no figure in the porch at ${z}`);
  assert.ok(Math.min(...porch.map((q) => q[1])) > -0.5 && Math.max(...porch.map((q) => q[1])) < 3.3, 'the figures keep to their slabs');
  for (const z of [71.8 - 1.12, 71.8 + 1.12]) assert.ok(bronze.filter((q) => Math.abs(-q[2] - z) < 0.22).length > 9000, `six small reliefs at ${z}`);
});
