import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inRing } from '../src/geometry/planar.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { stands, type House, type Monument, type P, type Street, type Town } from '../lib/town/city.ts';
import { BEDS, CHANNEL, CLOSES_1185_KINDS, COTTAGES, GEAR, PARTS_1185, STEPS, TROD, TROUGHS, VINES, WELL } from '../lib/town/closes1185.ts';
import { PAIRS, SISTERS, WAY, WIDE } from '../lib/town/banhosRow1185.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/wallPath.ts';
import { groundFrom } from '../lib/town/build.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const base = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const file = new URL('../public/kingdom/town.json.gz', import.meta.url), town = existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined, skip = town ? false : 'the town of 1185 is not built';
const parts = (base('monuments') as Monument[]).filter((m) => m.kind === 'garden1185'), walls = (base('walls') as { id: string; line: P[]; from?: number; to?: number }[]).filter((w) => w.id.endsWith('-1185')), flat = (x: number, z: number) => x * 0.1 + z * 0.05;
const turned = ([x, z]: P, turn: number, u: number, v: number): P => { const a = turn * Math.PI / 180; return [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]; };
const ringOf = (h: House): P[] => h.outline ? [...h.outline] : [[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]].map(([u, v]) => turned(h.at, h.turn, u, v));
const along = (l: readonly P[]) => l.slice(1).flatMap((b, i) => { const a = l[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); return Array.from({ length: n + 1 }, (_, k): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
const box = ([x0, x1, z0, z1]: readonly [number, number, number, number]) => along([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]]);
const block = (at: P, turn: number, w: number, d: number) => along([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([i, j]) => turned(at, turn, i * w / 2, j * d / 2)));

test('nothing of 1185 stands in a house, in a monument or in a roadway', { skip }, () => {
  // the lane with the steps begins at the edge of Sobre Ribas, and the path ends in the way by the gate, so they only keep out of houses
  const all: [string, readonly P[], number][] = [...walls.map((w): [string, P[], number] => [w.id, along(w.line), 0.4]), ['channel', along(CHANNEL.line), 0.5], ['well', [WELL], 2], ['gear', [GEAR], 2.8], ...BEDS.map((b, i): [string, P[], number] => [`bed ${i}`, box(b), 0.3]),
    ...COTTAGES.map((c, i): [string, P[], number] => [`cottage ${i}`, block(c.at, c.turn, c.w, c.d), 0.5]), ['vines', box([VINES.x0, VINES.x1, VINES.z0, VINES.z1]), 1], ...TROUGHS.flatMap((t): [string, P[], number][] => [[t.id, block(t.at, t.turn, 2.5, 0.84), 0.5], [`${t.id} rail`, block(t.rail, t.turn, 3.5, 0.1), 0.3]]), ...[...PAIRS, SISTERS].map((c, i): [string, P[], number] => [`by the brook ${i}`, block(c.at, c.turn, c.w, c.d), 0.5]), ['via sororum', along(WAY), -9], ['steps', along([STEPS.from, STEPS.to]), -9], ['path', along(TROD), -9]];
  const houses = town!.houses.map((h) => ({ h, ring: ringOf(h) })), roads = town!.streets.filter((s: Street) => s.line.length > 1).map((s) => ({ s, path: pathOf(s.line) })), stones = town!.monuments.filter((m) => m.kind !== 'garden1185' && m.outline);
  for (const [id, pts, clear] of all) for (const p of pts) {
    for (const { h, ring } of houses) if (Math.hypot(h.at[0] - p[0], h.at[1] - p[1]) < 50) { assert.ok(!inRing(p[0], p[1], ring), `${id} ${p}: in house ${h.seed}`); assert.ok(pathOf([...ring, ring[0]]).nearest(p).away > 0.4, `${id} ${p}: at house ${h.seed}`); }
    for (const m of stones) assert.ok(!inRing(p[0], p[1], m.outline as P[]), `${id} ${p}: in ${m.id}`);
    for (const { s, path } of roads) assert.ok(path.nearest(p).away > s.width / 2 + clear, `${id} ${p}: on ${s.id} (${path.nearest(p).away.toFixed(2)} of ${s.width / 2})`);
  }
});

test('all of it stands in 1185 and not in the years on either side', () => {
  const greens = (base('greens') as { id: string; from?: number; to?: number }[]).filter((g) => g.id.endsWith('-1185'));
  assert.equal(walls.length, 2); assert.equal(greens.length, 5); assert.deepEqual(parts.map((m) => m.look!.part).sort(), [...PARTS_1185].sort());
  for (const it of [...walls, ...greens, ...parts]) { assert.ok(stands(it, 1185), it.id); for (const year of [1000, 1395]) assert.ok(!stands(it, year), `${it.id} ${year}`); }
});

test('each part keeps to its entry and is drawn in known colours', () => {
  for (const m of parts) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [x0, z0] = m.at; CLOSES_1185_KINDS[m.kind](kit, m, (x, z) => flat(x + x0, z + z0), detail, 1185); let n = 0;
    for (const [name, g] of kit.finish()) {
      assert.ok(name in PALETTE, name); const p = g.getAttribute('position'), q = g.getAttribute('normal'); n += p.count;
      for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i)) && Math.abs(Math.hypot(q.getX(i), q.getY(i), q.getZ(i)) - 1) < 0.02, m.id); assert.ok(Math.abs(p.getX(i)) < m.size[0] / 2 + 1 && p.getZ(i) < 1 && p.getZ(i) > -m.size[1] - 1, `${m.id}: ${p.getX(i)}, ${p.getZ(i)}`); }
    }
    assert.ok(n > 0, `${m.id} ${detail}`);
  }
});

test('the channel falls away from the well to both ends, and the cottages stand clear of the beds', () => {
  const l = Math.hypot(CHANNEL.line[1][0] - CHANNEL.line[0][0], CHANNEL.line[1][1] - CHANNEL.line[0][1]), z = CHANNEL.line[0][1] + (CHANNEL.line[1][1] - CHANNEL.line[0][1]) * CHANNEL.well;
  assert.ok(Math.abs(z - WELL[1]) < 1, 'the well stands at the top of the channel'); assert.ok(l * CHANNEL.fall * 0.5 < 0.2);
  for (const c of COTTAGES) for (const p of block(c.at, c.turn, c.w, c.d)) for (const [x0, x1, z0, z1] of BEDS) assert.ok(p[0] < x0 || p[0] > x1 || p[1] < z0 || p[1] > z1, `${c.at} in a bed`);
});

test('on the land as the map draws it the beds, doors, steps and water lie open', { skip }, async () => {
  const land = drawnGround(await groundOf('public/kingdom/dem/14', 700));
  for (const m of parts) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), floor = land(...m.at), [x0, z0] = m.at; CLOSES_1185_KINDS[m.kind](kit, { ...m, floor }, groundFrom(m.at, m.turn, floor, land), detail, 1185);
    for (const [name, g] of kit.finish()) {
      const p = g.getAttribute('position'), q = g.getAttribute('normal'), ix = g.getIndex(), n = ix ? ix.count : p.count, at = (i: number) => ix ? ix.getX(i) : i;
      for (let i = 0; i < n; i += 3) {
        const t = [at(i), at(i + 1), at(i + 2)]; if (q.getY(t[0]) < 0.95) continue;
        const [x, y, z] = [p.getX.bind(p), p.getY.bind(p), p.getZ.bind(p)].map((get) => t.reduce((a, k) => a + get(k) / 3, 0)), under = land(x + x0, z + z0) - floor - y;
        assert.ok(under < 0.1, `${m.id} ${detail} ${name}: ${under.toFixed(2)} under the land at ${(x + x0).toFixed(1)}, ${(z + z0).toFixed(1)}`);
      }
    }
  }
});

test('the houses by the brook keep between the street along the monastery and the water, back to back as in Alarcão', () => {
  const brook = pathOf([[-299, -258], [-260, -271], [-211, -282], [-176, -276]]), way = pathOf([...WAY]), walls1136: P[] = [[-251.9, -252.7], [-208.4, -259.3]], close = (data: readonly P[]) => pathOf([...data]);
  assert.equal(PAIRS.length, 10);
  for (const h of [...PAIRS, SISTERS]) for (const p of block(h.at, h.turn, h.w - 0.1, h.d)) { assert.ok(brook.nearest(p).away > 1.5, `${p}: ${brook.nearest(p).away} from the brook`); assert.ok(way.nearest(p).away > WIDE / 2 + 0.3, `${p}: ${way.nearest(p).away} from the street`); }
  for (const p of along(WAY)) { assert.ok(close(walls1136).nearest(p).away > WIDE / 2, `${p} at the monastery's wall`); assert.ok(close(walls.find((w) => w.id === 'almuinha-wall-1185')!.line).nearest(p).away > WIDE / 2 + 0.25, `${p} at the garden wall`); }
});
