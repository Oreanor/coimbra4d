import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, P } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { behind, EDGE, FIRST, FLIGHTS, LAMPS, POSTS, quay1955Cuts, WALK } from '../lib/town/monuments/quay1955.ts';
import { TOWN } from '../lib/town/monuments/riverQuay.ts';
import { Solids } from '../lib/town/solids.ts';
import { waterIn } from '../lib/town/years.ts';
import { CITY_ORIGIN } from '../cities/active.ts';
import { oldLand } from '../scripts/oldLand.mjs';

// The river wall of the Avenida Navarro after the bridge of 1954, tickets 435 and 1173 (dossiers/year-1960/quay.md).
const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')), quay = (read('../data/monuments.json') as Monument[]).find((m) => m.id === 'river-quay-1955')!;
const made = (detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); MONUMENTS[quay.kind](kit, quay, () => 0, detail, 1960); const all: { matter: string; p: number[][] }[] = [];
  for (const [matter, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) all.push({ matter, p: [0, 1, 2].map((k) => [p.getX(i + k) + quay.at[0], p.getY(i + k) + quay.floor!, p.getZ(i + k) + quay.at[1]]) }); }
  return all;
};

test('the wall is the old one of the survey, and goes on by the plan of 1960 to the station', () => {
  assert.deepEqual(EDGE.slice(-8), TOWN.slice(0, 8)); for (let i = 1; i < EDGE.length; i++) assert.ok(EDGE[i][2] >= EDGE[i - 1][2]);
  const walls = read('../data/walls.json') as { id: string; line: P[]; level?: number[] }[], on = walls.find((w) => w.id === 'quay-ameias')!;
  // up the river from the bridge the other part begins where this one ends, at the same height
  assert.deepEqual([...on.line[0], on.level![0]], EDGE.at(-1)!.slice(0, 3)); assert.equal(on.line.length, on.level!.length);
  assert.deepEqual([quay.from, quay.to], [1955, 2021]);
});
test('the card shows its kerb, its fence and its lamps where they are', () => {
  // the camera of Hilda 241 (delcampe-1265799188), from the masts of the tram: pixels of the card, 1519 wide
  const E = [-474.96, 37.87, 102.63], yaw = 157 * Math.PI / 180, pitch = -0.08, F = 1179;
  const seen = (x: number, y: number, z: number): P => { const d = [x - E[0], y - E[1], z - E[2]], s = Math.sin(yaw), c = Math.cos(yaw), flat = d[0] * s - d[2] * c, far = flat * Math.cos(pitch) + d[1] * Math.sin(pitch); return [759.5 + F * (d[0] * c + d[2] * s) / far, 566 - F * (d[1] * Math.cos(pitch) - flat * Math.sin(pitch)) / far]; };
  const along = (s: number, d: number): number[] => { const c = EDGE[FLIGHTS.corner], n = EDGE[FLIGHTS.corner + Math.sign(s)], l = Math.hypot(n[0] - c[0], n[1] - c[1]), [ux, uz] = [(n[0] - c[0]) / l, (n[1] - c[1]) / l], k = Math.sign(s), a = Math.abs(s); return [c[0] + ux * a - uz * k * d, c[2] + (n[2] - c[2]) * a / l, c[1] + uz * a + ux * k * d]; };
  // three posts of the fence and the far lamp to a metre, 16 px; by the edge of the card the near lamp stands two metres farther out
  for (const [s, d, u, v, off, what] of [[FIRST, -0.3, 1026, 720, 16, 'a post'], [FIRST + POSTS, -0.3, 974, 697, 16, 'the next post'], [FIRST - 2 * POSTS, -0.3, 1158, 770, 16, 'a post by the lady'], [LAMPS[1], -0.75, 878, 662, 16, 'lamp by the pier'], [LAMPS[0], -0.75, 1390, 794, 38, 'lamp by the bus']] as const) { const [a, b] = seen(...along(s, d) as [number, number, number]); assert.ok(Math.hypot(a - u, b - v) < off, `${what}: ${a.toFixed(0)}, ${b.toFixed(0)}, on the card ${u}, ${v}`); }
  assert.ok(POSTS > 5 && POSTS < 6 && WALK > 4 && WALK < 5);
});
test('two flights go down to just over the river, step by step', () => {
  assert.ok(FLIGHTS.foot > waterIn(1960) && FLIGHTS.foot < waterIn(1960) + 1);
  for (const [a, b] of [FLIGHTS.down, FLIGHTS.up]) { const tread = (b - a - 6) / FLIGHTS.steps, rise = (FLIGHTS.top - FLIGHTS.foot) / FLIGHTS.steps; assert.ok(tread > 0.3 && tread < 0.6 && rise > 0.13 && rise < 0.2, `${tread} ${rise}`); }
  // (out on the river's side of the wall)
  const low = made(0).filter((t) => t.matter === 'stone').flatMap((t) => t.p).filter((p) => p[1] < 19); assert.ok(low.length); for (const [x, , z] of low) assert.ok(behind(x, z).far < 0.05);
});
test('the quay behind it is even, and the land is left out only before the wall', () => {
  const { laid, quay: held } = oldLand(CITY_ORIGIN, 1960), line = (a: P, b: P) => Array.from({ length: 41 }, (_, i) => laid(a[0] + (b[0] - a[0]) * i / 40, a[1] + (b[1] - a[1]) * i / 40, 15));
  for (const h of [line([-486, 110], [-405, 175]), line([-480, 151], [-440, 187])]) for (let i = 2; i < 39; i++) { assert.ok(h[i] > 21 && h[i] < 23); assert.ok(Math.abs(h[i] - (h[i - 2] + h[i + 2]) / 2) < 0.05); }
  assert.ok(held(-470, 168) > 0.9);
  const cut = (x: number, z: number, year = 1960) => quay1955Cuts.some((c) => inCut(c, x, z, 20, year));
  for (const p of [[-480, 168], [-430, 212], [-548, 100]] as P[]) { assert.ok(behind(...p).far < 0); assert.ok(cut(...p)); assert.ok(!cut(...p, 1934) && !cut(...p, 2026)); }
  for (const p of [[-470, 160], [-440, 187], [-360, 250], [-355, 262]] as P[]) assert.ok(!cut(...p), `${p}`);
});
test('one walks along it, and from afar it is lighter', () => {
  const solids = new Solids({ houses: [], walls: [], monuments: [{ ...quay, floor: quay.floor! }] });
  for (const [x, z] of [[-481, 157], [-438, 194], [-405, 222]] as P[]) assert.equal(solids.blocked(toLngLat(x, z), 22.4, () => 22), false, `${x}, ${z}`);
  const [near, mid, far] = ([0, 1, 2] as const).map((d) => made(d).length); assert.ok(near < 14000 && mid < near / 2 && far < mid / 2, `${near} ${mid} ${far}`);
});
