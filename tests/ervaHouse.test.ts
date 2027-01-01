import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { ERVA_KINDS, ERVA_OUTLINE } from '../lib/town/monuments/ervaHouse.ts';
import { PALETTE } from '../lib/town/palette.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as any[]).find((m) => m.id === 'terreiro-da-erva-house');

test('the house over old Santa Justa stands in 1873 and 1934 on the plan of 2005', () => {
  for (const [year, there] of [[1777, false], [1873, true], [1934, true], [2026, false]] as const) assert.equal(it.from <= year && year < it.to, there);
  assert.equal(it.outline.length, ERVA_OUTLINE.length);
  for (const [i, p] of ERVA_OUTLINE.entries()) assert.ok(Math.hypot(p[0] - it.outline[i][0], p[1] - it.outline[i][1]) < .02);
});

test('its ridge is 8.3 m up in every detail and far off it is light', () => {
  for (const [detail, most] of [[0, 2500], [1, 700], [2, 300]] as const) {
    const kit = new MeshKit(); ERVA_KINDS.ervaHouse(kit, it, () => 0, detail, 1934);
    let faces = 0, tiles = 0, top = 0;
    for (const [matter, g] of kit.finish()) {
      assert.ok(PALETTE[matter], matter);
      const p = g.getAttribute('position'); faces += p.count / 3;
      for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); top = Math.max(top, p.getY(i)); if (matter === 'tile') tiles++; }
    }
    assert.ok(tiles && top > 8.3 && top < 8.85, `${top}`); assert.ok(faces < most, `${detail}: ${faces}`);
  }
});
