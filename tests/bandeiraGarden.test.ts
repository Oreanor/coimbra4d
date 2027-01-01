import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundFrom } from '../lib/town/build.ts';
import type { Ground, Monument, P, Street } from '../lib/town/city.ts';
import { along, BED, BENCHES, LAMPS, LAWNS, OUTLINE, SHRUBS, URNS } from '../lib/town/monuments/bandeiraGarden.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { tramSections } from '../lib/town/monuments/tram.ts';
import { pathOf } from '../lib/town/walls.ts';

// The garden of Avenida Sá da Bandeira in 1934, ticket 1071; dossier: sites/coimbra-timeline/dossiers/era-details.md
const data = <T,>(name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')) as T, now = <T extends { from: number; to?: number }>(all: T[], year = 1934) => all.filter((it) => it.from <= year && (it.to ?? Infinity) > year);
const streets = now(data<Street[]>('streets')), it = data<Monument[]>('monuments').find((m) => m.id === 'jardim-sa-da-bandeira-lawns')!, walks = streets.find((s) => s.id === 'jardim-sa-da-bandeira')!.line;
const greens = data<{ id: string; at?: P[]; from: number; to?: number }[]>('greens'), row = (id: string) => greens.find((g) => g.id === `jardim-sa-da-bandeira-${id}`)!.at!;
const inside = ([x, z]: P, ring: readonly P[]) => ring.reduce((c, [a, b], i) => { const [u, v] = ring[(i + ring.length - 1) % ring.length]; return (b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a ? !c : c; }, false);
const lawns = LAWNS.map((l) => l.map(along)), step = (l: P[]) => l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1]));

test('the lawns lie inside the kerb with a walk between them', () => {
  for (const [i, l] of lawns.entries()) for (const p of l) { assert.ok(inside(p, walks), `lawn ${i} at ${p}`); assert.ok(lawns.every((o, k) => k === i || (!inside(p, o) && pathOf(o, true).nearest(p).away > 0.9)), `lawn ${i} at ${p} touches another`); }
  for (const p of [...LAMPS, ...BENCHES.map(([s, d]): P => [s, d])]) assert.ok(inside(along(p), walks) && lawns.every((o) => !inside(along(p), o)), `${p} stands on a walk`);
  for (const p of [...URNS, ...SHRUBS.map(([s, d]): [number, number] => [s, d])]) assert.ok(lawns.some((o) => inside(along(p), o)), `${p} stands on a lawn`);
  assert.ok(lawns.every((o) => pathOf(o, true).nearest(along(BED.at)).away > BED.r + 1.2), 'a walk goes round the bed');
});
test('one row of planes on either side, clear of the rails, the lamps and each other', () => {
  const rails = streets.filter((s) => /sa-da-bandeira|praca-da-republica/.test(s.id)).flatMap((s) => tramSections(s).map((t) => pathOf(t.line)));
  assert.ok(rails.length >= 2);
  for (const id of ['planes-north', 'planes-south']) {
    const l = row(id); assert.ok(l.length > 24 && step(l).every((d) => d > 7 && d < 19), `${id}: ${step(l).map((d) => d.toFixed(0))}`);
    for (const p of l) { assert.ok(rails.every((r) => r.nearest(p).away > 2), `${p} on the rails`); assert.ok(LAMPS.every((q) => Math.hypot(along(q)[0] - p[0], along(q)[1] - p[1]) > 1.5)); }
  }
  for (const p of row('palms')) assert.ok(lawns.some((o) => inside(p, o)), `palm ${p} on a lawn`);
  // the rows by the houses belong to a later time
  assert.ok(greens.find((g) => g.id === 'sa-da-bandeira-planes-1890')!.from >= 1965);
});
test('the monument to the dead stands in the middle of its square of grass', () => {
  const war = data<Monument[]>('monuments').find((m) => m.id === 'grande-guerra')!, l = lawns.find((o) => inside(war.at, o))!, mid = [0, 1].map((k) => l.reduce((s, p) => s + p[k], 0) / l.length);
  assert.ok(l.length === 4 && Math.hypot(mid[0] - 340.56, mid[1] + 157.72) < 1);
});
test('it is drawn at every distance, on the ground and within its budget', () => {
  const land: Ground = (x, z) => 56.4 + 0.058 * ((x - 340.8) * 0.8 + (z + 158.4) * 0.6), ground = groundFrom(it.at, it.turn, it.floor!, land);
  for (const [detail, most] of [[0, 26000], [1, 6000], [2, 900]] as const) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, ground, detail, 1934); let n = 0, off = 0;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { const h = p.getY(i) - ground(p.getX(i), p.getZ(i)); assert.ok(Number.isFinite(h)); off = Math.max(off, h > 0 ? h - 4.8 : -h - 0.8); } }
    assert.ok(n < most, `${n} triangles at ${detail}`); assert.ok(off <= 0, `${off} m off the ground at ${detail}`);
  }
  assert.ok(OUTLINE.length > 10);
});
