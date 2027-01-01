import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { ORIGIN_TILE, TILE_METRES } from '../lib/town/coordinates.ts';
import { sereiaCascade, sereiaGate, SEREIA } from '../lib/town/monuments/sereia.ts';
import { sereiaCast } from '../lib/town/monuments/sereiaCast.ts';
import { level } from '../lib/town/monuments/sereiaCourt.ts';
import { TILE_CELL, tilePictures } from '../lib/town/monuments/sereiaTiles.ts';
import { mould } from '../lib/town/monuments/bronze.ts';
import { SEREIA_BOX, sereiaGround } from '../scripts/town/sereiaGround.mjs';
import type { Builder } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';

const rows = JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[], of = (id: string) => rows.find((m) => m.id === id)!;
const pace = TILE_METRES / 256, [west, north, east, south] = SEREIA_BOX;
/** The land between the points of the new relief, the metres over the sea; outside them the wood is taken level. */
const relief = (x: number, z: number) => { const i = Math.floor((x - west) / pace), j = Math.floor((z - north) / pace), a = (x - west) / pace - i, b = (z - north) / pace - j, at = (p: number, q: number) => sereiaGround(west + (i + p) * pace, north + (j + q) * pace, x < 575 ? 66.1 : 71); return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b; };
const local = (m: Monument) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return (u: number, v: number) => relief(m.at[0] + oz * u + ox * v, m.at[1] - ox * u + oz * v) - m.floor!; };
function build(kind: Builder, id: string, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(), m = of(id); kind(kit, m, local(m), detail, year); const by = new Map<string, [number, number, number][]>();
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); by.set(name, Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])); }
  return by;
}
const top = (by: Map<string, [number, number, number][]>, x0: number, x1: number) => Math.max(...[...by.values()].flat().filter(([x]) => x > x0 && x < x1).map((p) => p[1]));

test('the register and the drawings have the gate and the cascade in one place', () => {
  for (const id of ['sereia-gate', 'sereia-cascade'] as const) { assert.deepEqual(of(id).at, [...SEREIA[id].at]); assert.equal(of(id).floor, SEREIA[id].floor); assert.deepEqual(of(id).size, [...SEREIA[id].size]); }
});
test('its points are the points of the relief itself, and the land keeps under the platform', () => {
  for (const [v, o] of [[west, ORIGIN_TILE[0]], [north, ORIGIN_TILE[1]], [east, ORIGIN_TILE[0]], [south, ORIGIN_TILE[1]]] as const) { const k = v / pace + o % 1 * 256 - 0.5; assert.ok(Math.abs(k - Math.round(k)) < 0.01, `${v}: ${k}`); }
  assert.equal(sereiaGround(600, -40, 70, 1700), 70); assert.equal(sereiaGround(0, 0, 12.5), 12.5);
  const land = local(of('sereia-cascade'));
  for (let u = -10; u <= 10; u += 1) for (let v = 0; v <= 18; v += 1) assert.ok(land(u, v) < 0.02, `${u} ${v}: ${land(u, v).toFixed(2)}`);
  // the floor of the court by the laser of 2024: 66.77 before the steps, 66.53 at the end of its walls; no grass comes through it
  for (const [v, h] of [[24, 66.76], [48, 66.65], [66, 66.53]] as const) assert.ok(Math.abs(level(0, v) + 67.67 - h) < 0.05, `${v}: ${(level(0, v) + 67.67).toFixed(2)}`);
  for (let u = -9.5; u <= 9.5; u += 0.5) for (let v = 20; v <= 88; v += 1) assert.ok(land(u, v) < level(u, v) - 0.03, `${u} ${v}: ${(land(u, v) - level(u, v)).toFixed(2)}`);
});
test('the gate has the heights of the photographs, the crowns of its figures included', () => {
  const by = build(sereiaGate, 'sereia-gate', 0, 2026);
  assert.ok(Math.abs(top(by, -0.6, 0.6) - 8.93) < 0.06, `${top(by, -0.6, 0.6)}`);
  for (const s of [-1, 1]) { const y = top(by, Math.min(s * 2.7, s * 3.6), Math.max(s * 2.7, s * 3.6)); assert.ok(y > 7.2 && y < 7.8, `${y}`); }
});
test('the cascade reaches the ball of its needle, and its look follows the year', () => {
  const now = build(sereiaCascade, 'sereia-cascade', 0, 2026), old = build(sereiaCascade, 'sereia-cascade', 0, 1905);
  for (const by of [now, old]) assert.ok(Math.abs(top(by, -0.2, 0.2) - 11.67) < 0.05);
  // moss on bare tufa today, clipped green then; the basin in front came later
  assert.ok(now.has('leafLime') && !old.has('leafLime'));
  const pool = (by: typeof now) => by.get('water')!.some(([, , z]) => z > 8 && z < 15); assert.ok(pool(now) && !pool(old));
});
test('every figure is cast near and far, and every colour is in the palette', () => {
  const names = ['faith', 'charity', 'children', 'hope', 'mary', 'matthew', 'mark', 'luke', 'john'];
  for (const n of names) { const near = mould(sereiaCast[n]), far = mould(sereiaCast[n + '-far']); assert.ok(near.indices.length / 3 > 10000 && near.indices.length / 3 <= 32767 && near.vertices.length <= 32767, n); assert.ok(far.indices.length < near.indices.length / 8, n); }
  for (const detail of [0, 1, 2] as const) for (const year of [1777, 1905, 2026]) for (const by of [build(sereiaGate, 'sereia-gate', detail, year), build(sereiaCascade, 'sereia-cascade', detail, year)]) for (const [name, points] of by) { assert.ok(name in PALETTE, name); assert.ok(points.flat().every(Number.isFinite), name); }
});
test('the two pictures of tiles fill their ovals', () => {
  assert.equal(tilePictures.length, 2);
  for (const p of tilePictures) { assert.ok(Math.abs(p.length * TILE_CELL - 2.74) < 0.06); assert.ok(p.every((r) => r.length === p[0].length && /^[.0-4]+$/.test(r))); assert.ok(p.join('').replaceAll('.', '').length > 2200); }
});
