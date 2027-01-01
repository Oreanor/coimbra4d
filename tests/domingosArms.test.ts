import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import { aveiroArms, PANEL } from '../lib/town/monuments/domingosArms.ts';

const drawn = (detail: Detail) => {
  const kit = new MeshKit(); aveiroArms(kit, 0, 0, detail, 'stone');
  return [...kit.finish()].flatMap(([, g]) => { const p = g.getAttribute('position'), n = g.getAttribute('normal'); return Array.from({ length: p.count }, (_, i) => ({ x: p.getX(i), y: p.getY(i), z: p.getZ(i), n: Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) })); });
};
test('the arms of Aveiro keep the size read off the street views, near and far', () => {
  for (const detail of [0, 1] as const) {
    const all = drawn(detail), most = (k: 'x' | 'y' | 'z', s = 1) => s * Math.max(...all.map((p) => s * p[k]));
    for (const p of all) assert.ok([p.x, p.y, p.z].every(Number.isFinite) && Math.abs(p.n - 1) < 1e-3);
    assert.ok(Math.abs(most('y') - PANEL.high) < 0.03, `${most('y')}`); assert.ok(most('y', -1) >= 0);
    assert.ok(Math.abs(most('x') - 0.71) < 0.02 && Math.abs(most('x', -1) + 0.71) < 0.02, `${most('x')}`);
    // the shelf and the wings run back along the sides of the pier to the window, 0.35 m; the coronet stands no further out than a hand's reach
    assert.ok(most('z', -1) < 0.35, `${most('z', -1)}`); assert.ok(most('z') < 0.42, `${most('z')}`);
  }
});
test('the carving is there near at hand, plain boards further off, nothing in the distance', () => {
  const n = ([0, 1, 2] as const).map((d) => drawn(d).length / 3);
  assert.ok(n[0] > 5000 && n[0] < 12000, `${n[0]}`); assert.ok(n[1] < 500, `${n[1]}`); assert.equal(n[2], 0);
});
