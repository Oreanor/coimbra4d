import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as any[];
const of = (id: string) => all.find((m) => m.id === id), old = of('sao-pedro'), late = of('sao-pedro-1780'), bells = of('sao-pedro-bells');
const drawn = (it: any, year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => -.4, detail, year); return kit.finish(); };

test('São Pedro changes its front about 1780 on the same ground', () => {
  assert.ok(old.to === 1780 && late.from === 1780 && late.to === 1944 && bells.to === 1780);
  assert.deepEqual([old.at, old.turn, old.floor, old.size[0]], [late.at, late.turn, late.floor, late.size[0]]);
});

test('its front of 1780 has one roofed tower at the left and none at the right', () => {
  for (const [detail, most] of [[0, 6000], [1, 2000], [2, 450]] as const) {
    let faces = 0, left = 0, right = 0;
    for (const [matter, g] of drawn(late, 1934, detail)) {
      assert.ok(PALETTE[matter], matter); const p = g.getAttribute('position'); faces += p.count / 3;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i); assert.ok(Number.isFinite(x + y + z));
        if (z < -4 || z > 0) continue;
        if (x < -5) left = Math.max(left, y); if (x > 5) right = Math.max(right, y);
      }
    }
    assert.ok(left > 13 && right < 10.5, `${detail}: ${left} ${right}`); assert.ok(faces < most, `${detail}: ${faces}`);
  }
});

test('before 1780 its chancel ends in a straight wall and its bells hang apart', () => {
  let edge = 0, wide = 0; const end = -old.size[1];
  for (const [matter, g] of drawn(old, 1500, 0)) if (matter === 'stoneOld') { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i) - end) < .06) { edge++; wide = Math.max(wide, Math.abs(p.getX(i))); } }
  assert.ok(edge > 5 && wide > 3, `${edge} ${wide}`); assert.equal(old.look.tower, 'none');
  assert.ok(Math.hypot(bells.at[0] - old.at[0], bells.at[1] - old.at[1]) > 20);
});
