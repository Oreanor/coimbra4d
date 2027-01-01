import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

// A house of the Rua do Norte whose side walls do not stand square to the street; its upper storey stands out over it.
const house = { at: [-71, 53.63], turn: 273.9, w: 5.4, d: 8.35, floors: 2, seed: 980940662, kind: 'house', outline: [[-70.82, 50.93], [-71.19, 56.32], [-62.75, 56.37], [-62.58, 52.25]],
  floor: 74.38, foot: 74.12, joined: [true, true], land: [-0.3, 0.3, 2.6, 2], room: 1.3 } as unknown as House;

/** All corners of every finish, m. */
const built = (h: House) => {
  const kit = new MeshKit(); buildHouse(kit, h, 1395, 0);
  return new Map([...kit.finish()].map(([name, part]) => { const at = part.getAttribute('position'); return [name, Array.from({ length: at.count }, (_, i) => [at.getX(i), at.getY(i), at.getZ(i)])]; }));
};

test('the floor under an overhanging storey reaches the corners of the walls above it', () => {
  const parts = built(house), beams = parts.get('timber')!;
  // the lower corners of the walls over the street, farther out than the front on the ground by the overhang
  const outer = ['plaster', 'wall', 'white'].flatMap((name) => parts.get(name) ?? []).filter(([x, y]) => x < -71.25 && y > 76.3), low = Math.min(...outer.map((p) => p[1]));
  const ends = outer.filter((p) => p[1] < low + 0.01).sort((a, b) => a[2] - b[2]);
  assert.ok(ends.length >= 2, 'the wall over the street is found');
  for (const p of [ends[0], ends.at(-1)!]) assert.ok(beams.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 0.02), `no floor at the corner ${p.map((v) => v.toFixed(2))}`);
});
