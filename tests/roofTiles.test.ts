import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit, v3, type V3 } from '../src/world3d/landmarks/meshKit.ts';
import { carriesOn, layTiles, tileFrame } from '../lib/town/roofTiles.ts';

const WIDE = 3.4 / 11, LONG = 3.4 / 7, DEGREE = Math.PI / 180;
/** A slope that falls to the south by 0.4, with its corners given on the plan. */
const slope = (...plan: [number, number][]) => plan.map(([x, z]) => v3(x, 10 - 0.4 * z, z));
const off = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) / DEGREE;

/** The triangles of a kit: corners, the normal kept and how it was rounded. */
function drawn(...pieces: V3[][]) {
  const kit = new MeshKit(); kit.material = 'tile'; layTiles(kit, pieces);
  const list = kit.parts.get('tile')!, out: { p: V3[]; n: V3 }[] = [];
  for (let i = 0; i < list.length; i += 18) out.push({ p: [0, 6, 12].map((k) => v3(list[i + k], list[i + k + 1], list[i + k + 2])), n: v3(list[i + 3], list[i + 4], list[i + 5]) });
  return out;
}
/** Where a point is among the tiles, as the material counts them: across and down, in tiles. */
function place({ p: [from], n }: { p: V3[]; n: V3 }, at: V3) {
  const u = n.clone().normalize(), side = v3(-u.z, 0, u.x).normalize(), down = u.clone().cross(side), d = at.clone().sub(from);
  return [d.dot(side) / WIDE, d.dot(down) / LONG + (n.length() < 0.86 ? 0.5 : 0)];
}
const size = (list: { p: V3[] }[]) => list.reduce((sum, { p: [a, b, c] }) => sum + b.clone().sub(a).cross(c.clone().sub(a)).length() / 2, 0);

test('the tiles of a regular slope run down the steepest fall, from the ridge', () => {
  const face = slope([0, 0], [8, 0], [8, 5], [0, 5]), frame = tileFrame([face])!;
  assert.ok(off(frame.way, Math.PI / 2) < 1e-6);
  assert.equal(frame.origin.z, 0);
  for (const t of drawn(face)) { assert.equal(t.p[0].z, 0); assert.ok(t.n.length() < 0.95 && t.n.length() > 0.86); }
});

test('on a skew slope the rows lie along the ridge and the eave, not across all four sides', () => {
  // both turned by 12 degrees from the level line of the plane
  const k = Math.tan(12 * DEGREE), face = slope([0, 0], [8, 8 * k], [8, 8 * k + 5], [0, 5]), frame = tileFrame([face])!;
  assert.ok(off(frame.way, frame.fall) > 5);
  for (const t of drawn(face)) for (const [a, b] of [[0, 1], [3, 2]]) {
    const [, m] = place(t, face[a]), [, n] = place(t, face[b]);
    assert.ok(Math.abs(m - n) * LONG < 0.05, `${(m - n) * LONG} m over ${face[a].distanceTo(face[b])} m`);
  }
  // the first row begins at the ridge
  assert.ok(drawn(face).every((t) => t.p[0] && Math.abs(place(t, face[0])[1]) * LONG < 0.05));
});

test('a slope too far askew keeps to the fall: water has to run down its tiles', () => {
  const k = Math.tan(40 * DEGREE), frame = tileFrame([slope([0, 0], [6, 6 * k], [6, 6 * k + 5], [0, 5])])!;
  assert.ok(off(frame.way, frame.fall) <= 25 + 1e-6);
});

test('the pieces of one slope go on with each other, tile for tile', () => {
  // an L on the plan, and a strip of eaves narrower than a tile is long
  const pieces = [slope([0, 0], [9, 0], [9, 3], [0, 3]), slope([0, 3], [4, 3], [4, 7], [0, 7]), slope([0.2, 7], [0.2, 7.3], [3.6, 7.3], [3.6, 7])], list = drawn(...pieces);
  const begins = new Set(list.map((t) => t.p[0].toArray().join()));
  assert.ok(begins.size > 1);
  for (const t of list) {
    const at = place(list[0], t.p[0]).map((v, i) => i && t.n.length() < 0.86 ? v - 0.5 : v);
    for (const v of at) assert.ok(Math.abs(v - Math.round(v)) < 0.1, `${at}`);
  }
  assert.ok(Math.abs(size(list) - (27 + 16 + 3.4 * 0.3) * Math.hypot(1, 0.4)) < 1e-3, `${size(list)}`);
});

test('a beginning inside a piece lies on the slope, also where its first corners are in one line', () => {
  const list = drawn(slope([0, 0], [6, 0], [6, 3], [0, 3]), slope([1, 3], [2, 3.0001], [3, 3], [4, 7], [1, 6]));
  for (const { p } of list) for (const { y, z } of p) assert.ok(Math.abs(y - (10 - 0.4 * z)) < 1e-3, `${y} at ${z}`);
});

test('a slope that turns in over a short side is not folded over itself', () => {
  const list = drawn(slope([0, 0], [10, 0], [10, 4], [5, 4], [4.99, 4.0005], [4.985, 4.001], [4, 7], [0, 7]));
  const sum = list.reduce((s, { p: [a, b, c] }) => s + Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)) / 2, 0);
  assert.ok(Math.abs(sum - (40 + 4 * 3 + 0.5 * 3 * 0.985)) < 0.02, `${sum}`);
});

test('pieces that make one plain outline are drawn as one', () => {
  const list = drawn(slope([0, 0], [4, 0], [4, 5]), slope([0, 0], [4, 5], [0, 5]));
  assert.equal(list.length, 2);
  assert.equal(new Set(list.map((t) => t.p[0].toArray().join())).size, 1);
});

test('a nearly flat face is no place for rows, and its normal is kept', () => {
  const face = [v3(0, 3, 0), v3(5, 3, 0), v3(5, 3.05, 4), v3(0, 3.05, 4)];
  assert.equal(tileFrame([face]), undefined);
  for (const t of drawn(face)) assert.ok(Math.abs(t.n.length() - 1) < 1e-9);
});

test('eaves past the wall go on with the rows and leave the slope as it was', () => {
  const k = Math.tan(8 * DEGREE), face = slope([0, 0], [8, 8 * k], [8, 8 * k + 5], [0, 5]), lip = slope([0, 5], [0, 5.34], [8, 8 * k + 5.34], [8, 8 * k + 5]);
  const list = (beyond: V3[][]) => { const kit = new MeshKit(); layTiles(kit, [face], beyond); return kit.parts.get('default')!; };
  const bare = list([]), both = list([lip]);
  assert.deepEqual(both.slice(0, bare.length), bare);
  assert.ok(both.length > bare.length);
});

test('tiles past the wall belong to the slope only in its plane', () => {
  const face = slope([0, 0], [8, 0], [8, 5], [0, 5]);
  assert.ok(carriesOn(face, slope([0, 5], [0, 5.3], [8, 5.3], [8, 5])));
  assert.ok(!carriesOn(face, slope([0, 5], [0, 5.3], [8, 5.3], [8, 5]).map((p) => p.setY(p.y - 0.3))));
});
