import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { LEVELS, VILLA, vieiraVilla1960Plot } from '../lib/town/vieiraVilla1960.ts';
import { inside, middle, readOutlines } from '../scripts/town/outlines.mjs';
import { frontFirst, outlineSeed } from '../scripts/town/plots.mjs';
import { outlines1960 } from '../scripts/town/plan1960.mjs';
import { isSame } from '../scripts/town/sameFronts.mjs';

type P = [number, number];
type Gone = { id: string; from: number; to: number; floors: number; outline: P[]; bare?: boolean; yard?: boolean };
const GONE = JSON.parse(readFileSync(new URL('../data/gone-houses.json', import.meta.url), 'utf8')) as Gone[], row = (id: string) => GONE.find((g) => g.id === id)!;
const today = new Map((readOutlines() as { m: P }[]).map((o) => [outlineSeed(o.m) as number, o.m])), BLOCK = 146370233, LOWER = 187560083;

const villa = (): House => {
  const o = frontFirst(row('abilio-roque-villa').outline) as P[], [a, b] = o, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: Math.atan2(nx, -nz) * 180 / Math.PI + 360, w, d: Math.max(...o.map((p) => (a[0] - p[0]) * nx + (a[1] - p[1]) * nz)), floor: 67, foot: 62.6, floors: 3, seed: VILLA, kind: 'house', outline: o, joined: [false, false], land: [0, -1, -4, -4] } as House;
};

test('the villa of 1956 takes the plot of the later block of flats, and the record gives it the seed its front asks for', () => {
  const v = row('abilio-roque-villa');
  assert.equal(outlineSeed(middle(frontFirst(v.outline)) as P), VILLA);
  for (const year of [1934, 1960]) assert.ok(v.from <= year && v.to > year && v.bare && inside(v.outline, ...today.get(BLOCK)!), `${year}`);
  assert.ok(v.to < 2026);
});

test('the plot below it is open in 1934 and has another house in 1960', () => {
  const open = row('abilio-roque-below-villa'), then = row('abilio-roque-house-below-villa'), m = today.get(LOWER)!;
  assert.ok(open.yard && open.bare && open.from <= 1934 && open.to > 1934 && open.to <= 1960 && inside(open.outline, ...m));
  assert.ok(!then.yard && then.bare && then.from > 1934 && then.from <= 1960 && then.to > 1960 && inside(then.outline, ...m));
});

test('the villa stands to the heights of the card, whole, at every detail, with its tower on top when it is near', () => {
  for (const year of [1934, 1960]) for (const detail of [0, 1, 2] as const) {
    const h = villa(), kit = new MeshKit(), box = { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] }; buildHouse(kit, h, year, detail, () => h.foot);
    for (const [, g] of kit.finish()) { const at = g.getAttribute('position'); for (let i = 0; i < at.count; i++) for (const [k, v] of [at.getX(i), at.getY(i), at.getZ(i)].entries()) { assert.ok(Number.isFinite(v)); box.lo[k] = Math.min(box.lo[k], v); box.hi[k] = Math.max(box.hi[k], v); } g.dispose(); }
    assert.ok(Math.abs(box.hi[1] - [85.35, 84.9, LEVELS.top][detail]) < 0.2, `${year}/${detail}: top ${box.hi[1]}`);
    const o = villa().outline!, far = Math.min(...o.map((p) => p[1]));
    assert.ok(box.lo[2] < far && box.lo[2] > far - 0.7, `${year}/${detail}: the back wall is at ${far}, the mesh ends at ${box.lo[2]}`);
  }
});

test('no other house is touched, nor another year', () => {
  const h = { ...villa(), seed: BLOCK } as House;
  assert.equal(vieiraVilla1960Plot(h), h);
  assert.equal(vieiraVilla1960Plot(villa()).front?.profile?.eaves, LEVELS.eaves);
});

test('the ten old houses of the street keep their fronts of today in 1960, the three rebuilt ones and the one with the gable do not', () => {
  for (const seed of [1485328260, 312661272, 1457979833, 1410060412, 319789051, 463345705, 1375834858, 326784908, 835791918, 862755163]) assert.ok(isSame(seed, 1960) && !isSame(seed, 1934), `${seed}`);
  for (const seed of [90809842, 1122757636, 1741742507, 345463569, BLOCK, LOWER]) assert.ok(!isSame(seed, 1960), `${seed}`);
});

test('small houses the plan of 1960 draws with few lines of hatching stand in that year, among them the low one beside nº 1862', () => {
  const plan = JSON.parse(readFileSync(new URL('../data/plan-1960.json', import.meta.url), 'utf8')) as { open: number[]; early: number[] }, then = new Map((outlines1960() as { m: P; built: number }[]).map((o) => [outlineSeed(o.m) as number, o.built]));
  for (const seed of [205354850, 862755163, 925406841, 1892391931, 1917061516, 1609655078, 127549848, 2042630451, 1665038092, 873037256, 590438393, 1470162649, 1206767741, 1788972126]) { assert.ok(plan.early.includes(seed) && !plan.open.includes(seed), `${seed}`); assert.ok(then.get(seed)! <= 1960, `${seed}: ${then.get(seed)}`); }
});
