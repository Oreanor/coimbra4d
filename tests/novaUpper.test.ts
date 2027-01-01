import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { novaSites } from '../lib/town/monuments/novaSites.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Town } from '../lib/town/city.ts';

// The upper part of the front of the New Cathedral against what was measured on makers-365 and 24944 through their cameras (dossiers/se-nova-church.md).
const all: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')), host = all.find((m) => m.id === 'se-nova')!;
type V = [number, number, number];
const draw = (kind: string, detail: 0 | 1 | 2 = 0, it = host, year = 2026) => {
  const kit = new MeshKit(), out: V[] = []; MONUMENTS[kind](kit, it, () => 0, detail, year);
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'), I = g.index; for (let i = 0; i < (I ? I.count : p.count); i++) { const k = I ? I.getX(i) : i; out.push([p.getX(k), p.getY(k), p.getZ(k)]); } }
  return out;
};
/** The highest corner between two places along the front. */
const top = (v: V[], a: number, b: number, z0 = -1.5, z1 = 1.5) => Math.max(...v.filter((p) => p[0] >= a && p[0] <= b && p[2] >= z0 && p[2] <= z1).map((p) => p[1]));
const near = (a: number, b: number, e: number, what: string) => assert.ok(Math.abs(a - b) <= e, `${what}: ${a.toFixed(2)}, measured ${b}`);

test('the front keeps the heights and widths measured on the photographs', () => {
  const v = draw('seNova');
  for (const s of [-1, 1]) {
    const on = (a: number, b: number) => top(v, Math.min(s * a, s * b), Math.max(s * a, s * b));
    near(on(6.4, 6.8), 30.02, 0.1, 'a round pediment at its gap'); near(on(5.2, 5.4), 34.5, 0.1, 'an obelisk'); near(on(2.8, 3.1), 36.3, 0.1, 'a ball on the gable');
    near(on(4, 4.4), 33.05, 0.12, 'the end of the curved cornice'); near(on(11.9, 12.2), 22.48, 0.08, 'the great volute'); near(on(10.2, 10.6), 22.1, 0.08, 'the hollow of the scroll');
  }
  near(top(v, -0.05, 0.05, 1, 1.5), 35.14, 0.08, 'the crest of the curved cornice');
  near(Math.max(...v.filter((p) => p[1] > 27 && p[1] < 28.6 && p[2] > -1.4).map((p) => p[0])), 9.13, 0.05, 'the corner of the cornice');
});

test('the carving lies on its front and within it', () => {
  const v = draw('novaArms'), ys = v.map((p) => p[1]), zs = v.map((p) => p[2]);
  const arms = v.filter((p) => Math.abs(p[0]) < 1.9 && p[1] > 25 && p[1] < 30.6 && p[2] > 0.05 && p[2] < 0.8);
  near(Math.max(...arms.map((p) => p[1])), 30.45, 0.1, 'the head of the beast'); near(Math.min(...arms.map((p) => p[1])), 25.12, 0.1, 'the wings of the cherub');
  assert.ok(Math.min(...ys) > 20.3 && Math.min(...zs) > -0.1 && Math.max(...zs) < 1, 'outside the front');
});

test('near at hand each mesh keeps to its budget; for the distance the front draws the masses itself', () => {
  for (const [kind, most] of [['seNova', [15000, 3000, 300]], ['novaArms', [15000, 0, 0]], ['novaFrames', [15000, 0, 0]]] as const) for (const d of [0, 1, 2] as const) {
    const v = draw(kind, d), n = v.length / 3; assert.ok(n <= most[d] && (most[d] === 0 || n > 4), `${kind} ${d}: ${n}`); assert.ok(v.every((p) => p.every(Number.isFinite)), kind);
  }
});

test('before the front was raised it has the frames of its niches and no arms', () => {
  const added = (id: string) => { const town = { monuments: [structuredClone(all.find((m) => m.id === id)!)] } as unknown as Town; novaSites(town); return town.monuments.map((m) => m.id); };
  assert.ok(added('se-nova').includes('se-nova-arms') && added('se-nova').includes('se-nova-niches'));
  assert.ok(!added('se-nova-nave').includes('se-nova-arms') && added('se-nova-nave').includes('se-nova-niches'));
});
