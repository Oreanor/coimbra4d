import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { JUSTA_HOUSE_KINDS } from '../lib/town/monuments/santaJustaHouse.ts';
import { PALETTE } from '../lib/town/palette.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as any[];
const it = all.find((m) => m.id === 'santa-justa-house'), church = all.find((m) => m.id === 'santa-justa');

test('the house by Santa Justa stands in 1934 against the left tower', () => {
  for (const [year, there] of [[1873, false], [1934, true], [2026, false]] as const) assert.equal(it.from <= year && year < it.to, there);
  const a = church.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  const across = it.outline.map(([x, z]: number[]) => (x - church.at[0]) * oz - (z - church.at[1]) * ox);
  assert.ok(Math.abs(Math.max(...across) + 12.37) < .03, 'its wall is the church’s: x −12.37'); assert.equal(it.turn, church.turn);
});

test('its front is as high as the walls that stand, far off it is light', () => {
  for (const [detail, most] of [[0, 1500], [1, 500], [2, 120]] as const) {
    const kit = new MeshKit(); JUSTA_HOUSE_KINDS.santaJustaHouse(kit, it, () => 0, detail, 1934);
    let faces = 0, front = 0;
    for (const [matter, g] of kit.finish()) {
      assert.ok(PALETTE[matter], matter);
      const p = g.getAttribute('position'); faces += p.count / 3;
      for (let i = 0; i < p.count; i++) if (p.getZ(i) > 6.4) front = Math.max(front, p.getY(i));
    }
    // 11 to 12 m over the court, which is .35 m under the sill
    assert.ok(front + .35 > 11.2 && front + .35 < 12, `${front}`); assert.ok(faces < most, `${detail}: ${faces}`);
  }
});
