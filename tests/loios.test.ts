import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { BAYS, HOME, LANE, LOIOS_KINDS, LOW_PART, PIERS, PLAN, STREET } from '../lib/town/monuments/loios.ts';
import { PALETTE } from '../lib/town/palette.ts';

// Colégio dos Lóios: sites/coimbra-timeline/dossiers/loios-brief.md
const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'loios'), row = (part: string) => rows.find((m) => m.look?.part === part)!;
/** The corners of its triangles in metres of the town, by material. */
function drawn(it: Monument, detail: 0 | 1 | 2, year: number) {
  const kit = new MeshKit(), m = frameOf([...it.at], it.turn, it.floor!), all: { name: string; p: number[] }[] = []; LOIOS_KINDS.loios(kit, it, () => 0, detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); g.applyMatrix4(m); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push({ name, p: [p.getX(i), p.getY(i), p.getZ(i)] }); }
  assert.ok(all.every(({ p }) => p.every(Number.isFinite))); return all;
}

test('four rows of one college, 1638-1944, in the frame the model is drawn in', () => {
  assert.deepEqual(rows.map((m) => m.look?.part).sort(), ['cloister', 'feira', 'street', 'wing']); assert.ok(rows.every((m) => m.from === 1638 && m.to === 1944));
  const c = row('cloister'); assert.deepEqual([c.at, c.turn, c.floor], [HOME.at, HOME.turn, HOME.floor]); assert.equal(row('feira').floor, 97.3); assert.equal(row('wing').floor, 97.3);
});

test('within the budget at every distance', () => {
  for (const year of [1660, 1777, 1873, 1934]) for (const detail of [0, 1, 2] as const) { const n = rows.reduce((s, it) => s + drawn(it, detail, year).length / 3, 0); assert.ok(n <= [20000, 3000, 600][detail], `${year}, detail ${detail}: ${n}`); }
});

test('the front has nine bays as 1-2-3-2-1 between six piers, and the lane one straight wall', () => {
  const by = PIERS.slice(1).map((p, i) => BAYS.filter((b) => b > PIERS[i] && b < p).length); assert.deepEqual(by, [1, 2, 3, 2, 1]);
  const [a, b, c] = [PLAN.NW, PLAN.BW, PLAN.SW]; assert.ok(Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / Math.hypot(c[0] - a[0], c[1] - a[1]) < 0.05);
  assert.equal(LANE.length, 13); assert.equal(STREET.length, 11); assert.equal(LOW_PART.filter(([, , sill]) => !sill).length, 3); // (three doors and four windows in 1864)
});

test('five storeys and Saint John to the square; one low storey to the Rua Larga until the works, then two', () => {
  const top = (part: string, year: number) => Math.max(...drawn(row(part), 0, year).map(({ p }) => p[1]));
  for (const year of [1873, 1934]) assert.ok(Math.abs(top('feira', year) - (97.3 + 29.96)) < 0.3);
  // the gate with a broken curved pediment is São Boaventura's (Vilas Boas, p. 43): nothing stands out from this front but rails, sills and strings
  const inv = frameOf(HOME.at, HOME.turn, HOME.floor).invert(), v = new THREE.Vector3();
  assert.ok(Math.max(...drawn(row('street'), 0, 1934).map(({ p }) => v.set(p[0], p[1], p[2]).applyMatrix4(inv).z)) < 0.6);
  assert.ok(Math.max(...drawn(row('street'), 0, 1873).filter(({ p }) => p[0] > 145).map(({ p }) => p[1])) < 104.3 + 7.2); assert.ok(Math.abs(top('street', 1934) - 116.6) < 0.6);
});
