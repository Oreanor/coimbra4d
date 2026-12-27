import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, P } from '../lib/town/city.ts';
import { frontOf } from '../lib/town/fronts.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { openSides } from '../scripts/town/plots.mjs';
import { readSeen, seenOutlines, storeysSeen, lowered, streetKey } from '../scripts/town/seen.mjs';

// A side that stands free on a street or a square is a front too: found at the bake (openSides), drawn by faced (lib/town/houses.ts).

const FREE = 0, STREET = 1, WALL = 2, HOUSE = 5;
/** a house of 10 × 8 m, its front to the north on a street; what lies round it is given by `at` */
const RING: P[] = [[10, 0], [0, 0], [0, 8], [10, 8]], inIt = (x: number, z: number) => x > 0 && x < 10 && z > 0 && z < 8;
const grid = (at: (x: number, z: number) => number, whose = (_x: number, _z: number) => 2) => ({ at: (x: number, z: number) => inIt(x, z) ? HOUSE : at(x, z), whose: (x: number, z: number) => inIt(x, z) ? 1 : whose(x, z) });
const sides = (at: (x: number, z: number) => number) => openSides(RING, 0, grid(at), 1);

test('a side is free on a street if the street is before most of it and nothing stands between', () => {
  assert.deepEqual(sides((_, z) => z < 0 ? STREET : FREE), [], 'a yard on three sides');
  assert.deepEqual(sides((x, z) => z < 0 || x < -1 ? STREET : FREE), [1], 'a corner, the street a metre off');
  assert.deepEqual(sides((x, z) => z < 0 || x < -6 ? STREET : FREE), [1], 'a few metres of open ground before the street');
  assert.deepEqual(sides((x, z) => z < 0 || x < -10 ? STREET : FREE), [], 'a street behind a deep garden');
  assert.deepEqual(sides((x, z) => z < 0 || z > 8 ? STREET : HOUSE), [2], 'between two streets, joined on both hands');
  assert.deepEqual(sides((x, z) => z < 0 ? STREET : x < -0.6 && x > -1.4 ? WALL : x < -1 ? STREET : FREE), [], 'a wall before it');
  assert.deepEqual(sides((x, z) => z < 0 ? STREET : x < 0 && z > 5 ? HOUSE : x < 0 ? STREET : FREE), [[1, 0, 5]], 'a neighbour against the last three metres');
});

const house = (o: Partial<House>): House => ({ at: [5, 0], turn: 0, w: 10, d: 8, floor: 20, foot: 19.8, floors: 3, seed: 77123, kind: 'house', outline: RING, joined: [false, false], ...o });
const YEARS = [100, 1185, 1500, 1660, 1777, 1873, 1934, 2026], many = (f: (h: House, year: number) => void, o: Partial<House>) => { for (const year of YEARS) for (let k = 0; k < 40; k++) f(house({ seed: 1000 + k * 7919, floors: 2 + k % 3, kind: k % 2 ? 'shop' : 'house', ...o }), year); };
test('such a side has windows on every upper storey, in axes over each other; a medieval or Roman one fewer', () => {
  let old = 0, late = 0, bare = 0;
  many((h, year) => {
    const s = openings(new MeshKit(), h, year)[1], up = s.floors.slice(1), n = up.map((f) => f.length); assert.ok(s.open);
    if (year < 1560) { old += Math.max(...n); return; } late += Math.max(...n); if (Math.min(...n) === 0) bare++;
    const axes = up.reduce((a, b) => a.length > b.length ? a : b).map((o) => o.u); for (const f of up) for (const o of f) assert.ok(axes.some((u) => Math.abs(u - o.u) < 0.3), `${year}/${h.seed}: a window off the axes`);
  }, { open: [1] });
  assert.equal(bare, 0, 'a storey without a window'); assert.ok(old / 120 < late / 200 * 0.8, `old ${old / 120}, late ${late / 200}`);
});
test('no window there is cut: by a corner, a neighbour, the ceiling or the hill', () => {
  // the street climbs along the side from the ground floor to 4 m over it; and a neighbour stands against its last three metres
  for (const land of [undefined, [0, 0, 4, 4]]) many((h, year) => {
    const s = openings(new MeshKit(), h, year)[1]; assert.ok(s.free);
    for (const [i, f] of s.floors.entries()) { for (const o of f) {
      assert.ok(o.u - o.half > -s.l / 2 && o.u + o.half < s.free![1], `${year}/${h.seed}: against the neighbour`); assert.ok(o.y1 - o.y0 > 0.25);
      // (the land there: 4 m over 8 m of its length)
      const over = land ? (o.u + s.l / 2) / s.l * 4 - s.levels[i] : -9; assert.ok(over < o.y0 + 0.5, `${year}/${h.seed} storey ${i}: the hill ${over.toFixed(1)} m up a window from ${o.y0}`);
      if (o.balcony) assert.ok(over < -2, `${year}/${h.seed}: a balcony one runs one's head against`);
    } }
  }, { open: [[1, 0, 5]], land });
});
test('it costs little, and nothing where there is none', () => {
  const count = (h: House, year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); buildHouse(kit, h, year, detail); let n = 0; for (const [, g] of kit.finish()) n += (g.index?.count ?? g.getAttribute('position').count) / 3; return n; };
  for (const detail of [0, 1, 2] as const) { let more = 0, was = 0; many((h, year) => { more += count(h, year, detail); was += count({ ...h, open: undefined }, year, detail); }, { open: [1] }); assert.ok(more < was * [1.7, 1.6, 1.1][detail], `detail ${detail}: ${more} for ${was}`); }
});

test('what was seen in the street goes before the map: storeys by the side the front stands on, kind and face', () => {
  const o = (m: number[], floors: number) => ({ m, floors, sure: false, built: 1850, ring: [] as number[][] }), row = { no: 1, at: [10, 0] };
  const outlines = [o([0, 0], 2), o([10.5, 0], 6), { ...o([20, 0], 4), sure: true }] as unknown as ReturnType<typeof readOutlines>;
  const [a, b, c] = seenOutlines(outlines, [{ ...row, floors: { up: 3, down: 5 }, kind: 'school', front: { bays: 4, up: 'sw' } }, { no: 2, at: [60, 0], floors: { up: 1 } }]);
  assert.equal(a.floors, 2); assert.equal(c.floors, 4, 'a row whose place is not its outline any more counts for nothing');
  assert.deepEqual([b.floors, b.sure, b.use, b.front?.bays, b.seen], [3, true, 'school', 4, { up: 3, down: 5 }]);
  assert.equal(storeysSeen({ up: 3, down: 5 }, 4), 5); assert.equal(storeysSeen({ up: 3, down: 5 }, -4), 3); assert.equal(storeysSeen({ up: 3, down: 5 }, 0), 3); assert.equal(storeysSeen({ down: 4 }, -4), 4); assert.equal(storeysSeen({ up: 2 }, 4), 2);
});

test('every row of the seen houses is of a house that is there, with floors, a face and words that can be read', () => {
  const outlines = readOutlines(), rows = readSeen(), nos = new Set<number>();
  assert.ok(rows.length >= 80);
  for (const { no, at, floors, front, street, seen } of rows) {
    const o = outlines[no]; assert.ok(o && Math.hypot(o.m[0] - at[0], o.m[1] - at[1]) < 6, `${no} has moved`); assert.ok(!nos.has(no), `${no} twice`); nos.add(no); assert.ok(street && seen, `${no}`);
    for (const n of Object.values(floors ?? {})) assert.ok(Number.isInteger(n) && (n as number) > 0 && (n as number) < 15, `${no}`);
    if (front?.up) assert.match(front.up, /^[wslpmer]+$/, `${no}`); if (front?.bays) assert.ok(front.bays >= 1 && front.bays <= 12, `${no}`);
  }
});

test('a face that was seen: its windows, its balconies, its paint only for today, nothing of it before the iron balconies', () => {
  const h = { at: [0, 0], turn: 0, w: 9, d: 9, floor: 0, foot: 0, floors: 3, seed: 7, kind: 'house', built: 1800, front: { bays: 3, up: 'sm', wall: 'green' } } as House, kit = () => new MeshKit();
  const front = openings(kit(), h, 2026)[0];
  assert.deepEqual(front.floors.slice(1).map((f) => [f.length, f.filter((q) => q.balcony).length]), [[3, 3], [3, 1]]);
  assert.equal(frontOf(h, 1850), undefined); assert.equal(frontOf(h, 1934)?.paint, 2000); assert.equal(frontOf({ ...h, front: { ...h.front, wall: 'azulejo' } }, 1934)?.paint, 1900);
  const corner = openings(kit(), { ...h, d: 6, open: [1] }, 2026)[1]; assert.equal(corner.floors[1].length, 2, 'the second side has windows at the same beat');
});

test('a guess of many storeys for a house that leans on none as tall is taken down; what the map gives, and the great blocks, stay', () => {
  const box = (x: number, w: number, floors: number, sure = false) => ({ m: [x + w / 2, 5], ring: [[x + w, 0], [x, 0], [x, 10], [x + w, 10]], floors, sure, size: w * 10 }), after = (...all: ReturnType<typeof box>[]) => lowered(all).map((o) => o.floors);
  assert.deepEqual(after(box(0, 8, 6)), [3], 'alone'); assert.deepEqual(after(box(0, 8, 6, true)), [6], 'the map gives it'); assert.deepEqual(after(box(0, 70, 6)), [6], 'a great block');
  assert.deepEqual(after(box(0, 8, 6), box(8, 8, 4, true), box(30, 8, 9, true)), [4, 4, 9], 'as tall as the tallest it leans on'); assert.deepEqual(after(box(0, 8, 5), box(8, 8, 5)), [5, 5], 'a row of them');
});
test('a seen face is turned to the street it was seen from', () => { assert.equal(streetKey('Rua de Fernandes Tom\u00e1s'), streetKey('rua-fernandes-tomas-1400')); assert.notEqual(streetKey('Largo da Se Velha'), streetKey('rua-da-se-velha')); });
