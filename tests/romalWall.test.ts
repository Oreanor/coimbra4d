import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { romalWall } from '../lib/town/romalWall.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const rows: { seed: number; outline: [number, number][]; floor: number; profile: object; facade: { ground: string; rows: string[] } }[] =
  JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/sargento-romal-poco-2026.json', import.meta.url), 'utf8'));
const row = rows.find(r => r.seed === 660808366)!;

test('the blind wall on Largo do Romal keeps its walled-up lights, corner stones and stump', () => {
  assert.deepEqual([row.facade.ground, ...row.facade.rows], ['---', '---', '---'], 'no opening of the common kind on the blind wall');
  const kit = new MeshKit(), h = { seed: row.seed, outline: row.outline, floor: row.floor, front: { profile: row.profile } } as unknown as House;
  romalWall(kit, h, () => row.floor, 0);
  const [[x, z], [u, v]] = row.outline, l = Math.hypot(u - x, v - z), seen = new Map<string, { s: number; y: number; d: number }[]>();
  for (const [name, g] of kit.finish()) {
    const p = g.getAttribute('position');
    seen.set(name, Array.from({ length: p.count }, (_, i) => { const a = p.getX(i) - x, b = p.getZ(i) - z; return { s: (a * (u - x) + b * (v - z)) / l, y: p.getY(i) - row.floor, d: (a * (z - v) + b * (u - x)) / l }; }));
  }
  const lights = seen.get('stone')!.filter(p => p.s < l - 1.5), reach = (from: number, to: number) => { const y = lights.map(p => p.y).filter(q => q > from && q < to); return [Math.min(...y), Math.max(...y)].map(q => Math.round(q * 10) / 10); };
  assert.deepEqual([reach(0, 5.6), reach(5.6, 10)], [[3.3, 5], [6.3, 8.1]]);
  const corner = [...seen.get('stone')!, ...seen.get('stoneOld')!].filter(p => p.s > l - 0.1);
  assert.ok(Math.min(...corner.map(p => p.y)) < 0.05 && Math.max(...corner.map(p => p.y)) > 8.9, 'the corner stones run the whole height');
  const stump = seen.get('rough')!;
  assert.ok(stump.every(p => p.d > -0.12) && Math.abs(Math.max(...stump.map(p => p.y)) - 2.5) < 0.01);
  const other = new MeshKit(); romalWall(other, { ...h, seed: 1 }, () => row.floor, 0);
  assert.equal([...other.finish()].length, 0);
});
