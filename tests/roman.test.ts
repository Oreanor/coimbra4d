import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { frameOf } from '../lib/town/build.ts';
import { EARLY } from '../lib/town/monuments/early.ts';
import { ROMAN, forumLand } from '../lib/town/monuments/roman.ts';
import { AXIS, BACK_GAP, COURT_COLUMNS, WEST_PIERS } from '../lib/town/monuments/forumPlan.ts';
import { PALETTE } from '../lib/town/palette.ts';

type Land = (x: number, z: number) => number;
type Size = [number, number, number];
const slope: Land = (x, z) => 0.06 * x - 0.05 * z, flat: Land = () => 0, hill: Land = (x, z) => { const [y, hold] = forumLand(x, z); return y * hold - 1 + hold; };
/** Every triangle of a building, nine numbers each, and the names of what it is made of. */
function drawn(kind: string, size: Size, detail: 0 | 1 | 2, land: Land = slope, look: Monument['look'] = {}, year = 100) {
  const kit = new MeshKit();
  ({ ...ROMAN, ...EARLY })[kind](kit, { id: 'it', kind, at: [31, 17], turn: 0, size, from: 0, trust: 'guess', source: 'guess: a test', look }, land, detail, year);
  const parts = kit.finish(), all: number[] = [];
  for (const geometry of parts.values()) { const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return { all, names: [...parts.keys()] };
}
const bounds = (all: number[], axis: number) => { let a = Infinity, b = -Infinity; for (let i = axis; i < all.length; i += 3) { a = Math.min(a, all[i]); b = Math.max(b, all[i]); } return [a, b]; };
/** The nearest face turned to one who looks along an axis from its far end: `u`, `v` across the look, `w` along it. */
function meets(all: number[], [u, v, w]: readonly [number, number, number], p: number, q: number, from = Infinity) {
  let near = -Infinity;
  for (let i = 0; i < all.length; i += 9) {
    const t = all.slice(i, i + 9), [ax, ay, bx, by, cx, cy] = [t[u], t[v], t[3 + u], t[3 + v], t[6 + u], t[6 + v]], area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-9) continue; // edge on, or its back to us
    const k = ((bx - p) * (cy - q) - (by - q) * (cx - p)) / area, l = ((cx - p) * (ay - q) - (cy - q) * (ax - p)) / area, m = 1 - k - l, d = k * t[w] + l * t[3 + w] + m * t[6 + w];
    if (k >= 0 && l >= 0 && m >= 0 && d <= from) near = Math.max(near, d);
  }
  return near;
}
/** How far a level look along -z from (x, y) goes; how high the floor is at (x, z), under `roof`. */
const reach = (all: number[], x: number, y: number) => meets(all, [0, 1, 2], x, y);
const ground = (all: number[], x: number, z: number, roof = Infinity) => meets(all, [2, 0, 1], z, x, roof);

const FORUM: Size = [62.2, 34.5, 16.6], PLATFORM = { state: 'platform' }, RUIN = { state: 'ruin' };
const HOUSES: Record<string, Size> = { romanDomus: [18, 24, 6.5], romanBaths: [24, 20, 9], romanWarehouse: [18, 28, 7.5], romanTombs: [40, 7, 6], romanArch: [7, 7, 9.5], romanForumYard: [62, 27.5, 6.5] };

test('the forum keeps to its share of triangles, near and far', () => {
  for (const [detail, most] of [[0, 15000], [1, 3000], [2, 300]] as const) { const n = drawn('romanForum', FORUM, detail, hill).all.length / 9; assert.ok(n <= most && n > most / 8, `detail ${detail}: ${n}`); }
  for (const look of [PLATFORM, RUIN]) for (const [detail, most] of [[0, 1500], [1, 800], [2, 300]] as const) { const n = drawn('romanForum', FORUM, detail, hill, look, 1000).all.length / 9; assert.ok(n <= most, `${look.state} ${detail}: ${n}`); }
});
test('the small early buildings stand on their plots, light and with their feet in the ground', () => {
  for (const [kind, size] of [['romanBlock', [18, 14, 9.5]], ['castellum', [5.5, 5.5, 3.6]], ['taipaStore', [9, 5.5, 4.2]], ['courtHouse', [12, 13, 4.2]]] as [string, Size][]) for (const detail of [0, 1, 2] as const) {
    const { all, names } = drawn(kind, size, detail), [left, right] = bounds(all, 0), [low, top] = bounds(all, 1), [back, front] = bounds(all, 2), n = all.length / 9;
    assert.deepEqual(names.filter((name) => !PALETTE[name]), [], kind);
    assert.ok(n > 8 && n <= [1500, 500, 220][detail], `${kind} detail ${detail}: ${n}`);
    assert.ok(low < -0.4 && Math.abs(top - size[2]) < 0.1, `${kind} detail ${detail}: ${low} … ${top}`);
    assert.ok(left > -size[0] / 2 - 0.75 && right < size[0] / 2 + 0.75 && back > -size[1] - 0.75 && front < 0.75, `${kind} ${left} … ${right}, ${back} … ${front}`);
  }
});
test('the tombs by the aqueduct keep to their plot, and none is under a mound', () => {
  for (const detail of [0, 1, 2] as const) {
    const { all, names } = drawn('romanTombs', [40, 12, 4.5], detail, slope, { state: 'aeminium' }), [left, right] = bounds(all, 0), [back, front] = bounds(all, 2);
    assert.ok(!names.includes('hedge') && all.length / 9 <= [1500, 900, 300][detail], `detail ${detail}: ${all.length / 9}, ${names}`);
    assert.ok(left > -20.75 && right < 20.75 && back > -12.75 && front < 0.75, `${left} … ${right}, ${back} … ${front}`);
  }
});
test('the other Roman buildings are light', () => {
  for (const [kind, size] of Object.entries(HOUSES)) for (const [detail, most] of [[0, 1500], [1, 500], [2, 220]] as const) { const n = drawn(kind, size, detail).all.length / 9; assert.ok(n <= most && n > 8, `${kind} detail ${detail}: ${n}`); }
});
test('each of them stands on its own plot, but for eaves and steps', () => {
  // houses, trees and streets keep off the outline of an entry, and only off that
  for (const [kind, [w, d]] of [...Object.entries(HOUSES), ['romanBaths', [30, 24, 9]], ['romanWarehouse', [26, 16, 9]], ['romanDomus', [24, 34, 7.5]]] as [string, Size][]) {
    const { all } = drawn(kind, [w, d, HOUSES[kind][2]], 0), [left, right] = bounds(all, 0), [back, front] = bounds(all, 2);
    assert.ok(left > -w / 2 - 0.75 && right < w / 2 + 0.75 && back > -d - 0.75 && front < 0.75, `${kind} ${w} x ${d}: ${left} … ${right}, ${back} … ${front}`);
  }
});
test('everything is of a known material and has its feet in the ground', () => {
  for (const [kind, size, look, year] of [['romanForum', FORUM, {}, 100], ['romanForum', FORUM, PLATFORM, 100], ['romanForum', FORUM, PLATFORM, 1660], ['romanForum', FORUM, RUIN, 1000], ...Object.entries(HOUSES).map(([kind, size]) => [kind, size, {}, 100] as const)] as const) for (const detail of [0, 1, 2] as const) {
    const { all, names } = drawn(kind, [...size] as Size, detail, slope, look, year);
    assert.deepEqual(names.filter((name) => !PALETTE[name]), [], kind);
    assert.ok(all.every(Number.isFinite), kind);
    assert.ok(bounds(all, 1)[0] < -0.4, `${kind} detail ${detail} hangs: ${bounds(all, 1)[0]}`);
  }
});
test('the forum is as big as its drawings', () => {
  const { all } = drawn('romanForum', FORUM, 0, hill), [bottom, top] = bounds(all, 1), [back, front] = bounds(all, 2);
  assert.ok(Math.abs(top - 16.6) < 0.05, `top ${top}`);          // 105.5 m over the sea
  assert.ok(top + 12.5 > 28.5 && bottom < -13.4, 'the west front is about 29 m from the little square');
  assert.ok(back < -35 && back > -37 && front < 5.2, `${back} … ${front}`);
  const under = drawn('romanForum', FORUM, 0, hill, PLATFORM).all;
  for (const [axis, a, b] of [[0, -31.85, 31.85], [1, -14, 0], [2, -35.2, 1.4]]) { const [p, q] = bounds(under, axis); assert.ok(Math.abs(p - a) < 0.7 && Math.abs(q - b) < 0.2, `the platform along ${axis}: ${p} … ${q}`); }
});
test('eleven arches in each storey of the west front let the eye into the porticoes', () => {
  const { all } = drawn('romanForum', FORUM, 0, hill);
  for (let k = 0; k < 11; k++) for (const y of [2.6, 9.6]) assert.ok(reach(all, -20.545 + 4.11 * k + 0.6, y) < -4.7, `arch ${k} at ${y} is shut`);
  for (let k = 0; k < 12; k++) assert.ok(reach(all, -22.6 + 4.11 * k, 2.6) > 0.2, `no half column ${k}`);
  assert.ok(reach(all, 28, 3) >= -0.01, 'the walls beside them are shut');
  // straight through the middle: over the square and out by the door on the east
  assert.ok(reach(all, 0, 1.7) < -34.5, `the way through ends at ${reach(all, 0, 1.7)}`);
});
test('floors lie where they were measured, and the lane on the north climbs to them by 32 steps', () => {
  const { all } = drawn('romanForum', FORUM, 0, hill), at = (x: number, z: number, roof = 3) => ground(all, x, z, roof);
  for (const [what, x, z, y] of [['west portico', 5, -3, -1.2], ['east portico', 6, -32, 0], ['open square', 2, -17, -0.2], ['basilica', -20.5, -15.5, -0.25]] as const) assert.ok(Math.abs(at(x, z) - y) < 0.03, `${what}: ${at(x, z)}`);
  assert.ok(at(-34.5, -5, 0.5) === -Infinity && Math.abs(at(-34.5, -11.3) + 4.52) < 0.02 && Math.abs(at(-34.5, -20) + 0.03) < 0.01, 'the lane: its foot, its landing, its head');
  const steps = new Set(Array.from({ length: 222 }, (_, i) => at(-34.5, -6.06 - i * 0.05).toFixed(2)));
  assert.equal(steps.size, 32);
});
test('the relief is asked for as the drawings have it', () => {
  for (const [x, z, y] of [[0, 8, -12.5], [31.8, 8, -8.5], [-31.8, 8, -8.5], [-34.5, -3, -8.5], [-34.5, -30, -0.12], [0, -50, -1.05]]) { const [h, hold] = forumLand(x, z); assert.ok(Math.abs(h - y) < 0.05 && hold === 1, `${x} ${z}: ${h} ${hold}`); }
  assert.equal(forumLand(0, 40)[1], 0);
});
test('the yard behind joins the forum and lets one in from the cardo', () => {
  // the entries as roman.ts gives them for data/monuments.json
  const forum = frameOf([-9, 16], 252, 88.9), yard = frameOf([23.8, 5.3], 252, 88.1), corner = new Vector3(-31, 0.8, 0.3).applyMatrix4(yard).applyMatrix4(forum.invert());
  assert.ok(Math.hypot(corner.x + 31, corner.z + 34.2) < 0.15 && Math.abs(corner.y) < 0.01, `its north-west corner in the forum's frame: ${corner.toArray()}`);
  const { all } = drawn('romanForumYard', HOUSES.romanForumYard, 0, () => 1.3), [left, right] = bounds(all, 0), [back, front] = bounds(all, 2), behind = all.map((v, i) => i % 3 === 1 ? v : -v);
  assert.ok(right - left > 61.5 && right - left < 62.5 && back > -28 && Math.abs(front - 0.3) < 0.01, `${left} … ${right}, ${back} … ${front}`);
  // seen from the cardo, that is with x and z turned about
  assert.ok(reach(behind, 0, 2.9) === -Infinity && Math.abs(reach(behind, 6, 2.9) - 27.5) < 0.01, 'open at the gate, shut beside it');
  assert.ok(Math.abs(ground(all, 0, -26.5) - 1.4) < 0.01 && ground(all, 0, -8) === 0, 'down a stair into the yard');
  for (const s of [-1, 1]) assert.ok(Math.abs(ground(all, s * 27, -19, 3) - 0.8) < 0.01, 'the rooms lie level with the forum');
});
test('the 1000 forum cannot regrow the piers, missing columns or back wall of 650', () => {
  for (const detail of [0, 1, 2] as const) {
    const { all } = drawn('romanForum', FORUM, detail, hill, RUIN, 1000);
    for (const [i, x] of AXIS.entries()) {
      const top = ground(all, x, -0.4);
      assert.ok(top > 0 && top < WEST_PIERS[i], 'pier ' + i);
    }
    for (const x of [BACK_GAP[0] + 0.1, 0, BACK_GAP[1] - 0.1]) {
      assert.ok(Math.abs(ground(all, x, -34) + 0.06) < 0.01, 'gap at ' + x);
    }
    if (detail === 0) for (const { x, z, height } of COURT_COLUMNS) {
      const top = ground(all, x + 0.12, z);
      assert.ok(Number.isFinite(top) && top < height, 'column at ' + [x, z]);
    }
  }
});

test('after the Romans: a ruin on the platform, whose west front fell about 1580', () => {
  const left = drawn('romanForum', FORUM, 0, hill, RUIN, 1000).all, ruin = bounds(left, 1)[1]; assert.ok(Math.abs(ground(left, 3.3, -3) + 1.2) < 0.01 && Math.abs(ground(left, 3.3, -17) + 0.06) < 0.01, 'the west portico still lies open, 1.2 m down'); assert.ok(ruin > 0.8 && ruin < 1.7, `${ruin}: stumps, for by the 11th century nothing stood of the main floor`);
  for (const [year, front] of [[1000, 1.2], [1500, 1.2], [1660, -2.6], [2026, -2.6]]) { const { all } = drawn('romanForum', FORUM, 0, hill, PLATFORM, year); assert.ok(Math.abs(reach(all, 1, -2) - front) < 0.01, `${year}: ${reach(all, 1, -2)}`); const top = ground(all, 3, -17); assert.ok(Math.abs(top - (year < 1090 ? -1.6 : 0)) < 0.01, `${year}: its top at ${top}`); }
  // the arch by Belcouce: open to four sides when whole; in 1636 two columns stood with their arch, the third by the wall, the fourth was gone
  const arch = (year: number, x: number, y: number) => reach(drawn('romanArch', [7, 7, 9.5], 0, flat, {}, year).all, x, y), back = (year: number) => bounds(drawn('romanArch', [7, 7, 9.5], 0, flat, {}, year).all.filter((_, i, all) => { const k = i - i % 9; return all[k] < -2 && all[k + 2] < -4 && Math.max(all[k + 1], all[k + 4], all[k + 7]) > 0.2; }), 1); // (over the paved foot)
  assert.ok(arch(100, 0, 3) === -Infinity && arch(1500, 0, 3) === -Infinity, 'one walks through it');
  assert.ok(back(100)[1] > 8 && back(1500)[0] === Infinity, 'the fourth column, behind on the left, is gone in the ruin');
});
