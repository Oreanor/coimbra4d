import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { RING } from '../lib/town/monuments/bullring.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find(m => m.id === 'coliseu')!;

test('the bullring of Santa Clara stands from 1925 until the fire of 1935', () => { assert.deepEqual([it.from, it.to], [1925, 1935]); });

test('its ring, tiers and sand are finite and open to the sky at every distance', () => {
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => -0.2, detail, 1934);
    let faces = 0, wide = 0;
    for (const [, g] of kit.finish()) {
      const p = g.getAttribute('position'); faces += p.count / 3;
      for (let i = 0; i < p.count; i += 3) {
        const v = [0, 1, 2].map(k => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]);
        assert.ok(v.flat().every(Number.isFinite));
        const r = v.map(q => Math.hypot(q[0], q[2])); if (v.every(q => q[1] > 8)) wide = Math.max(wide, ...r);
        assert.ok(!(v.every(q => q[1] > 7.1) && Math.min(...r) < RING.roof - 0.8), 'nothing roofs the sand');
      }
    }
    assert.ok(Math.abs(wide - RING.out) < 0.6 && faces < [9000, 3500, 1200][detail], `${detail}: ${wide}, ${faces} faces`);
    console.log(detail, faces);
  }
});
