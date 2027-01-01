import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { inRing } from '../src/geometry/planar.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { stands, type House, type Monument, type P, type Street, type Town } from '../lib/town/city.ts';
import { besideIn1570, bySofia, CLOSES_1570_KINDS, FIELD, GUARDS, PARTERRE, PLOTS, POND, SEEDS, STAKES } from '../lib/town/closes1570.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/wallPath.ts';
import { buildWay } from '../lib/town/ways.ts';
import { gunzipSync } from 'node:zlib';

const base = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const streets = (base('streets') as Street[]).filter((s) => stands(s, 1570)), file = new URL('../public/y1570/town.json.gz', import.meta.url), town = existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined, skip = town ? false : 'the town of 1570 is not built';
const ways = [...new Set(GUARDS.map((g) => g[0]))], gardens = (base('monuments') as Monument[]).filter((m) => m.kind === 'garden1570'), flat = (x: number, z: number) => x * 0.1 + z * 0.05;
const ringOf = (h: House): P[] => h.outline ? [...h.outline] : [[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]].map(([u, v]): P => { const a = h.turn * Math.PI / 180; return [h.at[0] + Math.cos(a) * u - Math.sin(a) * v, h.at[1] + Math.sin(a) * u + Math.cos(a) * v]; });
/** points a metre or two apart over everything that is laid on the ground */
const laid = () => {
  const out: [string, P][] = [];
  for (const [id, [t0, t1, d0, d1]] of Object.entries({ PARTERRE, SEEDS, STAKES, FIELD, PLOTS })) for (let t = t0; t <= t1; t += 2) for (let d = d0; d <= d1; d += 2) out.push([id, bySofia(t, d)]);
  for (let k = 0; k < 24; k++) out.push(['POND', bySofia(POND.t + Math.cos(k) * (POND.a + 1), POND.d + Math.sin(k) * (POND.b + 1))]);
  return out;
};

test('the streets with guard stones stand in 1570', () => { for (const id of ways) assert.ok(streets.some((s) => s.id === id), id); });

test('no garden or pond lies in a house or on a way', { skip }, () => {
  const roads = streets.filter((s) => s.line.length > 1 && s.kind !== 'square' && s.kind !== 'bridge').map((s) => ({ s, path: pathOf(s.line) }));
  const houses = town!.houses.map((h) => ({ h, ring: ringOf(h) }));
  for (const [id, p] of laid()) {
    for (const { h, ring } of houses) if (Math.hypot(h.at[0] - p[0], h.at[1] - p[1]) < 60) assert.ok(!inRing(p[0], p[1], ring), `${id} ${p}: in house ${h.seed}`);
    for (const { s, path } of roads) assert.ok(path.nearest(p).away > s.width / 2, `${id} ${p}: on ${s.id}`);
  }
});

test('a guard stone stands by the corner of a house, outside it and off the roadway', { skip }, () => {
  for (const [id, x, z] of GUARDS) {
    const away = Math.min(...town!.houses.flatMap((h) => { assert.ok(!inRing(x, z, ringOf(h)), `${id} ${x}, ${z}: in house ${h.seed}`); return ringOf(h).map((p) => Math.hypot(p[0] - x, p[1] - z)); })), way = streets.find((s) => s.id === id)!;
    assert.ok(away < 0.6, `${id} ${x}, ${z}: ${away.toFixed(2)} m from a corner`); assert.ok(pathOf(way.line).nearest([x, z]).away > way.width / 2 + 0.3, `${id} ${x}, ${z}: in the roadway`);
  }
});

test('all of it is of finite shape in known colours, and only in 1570', () => {
  for (const id of ways) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); besideIn1570(kit, { id }, flat, detail);
    for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); assert.ok([...g.getAttribute('position').array, ...g.getAttribute('normal').array].every(Number.isFinite), `${id} ${name}`); }
  }
  const way = streets.find((s) => s.id === GUARDS[0][0])!, size = (year: number) => { const kit = new MeshKit(); buildWay(kit, way, flat, 1, year); return [...kit.finish()].reduce((n, [, g]) => n + g.getAttribute('position').count, 0); };
  assert.equal(size(1569), size(1660)); assert.ok(size(1570) > size(1660));
});

test('each garden, field and pond has its entry, keeps to it and is drawn at every detail', () => {
  assert.equal(gardens.length, 5);
  for (const m of gardens) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [x0, z0] = m.at; CLOSES_1570_KINDS[m.kind](kit, m, (x, z) => flat(x + x0, z + z0), detail, 1570); let n = 0;
    for (const [name, g] of kit.finish()) {
      assert.ok(name in PALETTE, name); const p = g.getAttribute('position'), q = g.getAttribute('normal'); n += p.count;
      for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i) + q.getX(i) + q.getY(i) + q.getZ(i)), m.id); assert.ok(Math.abs(p.getX(i)) < m.size[0] / 2 + 1.6 && p.getZ(i) < 1.6 && p.getZ(i) > -m.size[1] - 1.6, `${m.id}: ${p.getX(i)}, ${p.getZ(i)}`); }
    }
    assert.ok(n > 0 || detail === 2, `${m.id} ${detail}`);
  }
});
