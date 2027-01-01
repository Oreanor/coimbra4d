import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import { gateArms, gateKey } from '../lib/town/monuments/cruzArms.ts';
import { facade } from '../lib/town/monuments/cruzKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { unpack } from '../lib/town/unpack.ts';

const town = (year: string) => unpack(readFileSync(new URL('../public/' + year + '/town.json.gz', import.meta.url)));

const drawn = (detail: Detail, key = false) => {
  const kit = new MeshKit(), f = facade(kit, 0, 0, 0, 1);
  if (key) gateKey(f, detail === 0, 'limeGrey'); else gateArms(f, detail === 0, 'limeGrey', 'limeDark');
  return [...kit.finish()].flatMap(([matter, g]) => { const p = g.getAttribute('position'), n = g.getAttribute('normal'); return Array.from({ length: p.count }, (_, i) => ({ matter, x: p.getX(i), y: p.getY(i), z: p.getZ(i), n: Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) })); });
};
const most = (l: { [k: string]: number | string }[], k: string, s = 1) => Math.max(...l.map(p => s * (p[k] as number))) * s;

test('the arms of the gate have the size read off the photographs, the same left and right', () => {
  for (const detail of [0, 1] as const) {
    const all = drawn(detail), stone = all.filter(p => p.matter !== 'bronzePatina');
    for (const p of all) assert.ok([p.x, p.y, p.z].every(Number.isFinite) && Math.abs(p.n - 1) < 1e-3);
    if (detail) assert.ok(Math.abs(most(all, 'y') - 9.415) < .02); assert.ok(Math.abs(most(stone, 'y') - 9.2) < .03);
    assert.ok(Math.abs(most(stone, 'x') + most(stone, 'x', -1)) < .02); assert.ok(most(stone, 'x') > .8 && most(stone, 'x') < .95);
    // neither the wall behind nor the arms on the other face are touched: 0.39 m to the middle of the gate
    assert.ok(most(all, 'z', -1) > -.39, `${most(all, 'z', -1)}`); assert.ok(most(all, 'z') < .8);
  }
});
test('the carving is there near at hand only, and stays within its means', () => {
  const near = (drawn(0).length + drawn(0, true).length) / 3, far = drawn(1).length / 3;
  assert.ok(near > 8000 && near < 20000, `${near}`); assert.ok(far < 700, `${far}`);
  assert.ok(drawn(0, true).length > drawn(1, true).length * 4);
});
test('both faces come with the gate as one mesh of their own', async () => {
  const count = async (id: string) => (await town(id)).monuments.filter(m => m.kind === 'cruzGateArms');
  for (const [id, n] of [['y1777', 0], ['y1873', 1], ['today', 1]] as const) assert.equal((await count(id)).length, n, id);
  const [m] = await count('today'), tris = (detail: Detail) => { const kit = new MeshKit(); MONUMENTS[m.kind](kit, m, () => 0, detail, 2026); let n = 0; for (const [, g] of kit.finish()) n += g.getAttribute('position').count / 3; return n; };
  assert.equal(tris(1) + tris(2), 0); assert.ok(tris(0) < 40000, `${tris(0)}`);
});
