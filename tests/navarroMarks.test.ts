import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { inRing } from '../src/geometry/planar.ts';
import type { P } from '../lib/town/city.ts';
import type { Detail } from '../lib/town/build.ts';
import { BAND, MARKS, navarroMarks, onAvenue, RHOMBS, rhombLines } from '../lib/town/monuments/navarroMarks.ts';
import { PARK_KERBS } from '../lib/town/monuments/portagemGarden.ts';
import { tramSections1960, trainSections1960 } from '../lib/town/monuments/tram1960.ts';

// The marks of Avenida Navarro about 1960: sites/coimbra-timeline/dossiers/year-1960/roads.md, ticket 1206
const away = ([x, z]: P, line: readonly P[]) => Math.min(...line.slice(1).map((b, i) => { const a = line[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }));
const along = ({ a, b }: { a: P; b: P }) => Array.from({ length: 9 }, (_, i) => onAvenue(a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8));
const streets = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as { id: string; line: P[] }[];
const rails = streets.filter((w) => /navarro|portagem/.test(w.id)).flatMap((w) => [...tramSections1960(w), ...trainSections1960(w)]).map((s) => s.line as P[]);

test('the bays lie between the kerb of the car park and its trees, and keep off the cabin', () => {
  for (const l of [...MARKS.kerb, ...MARKS.kerbFronts, ...MARKS.trees, ...MARKS.treeFronts]) for (const p of along(l)) {
    assert.ok(away(p, PARK_KERBS[0]) > 0.4, `on the kerb by the tramway: ${p}`); assert.ok(away(p, PARK_KERBS[1]) > 0.1, `on the line under the trees: ${p}`);
    assert.ok(Math.hypot(p[0] + 450.14, p[1] - 163.8) > 2.6, `in the cabin: ${p}`);
  }
  assert.ok(MARKS.kerb.length > 40 && MARKS.trees.length > 12);
});

test('no painted line lies on a rail', () => {
  for (const l of [...MARKS.dashes, ...MARKS.kerb, ...MARKS.trees]) for (const p of along(l)) for (const r of rails) assert.ok(away(p, r) > 1, `${p}`);
});

test('the rhombs stay on the pavement before the hotels', () => {
  const town = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as { id: string; outline?: P[] }[], ring = town.find((m) => m.id === 'navarro-quay-1954')!.outline!;
  const kerb: P[] = [[-496, 88.5], [-489.01, 95.38], [-383.2, 180.34]];
  const all = rhombLines(); assert.ok(all.length > 90, String(all.length)); assert.ok(ring);
  for (const l of all) for (const p of along(l)) { const d = away(p, kerb); assert.ok(d > 0.6 && d < 8, `${d} m from the kerb at ${p}`); }
  assert.ok(Math.abs(RHOMBS.along - 2.3) < 1e-9);
  // every line that reaches the kerb meets another one there, as on the card
  const tips = all.map(l => l.a).filter(p => p[1] === RHOMBS.kerb).map(p => p[0]), lone = tips.filter(s => tips.filter(t => Math.abs(t - s) < 1e-6).length !== 2);
  assert.ok(tips.length > 90 && lone.length === 0, `${lone.length} of ${tips.length} tips do not meet`);
  // between them and the kerb a dark band, which touches neither
  for (const p of along(BAND)) { const d = away(p, kerb); assert.ok(d - BAND.wide / 2 > 0.24 && d + BAND.wide / 2 < 0.68, `the band ${d} m from the kerb`); }
  assert.ok(!inRing(...onAvenue(50, -16.65), PARK_KERBS[0] as P[]));
});

test('they are drawn on the asphalt, the same each time, and not from afar', () => {
  const draw = (detail: Detail) => { const kit = new MeshKit(); navarroMarks(kit, (p) => p, (x, z) => 20 + x * 0.01 + z * 0.002, 0.13, detail); return [...kit.finish()].map(([m, g]) => { const q = g.getAttribute('position'); return [m, Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i), q.getZ(i)]).flat()] as const; }); };
  const near = draw(0); assert.deepEqual(near, draw(0)); assert.equal(draw(2).length, 0); assert.ok(draw(1).length < near.length + 1);
  for (const [m, p] of near) for (let i = 0; i < p.length; i += 3) { const up = p[i + 1] - (20 + p[i] * 0.01 + p[i + 2] * 0.002); assert.ok(up > 0.005 && up < 0.16, `${m} ${up}`); assert.ok(Number.isFinite(p[i])); }
});
