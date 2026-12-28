import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { FORUM } from '../lib/coimbra.ts';
import { CRUISE, EYE, FreeEye, metresFrom, moved } from '../lib/FreeEye.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import type { Town } from '../lib/town/city.ts';
import { Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { City, Monument, P, Street, Wall } from '../lib/town/city.ts';
import { CASTLE } from '../lib/town/monuments/medievalCastle.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { buildWall } from '../lib/town/walls.ts';
import { YEARS } from '../lib/town/years.ts';
import { bounds, holes } from './solid.ts';

// The castle is drawn from its entries in the base alone, so it is tried by them, in every year each one stands in.
const read = <T>(name: string): T => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')) as T;
const VOLUMES = read<City['monuments']>('monuments').filter((m) => m.kind in CASTLE), WALLS = read<City['walls']>('walls').filter((w) => w.id.startsWith('castle-')), STREETS = read<City['streets']>('streets');
const stands = (it: { from?: number; to?: number }, year: number) => (it.from ?? -Infinity) <= year && year < (it.to ?? Infinity);
const yearsOf = (it: { from: number; to?: number }) => { const seen = YEARS.map((y) => y.year as number).filter((y) => stands(it, y)); return seen.length ? seen : [it.from]; };
const flat = () => 0, slope = (x: number, z: number) => 0.05 * x - 0.04 * z;
/** What the kit drew, nine numbers to a triangle, and the names of what it is made of. */
function drawn(build: (kit: MeshKit) => void) {
  const kit = new MeshKit(), all: number[] = []; build(kit); const parts = kit.finish();
  for (const geometry of parts.values()) { const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return { all, names: [...parts.keys()] };
}
const each = (check: (it: Monument, year: number, detail: 0 | 1 | 2, amiss: (what: string) => void) => void) => { const list: string[] = []; for (const it of VOLUMES) for (const year of yearsOf(it)) for (const detail of [0, 1, 2] as const) check(it, year, detail, (what) => list.push(`${it.id} ${year}, detail ${detail}: ${what}`)); assert.deepEqual(list, []); };
/** What stands on other volumes and not on the ground: a roof between battlements, a chapel on a wall. */
const RAISED = ['castleRoof', 'observatoryRoof', 'castleChapel', 'castleTank', 'madeGround'];

test('the eye can descend into the open keep and onto both stairs beside the walls in 1500', () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/y1500/town.json.gz', import.meta.url))).toString()) as Town;
  const solids = new Solids(town), ground = () => 104.2;
  const map = {
    floorAt: ground, setNear() {}, jumpTo() {},
    topAt: (at: FreeEye['at']) => solids.top(at, ground),
    blocked: (at: FreeEye['at'], y: number) => solids.blocked(at, y, ground),
  };
  function descend(id: string, fraction: number, expected: number) {
    const m = town.monuments.find(m => m.id === id)!;
    const p = new Vector3((fraction - 0.5) * m.size[0], 0, -m.size[1] / 2).applyMatrix4(frameOf(m.at, m.turn, m.floor));
    const eye = new FreeEye();
    // Locate the narrow treads in the same projected metres as Solids.
    eye.at = toLngLat(p.x, p.z);
    eye.altitude = 140;
    for (let i = 0; i < 160; i++) {
      const before = eye.altitude;
      eye.fly(0, -1, false, 1 / 30);
      eye.hold(map, eye.at, before);
      eye.show(map, 800);
    }
    assert.ok(Math.abs(eye.altitude - expected - EYE) < 0.001, id + ' at ' + fraction + ': ' + eye.altitude);
    assert.equal(map.blocked(eye.at, expected - 0.1), true);
    assert.equal(map.blocked(eye.at, eye.altitude), false);
  }
  descend('castle-keep', 0.5, 116.8);
  descend('castle-keep', 0.15, 123.5);
  for (const id of ['castle-stair-west', 'castle-stair-south']) {
    for (let step = 1; step <= 28; step++) descend(id, (step - 0.5) / 28, 104.2 + step * 0.25);
  }
});

test('descent in the castle yard stops on the paving, not on the adjacent curtain wall', () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/y1500/town.json.gz', import.meta.url))).toString()) as Town;
  const solids = new Solids(town), ground = () => 105.1;
  assert.equal(solids.raisedFloor(214, 115, 104.11), 104.11);
  assert.equal(solids.raisedFloor(240, 125, 107), 107);
  for (const [x, z] of [[240, 125], [245, 125], [233.77, 125.33]]) {
    const eye = new FreeEye();
    eye.at = toLngLat(x, z);
    eye.altitude = 140;
    const map = {
      floorAt: () => solids.raisedFloor(x, z, ground()), setNear() {}, jumpTo() {},
      topAt: (at: FreeEye['at']) => solids.top(at, ground),
      blocked: (at: FreeEye['at'], y: number) => solids.blocked(at, y, ground),
    };
    for (let i = 0; i < 180; i++) {
      const before = eye.altitude;
      eye.fly(0, -1, false, 1 / 30);
      eye.hold(map, eye.at, before);
      eye.show(map, 800);
    }
    assert.ok(Math.abs(eye.altitude - (106.12 + EYE)) < 0.001);
    assert.equal(map.blocked(eye.at, eye.altitude), false);
  }
  assert.equal(solids.blocked(toLngLat(233.15, 125.01), 107.82, ground), true);
});

test('a Shift frame cannot skip the 60 cm castle forewall, but can fly over it', () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/y1500/town.json.gz', import.meta.url))).toString()) as Town;
  const solids = new Solids(town), ground = () => 100;
  const map = { blocked: (at: FreeEye['at'], y: number) => solids.blocked(at, y, ground) };
  const start = moved(FORUM, 260.9, -154.3);
  assert.equal(map.blocked(start, 101.7), false);
  assert.equal(map.blocked(moved(start, 0, 1.4), 101.7), true);
  for (const altitude of [101.7, 120]) {
    const eye = new FreeEye();
    eye.at = start; eye.altitude = altitude; eye.pace = CRUISE * 3;
    eye.fly(1, 0, true, 1 / 30);
    assert.equal(map.blocked(eye.at, altitude), false);
    const target = eye.at;
    eye.hold(map, start, altitude);
    if (altitude === 120) assert.deepEqual(eye.at, target);
    else {
      assert.ok(metresFrom(eye.at, start)[1] < 1.4);
      assert.equal(map.blocked(eye.at, altitude), false);
      assert.equal(eye.pace, 0);
    }
  }
});

test('every kind of the castle has its entries, each inside its own years', () => {
  assert.deepEqual(Object.keys(CASTLE).filter((kind) => !VOLUMES.some((m) => m.kind === kind)), []);
  for (const it of [...VOLUMES, ...WALLS]) { assert.ok(it.source.length > 20, it.id); if (it.trust === 'guess') assert.match(it.source, /guess/i, `${it.id} does not say it is a guess`); }
});

test('whole numbers, known materials, feet in the ground, no more triangles than its share', () => {
  each((it, year, detail, amiss) => {
    const { all, names } = drawn((kit) => CASTLE[it.kind](kit, it, slope, detail, year)), n = all.length / 9, strange = names.filter((m) => !PALETTE[m]);
    if (!all.every(Number.isFinite)) amiss('not a number'); if (strange.length) amiss(`no such colour: ${strange}`);
    if (!(n > 4 && n <= [15000, 3000, 300][detail])) amiss(`${n} triangles`);
    if (!RAISED.includes(it.kind) && !(bounds(all, 1)[0] < -0.3)) amiss(`hangs at ${bounds(all, 1)[0]}`);
  });
});

test('a volume keeps to its outline and its height', () => {
  each((it, year, detail, amiss) => {
    const { all } = drawn((kit) => CASTLE[it.kind](kit, it, flat, detail, year)), [w, d, h] = it.size, more = it.kind === 'castleTowerFive' ? 8 : 1.6, [x0, x1] = bounds(all, 0), [z0, z1] = bounds(all, 2), top = bounds(all, 1)[1];
    if (!(x0 > -w / 2 - more && x1 < w / 2 + more && z0 > -d - more && z1 < more)) amiss(`x ${x0.toFixed(1)} … ${x1.toFixed(1)}, z ${z0.toFixed(1)} … ${z1.toFixed(1)} of ${w} × ${d}`);
    if (!(top < h + (it.look?.chimney ? 12 : 2.4) && top > h - 2.4)) amiss(`${top.toFixed(1)} high of ${h}`);
  });
});

test('its outline on the map is where its box stands', () => {
  for (const it of VOLUMES) if (it.outline?.length) {
    const back = frameOf(it.at, it.turn, 0).invert(), own = it.outline.map(([x, z]) => new Vector3(x, 0, z).applyMatrix4(back)), [w, d] = it.size;
    for (const p of own) assert.ok(Math.abs(p.x) < w / 2 + 1 && p.z < 1 && p.z > -d - 1, `${it.id}: a corner at ${p.x.toFixed(1)}, ${p.z.toFixed(1)} of ${w} × ${d}`);
  }
});

test('closed from every side: nobody looks into a volume from outside', () => {
  const sides = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0.001], [1, 0.7, 1], [-1, 0.7, 1], [1, 0.7, -1], [-1, 0.7, -1]] as const;
  each((it, year, detail, amiss) => {
    const { all } = drawn((kit) => CASTLE[it.kind](kit, it, flat, detail, year));
    for (const dir of sides) { const share = holes(all, dir, 0.25); if (share > [0.01, 0.01, 0.03][detail]) amiss(`${(share * 100).toFixed(1)}% of it is seen from inside, looked at from ${dir}`); }
  });
});

test('its walls are drawn soundly and as high over the sea as the base has them', () => {
  const list: string[] = [], ground = () => 100;
  for (const wall of WALLS) for (const year of yearsOf(wall)) for (const detail of [0, 1, 2] as const) {
    const { all, names } = drawn((kit) => buildWall(kit, wall, ground, detail, year)), top = bounds(all, 1)[1], levels = wall.level == null ? [100 + wall.height] : [wall.level].flat(), towers = Math.max(0, ...wall.towers.map((t) => t.up), ...wall.gates.map((g) => g.towers ? g.up ?? 3 : 0)), want = Math.max(...levels);
    if (!all.length || !all.every(Number.isFinite)) list.push(`${wall.id} ${year}/${detail}: not a number`);
    if (names.some((n) => !PALETTE[n])) list.push(`${wall.id}: no such colour ${names.filter((n) => !PALETTE[n])}`);
    if (!(top > want - 0.6 && top < want + towers + (wall.teeth ? 2.6 : 1.2))) list.push(`${wall.id} ${year}/${detail}: its top at ${top.toFixed(1)}, not ${want}`);
  }
  assert.deepEqual(list, []);
});

/** Where two pieces of line cross; nothing where they do not. */
function cross(a: P, b: P, c: P, d: P): P | undefined {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], n = r[0] * s[1] - r[1] * s[0]; if (Math.abs(n) < 1e-9) return undefined;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / n, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / n;
  return t < 0 || t > 1 || u < 0 || u > 1 ? undefined : [a[0] + r[0] * t, a[1] + r[1] * t];
}
const inside = ([x, z]: P, ring: readonly P[]) => { let on = false; ring.forEach((a, k) => { const b = ring[(k + 1) % ring.length]; if (a[1] > z !== b[1] > z && x < a[0] + (z - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) on = !on; }); return on; };
const pairs = (line: readonly P[], closed = false): [P, P][] => line.map((a, k): [P, P] => [a, line[(k + 1) % line.length]]).slice(0, closed ? undefined : -1);
test('the streets go through its gates, not through its walls and houses', () => {
  const list = new Set<string>(), near = (s: Street) => s.line.some(([x, z]) => x > 150 && x < 330 && z > 40 && z < 210);
  for (const { year } of YEARS) for (const street of STREETS) if (stands(street, year) && near(street)) {
    const ways = pairs(street.line, street.kind === 'square');
    for (const wall of WALLS as Wall[]) if (stands(wall, year)) for (const [a, b] of ways) for (const [c, d] of pairs(wall.line, wall.closed)) {
      // (a square's edge may run in under the very end of a wall)
      const p = cross(a, b, c, d); if (p && !(street.kind === 'square' && Math.min(...[wall.line[0], wall.line[wall.line.length - 1]].map((e) => Math.hypot(e[0] - p[0], e[1] - p[1]))) < 1) && !wall.gates.some((g) => stands(g, year) && Math.hypot(g.at[0] - p[0], g.at[1] - p[1]) < g.width / 2)) list.add(`${year}: ${street.id} through ${wall.id} at ${p.map((v) => v.toFixed(1))}`);
    }
    for (const it of VOLUMES) if (stands(it, year) && it.outline?.length && it.kind !== 'castleTank') for (const [a, b] of ways) for (let t = 0; t <= 1; t += 0.05) { const p: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (inside(p, it.outline)) list.add(`${year}: ${street.id} through ${it.id} at ${p.map((v) => v.toFixed(0))}`); }
  }
  assert.deepEqual([...list], []);
});

test('in every year with a gate over the way out of the town a road runs under it', () => {
  const doors = ['porta-do-sol', 'town-gate', 'town-gate-late', 'arco-baixo', 'arco-grande'], list: string[] = []; let tried = 0;
  for (const { year } of YEARS) for (const wall of WALLS) if (stands(wall, year)) for (const g of wall.gates) if (doors.includes(g.id) && stands(g, year)) {
    tried++; if (!STREETS.some((s) => s.kind !== 'square' && stands(s, year) && pairs(s.line).some(([a, b]) => pairs(wall.line).some(([c, d]) => { const p = cross(a, b, c, d); return p && Math.hypot(p[0] - g.at[0], p[1] - g.at[1]) < g.width / 2; })))) list.push(`${year}: no road under ${g.id}`);
  }
  assert.ok(tried > 7); assert.deepEqual(list, []);
});
