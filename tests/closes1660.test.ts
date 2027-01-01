import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inRing } from '../src/geometry/planar.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { stands, type House, type Monument, type P, type Street, type Town } from '../lib/town/city.ts';
import { BANKS, BENCHES, CLOSES_1660_KINDS, CROSS, FURROWS, HOUSE, POSTS } from '../lib/town/closes1660.ts';
import { bySofia } from '../lib/town/closes1570.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/wallPath.ts';

const base = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const file = new URL('../public/y1660/town.json.gz', import.meta.url), town = existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined, skip = town ? false : 'the town of 1660 is not built';
const gardens = (base('monuments') as Monument[]).filter((m) => m.kind === 'garden1660'), walls = (base('walls') as { id: string; line: P[]; from?: number; to?: number }[]).filter((w) => w.id.endsWith('-1669')), flat = (x: number, z: number) => x * 0.1 + z * 0.05;
const ringOf = (h: House): P[] => h.outline ? [...h.outline] : [[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]].map(([u, v]): P => { const a = h.turn * Math.PI / 180; return [h.at[0] + Math.cos(a) * u - Math.sin(a) * v, h.at[1] + Math.sin(a) * u + Math.cos(a) * v]; });
/** points a metre apart along a line */
const along = (l: readonly P[]) => l.slice(1).flatMap((b, i) => { const a = l[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); return Array.from({ length: n + 1 }, (_, k): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
const house = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([i, j]): P => { const a = HOUSE.turn * Math.PI / 180, u = i * HOUSE.w / 2, v = j * HOUSE.d / 2; return [HOUSE.at[0] + Math.cos(a) * u - Math.sin(a) * v, HOUSE.at[1] + Math.sin(a) * u + Math.cos(a) * v]; });

test('no wall, post, bank, furrow or bench of 1660 stands in a house or in a roadway', { skip }, () => {
  const [t0, t1, d0, d1] = FURROWS, all: [string, readonly P[], number][] = [...walls.map((w): [string, P[], number] => [w.id, along(w.line), 0.5]), ['posts', POSTS, 0.5], ...BANKS.map((b): [string, P[], number] => [b.id, along(b.line), 2]), ['cross', [CROSS], 1.5], ['house', along(house), 1],
    ['furrows', along([bySofia(t0, d0), bySofia(t1, d0), bySofia(t1, d1), bySofia(t0, d1), bySofia(t0, d0)]), 0.5], ['benches', BENCHES.map((b) => b.at), -1]];
  const houses = town!.houses.map((h) => ({ h, ring: ringOf(h) })), roads = town!.streets.filter((s) => s.line.length > 1).map((s) => ({ s, path: pathOf(s.line) }));
  for (const [id, pts, clear] of all) for (const p of pts) {
    for (const { h, ring } of houses) if (Math.hypot(h.at[0] - p[0], h.at[1] - p[1]) < 50) { assert.ok(!inRing(p[0], p[1], ring), `${id} ${p}: in house ${h.seed}`); assert.ok(pathOf([...ring, ring[0]]).nearest(p).away > 0.4, `${id} ${p}: at house ${h.seed}`); }
    for (const { s, path } of roads) assert.ok(path.nearest(p).away > s.width / 2 + clear, `${id} ${p}: on ${s.id}`);
  }
});

test('all of it stands in 1660 and not in the years on either side', () => {
  const greens = (base('greens') as { id: string; from?: number; to?: number }[]).filter((g) => g.id.endsWith('-1669'));
  assert.equal(walls.length, 9); assert.equal(greens.length, 19); assert.equal(gardens.length, 8);
  for (const it of [...walls, ...greens, ...gardens]) { assert.ok(stands(it, 1660), it.id); for (const year of [1570, 1777]) if (it.id !== 'clara-field-1669' || year > 1570) assert.ok(!stands(it, year), `${it.id} ${year}`); }
});

test('each part has its entry, keeps to it and is drawn in known colours', () => {
  for (const m of gardens) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [x0, z0] = m.at; CLOSES_1660_KINDS[m.kind](kit, m, (x, z) => flat(x + x0, z + z0), detail, 1660); let n = 0;
    for (const [name, g] of kit.finish()) {
      assert.ok(name in PALETTE, name); const p = g.getAttribute('position'), q = g.getAttribute('normal'); n += p.count;
      for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i) + q.getX(i) + q.getY(i) + q.getZ(i)), m.id); assert.ok(Math.abs(p.getX(i)) < m.size[0] / 2 + 1 && p.getZ(i) < 1 && p.getZ(i) > -m.size[1] - 1, `${m.id}: ${p.getX(i)}, ${p.getZ(i)}`); }
    }
    assert.ok(n > 0 || detail === 2, `${m.id} ${detail}`);
  }
});

test('the faces of the posts, the small house and the benches look outward', () => {
  for (const part of ['posts', 'rossio', 'benches', 'clara-row', 'clara-gate']) {
    const m = gardens.find((g) => g.look!.part === part)!, kit = new MeshKit(); CLOSES_1660_KINDS[m.kind](kit, m, () => 0, 0, 1660); let up = 0, down = 0;
    for (const [, g] of kit.finish()) { const q = g.getAttribute('normal'); for (let i = 0; i < q.count; i++) { assert.ok(Math.abs(Math.hypot(q.getX(i), q.getY(i), q.getZ(i)) - 1) < 0.02); if (q.getY(i) > 0.5) up++; else if (q.getY(i) < -0.5) down++; } }
    assert.ok(up >= down, part);
  }
});
