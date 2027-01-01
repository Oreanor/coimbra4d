import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { RANGE, SHEDS, STACK } from '../lib/town/monuments/soapWorks.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find(m => m.id === 'soap-works-martha')!;

test('the soap works of Santa Clara stand in 1934 and not in 1873 or today', () => {
  assert.ok(it.from > 1900 && it.from < 1934 && it.to! > 1934 && it.to! < 2026);
  assert.ok(!('sign' in (it.look ?? {})));
});

test('its sheds, range and stack keep to the plan, with finite faces at every distance', () => {
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), local = it.outline!.map(([x, z]) => { const p = x - it.at[0], q = z - it.at[1]; return [p * oz - q * ox, p * ox + q * oz]; });
  const near = ([x, z]: readonly number[]) => Math.min(...local.map((p, i) => { const q = local[(i + 1) % local.length], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] + dx * t - x, p[1] + dz * t - z); }));
  for (const p of RANGE.slice(1)) assert.ok(near(p) < 0.6, `the range at ${p}`);
  assert.equal(SHEDS.filter(s => !s.from).length, 6);
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, (x: number, z: number) => Math.min(6.5, Math.max(-0.5, (-z - 38) * 0.4)), detail, 1934);
    let faces = 0, top = 0;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); faces += p.count / 3; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; assert.ok(v.every(Number.isFinite)); top = Math.max(top, v[1]); assert.ok(v[2] < 1 && v[2] > -61 && Math.abs(v[0]) < 37, `${v}`); } }
    assert.ok(faces > 60 && Math.abs(top - STACK.top) < 0.01, `${detail}: ${faces} faces, ${top}`);
    console.log(detail, faces);
  }
});
