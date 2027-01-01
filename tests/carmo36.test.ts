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
  '183 deck, lantern, terrace, gable': [[-552.5, -256.5, 36.1], [-547.5, -254.5, 37.8], [-562.5, -245.5, 32.5], [-553.5, -267.5, 36.8], [-534.5, -250.5, 38.6]],
  '400 ridge to the end, steps': [[-502.5, -354.5, 43.1], [-489.5, -345.5, 42.7], [-481.5, -356.5, 37.8], [-478.5, -351.5, 35], [-476.5, -349.5, 32.1]],
  '5692 one long slope': [[-434.5, -399.5, 34.5], [-432.5, -401.5, 32.9]],
  '5892 sheds': [[-440.5, -404.5, 24.3], [-436.5, -402.5, 23.4]],
};
const SEED: Record<string, number> = { 183: 1789405345, 400: 1034191088, 5692: 901889377, 5892: 1399545550 };

test('roofs of Rua do Carmo follow the laser on every level of detail', () => {
  for (const [name, spots] of Object.entries(SPOTS)) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit();
    buildHouse(kit, town.houses.find((h) => h.seed === SEED[name.split(' ')[0]])!, 2026, detail);
    for (const [x, z, y] of spots) { const got = over(kit, x, z); assert.ok(Math.abs(got - y) < .45, `${name}, detail ${detail}: ${x},${z} is ${got.toFixed(2)}, laser ${y}`); }
  }
});

test('6403 is an open yard behind a low street wall in 2026, a house before', () => {
  const plot = town.houses.find((h) => h.seed === 1315842126)!, [a, b, c, d] = plot.outline!;
  const yard = [a, b, c, d].reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]), at = (year: number, x: number, z: number, detail: 0 | 1 | 2) => {
    const kit = new MeshKit(); buildHouse(kit, plot, year, detail); return over(kit, x, z);
  };
  for (const detail of [0, 1, 2] as const) {
    assert.ok(at(2026, yard[0], yard[1], detail) < plot.floor + .5, `detail ${detail}: something stands in the yard`);
    const [x, z] = [(a[0] + b[0]) / 2 - .14, (a[1] + b[1]) / 2 - .14], top = at(2026, x, z, detail);
    assert.ok(Math.abs(top - 22.4) < .3, `detail ${detail}: the street wall ends at ${top.toFixed(2)}`);
  }
  assert.ok(at(1934, yard[0], yard[1], 1) > plot.floor + 6, 'the old house is gone from 1934 too');
});
