import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import type { Monument, P } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { POST_COURT, POST_FLOOR, POST_SIDES, POST_STAIR, POST_WALLS } from '../lib/town/monuments/postOffice.ts';
import { Solids } from '../lib/town/solids.ts';
import * as THREE from 'three';

const it = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as (Monument & { floor: number })[]).find((m) => m.id === 'correios')!;
const flat = () => 27.5 - POST_FLOOR;
type Face = { m: string; p: number[][] };
const faces = (detail: 0 | 1 | 2): Face[] => {
  const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, flat, detail, 2026);
  return [...kit.parts].flatMap(([m, l]) => Array.from({ length: l.length / 18 }, (_, i) => ({ m, p: [0, 6, 12].map((k) => l.slice(i * 18 + k, i * 18 + k + 3)) })));
};
/** The first face on the straight way from a point, and how far it is. */
function first(list: readonly Face[], from: readonly number[], d: readonly number[]) {
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let best: { m: string; t: number } | undefined;
  for (const { m, p: [a, b, c] } of list) {
    const e = b.map((v, i) => v - a[i]), f = c.map((v, i) => v - a[i]), p = cross([...d], f), det = dot(e, p); if (Math.abs(det) < 1e-9) continue;
    const s = from.map((v, i) => v - a[i]), u = dot(s, p) / det, q = cross(s, e), w = dot(d, q) / det, t = dot(f, q) / det;
    if (u >= -1e-6 && w >= -1e-6 && u + w <= 1 + 1e-6 && t > 0 && (!best || t < best.t)) best = { m, t };
  }
  return best;
}

test('the post office stands from 1939 on, within its outline on the map', () => {
  assert.equal(it.from, 1939); assert.equal(it.to, undefined);
  const place = frameOf(it.at, it.turn, it.floor), ring = it.outline!;
  for (const [x, z] of POST_WALLS) {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(place);
    const off = Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p.x - a[0]) * d[0] + (p.z - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(p.x - a[0] - d[0] * t, p.z - a[1] - d[1] * t); }));
    // (the map draws it along the cornice, which hangs 0.7 m over)
    assert.ok(off < 0.7, `${x}, ${z}: ${off.toFixed(2)} m off the outline`);
  }
});

test('its windows are where the street views have them, at every level of detail', () => {
  // from the outside: north wing of the front, Avenida, the Manga, the lane, south wing of the front
  assert.deepEqual(POST_SIDES.map((s) => s.bays.length), [3, 6, 13, 8, 3]);
  for (const detail of [0, 1, 2] as const) {
    const list = faces(detail);
    for (const [n, s] of POST_SIDES.entries()) {
      const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), e: P = [(s.b[0] - s.a[0]) / l, (s.b[1] - s.a[1]) / l], out: P = [-e[1], e[0]];
      for (const [i, b] of s.bays.entries()) for (const [y, m] of [[37.1, 'glass'], ...(b.blind ? [] : [[32.2, 'glass']])] as [number, string][]) {
        // a pane beside the bars: a little off the middle of a light
        const u = b.u + (b.lights === 2 || b.tall ? b.w * 0.42 : 0.12), hit = first(list, [s.a[0] + e[0] * u + out[0] * 3, y + 0.03 - POST_FLOOR, s.a[1] + e[1] * u + out[1] * 3], [-out[0], 0, -out[1]]);
        assert.equal(hit?.m, m, `level ${detail}, wall ${n}, bay ${i + 1}, ${y}`);
        if (detail < 2) assert.ok(hit!.t > 3.3, 'the window lies back in its bay');
      }
    }
    for (const x of [-2.6, 0.2, 3]) for (const y of [31.2, 36.5]) assert.equal(first(list, [x, y - POST_FLOOR, 8], [0, 0, -1])?.m, detail === 2 && y < 33 ? 'dark' : 'glass', `level ${detail}, middle ${x}, ${y}`);
  }
});

test('its roofs lie where the laser of 2024 has them', () => {
  const [x0, z0, x1, z1] = POST_COURT, list = faces(0), top = (x: number, z: number) => 60 - first(list, [x, 60 - POST_FLOOR, z], [0, -1, 0])!.t;
  for (const [x, z, h] of [[-15, -8, 41], [16, -8, 41], [-22, -26, 41], [0, -25, 41], [0, -1.5, 45], [0, -9, 44.1], [-15, -20, 45.5], [-9, -10, 44.4], [10, -16, 43.7]]) assert.ok(Math.abs(top(x, z) - h) < 0.35, `${x}, ${z}: ${top(x, z).toFixed(2)}, the laser has ${h}`);
  assert.ok(Math.abs(top((x0 + x1) / 2, (z0 + z1) / 2) - 37.1) < 0.4, 'the glass over the hall lies four metres down in its court');
});

test('one walks up the steps to the doors and not through the blocks beside them', () => {
  const solids = new Solids({ houses: [], monuments: [it], walls: [], year: 2026 }), place = frameOf(it.at, it.turn, 0), at = (x: number, z: number) => { const p = new THREE.Vector3(x, 0, z).applyMatrix4(place); return [p.x, p.z] as const; };
  const y = (x: number, z: number) => solids.raisedFloor(...at(x, z), 27.5) ?? 27.5;
  let before = y(0, 5.2); assert.ok(before < 27.8);
  for (let z = 4.9; z > 0.2; z -= 0.2) { const now = y(2, z); assert.ok(now >= before - 0.02 && now - before < 0.35, `${z.toFixed(1)}: ${before} -> ${now}`); before = now; }
  assert.ok(Math.abs(before - POST_STAIR.up) < 0.05);
  const shut = (x: number, z: number, h: number) => solids.blocked(toLngLat(...at(x, z)), h + 1.7, () => 27.5);
  assert.equal(shut(2, 3, 28.4), false); assert.ok(shut(6.2, 3, 27.5) && shut(-6.2, 3, 27.5), 'the blocks'); assert.ok(shut(0, -4, 29.5), 'the house itself');
});
