import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { Monument, Town } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { loiosSites } from '../lib/town/monuments/loiosSites.ts';
import { BAYS, front, HOME, SCROLL, LANE, LOIOS_KINDS, LOW_PART, PIERS, PLAN, STREET } from '../lib/town/monuments/loios.ts';
import { PALETTE } from '../lib/town/palette.ts';

// Colégio dos Lóios: sites/coimbra-timeline/dossiers/loios-brief.md
const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'loios'), row = (part: string) => rows.find((m) => m.look?.part === part)!;
/** The corners of its triangles in metres of the town, by material. */
function drawn(it: Monument, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(), m = frameOf([...it.at], it.turn, it.floor!), all: { name: string; p: number[] }[] = []; LOIOS_KINDS.loios(kit, it, () => 0, detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); g.applyMatrix4(m); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push({ name, p: [p.getX(i), p.getY(i), p.getZ(i)] }); }
  assert.ok(all.every(({ p }) => p.every(Number.isFinite))); return all;
}
/** The carved pieces of the gable, as they are added to the town. */
function carved(year: number) {
  const town = { year, monuments: rows.filter((m) => m.from! <= year && m.to! > year) } as unknown as Town; loiosSites(town); const it = town.monuments.find((m) => m.kind === 'loiosFigures'); if (!it) return [];
  const kit = new MeshKit(), m = frameOf([...it.at], it.turn, it.floor!), v = new THREE.Vector3(), all: { name: string; p: number[] }[] = []; MONUMENTS.loiosFigures(kit, it, () => 0, 0, year);
  for (const [name, g] of kit.finish()) { const q = (g.index ? g.toNonIndexed() : g).getAttribute('position'); for (let i = 0; i < q.count; i++) all.push({ name, p: v.fromBufferAttribute(q, i).applyMatrix4(m).toArray() }); } return all;
}
/** A point of the town in the frame of the front: across it (+ to the lane), over its floor, out of it. */
const FRONT = (() => { const f = front(new MeshKit()), o = f.at(0, 0, 0), u = f.at(1, 0, 0).sub(o), inv = frameOf(HOME.at, HOME.turn, 97.3).invert(), v = new THREE.Vector3(); return (p: readonly number[]) => { v.set(p[0], p[1], p[2]).applyMatrix4(inv); const y = v.y; v.setY(0).sub(o); return { u: v.dot(u), y, d: v.dot(f.out) }; }; })();

test('four rows of one college, 1638-1944, in the frame the model is drawn in', () => {
  assert.deepEqual(rows.map((m) => m.look?.part).sort(), ['cloister', 'feira', 'street', 'wing']); assert.ok(rows.every((m) => m.from === 1638 && m.to === 1944));
  const c = row('cloister'); assert.deepEqual([c.at, c.turn, c.floor], [HOME.at, HOME.turn, HOME.floor]); assert.equal(row('feira').floor, 97.3); assert.equal(row('wing').floor, 97.3);
});

test('within the budget at every distance', () => {
  for (const year of [1660, 1777, 1873, 1934]) for (const detail of [0, 1, 2] as const) { const n = rows.reduce((s, it) => s + drawn(it, detail, year).length / 3, 0); assert.ok(n <= [20000, 3000, 600][detail], `${year}, detail ${detail}: ${n}`); }
});

test('the front has nine bays as 1-2-3-2-1 between six piers, and the lane one straight wall', () => {
  const by = PIERS.slice(1).map((p, i) => BAYS.filter((b) => b > PIERS[i] && b < p).length); assert.deepEqual(by, [1, 2, 3, 2, 1]);
  const [a, b, c] = [PLAN.NW, PLAN.BW, PLAN.SW]; assert.ok(Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / Math.hypot(c[0] - a[0], c[1] - a[1]) < 0.05);
  assert.equal(LANE.length, 13); assert.equal(STREET.length, 11); assert.equal(LOW_PART.filter(([, , sill]) => !sill).length, 3); // (three doors and four windows in 1864)
});

test('five storeys and Saint John to the square; one low storey to the Rua Larga until the works, then two', () => {
  const top = (part: string, year: number) => Math.max(...drawn(row(part), 0, year).map(({ p }) => p[1]));
  for (const year of [1873, 1934]) for (const all of [drawn(row('feira'), 1, year), carved(year)]) assert.ok(Math.abs(all.reduce((h, { name, p }) => name === 'iron' ? h : Math.max(h, p[1]), 0) - (97.3 + 29.96)) < 0.3); // (without the iron glory over his head)
  // the gate with a broken curved pediment is São Boaventura's (Vilas Boas, p. 43): nothing stands out from this front but rails, sills and strings
  const inv = frameOf(HOME.at, HOME.turn, HOME.floor).invert(), v = new THREE.Vector3();
  assert.ok(Math.max(...drawn(row('street'), 0, 1934).map(({ p }) => v.set(p[0], p[1], p[2]).applyMatrix4(inv).z)) < 0.6);
  assert.ok(Math.max(...drawn(row('street'), 0, 1873).filter(({ p }) => p[0] > 145).map(({ p }) => p[1])) < 104.3 + 7.2); assert.ok(Math.abs(top('street', 1934) - 116.6) < 0.6);
});

test('Saint John, the eagle and the arms stand on the gable as long as the college, near at hand', () => {
  assert.equal(carved(1600).length, 0); assert.equal(carved(2026).length, 0);
  const all = carved(1934).map(({ name, p }) => ({ name, ...FRONT(p) })), far = new MeshKit(), host = row('feira'); assert.ok(all.length / 3 < 95000, String(all.length / 3));
  MONUMENTS.loiosFigures(far, { ...host, kind: 'loiosFigures' } as Monument, () => 0, 1, 1934); assert.equal([...far.finish()].length, 0);
  const box = (f: (p: { u: number; y: number; d: number }) => boolean, k: 'u' | 'y' | 'd') => { const v = all.filter(f).map((p) => p[k]); return v.reduce(([a, b], x) => [Math.min(a, x), Math.max(b, x)], [Infinity, -Infinity]); };
  const saint = (p: { u: number; y: number }) => p.y > 27.6 && Math.abs(p.u) < 0.9, eagle = (p: { u: number; y: number }) => p.y > 26.45 && p.u < -0.71 && p.u > -1.2 && p.y < 27.5, arms = (p: { y: number }) => p.y < 26.15;
  assert.ok(box(saint, 'y')[1] > 29.9 && box(saint, 'y')[1] < 30.4); assert.ok(Math.abs(box(eagle, 'y')[1] - 27.28) < 0.1, String(box(eagle, 'y')));
  const [a, b] = box(arms, 'u'); assert.ok(Math.abs(a + b) < 0.03 && Math.abs(b - 1.28) < 0.05); assert.ok(box(arms, 'y')[0] > 24.38 && box(arms, 'd')[1] < 0.5); // (on the cornice, which stands out 0.5)
});

test('scrolls and balls on the main cornice, the side windows and the chimney only after the works', () => {
  for (const year of [1873, 1934]) {
    const all = drawn(row('feira'), 0, year).map(({ name, p }) => ({ name, ...FRONT(p) })), near = (u: number, y: number, r: number) => all.filter((p) => Math.hypot(p.u - u, p.y - y) < r && Math.abs(p.d + 0.2) < 0.45).length;
    for (const s of [-1, 1]) { assert.ok(near(s * SCROLL.at[0], SCROLL.at[1], 0.6) > 300, `${year} ${s}`); for (const u of [10.2, 13.3]) assert.ok(Math.abs(Math.max(...all.filter((p) => Math.abs(p.u - s * u) < 0.25 && Math.abs(p.d + 0.2) < 0.3).map((p) => p.y)) - 21.4) < 0.05); }
    const chimney = all.filter((p) => p.y > 23.3 && p.u > 9 && p.d < -8), panes = all.filter((p) => p.name === 'glass' && p.y > 20.8 && Math.abs(p.u - 4.72) < 0.5 && p.d < -1);
    assert.equal(chimney.length > 0, year === 1934); assert.equal(panes.length > 0, year === 1934);
    if (year === 1934) assert.ok(Math.abs(Math.max(...chimney.map((p) => p.y)) - 24.56) < 0.02);
  }
});

test('after the works all three side windows of the attic look out over a low raking gable and the scroll (card delcampe-422566183)', () => {
  const all = drawn(row('feira'), 0, 1934).map(({ name, p }) => ({ name, ...FRONT(p) })), panes = all.filter((p) => p.name === 'glass' && p.y > 20.8 && Math.abs(p.u - 4.72) < 0.5 && p.d < -1);
  // nothing of the roof on the lane's side stands over the lowest pane, nor in the sky between the balls
  const sill = Math.min(...panes.map((p) => p.y)), tiles = all.filter((p) => p.name === 'tileOld' && p.u > 4.8 && p.y < 23 && p.d < -1 && p.d > -9); assert.ok(tiles.length && Math.max(...tiles.map((p) => p.y)) < sill, String(sill));
  assert.ok(Math.max(...tiles.filter((p) => p.u > 10.5).map((p) => p.y)) < 20.3);
  // from the card's point (its camera, in the frame of the front) the glass of each window is in sight, as on the card
  const eye = new THREE.Vector3(35.74, 8.13, 44.24), v = all.map((p) => new THREE.Vector3(p.u, p.y, p.d)), ray = new THREE.Ray(), hit = new THREE.Vector3();
  const glass = Array.from({ length: all.length / 3 }, (_, i) => i * 3).filter((i) => panes.includes(all[i])).flatMap((i) => [[0.6, 0.2], [0.2, 0.6], [0.2, 0.2], [0.34, 0.33]].map(([a, b]) => v[i].clone().multiplyScalar(a).addScaledVector(v[i + 1], b).addScaledVector(v[i + 2], 1 - a - b)));
  const seen = [2.4, 4.8, 7.2].map((m) => { const own = glass.filter((p) => Math.abs(p.z + m) < 0.7), free = own.filter((p) => { const far = p.distanceTo(eye) - 0.05; ray.set(eye, p.clone().sub(eye).normalize()); for (let q = 0; q < v.length; q += 3) if (ray.intersectTriangle(v[q], v[q + 1], v[q + 2], false, hit) && hit.distanceTo(eye) < far) return false; return true; }); return free.length / own.length; });
  assert.ok(seen.every((k) => k > 0.04), String(seen)); // (the low sharp angle shows little more; with the roof and scroll of before all three gave 0)
});
