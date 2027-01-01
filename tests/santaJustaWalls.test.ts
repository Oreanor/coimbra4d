import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { JUSTA_WALL_KINDS } from '../lib/town/monuments/santaJustaWalls.ts';
import { PALETTE } from '../lib/town/palette.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as any[];
const it = all.find((m) => m.id === 'santa-justa-house-walls'), whole = all.find((m) => m.id === 'santa-justa-house');

test('the walls take over from the house, on the same place', () => {
  assert.equal(it.from, whole.to); assert.deepEqual([it.at, it.turn, it.floor], [whole.at, whole.turn, whole.floor]);
  assert.deepEqual(it.outline.slice(0, 3), [whole.outline[0], whole.outline[1], whole.outline[2]]);
});

test('no roof between them, tops as the laser survey has them', () => {
  for (const [detail, most] of [[0, 2200], [1, 700], [2, 140]] as const) {
    const kit = new MeshKit(); JUSTA_WALL_KINDS.santaJustaWalls(kit, it, () => 0, detail, 2026);
    let faces = 0, front = 0, top = 0;
    for (const [matter, g] of kit.finish()) {
      assert.ok(PALETTE[matter], matter); assert.ok(!/^tile/.test(matter), matter);
      const p = g.getAttribute('position'), n = g.getAttribute('normal'); faces += p.count / 3;
      for (let i = 0; i < p.count; i += 3) {
        const c = (k: 'getX' | 'getY' | 'getZ') => (p[k](i) + p[k](i + 1) + p[k](i + 2)) / 3, [x, y, z] = [c('getX'), c('getY'), c('getZ')];
        assert.ok(!(n.getY(i) > .5 && y > 3 && x > -2.8 && x < 3.4 && z > -5.9 && z < 5.4), `open to the sky: ${matter} ${x} ${y} ${z}`);
      }
      for (let i = 0; i < p.count; i++) { top = Math.max(top, p.getY(i)); if (p.getZ(i) > 6.4) front = Math.max(front, p.getY(i)); }
    }
    assert.ok(front > 11 && front < 11.6, `${front}`); assert.ok(top > 13 && top < 13.8, `${top}`); assert.ok(faces < most, `${detail}: ${faces}`);
  }
});
