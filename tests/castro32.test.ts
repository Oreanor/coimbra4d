import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildHouse } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';

const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] };
/** Highest surface over a point. */
const over = (kit: MeshKit, x: number, z: number) => {
  let top = -1;
  for (const a of kit.parts.values()) for (let i = 0; i < a.length; i += 18) {
    const [p, q, r] = [0, 6, 12].map((k) => [a[i + k], a[i + k + 1], a[i + k + 2]]), det = (q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]);
    if (Math.abs(det) < 1e-8) continue;
    const s = ((x - p[0]) * (r[2] - p[2]) - (z - p[2]) * (r[0] - p[0])) / det, t = ((q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0])) / det;
    if (s >= 0 && t >= 0 && s + t <= 1) top = Math.max(top, p[1] + s * (q[1] - p[1]) + t * (r[1] - p[1]));
  }
  return top;
};
// DGT laser 2024: points of the roofs, [x, z, height].
const SPOTS: Record<string, [number, number, number][]> = {
  822372739: [[-516.5, -316.5, 24.7], [-513.5, -314.5, 24.8], [-524.5, -323.5, 25.7], [-507.5, -320.5, 24.3]],
  1498204940: [[-513.5, -367.5, 42.0], [-512.5, -355.5, 40.4], [-508.5, -360.5, 43.5]],
  114238231: [[-549.5, -352.5, 44.3], [-556.5, -361.5, 41.1]],
  358963667: [[-565.5, -364.5, 44.2]],
  1603355157: [[-539.5, -334.5, 40.8], [-531.5, -337.5, 40.7]],
  1946408925: [[-547.5, -384.5, 28.3]],
  1758399542: [[-485.5, -325.5, 22.6]],
  784916757: [[-482.5, -321.5, 23.3]],
  1533739843: [[-547.5, -328.5, 23.3], [-552.5, -324.5, 21.6]],
};

test('roofs of Rua de Simões de Castro follow the laser on every level of detail', () => {
  for (const [seed, spots] of Object.entries(SPOTS)) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit();
    buildHouse(kit, town.houses.find((h) => h.seed === Number(seed))!, 2026, detail);
    for (const [x, z, y] of spots) { const got = over(kit, x, z); assert.ok(Math.abs(got - y) < .45, `${seed}, detail ${detail}: ${x},${z} is ${got.toFixed(2)}, laser ${y}`); }
  }
});
