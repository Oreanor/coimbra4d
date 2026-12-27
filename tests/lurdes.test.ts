import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { LURDES_KINDS } from '../lib/town/monuments/lurdes.ts';

// The church of Lurdes at Montes Claros against its plans, its photographs of 2011-2013 (J. Monteiro 2013) and the laser survey of 2024. In the church's own axes: x to the west, z to the street, y from the yard.

const read = (name: string) => JSON.parse(readFileSync(new URL(`../${name}.json`, import.meta.url), 'utf8'));
const it = (read('data/monuments') as Monument[]).find((m) => m.id === 'igreja-de-lurdes')!;
const A = it.turn * Math.PI / 180, ox = Math.sin(A), oz = -Math.cos(A), to = (x: number, z: number): [number, number] => [it.at[0] + x * oz + z * ox, it.at[1] - x * ox + z * oz];
const land = (x: number, z: number) => (z > 0 ? -0.3 : Math.max(-3.6, -0.3 + z * 0.16)) - 0.01 * x;
type Face = { m: string; p: number[][] };
const drawn = (detail: 0 | 1 | 2): Face[] => {
  const kit = new MeshKit(), out: Face[] = []; LURDES_KINDS[it.kind](kit, it, land, detail, 2026);
  for (const [m, g] of kit.finish()) { const p = g.getAttribute('position'), index = g.getIndex(), n = index ? index.count : p.count, at = (i: number) => { const k = index ? index.getX(i) : i; return [p.getX(k), p.getY(k), p.getZ(k)]; }; for (let i = 0; i < n; i += 3) out.push({ m, p: [at(i), at(i + 1), at(i + 2)] }); }
  return out;
};
const near = drawn(0), points = near.flatMap((f) => f.p);
/** The first thing met on a straight way from `from` towards `at`: its paint, and where. */
function first(from: number[], at: number[]) {
  const d = at.map((v, i) => v - from[i]), sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]), cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let best = Infinity, m = '';
  for (const f of near) { const [a, b, c] = f.p, e = sub(b, a), g = sub(c, a), h = cross(d, g), k = dot(e, h); if (Math.abs(k) < 1e-9) continue; const s = sub(from, a), u = dot(s, h) / k, q = cross(s, e), v = dot(d, q) / k, t = dot(g, q) / k; if (u >= 0 && v >= 0 && u + v <= 1 && t > 1e-6 && t < best) { best = t; m = f.m; } }
  return { m, at: from.map((v, i) => v + d[i] * best) };
}

test('it lies on the outline of the map and turned as the laser has it', () => {
  // the corners of the roof on today's map
  for (const [x, z, X, Z] of [[29.1, 0, 576.6, -354.1], [-29.1, 0, 632.7, -339.5], [-29.1, -40.24, 622.7, -300.8], [-19.45, -40.24, 613.5, -303], [29.1, -30.06, 569.3, -324.9]]) { const [a, b] = to(x, z); assert.ok(Math.hypot(a - X, b - Z) < 1.2, `${x},${z}: ${Math.hypot(a - X, b - Z)}`); }
});

test('heights by the laser: roof, tower, parapet of the yard, wall of the long ramp', () => {
  const high = (x0: number, x1: number, z0: number, z1: number) => Math.max(...points.filter(([x, , z]) => x > x0 && x < x1 && z > z0 && z < z1).map(([, y]) => y));
  for (const [box, y] of [[[-29.2, -19.4, -41, 0.05], 8.65], [[6, 9, -42, -34.8], 24.6], [[-19.5, 5.95, -33.2, -32.7], 0.78], [[30, 36, -35, -31.2], 0.9]] as [[number, number, number, number], number][]) assert.ok(Math.abs(high(...box) - y) < 0.1, `${box}: ${high(...box)}`);
});

test('what the photographs show is where they show it', () => {
  // from the yard (photograph from its south-east corner): the wooden doors behind the porch, the blinds of the rooms, the way through to the street
  assert.equal(first([-10, 1.6, -28], [6.1, 1.2, -23]).m, 'plywood'); assert.ok(first([-10, 1.6, -28], [6.1, 5, -20]).m === 'white');
  assert.equal(first([-7, 1.6, -29], [-6.3, 5.8, -9]).m, 'lead'); assert.ok(first([-7, 1.4, -25], [-6.9, 1.1, 0]).at[2] > 5, 'one looks out to the street between the piers');
  // from the street: wood in the east, the wall of blocks in the west, its cross by the way in
  assert.equal(first([-22, 1.6, 12], [-23, 1.6, -4]).m, 'plywood'); assert.equal(first([20, 1.6, 12], [20.3, 1.6, -0.5]).m, 'limeOld'); assert.equal(first([8.92, 1.5, 12], [8.92, 1.5, -0.5]).m, 'iron');
  // from the east across the valley: brick over glass over white, and through the house on both floors
  assert.deepEqual([5, 1.5, 0.4].map((y) => first([-60, y, -15], [-29, y, -15]).m), ['brickRed', 'glass', 'white']);
  assert.equal(first([-60, 5.4, -31], [-29, 5.4, -31]).at[0] > -29, true);
  // from the west: brick round the white wall of the altar, glass over it, the dark canopy
  assert.deepEqual([[7.6, -20], [3, -16], [2, -27]].map(([y, z]) => first([50, y, z], [29, y, z]).m), ['brickRed', 'white', 'brickRed']); assert.equal(first([50, -1.1, -22], [27, -1.1, -22]).m, 'iron');
  // the tower is open right through under its top, from north to south only
  assert.equal(first([7.4, 20, -20], [7.4, 20, -41]).m, ''); assert.equal(first([-5, 20, -37.5], [6, 20, -37.5]).m, 'white');
});

test('no street of today runs through it, and the levels under it are lower than its floors', () => {
  for (const s of read('data/streets') as Street[]) if (s.from <= 2026 && (s.to ?? 9999) > 2026) for (const [x, z] of (it.outline ?? []) as [number, number][]) for (let i = 1; i < s.line.length; i++) {
    const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((x - p[0]) * d[0] + (z - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
    assert.ok(Math.hypot(x - p[0] - d[0] * t, z - p[1] - d[1] * t) > s.width / 2, s.id);
  }
  const laid = (read('scripts/old/levels').laid as { what: string; line?: number[][]; heights?: number[][] }[]).filter((l) => l.what.includes('church of Lurdes')); assert.equal(laid.length, 4);
  for (const l of laid) for (const [, , h] of l.heights ?? l.line!) assert.ok(h < it.floor! && h > 114, l.what);
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const [detail, most] of [[0, 9000], [1, 3000], [2, 480]] as const) {
    const all = drawn(detail), p = all.flatMap((f) => f.p); assert.ok(p.flat().every(Number.isFinite)); for (const f of all) assert.ok(f.m in PALETTE, f.m);
    assert.ok(all.length <= most, `detail ${detail}: ${all.length}`); assert.ok(Math.min(...p.map(([x, y, z]) => y - land(x, z))) < -0.6);
    // the four corners of the roof's ring stand on something that goes into the ground
    for (const [x, z] of [[29.1, 0], [-29.1, -40.24], [-19.45, -40.24], [29.1, -30.06]]) assert.ok(p.some(([a, y, b]) => Math.hypot(a - x, b - z) < 0.3 && y < land(x, z) - 0.4), `${detail}: ${x},${z}`);
  }
});
