import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { COBBLES, GARDEN, GATE, NORTH_EAST, SIDE_DOOR, SOUTH_EAST, TABLET, WICKET, openings } from '../lib/town/monuments/torreDeAnto.ts';
import { GARDEN_WALL, antoYardLevel } from '../lib/town/monuments/antoYard.ts';
import { RIBAS_BOX, ribasGround } from '../scripts/town/ribasGround.mjs';

// The Torre de Anto about 1960 (ticket 1200): dossiers/year-1960/torre-de-anto.md.
const ALL = JSON.parse(fs.readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const one = (id: string) => ALL.find((m) => m.id === id)!;
const GONE = JSON.parse(fs.readFileSync(new URL('../data/gone-houses.json', import.meta.url), 'utf8')) as { id: string; from: number; to: number; yard?: boolean; outline: [number, number][] }[];
const build = (it: Monument, year: number, detail: 0 | 1 | 2 = 0, ground = -1) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => ground, detail, year); return kit.finish(); };
const inside = (x: number, z: number, ring: readonly (readonly [number, number])[]) => { let c = false; for (let i = 0; i < ring.length; i++) { const [a, b] = ring[i], [d, e] = ring[(i + ring.length - 1) % ring.length]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };

test('the levels of the tower are those of the two cards and of the laser survey', () => {
  const it = one('anto'), floor = it.floor!;
  // eave and ridge, m over the sea: DGT 2024
  assert.ok(Math.abs(floor + it.size[2] - 68.72) < 0.1); assert.ok(Math.abs(floor + it.size[2] - 1.42 - 67.3) < 0.1);
  // the sides of the lane, solved on both cards: sill and crown
  const [pair, upper] = openings(3, true), level = (o: { y0: number; spring: number; rise: number }) => [floor + o.y0, floor + o.spring + o.rise];
  assert.equal(pair.length, 2); for (const q of pair) { const [lo, hi] = level(q.o); assert.ok(Math.abs(lo - 61.82) < 0.15 && Math.abs(hi - 63.9) < 0.15); }
  const [lo, hi] = level(upper[0].o); assert.ok(Math.abs(lo - 65.6) < 0.15 && Math.abs(hi - 66.87) < 0.15);
  assert.ok(Math.abs(floor + TABLET.y0 - 62.53) < 0.1 && Math.abs(floor + SIDE_DOOR.y0 - 61.2) < 0.1);
});

test('before the top storey the walls end over the same windows', () => {
  const old = one('anto-old'), eave = old.size[2] - 1.42;
  for (const side of [0, 1, 2, 3]) for (const row of openings(side, false)) for (const { o } of row) assert.ok(o.spring + o.rise < eave - 0.5, `side ${side}`);
  for (const side of [0, 2, 3]) assert.equal(openings(side, true).length, openings(side, false).length + 1);
});

test('in the windows of 1960 there is glass behind white bars, and the tablet hangs there since 1915', () => {
  const it = one('anto'), parts = build(it, 1960), then = build(it, 1873);
  for (const m of ['glass', 'white', 'marble', 'tileOld', 'brick']) assert.ok(parts.has(m), m);
  assert.ok(!then.has('marble') && build(it, 2026).has('tile'));
  for (const p of parts.values()) assert.ok(p.getAttribute('position').array.every(Number.isFinite));
});

test('no house stands on the open ground before the tower in 1960', () => {
  const [x, z] = [(NORTH_EAST[0] + SOUTH_EAST[0]) / 2, (NORTH_EAST[1] + SOUTH_EAST[1]) / 2];
  for (const h of GONE) if (!h.yard && h.from <= 1960 && h.to > 1960) for (let d = 1; d < 9; d += 1) assert.ok(!inside(x + d, z - d * 0.3, h.outline), h.id);
});

test('the cobbles reach the tower, the doorway and the wicket without a step', () => {
  const it = one('anto-lane-1936'), m = frameOf(it.at, it.turn, it.floor!), parts = build(it, 1960, 0, -9), at = (key: string) => { const p = parts.get(key)!.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i).applyMatrix4(m)); };
  const setts = at('cobbles'), near = (x: number, z: number) => setts.reduce((a, p) => Math.hypot(p.x - x, p.z - z) < Math.hypot(a.x - x, a.z - z) ? p : a);
  assert.ok(Math.abs(near(...NORTH_EAST).y - 59.6) < 0.15 && Math.abs(near(...SOUTH_EAST).y - 58.65) < 0.15);
  assert.ok(Math.abs(near(NORTH_EAST[0], NORTH_EAST[1] - 0.6).y - GATE.sill) < 0.35);
  let s = 0; for (let i = 1; i < GARDEN.length; i++) { const [a, b] = [GARDEN[i - 1], GARDEN[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (WICKET.s >= s && WICKET.s < s + l) { const k = (WICKET.s - s) / l, lane = a[2] + (b[2] - a[2]) * k; assert.ok(Math.abs(near(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k).y - lane) < 0.3); } s += l; }
  // the rows do not fold: each lies south of the one before it and runs from the tower outward
  for (let i = 1; i < COBBLES.length; i++) COBBLES[i].forEach((p, j) => assert.ok(p[1] > COBBLES[i - 1][j][1] + 1)); for (const r of COBBLES) for (let j = 1; j < r.length; j++) assert.ok(r[j][0] > r[j - 1][0]);
});

test('the lane of 1960 keeps to its outline and is cheap from afar', () => {
  const it = one('anto-lane-1936'); const count = (d: 0 | 1 | 2) => [...build(it, 1960, d).values()].reduce((n, g) => n + (g.getIndex()?.count ?? g.getAttribute('position').count) / 3, 0), n = [count(0), count(1), count(2)];
  assert.ok(n[0] < 6000 && n[1] < n[0] / 2 && n[2] < n[1], n.join(' '));
  for (const g of build(it, 1960).values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) assert.ok(p.getX(i) > -10.5 && p.getX(i) < 15 && p.getZ(i) > -17 && p.getZ(i) < 17.5 && p.getY(i) < 7); }
});

test('the platform before the south door ends where the two cards and the laser survey have it', () => {
  const it = ALL.find((m) => m.id === 'colegio-novo-south')!, m = frameOf(it.at, it.turn, it.floor!), top: Vector3[] = [];
  for (const g of build(it, 1960, 0, -3).values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const v = new Vector3().fromBufferAttribute(p, i).applyMatrix4(m); if (Math.abs(v.y - 61.25) < 0.02 && v.x > -219 && v.x < -205 && v.z > -96 && v.z < -86) top.push(v); } }
  const east = Math.max(...top.map((v) => v.x)), south = Math.max(...top.map((v) => v.z)); // survey: 61.2 m as far as x −210, z −89
  assert.ok(Math.abs(east + 209.7) < 0.6 && Math.abs(south + 89) < 0.3, `${east.toFixed(2)}, ${south.toFixed(2)}`);
});

// The walled garden over the lane (review of 2 January 2027): wall, foot and level by the laser survey of 2024, x, z, foot, garden.
const SURVEY = [[-210, -72, 58.9, 61.1], [-211.7, -70.5, 58.8, 61.2], [-212.9, -69, 58.3, 61], [-214.5, -67.5, 58, 61.4], [-216.1, -66, 57.4, 61.3], [-217.5, -64.5, 57, 61]];
test('the garden across the lane is level behind its wall, and the cobbles come to the foot of it', () => {
  for (const [x, z, foot, top] of SURVEY) {
    const w = GARDEN_WALL.reduce((a, p) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? p : a);
    assert.ok(Math.hypot(w[0] - x, w[1] - z) < 0.4 && Math.abs(w[2] - foot) < 0.2 && Math.abs(w[3] - top) < 0.2, `${x}, ${z}: ${w}`);
    for (const year of [1960, 2026]) assert.ok(Math.abs(antoYardLevel(x + 2.5, z + 1, year)! - top) < 0.45, `${x}, ${z}: ${antoYardLevel(x + 2.5, z + 1, year)}`);
  }
  // the lane's last stones: under the wall or at it, and no higher than its foot
  for (const row of COBBLES) { const [x, z, y] = row[row.length - 1]; if (z < -73.5 || z > -64) continue; const w = GARDEN_WALL.reduce((a, p) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? p : a); assert.ok(Math.hypot(w[0] - x, w[1] - z) < 1.3 && Math.abs(w[2] - y) < 0.35, `${row[row.length - 1]}: ${w}`); }
  assert.equal(antoYardLevel(-219, -68, 1960), null); assert.equal(antoYardLevel(-210, -66, 1873), null);
});

test('the land of the map lies under the garden, and its trees stand on it', () => {
  // (60.4 and 52.1: the relief of the map at the two points the list leaves alone)
  const pace = 7.296808, at = (x: number, z: number) => { const u = (x - RIBAS_BOX[0]) / pace, v = (z - RIBAS_BOX[1]) / pace, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h = (p: number, q: number) => ribasGround(RIBAS_BOX[0] + p * pace, RIBAS_BOX[1] + q * pace, q === 5 ? 60.4 : 52.1, 1960); return h(i, j) * (1 - a) * (1 - b) + h(i + 1, j) * a * (1 - b) + h(i, j + 1) * (1 - a) * b + h(i + 1, j + 1) * a * b; };
  for (let x = -216; x < -204.5; x += 1) for (let z = -72; z < -59; z += 1) { const y = antoYardLevel(x, z, 1960); if (y !== null && y > 60) assert.ok(at(x, z) < y - 0.1, `${x}, ${z}: land ${at(x, z).toFixed(2)}, garden ${y.toFixed(2)}`); }
  for (const [x, z, foot] of GARDEN_WALL.slice(3, 10)) assert.ok(at(x, z) < foot + 0.45, `${x}, ${z}: land ${at(x, z).toFixed(2)}, foot ${foot}`);
  const trees = (JSON.parse(fs.readFileSync(new URL('../data/greens.json', import.meta.url), 'utf8')) as { id: string; at?: [number, number][] }[]).filter((g) => g.id.startsWith('anto-yard-trees')); assert.ok(trees.length);
  for (const g of trees) for (const [x, z] of g.at!) assert.ok((antoYardLevel(x, z, 1960) ?? 0) > 56, `${x}, ${z}`);
});

test('the garden walls are closed on both sides and the garden is cheap from afar', () => {
  const it = one('anto-yard'), m = frameOf(it.at, it.turn, it.floor!), n = ([0, 1, 2] as const).map((d) => { let t = 0; for (const g of build(it, 1960, d).values()) t += (g.getIndex()?.count ?? g.getAttribute('position').count) / 3; return t; });
  assert.ok(n[0] < 4000 && n[1] < n[0] / 2 && n[2] < n[1], n.join(' '));
  // a face to the lane and one to the garden at the same height, half way down the lane
  const g = build(it, 1960).get('rubbleGrey')!, p = g.getAttribute('position'), q = g.getAttribute('normal'), ix = g.getIndex(), seen = new Set<string>(), N = (ix?.count ?? p.count);
  for (let i = 0; i < N; i += 3) { const k = ix ? ix.getX(i) : i, v = new Vector3().fromBufferAttribute(p, k).applyMatrix4(m), o = new Vector3().fromBufferAttribute(q, k).transformDirection(m); if (v.x > -217 && v.x < -210 && v.z < -64.5 && Math.abs(o.y) < 0.2) seen.add(o.x + o.z < 0 ? 'lane' : 'garden'); }
  assert.deepEqual([...seen].sort(), ['garden', 'lane']);
});
