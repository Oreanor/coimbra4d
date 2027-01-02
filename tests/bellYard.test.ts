import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, P } from '../lib/town/city.ts';
import { BELL_RANGE, bellCuts, bellFloors, bellLevel, isBellRange, LOW_WALL, PARAPET } from '../lib/town/bellYard.ts';
import { isCancaoStage, STAGE, stageSolids } from '../lib/town/cancaoStage.ts';
import { buildHouse, doorways, openings } from '../lib/town/houses.ts';

const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const of = (seed: number) => town.houses.find(h => h.seed === seed)!;
const inside = (r: readonly P[], x: number, z: number) => r.reduce((odd, [ax, az], i) => { const [bx, bz] = r[(i + 1) % r.length]; return (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax) ? !odd : odd; }, false);

test('the yard behind the old bell tower lies at the laser’s heights, paved wherever the land is left out', () => {
  // medians of the ground points of 2024 in circles of a metre
  for (const [x, z, y] of [[-111, 117, 89.8], [-105.1, 121, 90.1], [-99.2, 120, 90.4], [-96.2, 119, 90.6], [-93.2, 119, 90.8], [-119, 102, 89.6], [-102, 101, 89.3], [-122, 130, 89.45], [-116, 124, 89.5], [-114.5, 136, 89.3], [-115, 139.5, 89.2], [-114, 142, 89.1]]) assert.ok(Math.abs(bellLevel(x, z) - y) < .15, `${x}, ${z}: ${bellLevel(x, z)}`);
  const floors = bellFloors(), walls: P[] = [[-110.7, 108.3], [-109.8, 116.5], [-41.8, 106.5], [-42.7, 98.3]], tower: P[] = [[-115.45, 84.98], [-127.11, 91.58], [-120.71, 102.89], [-109.05, 96.29]];
  for (const cut of bellCuts) for (let x = -128; x < -83.6; x += .7) for (let z = 91; z < 148; z += .7) {
    // the palace stands south of this line; the north-eastern corner runs on under the laboratories
    const palace = x > Math.max(-114.8, -114.7 + (z - 130.4) * .2636) && z > 130.2 - .2045 * (x + 114) - .1, edge = x > -88.4 && z < 110;
    if (inside(cut.ring, x, z) && !palace && !edge && !inside(walls, x, z) && !inside(tower, x, z)) assert.ok(floors.some(f => inside(f.ring, x, z)), `a hole at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  }
});

test('№397 turns a door and two barred windows to the yard, and a blank wall with one door to the lane', () => {
  const h = of(BELL_RANGE); assert.ok(isBellRange(h, 2026) && !isBellRange(h, 1934));
  const rows = openings(new MeshKit(), h, 2026).map(w => w.floors.map(f => f.map(o => o.pane)));
  assert.deepEqual(rows[0], [[], ['door', 'casement', 'casement']]);
  assert.equal(rows.flat(2).filter(p => p === 'door').length, 2);
});

test('№8478 is an open stage on eight posts, no block of flats', () => {
  const h = of(97507675); assert.ok(isCancaoStage(h, 2026));
  assert.equal(openings(new MeshKit(), h, 2026).length, 0); assert.equal(doorways(new MeshKit(), h, 2026).length, 0);
  const { posts, slab, roof } = stageSolids(); assert.equal(posts.length, 8);
  for (const p of [...posts.flat(), ...slab]) assert.ok(inside(roof, ...p));
  for (const detail of [0, 1, 2]) { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail as 0 | 1 | 2); let low = 99, high = 0;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { low = Math.min(low, p.getY(i)); high = Math.max(high, p.getY(i)); } }
    assert.ok(Math.abs(high - 34.9) < .1 && low < STAGE.land, `${detail}: ${low} ${high}`); }
});

test('the parapet of the yard is the wall of the records, and the low wall keeps inside it', () => {
  const walls: { id: string; line: P[]; level: number[] }[] = JSON.parse(readFileSync(new URL('../data/walls.json', import.meta.url)).toString()), west = walls.find(w => w.id === 'se-velha-tower-yard-west')!, rail = walls.find(w => w.id === 'se-velha-tower-yard-terrace')!;
  assert.deepEqual(west.line.slice(-PARAPET.length), PARAPET); assert.deepEqual(rail.line[0], PARAPET.at(-1));
  const paved = bellFloors();
  for (const [x, z] of LOW_WALL.slice(1, -1)) assert.ok(paved.some(f => inside(f.ring, x - .3, z) && Math.abs(f.slope(x, z, null) - 89.5) < .2), `${x}, ${z}`);
  // outside the parapet the ground goes down, never over its top at 90.5
  for (const [x, z] of [[-118.5, 113], [-120, 117.5], [-124, 122]] as P[]) { const f = paved.filter(q => inside(q.ring, x, z)).at(-1)!; assert.ok(f.slope(x, z, null) < 89, `${x}, ${z}`); }
});
