import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildHouse } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, RoofPart } from '../lib/town/city.ts';

type P = readonly [number, number];
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] };
const inside = (ring: readonly P[], x: number, z: number) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [p, q] = ring[i], [c, d] = ring[j]; if ((q > z) !== (d > z) && x < (c - p) * (z - q) / (d - q) + p) odd = !odd; }
  return odd;
};
const toEdge = (ring: readonly P[], x: number, z: number) => Math.min(...ring.map(([p, q], i) => {
  const [c, d] = ring[(i + 1) % ring.length], k = Math.max(0, Math.min(1, ((x - p) * (c - p) + (z - q) * (d - q)) / ((c - p) ** 2 + (d - q) ** 2 || 1)));
  return Math.hypot(x - p - k * (c - p), z - q - k * (d - q));
}));
/** Places spread over a ring, away from its parapets. */
const places = (ring: readonly P[]): P[] => {
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), out: P[] = [];
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
    const x = Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * i / 12, z = Math.min(...zs) + (Math.max(...zs) - Math.min(...zs)) * j / 12;
    if (inside(ring, x, z) && toEdge(ring, x, z) > 0.8) out.push([x, z]);
  }
  return out;
};
type Tri = { m: string; v: [number, number, number][] };
const trianglesOf = (h: House): Tri[] => {
  const kit = new MeshKit(), out: Tri[] = []; buildHouse(kit, h, 2026, 0);
  for (const [m, g] of kit.finish()) {
    const p = g.getAttribute('position'), ix = g.getIndex(), n = ix ? ix.count : p.count;
    for (let k = 0; k < n; k += 3) out.push({ m, v: [0, 1, 2].map((j) => { const i = ix ? ix.getX(k + j) : k + j; return [p.getX(i), p.getY(i), p.getZ(i)] as [number, number, number]; }) });
    g.dispose();
  }
  return out;
};
/** The highest surface over a place. */
const topAt = (tris: Tri[], x: number, z: number) => {
  let top = -Infinity;
  for (const { v: [a, b, c] } of tris) {
    const det = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(det) < 1e-9) continue;
    const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / det, w = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / det;
    if (u >= 0 && w >= 0 && u + w <= 1) top = Math.max(top, a[1] + u * (b[1] - a[1]) + w * (c[1] - a[1]));
  }
  return top;
};
const STEPPED: [number, number][] = [[64, 821101818], [69, 1107044073], [79, 100671775]];

for (const [name, seed] of STEPPED) test(`№${name}: every level of the building ends at its own surveyed height`, () => {
  const h = town.houses.find((q) => q.seed === seed)!, parts = h.front?.profile?.parts as RoofPart[] | undefined;
  assert.ok(parts && parts.length > 3, 'the measured levels');
  const tris = trianglesOf(h);
  for (const [i, part] of parts.entries()) {
    // (a lift house or a chimney stands on a few of the places: the middle height is the roof)
    const tops = places(part.ring).map(([x, z]) => topAt(tris, x, z)).sort((a, b) => a - b), top = tops[tops.length >> 1];
    assert.ok(tops.length > 3 && Math.abs(top - part.eaves) < 0.7, `level ${i}: ${top.toFixed(2)} instead of ${part.eaves}`);
  }
  // over a lower roof there are windows, and none of them is sunk into that roof
  for (const [i, part] of parts.entries()) for (const [side, low] of part.over ?? []) {
    const [a, b] = [part.ring[side], part.ring[(side + 1) % part.ring.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const panes = tris.filter(({ m, v }) => /^glass/.test(m) && v.every(([x, , z]) => toEdge([a, b], x, z) < 0.45));
    const ends = panes.map(({ v }) => v.map((p) => p[1])).map((y) => [Math.min(...y), Math.max(...y)]);
    for (const [lo, hi] of ends) assert.ok(lo > low - 0.05 || hi < low + 0.05, `level ${i}, side ${side}: the roof at ${low} cuts a window from ${lo.toFixed(2)} to ${hi.toFixed(2)}`);
    if (l > 6 && part.eaves - low > 5) assert.ok(ends.some(([lo]) => lo > low), `level ${i}, side ${side}: a blind wall`);
  }
});

test('№443: the yard between the blocks of Rua Figueira da Foz is open', () => {
  assert.ok(!town.houses.some((h) => h.outline && inside(h.outline, -842, -773.5)));
});

// Heights of the 2024 laser survey, in metres: the attic at the front, its two lower sides, the roof behind.
test('№3317: the ridge runs back from the street, with the attic raised over the front half', () => {
  const tris = trianglesOf(town.houses.find((h) => h.seed === 193608409)!);
  for (const [x, z, y] of [[620.5, 103.5, 98.9], [617.5, 103.5, 97.4], [623.5, 103.5, 97.3], [616.5, 102.5, 95], [624.5, 102.5, 94.9], [620.5, 95.5, 97.1], [617.5, 95.5, 95.4], [623.5, 95.5, 95.5]]) {
    const top = topAt(tris, x, z);
    assert.ok(Math.abs(top - y) < 0.5, `at ${x}, ${z}: ${top.toFixed(2)} instead of ${y}`);
  }
});

// A low rear part the survey knows nothing of (ticket 230): heights of the 2024 laser survey across the whole plot, back walls included.
const DEEP: [number, number, [number, number, number][]][] = [
  [2122, 621273907, [[-404.5, -253.5, 30.8], [-409.5, -255.5, 31], [-412.5, -251.5, 32.6], [-414.5, -249.5, 32.5], [-418.5, -245.5, 31.6], [-419.5, -243.5, 31.1], [-417.5, -240.5, 31.1], [-410.5, -244.5, 32.8]]],
  [2335, 240575626, [[-65.5, 302.5, 82.6], [-68.5, 306.5, 81.1], [-63.5, 307.5, 81.6], [-62.5, 308.5, 81.4], [-61.5, 309.4, 81.1], [-63.5, 310.7, 77.4], [-70.5, 309.5, 74.7]]],
];
for (const [name, seed, spots] of DEEP) test(`№${name}: the measured roof reaches the back of the plot`, () => {
  const tris = trianglesOf(town.houses.find((h) => h.seed === seed)!);
  for (const [x, z, y] of spots) {
    const top = topAt(tris, x, z);
    assert.ok(Math.abs(top - y) < 0.6, `at ${x}, ${z}: ${top.toFixed(2)} instead of ${y}`);
  }
});
