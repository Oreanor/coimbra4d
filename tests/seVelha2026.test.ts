import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { coimbraLights } from '../cities/coimbra/lamps.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { seVelha2026Plot, seVelha2026Seeds } from '../lib/town/seVelha2026.ts';
import { unpack } from '../lib/town/unpack.ts';
import { velhaBed, velhaFootway, velhaRing, velhaTerrace } from '../lib/town/monuments/velhaTerrace.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const town = await unpack(readFileSync(new URL('../public/today/town.json.gz', import.meta.url)));
const of = (seed: number) => town.houses.find((h) => h.seed === seed)!;
const rows = (seed: number, edge: number) => openings(new MeshKit(), of(seed), 2026).find((s) => s.k === edge)!.floors;

test('the fronts to the square have the bays of the inventory and of Street View', () => {
  for (const [seed, edge, want] of [[2098528241, 0, [5, 5, 5]], [2098528241, 3, [3, 3, 3]], [215731754, 0, [4, 4, 4]], [1094881539, 7, [3, 3, 3]], [1094881539, 6, [2, 2, 2]], [913364332, 0, [4, 4, 4]],
    [1114621251, 3, [2, 2, 2]], [897522796, 0, [3, 2, 2, 3]], [35725084, 1, [2, 2, 2]], [35725084, 2, [5, 5, 5]], [1461287261, 0, [3, 3]]] as const)
    assert.deepEqual(rows(seed, edge).map((r) => r.length), want, `${seed}, wall ${edge}`);
});

test('no 22–24 is white with a cream wall by no 20, and its parapet stands on its walls', () => {
  const h = of(1094881539), plot = seVelha2026Plot({ ...h, adjoining: undefined });
  assert.equal(plot.floor, 66.9); assert.equal(plot.front!.profile!.eaves, 80.05);
  const k = new MeshKit(), paints = new Set<string>(); buildHouse(k, h, 2026, 1); for (const [name, p] of k.finish()) { paints.add(name); p.dispose(); }
  assert.ok(paints.has('white') && paints.has('limeButter') && !paints.has('ochre') && !paints.has('limePrimrose'));
});

test('every house is drawn whole in finite numbers at each detail', () => {
  for (const seed of seVelha2026Seeds) for (const detail of [0, 1, 2] as const) {
    const k = new MeshKit(); buildHouse(k, of(seed), 2026, detail);
    for (const p of k.finish().values()) { assert.ok(p.getAttribute('position').array.every(Number.isFinite), String(seed)); p.dispose(); }
  }
});

test('the terraces of nos 9-17 have a railing on one straight edge and the deck of the laser survey, the lanterns hang where the photographs have them', () => {
  const k = new MeshKit(), bed = velhaBed(() => 62, 2026, 'largo-da-se-velha'); velhaFootway(k, bed, 'setts', 2026); velhaTerrace(k, bed, 0, 'setts');
  const rail: number[][] = [], deck: number[] = [];
  for (const [name, p] of k.finish()) { const at = p.getAttribute('position'), up = p.getAttribute('normal'); for (let i = 0; i < at.count; i++) { const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]; if (name === 'iron' && x < -120) rail.push([x, y, z]); if (name === 'stone' && up.getY(i) > 0.99 && x > -115.1 && x < -106.8 && z < 14) deck.push(y); } p.dispose(); }
  assert.ok(Math.max(...rail.map((p) => p[1])) < 61.35 + 1 && Math.max(...rail.map((p) => p[1])) > 61.35 + 0.85 && rail.length > 2000);
  // the landing of no 12 runs on into the terrace without a step in its edge: within 0.3 m of the line on the panorama
  for (const [x, , z] of rail.filter(([x]) => x > -136.7 && x < -128.1)) assert.ok(Math.abs(z - (7.2 + 3.2 / 8.6 * (x + 136.7))) < 0.3, `${x} ${z}`);
  assert.ok(deck.filter((y) => Math.abs(y - 63.42) < 0.01).length >= 6);
  // the first and the third bay of nos 16-20 are windows over a wall, the doors between them open on the deck
  const low = rows(1091680824, 0)[0], floor = of(1091680824).floor; for (const i of [0, 2]) assert.ok(Math.abs(floor + low[i].y0 - 64.4) < 0.15, String(floor + low[i].y0)); assert.ok(Math.abs(floor + low[1].y0 - 63.5) < 0.2, String(floor + low[1].y0));
  // three lanterns today, three in 1960, two of them in the same places
  const lit = (year: number) => coimbraLights({ ...town, year, streets: [], monuments: [], walls: [] }, () => 62).filter((l) => l.site === 'largo-da-se-velha').map((l) => `${l.x.toFixed(1)} ${l.z.toFixed(1)}`);
  assert.equal(lit(2026).length, 3); assert.equal(lit(1960).length, 3); assert.equal(lit(2026).filter((l) => lit(1960).includes(l)).length, 2);
});

test('no 33 is light cream', () => {
  const k = new MeshKit(), paints = new Set<string>(); buildHouse(k, of(35725084), 2026, 1); for (const [name, p] of k.finish()) { paints.add(name); p.dispose(); }
  assert.ok(paints.has('limeButter') && !paints.has('yellow'));
});

test('five broad steps lead up to the terrace of nos 22–24, and the pavement of nos 16–20 lies under the square', () => {
  const square = town.streets.find((s) => s.id === 'largo-da-se-velha')!, land = () => 66, bed = velhaBed(land, 2026, square.id);
  // before 1960 the land of the build is left alone; since then the square lies on the laser survey (no 1181)
  assert.equal(velhaBed(land, 1934, square.id), land); assert.notEqual(velhaBed(land, 1960, square.id), land); assert.ok(velhaRing(square.line).length > square.line.length);
  const k = new MeshKit(); velhaTerrace(k, bed, 0, 'setts'); const tops = new Set<number>(), paving: number[] = [];
  for (const [name, p] of k.finish()) {
    const at = p.getAttribute('position'), up = p.getAttribute('normal');
    for (let i = 0; i < at.count; i++) { if (up.getY(i) < 0.99) continue; if (name === 'stone' && at.getZ(i) > 20) tops.add(Math.round(at.getY(i) * 100)); if (name === 'setts' && at.getZ(i) < 15 && at.getX(i) > -94 && at.getX(i) < -91) paving.push(at.getY(i)); }
    p.dispose();
  }
  assert.deepEqual([...tops].sort(), [6624, 6641, 6658, 6675, 6692]);
  assert.ok(paving.length && Math.max(...paving) < bed(-92.5, 15.4) - 0.6);
  // the door of no 21 is left of its window and stands on the landing
  const row = rows(1094881539, 6)[0]; assert.ok(row[0].y0! < -0.5 && row[1].y0! > 0.8);
});
