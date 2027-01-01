import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { planchard589Seeds, planchardPlot } from '../lib/town/planchard589.ts';
import { BATHS, COURT, GARDEN, planchardCuts, SLOPE, WING } from '../lib/town/planchardYard.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = (JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as { houses: House[] }).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
type Point = [string, number, number, number];
const points = (seed: number, detail: 0 | 1 | 2 = 0): Point[] => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()].flatMap(([name, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i): Point => [name, p.getX(i), p.getY(i), p.getZ(i)]); }); };
const close = (a: number, b: number, by: number, what: string) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} and ${b}`);
/** Back to metres along and behind the front of the wing or the garden wing. */
const inWing = (x: number, z: number) => [-.418 * (x + 642.4) - .908 * (z - 1319.1), -.908 * (x + 642.4) + .418 * (z - 1319.1)];
const inGarden = (x: number, z: number) => [-.691 * (x + 716.8) + .723 * (z - 1234.8), .723 * (x + 716.8) + .691 * (z - 1234.8)];
const BATH = 228877289, ROOMS = 1364397668;

test('every building is there and is recognised when its plot moves a little', () => {
  assert.equal(planchard589Seeds.length, 8);
  for (const seed of planchard589Seeds) { const h = of(seed); assert.ok(h, String(seed)); const moved = planchardPlot({ ...h, outline: h.outline!.map(([x, z]) => [x + .4, z - .3]) }); assert.ok(moved.lidar, String(seed)); assert.ok(planchardPlot(h).outline!.length >= 4); }
});

test('the wing: two flat halves, a higher box of rusted steel, seven bays in front and ten behind', () => {
  const p = points(BATH), top = (name: string) => Math.max(...p.filter(q => q[0] === name).map(q => q[2]));
  close(top('terracottaBrown'), 33.8, .1, 'top of the box'); close(Math.max(...p.filter(q => q[0] === 'white').map(q => q[2])), 31.25, .05, 'top of the frames');
  // Glass before the balconies: one sheet to a bay, two storeys in front and one behind
  const sheets = (v: number) => new Set(p.filter(q => q[0] === 'glassFrost' && Math.abs(inWing(q[1], q[3])[1] - v) < .1).map(q => `${Math.round(inWing(q[1], q[3])[0] * 10)} ${Math.round(q[2] * 10)}`)).size;
  assert.equal(sheets(.1), 7 * 2 * 4); assert.equal(sheets(29.5), 10 * 4);
});

test('nothing of the box stands out over the cottages', () => {
  for (const [name, x, y, z] of points(BATH)) { const [u, v] = inWing(x, z); if (name === 'terracottaBrown' && y > 31) assert.ok(u < 34.9 || v < 16.75, `${u} ${v} ${y}`); }
});

test('both hollows are cut out of the land down to the floor of the baths, and only they', () => {
  assert.equal(planchardCuts.length, 2);
  const cut = (u: number, v: number, y = 23) => planchardCuts.some(c => inCut(c, ...WING(u, v), y, 2026));
  assert.ok(cut((COURT.u0 + COURT.u1) / 2, -1)); assert.ok(cut(15, 40)); assert.ok(!cut(15, SLOPE.v1 + .5)); assert.ok(!cut(COURT.u0 - .5, 0)); assert.ok(!cut(25, 40));
  assert.ok(!planchardCuts.some(c => inCut(c, ...WING(15, 40), 23, 1960)));
  close(Math.min(...points(BATH).filter(q => q[0] === 'lawn').map(q => q[2])), BATHS, .01, 'foot of the lawn');
});

test('the garden wing is open to the sky over both courts', () => {
  for (const detail of [0, 1, 2] as const) for (const [name, x, y, z] of points(ROOMS, detail)) { const [u, v] = inGarden(x, z); if (u > 4 && u < 26 && v > 8.2 && v < 12.7 || u > 37 && u < 46.5 && v > 8.4 && v < 13) assert.ok(y < 25.2, `${name} ${detail} ${u.toFixed(1)} ${v.toFixed(1)} ${y}`); }
  const columns = points(ROOMS).filter(q => q[0] === 'limeAsh' && Math.abs(q[2] - 26.15) < .01); assert.ok(columns.length > 16 * 2 * 10);
  close(GARDEN(0, 0)[0], -716.8, .01, 'corner');
});

test('the covered way reaches the wall of the palace, and the pool has half-round steps at its northern end', () => {
  const roof = points(1809683122).filter(q => q[0] === 'limeSmoke'), at = (x: number, z: number, y: number) => roof.some(q => Math.hypot(q[1] - x, q[3] - z) < .05 && Math.abs(q[2] - y) < .02);
  assert.ok(at(-697.8, 1234, 28.02)); assert.ok(at(-696.1, 1236.5, 28.02)); assert.ok(at(-701.8, 1236.2, 26.44)); assert.ok(at(-706.4, 1240.3, 26.44));
  const pale = points(BATH).filter(q => q[0] === 'azulejoSky').map(q => inWing(q[1], q[3])); assert.ok(pale.length); close(Math.max(...pale.map(p => p[0])), 55.5 + 2 * .68, .05, 'second step'); close(Math.min(...pale.map(p => p[0])), 55.5, .05, 'edge of the pool');
  // No terrace over the steps
  assert.ok(!points(BATH).some(q => q[0] === 'slabPale' && q[2] > 23 && Math.hypot((inWing(q[1], q[3])[0] - 55.5) / 2, (inWing(q[1], q[3])[1] - 42.7) / 3.1) < .97 && inWing(q[1], q[3])[0] > 55.6));
});
