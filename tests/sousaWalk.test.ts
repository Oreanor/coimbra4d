import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { buildWay } from '../lib/town/ways.ts';
import { surveyedGrade } from '../lib/town/streetGrade.ts';
import { measuredCourse } from '../lib/town/gardenWalk.ts';
import { edgeAt, sousaWalk } from '../lib/town/sousaWalk.ts';
import type { Ground, P, Street } from '../lib/town/city.ts';

// Ticket 1091: the pavement of the Calçada Martim de Freitas over the lane of the Bairro Sousa Pinto.
const way = (JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[]).find((s) => s.id === 'calcada-martim-de-freitas')!;
// (all that was measured here is told from the line of the first drawing)
const path = measuredCourse(way);
/** The lane lies some 2 m under the street by no. 33 and comes up to it at the corner. */
const lane: Ground = (x, z) => surveyedGrade(path.nearest([x, z]).s) - 2;
const built = (detail: 0 | 1 | 2, year = 2026) => { const kit = new MeshKit(); sousaWalk(kit, way, lane, detail, year); return kit.finish(); };

test('the edge parts the pavement from the lane as the laser does', () => {
  // ground points of 2024, one of each every 12 m or so, 0.6 to 1.5 m from the step, with their heights
  const pavement = [[358.1, 203, 87.78], [361.1, 205, 87.46], [369.1, 211, 86.63], [379.1, 218, 85.56], [391.1, 228, 84.79], [398.1, 233, 84.63], [407.1, 239, 84.52], [418.1, 244, 84.5], [429.1, 248, 84.43]];
  const below = [[358.1, 200, 81.02], [362.1, 203, 80.97], [371.1, 209, 80.85], [381.1, 217, 81.22], [392.1, 226, 81.88], [399.1, 231, 82.25], [408.1, 237, 82.67], [419.1, 242, 83.07], [430.1, 246, 83.51]];
  for (const [points, out] of [[pavement, false], [below, true]] as const) for (const [x, z, y] of points) {
    const { s } = path.nearest([x, z]), c = path.spot(s), off = Math.hypot(x - c.x, z - c.z);
    assert.equal(off > edgeAt(s), out, `${x}, ${z}: ${off.toFixed(2)} m from the middle, the edge at ${edgeAt(s).toFixed(2)}`);
    if (!out) assert.ok(Math.abs(y - surveyedGrade(s) - 0.22) < 0.35, `the pavement at ${x}, ${z} is measured at ${y}`);
  }
});

test('before the houses, where the street has no pavement of its own, this one reaches the kerb', () => {
  for (const detail of [0, 1, 2] as const) {
    const p = built(detail).get('stone')!.getAttribute('position');
    let near = Infinity, low = Infinity, high = -Infinity, from = Infinity, to = 0;
    for (let i = 0; i < p.count; i++) {
      const { s } = path.nearest([p.getX(i), p.getZ(i)]), c = path.spot(s);
      near = Math.min(near, Math.hypot(p.getX(i) - c.x, p.getZ(i) - c.z)); const y = p.getY(i) - surveyedGrade(s); low = Math.min(low, y); high = Math.max(high, y); from = Math.min(from, s); to = Math.max(to, s);
    }
    assert.ok(Math.abs(near - 3.41) < 0.05, `kerb ${near.toFixed(2)} m from the middle`);
    assert.ok(high - low > 0.2, 'its face goes down under the asphalt, 0.13 m lower'); assert.ok(from < 158 && to > 217, `kerb from ${from.toFixed(0)} to ${to.toFixed(0)}`);
  }
});

test('the lane before the doors stays open', () => {
  const row: P[] = [[400.1, 227.8], [405.1, 232.4], [413.8, 237.4], [422.4, 240.6], [428.8, 242.9], [435.2, 245.1], [440.7, 247], [444.8, 247.9]];
  for (const parts of [built(0), built(1), built(2)]) for (const [name, geometry] of parts) {
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) for (let k = 1; k < row.length; k++) {
      const [a, b] = [row[k - 1], row[k]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p.getX(i) - a[0]) * dx + (p.getZ(i) - a[1]) * dz) / (dx * dx + dz * dz)));
      assert.ok(Math.hypot(p.getX(i) - a[0] - t * dx, p.getZ(i) - a[1] - t * dz) > 1.7, `${name} comes to the wall of the row`);
    }
  }
});

test('the pavement is level with the street and its wall goes down into the lane', () => {
  for (const detail of [0, 1, 2] as const) {
    const parts = built(detail), paved = parts.get('marble')!.getAttribute('position'), wall = parts.get('rough')!.getAttribute('position');
    for (let i = 0; i < paved.count; i++) {
      const rise = paved.getY(i) - surveyedGrade(path.nearest([paved.getX(i), paved.getZ(i)]).s);
      assert.ok(rise > 0.15 && rise < 0.55, `pavement ${rise.toFixed(2)} m over the street`);
    }
    let low = Infinity;
    for (let i = 0; i < wall.count; i++) low = Math.min(low, wall.getY(i) - lane(wall.getX(i), wall.getZ(i)));
    assert.ok(low < -0.3, 'the wall ends in the land');
  }
});

// Ticket 1245: above the balustrade.
test('above the balustrade the edge lies between the level ground and the drop that the laser sees', () => {
  // metres along the street, the last level cell and the first one down
  for (const [s, flat, drop] of [[24, 10.5, 11.9], [28, 9.2, 11.3], [32, 9.3, 10.7], [60, 9.2, 10.6], [68, 8.6, 11.4], [84, 9.4, 11.5]]) assert.ok(edgeAt(s) > flat && edgeAt(s) <= drop, `${s} m: ${edgeAt(s).toFixed(2)}`);
});
test('the parapet stands on that edge from the gate to the balustrade, and there is ivy on its lower half', () => {
  for (const detail of [0, 1, 2] as const) for (const [name, from, to, high] of [['stoneOld', 14, 92.5, 0.55], ['hedge', 42, 92.5, 0.8]] as const) {
    const p = built(detail).get(name)!.getAttribute('position'); let a = Infinity, b = 0, top = 0;
    for (let i = 0; i < p.count; i++) {
      const { s } = path.nearest([p.getX(i), p.getZ(i)]), c = path.spot(s), off = Math.hypot(p.getX(i) - c.x, p.getZ(i) - c.z);
      assert.ok(off < edgeAt(s) + 0.3 && off > edgeAt(s) - 0.9, `${name} at ${s.toFixed(1)} m: ${off.toFixed(2)}`); a = Math.min(a, s); b = Math.max(b, s); top = Math.max(top, p.getY(i) - surveyedGrade(s));
    }
    assert.ok(Math.abs(a - from) < 1.5 && Math.abs(b - to) < 1.5, `${name} from ${a.toFixed(1)} to ${b.toFixed(1)}`); assert.ok(top > high + 0.1 && top < high + 0.6, `${name} ${top.toFixed(2)} m high`);
  }
});
test('the roadway is asphalt at the top and dark setts below', () => {
  const p = pavingOf(way, 2026); assert.equal(p.way, 'settsDark'); assert.deepEqual(p.first, { to: 43, way: 'asphalt' }); const was = pavingOf(way, 1960); assert.equal(was.way, 'asphalt'); assert.deepEqual(was.first, { to: 43, way: 'cobbles' }); /* portugal-866 and portugal-395 */
  const kit = new MeshKit(); buildWay(kit, way, lane, 0, 2026); const parts = kit.finish(), span = (name: string) => { const q = parts.get(name)!.getAttribute('position'), all = Array.from({ length: q.count }, (_, i) => path.nearest([q.getX(i), q.getZ(i)]).s); return [Math.min(...all), Math.max(...all)]; };
  assert.ok(Math.abs(span('asphalt')[1] - 43) < 0.1); assert.ok(Math.abs(span('settsDark')[0] - 43) < 0.1 && span('settsDark')[1] > 240);
});

test('nothing is drawn before there is a picture of it, nor on other streets', () => {
  for (const year of [1873, 1934, 1960]) assert.equal(built(0, year).size, 0);
  const kit = new MeshKit(); sousaWalk(kit, { ...way, id: 'rua-castro-matoso' }, lane, 0, 2026); assert.equal(kit.finish().size, 0);
});
test('the painted line ends with the asphalt; over the setts runs an unbroken line of pale stones', () => {
  const kit = new MeshKit(), flat: Ground = (x, z) => surveyedGrade(path.nearest([x, z]).s);
  buildWay(kit, way, flat, 0, 2026); const parts = kit.finish(), along = (name: string) => {
    const p = parts.get(name)?.getAttribute('position'), at: number[] = []; if (!p) return at;
    for (let i = 0; i < p.count; i += 3) { const k = [0, 1, 2].reduce<P>((m, j) => [m[0] + p.getX(i + j) / 3, m[1] + p.getZ(i + j) / 3], [0, 0]), { s, away } = path.nearest(k); if (away < 0.2) at.push(s); }
    return at.sort((a, b) => a - b);
  };
  const painted = along('white'), stones = along('setts');
  assert.ok(painted.length > 20 && painted.at(-1)! < 43, `paint up to ${painted.at(-1)?.toFixed(0)} m`);
  assert.ok(stones[0] >= 43 && stones[0] < 44.5 && stones.at(-1)! > path.length - 30, `stones from ${stones[0]?.toFixed(0)} to ${stones.at(-1)?.toFixed(0)} of ${path.length.toFixed(0)} m`);
  assert.ok(stones.slice(1).every((s, i) => s - stones[i] < 1.1), 'no gap');
});
