import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { elevation } from '../lib/town/roofPlanes.ts';
import type { P, RoofPlane } from '../lib/town/city.ts';
import { sameWalls } from '../scripts/town/sameWalls.mjs';

const { roofs } = JSON.parse(gunzipSync(readFileSync(new URL('../data/roof-planes.json.gz', import.meta.url))).toString()) as { roofs: [number, number, P[], RoofPlane[]][] };
/** The front drawn `by` metres out, as plots.mjs does. */
const pushed = (ring: P[], by: number): P[] => { const [a, b] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [-(b[1] - a[1]) / l * by, (b[0] - a[0]) / l * by]; return ring.map((p, i): P => i < 2 ? [p[0] + n[0], p[1] + n[1]] : [...p]); };
const turned = (ring: P[], k: number) => [...ring.slice(k), ...ring.slice(0, k)];

test('a roof keeps its heights over the same walls with another front line and another first corner', () => {
  for (const [, , ring, planes] of roofs.slice(0, 400)) for (const other of [pushed(ring, 2.75), pushed(ring, -1.5), turned(ring, 1), pushed(turned(ring, ring.length - 1), 3)]) {
    const shift = sameWalls(other, ring); assert.ok(shift);
    for (const plane of planes) for (const p of ring.slice(2)) assert.ok(Math.abs(elevation(shift([...plane]) as unknown as RoofPlane, other[0], p) - elevation(plane, ring[0], p)) < 1e-6);
  }
});
test('another house on the plot does not get it', () => {
  const ring = roofs[0][2];
  assert.equal(sameWalls(ring.slice(1), ring), null); assert.equal(sameWalls(pushed(ring, 4), ring), null); assert.equal(sameWalls([...ring].reverse(), ring), null);
  // a back wall moved, or a front moved along the street
  assert.equal(sameWalls(turned(pushed(turned(ring, 2), 2), ring.length - 2).map((p, i): P => i === 2 ? [p[0] + 1, p[1] + 1] : p), ring), null);
  const [a, b] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]); assert.equal(sameWalls(ring.map((p): P => [p[0] + (b[0] - a[0]) / l * 2, p[1] + (b[1] - a[1]) / l * 2]), ring), null);
});

// 1119: the survey sets out its wall on the lane behind, not its front, and its two measured roofs over each other were dropped for one plain one.
test('a wall behind set out by hand keeps the measured roof, a wall further off does not', () => {
  const stored: P[] = [[-180, -48.6], [-180.9, -57.7], [-198.7, -55.9], [-197.8, -44.9], [-204.4, -43.7], [-202.4, -33.8], [-191.9, -36.2], [-192.8, -47.2]];
  const out = (by: number) => stored.map((p, i): P => i === 4 || i === 5 ? [p[0] - by, p[1] + by / 6] : p);
  const shift = sameWalls(out(1.1), stored); assert.ok(shift);
  assert.deepEqual(shift([-0.4179, 0.0496, 65.94]), [-0.4179, 0.0496, 65.94], 'the first corner stays, and so do the heights');
  assert.equal(sameWalls(out(2), stored), null);
  assert.equal(sameWalls(out(1.1).map((p, i): P => i === 7 ? [p[0] + 1, p[1]] : p), stored), null, 'three corners moved are another house');
});
