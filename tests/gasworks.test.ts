import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { GAS_KINDS, HALL, LODGE, NORTH_END, STACK, TANK } from '../lib/town/monuments/gasworks.ts';
import { BLOCK, RANGE, TOMAS_KINDS } from '../lib/town/monuments/saoTomas.ts';
import { PALETTE } from '../lib/town/palette.ts';

type Entry = { id: string; kind: string; from: number; to?: number; at: [number, number]; turn: number; size: [number, number, number] };
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Entry[], one = (id: string) => all.find((m) => m.id === id)!;
const KINDS = { ...GAS_KINDS, ...TOMAS_KINDS };
const faces = (id: string, detail: 0 | 1 | 2, year: number) => {
  const kit = new MeshKit(), m = one(id); KINDS[m.kind](kit, m as never, () => 0, detail, year);
  return [...kit.finish()].flatMap(([matter, g]) => { const p = g.getAttribute('position'), out = []; for (let i = 0; i < p.count; i += 3) out.push({ matter, at: [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]) }); return out; });
};
const world = (m: Entry, x: number, z: number) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz]; };

test('the chimney of 31.68 m stands before the middle of the front', () => {
  for (const detail of [0, 1, 2] as const) {
    const high = faces('gasworks', detail, 1873).flatMap((f) => f.at).filter((p) => p[1] > 12);
    assert.ok(Math.abs(Math.max(...high.map((p) => p[1])) - STACK) < 0.05);
    for (const [x, , z] of high) assert.ok(Math.abs(x) < 1.1 && z > -1.2 && z < 1.1);
  }
});

test('the works stand clear of the college beside them', () => {
  const gas = one('gasworks'), college = one('sao-tomas'), a = college.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  const local = ([X, Z]: number[]) => [(X - college.at[0]) * oz - (Z - college.at[1]) * ox, (X - college.at[0]) * ox + (Z - college.at[1]) * oz];
  const ring = Array.from({ length: 24 }, (_, i) => [TANK.x + Math.cos(i * Math.PI / 12) * TANK.r, TANK.z + Math.sin(i * Math.PI / 12) * TANK.r]);
  for (const [x, z] of [...ring, [HALL[0], HALL[1]], [HALL[0], HALL[3]], [LODGE[0], LODGE[1]], [LODGE[0], LODGE[3]]]) {
    const [u, w] = local(world(gas, x, z));
    for (const [x0, z0, x1, z1] of [RANGE, BLOCK]) assert.ok(u < x0 || u > x1 || w < z0 || w > z1, `${x} ${z}: ${u} ${w}`);
  }
});

test('the north pavilion runs 15 m back with three windows to the lane, clear of the tank', () => {
  const panes = faces('gasworks', 0, 1873).filter((f) => f.matter === 'glass' && f.at.every((p) => p[0] > NORTH_END[2] - 0.35));
  assert.equal(new Set(panes.map((f) => Math.round(Math.min(...f.at.map((p) => p[2])) * 10))).size, 3);
  assert.equal(NORTH_END[3] - NORTH_END[1], 15);
  assert.ok(TANK.z + TANK.r < NORTH_END[1] && TANK.x - TANK.r > LODGE[2] - 1 && TANK.z + TANK.r < LODGE[1]);
});

test('gas until the trams: no year has both, the law courts follow the college', () => {
  assert.equal(one('gasworks').to, one('gasworks-trams').from);
  assert.ok(one('sao-tomas').to! <= one('law-courts').from);
});

test('nine windows and a balcony over the street; all is light from afar', () => {
  const panes = faces('sao-tomas', 0, 1873).filter((f) => f.matter === 'glass' && f.at.every((p) => p[1] > 7.9 && p[2] > RANGE[3] - 0.5));
  assert.equal(new Set(panes.map((f) => Math.round(f.at.reduce((s, p) => s + p[0], 0) / 3 / 2))).size, 9);
  for (const [id, year] of [['gasworks', 1873], ['gasworks-trams', 1934], ['sao-tomas', 1873]] as const) for (const [detail, most] of [[0, 12000], [1, 6000], [2, 1200]] as const) {
    const list = faces(id, detail, year); for (const f of list) assert.ok(PALETTE[f.matter], f.matter); assert.ok(list.length < most, `${id} ${detail}: ${list.length}`);
  }
});
