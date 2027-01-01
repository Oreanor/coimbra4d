import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';
import { ilhaGarden } from '../lib/town/monuments/ilhaGarden.ts';
import type { Monument } from '../lib/town/city.ts';

const it = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[]).find((m) => m.id === 'rua-da-ilha-garden')!;
/** Rua da Ilha by the laser of 2024: from the foot of the white wall up to the barred house, metres over the garden, z from its frame */
const street = (z: number) => -4.7 + (z + 20) * 0.172;
const drawn = (detail: 0 | 1 | 2, land = (_x: number, z: number) => street(z)) => { const kit = new MeshKit(); ilhaGarden(kit, it, land, detail, 2026); return kit; };

test('the garden of Rua da Ilha is drawn at every distance within its measure', () => {
  for (const [detail, most] of [[0, 2600], [1, 1500], [2, 620]] as const) {
    let n = 0;
    for (const [name, g] of drawn(detail).finish()) {
      assert.ok(name in PALETTE, name);
      const p = g.getAttribute('position'); n += p.count / 3;
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z) && x > -1 && x < 23.6 && z > -21 && z < 16 && y < 7.9, `${name} ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`);
      }
    }
    assert.ok(n > 60 && n < most, `${detail}: ${n}`);
  }
});

test('the white wall ends level, 74.9 over the sea, and its door stands clear of the street', () => {
  const kit = drawn(0), top = (name: string, inside: (x: number, z: number) => boolean) => { const p = kit.parts.get(name)!; let y = -99, low = 99; for (let i = 0; i < p.length; i += 6) if (inside(p[i], p[i + 2])) { y = Math.max(y, p[i + 1]); low = Math.min(low, p[i + 1]); } return [low, y]; };
  assert.ok(Math.abs(top('stoneOld', (x, z) => z < -19 && x < 4.9)[1] + it.floor! - 74.9) < 0.02);
  const [sill, head] = top('shutter', () => true);
  assert.ok(head - sill > 1.95 && head - sill < 2.7, `door ${sill} ${head}`);
});

test('one walks in the garden, up its stairs, along the lane and over the lawn', () => {
  const solids = new Solids({ year: 2026, houses: [], monuments: [it], walls: [] } as never), y = (x: number, z: number) => solids.raisedFloor(it.at[0] + x, it.at[1] + z, it.floor! + street(z))! - it.floor!;
  for (const [x, z, h] of [[4, -6, 0], [8, -10, 0], [3, 5, 4.67], [15, 4, 7.75]] as const) assert.ok(Math.abs(y(x, z) - h) < 0.03, `${x} ${z}: ${y(x, z)}`);
  const way = [[8.9, -6.2], [9.55, -4.9], [9.95, -3.9], [9.4, -3], [7.6, -1.85], [6.65, -1.25], [3.9, 0.55], [3.2, 0.5]].flatMap((p, i, all) => { const q = all[i + 1]; return q ? Array.from({ length: 24 }, (_, k) => [p[0] + (q[0] - p[0]) * k / 24, p[1] + (q[1] - p[1]) * k / 24]) : [p]; });
  let last = y(way[0][0], way[0][1]); assert.ok(Math.abs(last) < 0.03);
  for (const [x, z] of way) { const h = y(x, z); assert.ok(h >= last - 0.02 && h - last < 0.4, `${x.toFixed(2)} ${z.toFixed(2)}: ${last.toFixed(2)} > ${h.toFixed(2)}`); last = h; }
  assert.ok(Math.abs(last - 4.9) < 0.1, `head of the stairs ${last}`);
});
