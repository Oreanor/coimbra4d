import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Wall } from '../lib/town/city.ts';
import { OLIVAIS, OLIVAIS_KINDS, OLIVAIS_PARTS, OLIVAIS_STEPS, OLIVAIS_WAY, olivaisPlaces } from '../lib/town/monuments/olivais.ts';
import { PALETTE } from '../lib/town/palette.ts';

const read = <T>(name: string): T[] => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const mine = read<Monument & { between?: boolean }>('monuments').filter((m) => /^olivais-|^santo-antonio-dos-olivais$/.test(m.id)), by = (id: string) => { const m = mine.find((it) => it.id === id); assert.ok(m, id); return m; };
const walls = read<Wall & { from: number; to?: number }>('walls').filter((w) => w.id.startsWith('olivais-'));
const SHOWN = [100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026], stands = (it: { from: number; to?: number }, year: number) => it.from <= year && (it.to ?? 9999) > year;
const list = () => { const wrong: string[] = []; return { ok: (good: boolean, say: string) => { if (!good) wrong.push(say); }, end: () => assert.deepEqual(wrong, []) }; };
/** The hill as it lies before the front, to its own floor: level behind, falling 8.5 m to the square before the gate. */
const hill = (x: number, z: number) => Math.max(-8.9, Math.min(-0.3, -0.3 - 0.29 * z)) + 0.004 * x;

function drawn(it: Monument, detail: 0 | 1 | 2, land = hill) {
  const kit = new MeshKit(); OLIVAIS_KINDS[it.kind](kit, { ...it, at: [0, 0], turn: 0 }, land, detail, 2026);
  const parts = kit.finish(), at: number[][] = [];
  for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) at.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  return { at, names: [...parts.keys()], n: at.length / 3 };
}
/** The ground about a part, to that part's own floor. */
const about = (it: Monument) => { const up = (it.floor ?? OLIVAIS.floor) - OLIVAIS.floor, a = OLIVAIS.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), b = it.turn * Math.PI / 180, bx = Math.sin(b), bz = -Math.cos(b);
  return (x: number, z: number) => { const e = it.at[0] + bz * x + bx * z - OLIVAIS.at[0], s = it.at[1] - bx * x + bz * z - OLIVAIS.at[1]; return hill(e * oz - s * ox, e * ox + s * oz) - up; }; };

test('every part of Santo António dos Olivais stands where the drawing of the whole has it', () => {
  const places = Object.values(olivaisPlaces()), { ok, end } = list();
  for (const m of mine.filter((it) => it.kind !== 'olivaisCross')) ok(places.some((p) => Math.hypot(p.at[0] - m.at[0], p.at[1] - m.at[1]) < 0.06 && Math.abs(p.turn - m.turn) < 0.06 && p.size.every((s, i) => i === 2 && m.look?.state === 'spire' || Math.abs(s - m.size[i]) < 0.06)), m.id);
  end(); assert.equal(mine.length, 26); assert.equal(walls.length, 6);
});

test('each keeps to its share of triangles, is of known materials and has its feet in the ground', () => {
  const { ok, end } = list();
  for (const it of mine) for (const detail of [0, 1, 2] as const) {
    const { at, names, n } = drawn(it, detail, about(it)), say = `${it.id} detail ${detail}`, low = at.reduce((a, p) => Math.min(a, p[1]), Infinity), high = at.reduce((a, p) => Math.max(a, p[1]), -Infinity);
    ok(n > 0 && n <= [15000, 3000, 300][detail], `${say}: ${n} triangles`); ok(names.every((name) => PALETTE[name]), `${say}: ${names}`); ok(at.every((p) => p.every(Number.isFinite)), `${say}: not a number`);
    ok(low < 0.05, `${say} hangs: ${low}`); if (it.kind !== 'olivaisTerrace') /* (a cross may stand over the top) */ ok(high <= it.size[2] + 0.9, `${say}: ${high.toFixed(2)} high, said to be ${it.size[2]}`);
    const [w, d] = it.size, out = /* the lowest steps; the wall beside the old bell-cote */ { olivaisStair: 2.6, olivaisChurch: 2.3 }[it.kind] ?? 1.9; ok(at.every(([x, , z]) => Math.abs(x) < w / 2 + out && z < out && z > -d - out), `${say} runs out of its place: x ${Math.min(...at.map((p) => p[0])).toFixed(1)}..${Math.max(...at.map((p) => p[0])).toFixed(1)} of ±${w / 2}, z ${Math.min(...at.map((p) => p[2])).toFixed(1)}..${Math.max(...at.map((p) => p[2])).toFixed(1)} of -${d}`);
  }
  end();
});

test('what lasts keeps its place and its floor, and no two of one thing stand at once', () => {
  const church = ['olivais-chapel-first', 'olivais-chapel', 'olivais-church-old', 'olivais-church-spire', 'santo-antonio-dos-olivais'].map(by), saint = ['olivais-cell-chapel', 'olivais-gothic-chapel'].map(by), yard = ['olivais-yard-first', 'olivais-yard-old', 'olivais-yard-burnt', 'olivais-yard'].map(by);
  const lady = ['olivais-porch-chapel-first', 'olivais-porch-chapel'].map(by), cross = ['olivais-cross-first', 'olivais-cross'].map(by); assert.deepEqual([lady[1].at, cross[1].at, cross[1].turn], [lady[0].at, cross[0].at, cross[0].turn]);
  for (const line of [church, saint, yard, lady, cross]) for (let i = 1; i < line.length; i++) assert.equal(line[i].from, line[i - 1].to, line[i].id);
  for (const id of ['olivais-church-spire', 'santo-antonio-dos-olivais']) { const a = by('olivais-church-old'), b = by(id); assert.deepEqual([b.at, b.turn, b.size.slice(0, 2), b.floor], [a.at, a.turn, a.size.slice(0, 2), a.floor], id); }
  assert.deepEqual(SHOWN.map((year) => church.filter((m) => stands(m, year)).length), [0, 0, 1, 1, 1, 1, 1, 1, 1]);
  // the convent burned in November 1851, and the plain chapel came after it
  assert.ok(!stands(by('olivais-convent'), 1873)); assert.ok(stands(by('olivais-convent'), 1660) && stands(by('olivais-convent'), 1777));
});

test('the stair goes down evenly to the gate and the chapels stand at its landings', () => {
  assert.equal(OLIVAIS_STEPS.length, 31);
  for (let i = 1; i < OLIVAIS_STEPS.length; i++) { const [[z0, y0], [z1, y1]] = [OLIVAIS_STEPS[i - 1], OLIVAIS_STEPS[i]]; assert.ok(z1 > z0 && Math.abs(y0 - y1 - 0.22) < 1e-9, `step ${i}`); }
  const level = (z: number) => OLIVAIS_STEPS.reduce((y, [edge, down]) => z >= edge ? down : y, OLIVAIS_STEPS[0][1] + 0.22) + OLIVAIS.floor, passos = mine.filter((m) => m.kind === 'olivaisPasso'), { ok, end } = list();
  assert.equal(passos.length, 6);
  const a = OLIVAIS.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), own = (p: readonly number[]) => [(p[0] - OLIVAIS.at[0]) * oz - (p[1] - OLIVAIS.at[1]) * ox, (p[0] - OLIVAIS.at[0]) * ox + (p[1] - OLIVAIS.at[1]) * oz];
  // three a side, in pairs, each with its door less than a step or two over the stair beside it
  const at = passos.map((m) => ({ id: m.id, x: own(m.at)[0], z: own(m.at)[1], floor: m.floor! }));
  assert.equal(at.filter((p) => p.x < 0).length, 3);
  for (const p of at) { const next = [p.z - 3.5, p.z - 1.75, p.z].map(level); ok(next.some((y) => Math.abs(y - p.floor) < 0.5), `${p.id}: floor ${p.floor}, the stair ${next.map((y) => y.toFixed(1))}`); ok(at.some((q) => q.x * p.x < 0 && Math.abs(q.z - p.z) < 0.6 && Math.abs(q.floor - p.floor) < 0.3), `${p.id} has no fellow over the way`); }
  end();
});

test('the way to the cemetery climbs with the hill', () => {
  const { at, foot, rise, tread } = OLIVAIS_WAY;
  for (let i = 1; i < at.length; i++) { const l = Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]); assert.ok(l > 5 * tread + 1, `flight ${i} has no landing`); }
  assert.ok(foot + 5 * rise * (at.length - 1) < -3.5 && foot > -8.9);
});

test('the walls of the yard hold its edge', () => { for (const w of walls) { assert.ok(w.line.length > 1, w.id); for (const p of w.line) assert.ok(Math.hypot(p[0] - OLIVAIS.at[0], p[1] - OLIVAIS.at[1]) < 75, w.id); } });
test('each part has its size', () => { for (const [name, part] of Object.entries(OLIVAIS_PARTS)) assert.ok(part.size.every((s) => s > 0.05), name); });

test('the back of the church is as drawn in 1962 and as the register tells it', () => {
  const church = drawn(by('santo-antonio-dos-olivais'), 0), part = OLIVAIS_PARTS.church, own = church.at.map(([x, y, z]) => [x + part.u, y, z + part.v]), near = (x: number, y: number, z: number, far = 0.12) => own.some((p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) < far);
  // sacristy, oratory and wash-room: one ridge from the chancel to a gable in the south, no hips
  assert.ok(near(14.7, 7.45, -30.9)); assert.ok(own.filter((p) => p[0] > 10.6 && p[2] < -26).every((p) => p[1] < 7.5));
  // its two buttresses stand 5.35 and 7.5 m from the middle of the church, 1.15 m out; the slit of the chapel of Sorrows 6.6 m behind the front
  for (const x of [5.35, 7.5]) assert.ok(near(x + 0.33, 4.3, -26.85), `buttress ${x}`); assert.ok(near(9.5, 2.5, -6.64 - 0.16, 0.15));
  // the two chapels on the forecourt have doors, the four on the stair windows
  assert.deepEqual(mine.filter((m) => m.look?.door).map((m) => m.id), ['olivais-passo-calvario', 'olivais-passo-descida']);
  // six columns to the porch chapel: at the middle of their height nothing else stands before its wall
  const posts = new Set(drawn(by('olivais-porch-chapel'), 0).at.filter(([, y, z]) => z > -2.4 && Math.abs(y - 2.45) < 0.01).map(([x, , z]) => `${Math.round(x)} ${Math.round(z / 2)}`)); assert.equal(posts.size, 6, [...posts].join('; '));
});
