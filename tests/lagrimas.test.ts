import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import type { Builder } from '../lib/town/build.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { LAGRIMAS_PALACE } from '../lib/town/monuments/lagrimas.ts';
import { LAGRIMAS_OLD } from '../lib/town/monuments/lagrimasOld.ts';
import { LAGRIMAS_SPRING } from '../lib/town/monuments/lagrimasSpring.ts';

const KINDS: Record<string, Builder> = { ...LAGRIMAS_PALACE, ...LAGRIMAS_OLD, ...LAGRIMAS_SPRING };
const read = (path: string) => JSON.parse(readFileSync(new URL(`../${path}.json`, import.meta.url), 'utf8'));
const all = (read('data/monuments') as Monument[]).filter((m) => m.kind in KINDS), one = (id: string) => all.find((m) => m.id === id)!;
const to = (m: Monument, x: number, z: number): [number, number] => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz]; };
const land = (x: number, z: number) => -0.1 + z * 0.002 + x * 0.002;
function drawn(m: Monument, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(); KINDS[m.kind](kit, m, land, detail, year);
  const points: number[][] = [], of: Record<string, number[][]> = {}; for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); of[name] = []; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; points.push(q); of[name].push(q); } }
  return { points, of };
}
const top = (points: number[][], hit: (x: number, z: number) => boolean = () => true) => Math.max(...points.filter(([x, , z]) => hit(x, z)).map(([, y]) => y));

test('each year has its own house, and the springs of 1326 in all of them', () => {
  const ids = (year: number) => all.filter((m) => m.from <= year && (m.to ?? 9999) > year).map((m) => m.id).sort();
  const springs = ['cano-dos-amores', 'fonte-das-lagrimas', 'fonte-dos-amores'], dove = 'quinta-das-lagrimas-pombal';
  assert.deepEqual(ids(1300), []);
  for (const year of [1500, 1660]) assert.deepEqual(ids(year), [...springs, 'quinta-das-lagrimas-farm', dove]);
  for (const year of [1777, 1873]) assert.deepEqual(ids(year), [...springs, 'quinta-das-lagrimas-old', dove]);
  assert.deepEqual(ids(1934), [...springs, 'quinta-das-lagrimas', 'quinta-das-lagrimas-gate', dove]);
  assert.deepEqual(ids(2026), [...springs, 'lagrimas-round-pool', 'quinta-das-lagrimas', 'quinta-das-lagrimas-gate', dove]);
});

test('the gate is that of the photograph of 2025: its opening, its piers, the year in its iron', () => {
  const gate = one('quinta-das-lagrimas-gate'), { points, of } = drawn(gate, 0, 2026);
  assert.equal(gate.from, 1886);
  assert.ok(Math.abs(top(points, (x) => Math.abs(x) < 0.3) - 5.6) < 0.15); // the crown over the arms
  assert.ok(Math.abs(top(points, (x, z) => Math.abs(x) > 1.4 && Math.abs(x) < 2.2 && z > -0.6) - 5.37) < 0.2); // the urns
  assert.ok(!points.some(([x, y, z]) => Math.abs(x) < 1.25 && y > 0.4 && y < 3.6 && z > -1.9 && z < 0.4)); // the way through is free
  assert.ok(drawn(gate, 0, 1934).of.iron.length < of.iron.length); // the railings came with the hotel
});

test('the great stair keeps to the plan of photograph and laser', () => {
  const { points } = drawn(one('quinta-das-lagrimas'), 0, 2026), far = (z: number) => Math.max(...points.filter(([x, y, q]) => Math.abs(q - z) < 0.25 && Math.abs(x) < 5.5 && y > 1.9 && y < 4).map(([x]) => Math.abs(x)));
  assert.ok(far(6.3) < 2.1); // drawn in at the landing
  assert.ok(far(3.5) > 2.8 && far(3.5) < 3.5);
  assert.ok(far(1.7) > 4.6); // and out at the house
});

test('the old house has its attic bay where the photograph of the 1860s shows it', () => {
  const { points, of } = drawn(one('quinta-das-lagrimas-old'), 0, 1865), bay = (list: number[][]) => list.filter(([x, y, z]) => z < -13 && z > -13.4 && x > -1.3 && x < 6.2 && y > 6.2);
  const panes = bay(of.glass).map(([x]) => x); assert.ok(Math.abs(Math.max(...panes) - 5.31) < 0.1 && Math.abs(Math.min(...panes) + 0.51) < 0.1);
  assert.ok(Math.abs(top(bay(of[Object.keys(of).find((k) => k.startsWith('tile'))!])) - 9.95) < 0.2);
  // no eaves run before its windows
  assert.ok(!points.some(([x, y, z]) => x > -1 && x < 5.8 && y > 6.3 && y < 7.6 && z < -13.3 && z > -14));
});

test('no street of its years runs through the houses, the dovecote or the springs', () => {
  for (const m of all) if (m.outline) for (const s of read('data/streets') as Street[]) if ((s.to ?? 9999) > m.from && (s.from ?? 0) < (m.to ?? 9999)) for (const [x, z] of m.outline) for (let i = 1; i < s.line.length; i++) {
    const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((x - p[0]) * d[0] + (z - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
    assert.ok(Math.hypot(x - p[0] - d[0] * t, z - p[1] - d[1] * t) > s.width / 2, `${m.id} ${s.id}`);
  }
});

test('the level places lie under what stands on them', () => {
  const inside = (x: number, z: number, o: number[][]) => o.reduce((is, [a, b], i) => { const [c, e] = o[(i + o.length - 1) % o.length]; return (b > z) !== (e > z) && x < (c - a) * (z - b) / (e - b) + a ? !is : is; }, false);
  const laid = (read('scripts/old/levels').laid as { what: string; outline?: number[][]; heights?: number[][] }[]).filter((l) => l.what.includes('Quinta das Lágrimas') && l.outline);
  assert.equal(laid.length, 3); // the springs, the house, and since 2004 the wing of the hotel
  for (const [id, x, z] of [['fonte-das-lagrimas', 0, 2], ['fonte-dos-amores', 0, 1.5], ['quinta-das-lagrimas', 0, 5], ['quinta-das-lagrimas', 0, -20], ['quinta-das-lagrimas-old', 0, -8]] as const) assert.ok(laid.some((l) => inside(...to(one(id), x, z), l.outline!)), id);
  for (const l of laid) for (const [, , h] of l.heights!) assert.ok(h > 21 && h < 28);
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  const most: Record<string, [number, number, number]> = { tearsPalace: [33500, 5000, 700], tearsOldHouse: [6000, 1050, 160], tearsDovecote: [1000, 400, 120], dovecoteFarm: [1050, 400, 140], springTears: [5200, 900, 260], springLoves: [4200, 800, 240], queensChannel: [1800, 700, 700], tearsGate: [14500, 2500, 700], roundPool: [600, 400, 200] };
  for (const m of all) for (const year of [m.from, m.to ? m.to - 1 : 2026]) for (const detail of [0, 1, 2] as const) {
    const { points, of } = drawn(m, detail, year); assert.ok(points.length > 0 && points.flat().every(Number.isFinite)); for (const n of Object.keys(of)) assert.ok(n in PALETTE, n);
    assert.ok(points.length / 3 <= most[m.kind][detail], `${m.id} detail ${detail}: ${points.length / 3}`); assert.ok(Math.min(...points.map(([x, y, z]) => y - land(x, z))) < -0.2, m.id);
  }
});
