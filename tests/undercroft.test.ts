import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { groundFrom, MeshKit } from '../lib/town/build.ts';
import type { House, Monument, P } from '../lib/town/city.ts';
import { fitAltaLanes } from '../lib/town/altaLanes.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { ponteWalls, SOFFIT } from '../lib/town/monuments/edificioPonte.ts';
import { FOOTBRIDGE, undercroftSolids, UNDERCROFTS } from '../lib/town/undercroft.ts';
import { readCity, reliefOf, townOf } from '../scripts/town/bake.mjs';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { inside } from '../scripts/town/outlines.mjs';

const raw = await groundOf(reliefOf('today'), 2700), ground = drawnGround(raw), town = townOf(readCity(), 2026, raw);
fitAltaLanes(town); // (as the viewer does when it unpacks a snapshot)
const house = (seed: number): House => town.houses.find((h: House) => h.seed === seed)!;
const triangles = (kit: MeshKit) => [...kit.finish().values()].flatMap((g) => { const p = g.getAttribute('position'), i = g.getIndex()?.array ?? [...Array(p.count).keys()], out: number[][][] = []; for (let k = 0; k < i.length; k += 3) out.push([0, 1, 2].map((n) => [p.getX(i[k + n]), p.getY(i[k + n]), p.getZ(i[k + n])])); return out; });
/** Whether the straight way between two points meets the model. */
function meets(list: number[][][], from: readonly number[], to: readonly number[]) {
  const d = to.map((v, i) => v - from[i]), cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return list.some(([a, b, c]) => {
    const e = b.map((v, i) => v - a[i]), f = c.map((v, i) => v - a[i]), p = cross(d, f), det = dot(e, p); if (Math.abs(det) < 1e-9) return false;
    const s = from.map((v, i) => v - a[i]), u = dot(s, p) / det, q = cross(s, e), w = dot(d, q) / det, t = dot(f, q) / det;
    return u >= 0 && w >= 0 && u + w <= 1 && t > 0 && t < 1;
  });
}
/** Between the piers, in parts of the opening. */
const lanesOf = (seed: string) => !UNDERCROFTS[+seed].piers?.length ? [0.5] : seed === '433807986' ? [0.17, 0.53] : [0.35, 0.68];
/** The rooms with a street under the house; a colonnade with a floor of its own is looked at apart. */
const STREETS = Object.entries(UNDERCROFTS).filter(([, u]) => u.floor === undefined);
const mid = (a: P, b: P, t = 0.5): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

test('one can go under each house over its street, and not through its walls', () => {
  for (const [seed, u] of STREETS) for (const detail of [0, 1, 2] as const) {
    const h = house(Number(seed)), kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground);
    const list = triangles(kit), [a, b, c, d] = u.ring, lanes = lanesOf(seed);
    for (const t of lanes) {
      const p = mid(a, d, t), q = mid(b, c, t), way = (y: number, k: number): number[] => { const m = mid(p, q, k); return [m[0], ground(...m) + y, m[1]]; };
      const steps = [-0.1, 0.1, 0.3, 0.5, 0.7, 0.9, 1.1];
      for (const y of [1, 1.7]) for (let k = 1; k < steps.length; k++) assert.ok(!meets(list, way(y, steps[k - 1]), way(y, steps[k])), `${seed} d${detail} ${t} ${y} ${steps[k]}`);
      assert.ok(meets(list, way(1, 0.5), way(14, 0.5)), `${seed} has a ceiling`);
    }
    const from = mid(mid(a, d), mid(b, c)), wall = mid(a, b), over: P = [from[0] + (wall[0] - from[0]) * 1.3, from[1] + (wall[1] - from[1]) * 1.3];
    assert.ok(meets(list, [from[0], ground(...from) + 1.5, from[1]], [over[0], ground(...from) + 1.5, over[1]]), `${seed} has a side wall`);
  }
});

test('the parts that stand by the street leave it free', () => {
  for (const [seed, u] of STREETS) {
    const { standing, ceiling } = undercroftSolids(house(Number(seed)), u), [a, b, c, d] = u.ring;
    assert.ok(standing.length >= 2);
    for (const t of lanesOf(seed)) for (const k of [0.1, 0.5, 0.9]) {
      const p = mid(mid(a, d, t), mid(b, c, t), k); assert.ok(!standing.some((r) => inside(r as [number, number][], ...p)), `${seed} ${t} ${k}`);
      assert.ok(ceiling - ground(...p) > 2.4, `${seed} head room`);
    }
  }
});

test('one sees through the open bays of a colonnade, over its floor, and not through the hall between them', () => {
  for (const [seed, u] of Object.entries(UNDERCROFTS)) if (u.floor !== undefined) for (const detail of [0, 1, 2] as const) {
    const h = house(Number(seed)), kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground);
    const list = triangles(kit), { standing } = undercroftSolids(h, u), rooms = u.also ? [u, u.also] : [u];
    for (const r of rooms) for (const t of [0.3, 0.7]) {
      const [a, b, c, d] = r.ring, p = mid(a, d, t), q = mid(b, c, t), at = (k: number, y: number) => { const m = mid(p, q, k); return [m[0], u.floor! + y, m[1]]; };
      assert.ok(!meets(list, at(-0.05, 1.7), at(1.05, 1.7)), `${seed} d${detail} ${t}: the view is shut`);
      assert.ok(meets(list, at(0.4, 1), at(0.4, -0.5)), `${seed} d${detail} ${t}: no floor`);
      assert.ok(meets(list, at(0.4, 1), at(0.4, 5)), `${seed} d${detail} ${t}: no ceiling`);
      for (const k of [0.4, 0.7]) assert.ok(!standing.some((ring) => inside(ring as [number, number][], ...mid(p, q, k))), `${seed} ${t}: the way is shut`);
    }
    const hall = mid(mid(u.ring[3], u.also!.ring[0]), mid(u.ring[2], u.also!.ring[1]));
    assert.ok(standing.some((ring) => inside(ring as [number, number][], ...hall)), `${seed}: one walks through the hall`);
  }
});

test('the footbridge hangs over Rua Pedro de Alpoim', () => {
  const kit = new MeshKit(); buildHouse(kit, house(FOOTBRIDGE.seed), 2026, 0, ground);
  const ys = triangles(kit).flat().map((v) => v[1]);
  assert.ok(Math.min(...ys) > ground(794.7, 2607.7) + 2.4); assert.ok(Math.abs(Math.max(...ys) - 54) < 0.1);
});

test('Edifício Ponte leaves the metrobus open and stands only from 2024', () => {
  const rows: Monument[] = JSON.parse(readFileSync('data/monuments.json', 'utf8')), it = rows.find((m) => m.id === 'edificio-ponte')!;
  assert.equal(it.from, 2024); assert.ok(town.monuments.some((m: Monument) => m.id === it.id));
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), land = groundFrom(it.at, it.turn, it.floor!, ground); MONUMENTS[it.kind](kit, it, land, detail, 2026); const list = triangles(kit);
    for (const x of [-3, 0, 3]) { assert.ok(!meets(list, [x, 1.5, 3], [x * 0.8, 1.5, -17])); assert.ok(meets(list, [x, 1.5, -6], [x, SOFFIT + 1, -6])); }
  }
  assert.equal(ponteWalls().length, 2);
});

test('no lane of 2026 runs through the four houses that only stood in its way', () => {
  for (const [seed, ids] of [[1656294171, ['rua-da-ilha']], [913364332, ['rua-da-ilha']], [1663808066, ['travessa-do-paco-do-conde']], [670609983, ['rua-da-moeda-oeste']]] as const) {
    const ring = house(seed).outline!;
    for (const s of town.streets) if (ids.some((id) => s.id.startsWith(id))) for (let i = 1; i < s.line.length; i++) for (let k = 0; k <= 20; k++) assert.ok(!inside(ring as [number, number][], ...mid(s.line[i - 1], s.line[i], k / 20)), `${s.id} in ${seed}`);
  }
});
