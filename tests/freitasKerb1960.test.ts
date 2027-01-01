import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { lightsFor } from '../lib/town/lamps.ts';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument, Street, Town } from '../lib/town/city.ts';
import { lantern } from '../lib/town/lanterns.ts';
import { tubeHeight } from '../lib/town/lampFixtures.ts';
import { aside, freitasKerb, LAMPS, STRETCHES, STRIP, WALK } from '../lib/town/monuments/freitasKerb1960.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/wallPath.ts';

// The edges and the lamps of the Calçada Martim de Freitas about 1960, after portugal-866: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md, ticket 1201.
const json = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8')), lives = (q: { from?: number; to?: number }, year: number) => (q.from ?? 0) <= year && (q.to ?? 9999) > year;
const street = (json('streets') as Street[]).find((s) => s.id === 'calcada-martim-de-freitas')!, it = (json('monuments') as (Monument & { from: number; to?: number })[]).find((m) => m.id === 'calcada-martim-kerb-1960')!, path = pathOf(street.line);
const inYear = (year: number) => ({ year, houses: [], walls: [], streets: (json('streets') as Street[]).filter((s) => lives(s, year)), monuments: (json('monuments') as Monument[]).filter((m) => lives(m, year)) }) as unknown as Town;

test('the lamps stand beside the roadway and hold their arms over it', () => {
  const lights = lightsFor(inYear(1960), () => 0).filter((l) => l.mount === 'tube'); assert.equal(lights.length, LAMPS.length);
  for (const { at, to } of LAMPS) { const off = Math.abs(path.nearest(at).away), arm = Math.abs(path.nearest([at[0] + to[0] * 1.7, at[1] + to[1] * 1.7]).away); assert.ok(off > 3.9 && off < 7.4, `${at} ${off}`); assert.ok(arm < off - 1.3, `${at} ${arm}`); assert.ok(Math.abs(Math.hypot(...to) - 1) < 0.02); }
  for (const year of [1934, 2026]) assert.ok(!lives(it, year));
  assert.equal(lightsFor(inYear(1934), () => 0).filter((l) => l.mount === 'tube').length, 0);
});

test('a lamp is a post from the ground with a long tube on its arm', () => {
  const { body } = lantern('tube'); body.computeBoundingBox(); const { min, max } = body.boundingBox!; body.dispose();
  assert.ok(Math.abs(min.y + tubeHeight) < 0.6 && max.y < 1, `${min.y} ${max.y}`); assert.ok(max.z - min.z > 2, `${max.z - min.z}`);
});

test('the strip lies outside the street, in stretches one after another, each lamp of the near side at the end of one', () => {
  assert.ok(STRIP[0] > street.width / 2 && WALK[0] === STRIP[1]); STRETCHES.forEach(([a, b], i) => { assert.ok(b > a); if (i) assert.ok(a > STRETCHES[i - 1][1] + 1); });
  const line = aside(6.75), along = pathOf(line), ends = STRETCHES.slice(1).map(([, b]) => b); // (the lengths along both lines differ by less than a metre)
  for (const { at } of LAMPS.slice(0, 4)) { const s = along.nearest(at).s; assert.ok(ends.some((e) => Math.abs(e - s) < 2.5), `${at} ${s}`); }
  const n = ([0, 1, 2] as const).map((detail) => { const kit = new MeshKit(); freitasKerb(kit, it, () => 0.4, detail, 1960); let sum = 0; for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); sum += g.getAttribute('position').count; } return sum; });
  assert.ok(n[0] > n[1] && n[1] > n[2], n.join(' '));
});
