import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { cabidoPlot } from '../lib/town/cabidoPlots.ts';
import { unpack } from '../lib/town/unpack.ts';
import { holes } from './solid.ts';

const town = await unpack(readFileSync(new URL('../public/today/town.json.gz', import.meta.url)));
const house = (seed: number) => town.houses.find(h => h.seed === seed)!;
/** The highest surface over a point. */
function tops(seed: number) {
  const kit = new MeshKit(); buildHouse(kit, house(seed), 2026, 0);
  const all = [...kit.parts.values()];
  return (x: number, z: number) => {
    let y = -Infinity;
    for (const a of all) for (let i = 0; i < a.length; i += 18) {
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = [0, 1, 2, 6, 7, 8, 12, 13, 14].map(k => a[i + k]);
      const d = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
      if (Math.abs(d) < 1e-8) continue;
      const s = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / d, t = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / d;
      if (s >= 0 && t >= 0 && s + t <= 1) y = Math.max(y, ay + s * (by - ay) + t * (cy - ay));
    }
    return y;
  };
}

// [seed, [x, z, height in LO-174361 / LO-175361]]
for (const [no, seed, points] of [
  [2776, 2036896486, [[-125.5, 7.5, 75.9], [-121.5, -1.5, 79.5], [-117.5, -.5, 78.2], [-122.5, -4.5, 78.4]]],
  [2284, 1326242341, [[-64.5, -4.5, 86.2], [-67.5, -4.5, 85.6], [-62.5, 1.5, 82.5], [-74.5, 1.5, 80.4], [-75.5, 4.5, 77.7], [-58.5, -3.5, 82.8]]],
  [5862, 79127729, [[-38.5, -22.5, 88.4], [-38.5, -27.5, 89.5], [-37.5, -30.5, 87.7]]],
] as const) test(`Cabido ${no} has its roofs, terraces and upper floor at the heights of the survey`, () => {
  const top = tops(seed);
  for (const [x, z, h] of points) assert.ok(Math.abs(top(x, z) - h) < .35, `${x} ${z}: ${top(x, z)}`);
});

test('Cabido 33-35 has the doors and windows of its photograph, the café house four rows up to the parapet', () => {
  assert.deepEqual(openings(new MeshKit(), house(79127729), 2026)[0].floors.map(r => r.length), [2, 1, 2]);
  const [front, side] = openings(new MeshKit(), house(2036896486), 2026);
  // Street View, June 2026 and June 2020: two bays on the square, five on the street, the row of balconies over the first windows.
  assert.deepEqual(front.floors.map(r => r.length), [2, 2, 2, 2]);
  assert.deepEqual(side.floors.map(r => r.length), [5, 5, 5, 5]);
  assert.ok(front.levels[3] + 61.36 > 72.5);
});

test('The refined plots stay as they are when applied twice', () => {
  for (const seed of [2036896486, 1326242341, 79127729, 2012729808]) {
    const once = cabidoPlot(house(seed));
    assert.notDeepEqual(once, house(seed));
    assert.deepEqual(cabidoPlot(once), once);
  }
});

test('The plots split into several roofs are closed at every detail', () => {
  for (const seed of [2036896486, 1326242341, 79127729]) for (const detail of [0, 1, 2] as const) {
    const h = house(seed), kit = new MeshKit(), all: number[] = []; buildHouse(kit, h, 2026, detail);
    for (const a of kit.parts.values()) for (let i = 0; i < a.length; i += 6) all.push(a[i] - h.at[0], a[i + 1] - h.floor, a[i + 2] - h.at[1]);
    for (const dir of [[0, 1, .001], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [1, .5, 1], [-1, .5, 1], [1, .5, -1], [-1, .5, -1]]) {
      const open = holes(all, dir, .2);
      assert.ok(open < .004, `${seed} detail ${detail} from ${dir}: ${open.toFixed(4)}`);
    }
  }
});
