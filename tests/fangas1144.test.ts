import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, Town } from '../lib/town/city.ts';
import { fangasFront } from '../lib/town/fangas1144.ts';
import { pathOf } from '../lib/town/wallPath.ts';
import { acrossWall, endAtWall } from '../scripts/town/onWall.mjs';
import { inside } from '../scripts/town/outlines.mjs';

// Ticket 1144: by 1532 the houses on the west side of Rua das Fangas (Rua Fernandes Tomás) stood on the town's wall.
// SLICES=folder reads a trial. The slices on disk may be older than this work: then there is nothing to look at until the common rebuild.
const read = (id: string) => JSON.parse(gunzipSync(readFileSync(`${process.env.SLICES ?? 'public'}/${id}/town.json.gz`)).toString()) as Town;
const town = read('y1570'), wall = town.walls.find(w => w.id === 'wall-west')!;
const skip = !town.streets.some(s => s.id === 'rua-da-ilha-1550') && 'waits for the rebuilt slices';
const row = [1678531124, 471011652, 370369663, 1070902167, 1460446257, 883950853, 1056776283, 819444358, 883246467, 1373691857, 1896092507];

test('the row stands in 1570 and ends at the outer face of the wall', { skip }, () => {
  const path = pathOf(wall.line);
  for (const seed of row) {
    const h = town.houses.find(it => it.seed === seed);
    assert.ok(h?.outline && h.floors >= 3, `${seed} is missing or low`);
    for (const p of h.outline) {
      const { s, away } = path.nearest(p), q = path.spot(s);
      assert.ok(p[0] > q.x || away < wall.thick / 2, `${seed} goes ${away.toFixed(2)} m beyond the line of the wall`);
    }
    assert.ok(h.onWall?.length, `${seed}: its back is not known to stand on the wall`);
  }
});

test('no teeth are drawn under the houses, and the wall is as it was before them', { skip }, () => {
  const long = wall.under!.reduce((sum, [a, b]) => sum + b - a, 0);
  assert.ok(long > 105 && long < pathOf(wall.line).length, `${long} m`);
  assert.equal(read('y1500').walls.find(w => w.id === 'wall-west')!.under, undefined);
});

test('the two towers taken into the houses have roofs, and only then', { skip }, () => {
  for (const id of ['engenho', 'dona-joana']) {
    assert.ok(wall.towers.some(t => t.id === id && t.roof), id);
    assert.ok(read('y1500').walls.find(w => w.id === 'wall-west')!.towers.some(t => t.id === id && !t.roof), id);
  }
});

test('a plot across the wall is cut at its outer face; one that does not reach it, and one past its end, stay', { skip }, () => {
  const w = { ...wall, line: [[0, 50], [0, -50]] as [number, number][], thick: 2 };
  const walls = [{ ...w, line: w.line.map(([x, z]) => [x - 20, z]) }], plot = (x0: number, x1: number, z = 0) => [[x1, z + 5], [x1, z - 5], [x0, z - 5], [x0, z + 5]];
  assert.equal(endAtWall(plot(-16, -11), walls), null);
  assert.equal(endAtWall(plot(-26, -16, 70), walls), null);
  assert.deepEqual(endAtWall(plot(-30, -12), walls), plot(-20.75, -12));
  // at the wall's end by the gate a plot lies on both sides and cannot be cut
  assert.equal(endAtWall(plot(-26, -12, 48), walls), null);
  assert.ok(acrossWall(plot(-26, -12, 48), walls)); assert.ok(!acrossWall(plot(-16, -11), walls)); assert.ok(!acrossWall(plot(-26, -16, 70), walls));
});

test('where the wall bends inwards the straight back of a house stays behind its outer face', { skip }, () => {
  const w = { ...wall, line: [[-20, 10], [-18, 0], [-20, -10]] as [number, number][], thick: 2 }, path = pathOf(w.line);
  const cut = endAtWall([[-8, 4], [-8, -4], [-28, -4], [-28, 4]], [w])!; assert.ok(cut);
  cut.forEach((p: number[], i: number) => { const q = cut[(i + 1) % cut.length]; for (let k = 0; k <= 1; k += 0.05) { const at = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k] as [number, number], { s, away } = path.nearest(at); assert.ok(at[0] > path.spot(s).x || away < 1, `${away.toFixed(2)} m out`); } });
});

test('the Manueline stone is drawn from 1530 until the fronts of the photographs begin', { skip }, () => {
  const h = { seed: 1460446257, floors: 3 } as House;
  for (const [year, has] of [[1500, false], [1570, true], [1660, true], [1777, true], [1873, false], [2026, false]] as const) assert.equal(!!fangasFront(h, year).front, has, String(year));
});

// Ticket 1260: Baldi drew the wall and the two roofed towers in 1669. The slice of 1660 gets them with the same common rebuild.
const later = read('y1660'), stands = later.walls.find(w => w.id === 'wall-west'), wait = !stands && 'waits for the rebuilt slice of 1660';

test('in 1660 the wall still stands under the row, with both roofed towers', { skip: wait }, () => {
  const path = pathOf(stands!.line);
  for (const id of ['engenho', 'dona-joana']) assert.ok(stands!.towers.some(t => t.id === id && t.roof), id);
  for (const seed of row) {
    const h = later.houses.find(it => it.seed === seed);
    assert.ok(h?.outline && h.floors >= 3 && h.onWall?.length, `${seed} is missing, low or off the wall`);
    for (const p of h.outline) { const { s, away } = path.nearest(p); assert.ok(p[0] > path.spot(s).x || away < stands!.thick / 2, `${seed} goes ${away.toFixed(2)} m beyond the line of the wall`); }
  }
});

test('in 1777 the houses reach down the slope again and no wall is drawn', { skip: wait }, () => {
  const town = read('y1777'), path = pathOf(stands!.line);
  assert.ok(!town.walls.some(w => w.id === 'wall-west'));
  assert.ok(row.some(seed => town.houses.find(h => h.seed === seed)?.outline?.some(p => { const { s, away } = path.nearest(p); return p[0] < path.spot(s).x && away > stands!.thick / 2; })));
});

test('the southern tower stands where the survey of 2024 and the cadastre have it, behind nos 54-56', () => {
  const walls = JSON.parse(readFileSync('data/walls.json').toString()) as Town['walls'], west = walls.find(w => w.id === 'wall-west')!, path = pathOf(west.line);
  const today = (JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as Town).houses.find(h => h.seed === 819444358)!.outline!, high = [[-264.5, 102.5], [-264.5, 107.5], [-259.5, 104.5]];
  for (const t of west.towers.filter(t => t.id === 'engenho')) {
    for (const p of high) assert.ok(inside(t.outline, p[0], p[1]), `${p} is under its high roof`);
    assert.ok(inside(today, ...t.at), 'inside the house that took it in');
    assert.ok(t.outline!.some(p => path.nearest(p as [number, number]).away < west.thick / 2), 'joined to the wall');
  }
});

test('the barbican goes round that tower and leaves the passage between the two walls open', () => {
  const walls = JSON.parse(readFileSync('data/walls.json').toString()) as Town['walls'], of = (id: string) => walls.find(w => w.id === id)!;
  const ring = of('wall-west').towers.find(t => t.id === 'engenho')!.outline!;
  for (const w of [of('barbican-calcada'), of('barbican-belcouce')]) {
    const path = pathOf(w.line);
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; for (let k = 0; k <= 1; k += 0.05) { const clear = path.nearest([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]).away - w.thick / 2; assert.ok(clear > 1.3, `${w.id}: ${clear.toFixed(2)} m`); } });
  }
});
