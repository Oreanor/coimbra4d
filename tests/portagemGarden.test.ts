import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundFrom } from '../lib/town/build.ts';
import type { Ground, Monument, P, Street } from '../lib/town/city.ts';
import { BRIDGE, GARDEN, LAMP, NORTH, QUAY, ROUNDS, SHELTER, SOUTH, WEST } from '../lib/town/monuments/portagemGarden.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { pavingOf } from '../lib/town/paving.ts';

// The garden of the Largo da Portagem after the bridge of 1954: the plan of 1960 (coimbra-46) and the postcard delcampe-2279678815, ticket 1102; dossier: sites/coimbra-timeline/dossiers/year-1960.md
const read = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8')), all = read('monuments') as Monument[], item = (id: string) => all.find((m) => m.id === id)!;
const streets = read('streets') as Street[] | { streets: Street[] }, square = (Array.isArray(streets) ? streets : streets.streets).find((s) => s.id === 'largo-da-portagem')!;
// the camera of the card, from twelve points of the plan: where it stood over the garden, which way it looked; pixels of the card made plane, 1480 wide
const EYE = { x: -320.159, z: 162.916, up: 7.195, yaw: 3.3, pitch: -0.146, roll: 0.057, f: 1341.3, tall: 0.979 };
const seen = ([x, z]: P, up = 0): P => {
  const d = [x - EYE.x, z - EYE.z, up - EYE.up], [s, c, sp, cp] = [Math.sin(EYE.yaw), Math.cos(EYE.yaw), Math.sin(EYE.pitch), Math.cos(EYE.pitch)], far = d[0] * s * cp - d[1] * c * cp + d[2] * sp;
  const a = (d[0] * c + d[1] * s) / far, b = -(-d[0] * s * sp + d[1] * c * sp + d[2] * cp) / far * EYE.tall; return [740 + EYE.f * (a * Math.cos(EYE.roll) - b * Math.sin(EYE.roll)), 520 + EYE.f * (a * Math.sin(EYE.roll) + b * Math.cos(EYE.roll))];
};
const inside = ([x, z]: P, ring: readonly P[]) => ring.reduce((is, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax) ? !is : is; }, false);
const spot = (u: number, w: number): P => [SHELTER.at[0] + SHELTER.along[0] * u + SHELTER.along[1] * w, SHELTER.at[1] + SHELTER.along[1] * u - SHELTER.along[0] * w];

test('the lamps, lawns and the shelter stand where the postcard shows them', () => {
  for (const [p, up, u, v, what] of [[ROUNDS[0], 0, 160, 795, 'near lamp'], [ROUNDS[1], 0, 1326, 592, 'west lamp'], [ROUNDS[2], 0, 461, 487, 'south lamp'], [ROUNDS[2], LAMP, 465, 250, 'its lid'], [NORTH[6], 0, 140, 706, 'corner of the north lawn'],
    [WEST[0], 0, 1315, 607, 'corner of the west lawn'], [SOUTH[6], 0, 325, 558, 'corner of the south lawn'], [spot(0.3, 0), 0, 667, 830, 'first post'], [spot(7.8, 0), 0, 994, 741, 'fourth post'], [spot(0.3, 0), SHELTER.front, 667, 655, 'eaves over the first post']] as const) {
    const [a, b] = seen(p, up); assert.ok(Math.hypot(a - u, b - v) < 42, `${what}: ${a.toFixed(0)}, ${b.toFixed(0)}, on the card ${u}, ${v}`);
  }
});
test('the beds lie in the garden, clear of the statue, and the islands in the asphalt', () => {
  const statue = item('aguiar'), middle: P = [-326.12, 198.08];
  assert.ok(Math.hypot(statue.at[0] - middle[0], statue.at[1] - middle[1]) < 3);
  for (const ring of [WEST, NORTH, SOUTH]) for (const p of ring) { assert.ok(inside(p, GARDEN)); assert.ok(Math.hypot(p[0] - middle[0], p[1] - middle[1]) > 7.5, `${p} at the statue's bed`); }
  for (const [u, w] of [[0, 0], [SHELTER.long, 0], [0, SHELTER.deep], [SHELTER.long, SHELTER.deep]]) assert.ok(inside(spot(u, w), GARDEN));
  for (const ring of [GARDEN, BRIDGE, QUAY]) for (const p of ring) assert.ok(inside(p, square.line), `${p} outside the carriageway`);
  assert.equal(pavingOf(square, 1960).way, 'asphalt');
});
test('both parts are drawn at every distance, on the ground and within their budget', () => {
  const land: Ground = (x, z) => 24.9 + 0.02 * (x + 326) - 0.01 * (z - 198);
  for (const id of ['portagem-garden-1954', 'portagem-islands-1954']) for (const [detail, most] of [[0, 4600], [1, 1800], [2, 800]] as const) {
    const it = item(id), kit = new MeshKit(); MONUMENTS[it.kind](kit, it, groundFrom(it.at, it.turn, it.floor!, land), detail, 1960); let n = 0, top = -Infinity;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); top = Math.max(top, p.getY(i)); } }
    assert.ok(n < most, `${id}: ${n} triangles at ${detail}`); assert.ok(detail === 2 ? top < 5 : top > 9.5 && top < 12, `${id} ${detail}: ${top}`);
  }
});
test('the garden follows the mosaic of 1913 and is gone before today', () => { const it = item('portagem-garden-1954'); assert.equal(it.from, item('portagem-mosaic-1913').to); assert.ok(it.to! < 2025); assert.equal(item('portagem-islands-1954').to, it.to); });
