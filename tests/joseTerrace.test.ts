import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { joseTerrace } from '../lib/town/monuments/joseTerrace.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';

const models: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const it = models.find((m) => m.id === 'sao-jose-terrace')!, church = models.find((m) => m.id === 'sao-jose')!;
const RAD = Math.PI / 180, ox = Math.sin(it.turn * RAD), oz = -Math.cos(it.turn * RAD);
const world = (x: number, z: number) => [it.at[0] + oz * x + ox * z, it.at[1] - ox * x + oz * z] as const;

test('the terrace of Sao Jose is drawn at every distance within its measure', () => {
  assert.deepEqual([it.at, it.turn, it.floor!], [church.at, church.turn, church.floor], 'one frame with the church');
  for (const [detail, most] of [[0, 4000], [1, 2600], [2, 1000]] as const) {
    const kit = new MeshKit(); joseTerrace(kit, it, (x, z) => -2.4 - 0.05 * x + 0.02 * z, detail, 2026);
    let n = 0;
    for (const [name, g] of kit.finish()) {
      assert.ok(name in PALETTE, name);
      const p = g.getAttribute('position'); n += p.count / 3;
      for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); assert.ok(p.getX(i) > -35 && p.getX(i) < 28.2 && p.getZ(i) > -71 && p.getZ(i) < 17.2 && p.getY(i) < 0.75, [p.getX(i), p.getY(i), p.getZ(i)].join()); }
    }
    assert.ok(n > 100 && n < most, detail + ': ' + n);
  }
});

test('one walks on the terrace and down its stairs to Rua Combatentes', () => {
  const solids = new Solids({ year: 2026, houses: [], monuments: [it], walls: [] } as never), land = (z: number) => it.floor! - 1.7 + (z - 4) * 0.045;
  const y = (x: number, z: number) => { const [X, Z] = world(x, z); return solids.raisedFloor(X, Z, land(z))! - it.floor!; };
  for (const [x, z] of [[14, -12], [23, -15], [14, -23], [20, -40], [20, -58]] as const) assert.ok(Math.abs(y(x, z) + 0.2) < 0.01, x + ' ' + z + ': ' + y(x, z));
  const way = [...Array.from({ length: 35 }, (_, i) => [18.5 + i * 0.2, -23.5]), ...Array.from({ length: 65 }, (_, i) => [25.5, -23.5 - i * 0.2])];
  let last = y(way[0][0], way[0][1]);
  for (const [x, z] of way) { const h = y(x, z); assert.ok(h <= last + 0.01 && last - h < 0.36, x.toFixed(1) + ' ' + z.toFixed(1) + ': ' + last.toFixed(2) + ' > ' + h.toFixed(2)); last = h; }
  assert.ok(last < -3.3, 'down to the street: ' + last);
});
