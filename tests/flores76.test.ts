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
  1687904243: [[-31.5, -121.5, 104.2], [-27.5, -117.5, 102.0]],
  409747940: [[-34.5, -119.5, 103.4], [-30.5, -114.5, 103.2]],
  247671142: [[-36.5, -115.5, 102.5], [-34.5, -113.5, 103.5]],
  1474665188: [[-6.5, -147.5, 100.7], [-4.5, -143.5, 99.3]],
  149140567: [[-12.5, -145.5, 101.4], [-13.5, -142.5, 100.9]],
  30408455: [[-27.5, -152.5, 96.7]],
  1652209041: [[-18.5, -115.5, 97.3]],
  1320225180: [[-24.5, -124.5, 101.5], [-30.5, -127.5, 97.4]],
};

test('roofs of Rua das Flores follow the laser on every level of detail', () => {
  for (const [seed, spots] of Object.entries(SPOTS)) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit();
    buildHouse(kit, town.houses.find((h) => h.seed === Number(seed))!, 2026, detail);
    for (const [x, z, y] of spots) { const got = over(kit, x, z); assert.ok(Math.abs(got - y) < .45, `${seed}, detail ${detail}: ${x},${z} is ${got.toFixed(2)}, laser ${y}`); }
  }
});
