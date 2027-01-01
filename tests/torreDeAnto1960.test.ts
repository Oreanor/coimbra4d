import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { COBBLES, GARDEN, GATE, NORTH_EAST, SIDE_DOOR, SOUTH_EAST, TABLET, WICKET, openings } from '../lib/town/monuments/torreDeAnto.ts';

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
  const setts = at('setts'), near = (x: number, z: number) => setts.reduce((a, p) => Math.hypot(p.x - x, p.z - z) < Math.hypot(a.x - x, a.z - z) ? p : a);
  assert.ok(Math.abs(near(...NORTH_EAST).y - 59.6) < 0.15 && Math.abs(near(...SOUTH_EAST).y - 58.65) < 0.15);
  assert.ok(Math.abs(near(NORTH_EAST[0], NORTH_EAST[1] - 0.6).y - GATE.sill) < 0.35);
  let s = 0; for (let i = 1; i < GARDEN.length; i++) { const [a, b] = [GARDEN[i - 1], GARDEN[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (WICKET.s >= s && WICKET.s < s + l) { const k = (WICKET.s - s) / l, lane = a[2] + (b[2] - a[2]) * k; assert.ok(Math.abs(near(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k).y - lane) < 0.3); } s += l; }
  // the rows do not fold: each lies south of the one before it and runs from the tower outward
  for (let i = 1; i < COBBLES.length; i++) COBBLES[i].forEach((p, j) => assert.ok(p[1] > COBBLES[i - 1][j][1] + 1)); for (const r of COBBLES) for (let j = 1; j < r.length; j++) assert.ok(r[j][0] > r[j - 1][0]);
});

test('the lane of 1960 keeps to its outline and is cheap from afar', () => {
  const it = one('anto-lane-1936'); const count = (d: 0 | 1 | 2) => [...build(it, 1960, d).values()].reduce((n, g) => n + (g.getIndex()?.count ?? g.getAttribute('position').count) / 3, 0), n = [count(0), count(1), count(2)];
  assert.ok(n[0] < 6000 && n[1] < n[0] / 2 && n[2] < n[1], n.join(' '));
  for (const g of build(it, 1960).values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) assert.ok(p.getX(i) > -10.5 && p.getX(i) < 12 && p.getZ(i) > -17 && p.getZ(i) < 17.5 && p.getY(i) < 7); }
});
