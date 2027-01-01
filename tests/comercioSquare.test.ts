import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundFrom } from '../lib/town/build.ts';
import type { Ground, Monument, P } from '../lib/town/city.ts';
import { BOX, FAR, LAMPS, NEAR } from '../lib/town/monuments/comercioSquare.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

// Praça do Comércio with its two bare islands: the postcard Hilda 19 (delcampe-441546095) and coimbra-560, ticket 1064; dossier: sites/coimbra-timeline/dossiers/era-details.md
const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'praca-do-comercio-islands')!;
// the paving as the laser has it (scripts/old/levels.json), to 0.1 m along the line of the islands
const PAVED = [[-28, 20.1], [-20, 20.3], [-12, 20.57], [-4, 20.78], [6, 20.9], [16, 21], [36, 21.1], [60, 21.3], [90, 21.2]];
const land: Ground = (_, z) => { const i = Math.max(1, PAVED.findIndex(([at]) => at >= z)), [a, p] = PAVED[i - 1], [b, q] = PAVED[i]; return p + (q - p) * (z - a) / (b - a); };
// the camera of the postcard, from the corners of the houses: where it stood, which way it looked, how far it was tilted; pixels of a picture 1500 wide
const EYE = { x: -312.835, y: 24.332, z: -43.72, yaw: -0.16514, pitch: 0.01456, roll: 0.02618, f: 2252.5, u: 750, v: 494 };
const seen = ([x, z]: P, up = 0): P => {
  const d = [x - EYE.x, land(x, z) + up - EYE.y, z - EYE.z], [s, c, sp, cp] = [Math.sin(EYE.yaw), Math.cos(EYE.yaw), Math.sin(EYE.pitch), Math.cos(EYE.pitch)], dot = (a: number[]) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
  const far = dot([s * cp, sp, c * cp]), a = EYE.f * dot([-c, 0, s]) / far, b = EYE.f * dot([-s * sp, cp, -c * sp]) / far;
  return [EYE.u + a * Math.cos(EYE.roll) - b * Math.sin(EYE.roll), EYE.v - a * Math.sin(EYE.roll) - b * Math.cos(EYE.roll)];
};
const inside = ([x, z]: P, ring: P[]) => ring.reduce((is, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax) ? !is : is; }, false);

test('the islands, lamps and the pillar box stand where the postcard shows them', () => {
  const us = (ring: P[]) => ring.map((p) => seen(p)[0]), vs = (ring: P[]) => ring.map((p) => seen(p)[1]);
  for (const [got, want, what] of [[Math.min(...us(NEAR)), 524, 'east side of the near island'], [Math.max(...us(NEAR)), 1035, 'its west side'], [Math.min(...vs(NEAR)), 707, 'its far end'], [Math.max(...vs(NEAR)), 870, 'its near end'],
    [Math.min(...us(FAR)), 380, 'east corner of the far island'], [Math.max(...us(FAR)), 588, 'its west corner'], [Math.min(...vs(FAR)), 640, 'its far end'], [Math.max(...vs(FAR)), 693, 'its near end'],
    [seen(LAMPS[0].at)[0], 711, 'near lamp'], [seen(LAMPS[0].at)[1], 760, 'its foot'], [seen(LAMPS[0].at, 4.68)[1], 459, 'its globes'], [seen(LAMPS[1].at)[0], 471, 'far lamp'], [seen(LAMPS[1].at)[1], 660.7, 'its foot'], [seen(LAMPS[1].at, 4.68)[1], 489, 'its globes'],
    [seen(BOX)[0], 815, 'pillar box'], [seen(BOX)[1], 843, 'its foot'], [seen(BOX, 1.56)[1], 718, 'its cap']] as const) assert.ok(Math.abs(got - want) < 10, `${what}: ${got.toFixed(1)}, on the postcard ${want}`);
  assert.ok(inside(LAMPS[0].at, NEAR) && inside(LAMPS[1].at, FAR) && inside(BOX, NEAR));
});
test('it is drawn at every distance, on the ground and within its budget', () => {
  const ground = groundFrom(it.at, it.turn, it.floor!, land);
  for (const [detail, most] of [[0, 6000], [1, 1300], [2, 260]] as const) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, ground, detail, 1934); let n = 0, low = Infinity, top = -Infinity;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); low = Math.min(low, p.getY(i)); top = Math.max(top, p.getY(i)); } }
    assert.ok(n < most, `${n} triangles at ${detail}`); assert.ok(low > -1.2 && (detail === 2 ? top < 2 : top > 4.6 && top < 5.4), `${detail}: ${low} ${top}`);
  }
});
test('it stands between the garden of the 1900s and the car park of the 1970s', () => { assert.ok(it.from > 1915 && it.from <= 1934 && it.to! >= 1960 && it.to! < 1970); assert.equal(it.trust, 'guess'); });
