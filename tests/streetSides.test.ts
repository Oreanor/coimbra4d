import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Street } from '../lib/town/city.ts';
import { courseOf } from '../lib/town/paving.ts';
import { streetGrade, isStreet } from '../lib/town/streetGrade.ts';
import { markSides } from '../lib/town/streetSides.ts';
import { unpack } from '../lib/town/unpack.ts';
import { YEARS } from '../lib/town/years.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

test('a street knows on which side houses stand, across a short gap but not along open ground', () => {
  const way: Street = { id: 'test', kind: 'lane', width: 4, line: [[0, 0], [60, 0]], from: 1, trust: 'guess', source: 'test' };
  const box = (x0: number, x1: number, z0: number, z1: number) => ({ at: [x0, z0], turn: 0, w: 0, d: 0, outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] });
  markSides([way], { houses: [box(0, 12, 2.2, 10), box(16, 24, 2.2, 10)], monuments: [] } as never);
  const side = courseOf(way).spot(1).nz > 0 ? '2' : '1';
  assert.match(way.built!, new RegExp(`^${side}{12,14}0{16,}$`));
});

for (const { id, year } of YEARS) test(`${year}: no road stands on a bank of its own in the open`, async () => {
  const town = await unpack(new Uint8Array(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))));
  const ground = drawnGround(await groundOf(new URL(`../public/${id}/dem/14`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 128);
  let long = 0, high = 0;
  for (const way of town.streets) {
    // (the one road laid to its surveyed levels)
    if (!isStreet(way) || way.line.length < 2 || way.id === 'calcada-martim-de-freitas') continue;
    const path = courseOf(way), half = way.width / 2, grade = streetGrade(way, ground, half);
    for (let s = 0; s <= path.length; s += 2) {
      const p = path.spot(s), at = (u: number) => ground(p.x + p.nx * u, p.z + p.nz * u), down = at(half) > at(-half) ? -half : half;
      long += 2;
      const side = +(way.built?.[Math.round(s / path.length * (way.built.length - 1))] ?? 0);
      if (!(side & (down < 0 ? 1 : 2)) && grade(s, down, p.x + p.nx * down, p.z + p.nz * down) - at(down) > 0.4) high += 2;
    }
  }
  // (what is left is the few metres where a level street above houses runs out into the open)
  assert.ok(high < long * 0.02, `${high} of ${long} m`);
});
