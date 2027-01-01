import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { CASTILHO_BOX, castilhoGround } from '../scripts/town/castilhoGround.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The yards along Rua Diogo Castilho, 2026, against the laser of 2024 (ticket 1288).
const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());

test('the yards behind the southern row lie at 117 m, and the land beyond the block is left alone', () => {
  for (const [x, z] of [[440, -470], [455, -467], [467, -463]]) assert.ok(Math.abs(castilhoGround(x, z, 117.2) - 117.4) < 0.9, `${x}, ${z}: ${castilhoGround(x, z, NaN)}`);
  assert.equal(castilhoGround(CASTILHO_BOX[0] - 8, -500, 77), 77); assert.equal(castilhoGround(470, CASTILHO_BOX[3] + 8, 77), 77);
});

test('no point of it stands apart from its neighbours by more than a slope of two to one', () => {
  const pace = 7.296808, [x0, z0, x1, z1] = CASTILHO_BOX;
  for (let x = x0; x < x1 - 1; x += pace) for (let z = z0; z < z1 - 1; z += pace) {
    const h = castilhoGround(x, z, NaN);
    for (const [a, b] of [[pace, 0], [0, pace]]) { const q = castilhoGround(x + a, z + b, NaN); if (Number.isFinite(h + q)) assert.ok(Math.abs(h - q) < pace * 2 / 3 + 1.5, `${x.toFixed()}, ${z.toFixed()}: ${h} and ${q}`); }
  }
});

test('the houses whose fences were set on the new land are whole at every distance', () => {
  for (const seed of [800002080, 1933892539]) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, town.houses.find((h) => h.seed === seed)!, 2026, detail); let n = 0;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); n++; } }
    assert.ok(n > 20);
  }
});
