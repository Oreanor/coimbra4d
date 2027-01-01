import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { ESPERANCA_KINDS } from '../lib/town/monuments/capelaEsperanca.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const all = (read('monuments') as Monument[]).filter((m) => m.kind in ESPERANCA_KINDS), chapel = all.find((m) => m.kind === 'hopeChapel')!, cross = all.find((m) => m.kind === 'terraceCross')!;
const to = (m: Monument, x: number, z: number): [number, number] => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz]; };
const land = (x: number, z: number) => -0.6 + z * 0.01 + x * 0.02;
function drawn(m: Monument, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(); ESPERANCA_KINDS[m.kind](kit, m, land, detail, year);
  const points: number[][] = [], names: string[] = [], tiles: number[] = []; for (const [name, g] of kit.finish()) { names.push(name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { points.push([p.getX(i), p.getY(i), p.getZ(i)]); if (name.startsWith('tile')) tiles.push(p.getY(i)); } }
  return { points, names, tiles };
}

test('the chapel of 1702 in every year since, the cross on the terrace only since 1900', () => {
  const ids = (year: number) => all.filter((m) => m.from <= year && (m.to ?? 9999) > year).map((m) => m.kind).sort();
  for (const year of [1500, 1660]) assert.deepEqual(ids(year), []);
  for (const year of [1777, 1873]) assert.deepEqual(ids(year), ['hopeChapel']);
  for (const year of [1934, 2026]) assert.deepEqual(ids(year), ['hopeChapel', 'terraceCross']);
});

test('it stands on the outline of today, looking to the convent', () => {
  // the corners of the body and of the chancel on the map (© OpenStreetMap contributors)
  for (const [x, z, at] of [[5.62, 0, [-974.9, 817.9]], [-5.62, 0, [-963.9, 820.2]], [-5.62, -12.1, [-966.7, 832.1]], [-3.2, -20.6, [-970.8, 839.8]], [3.2, -20.6, [-977.2, 838.5]]] as const) { const [a, b] = to(chapel, x, z); assert.ok(Math.hypot(a - at[0], b - at[1]) < 0.9, `${x} ${z}: ${a} ${b}`); }
});

test('its heights are those of the laser survey', () => {
  const { points, tiles } = drawn(chapel, 0, 2026), top = (hit: (x: number, z: number) => boolean) => chapel.floor! + Math.max(...points.filter(([x, , z]) => hit(x, z)).map(([, y]) => y));
  assert.ok(Math.abs(top(() => true) - 93.9) < 0.15); // the crosses on the body
  assert.ok(Math.abs(chapel.floor! + Math.max(...tiles) - 92) < 0.2); // its ridge
  assert.ok(Math.abs(top((x, z) => z < -19.5 && Math.abs(x) < 1.5) - 89.6) < 0.2); // the cross on the chancel
  assert.ok(Math.abs(top((x, z) => z < -17.9 && x < -4.2) - 83.4) < 0.35); // the low room towards the town
});

test('no street of its years runs through the chapel, its yard or the foot of the cross', () => {
  for (const m of all) for (const s of read('streets') as Street[]) if ((s.to ?? 9999) > m.from) {
    const corners = m === chapel ? m.outline!.map(([x, z]) => [x, z] as const) : [to(m, -0.5, 0.6), to(m, 0.5, 0.6), to(m, -0.5, -0.4), to(m, 0.5, -0.4)];
    for (const [x, z] of corners) for (let i = 1; i < s.line.length; i++) {
      const [p, q] = [s.line[i - 1], s.line[i]], d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((x - p[0]) * d[0] + (z - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
      assert.ok(Math.hypot(x - p[0] - d[0] * t, z - p[1] - d[1] * t) > s.width / 2, `${m.id} ${s.id}`);
    }
  }
});

test('known materials, feet in the ground, a share of triangles for each distance', () => {
  for (const [m, most] of [[chapel, [3300, 1400, 480]], [cross, [140, 140, 60]]] as const) for (const year of m === chapel ? [1777, 1873, 1934, 2026] : [1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const { points, names } = drawn(m, detail, year); assert.ok(points.length > 0 && points.flat().every(Number.isFinite)); for (const n of names) assert.ok(n in PALETTE, n);
    assert.ok(points.length / 3 <= most[detail], `${m.id} detail ${detail}: ${points.length / 3}`); assert.ok(Math.min(...points.map(([x, y, z]) => y - land(x, z))) < -0.25);
  }
});

test('before 1695 the old hermitage stands lower, on the ground of the later convent and clear of its first works', () => {
  const list = read('monuments') as Monument[], find = (id: string) => list.find((m) => m.id === id)!;
  const old = find('capela-da-esperanca-first'), convent = find('santa-clara-nova');
  const inside = (m: Monument, [x, z]: readonly number[], room: number) => {
    const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), dx = x - m.at[0], dz = z - m.at[1];
    return Math.abs(dx * oz - dz * ox) < m.size[0] / 2 + room && Math.abs(dx * ox + dz * oz) < m.size[1] / 2 + room;
  };
  assert.ok(inside(convent, old.at, -5));
  for (const id of ['santa-clara-nova-site', 'santa-clara-nova-site-terrace']) assert.ok(!inside(find(id), old.at, 9), id);
  assert.equal(old.trust, 'guess');
  // one chapel at a time: the upper place is empty until 1702
  for (const [year, id] of [[1570, old.id], [1660, old.id], [1777, 'capela-da-esperanca']] as const)
    assert.deepEqual(list.filter((m) => m.site === 'capela-da-esperanca' && m.from <= year && year < (m.to ?? Infinity)).map((m) => m.id), [id]);
});
