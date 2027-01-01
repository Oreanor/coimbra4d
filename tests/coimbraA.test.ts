import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { station } from '../lib/town/monuments/modernTown.ts';
import { PALETTE } from '../lib/town/palette.ts';

const records: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const it = records.find(m => m.id === 'station')!;
function build(detail: Detail, year = 2026) {
  const kit = new MeshKit();
  station(kit, it, () => 0, detail, year);
  return kit.finish();
}

function first(kit: ReturnType<typeof build>, start: Vector3, direction: Vector3) {
  const ray = new Ray(start, direction);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3();
  let distance = Infinity, material = '';
  for (const [name, geometry] of kit) {
    const data = geometry.getAttribute('position');
    for (let i = 0; i < data.count; i += 3) {
      if (!ray.intersectTriangle(a.fromBufferAttribute(data, i), b.fromBufferAttribute(data, i + 1), c.fromBufferAttribute(data, i + 2), false, hit)) continue;
      const d = hit.distanceTo(start);
      if (d < distance) { distance = d; material = name; }
    }
  }
  return { material, distance };
}

test('Coimbra-A keeps the two unequal wings and the open platform well at all distances', () => {
  for (const detail of [0, 1, 2] as const) {
    const kit = build(detail);
    let triangles = 0;
    for (const [name, geometry] of kit) {
      assert.ok(PALETTE[name], name);
      const data = geometry.getAttribute('position');
      assert.ok(data.array.every(Number.isFinite));
      triangles += data.count / 3;
    }
    assert.ok(triangles <= [15000, 3000, 300][detail], String(triangles));
    const roof = (x: number, z: number) => first(kit, new Vector3(x, 30, z), new Vector3(0, -1, 0));
    assert.equal(roof(15, -43).material, 'tile');
    assert.equal(roof(-15, -43).material, 'lead');
    assert.equal(roof(-15, -27).material, 'tile');
    assert.equal(roof(0, -26).distance, Infinity);
    assert.equal(roof(0, -12).material, 'lead');
    // Both platform canopies continue beyond the building, with open tracks between.
    for (const z of [-55, -85, -112]) {
      assert.equal(roof(-12, z).material, 'lead');
      assert.equal(roof(6, z).material, 'lead');
      assert.equal(roof(0, z).distance, Infinity);
      assert.ok(roof(-12, z).distance < roof(-8, z).distance);
    }
    assert.equal(roof(-12, -117).distance, Infinity);
    assert.equal(roof(6, -115).distance, Infinity);
  }
});

test('Coimbra-A has three clear openings in each curved corner and three in the entrance', () => {
  const kit = build(0);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const a = (i + 0.5) * Math.PI / 6;
    const facing = new Vector3(side * Math.cos(a), 0, Math.sin(a));
    const start = new Vector3(side < 0 ? -13.1 : 13.9, 4.3, -5.38).addScaledVector(facing, 8);
    const hit = first(kit, start, facing.negate());
    assert.equal(hit.material, 'glass', String(side) + '/' + i);
  }
  for (const x of [-11 / 3, 0, 11 / 3]) {
    const hit = first(kit, new Vector3(x + 0.65, 3.05, 9), new Vector3(0, 0, -1));
    assert.equal(hit.material, 'glass');
  }
});

test('Coimbra-A of 1934 is already the building of the 1933 bulletin, with the roof over its baggage gallery', () => {
  for (const year of [1934, 2026]) {
    const kit = build(0, year), roof = (x: number, z: number) => 30 - first(kit, new Vector3(x, 30, z), new Vector3(0, -1, 0)).distance;
    assert.ok(Math.abs(roof(22, -30.3) - (year === 1934 ? 4.24 : 1)) < 0.1, `${year}: ${roof(22, -30.3)}`);
  }
});

// CP bulletin of 1933, pp. 224-225: eleven steps, 1.9 m from the avenue to the floor and 2.3 m from the Largo das Ameias.
test('before the bridge of 1954 the street lay lower and eleven steps of a like height led up from it', () => {
  for (const [year, front, side] of [[1934, 1.9, 2.3], [2026, 1, 1.9]] as const) {
    const kit = build(0, year), top = (x: number, z: number) => 4 - first(kit, new Vector3(x, 4, z), new Vector3(0, -1, 0)).distance; // (from under the canopies)
    const flight = new Set<string>();
    for (let z = 4; z < 8.75; z += 0.05) { const y = top(0.35, z); if (Number.isFinite(y)) flight.add(y.toFixed(2)); }
    assert.equal(flight.size, 11, `${year}: ${[...flight]}`);
    const heights = [...flight].map(Number), rise = front / 11;
    assert.ok(Math.abs(Math.max(...heights) - 1) < 0.01 && Math.abs(Math.min(...heights) - (1 - front + rise)) < 0.01, `${year}: ${heights}`);
    // the flight to the baggage gallery ends one step over its street
    assert.ok(Math.abs(top(22, -14.1) - (1 - side + side / 15)) < 0.02, `${year}: ${top(22, -14.1)}`);
  }
});

test('its roofs lie behind parapets of one height, as the laser survey has them', () => {
  const kit = build(0), roof = (x: number, z: number) => 30 - first(kit, new Vector3(x, 30, z), new Vector3(0, -1, 0)).distance;
  const drum = (side: number, q: number): [number, number] => [(side < 0 ? -13.1 : 13.9) + side * q * Math.cos(0.8), -5.38 + q * Math.sin(0.8)];
  for (const p of [[-18.75, -25], [19.05, -15], [15, -49.55], [20.75, -26], drum(-1, 5), drum(1, 5)]) assert.ok(Math.abs(roof(p[0], p[1]) - 10.65) < 0.02, `${p}: ${roof(p[0], p[1])}`);
  for (const [p, y] of [[[-14.9, -25], 11.9], [[14.9, -43], 11.9], [[15.7, -30], 12.3], [[-13.2, -5.4], 11.6], [[0.35, -3.2], 12.9]] as const) assert.ok(Math.abs(roof(p[0], p[1]) - y) < 0.35, `${p}: ${roof(p[0], p[1])}`);
  // the obelisks by the clock stand clear of its gable
  for (const x of [-1.75, 2.45]) assert.ok(roof(x, 1.95) > 15, String(roof(x, 1.95)));
});
