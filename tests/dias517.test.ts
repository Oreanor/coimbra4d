import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import test from 'node:test';
import { cityIn, type City, type House, type Street } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { dias517House, dias517Seeds } from '../lib/town/dias517.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { joined } from '../scripts/town/ends.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';

const near = ([x, z]: readonly number[]) => x > -350 && x < -140 && z > -560 && z < -345;
const city = cityIn(readCity() as City, 2026), ground = await groundOf('public/today/dem/14', 1450);
const streets = (joined(city.streets, 2026) as Street[]).filter(s => s.line.some(near)), plots = todayOutlines().filter(o => o && near(o.m));
const houses: House[] = setHouses({ ...city, streets, monuments: [], walls: [] }, 2026, ground, plots);
const known = houses.filter(h => dias517Seeds.includes(h.seed));
const top = (h: House, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let y = -Infinity;
  for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed}`); y = Math.max(y, p.getY(i)); } }
  return y;
};

test('every surveyed plot of the street is found and takes its measured body', () => {
  assert.equal(known.length, dias517Seeds.length);
  for (const h of known) assert.notEqual(dias517House(h), h, `${h.seed} keeps the general rule: its floor moved to ${h.floor}`);
});

test('storeys add up to the eaves of the laser', () => {
  for (const h of known) for (const part of dias517House(h).lidar?.parts ?? []) {
    const sum = part.storeys!.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(dias517House(h).floor + sum - part.eaves) < 0.3, `${h.seed}: ${sum} to ${part.eaves}`);
    assert.equal(part.ring.length, part.edges.length);
  }
});

test('villas stand back over their garages', () => {
  for (const [seed, deck] of [[1999225653, 56.3], [1141650410, 56.9], [234710434, 58.8], [1270591029, 61.7], [333394208, 64], [703368354, 64.6]]) {
    const parts = dias517House(known.find(h => h.seed === seed)!).lidar!.parts!;
    assert.equal(parts[0].eaves, deck); assert.ok(parts[parts.length - 1].eaves > deck + 6);
  }
});

test('no house grows past its measured ridge, pergola and chimney at any level of detail', () => {
  for (const h of known) for (const detail of [0, 1, 2] as const) assert.ok(top(h, detail) < (dias517House(h).lidar?.ridge ?? 76) + 4.7, `${h.seed} ${detail}`);
});

test('every villa behind a terrace keeps the windows of its street wall', () => {
  for (const seed of [1999225653, 1141650410, 234710434, 1270591029, 333394208, 703368354]) {
    const h = known.find(h => h.seed === seed)!, [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const rows = openings(new MeshKit(), h, 2026, ground).filter(w => w.face === 'front' || Math.abs(w.l - l) < 1.5).flatMap(w => w.floors.map((row, i) => [w.levels[i], row.length]));
    assert.ok(rows.filter(([at, n]) => at > 2 && n >= 2).length >= 2, `${seed}: ${JSON.stringify(rows)}`);
  }
});
