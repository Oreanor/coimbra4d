import test from 'node:test';
import assert from 'node:assert/strict';
import { Ray, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import { COURT, cityHall, DECK, MIDDLE, PARAPET, SHAFTS, WHOLE } from '../lib/town/monuments/townHall.ts';

const C = (MIDDLE[0] + MIDDLE[2]) / 2;
const it = { id: 'town-hall', size: [48.2, 33.7, 21.5] } as unknown as Parameters<typeof cityHall>[1];
/** The highest thing over a point. */
function over(detail: 0 | 1 | 2) {
  const kit = new MeshKit(); cityHall(kit, it, () => -0.1, detail, 1934);
  const tris = [...kit.finish().values()].map((g) => g.getAttribute('position'));
  return (x: number, z: number) => {
    let top = -Infinity;
    for (const p of tris) for (let i = 0; i < p.count; i += 3) {
      const X = [0, 1, 2].map((j) => p.getX(i + j)), Z = [0, 1, 2].map((j) => p.getZ(i + j)), d = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]);
      if (Math.abs(d) < 1e-9) continue;
      const a = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / d, b = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / d;
      if (a >= 0 && b >= 0 && a + b <= 1) top = Math.max(top, a * p.getY(i) + b * p.getY(i + 1) + (1 - a - b) * p.getY(i + 2));
    }
    return top;
  };
}

test('the town hall keeps the heights of the survey of 2024', () => {
  for (const detail of [0, 1, 2] as const) {
    const at = over(detail);
    for (const [x, z, y] of [[-14.5, -5.5, 16.6], [14.5, -5.5, 16.6], [-14.5, -13.5, 13.95], [14.5, -13.5, 13.95], [-14.5, -22.5, 16.55], [-17.5, -31.5, 16.7], [13.5, -19, 15.5], [13.5, -30, 15.4], [-0.5, -8.5, 22.7], [-0.5, -13.5, 22.7], [-1.1, -19.8, 25.4]])
      assert.ok(Math.abs(at(x, z) - y) < 0.45, `detail ${detail} at ${x}, ${z}: ${at(x, z).toFixed(2)} for ${y}`);
  }
});

test('its court and both shafts lie open', () => {
  for (const detail of [0, 1, 2] as const) {
    const at = over(detail);
    for (const b of [COURT, ...SHAFTS]) assert.ok(at((b[0] + b[2]) / 2 + 0.05, (b[1] + b[3]) / 2 + 0.05) < DECK - 6, `detail ${detail}: ${b}`);
  }
});

test('the middle stands half as high again as the wings, and runs far back', () => {
  assert.ok(PARAPET / DECK > 1.45 && MIDDLE[3] - MIDDLE[1] > 26 && MIDDLE[3] > WHOLE[3]);
});

/** How far out the wall stands at a height: the first thing a line from outside meets. */
function met(year: number, from: [number, number, number], way: [number, number, number], detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit(); cityHall(kit, it, () => 0, detail, year); const o = new Vector3(...from), d = new Vector3(...way); let best = Infinity, of = '';
  const ray = new Ray(o, d), hit = new Vector3();
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'), v = [0, 1, 2].map(() => new Vector3()); for (let i = 0; i < p.count; i += 3) { v.forEach((q, j) => q.fromBufferAttribute(p, i + j)); if (ray.intersectTriangle(v[0], v[1], v[2], false, hit) && hit.distanceTo(o) < best) { best = hit.distanceTo(o); of = name; } } }
  return { far: best, of };
}

test('three doors open at the pavement, and the wall between them is stone', () => {
  for (const year of [1934, 2026]) {
    for (const u of [-3.65, 0, 3.65]) assert.equal(met(year, [C + u + 0.3, 0.5, 20], [0, 0, -1]).of, 'door', `${year}, door at ${u}`);
    for (const u of [-1.825, 1.825]) assert.equal(met(year, [C + u, 2.2, 20], [0, 0, -1]).of, 'stone', `${year}, pier at ${u}`);
  }
});

test('the corner to the lane is round, the arms stand over the middle at every distance', () => {
  const [x, , , z] = WHOLE, s = Math.SQRT1_2, corner = met(2026, [x - 5 * s, 5, z + 5 * s], [s, 0, -s]).far - 5;
  assert.ok(corner > 0.2 && corner < 0.6, `the corner is cut back ${corner.toFixed(2)} m`);
  for (const detail of [0, 1, 2] as const) assert.ok(met(2026, [C, PARAPET + 1.6, 20], [0, 0, -1], detail).far < 21, `detail ${detail}: the arms`);
});
