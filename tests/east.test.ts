import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { ALMA_KINDS } from '../lib/town/monuments/alma.ts';
import { EAST_KINDS } from '../lib/town/monuments/east.ts';
import { POOLS_KINDS } from '../lib/town/monuments/pools.ts';
import { STADIUM_KINDS } from '../lib/town/monuments/stadiumCity.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { inReach } from '../lib/reach.ts';

// The named buildings in the east of the town: Alma, its footbridge, the two halls and the stadium (alma.ts, pools.ts, stadiumCity.ts), and ten more places (east.ts).

type P = readonly [number, number];
const ALL: (Monument & { to?: number })[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const KINDS = { ...ALMA_KINDS, ...EAST_KINDS, ...POOLS_KINDS, ...STADIUM_KINDS }, OURS = ALL.filter((m) => KINDS[m.kind]), by = (id: string) => { const m = ALL.find((it) => it.id === id); assert.ok(m, id); return m; };
const SHOWN = [100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026], stands = (m: { from: number; to?: number }, year: number) => m.from <= year && year < (m.to ?? Infinity);
const list = () => { const wrong: string[] = []; return { ok: (good: boolean, say: string) => { if (!good) wrong.push(say); }, end: () => assert.deepEqual(wrong, []) }; };
/** Triangles near by, 250 m off, 900 m off. The stadium is as big as a quarter of the old town, and there is one of it. */
const most = (m: Monument) => m.kind === 'cityStadium' ? [16500, 3000, 700] : [15000, 3000, 500];

function drawn(it: Monument, detail: 0 | 1 | 2, land = (x: number, z: number) => 0.02 * x + 0.015 * z) {
  const kit = new MeshKit(); KINDS[it.kind](kit, it, land, detail, Math.min(2026, (it as { to?: number }).to ?? 2026));
  const parts = kit.finish(), at: number[][] = [];
  for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) at.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  return { at, names: [...parts.keys()], n: at.length / 3 };
}
/** From a building's own frame (x right, z out of the front) to metres from the forum. */
const out = (m: Monument, x: number, z: number): P => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z]; };
const ringOf = (m: Monument): readonly P[] => (m.outline as readonly P[] | undefined) ?? [[-1, 0], [1, 0], [1, -1], [-1, -1]].map(([x, z]) => out(m, x * m.size[0] / 2, z * m.size[1]));
const inside = (ring: readonly P[], [x, z]: P) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };
const off = (ring: readonly P[], [x, z]: P) => inside(ring, [x, z]) ? 0 : Math.min(...ring.map(([a, b], i) => { const [c, d] = ring[(i + 1) % ring.length], l = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t); }));
/** Square metres that two outlines have in common, by a grid of half a metre. */
function common(a: readonly P[], b: readonly P[]) {
  const box = (r: readonly P[]) => [Math.min(...r.map((p) => p[0])), Math.max(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[1]))], [p, q] = [box(a), box(b)];
  let n = 0; for (let x = Math.max(p[0], q[0]) + 0.25; x < Math.min(p[1], q[1]); x += 0.5) for (let z = Math.max(p[2], q[2]) + 0.25; z < Math.min(p[3], q[3]); z += 0.5) if (inside(a, [x, z]) && inside(b, [x, z])) n++;
  return n / 4;
}

test('Alma, its bridge, the halls, the stadium and ten places more are there, all in reach of the town', () => {
  const { ok, end } = list();
  for (const id of ['alma-shopping', 'alma-footbridge', 'pavilhao-mario-mexia', 'piscinas-municipais', 'city-stadium', 'city-stadium-field', 'observatorio-meteorologico', 'instituto-geofisico', 'fonte-de-celas', 'fonte-da-cheira', 'capela-remedios-first', 'capela-do-senhor-dos-remedios', 'quinta-da-portela-first', 'palacio-da-portela', 'quinta-das-sete-fontes-first', 'quinta-das-sete-fontes', 'liceu-infanta-dona-maria', 'escola-avelar-brotero', 'magisterio-primario', 'herois-do-ultramar']) ok(OURS.some((m) => m.id === id), id);
  for (const m of OURS) { ok(MONUMENTS[m.kind] === KINDS[m.kind], `${m.id}: ${m.kind} is not in the index`); ok(inReach(m.at[0], m.at[1]) && ringOf(m).every(([x, z]) => inReach(x, z)), `${m.id} is out of reach`); ok(m.source.length > 30, `${m.id}: source`); }
  end(); assert.equal(OURS.length, 20);
});

test('each is of known materials, has its feet in the ground, keeps to its outline, its height and its share of triangles', () => {
  const { ok, end } = list();
  for (const it of OURS) for (const detail of [0, 1, 2] as const) {
    const { at, names, n } = drawn(it, detail), say = `${it.id} detail ${detail}`, low = Math.min(...at.map((p) => p[1]).reduce((a, y) => [Math.min(a[0], y)], [Infinity])), high = at.reduce((a, p) => Math.max(a, p[1]), -Infinity), ring = ringOf(it);
    ok(n > 0 && n <= most(it)[detail], `${say}: ${n} triangles`); ok(names.every((name) => PALETTE[name]), `${say}: ${names.filter((name) => !PALETTE[name])}`); ok(at.every((p) => p.every(Number.isFinite)), `${say}: not a number`);
    ok(it.kind === 'cityField' || low < -0.5, `${say} does not reach the ground: ${low.toFixed(2)}`); ok(high < it.size[2] + (it.kind === 'cityField' ? 2.6 : 1.3) /* goals */, `${say}: ${high.toFixed(1)} m high, said to be ${it.size[2]}`);
    // eaves, steps, a tub before a fountain, a pond before a house; the court between the halls and the roof over it are drawn with the first of them
    const free = it.id === 'pavilhao-mario-mexia' ? 30 : { estateHouse: 9.5, weatherHouse: 4.8, wallFountain: 2.2, sportsHall: 6, cityStadium: 4.5, cityField: 4.5 }[it.kind] ?? 3.6; let far = 0, who: number[] = [];
    for (const [x, y, z] of at) { const d = off(ring, out(it, x, z)); if (d > far) { far = d; who = [x, y, z]; } }
    ok(far < free, `${say} runs ${far.toFixed(1)} m out at ${who.map((v) => v.toFixed(1))}`);
  }
  end();
});

test('no two of them, and nothing else that is built, stand on one ground in one year', () => {
  const { ok, end } = list(), solid = (m: Monument) => !m.look?.open && m.size[2] > 1;
  for (const m of OURS) { if (!solid(m)) continue; const a = ringOf(m), r = Math.hypot(m.size[0], m.size[1]);
    for (const o of ALL) { if (o.id === m.id || !solid(o) || Math.hypot(o.at[0] - m.at[0], o.at[1] - m.at[1]) > r + Math.hypot(o.size[0], o.size[1]) || !SHOWN.some((y) => stands(m, y) && stands(o, y))) continue; const s = common(a, ringOf(o)); ok(s < 3, `${m.id} and ${o.id}: ${s} square metres`); } }
  end();
});

test('Alma, the halls and the bridge between them are one place on one ground', () => {
  const alma = by('alma-shopping'), bridge = by('alma-footbridge'), hall = by('pavilhao-mario-mexia'), pools = by('piscinas-municipais'), stadium = by('city-stadium');
  for (const m of [bridge, hall, pools]) assert.equal(m.floor, alma.floor, m.id);
  // the bridge begins at the open court between the halls and ends at the drum, on the court's own level
  assert.ok(Math.abs(Number(bridge.look?.deck) - Number(pools.look?.square)) < 0.05);
  const near = out(bridge, 0, 0), far = out(bridge, 0, -bridge.size[1]), end = [near, far].sort((a, b) => a[1] - b[1]);
  assert.ok(end[0][1] < 442 && end[0][0] > hall.at[0] + hall.size[0] / 2 && end[0][0] < pools.at[0] - pools.size[0] / 2, `the court end: ${end[0]}`); assert.ok(off(ringOf(alma), end[1]) < 1.5, `the drum end: ${end[1]}`);
  // the pitch lies under the street, and in the middle of the stadium
  const field = by('city-stadium-field'); assert.equal(field.floor, stadium.floor); assert.ok(alma.floor! - stadium.floor! > 7 && alma.floor! - stadium.floor! < 8);
  assert.ok(!inside(ringOf(stadium), out(field, 0, -field.size[1] / 2)), 'one can stand on the pitch');
});

test('what lasts keeps its place, and nothing is there before its time', () => {
  for (const [a, b] of [['observatorio-meteorologico', 'instituto-geofisico'], ['capela-remedios-first', 'capela-do-senhor-dos-remedios'], ['quinta-da-portela-first', 'palacio-da-portela'], ['quinta-das-sete-fontes-first', 'quinta-das-sete-fontes']].map((p) => p.map(by))) { assert.equal(a.to, b.from, b.id); assert.deepEqual([a.at, a.turn, a.site], [b.at, b.turn, b.site], b.id); }
  const then = (year: number) => OURS.filter((m) => stands(m, year)).map((m) => m.id).sort();
  assert.deepEqual([100, 1000, 1185, 1500].map((y) => then(y).length), [0, 0, 0, 0]);
  assert.deepEqual(then(1660), ['capela-remedios-first', 'quinta-da-portela-first', 'quinta-das-sete-fontes-first']);
  assert.deepEqual(then(1777), ['capela-do-senhor-dos-remedios', 'fonte-de-celas', 'quinta-da-portela-first', 'quinta-das-sete-fontes-first']);
  const old = ['capela-do-senhor-dos-remedios', 'fonte-da-cheira', 'fonte-de-celas', 'observatorio-meteorologico', 'palacio-da-portela', 'quinta-das-sete-fontes']; assert.deepEqual(then(1873), old.map((id) => id === 'quinta-das-sete-fontes' ? `${id}-first` : id)); assert.deepEqual(then(1934), old);
  // the other stadium, across the river, is drawn as it was before
  assert.equal(by('university-stadium').kind, 'stadium'); assert.equal(by('city-stadium').from, 2003);
});

test('the glass bay on the west side of Alma looks out to the street', () => {
  const it = by('alma-shopping'), kit = new MeshKit(); KINDS[it.kind](kit, it, () => 0, 0, 2026);
  const p = kit.finish().get('glass')!.getAttribute('position'); let out = 0, back = 0;
  // the sides of the bay stand before the west wall, x from 93 m: which way each of their triangles faces
  for (let i = 0; i < p.count; i += 3) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], [ay, az, b, c] = [p.getY(i + 1) - y, p.getZ(i + 1) - z, p.getY(i + 2) - y, p.getZ(i + 2) - z];
    if (x < 93 || z > -36 || z < -71) continue; const nx = ay * c - az * b; if (nx > 0.01) out++; else if (nx < -0.01) back++;
  }
  assert.ok(out >= 32, `${out} triangles look out`); assert.equal(back, 0);
});

test('the same building twice is the same building', () => { for (const m of OURS.slice(0, 6)) assert.deepEqual(drawn(m, 1).at, drawn(m, 1).at, m.id); });

test('the horseshoe stair of the Seven Springs comes with the front of about 1900, with a basin of water between its arms', () => {
  const has = (id: string) => drawn(by(id), 0), now = has('quinta-das-sete-fontes'), old = has('quinta-das-sete-fontes-first');
  assert.ok(now.names.includes('azulejo') && !old.names.includes('azulejo')); assert.ok(now.names.includes('water') && !old.names.includes('water'));
  const front = (h: typeof now) => Math.max(...h.at.filter((p) => p[1] > 0.5).map((p) => p[2])); assert.ok(front(now) > 5.5 && front(now) < 8.4, `${front(now)}`); assert.ok(front(old) < 1, `${front(old)}`);
});

test('the roof of the Seven Springs lies where the laser of 2024 has it', () => {
  const { at } = drawn(by('quinta-das-sete-fontes'), 0);
  // the highest point of the model over a place, metres over the floor
  const top = (x: number, z: number) => { let y = -9; for (let i = 0; i < at.length; i += 3) { const [a, b, c] = [at[i], at[i + 1], at[i + 2]], d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d; if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])); } return y; };
  for (const [x, z, y] of [[0.3, -9, 12.62], [0.3, -5, 10.31], [0.3, -15, 9.49], [-9.7, -5, 11.35], [10.4, -5, 11.1], [-9.7, -1, 9.32], [-12.8, -5, 12.4], [5.85, -4.5, 12.5], [15.5, -8.5, 7.4], /* the stair: the terrace, its flight, the landing, an arm */ [2, -1, 3.9], [0.3, 1.2, 3.07], [0.3, 4, 2.15], [4.9, 4.4, 1.2]]) assert.ok(Math.abs(top(x, z) - y) < 0.4, `${x}, ${z}: ${top(x, z).toFixed(2)}, laser ${y}`);
});

test('the stadium and Alma are as high as the laser of 2024 has them', () => {
  const { ok, end } = list(), tops = new Map(['city-stadium', 'alma-shopping'].map((id) => { const m = by(id); return [id, { m, at: drawn(m, 0).at }] as const; }));
  // metres from the forum, and the height over the building's floor
  for (const [id, x, z, y] of [
    /* the roof's edges in the west, the east, the south */ ['city-stadium', 1448, 640, 21.7], ['city-stadium', 1475, 640, 27.4], ['city-stadium', 1614.5, 650, 21.8], ['city-stadium', 1588, 650, 27.2], ['city-stadium', 1525, 765, 22.9],
    /* the two brows, a tower, the glass block, the walk, a tent's edge and its middle, the block by the stair */ ['city-stadium', 1443, 640, 15.6], ['city-stadium', 1439, 645, 11.2], ['city-stadium', 1625.3, 661.4, 14.2], ['city-stadium', 1531, 780, 17.7], ['city-stadium', 1535, 532.5, 7.05], ['city-stadium', 1460, 575, 10.2],
    /* the drum towards the street and towards the stadium, the curved block, the shops, the decks */ ['alma-shopping', 1534, 470, 23.9], ['alma-shopping', 1534, 498, 21.8], ['alma-shopping', 1536, 519, 16.4], ['alma-shopping', 1454, 500.6, 15.2], ['alma-shopping', 1620, 500.6, 15.2], ['alma-shopping', 1505, 490, 15.7], ['alma-shopping', 1475, 510, 5.7]] as const) {
    const { m, at } = tops.get(id)!; let top = -9;
    for (let i = 0; i < at.length; i += 3) { const [a, b, c] = [at[i], at[i + 1], at[i + 2]].map((p) => [...out(m, p[0], p[2]), p[1]]), d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (z - a[1])) / d, v = ((b[0] - a[0]) * (z - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u >= 0 && v >= 0 && u + v <= 1) top = Math.max(top, a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2])); }
    ok(Math.abs(top - y) < 0.4, `${id} at ${x}, ${z}: ${top.toFixed(2)}, laser ${y}`);
  }
  end();
});
