import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { frameOf, MeshKit } from '../lib/town/build.ts';
import type { Monument, Town } from '../lib/town/city.ts';
import { clearanceOf } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { subRipasLower, subRipasUpper } from '../lib/town/monuments/subRipas.ts';
import { FLOOR, HALL, HALL_ROOF, WING, WING_ROOF, type UV } from '../lib/town/monuments/subRipasPlan.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], lower = all.find((m) => m.id === 'sub-ripas')!, upper = all.find((m) => m.id === 'sub-ripas-upper')!;
const frame = frameOf(lower.at, lower.turn, lower.floor!), inv = frame.clone().invert();
/** The survey's own metres (north, east, over the sea) in the town's and back. */
const town = ([u, v]: UV, h = FLOOR) => new Vector3(u + 0.4, h - FLOOR, v - 0.6).applyMatrix4(frame), plan = (p: Vector3) => { const q = p.clone().applyMatrix4(inv); return [q.x - 0.4, q.z + 0.6, q.y + FLOOR]; };
const YEARS = [1570, 1660, 1777, 1873, 1934, 2026];
function drawn(m: Monument, year: number, detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit(); (m === lower ? subRipasLower : subRipasUpper)(kit, m, () => 0.46, detail, year);
  const at = frameOf(m.at, m.turn, m.floor!), parts = [...kit.finish()].map(([name, g]) => { const p = g.getAttribute('position'); return { name, points: Array.from({ length: p.count }, (_, i) => plan(new Vector3().fromBufferAttribute(p, i).applyMatrix4(at))) }; });
  return { parts, points: parts.flatMap((p) => p.points), count: parts.reduce((n, p) => n + p.points.length / 3, 0) };
}

test('both houses stay within what a house may take, in every year and at every distance', () => {
  for (const m of [lower, upper]) for (const year of YEARS) for (const detail of [0, 1, 2] as const) {
    const { count, parts } = drawn(m, year, detail); assert.ok(count <= [15000, 3000, 300][detail], `${m.id} ${year} ${detail}: ${count}`);
    for (const { name, points } of parts) { assert.ok(name in PALETTE, name); assert.ok(points.every((p) => p.every(Number.isFinite)), name); }
  }
});

test('the two houses of one survey meet: the wing stands on the corner of the front', () => {
  const at = frameOf(upper.at, upper.turn, upper.floor!), q = new Vector3(2.002 - WING.u0, 0, -1.276 - WING.v0).applyMatrix4(at);
  assert.ok(q.distanceTo(town([WING.u0, WING.v0])) < 0.01, `${q.distanceTo(town([WING.u0, WING.v0]))}`);
});

test('the eaves over the lane stand out half a metre, as on the laser survey, and the roofs are as high as it has them', () => {
  const { s, n } = HALL, l = Math.hypot(n[0] - s[0], n[1] - s[1]), out = ([u, v]: readonly number[]) => ((n[0] - s[0]) * (v - s[1]) - (n[1] - s[1]) * (u - s[0])) / l;
  for (const k of ['A', 'B']) assert.ok(out(HALL_ROOF[k]) > 0.35 && out(HALL_ROOF[k]) < 0.75, `${k} ${out(HALL_ROOF[k])}`);
  const high = (m: Monument, tiles: RegExp) => Math.max(...drawn(m, 2026).parts.filter((p) => tiles.test(p.name)).flatMap((p) => p.points.map((q) => q[2])));
  assert.ok(Math.abs(high(lower, /^tile/) - 65.62) < 0.25, `${high(lower, /^tile/)}`); assert.ok(Math.abs(high(upper, /^tile/) - Math.max(...Object.values(WING_ROOF).map((p) => p[2]))) < 0.3, `${high(upper, /^tile/)}`);
});

test('one walks under the arch, and nowhere through the walls', () => {
  const bare = { year: 2026, houses: [], walls: [], streets: [], bridges: [], trees: [], monuments: [lower, upper] } as unknown as Town, { u0, u1, arch } = WING;
  const free = (q: UV) => { const p = town(q); return clearanceOf([bare], toLngLat(p.x, p.z)); };
  for (let u = u0 - 2; u <= u1 + 2; u += 0.5) assert.ok(free([u, arch.v]) > 1, `${u}: ${free([u, arch.v])}`);
  for (const q of [[u0 + 2, arch.v + arch.half + 1], [3, -3], [8, 8], [5, -11]] as UV[]) assert.ok(free(q) < 0, `${q}: ${free(q)}`);
});
