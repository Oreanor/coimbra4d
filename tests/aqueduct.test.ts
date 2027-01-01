import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { FreeEye } from '../lib/FreeEye.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { AXIS, HALF_DEEP, HONOUR, SLANT, SPANS, aqueduct, spansOf } from '../lib/town/aqueduct.ts';
import { stands, type Monument, type Street, type Wall } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';
import { pathOf } from '../lib/town/walls.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const read = <T>(name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')) as T;
const WALLS = read<Wall[]>('walls').map((w) => ({ ...w, towers: w.towers ?? [], gates: w.gates ?? [] })), STREETS = read<Street[]>('streets'), VOLUMES = read<Monument[]>('monuments');
const YEARS = [100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026], rows = (year: number) => WALLS.filter((w) => w.kind === 'aqueduct' && w.site === 'aqueduct' && stands(w, year));
const NEAR = (x: number) => 86.5 + Math.max(0, (x - 495) * 0.1);
const drawn = (build: (kit: MeshKit) => void) => { const kit = new MeshKit(); build(kit); return [...kit.finish()].map(([name, part]) => { const p = part.getAttribute('position'); return { name, at: Array.from({ length: p.count * 3 }, (_, i) => p.getComponent(Math.floor(i / 3), i % 3)) }; }); };

test('twenty arches stand today, one more until 1958', () => {
  const count = (year: number) => rows(year).reduce((n, w) => n + (spansOf(w)?.length ?? 0), 0);
  assert.equal(count(2026), 20); assert.equal(count(1934), 21); assert.equal(count(1660), 21); assert.equal(SPANS.length, 19);
  const one = rows(2026).flatMap((w) => spansOf(w) ?? []).filter((o) => o.honour); assert.equal(one.length, 1); assert.ok(Math.abs(one[0].b - one[0].a - (HONOUR[1] - HONOUR[0])) < 0.01);
  assert.ok(!rows(1500).some((w) => spansOf(w)?.some((o) => o.honour)), 'no arch of honour before King Sebastiao');
});

test('no pier stands on a roadway', () => {
  const path = pathOf(AXIS), bad: string[] = [];
  for (const year of YEARS) for (const s of STREETS) {
    if (!stands(s, year)) continue;
    const spans = rows(year).filter((w) => w.id !== 'aqueduct-old-town' && w.id !== 'aqueduct-town').flatMap((w) => spansOf(w) ?? []); if (!spans.length) continue;
    for (let i = 1; i < s.line.length; i++) for (let k = 1; k < AXIS.length; k++) {
      const [p, q] = [s.line[i - 1], s.line[i]], [a, b] = [AXIS[k - 1], AXIS[k]], [ux, uz, vx, vz] = [q[0] - p[0], q[1] - p[1], b[0] - a[0], b[1] - a[1]], det = ux * vz - uz * vx; if (Math.abs(det) < 1e-9) continue;
      const t = ((a[0] - p[0]) * vz - (a[1] - p[1]) * vx) / det, u = ((a[0] - p[0]) * uz - (a[1] - p[1]) * ux) / det; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const at = path.at[k - 1] + u * Math.hypot(vx, vz), half = s.width / 2 / (Math.abs(det) / Math.hypot(ux, uz) / Math.hypot(vx, vz)), o = spans.find((o) => at > o.a && at < o.b);
      if (!o || at - half < o.a - 1 || at + half > o.b + 1) bad.push(`${s.id} in ${year}: ${(at - half).toFixed(1)} to ${(at + half).toFixed(1)}, ${o ? `the opening ${o.a.toFixed(1)} to ${o.b.toFixed(1)}` : 'no opening'}`);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('one walks through the openings and not through the piers or the closed wall', () => {
  const town = { houses: [], monuments: [], walls: rows(2026) }, solids = new Solids(town), path = pathOf(AXIS), ground = () => 86.5;
  const at = (s: number, up: number) => { const p = path.spot(s); return solids.blocked(toLngLat(p.x, p.z), 86.5 + up, ground); };
  for (const o of [...SPANS, { a: HONOUR[0], b: HONOUR[1] }]) assert.equal(at((o.a + o.b) / 2, 1.7), false, `the opening at ${o.a}`);
  for (let i = 0; i + 1 < SPANS.length; i++) assert.equal(at((SPANS[i].b + SPANS[i + 1].a) / 2, 1.7), true, `the pier after ${SPANS[i].b}`);
  for (const s of [262, 280, 320]) assert.equal(at(s, 1.7), true, `the closed wall at ${s}`);
  assert.equal(at(250, 12), true, 'the wall over the arch of honour'); assert.equal(at(250, 16), false);
  assert.equal(solids.top(toLngLat(path.spot(250).x, path.spot(250).z), ground), null, 'one stands under the arch'); assert.ok(solids.top(toLngLat(path.spot(290).x, path.spot(290).z), ground)! > 99);
});

test('a fast vertical move cannot cross the masonry over the arch of honour', () => {
  const solids = new Solids({ houses: [], monuments: [], walls: rows(2026) });
  const p = pathOf(AXIS).spot(250), at = toLngLat(p.x, p.z), ground = () => 86.5;
  const map = {
    blocked: (where: typeof at, y: number) => solids.blocked(where, y, ground),
    verticalStop: (where: typeof at, from: number, to: number) => solids.verticalStop(where, from, to, ground),
    topAt: (where: typeof at) => solids.top(where, ground),
  };
  const move = (from: number, to: number) => {
    const eye = new FreeEye();
    eye.at = at; eye.altitude = from; eye.height = from - ground();
    eye.rise(to - from);
    eye.hold(map, at, from);
    assert.equal(map.blocked(at, eye.altitude), false);
    assert.ok(Math.abs(eye.height + ground() - eye.altitude) < 1e-6);
    return eye.altitude;
  };
  const below = move(89, 110), above = move(110, 89);
  assert.ok(below > 90 && below < 98.5);
  assert.ok(above > 98.5 && above < 109);
  assert.equal(move(below, 89), 89);
  assert.equal(move(above, 110), 110);
  assert.equal(move(89, 90), 90);
  assert.equal(move(110, 109), 109);
});

test('the walls beside it leave the roadways free', () => {
  const bad: string[] = [];
  for (const id of ['casa-museu-bissaya-barreto', 'bissaya-wall-first', 'bissaya-wall', 'prison-street-wall', 'arches-terrace-wall']) {
    const m = VOLUMES.find((v) => v.id === id)!;
    for (const year of YEARS) if (stands(m, year)) for (const s of STREETS) if (stands(s, year)) for (const [x, z] of m.outline!) for (let i = 1; i < s.line.length; i++) {
      const [a, b] = [s.line[i - 1], s.line[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), far = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
      if (far < s.width / 2) bad.push(`${id}, ${year}: ${(s.width / 2 - far).toFixed(1)} m into ${s.id} at ${x}, ${z}`);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('the street goes under the arch of honour slantwise, due north, as the photographs have it', () => {
  const solids = new Solids({ houses: [], monuments: [], walls: rows(2026) }), path = pathOf(AXIS), ground = () => 86.5;
  // `d`: metres to the south of the wall's middle
  // The ten-centimetre jamb probes use the same planar scale as the street mesh.
  const at = (s: number, d: number) => { const p = path.spot(s); return solids.blocked(toLngLat(p.x + p.nx * d, p.z + p.nz * d), 88.2, ground); };
  assert.equal(at(HONOUR[1] - 0.1, 1.2), false, 'the east jamb stands farther east before'); assert.equal(at(HONOUR[1] - 0.1, -1.2), true, 'and farther west behind');
  assert.equal(at(HONOUR[0] + 0.1, 1.2), true); assert.equal(at(HONOUR[0] + 0.1, -1.2), false);
  const m = VOLUMES.find((v) => v.id === 'arch-of-honour')!, box = drawn((kit) => { MONUMENTS[m.kind](kit, m as never, () => 0, 0, 2026); }), wide = (behind: boolean) => { const xs = box.filter((p) => p.name === 'limeGrey').flatMap((p) => Array.from({ length: p.at.length / 3 }, (_, i) => p.at.slice(i * 3, i * 3 + 3))).filter(([, , z]) => behind ? z < -2.9 : z > -0.1).map(([x]) => x); return (Math.min(...xs) + Math.max(...xs)) / 2; };
  assert.ok(Math.abs(wide(false) - wide(true) - SLANT * 2 * HALF_DEEP) < 0.4, `the tablets before and behind: ${wide(false).toFixed(2)}, ${wide(true).toFixed(2)}`);
});

test('the last arch, of 1958, was as wide as its neighbour', () => {
  const [last] = rows(1934).filter((w) => w.id === 'aqueduct-town').flatMap((w) => spansOf(w) ?? []);
  assert.ok(last.b - last.a > 8 && last.b - last.a < 10); assert.ok(last.a > 0);
});

test('it is drawn whole at every distance, and coarse from afar', () => {
  const own = ['arch-of-honour', 'casa-museu-bissaya-barreto', 'bissaya-garden', 'bissaya-wall-first', 'bissaya-wall', 'prison-street-wall', 'arches-terrace-wall', 'arches-kerb-posts'], most = { wall: [16_000, 6_000, 1_900], volume: [18_000, 5_000, 400] };
  // near by the arch of honour carries its two saints, the arms and the four carved tablets
  const limit = (id: string, detail: 0 | 1 | 2) => id === 'arch-of-honour' && !detail ? 120_000 : most.volume[detail];
  const check = (id: string, parts: ReturnType<typeof drawn>, limit: number, none = false) => { let n = 0; for (const { name, at } of parts) { assert.ok(name in PALETTE, `${id}: no paint ${name}`); n += at.length / 9; for (let i = 0; i < at.length; i++) assert.ok(Number.isFinite(at[i]), `${id} ${name}`); } assert.ok((none || n > 10) && n <= limit, `${id}: ${n} triangles, ${limit} at most`); };
  for (const detail of [0, 1, 2] as const) {
    for (const year of [100, 1500, 1660, 2026]) for (const w of rows(year)) check(`${w.id} ${year} detail ${detail}`, drawn((kit) => aqueduct(kit, w, NEAR, detail, year, 0, Infinity)), most.wall[detail]);
    for (const id of own) { const m = VOLUMES.find((v) => v.id === id)!; check(`${id} detail ${detail}`, drawn((kit) => { MONUMENTS[m.kind](kit, m as never, () => -0.4, detail, m.from); }), limit(id, detail), id === 'arches-kerb-posts' && detail === 2); }
  }
});

test('nothing here but the house keeps more ground than its own from the common houses', () => {
  for (const id of ['bissaya-wall-first', 'bissaya-wall', 'prison-street-wall', 'arches-terrace-wall', 'arches-kerb-posts']) assert.ok(VOLUMES.find((v) => v.id === id)!.look?.snug, `${id}: its whole box would be cleared of houses`);
});
