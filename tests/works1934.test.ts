import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { AXES, FRONT } from '../lib/town/monuments/brewery.ts';
import { STACK } from '../lib/town/monuments/tramDepot.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const of = (id: string) => all.find(m => m.id === id)!;

test('the tram works and the brewery stand in 1934 and are gone today', () => {
  for (const id of ['tram-depot', 'tram-depot-store', 'brewery-navarro']) { const m = of(id); assert.ok(m.from <= 1924 && m.from > 1873 && m.to! > 1934 && m.to! < 2026, id); }
});

test('they are finite, keep to their outlines and carry their height at every distance', () => {
  for (const [id, high] of [['tram-depot', STACK.top], ['tram-depot-store', 7.9], ['brewery-navarro', 11.7]] as const) {
    const it = of(id), a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
    const out = it.outline!.map(([x, z]) => { const p = x - it.at[0], q = z - it.at[1]; return [p * oz - q * ox, p * ox + q * oz]; });
    const box = [0, 1].map(k => [Math.min(...out.map(p => p[k])), Math.max(...out.map(p => p[k]))]);
    let before = Infinity;
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, 1934);
      let faces = 0, top = 0;
      for (const [, g] of kit.finish()) {
        const p = g.getAttribute('position'); faces += p.count / 3;
        for (let i = 0; i < p.count; i++) {
          const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; assert.ok([x, y, z].every(Number.isFinite)); top = Math.max(top, y);
          if (y > 0.5 && y < 12 && Math.hypot(x - STACK.x, z - STACK.z) > 3) assert.ok(x > box[0][0] - 0.7 && x < box[0][1] + 0.7 && z > box[1][0] - 0.7 && z < box[1][1] + 0.7, `${id} ${detail}: ${[x, y, z]}`);
        }
      }
      assert.ok(Math.abs(top - high) < 0.2, `${id} ${detail}: ${top}`); assert.ok(faces < before, `${id} ${detail}: ${faces}`); before = faces; console.log(id, detail, faces);
    }
  }
});

test('the six axes of the brewery front keep their order and room', () => {
  for (let i = 1; i < AXES.length; i++) assert.ok(AXES[i] - AXES[i - 1] > 2.9);
  assert.ok(AXES[5] + 1.3 < -FRONT.x[0]);
});
