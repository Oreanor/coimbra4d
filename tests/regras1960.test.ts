import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, surveyedPlot } from '../lib/town/houses.ts';
import { REGRAS_ROW as ROW } from '../lib/town/regras1960.ts';
import { FRONTS, YARD } from '../lib/town/monuments/regrasAvenue.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

// Rua João das Regras as on the photograph of 1957 and the cards of 1953–1955 (dossiers/year-1960/joao-das-regras-houses.md).
const read = (slice: string) => JSON.parse(gunzipSync(readFileSync(`public/${slice}/town.json.gz`)).toString()).houses as House[];
const today = read('today'), old = read('y1934');
/** The house as the build of 1960 has it: without the survey of today. */
const house = (seed: number): House => { const h = { ...(today.find((h) => h.seed === seed) ?? old.find((h) => h.seed === seed))! }; delete h.lidar; delete h.front; return h; };
function look(seed: number, detail: 0 | 1 | 2 = 0, year = 1960) {
  const h = house(seed), kit = new MeshKit(), points: [number, number, number, string][] = []; buildHouse(kit, h, year, detail, () => h.foot);
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) points.push([p.getX(i), p.getY(i), p.getZ(i), name]); }
  const plot = surveyedPlot(h, year), [a, b] = plot.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  // metres along the front from its left end, over the sea, and out to the street
  return { plot, l, points: points.map(([x, y, z, m]) => ({ u: (x - a[0]) * t[0] + (z - a[1]) * t[1], y, out: -(x - a[0]) * t[1] + (z - a[1]) * t[0], m })) };
}

test('every house of the row is drawn whole at each level of detail', () => {
  for (const [name, seed] of Object.entries(ROW)) for (const detail of [0, 1, 2] as const) {
    const { points } = look(seed, detail);
    assert.ok(points.length > 50, name); assert.ok(points.every((p) => [p.u, p.y, p.out].every(Number.isFinite)), `${name} ${detail}`);
  }
});
test('all fronts look on the street, in one line with the edge of its pavement', () => {
  for (const [name, seed] of Object.entries(ROW)) {
    const { plot } = look(seed, 2), [a, b] = plot.outline!;
    for (const p of [a, b]) assert.ok(Math.min(...FRONTS.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))) < 0.1, `${name} ${p}`);
    assert.ok(Math.sin(plot.turn * Math.PI / 180) > 0 && Math.cos(plot.turn * Math.PI / 180) < 0, `${name} turned ${plot.turn}`); // to the south-east
  }
});
test('the tops of the fronts stand as high as on the photograph, metres over the sea', () => {
  // worked out from the camera of delcampe-795994697; the far house is half way between it and the laser of 2024
  const seen: [number, number, number, number, number][] = [[ROW.BAY, 9.5, 20, 34.75, 0.6], [ROW.TWIN, 0.4, 2.2, 34.9, 0.4], [ROW.LOW, 1, 11, 31.6, 0.4], [ROW.LEDGE, 3, 11, 34.5, 0.6], [ROW.GABLET, 1, 4, 31.9, 0.5], [ROW.TALL, 1, 13, 35.7, 0.6]];
  for (const [seed, from, to, y, near] of seen) { const top = Math.max(...look(seed).points.filter((p) => p.u > from && p.u < to && p.out > -0.5 && p.out < 0.5).map((p) => p.y)); assert.ok(Math.abs(top - y) < near, `${seed} ${top} ${y}`); }
});
test('the twin house has four stone hats on its parapet and an attic behind it', () => {
  const { points, plot } = look(ROW.TWIN), hats = points.filter((p) => p.m === 'white' && p.y > plot.floor + 13.9 && Math.abs(p.out) < 0.6);
  for (const u of [3.25, 6.65, 13.45, 16.85]) assert.ok(hats.some((p) => Math.abs(p.u - u) < 0.2), String(u));
  assert.ok(points.filter((p) => p.m === 'glass' && p.y > plot.floor + 12.6).every((p) => p.out < -1.5));
  for (const u of [4.95, 15.15]) for (const y of [4.2, 8.15]) assert.ok(points.some((p) => p.m === 'iron' && Math.abs(p.u - u) < 1.1 && p.y > plot.floor + y + 0.6 && p.y < plot.floor + y + 1.3 && p.out > 0.3), `balcony ${u} ${y}`);
});
test('the tall house has its balconies and a blank gable over its neighbour', () => {
  const { points, plot, l } = look(ROW.TALL);
  for (const y of [4, 7, 9.85]) assert.ok(points.some((p) => p.m === 'iron' && p.y > plot.floor + y + 0.8 && p.y < plot.floor + y + 1.1 && p.out > 0.5), String(y));
  assert.ok(!points.some((p) => p.m === 'glass' && p.u < 0.3 && p.out < -0.5), 'no windows in the side wall'); assert.ok(l > 13);
});
test('none of it shows in 1934 or today', () => {
  for (const year of [1934, 2026]) { const h = house(ROW.LOW); assert.notEqual(surveyedPlot(h, year).floor, 22.24); }
});
test('the low house before the bridge stood until after 1960', () => {
  const it = (JSON.parse(readFileSync('data/gone-houses.json', 'utf8')) as { id: string; from: number; to: number; floors: number; kind?: string }[]).find((h) => h.id === 'plan34-535')!;
  assert.ok(it.to > 1960 && it.floors === 1 && it.kind === 'house');
  const l = Math.hypot(YARD.to[0] - YARD.from[0], YARD.to[1] - YARD.from[1]); assert.ok(YARD.gate[1] < l - 3);
});
test('only colours of the palette are used', () => {
  for (const seed of Object.values(ROW)) for (const m of new Set(look(seed).points.map((p) => p.m))) assert.ok(m in PALETTE, m);
});
