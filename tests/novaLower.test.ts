import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { CORNER, PIER, SILL, WALL } from '../lib/town/monuments/novaLower.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';

// The lower order of the front of the New Cathedral against what was measured on 24944, makers-365 and makers-363 through their cameras (dossiers/se-nova-church.md).
const all: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')), host = all.find((m) => m.id === 'se-nova')!;
type V = [number, number, number];
type Tri = { matter: string; v: [V, V, V] };
const draw = (kind: string, detail: 0 | 1 | 2 = 0, it = host, year = 2026): Tri[] => {
  const kit = new MeshKit(), out: Tri[] = []; MONUMENTS[kind](kit, it, () => 0, detail, year);
  for (const [matter, g] of kit.finish()) { const p = g.getAttribute('position'), I = g.index, at = (i: number): V => { const k = I ? I.getX(i) : i; return [p.getX(k), p.getY(k), p.getZ(k)]; }; for (let i = 0; i < (I ? I.count : p.count); i += 3) out.push({ matter, v: [at(i), at(i + 1), at(i + 2)] }); }
  return out;
};
const near = (a: number, b: number, e: number, what: string) => assert.ok(Math.abs(a - b) <= e, `${what}: ${a.toFixed(2)}, measured ${b}`);
/** How far the front stands out at a place of it, and of what it is there. */
const front = (mesh: Tri[], x: number, y: number) => {
  let z = -9, matter = '';
  for (const t of mesh) { const [a, b, c] = t.v, d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / d; if (u < 0 || w < 0 || u + w > 1) continue; const q = a[2] + u * (b[2] - a[2]) + w * (c[2] - a[2]); if (q > z) { z = q; matter = t.matter; } }
  return { z, matter };
};
const mesh = [...draw('seNova'), ...draw('novaOrder'), ...draw('novaFrames')];

test('the wall, the strips and the pilasters stand out as measured', () => {
  for (const s of [-1, 1]) {
    for (const u of [2.3, 3.36, 7, 8.05, 12.02, 13.09, 13.72, 14.8]) near(front(mesh, s * u, 12.8).z, PIER, 0.01, `a pilaster at ${s * u}`);
    for (const u of [1.9, 2.19, 3.47, 6.9, 8.15, 11.9]) near(front(mesh, s * u, 12.8).z, 0.47, 0.05, `a strip at ${s * u}`);
    for (const u of [4.2, 6.3, 8.8, 11.3]) near(front(mesh, s * u, 9).z, WALL, 0.01, `the wall at ${s * u}`);
    near(front(mesh, s * (CORNER + 0.1), 12).z, -1.6, 2, 'past the corner');
  }
  near(front(mesh, 12.5, 17.77).z, 1.38, 0.05, 'the cornice'); near(front(mesh, 2.8, 15.56).z, 0.93, 0.03, 'a capital'); near(front(mesh, 2.8, 4.25).z, 0.96, 0.03, 'the cap of a pedestal'); near(front(mesh, 2.8, 2.4).z, 1.05, 0.03, 'a plinth');
});

test('the doors and the windows have their measured places', () => {
  const what = (x: number, y: number) => front(mesh, x, y).matter;
  for (const [u, half, y0, y1] of [[0, 1.34, SILL, 7.2], [5.26, 0.89, SILL, 5.73], [-5.26, 0.89, SILL, 5.73]]) for (const q of [-1, 1]) {
    assert.equal(what(u + q * (half - 0.06), y1 - 0.06), 'doorMaroon'); assert.equal(what(u + q * (half - 0.06), y0 + 0.5), 'doorMaroon'); assert.equal(what(u + q * (half + 0.06), y1 - 0.06), 'stone'); assert.equal(what(u, y1 + 0.06), 'stone');
  }
  for (const [u, half, y0, y1] of [[0, 0.985, 11.83, 14.33], [5.26, 0.53, 11.62, 13.63], [-5.26, 0.53, 11.62, 13.63]]) for (const q of [-1, 1]) for (const y of [y0 + 0.07, y1 - 0.07]) {
    assert.match(what(u + q * (half - 0.07), y), /glass|white/); assert.equal(what(u + q * (half + 0.07), y), 'stone');
  }
  const top = (a: number, b: number, y0: number, y1: number) => Math.max(...draw('novaFrames').flatMap((t) => t.v).filter((p) => p[0] > a && p[0] < b && p[1] > y0 && p[1] < y1).map((p) => p[1]));
  near(top(-0.1, 0.1, 9, 10.2), 9.82, 0.05, 'the gable of the middle door'); near(top(5.1, 5.4, 7, 8), 7.7, 0.05, 'the round of a side door'); near(top(6, 6.3, 14, 14.5), 14.13, 0.05, 'the shelf of a side window');
});

test('nothing stands before the statues in their niches', () => {
  for (const s of [-1, 1]) for (const y of [8.3, 9.2, 9.8, 12.4, 13.5, 14.5]) assert.ok(front(draw('seNova').concat(draw('novaOrder')), s * 10.07, y).z < WALL - 0.3, `${s} ${y}`);
});

test('from afar the same masses stand in the same places', () => {
  const far = draw('seNova', 1);
  for (const s of [-1, 1]) { near(front(far, s * 2.8, 12).z, PIER, 0.01, 'a pilaster'); near(front(far, s * 9.2, 9).z, WALL, 0.01, 'the wall'); near(front(far, s * 2.8, 15.58).z, 0.91, 0.05, 'a capital'); assert.equal(front(far, s * 5.26, 4).matter, 'doorMaroon'); }
  near(front(far, 0, 17.77).z, 1.38, 0.15, 'the cornice');
});

test('the doors wear the paint of their year', () => {
  // olive on the slide of about 1952, dark red in 2019
  for (const [year, paint] of [[1873, 'lawn'], [1934, 'lawn'], [1960, 'lawn'], [2026, 'doorMaroon']] as const) for (const detail of [0, 1, 2] as const) {
    const doors = [...draw('seNova', detail, host, year), ...draw('novaFrames', detail, host, year)].filter((t) => t.v.every((p) => p[2] > -0.5 && p[1] > SILL - 0.1 && p[1] < 7.3)), seen = new Set(doors.map((t) => t.matter));
    assert.ok(seen.has(paint), `${year}, detail ${detail}: no ${paint} in the doors`);
    for (const other of ['door', 'lawn', 'doorMaroon']) if (other !== paint) assert.ok(!seen.has(other), `${year}, detail ${detail}: ${other} in the doors`);
  }
});
