import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { largoSePlot } from '../lib/town/largoSe180.ts';
import { unpack } from '../lib/town/unpack.ts';

const town = await unpack(readFileSync(new URL('../public/today/town.json.gz', import.meta.url)));
const house = (seed: number) => town.houses.find(h => h.seed === seed)!;
/** The highest surface over a point. */
function top(seed: number, x: number, z: number) {
  const kit = new MeshKit(); buildHouse(kit, house(seed), 2026, 0);
  let y = -Infinity;
  for (const a of kit.parts.values()) for (let i = 0; i < a.length; i += 18) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = [0, 1, 2, 6, 7, 8, 12, 13, 14].map(k => a[i + k]);
    const d = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (Math.abs(d) < 1e-8) continue;
    const s = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / d, t = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / d;
    if (s >= 0 && t >= 0 && s + t <= 1) y = Math.max(y, ay + s * (by - ay) + t * (cy - ay));
  }
  return y;
}

test('No 944 has its four roofs at the heights of the survey, the court open between them', () => {
  // [x, z, height] in LO-174361: lane side, square, wing behind the court, back corner
  for (const [x, z, h] of [[-143.5, -5.5, 72.4], [-132.5, -3.5, 75.1], [-134.5, -10.5, 73.2], [-142.5, -10.5, 70], [-149.5, -11.5, 69]])
    assert.ok(Math.abs(top(215731754, x, z) - h) < .35, `${x} ${z}: ${top(215731754, x, z)}`);
  assert.ok(top(215731754, -137, -6.5) < 63);
});

test('No 944 keeps its whole elevation of four bays on the square, in one wall', () => {
  const front = openings(new MeshKit(), house(215731754), 2026)[0];
  assert.deepEqual(front.floors.map(row => row.length), [4, 4, 4]); // CMC inventory of 2006
  assert.equal(largoSePlot(house(215731754)).lidar!.parts!.filter(p => p.edges.includes(0)).length, 1);
});

test('The walls of no 1005 end under its tiles, and no 4211 has two stacks', () => {
  assert.ok(largoSePlot(house(1094881539)).lidar!.eaves < 79.3);
  assert.equal(largoSePlot(house(913364332)).lidar!.compound!.caps!.length, 2);
});
