import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { FORUM_FLOORS, LANE, forumLane } from '../lib/town/monuments/forumLane.ts';
import { FORUM_SOUTH_KINDS } from '../lib/town/monuments/forumSouth.ts';
import { PALETTE } from '../lib/town/palette.ts';

type Tri = number[][];
/** A building in the town's own metres and its heights over the sea (both stand with turn 180: x east, z south). */
function built(kind: string, detail: 0 | 1 | 2, at: [number, number], floor: number, land: number) {
  const kit = new MeshKit(), tris: Tri[] = []; FORUM_SOUTH_KINDS[kind](kit, {} as never, () => land - floor, detail, 2026);
  for (const [m, g] of kit.finish()) { assert.ok(PALETTE[m], m); const a = g.getAttribute('position'); for (let i = 0; i < a.count; i += 3) tris.push([0, 1, 2].map((k) => [a.getX(i + k) + at[0], a.getY(i + k) + floor, a.getZ(i + k) + at[1]])); }
  for (const t of tris) for (const p of t) for (const v of p) assert.ok(Number.isFinite(v));
  return { count: tris.length, over: (x: number, z: number) => Math.max(...tris.map(([a, b, c]) => {
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) return -Infinity;
    const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
    return u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6 ? a[1] * u + b[1] * v + c[1] * (1 - u - v) : -Infinity;
  })) };
}
/** Along and into the store, from the west corner of its door. */
const store = (d: number, s: number): [number, number] => [-1485.2 + 0.59808 * d + 0.80143 * s, -80.5 + 0.80143 * d - 0.59808 * s];

test('the store by Forum Coimbra keeps the roof of the laser survey, its folds, its pit and the canopy of its door', () => {
  for (const detail of [0, 1, 2] as const) {
    const b = built('forumStore', detail, [-1455, -105], 70.36, 65); assert.ok(b.count < [4000, 1500, 500][detail], `${detail}: ${b.count} triangles`);
    for (const [d, s, y] of [[-34, 50, 77.8], [-28, 32, 78.3], [-19, 41, 77.7], [-7, 62, 78.7], [5, 47, 77.6], [14, 11, 78.3], [29, 8, 76.9], [28, 33.5, 75.5], [8, 0.5, 74.6], [-47, 8, 74.5]]) assert.ok(Math.abs(b.over(...store(d, s)) - y) < 0.35, `detail ${detail}: ${b.over(...store(d, s)).toFixed(2)} at ${d}, ${s}, not ${y}`);
  }
});

test('the two basins below the theatre hold water under their rim, with a walk between them', () => {
  for (const detail of [0, 1, 2] as const) {
    const b = built('cercaPool', detail, [-316, -407], 35, 31), rim = b.over(-333.5, -427), walk = b.over(-318.6, -409.2);
    for (const [x, z] of [[-324, -418.5], [-309.5, -398]]) assert.ok(b.over(x, z) < rim - 0.2, 'water');
    assert.ok(Math.abs(rim - 34.9) < 0.1 && walk > rim - 0.05);
  }
});

test('the lane under the deck of the centre lies at the heights of the laser survey and can be walked on', () => {
  for (const [x, z, y] of [[-1501, -182, 62], [-1495, -188, 62], [-1489, -194, 61.9], [-1510, -158, 62.5], [-1516, -156, 62.8]]) assert.ok(Math.abs(forumLane(x, z)! - y) < 0.35, `${forumLane(x, z)} at ${x}, ${z}, not ${y}`);
  assert.equal(forumLane(-1515, -170), null); assert.equal(forumLane(-1455, -180), null); assert.equal(FORUM_FLOORS[0].ring, LANE);
});
