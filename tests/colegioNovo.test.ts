import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { COURT, EAST, HIGH, HOME, LOW, NOVO_KINDS, PLAN, state, WEST } from '../lib/town/monuments/colegioNovo.ts';
import { PALETTE } from '../lib/town/palette.ts';

// Colégio Novo: sites/coimbra-timeline/dossiers/novo-brief.md
const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.id.startsWith('colegio-novo')), row = (id: string) => rows.find((m) => m.id === id)!;
const college = rows.filter((m) => m.kind === 'colegioNovo'), back = frameOf([...HOME.at], HOME.turn, HOME.floor).invert();
/** The corners of its triangles as [u, v, y] of the college, by material. */
function drawn(it: Monument, detail: 0 | 1 | 2, year: number, land = -1) {
  const kit = new MeshKit(), m = frameOf([...it.at], it.turn, it.floor!), all: { name: string; p: number[] }[] = [], v = new THREE.Vector3(); NOVO_KINDS[it.kind](kit, it, () => land, detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m).applyMatrix4(back); all.push({ name, p: [-v.z, -v.x, v.y] }); } }
  assert.ok(all.every(({ p }) => p.every(Number.isFinite))); return all;
}
const top = (all: ReturnType<typeof drawn>, u0: number, u1: number, v0: number, v1: number) => Math.max(...all.filter(({ p }) => p[0] >= u0 && p[0] <= u1 && p[1] >= v0 && p[1] <= v1).map(({ p }) => p[2]));
/** The highest face over a point. */
function over(all: ReturnType<typeof drawn>, u: number, v: number) {
  let high = -Infinity;
  for (let i = 0; i < all.length; i += 3) { const [a, b, c] = [all[i].p, all[i + 1].p, all[i + 2].p], d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-6) continue; const s = ((b[1] - c[1]) * (u - c[0]) + (c[0] - b[0]) * (v - c[1])) / d, t = ((c[1] - a[1]) * (u - c[0]) + (a[0] - c[0]) * (v - c[1])) / d; if (s >= 0 && t >= 0 && s + t <= 1) high = Math.max(high, s * a[2] + t * b[2] + (1 - s - t) * c[2]); }
  return high;
}

test('three rows of one college keep their places, a fourth is the arch, down by 1934', () => {
  assert.deepEqual(college.map((m) => [m.id, m.look?.part, ...m.at, m.turn, m.floor]), [['colegio-novo', 'cloister', -199.3, -103.3, 202.5, 61.5], ['colegio-novo-point', 'point', -165.1, -145.6, 202.5, 61.5], ['colegio-novo-south', 'south', -189.4, -89.6, 202.5, 62.9]]);
  assert.ok(college.every((m) => m.from === 1610 && !m.to)); const a = row('colegio-novo-arch'); assert.ok(a.from! <= 1613 && a.to! > 1873 && a.to! < 1934); assert.match(a.source!, /not proved/);
});

test('within the budget at every distance, on steep land too (the feet and the steps grow with it)', () => {
  for (const year of [1660, 1777, 1873, 1934, 2026]) for (const detail of [0, 1, 2] as const) { const n = rows.filter((m) => !m.to || m.to > year).reduce((s, it) => s + drawn(it, detail, year, -6).length / 3, 0); assert.ok(n <= [20000, 3000, 600][detail], `${year}, detail ${detail}: ${n}`); }
});

test('the fronts as measured in 1971 and 1977', () => {
  assert.ok(Math.abs(Math.hypot(PLAN.TIP[0] - PLAN.SE[0], PLAN.TIP[1] - PLAN.SE[1]) - 92.6) < 0.1); assert.deepEqual([EAST.up.length, EAST.blind.length + 1 + EAST.tall.length + EAST.small.length, EAST.low.length + EAST.slits.length], [18, 19, 12]);
  assert.deepEqual([WEST.up.length, WEST.main.length, WEST.cellar.length], [15, 17, 12]); assert.ok(Math.abs(HIGH + 61.5 - 76.4) < 0.2 && Math.abs(LOW + 61.5 - 70.8) < 0.2);
  // in the middle bay the windows under the gable stand closer together than those of the floors below (DES 40881, photographs of 1973 and 2007)
  for (const row of [WEST.up, WEST.main, WEST.cellar]) for (const u of [19.5, 14.35, 9.2]) assert.ok(row.some((w) => Math.abs(w - u) < 0.15), `${u}`); assert.deepEqual([...WEST.gable], [18.6, 14.35, 10]); assert.ok(WEST.splay.every((u) => (WEST.main as readonly number[]).includes(u)));
  assert.ok(Math.abs(COURT[2] - COURT[0] - 20.2) < 0.2 && Math.abs(COURT[3] - COURT[1] - 15.1) < 0.2);
});

test('roofs as the laser survey has them: high over the church and along the street, low round the cloister', () => {
  const mid = drawn(row('colegio-novo'), 0, 2026), point = drawn(row('colegio-novo-point'), 0, 2026), south = drawn(row('colegio-novo-south'), 0, 2026);
  // u, v, height over the sea on the survey of 2024
  for (const [all, u, v, sea] of [[mid, 14.3, 20, 80.8], [mid, 8, 20, 77.2], [mid, 34, 4.6, 77.9], [mid, 34, 34.5, 73], [mid, 34, 40, 71.5], [mid, 53, 25, 73.1], [mid, 34, 20, 61.7], [point, 70, 6.5, 78.4], [point, 70, 11.5, 77], [point, 70, 20, 67.4], [south, 3.5, 6.5, 78.5], [south, 4.5, 20, 67.3], [south, 2, 35, 73.1]] as const) assert.ok(Math.abs(over(all, u, v) + 61.5 - sea) < 0.55, `${u}, ${v}: ${(over(all, u, v) + 61.5).toFixed(2)} for ${sea}`);
});

test('the arch has the proportions of drawing 531 and photograph 532; the roof of the south door is short', () => {
  // crown 0.87 and eaves 1.73-1.76 of the span: seen in the row's own frame, on level land at the street
  const it = row('colegio-novo-arch'), kit = new MeshKit(), hits: number[] = []; NOVO_KINDS[it.kind](kit, it, () => 0, 0, 1873);
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) { const q = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, i + k)), h = new THREE.Ray(new THREE.Vector3(0.05, 1.5, -1), new THREE.Vector3(0, 1, 0)).intersectTriangle(q[0], q[1], q[2], false, new THREE.Vector3()); if (h) hits.push(h.y); } }
  const crown = Math.min(...hits), span = 4.5; assert.ok(Math.abs(crown / span - 0.87) < 0.04, `crown ${crown}`); assert.ok(Math.abs(Math.min(...hits.filter((y) => y > 5)) / span - 1.75) < 0.2, `eaves ${hits}`);
  const south = drawn(row('colegio-novo-south'), 0, 2026); for (const [u, v, sea] of [[-8.7, 29.6, 72.8], [-6, 29.5, 71.5], [-3, 29.5, 71.6]] as const) assert.ok(Math.abs(over(south, u, v) + 61.5 - sea) < 0.55, `${u}, ${v}: ${(over(south, u, v) + 61.5).toFixed(2)} for ${sea}`);
});

test('what the years change', () => {
  const south = row('colegio-novo-south'), tower = (year: number) => top(drawn(south, 0, year), -8, -1, 22, 28.5); assert.ok(tower(1777) < 12 && tower(1873) > 20); // the bell tower of 1859
  assert.deepEqual([1660, 1777, 1873].map((y) => state(y).pyramids), [true, false, true]); assert.ok(state(1660).arch && state(1873).arch && !state(1934).arch);
  const point = row('colegio-novo-point'); assert.ok(top(drawn(point, 0, 1934), 60, 75, 21, 30) > 8 && top(drawn(point, 0, 2026), 62, 75, 21, 30) < 6.5); // kitchen roof and chimneys, then a flat roof
  // the great chimney where the town plan of 1934 has its small square, roofs falling from it on all sides; the room by the point under its own hips, highest inside it; the court open
  const old = drawn(point, 0, 1934); assert.ok(top(old, 64.4, 66.8, 24.8, 27.2) > 13 && top(old, 60, 64, 20.5, 37) < 9 && top(old, 67, 70.5, 21, 30) < 9);
  assert.ok(Math.abs(over(old, 80, 16.8) - 12.4) < 0.3 && over(old, 84, 13) < 11.5 && over(old, 77.3, 22.5) < 11.5 && over(old, 66, 16) < 1.5);
  assert.ok(over(old, 65.2, 30.5) < over(old, 65.4, 27.6) && over(old, 65.2, 30.5) > 6.4);
});

test('balconies of stone, a figure in the gable on the street, and what the works that ended in 1985 opened', () => {
  const mid = drawn(row('colegio-novo'), 0, 2026), south = (year: number) => drawn(row('colegio-novo-south'), 0, year), near = (all: ReturnType<typeof drawn>, name: string, u: number, v: number, y0: number, y1: number, r = 0.9) => all.filter((c) => c.name === name && Math.hypot(c.p[0] - u, c.p[1] - v) < r && c.p[2] > y0 && c.p[2] < y1).length;
  for (const u of WEST.balcony) assert.ok(near(mid, 'dark', u, 41.85, 6.3, 6.7) > 10, `no holes under the balcony at ${u}`);
  const far = drawn(row('colegio-novo'), 1, 2026); for (const v of [-0.2, 41.9]) assert.ok(near(far, 'carvedAncaPale', 14.35, v, 15.4, 17.6) > 10, `no figure at ${v}`); // (near at hand: novoFigures.test.ts)
  // the blind wall on the south: 10.4 m with its parapet in 1971; since then the terrace's height by the corner, and between that and the tower a low wall under a railing
  const wall = (year: number, v0: number, v1: number, iron = true) => top(south(year).filter((c) => iron || c.name !== 'iron'), -6.3, -3.9, v0, v1); assert.ok(wall(1934, 14.2, 15.8) > 10 && wall(1934, 17, 21) > 10);
  assert.ok(Math.abs(wall(2026, 14.2, 15.8, false) - 5.92) < 0.1 && wall(2026, 14.2, 15.8) < 7, `${wall(2026, 14.2, 15.8)}`); for (const v of [18, 20]) assert.ok(Math.abs(over(south(2026), -11.5 * v / 40.7 + 0.2, v) - 1.72) < 0.1, `${v}: ${over(south(2026), -11.5 * v / 40.7 + 0.2, v)}`);
  const tower = south(2026); assert.ok(Math.abs(over(tower, -5, 25.5) - 19.95) < 0.1 && Math.abs(top(tower.filter((c) => c.name !== 'iron'), -8, -1, 22, 28.5) - 20.85) < 0.1);
});
