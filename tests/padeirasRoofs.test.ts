import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { padeirasPlot } from '../lib/town/padeirasRoofs.ts';

const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const house = (seed: number) => { const h = town.houses.find((x) => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const SEEDS = [1714308348, 842587245, 982863727, 1350428639, 775882863, 420165005, 341290778];

/** Height of the roof planes over a point, without dormers and stacks. */
function roofAt(h: House, x: number, z: number) {
  const { compound, parts } = h.lidar!, y = (o: readonly number[], [a, b, c]: readonly number[]) => a * (x - o[0]) + b * (z - o[1]) + c;
  if (compound) return Math.max(...compound.groups.map((g) => Math.min(...g.map((i) => y(h.outline![0], compound.slopes[i])))));
  const inside = (r: readonly (readonly number[])[]) => r.reduce((c, [a, b], i) => { const [p, q] = r[(i + r.length - 1) % r.length]; return (b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a ? !c : c; }, false);
  const part = parts!.find((p) => inside(p.ring));
  assert.ok(part, `no part over ${x}, ${z}`);
  return Math.min(...part.planes!.map((p) => y(part.ring[0], p)));
}

test('eight roofs by Rua das Padeiras lie on the laser survey', () => {
  // [seed, x, z, height of the DGT survey of 2024]
  const points: [number, number, number, number][] = [
    [1714308348, -396, -73, 34], [1714308348, -393, -65, 32.6],
    [842587245, -389.5, -61.5, 29.6], [842587245, -383.5, -61.5, 27.7],
    [982863727, -382.5, -45.5, 26.5], [982863727, -374, -46.5, 24.95], [982863727, -374, -42, 26.4],
    [1350428639, -387.5, -50.5, 24.4], [775882863, -349, -48, 37.6], [775882863, -356.5, -47, 35],
    [420165005, -349.5, -106.5, 31], [420165005, -355, -101, 35.4], [341290778, -358, -24.2, 31.5],
  ];
  for (const [seed, x, z, y] of points) assert.ok(Math.abs(roofAt(padeirasPlot(house(seed)), x, z) - y) < .45, `${seed} at ${x}, ${z}: ${roofAt(padeirasPlot(house(seed)), x, z).toFixed(2)} against ${y}`);
});

test('the fronts, outlines and storeys stay, a changed plot is left alone', () => {
  for (const seed of SEEDS) {
    const h = house(seed), done = padeirasPlot(h);
    assert.ok(done.lidar, `${seed}`);
    assert.deepEqual(done.outline, h.outline);
    assert.equal(done.floors, h.floors);
    const { profile: _, ...face } = h.front ?? {};
    assert.deepEqual(done.front ?? {}, face);
    const moved = { ...h, outline: h.outline!.map(([x, z]) => [x + 1, z] as [number, number]) };
    assert.equal(padeirasPlot(moved), moved);
  }
});
