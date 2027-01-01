import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundFrom } from '../lib/town/build.ts';
import type { Ground, Monument, Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { halvesOf, ISLAND, KIOSK, partedFrom, partedLand, WALL } from '../lib/town/monuments/maioSquare.ts';
import { tramSections } from '../lib/town/monuments/tram.ts';
import { eased } from '../lib/town/paving.ts';

// Praça 8 de Maio while a wall parted it: the town plan of 1934 (alta-423) and the photograph of the flood of 1946 (coimbra-216).
const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'praca-8-de-maio-parted')!;
const land: Ground = (x) => x < -298 ? 19.75 : 19.75 + Math.min(1.2, (x + 298) * 0.15);
const off = ([x, z]: readonly number[], line: readonly (readonly number[])[]) => Math.min(...line.slice(1).map(([bx, bz], i) => { const [ax, az] = line[i], l = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); }));

test('the two halves of the square lie as the plan of 1934 writes them', () => {
  const [upper, lower] = halvesOf('praca-8-de-maio', land, 1934)!;
  for (const [x, z, h] of [[-294.6, -214.5, 20.4], [-290.5, -192, 20.8]]) assert.ok(Math.abs(upper.ground(x, z) - h) < 0.2, `upper half at ${x}, ${z}: ${upper.ground(x, z)}`);
  for (const [x, z] of [[-308, -205], [-302, -190]]) assert.ok(Math.abs(lower.ground(x, z) - 19.75) < 0.05, 'the lower half is the land');
  // at the wall one half stands over the other, past its head they meet
  for (const [x, z] of WALL.slice(1)) assert.ok(upper.ground(x, z) - lower.ground(x, z) > 0.5, `no step at ${x}, ${z}`);
  assert.ok(Math.abs(upper.ground(-295.5, -222) - lower.ground(-295.5, -222)) < 0.12, 'they do not meet round the head of the wall');
});
test('before and after the wall the square is one, and nothing else is lifted', () => {
  for (const year of [1873, 1910, 2026]) { assert.equal(halvesOf('praca-8-de-maio', land, year), null); assert.equal(partedLand(land, year), land); }
  assert.equal(halvesOf('praca-do-comercio', land, 1934), null);
  const high = partedLand(land, 1934); assert.equal(high(-305, -200), land(-305, -200)); assert.ok(high(-292, -200) > 20.6);
  const church = { at: [-285.2, -200.1], turn: 261.3, floor: 19.3 } as unknown as Monument, own = partedFrom(church, groundFrom([-285.2, -200.1], 261.3, 19.3, land), 1934);
  assert.ok(Math.abs(own(0, 0) + 19.3 - high(-285.2, -200.1)) < 1e-6, 'a building on the square sees another level');
});
test('the cars of line 2 pass between the wall, the kiosk and the island', () => {
  const ways = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[], sofia = ways.find((s) => s.id === 'rua-da-sofia')!;
  const track = eased(tramSections(sofia)[0].line, 10).filter(([x, z]) => z > -217 && z < -185 && x > -300);
  assert.ok(track.length > 6);
  for (const p of track) { assert.ok(off(p, WALL) > 1.35, `the wall is ${off(p, WALL).toFixed(2)} m from the track at ${p}`); assert.ok(off(p, [...ISLAND, ISLAND[0]]) > 1.05, `the island is ${off(p, [...ISLAND, ISLAND[0]]).toFixed(2)} m from the track at ${p}`); assert.ok(Math.hypot(p[0] - KIOSK[0], p[1] - KIOSK[1]) > 2.6, 'the kiosk stands in the way'); }
});
test('it is drawn at every distance, over the land and within its budget', () => {
  const ground = groundFrom(it.at, it.turn, it.floor!, land);
  for (const [detail, most] of [[0, 13000], [1, 3200], [2, 420]] as const) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, ground, detail, 1934); let n = 0, low = Infinity, top = -Infinity;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); low = Math.min(low, p.getY(i)); top = Math.max(top, p.getY(i)); } }
    assert.ok(n < most, `${n} triangles at ${detail}`); assert.ok(low > -2.5 && top > 4.5 && top < 6.5, `${low} ${top}`);
  }
});
