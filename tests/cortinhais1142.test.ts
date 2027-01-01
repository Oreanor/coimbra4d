import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inRing } from '../src/geometry/planar.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, P, Town } from '../lib/town/city.ts';
import { buildHouse, landBy } from '../lib/town/houses.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { buildWall } from '../lib/town/walls.ts';
import { pathOf } from '../lib/town/wallPath.ts';
import { cortinhais, placeIn, SHARE, treesIn } from '../scripts/town/cortinhais.mjs';
import { plantClearance } from '../scripts/town/plantClearance.mjs';

// Ticket 1142: behind 13 % of the houses about 1395 to 1570 lies a yard walled with stone and clay, in some of them a well (Campos 2012, pp. 339-340).
const read = (year: number) => { const file = new URL(`../public/y${year}/town.json.gz`, import.meta.url); return existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined; };
// (a slice baked since has its yards already: they are taken off and laid anew)
const bare = (t: Town): Town => ({ ...t, walls: t.walls.filter((w) => !w.id.startsWith('cortinhal-')), monuments: t.monuments.filter((m) => m.kind !== 'yardWell') });
const hill = (x: number, z: number) => 60 + x * 0.01 + z * 0.01;
const ringOf = (h: House): P[] => { const p = placeIn(h) as unknown as (u: number, v: number) => P; return h.outline ? [...h.outline] : [p(-h.w / 2, 0), p(h.w / 2, 0), p(h.w / 2, h.d), p(-h.w / 2, h.d)]; };

for (const year of [1395, 1500, 1570]) test(`the yards of ${year} lie free behind their houses`, { skip: !read(year) }, () => {
  const town = bare(read(year)!), before = town.walls.length, out = cortinhais({ ...town }, hill) as Town, yards = out.walls.slice(before), seeds = new Map(town.houses.map((h) => [h.seed, h]));
  const asked = town.houses.filter((h) => (h.kind === 'house' || h.kind === 'shop')).length;
  assert.ok(yards.length > asked * 0.05 && yards.length <= asked * (SHARE + 0.01), `${yards.length} of ${asked}`);
  const streets = town.streets.filter((s) => s.kind !== 'square' && s.line.length > 1).map((s) => ({ s, path: pathOf(s.line) })), rings = town.houses.map((h) => ({ h, ring: ringOf(h) }));
  for (const w of yards) {
    const own = seeds.get(+w.id.slice(10))!, line = w.line as P[], mid: P = [(line[0][0] + line[2][0]) / 2, (line[0][1] + line[2][1]) / 2]; assert.ok(own, w.id); assert.equal(line.length, 4);
    for (const { h, ring } of rings) if (h !== own && Math.hypot(h.at[0] - mid[0], h.at[1] - mid[1]) < 45) { assert.ok(!inRing(mid[0], mid[1], ring), `${w.id}: over house ${h.seed}`); const door = placeIn(h)(0, -1.5); assert.ok(!inRing(door[0], door[1], line), `${w.id}: before the door of ${h.seed}`); }
    for (const { s, path } of streets) assert.ok(path.nearest(mid).away > s.width / 2 + 0.5, `${w.id}: on ${s.id}`);
  }
  const wells = out.monuments.filter((m) => m.kind === 'yardWell'); assert.ok(wells.length > 5 && wells.length < yards.length / 3);
  for (const m of wells) assert.ok(yards.some((w) => w.id.slice(10) === m.id.slice(15) && inRing(m.at[0], m.at[1], w.line as P[])), m.id);
  assert.deepEqual(town.houses.filter((h) => h.yard).map((h) => h.seed).sort(), yards.map((w) => +w.id.slice(10)).sort());
  const trees = treesIn(out), blocked = plantClearance(out, year), stands = trees.filter((t) => !blocked(t.x, t.y)); assert.ok(stands.length > yards.length * 0.6, `${stands.length} trees in ${yards.length} yards`);
  for (const t of trees) assert.ok(yards.some((w) => inRing(t.x, t.y, w.line as P[])), `a ${t.id} outside its yard`);
  assert.deepEqual(cortinhais({ ...town }, hill).walls, out.walls, 'the same each time');
});
test('other years have none', () => { for (const year of [1185, 1660, 2026]) { const town = { year, houses: [], walls: [], monuments: [], streets: [], quarters: [] } as unknown as Town; assert.equal(cortinhais(town, hill), town); assert.equal(town.walls.length, 0); } });
test('a yard wall and its well are drawn in colours of the palette', { skip: !read(1500) }, () => {
  const out = cortinhais(bare(read(1500)!), hill) as Town, kit = new MeshKit(), wall = out.walls.find((w) => w.id.startsWith('cortinhal-'))!, well = out.monuments.find((m) => m.kind === 'yardWell')!;
  buildWall(kit, wall, hill, 0, 1500); MONUMENTS.yardWell(kit, well, () => 60, 0, 1500); const made = [...kit.finish()]; assert.ok(made.length > 3); for (const [name] of made) assert.ok(name in PALETTE, String(name));
});
test('a house with a yard has a door to it, where the land lies level with a floor', { skip: !read(1500) }, () => {
  const out = cortinhais(bare(read(1500)!), hill) as Town; let without = 0, seen = 0;
  for (const h of out.houses.filter((h) => h.yard).slice(0, 40)) {
    const p = placeIn(h), land = h.floor + landBy(h)(...(p(0, h.d + 0.5) as [number, number])), a = h.turn * Math.PI / 180;
    // how much of an opening of a man's height stands on the land at the back
    const door = (house: House) => { const kit = new MeshKit(); buildHouse(kit, house, 1500, 0, hill); let n = 0; for (const [name, geo] of kit.finish()) if (/^(door|dark|timber|shutter|red|iron)/.test(name)) { const q = geo.getAttribute('position').array; for (let i = 0; i < q.length; i += 3) if (Math.abs(-(q[i] - h.at[0]) * Math.sin(a) + (q[i + 2] - h.at[1]) * Math.cos(a) - h.d) < 0.95 && q[i + 1] > land - 0.9 && q[i + 1] < land + 0.7) n++; } return n; };
    seen++; if (!door(h)) without++;
  }
  assert.ok(seen === 40 && without <= 1, `${without} of ${seen} without a door`);
});
