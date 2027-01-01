import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { inRing } from '../src/geometry/planar.ts';
import type { House, P, RoofPlane } from '../lib/town/city.ts';
import { drawEaveLips, eaveLips, freeWalls } from '../lib/town/eaveLips.ts';
import { buildHouse, flushRoofs } from '../lib/town/houses.ts';

const slice = process.env.SLICES ? `${process.env.SLICES}/today/town.json.gz` : new URL('../public/today/town.json.gz', import.meta.url);
const houses: House[] = JSON.parse(gunzipSync(readFileSync(slice)).toString()).houses;
const parapets: { no: number; seed: number; side: number; high?: number; span?: [number, number] }[] = JSON.parse(readFileSync(new URL('../data/parapet-fronts.json', import.meta.url), 'utf8'));
const by = new Map(houses.map(h => [h.seed, h]));
/** the houses of 2026 with a surveyed roof that ends flush with the walls: from the slice, a street module or the laser record */
const surveyed = houses.flatMap(h => { const f = h.outline && flushRoofs(h); return f?.roofs.length ? [{ h, ...f }] : []; });
const plans = new Map(surveyed.map(({ h, outline }) => [h, outline]));

// ten metres along the street by eight, the inside to the north of the first wall
const ring: P[] = [[0, 0], [10, 0], [10, -8], [0, -8]];
const wall = (i: number, more = {}) => {
  const a = ring[i], b = ring[(i + 1) % 4];
  return { l: Math.hypot(b[0] - a[0], b[1] - a[1]), party: false, edge: i, ...more };
};
const walls = [0, 1, 2, 3].map(i => wall(i));
/** height at the first corner and its fall both ways; planes are local to that corner */
const plane = (p: number, q: number, y: number): RoofPlane => [p, q, y];
/** ridge along x, over z = -4 */
const gable = [plane(0, .5, 14), plane(0, -.5, 10)];

test('a pitched roof has eaves on the walls it falls to and none on its gables, decks and party walls', () => {
  const along = (i: number) => ring[i][1] === ring[(i + 1) % 4][1];
  const lips = eaveLips({ ring, planes: gable }, walls);
  for (const i of [0, 1, 2, 3]) {
    assert.equal(lips[i].length, along(i) ? 1 : 0, `wall ${i}`);
    for (const lip of lips[i]) {
      assert.ok(Math.abs(lip.to - lip.from - 10) < 1e-6 && Math.abs(lip.fall - .5) < 1e-6);
      assert.ok(Math.abs(lip.start - 10) < 1e-6 && Math.abs(lip.end - 10) < 1e-6);
    }
  }
  assert.ok(eaveLips({ ring, planes: [plane(0, 0.05, 10)] }, walls).every(w => !w.length), 'a deck got eaves');
  assert.ok(eaveLips({ ring, planes: gable }, walls.map(w => ({ ...w, party: true }))).every(w => !w.length), 'a party wall got eaves');
});

test('the eaves go on before a dormer set back and stop at one on the wall or at a sunken terrace', () => {
  const i = [0, 1, 2, 3].find(i => ring[i][1] === 0 && ring[(i + 1) % 4][1] === 0)!;
  const box = (back: number, sunken = false) => ({ ring: [[3, -back], [5, -back], [5, -3], [3, -3]] as P[], plane: plane(0, 0, 11.5), sunken });
  const lengths = (back: number, sunken?: boolean) => eaveLips({ ring, planes: gable, caps: [box(back, sunken)] }, walls)[i].reduce((sum, v) => sum + v.to - v.from, 0);
  assert.deepEqual([lengths(0.2), lengths(0), lengths(0.2, true), lengths(0.6, true)].map(v => +v.toFixed(3)), [10, 8, 8, 10]);
});

test('a wall of a wing takes the free stretches of the side it lies on', () => {
  const outline: P[] = [[-5, 0], [20, 0], [20, -8], [-5, -8]], found = freeWalls(ring, outline, [[0, 2, 7], [0, 9, 25], [2, 0, 25]], [undefined, undefined, 2, undefined]);
  assert.deepEqual(found.map(w => w.party), [false, true, false, true]);
  assert.deepEqual(found[0].spans, [[-3, 2], [4, 20]]);
  assert.deepEqual(found[2].spans, [[-10, 15]]);
});

test('eaves keep to the free stretches of a wall', () => {
  const i = [0, 1, 2, 3].find(i => ring[i][1] === ring[(i + 1) % 4][1])!;
  const [lip, next] = eaveLips({ ring, planes: gable }, walls.map((w, k) => k === i ? { ...w, spans: [[-1, 3], [6, 12]] as const } : w))[i];
  assert.deepEqual([lip, next].map(v => [v.from, v.to].map(u => +u.toFixed(6))), [[0, 3], [6, 10]]);
});

test('the eaves carry the slope on, turn the corners together and hang over nothing else', () => {
  const hip = [...gable, plane(.5, 0, 10), plane(-.5, 0, 15)];
  const far = new MeshKit();
  drawEaveLips(far, { ring, planes: hip }, walls, .34, 'tile', 'white', 2);
  assert.equal([...far.finish()].length, 0, 'eaves are not seen from afar');
  for (const detail of [0, 1] as const) {
    const kit = new MeshKit();
    drawEaveLips(kit, { ring, planes: hip }, walls, .34, 'tile', 'white', detail);
    const tips = new Set<string>();
    for (const [material, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(x > -.341 && x < 10.341 && z > -8.341 && z < .341, 'an eave runs too far out');
        if (material === 'tile' && y > 9.8 && (x < -.3 || x > 10.3) && (z < -8.3 || z > .3)) tips.add([x, y, z].map(v => v.toFixed(3)).join());
      }
    }
    assert.equal(tips.size, 4, `detail ${detail}: the corners do not meet`);
    for (const tip of tips) assert.ok(Math.abs(Number(tip.split(',')[1]) - (10 - .34 * .5)) < .002, `${tip}: the slope breaks at the corner`);
  }
});

test('most measured roofs of 2026 have eaves, and no wall with a parapet does', () => {
  const with_ = surveyed.filter(({ h }) => h.eaves?.length);
  assert.ok(with_.length > .85 * surveyed.length, `${with_.length} of ${surveyed.length}`);
  // roofs written in a street module, Fernandes Tomás
  for (const [no, seed] of [[1884, 819444358], [4182, 1460446257]]) assert.ok(by.get(seed)!.eaves?.some(([i]) => i === 0), `${no}: no eaves on the street`);
  for (const { no, seed, side, high, span } of parapets) {
    const h = by.get(seed);
    assert.ok(h, `${no}: no such house`);
    assert.ok(!h.eaves?.some(([i, from, to]) => i === side && (!span || (from < span[1] && to > span[0]))), `${no}: eaves on a wall with a parapet`);
    assert.equal(h.rim != null, side === 0 && high != null, `${no}: height of the parapet`);
  }
});

test('a parapet measured by laser rises over the street', () => {
  for (const { no, seed, side, high } of parapets) if (side === 0 && high) {
    const h = by.get(seed)!, kit = new MeshKit(), [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    buildHouse(kit, h, 2026, 1);
    let top = -Infinity;
    for (const [, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const u = ((p.getX(i) - a[0]) * (b[0] - a[0]) + (p.getZ(i) - a[1]) * (b[1] - a[1])) / l;
        const d = ((p.getX(i) - a[0]) * (b[1] - a[1]) - (p.getZ(i) - a[1]) * (b[0] - a[0])) / l;
        if (Math.abs(d) < .15 && u > -.01 && u < l + .01) top = Math.max(top, p.getY(i));
      }
    }
    assert.ok(top > h.rim! - .02 && top < h.rim! + .3, `${no}: the wall ends at ${top.toFixed(2)}, not ${h.rim}`);
  }
});

test('the tiles do hang over the street once the house is built', () => {
  // roofs from the slice, a street module, the laser record with wings, planes alone
  for (const [no, seed] of [[1884, 819444358], [4182, 1460446257], [3678, 1676114001], [602, 794496008], [4502, 1854371216]]) for (const detail of [0, 1] as const) {
    const h = by.get(seed)!, kit = new MeshKit(), [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    buildHouse(kit, h, 2026, detail);
    let out = 0;
    for (const [material, g] of kit.finish()) if (material.startsWith('tile')) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const u = ((p.getX(i) - a[0]) * (b[0] - a[0]) + (p.getZ(i) - a[1]) * (b[1] - a[1])) / l;
        if (u > -.6 && u < l + .6) out = Math.max(out, ((p.getZ(i) - a[1]) * (b[0] - a[0]) - (p.getX(i) - a[0]) * (b[1] - a[1])) / l);
      }
    }
    assert.ok(out > .2 && out < .8, `${no}, detail ${detail}: the tiles run ${out.toFixed(2)} m past the wall`);
  }
});

test('no eave enters another house', () => {
  const CELL = 30, cells = new Map<string, House[]>(), lost: string[] = [];
  for (const h of houses) if (h.outline) {
    const k = `${Math.floor(h.at[0] / CELL)},${Math.floor(h.at[1] / CELL)}`;
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k)!.push(h);
  }
  /** metres from the nearest wall */
  const edge = (ring: P[], x: number, z: number) => Math.min(...ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length], l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l2 || 1)));
    return Math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1]));
  }));
  const plan = (h: House) => (plans.get(h) ?? h.outline) as P[];
  for (const { h, roofs, eaves } of surveyed) {
    if (!eaves) continue;
    const ring = plan(h), kit = new MeshKit(), around: House[] = [];
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) around.push(...cells.get(`${Math.floor(h.at[0] / CELL) + i},${Math.floor(h.at[1] / CELL) + j}`) ?? []);
    for (const roof of roofs) drawEaveLips(kit, roof, freeWalls(roof.ring, ring, eaves), .34, 'tile', 'white', 1);
    for (const [, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        if (edge(ring, x, z) > .2 && around.some(o => o !== h && inRing(x, z, plan(o)) && edge(plan(o), x, z) > .05)) { lost.push(`${h.seed} ${x.toFixed(1)},${z.toFixed(1)}`); break; }
      }
    }
  }
  assert.deepEqual(lost, []);
});
