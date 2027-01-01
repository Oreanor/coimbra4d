import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { coutada565House, coutada565Ruins, coutada565Seeds, isCoutadaRuin } from '../lib/town/coutada565.ts';
import { coutada565Plans } from '../lib/town/coutada565Roofs.ts';
import { besideFourteen, coutadaCuts, coutadaDrive, coutadaSlope, coutadaYardEdge } from '../lib/town/coutadaYard.ts';
import { FENCE_GATE, FENCE_LINE } from '../lib/town/monuments/coutadaFence.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { PALETTE } from '../lib/town/palette.ts';

const houses = (JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] }).houses;
const find = (seed: number) => houses.find((h) => h.seed === seed)!;
const build = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return kit.finish(); };
const ys = (h: House, name?: string) => [...build(h)].filter(([m]) => !name || m === name).flatMap(([, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => p.getY(i)); });

test('every house of Rua da Coutada is found in the snapshot and takes its own plan', () => {
  assert.equal(coutada565Seeds.length, 15);
  for (const seed of coutada565Seeds) {
    const h = find(seed), own = coutada565House(h);
    assert.ok(h, `${seed}`); assert.equal(own.outline, coutada565Plans[seed].outline, `${seed}`); assert.equal(own.floor, coutada565Plans[seed].floor);
    assert.equal(coutada565House(own).floor, own.floor, 'the plan is laid once');
    for (const detail of [0, 1, 2] as const) for (const [name, g] of build(h, detail)) { assert.ok(PALETTE[name], `${seed}: ${name}`); const a = g.getAttribute('position').array; assert.ok(a.every(Number.isFinite), `${seed}: ${name}`); }
  }
});

test('the red house looks at Rua Coelho da Rocha: two storeys under its tiles', () => {
  const walls = openings(new MeshKit(), find(2018384720), 2026), up = walls.flatMap((w) => w.floors[1] ?? []);
  assert.ok(Math.max(...walls.map((w) => w.floors.length)) === 2);
  assert.ok(up.length >= 6);
  assert.ok(Math.max(...ys(find(2018384720), 'tile')) < 41.5);
});

test('the two shells without a roof stay walls only', () => {
  for (const seed of coutada565Ruins) {
    const h = find(seed);
    assert.ok(isCoutadaRuin(h)); assert.deepEqual(openings(new MeshKit(), h, 2026), []);
    assert.ok([...build(h).keys()].every((m) => ['rubbleDark', 'limeFaded', 'limeDark', 'tileOld'].includes(m)));
    assert.ok(Math.max(...ys(h)) < 43.8);
  }
});

test('the land is left out over the drive and the garages, and nowhere beside them', () => {
  const gone = (x: number, z: number, y = 30) => coutadaCuts.some((c) => inCut(c, x, z, y, 2026));
  for (const ring of coutadaDrive) { const x = ring.reduce((s, p) => s + p[0], 0) / 4, z = ring.reduce((s, p) => s + p[1], 0) / 4; assert.ok(gone(x, z)); }
  assert.ok(gone(-1098, 280)); // under the garages
  for (const [x, z] of [[-1080, 290], [-1105, 279], [-1094, 274.5], [-1100, 287.5]]) assert.ok(!gone(x, z), `${x} ${z}`);
  assert.ok(!coutadaCuts.some((c) => inCut(c, -1090, 284, 30, 1960)));
});

test('the yard under the stair of nº 14 is open, and its land and slope close round it', () => {
  const gone = (u: number, o: number, y: number) => { const [x, z] = besideFourteen(u, o); return coutadaCuts.some((c) => inCut(c, x, z, y, 2026)); };
  for (const [u, o] of [[1, 1], [5, .5], [9, 1], [2, 4], [-3, 3]]) assert.ok(gone(u, o, 29), `${u} ${o}`);
  for (const [u, o] of [[2, 6.3], [-4.6, 3], [8.6, 3], [10.2, 1]]) assert.ok(!gone(u, o, 29), `${u} ${o}`);
  assert.equal(coutadaSlope.length, coutadaYardEdge.length);
  const house = build(find(2031100146)), spots = (name: string) => { const p = house.get(name)!.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]); };
  // the landing at the sill of both doors, the foot of the stair at the pavement, the rail a balustrade's height over them
  const stair = spots('limeGrey').filter(([x, , z]) => { const dx = x + 1098.5, dz = z - 294.8, u = .8841 * dx + .4674 * dz, o = .8841 * dz - .4674 * dx; return u > 5.4 && u < 9.8 && o > -.05 && o < 1.25; }).map(([, y]) => y);
  assert.ok(Math.abs(Math.max(...stair) - 30.08) < .01); assert.ok(new Set(stair.map((y) => y.toFixed(2))).size >= 14);
  const rail = spots('iron').map(([, y]) => y); assert.ok(Math.max(...rail) > 30.9 && Math.max(...rail) < 31.1);
});

test('the fence of the upper bend stands on the land and has its gate', () => {
  const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as { id: string; kind: string; at: [number, number] }[]).find((m) => m.id === 'coelho-da-rocha-fence')!;
  const made = (level: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it as never, () => level, detail, 2026); return [...kit.finish()].map(([m, g]) => { assert.ok(PALETTE[m], m); g.computeBoundingBox(); return [m, g.boundingBox!] as const; }); };
  for (const detail of [0, 1, 2] as const) {
    const low = new Map(made(0, detail)), high = new Map(made(3, detail));
    assert.ok(Math.abs(high.get('mosaicGrey')!.max.y - low.get('mosaicGrey')!.max.y - 3) < .01);
    const gate = low.get('doorGreen')!; assert.ok(Math.abs(gate.min.z + it.at[1] - FENCE_LINE[0][1] - FENCE_GATE[0]) < .1); assert.ok(gate.max.z - gate.min.z < .95);
  }
});

test('the open bays of house 5302 have neither frame nor glass', () => {
  const made = build(find(1114388747)); assert.ok(!made.has('glass')); assert.ok(made.has('dark'));
});
