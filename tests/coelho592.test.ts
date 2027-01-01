import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { AXES } from '../lib/town/coelho592Walls.ts';
import { coelhoCuts } from '../lib/town/coelhoYard.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Rua Coelho da Rocha, second part, ticket 592: the western row.
type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number] };
const plots = todayOutlines() as Plot[];
const FLOOR: Record<number, number> = { 4932: 58.28, 5164: 58.94, 4990: 59.83, 4752: 60.01, 5003: 60.69, 5094: 61.36, 4058: 62.12, 3972: 63.1 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1950, w: l, d: 12, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FLOOR[no], foot: FLOOR[no] - .3, front: p.front } as unknown as House;
};
/** The left corner of the front and a point `u` along it and `v` into the house. */
const FRONT: Record<number, [[number, number], [number, number]]> = { 4932: [[-1290, 459.5], [-1287.7, 453.6]], 5164: [[-1291.8, 465.4], [-1290, 459.5]], 4990: [[-1295.5, 477.7], [-1293.7, 471.8]], 4752: [[-1297.3, 484.1], [-1295.5, 477.7]],
  5003: [[-1301, 496], [-1299.6, 490]], 5094: [[-1303.2, 501.9], [-1301, 496]], 4058: [[-1307.8, 516], [-1305.5, 508.7]], 3972: [[-1310.1, 522.9], [-1307.8, 516]] };
const place = (no: number, u: number, v: number) => { const [a, b] = FRONT[no], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * u + z * v, a[1] + z * u - x * v] as const; };
/** The highest surface drawn over a place. */
const top = (no: number, x: number, z: number) => {
  const kit = new MeshKit(); buildHouse(kit, house(no), 2026, 1); let high = -Infinity;
  for (const g of kit.finish().values()) { const t = g.getAttribute('position'), n = g.index?.count ?? t.count, at = (i: number) => g.index?.getX(i) ?? i;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => at(i + k)).map((k) => [t.getX(k), t.getZ(k), t.getY(k)]), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-4) continue;
      const v = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / area, w = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / area;
      if (v >= 0 && w >= 0 && v + w <= 1) high = Math.max(high, a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2]));
    } }
  return high;
};

test('eight houses stand behind their gardens: the laser of 2024 meets open ground there', () => {
  for (const no of Object.keys(FRONT).map(Number)) { const [x, z] = place(no, 2.2, -1.25), y = top(no, x, z); assert.ok(y < FLOOR[no] + 7.2 && y < 67, `no. ${no}: ${y.toFixed(2)}`); }
});

test('the roofs stand as high as the laser has them', () => {
  for (const [no, u, v, high] of [[4932, 2, 5.5, 68.6], [5164, 4, 5.5, 68.6], [4990, 2, 7, 70.9], [4752, 4, 6.5, 70.7], [5003, 3, 6.5, 71.6], [5094, 4, 6, 71], [4058, 4, 7, 72.1], [3972, 5.5, 3, 71.9], [3972, 2, 3, 70.7]] as const) {
    const y = top(no, ...place(no, u, v)); assert.ok(Math.abs(y - high) < .6, `no. ${no} at ${u}, ${v}: ${y.toFixed(2)}, not ${high}`); }
});

test('five houses have a half that stands back behind its balconies', () => {
  for (const no of [4932, 5164, 5094]) { const holes = openings(new MeshKit(), house(no), 2026)[0].floors.flat() as { recess?: number }[]; assert.equal(holes.filter((o) => o.recess === 1).length, 2, `no. ${no}`); }
  // (open at the corner: the plan of the upper storeys is cut there)
  for (const no of [4990, 4752]) assert.deepEqual(house(no).front!.profile!.parts!.map((p) => p.storeys!.length), [3, 1], `no. ${no}`);
});

test('the houses build at every distance', () => {
  for (const no of Object.keys(FRONT).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); assert.ok(kit.finish().size > 1, `no. ${no} at ${detail}`); }
});

test('the stone end of nº 227 has no window behind its wall', () => {
  const all = JSON.parse(readFileSync(new URL('../data/republica-2026.json', import.meta.url), 'utf8')) as { no: number; seed: number; outline: [number, number][]; floors: number; floor: number; front: object }[], g = all.find((h) => h.no === 2149)!;
  const sides = openings(new MeshKit(), { ...house(4932), seed: g.seed, outline: g.outline, floors: g.floors, floor: g.floor, foot: g.floor - .3, front: { from: 2026, ...g.front } } as unknown as House, 2026);
  assert.ok(sides.some((o) => o.floors.flat().length)); assert.deepEqual(sides.filter((o) => o.k === 3).flatMap((o) => o.floors.flat()), []);
});

test('the white strips of nº 203 run from the ground to the eaves without a gap, its windows as wide as they', () => {
  const g = (JSON.parse(readFileSync(new URL('../data/republica-2026.json', import.meta.url), 'utf8')) as { no: number; seed: number; outline: [number, number][]; floors: number; floor: number; front: object }[]).find((h) => h.no === 1385)!;
  const kit = new MeshKit(), h = { ...house(4932), seed: g.seed, outline: g.outline, floors: g.floors, floor: g.floor, foot: g.floor - .3, front: { from: 2026, ...g.front, profile: { eaves: 71.71, ridge: 74.45, measured: { outline: g.outline, roof: { slopes: [[-.3602, -.114, 71.77], [.3592, .1144, 77.11]], groups: [[0, 1]] } }, fullDepth: true } } } as unknown as House;
  buildHouse(kit, h, 2026, 0);
  const [a, b] = [g.outline[2], g.outline[3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
  // what the street sees at a height on an axis, .7 m off its middle: the outermost face there
  const seen = (u: number, y: number) => { let far = -Infinity, of = '';
    for (const [finish, geometry] of kit.finish()) { const t = geometry.getAttribute('position');
      for (let i = 0; i < t.count; i += 3) { const [p, q, r] = [i, i + 1, i + 2].map((k) => [(t.getX(k) - a[0]) * x + (t.getZ(k) - a[1]) * z, t.getY(k), (t.getZ(k) - a[1]) * x - (t.getX(k) - a[0]) * z]), area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
        if (Math.abs(area) < 1e-5) continue;
        const v = ((u - p[0]) * (r[1] - p[1]) - (y - p[1]) * (r[0] - p[0])) / area, w = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (u - p[0])) / area, d = p[2] + v * (q[2] - p[2]) + w * (r[2] - p[2]);
        if (v >= 0 && w >= 0 && v + w <= 1 && Math.abs(d) < 2 && d > far) { far = d; of = finish; } } }
    return of; };
  for (const u of AXES) for (let y = 62.3; y < 71.2; y += .14) assert.notEqual(seen(u + .7, y), 'limeRosa', `axis ${u}, ${y.toFixed(2)}`);
});

const today = JSON.parse(readFileSync(new URL('../data/republica-2026.json', import.meta.url), 'utf8')) as { no: number; seed: number; outline: [number, number][]; floors: number; floor: number; front: object }[];
const plain = (no: number): House => { const g = today.find((h) => h.no === no)!; return { ...house(4932), seed: g.seed, outline: g.outline, floors: g.floors, floor: g.floor, foot: g.floor - .3, front: { from: 2026, ...g.front } } as unknown as House; };

test('the fences stand on the line of the pavement, 3.1 to 3.5 m before the fronts, and not nearer', () => {
  // the laser of 2024 steps down there; a place behind a wall and one in it: nothing but the garden, then the top of the wall
  for (const [no, u, d, high] of [[4932, 4, 3.4, 59.75], [5164, 1.4, 3.3, 60.25], [4990, 2.8, 3.1, 60.96], [5094, 2.8, 3, 62.44], [4058, 4, 3.4, 63.24], [3972, 3, 3.4, 63.5]] as const) {
    const y = top(no, ...place(no, u, -d)), bare = top(no, ...place(no, u, -2.3)); assert.ok(Math.abs(y - high) < .1, `no. ${no}: ${y.toFixed(2)}, not ${high}`); assert.ok(bare < high - .5 || bare > high + 2, `no. ${no}: a wall at 2.3 m, ${bare.toFixed(2)}`); }
});

test('the side walls have the doors under their stairs and the small windows of the photographs', () => {
  for (const [no, edge, doors, windows] of [[4932, 1, 1, 3], [5164, 3, 1, 1], [4990, 4, 1, 4], [5003, 1, 1, 0], [5003, 3, 0, 2], [5094, 3, 1, 2], [4058, 1, 1, 0], [4058, 3, 0, 2]] as const) {
    const all = openings(new MeshKit(), house(no), 2026).filter((o) => o.k === edge).flatMap((o) => o.floors.flat()), n = all.filter((o) => o.pane === 'door').length; assert.deepEqual([n, all.length - n], [doors, windows], `no. ${no}, wall ${edge}`); }
});

test('the drive of nº 194 lies as low as the laser has it, and the land is left out over it', () => {
  const kit = new MeshKit(), h = plain(5798); buildHouse(kit, h, 2026, 0);
  const [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, at = (u: number, d: number) => [a[0] + x * u - z * d, a[1] + z * u + x * d] as const;
  for (const [d, laser] of [[2, 57.8], [-2, 58.2], [-4, 58.4], [-6, 58.5], [-8, 58.6]]) { const [e, s] = at(-2.2, d); assert.ok(inCut(coelhoCuts[0], e, s, 60, 2026), `${d}`); assert.ok(!inCut(coelhoCuts[0], e, s, 60, 1960));
    let y = -Infinity; const t = kit.finish().get('cobbles')!.getAttribute('position'); for (let i = 0; i < t.count; i++) y = Math.max(y, t.getY(i)); assert.ok(y < 58.75 && Math.abs(58 + .7 * (3.3 - d) / 12 - laser) < .35, `${d}: ${laser}`); }
});

test('nº 225 has four wide windows in each upper storey and its door left of the middle', () => {
  const wall = openings(new MeshKit(), plain(1679), 2026).find((o) => o.k === 2)!, l = 15.77;
  for (const i of [1, 2]) assert.deepEqual(wall.floors[i].map((o) => [Math.round((o.u + l / 2) * 10) / 10, o.half]), [[2.3, .9], [5.7, .9], [10.1, .9], [13.7, .9]]);
  const door = wall.floors[0].find((o) => o.half < 1)!; assert.ok((door.u + l / 2) / l > .47 && (door.u + l / 2) / l < .56);
});
