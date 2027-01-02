import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

type Plot = { ring: [number, number][]; floors: number; front: House['front']; sure: boolean; m: number[] };
const plots = todayOutlines() as Plot[];
/** The plot whose street front begins at a corner. */
const plot = (x: number, z: number) => plots.find((p) => p.ring[0][0] === x && p.ring[0][1] === z)!;
const house = (p: Plot, floor: number): House => {
  const [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: 7, built: 1960, w: l, d: 10, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor, foot: floor - 1, front: p.front } as unknown as House;
};
const area = (r: number[][]) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

test('two blue houses fill the gap of the row in Rua Cano dos Amores, wall to wall', () => {
  const row = [plot(-743.7, 932.9), plot(-749.6, 934.2), plot(-756.2, 935.4), plot(-762.5, 936.6), plot(-768.8, 937.7)];
  assert.ok(row.every((p) => p?.sure && p.floors === 2));
  for (let i = 1; i < row.length; i++) {
    assert.deepEqual(row[i].ring[0], row[i - 1].ring[1], `front corner ${i}`);
    assert.deepEqual(row[i].ring[3], row[i - 1].ring[2], `rear corner ${i}`);
  }
  for (const p of [row[2], row[3]]) assert.equal(p.front!.wall, 'limeSky');
});

test('the two blue houses keep their porches above the high jamb and the short upper window', () => {
  for (const [seed, x, z] of [[56628047, -756.2, 935.4], [1285505960, -762.5, 936.6]]) {
    const h = { ...house(plot(x, z), 22.4), seed, land: [.1, .4, .4, .1] };
    const [ground, upper] = openings(new MeshKit(), h, 2026)[0].floors;
    assert.deepEqual([ground.length, upper.length], [2, 2]);
    const porch = ground.find(o => o.pane === 'dark')!;
    assert.ok(porch.y0 > .36 && porch.y1 - porch.y0 > 2.4 && porch.recess === 2.4);
    const short = upper.find(o => o.u > 0)!;
    assert.ok(short.half * 2 > short.y1 - short.y0);
    const kit = new MeshKit();
    buildHouse(kit, h, 2026, 0);
    const sky = kit.finish().get('limeSky')!.getAttribute('position');
    const [a, b] = h.outline!, span = Math.hypot(b[0] - x, b[1] - z);
    let cheek = false;
    for (let i = 0; i < sky.count; i++) {
      const depth = ((sky.getZ(i) - z) * (b[0] - a[0]) - (sky.getX(i) - x) * (b[1] - a[1])) / span;
      if (depth > .7 && depth < .8 && sky.getY(i) > 26) cheek = true;
    }
    assert.ok(cheek);
  }
});

test('no. 300 is two stair houses that together keep its old footprint', () => {
  const west = plot(-843.5, 933.3), east = plot(-819.6, 927.8), whole = [[-808, 906.4], [-818.5, 908.2], [-817.6, 912.3], [-835.8, 916], [-836.3, 913.3], [-847.2, 915.1], [-843.5, 933.3], [-804.3, 924.2]];
  assert.ok(Math.abs(area(west.ring) + area(east.ring) - area(whole)) < 1.5);
  assert.ok(west.front!.profile!.eaves! - east.front!.profile!.eaves! > 1);
  for (const [p, floor, wall] of [[west, 29.4, 1], [east, 27.7, 5]] as const) {
    const all = openings(new MeshKit(), house(p, floor), 2026);
    assert.ok(all[0].floors.slice(1).every((f) => f.length >= 2), 'street');
    assert.equal(all[wall]?.floors.flat().length ?? 0, 0, 'no windows between the two');
  }
});

test('the east roof of no. 300 keeps the low white cap and its stacks above the original slopes', () => {
  const east = plot(-819.6, 927.8), roof = east.front!.profile!.measured!.roof;
  assert.equal(roof.panels?.length, 10);
  assert.equal(roof.caps?.filter(c => c.chimney).length, 4);
  const kit = new MeshKit();
  buildHouse(kit, house(east, 27.7), 2026, 0);
  const tops = new Set<number>();
  for (const g of kit.finish().values()) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) tops.add(Math.round(100 * p.getY(i)));
  }
  for (const height of [4555, 4470, 4600, 4570, 4645]) assert.ok(tops.has(height), String(height));
});

test('the western stair of no. 300 keeps its garage and its door where the land of the model lies a metre lower', () => {
  const ground = (() => 28.3) as unknown as Parameters<typeof openings>[3];
  const doors = openings(new MeshKit(), house(plot(-843.5, 933.3), 29.4), 2026, ground)[0].floors[0].filter((o) => o.raisedEntry || o.pane === 'door');
  assert.equal(doors.length, 2); assert.ok(doors.every((o) => o.y0 < .1 && o.y1 > 2.2));
});

test('the corner house and its neighbour have the openings seen on each wall and build at every distance', () => {
  const corner = openings(new MeshKit(), house(plot(-761.5, 924.2), 21.99), 2026);
  assert.deepEqual(corner[0].floors.map((f) => f.length), [5, 3]);
  assert.deepEqual(corner[1].floors.map((f) => f.length), [4, 4]);
  assert.deepEqual(openings(new MeshKit(), house(plot(-749.6, 910.1), 21.94), 2026)[0].floors.map((f) => f.length), [4, 3]);
  for (const [x, z] of [[-761.5, 924.2], [-749.6, 910.1], [-792.6, 929.2], [-843.5, 933.3], [-819.6, 927.8]]) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, house(plot(x, z), 22), 2026, detail);
    for (const g of kit.finish().values()) assert.ok(Array.from(g.getAttribute('position').array).every(Number.isFinite), `${x}, detail ${detail}`);
  }
});
