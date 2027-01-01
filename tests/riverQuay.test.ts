import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { CORNER, DOCK, LANDING, PARK, TOWN, riverQuayCuts } from '../lib/town/monuments/riverQuay.ts';
import { DECK, riverDeckCuts } from '../lib/town/monuments/riverPavilions.ts';
import { waterIn } from '../lib/town/years.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import type { Monument } from '../lib/town/city.ts';

// Today's river wall of the right bank, ticket 1083 (dossiers/today/avenida-emidio-navarro/quay-1083.md).
const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const monuments = read('../data/monuments.json') as Monument[], quay = monuments.find((m) => m.id === 'river-quay-2021')!, halls = monuments.find((m) => m.id === 'parque-verde-restaurants')!;
/** What a builder makes, by matter, in metres from the forum and over the sea. */
const made = (it: Monument, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, 2026);
  const a = it.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), all: { matter: string; p: number[][] }[] = [];
  for (const [matter, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) all.push({ matter, p: [0, 1, 2].map((k) => { const x = p.getX(i + k), z = p.getZ(i + k); return [it.at[0] - c * x + s * z, p.getY(i + k) + it.floor!, it.at[1] - s * x - c * z]; }) }); }
  return all;
};

test('the wall of the works of 2020 takes the place of the bank drawn since 1955', () => {
  assert.equal(quay.from, 2021); assert.equal(quay.to, undefined);
  const walls = read('../data/walls.json') as { id: string; from: number; to?: number; line: number[][]; level?: number[] }[];
  for (const id of ['quay-ameias', 'quay-park']) assert.equal(walls.find((w) => w.id === id)!.to, 2021);
  const north = walls.find((w) => w.id === 'quay-ameias-2021')!;
  assert.equal(north.from, 2021); assert.equal(north.line.length, north.level!.length);
  // the two meet: same place, same height
  assert.deepEqual([...north.line.at(-1)!, north.level!.at(-1)], TOWN[0].slice(0, 3));
});

test('its top is what the survey measured, and one length goes on where the other ends', () => {
  assert.deepEqual(TOWN.at(-1), CORNER[0]); assert.deepEqual(CORNER.at(-1), PARK[0]);
  for (const line of [TOWN, CORNER, PARK]) for (const [, , top, back] of line) { assert.ok(top > 21.6 && top < 23.4); assert.ok(Math.abs(back - top) < 1.1); }
  const coping = made(quay, 0).filter((t) => t.matter === 'stone' || t.matter === 'concrete').flatMap((t) => t.p).map((p) => p[1]);
  assert.ok(Math.abs(Math.max(...coping) - 23.35) < 0.02);
});

test('the landing goes down both ways from the quay to just over the river', () => {
  const { half, top } = LANDING; assert.equal(half[0][2], top); half.slice(1).forEach((h, i) => { assert.equal(h[0], half[i][1]); assert.equal(h[2], half[i][3]); });
  const low = half.at(-1)![3]; assert.ok(low > waterIn(2026) && low < waterIn(2026) + 1); assert.ok(DOCK.slab > waterIn(2026));
  for (const [a, b, h, k, n] of half) if (n) { const tread = (b - a) / n, rise = (h - k) / n; assert.ok(tread > 0.3 && tread < 0.6 && rise > 0.13 && rise < 0.2, `${tread} ${rise}`); }
});

test('the land is left out before the wall and under the deck, not on the walk nor on the bridge', () => {
  const cut = (x: number, z: number, year = 2026) => [...riverQuayCuts, ...riverDeckCuts].some((c) => inCut(c, x, z, 20, year));
  for (const [x, z] of [[-275, 341], [-255, 372], [-201, 471], [-113, 631], [-430, 214]]) assert.ok(cut(x, z), `${x} ${z}`);
  for (const [x, z] of [[-262, 330], [-185, 458], [-350, 256], [-240, 380], [-30, 690]]) assert.ok(!cut(x, z), `${x} ${z}`);
  assert.ok(!cut(-275, 341, 1955)); assert.ok(!cut(-275, 341, 1934));
  assert.ok(cut(-80, 690)); assert.ok(!cut(-80, 690, 1955));
});

test('the deck lies over the water, a step below the paved walk', () => {
  assert.ok(DECK.low > waterIn(2026) && DECK.high - DECK.low > 0.4);
  const boards = made(halls, 0).filter((t) => t.matter === 'timberPale' && t.p.every((p) => Math.abs(p[1] - DECK.low) < 0.01)).flatMap((t) => t.p);
  // its far corners in the photograph of 2025
  for (const [x, z] of [[-100, 651], [-45, 753.5]]) assert.ok(Math.min(...boards.map((p) => Math.hypot(p[0] - x, p[2] - z))) < 1.5);
});

test('the wall is lighter from afar', () => {
  const [near, mid, far] = ([0, 1, 2] as const).map((d) => made(quay, d).length);
  assert.ok(near < 6000 && mid < near && far < mid * 0.7, `${near} ${mid} ${far}`);
});
test('one walks along the quay under its planes, and nothing is sown on its paving', () => {
  const solids = new Solids({ houses: [], walls: [], monuments: [{ ...quay, floor: quay.floor! }] });
  for (const [x, z] of [[-460, 168], [-230, 400], [-195, 465], [-150, 550], [-112, 625]] as const) assert.equal(solids.blocked(toLngLat(x, z), 22, () => 20.3), false, `${x}, ${z}`);
  assert.equal(quay.paving, true); assert.ok(quay.look?.open && quay.look.pad === false);
  // (the ring of the restaurants' deck in the data is the one the land is cut by)
  assert.deepEqual(halls.paving, [riverDeckCuts[0].ring.map((p) => p.map((v) => +v.toFixed(1)))]);
});
