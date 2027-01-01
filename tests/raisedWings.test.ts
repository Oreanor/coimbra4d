import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildHouse } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';

type V = [number, number, number];
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] };
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Is there any surface on the way from `from` to `to`? */
const met = (kit: MeshKit, from: V, to: V) => {
  const d = sub(to, from);
  for (const a of kit.parts.values()) for (let i = 0; i < a.length; i += 18) {
    const [p, q, r] = [0, 6, 12].map((k): V => [a[i + k], a[i + k + 1], a[i + k + 2]]), e = sub(q, p), f = sub(r, p), h = cross(d, f), det = dot(e, h);
    if (Math.abs(det) < 1e-9) continue;
    const s = sub(from, p), u = dot(s, h) / det, g = cross(s, e), v = dot(d, g) / det, t = dot(f, g) / det;
    if (u >= 0 && v >= 0 && u + v <= 1 && t >= 0 && t <= 1) return true;
  }
  return false;
};
// The wing on the street that stands above the common eaves: house, place along its first edge, eaves of the wing.
const WINGS: [string, number, number, number][] = [
  ['7696', 1746274510, .85, 49.74], ['5841', 1070902167, .15, 47.61], ['2961', 1379394395, .8, 28.2], ['2636', 492608036, .12, 26.15],
  ['5892 high shed', 1399545550, .25, 24.4], ['5892 low shed', 1399545550, .8, 23.4],
];

test('the wall of a raised wing goes up to its own roof', () => {
  for (const [name, seed, along, eaves] of WINGS) for (const detail of [0, 1, 2] as const) {
    const house = town.houses.find((h) => h.seed === seed)!, kit = new MeshKit();
    buildHouse(kit, house, 2026, detail);
    const [a, b] = house.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const x = a[0] + (b[0] - a[0]) * along, z = a[1] + (b[1] - a[1]) * along;
    for (const under of [.12, .5]) assert.ok(met(kit, [x + n[0] * .6, eaves - under, z + n[1] * .6], [x - n[0] * .6, eaves - under, z - n[1] * .6]),
      `${name}, detail ${detail}: no wall ${under} m under the eaves`);
  }
});
