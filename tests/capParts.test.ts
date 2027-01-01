import assert from 'node:assert/strict';
import test from 'node:test';
import type { P } from '../lib/town/city.ts';
import { capsOf, compoundFaces, convexParts } from '../lib/town/roofPlanes.ts';

const area = (r: readonly P[]) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const turned = (r: P[]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? [...r].reverse() : r;
const convex = (r: readonly P[]) => r.every((p, i) => { const o = r[(i + r.length - 1) % r.length], q = r[(i + 1) % r.length]; return (p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0]) <= 0.05 * Math.hypot(q[0] - o[0], q[1] - o[1]); });
const SHAPES: Record<string, P[]> = {
  L: [[0, 0], [6, 0], [6, 4], [3, 4], [3, 8], [0, 8]],
  U: [[0, 0], [9, 0], [9, 6], [6, 6], [6, 2], [3, 2], [3, 6], [0, 6]],
  cross: [[2, 0], [4, 0], [4, 2], [6, 2], [6, 4], [4, 4], [4, 6], [2, 6], [2, 4], [0, 4], [0, 2], [2, 2]],
  skew: [[0, 0], [7, 1], [6, 5], [3.2, 3.9], [2.5, 8], [-1, 7]],
};

test('a cap with a corner turned inwards is parted into pieces without one, and nothing is lost or counted twice', () => {
  for (const [name, shape] of Object.entries(SHAPES)) {
    const ring = turned(shape), parts = convexParts(ring), walls = (r: readonly P[], inner: readonly number[] = []) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return inner.includes(i) ? s : s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
    assert.ok(parts.length > 1, name);
    for (const part of parts) assert.ok(convex(part.ring), name);
    assert.ok(Math.abs(parts.reduce((s, part) => s + area(part.ring), 0) - area(ring)) < 1e-6, name);
    assert.ok(Math.abs(parts.reduce((s, part) => s + walls(part.ring, part.inner), 0) - walls(ring)) < 1e-6, `${name}: outer walls`);
  }
});

test('the roof keeps out of the cap and fills its notch', () => {
  const ring: P[] = [[-5, -5], [-5, 15], [15, 15], [15, -5]], plane: [number, number, number] = [0, 0, 12];
  for (const [name, shape] of Object.entries(SHAPES)) {
    const faces = compoundFaces(ring, { slopes: [[0, 0, 10]], groups: [[0]], caps: [{ ring: shape, plane }] });
    const of = (top: boolean) => faces.filter((f) => (f.plane === plane) === top).reduce((s, f) => s + area(f.outline), 0);
    assert.ok(Math.abs(of(true) - area(shape)) < 1e-6, name);
    assert.ok(Math.abs(of(false) - (area(ring) - area(shape))) < 1e-6, name);
  }
});

test('a cap without such a corner stays as it was given', () => {
  const ring: P[] = [[0, 0], [0, 3], [2, 4], [4, 3], [4, 0]], cap = { ring, plane: [0, 0, 1] as [number, number, number] };
  const [only, ...more] = capsOf({ caps: [cap] });
  assert.equal(more.length, 0);
  assert.deepEqual(only.ring, turned(ring));
  assert.equal(only.inner, undefined);
});
