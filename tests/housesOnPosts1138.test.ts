import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { HEAD, onPosts, postSolids, postsOf } from '../lib/town/anteportas.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';
import type { House, P, Town } from '../lib/town/city.ts';

// Ticket 1138: houses on columns over a covered way. Dossier: sites/coimbra-timeline/dossiers/houses-on-posts-1138/README.md
const load = (year: number) => { const f = new URL(`../public/y${year}/town.json.gz`, import.meta.url); return existsSync(f) ? JSON.parse(gunzipSync(readFileSync(f)).toString()) as Town : undefined; };
const CHURCH = [1238690924, 1088325872, 1394900686], SQUARE = 864388281, towns = new Map([1395, 1500].map((y) => [y, load(y)] as const)), skip = { skip: ![...towns.values()].every(Boolean) };
const raised = (year: number) => towns.get(year)!.houses.filter((h) => onPosts(h, year));
const mid = (r: readonly P[]): P => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
const between = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

test('the row before Santa Cruz stands on columns in 1395 only, the corner house of the square in both years', skip, () => {
  assert.deepEqual(raised(1395).map((h) => h.seed).sort(), [...CHURCH, SQUARE].sort());
  assert.deepEqual(raised(1500).map((h) => h.seed), [SQUARE]);
  for (const year of [1185, 1570, 1660, 2026]) for (const seed of [...CHURCH, SQUARE]) assert.equal(onPosts({ seed, floors: 3 }, year), undefined);
});
test('the three houses make one way: the fronts meet, one post stands on each party line', skip, () => {
  const [south, middle, north] = CHURCH.map((seed) => postSolids(raised(1395).find((h) => h.seed === seed)!, 1395)!);
  for (const [a, b] of [[south, middle], [middle, north]]) {
    assert.ok(Math.hypot(a.way[1][0] - b.way[0][0], a.way[1][1] - b.way[0][1]) < 0.1, 'the fronts'); assert.ok(Math.hypot(a.way[2][0] - b.way[3][0], a.way[2][1] - b.way[3][1]) < 0.15, 'the walls behind');
  }
  const u = postsOf(6, ['next', 'next']); assert.ok(u.includes(3) && !u.includes(-3));
});
test('one walks the whole way and comes in from the street, but not through a post, a seat or a wall', skip, () => {
  for (const year of [1395, 1500]) {
    const town = towns.get(year)!, solids = new Solids({ year, houses: town.houses, monuments: [], walls: [] });
    for (const h of raised(year)) {
      const { way, posts, seats, rooms, walls } = postSolids(h, year)!, eye = h.floor + 1.6, at = (p: P, y = eye) => solids.met(...p, y);
      // along the way, behind the posts and the seats
      const ends = walls.length ? [0.04, 0.8] : [0.02, 0.98];
      for (let t = ends[0]; t <= ends[1]; t += 0.02) assert.equal(at(between(between(way[0], way[3], 0.62), between(way[1], way[2], 0.62), t)), undefined, `${year} ${h.seed} along ${t.toFixed(2)}`);
      for (const p of posts) assert.notEqual(at(mid(p)), undefined, `${h.seed} a post`);
      for (const p of seats) assert.notEqual(at(mid(p), h.floor + 0.3), undefined, `${h.seed} a seat`);
      assert.notEqual(at(mid(rooms)), undefined, `${h.seed} the rooms`);
      // somewhere between every two posts a body 0.7 m wide gets in
      const line = (t: number) => between(between(way[0], way[3], 0.1), between(way[1], way[2], 0.1), t), l = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]), free: number[] = [];
      for (let t = 0.01; t < 1; t += 0.01) if (at(line(t), h.floor + 0.3) === undefined && at(line(t)) === undefined) free.push(t);
      assert.ok(free.length * 0.01 * l > 0.35 * (posts.length - 1), `${h.seed}: ${(free.length * 0.01 * l).toFixed(1)} m of open front`);
    }
  }
});
test('doors stand under the floor above, all of it is in known colours, and nothing hangs at the height of a head', skip, () => {
  for (const year of [1395, 1500]) for (const h of raised(year)) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), { way } = postSolids(h, year)!, l = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]), e = [(way[1][0] - way[0][0]) / l, (way[1][1] - way[0][1]) / l];
    buildHouse(kit, h, year, detail, () => h.floor - 0.15);
    const deep = Math.hypot(way[3][0] - way[0][0], way[3][1] - way[0][1]), into = [(way[3][0] - way[0][0]) / deep, (way[3][1] - way[0][1]) / deep];
    for (const [key, g] of kit.finish()) {
      assert.ok(PALETTE[key], key); const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) - way[0][0], z = p.getZ(i) - way[0][1], u = x * e[0] + z * e[1], v = x * into[0] + z * into[1], y = p.getY(i) - h.floor;
        assert.ok(!(u > 0.4 && u < l - 0.4 && v > 0.5 && v < deep - 0.35 && y > 0.1 && y < HEAD - 0.05), `${h.seed} ${key}: ${u.toFixed(2)}, ${v.toFixed(2)}, ${y.toFixed(2)}`);
      }
    }
    const ground = (openings(new MeshKit(), h, year, () => h.floor)[0] as unknown as { floors: { u: number; half: number; pane: string; y1: number }[][] }).floors[0];
    assert.ok(ground.length >= 2 && ground.every((o) => /door/.test(o.pane) && o.y1 < HEAD), `${h.seed} doors`);
    for (const [k, o] of ground.entries()) if (k) assert.ok(o.u - o.half > ground[k - 1].u + ground[k - 1].half + 0.2, `${h.seed} doors apart`);
  }
});
