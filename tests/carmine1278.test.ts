import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House, P } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { carmine1278House, carmine1278Seeds } from '../lib/town/carmine1278.ts';
import { ringA, ringB, ringC, ringD } from '../lib/town/carmine1278Rings.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { missingHouses } from '../scripts/town/missingHouses.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const plots: { ring: P[]; m: [number, number]; zone: string; built: number }[] = []; missingHouses(plots);
/** As the slice has it, or, until the slice is built anew, as its plan gives it. */
const known = [ringA, ringB, ringC, ringD].map((o, i): House => {
  const seed = carmine1278Seeds[i], there = town.find(h => h.seed === seed); if (there) return there;
  const [p, q] = o, m: P = [o.reduce((s, c) => s + c[0], 0) / o.length, o.reduce((s, c) => s + c[1], 0) / o.length], floor = ground((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  return { at: m, turn: Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI + 180, w: Math.hypot(q[0] - p[0], q[1] - p[1]), d: 15, floor, foot: Math.min(...o.map(([x, z]) => ground(x, z))) - .3, floors: 5, seed, kind: 'house', outline: o, built: 2024, joined: [false, false], open: o.map((_, k) => k) } as unknown as House;
});
const mesh = (h: House, detail: 0 | 1 | 2) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let top = -Infinity, n = 0;
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); top = Math.max(top, p.getY(i)); } } return { top, n }; };
const count = (h: House) => openings(new MeshKit(), h, 2026).map(w => w.floors.map(r => r.length));

test('the list of houses without an outline gives the build the plans of the four', () => {
  for (const [i, o] of [ringA, ringB, ringC, ringD].entries()) { const p = plots.find(p => outlineSeed(p.m) === carmine1278Seeds[i]); assert.ok(p, `${carmine1278Seeds[i]}`); assert.deepEqual(p.ring, o); assert.equal(p.zone, 'outer'); assert.ok(p.built > 2014); }
  const before = plots.length; missingHouses(plots); assert.equal(plots.length, before, 'a second call adds nothing');
});
test('none of the four stands in a neighbour', () => {
  const inside = ([x, z]: P, o: P[]) => o.reduce((w, [ax, az], i) => { const [bx, bz] = o[(i + 1) % o.length]; return (az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax ? !w : w; }, false);
  const own = new Set<number>(carmine1278Seeds), near = [...town.filter(h => h.outline && !own.has(h.seed) && Math.hypot(h.at[0] + 1235, h.at[1] - 295) < 120), ...known];
  for (const a of known) for (const b of near) if (a.seed !== b.seed) { for (const p of a.outline!) assert.ok(!inside(p, b.outline!), `${a.seed} in ${b.seed}`); for (const p of b.outline!) assert.ok(!inside(p, a.outline!), `${b.seed} in ${a.seed}`); }
});
test('heights are absolute: the floor of the slice does not move them', () => {
  for (const h of known) { const made = carmine1278House(h); assert.ok(made.lidar?.parts); assert.deepEqual(carmine1278House({ ...h, floor: h.floor + .5 }).lidar, made.lidar); assert.equal(carmine1278House(made).floor, made.floor); }
});
test('tops agree with the laser and the rays at every distance', () => {
  for (const [i, y] of [90.4, 79.6, 74.9, 74.9].entries()) for (const detail of [0, 1, 2] as const) assert.ok(Math.abs(mesh(known[i], detail).top - y) < .2, `${i} ${detail}: ${mesh(known[i], detail).top}`);
});
test('openings seen from the street stand in their floors', () => {
  const rows = (i: number, k: number) => openings(new MeshKit(), known[i], 2026, ground).filter(w => w.k === k).map(w => w.floors.map(r => r.length));
  // Two blocks in the last house: each counts its own walls, the higher one first. Three small lights one over another stand in the end wall.
  assert.deepEqual(rows(3, 2), [[0, 1, 2, 2, 2], [0, 1, 1, 1]]); assert.deepEqual(rows(3, 0), [[0, 0, 5, 5, 5], [0, 1, 1, 1]]); assert.deepEqual(rows(3, 1), [[0, 0, 2, 2, 2], [0, 6, 6, 6]]);
  assert.deepEqual(rows(2, 2), [[0, 5, 5, 5, 5, 5]]); assert.deepEqual(rows(1, 1), [[0, 4, 4, 4, 4]]);
  for (const h of known) for (const d of [-.03, .03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});
test('far away the four are lighter', () => { for (const h of known) { const n = [0, 1, 2].map(d => mesh(h, d as 0 | 1 | 2).n); assert.ok(n[0] >= n[1] && n[1] >= n[2], `${h.seed}: ${n}`); } });
