import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, DoubleSide, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { ARCH, backAt, COURT_Y, CORREIOS, correiosCuts, GATE, spot } from '../lib/town/correiosLevels.ts';
import { ATTIC, isCorreiosMores } from '../lib/town/correiosMores.ts';
import { Solids } from '../lib/town/solids.ts';
import { inCut } from '../lib/town/groundCut.ts';
import type { House } from '../lib/town/city.ts';

const house = { seed: CORREIOS, at: [-249.79, 105.49], turn: 282.4, w: 16.79, d: 9, floor: 40.96, foot: 40.77, floors: 4, kind: 'shop', built: 1715, joined: [true, false],
  outline: [[-248, 97.3], [-251.6, 113.7], [-245.2, 116.5], [-239.3, 99.7]] } as unknown as House;
const draw = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, house, year, detail); let top = -Infinity, faces = 0; const mat = new MeshBasicMaterial({ side: DoubleSide });
  const all = [...kit.finish()].map(([name, g]) => { const p = g.getAttribute('position'); faces += (g.getIndex()?.count ?? p.count) / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); if (name === 'tile') top = Math.max(top, p.getY(i)); } return new Mesh(g, mat); });
  return { top, faces, all };
};

test('the house of the Correios-Mores: the ridge of the laser today, one storey less before the attic', () => {
  for (const [year, ridge] of [[1777, 53.75], [1873, 56.75], [1934, 56.75], [2026, 56.75]]) {
    const all = ([0, 1, 2] as const).map((d) => draw(year, d));
    for (const d of all) assert.ok(Math.abs(d.top - ridge) < .05, `${year} ${d.top}`);
    assert.ok(all[0].faces < 30000 && all[1].faces < all[0].faces && all[2].faces < all[1].faces, all.map((d) => d.faces).join());
    assert.deepEqual(openings(new MeshKit(), house, year), []);
  }
  assert.ok(!isCorreiosMores(house, 1660)); assert.ok(ATTIC > 1777 && ATTIC < 1873);
});
test('one sees from the street through the gate into the court', () => {
  const [x, z] = spot(GATE.s, -1.5), [a, b] = backAt(ARCH.d), dir = new Vector3(a - x, 0, b - z), far = dir.length();
  for (const detail of [0, 1, 2] as const) for (const year of [1777, 2026]) assert.equal(new Raycaster(new Vector3(x, 44.5, z), dir.clone().normalize(), 0, far + 1).intersectObjects(draw(year, detail).all, false).length, 0, `${year} ${detail}`);
});
test('one walks through it, and the hill does not fill the court', () => {
  const solids = new Solids({ houses: [house], monuments: [], walls: [], year: 2026 });
  const level = (p: readonly number[]) => solids.raisedFloor(p[0], p[1], 48);
  assert.ok(Math.abs(level([-236, 104])! - COURT_Y) < .01); assert.ok(level(spot(GATE.s, 1))! < 41.8);
  assert.ok(correiosCuts.some((c) => inCut(c, -236, 104, 48, 1777)) && !correiosCuts.some((c) => inCut(c, -236, 104, 48, 1660)));
});
