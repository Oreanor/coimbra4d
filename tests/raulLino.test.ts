import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const plot = (seed: number, floor: number, outline: number[][]) => ({ seed, floor, foot: floor - 1.2, at: outline[0], turn: 0, w: 11, d: 18, floors: 3, kind: 'house', built: 1910, joined: [false, false], outline }) as unknown as House;
const caetano = plot(2125290965, 72.57, [[495.2, 83.7], [496.1, 71.4], [490.4, 70.9], [490.4, 69.6], [481.3, 69.1], [481.3, 72.3], [475.4, 71.4], [474.4, 80], [478.5, 80], [478.5, 81.9], [488.1, 82.3], [488.1, 83.2]]);
const pimenta = plot(1890770428, 82.58, [[578.4, 122.3], [567.5, 122.3], [567.5, 127], [566.6, 127], [566.1, 137.1], [567, 137.1], [567, 140.7], [575.2, 140.7], [578.4, 137.1]]);
const draw = (h: House, year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - .5);
  let top = -Infinity, faces = 0; const names = new Set<string>();
  for (const [name, g] of kit.finish()) {
    names.add(name); const p = g.getAttribute('position'); faces += p.count / 3;
    for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); top = Math.max(top, p.getY(i)); }
  }
  return { top, faces, names };
};

test('both houses of Raul Lino stand in 1934 and 2026 with their tiles, at the height of the laser', () => {
  for (const year of [1934, 2026]) for (const [h, ridge] of [[caetano, 85.8], [pimenta, year === 2026 ? 94.7 : 92.4]] as const) {
    assert.ok(Math.abs(draw(h, year, 2).top - ridge) < .1, `${year} ${draw(h, year, 2).top}`);
    assert.ok(draw(h, year, 0).names.has('azulejo') && draw(h, year, 0).names.has('brick'));
  }
});
test('their far copies are lighter', () => {
  for (const h of [caetano, pimenta]) {
    const [near, mid, far] = [0, 1, 2].map((d) => draw(h, 2026, d as 0 | 1 | 2).faces);
    assert.ok(near < 25000 && mid < near * .6 && far < mid * .6, `${near} ${mid} ${far}`);
  }
});
