import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Town, Street } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { plotsOf } from '../lib/town/plots.ts';
import { courseOf, roomOf } from '../lib/town/paving.ts';
import { Solids } from '../lib/town/solids.ts';
import { stairProfile, streetFloor, streetGrade } from '../lib/town/streetGrade.ts';

const city = (id: string): Town => JSON.parse(gunzipSync(readFileSync('public/' + id + '/town.json.gz')).toString());
const ground = () => 60;

test('the 1934 marble footway has only a kerb at the east exit to the square', () => {
  const t = city('y1934'), road = t.streets.find(w => w.id === 'rua-visconde-da-luz')!;
  const land = (x: number) => 21.1 - .085 * (x + 286);
  const town = { ...t, houses: [], walls: [], monuments: [], streets: [road] };
  const floor = streetFloor(town, land, plotsOf(town));
  const [a, b] = road.line.slice(-2), edge = a[0] + (b[0] - a[0]) * (-185.5 - a[1]) / (b[1] - a[1]) + road.width / 2, inside = edge - .008, outside = edge + .034;
  const height = floor(inside, -185.5);
  assert.ok(height !== null && height - land(inside) > .12 && height - land(outside) < .20);
  assert.equal(floor(outside, -185.5), null);
});

test('Martins de Carvalho turns once past Travessa without folding either kerb', () => {
  const street = city('today').streets.find(w => w.id === 'rua-martins-de-carvalho')!;
  const path = courseOf(street), centre = path.nearest([-174,-199]).s;
  // Use the ribbon's actual rows. Between rows the renderer interpolates
  // the two edge vertices, not the incoming segment's unit normal.
  for (const step of [1.35, 2.5, 5, 11]) for (const sign of [-1, 1]) {
    let prev = -Infinity;
    for (const s of path.cuts(0, path.length, step).filter(s => Math.abs(s - centre) <= 11)) {
      const p = path.spot(s), x = p.x + sign * p.nx * street.width / 2;
      assert.ok(x > prev, String(s));
      prev = x;
    }
  }
  const read = roomOf(street)!, original = roomOf({ room: street.room, width: street.width })!;
  assert.deepEqual(read(45), original(45));
  assert.deepEqual(read(path.length - 40), original(street.room!.at(-3)! - 40));
});

test('the western passage by Corpo de Deus is open across the full thickness of the curtain', () => {
  const town = city('y1570');
  const walls = town.walls.filter(w => w.gates.some(g => g.id === 'porta-dos-cruzios'));
  assert.ok(walls.length);
  const gates = new Solids({ walls, monuments: [], houses: [] });
  for (let d = -2; d <= 2; d += .1) {
    const at = toLngLat(-172 + d * .42, -172 + d * .91);
    assert.equal(gates.top(at, ground), null);
    assert.equal(gates.blocked(at, 61.7, ground), false);
  }
  assert.ok(gates.blocked(toLngLat(-175, -170.55), 61.7, ground));
});

test('Colégio Novo allows a walk through the narrow rear arch, retaining the piers and roof', () => {
  const m = city('y1777').monuments.find(m => m.kind === 'colegioNovoArch')!;
  const gate = new Solids({ walls: [], monuments: [m], houses: [] });
  const a = m.turn * Math.PI / 180;
  const point = (x: number, z: number) => toLngLat(m.at[0] - x * Math.cos(a) + z * Math.sin(a),
    m.at[1] - x * Math.sin(a) - z * Math.cos(a));
  for (let d = -4; d <= 1; d += .1) {
    assert.equal(gate.top(point(0, d), ground), null);
    assert.equal(gate.blocked(point(0, d), 61.7, ground), false);
  }
  assert.ok(gate.blocked(point(0, -2), 65, ground));
  assert.ok(gate.blocked(point(1.7, -3), 61.7, ground));
});

test('the narrow section of Rua do Corvo retains both walls and a continuous path', () => {
  const houses = city('today').houses.filter(h => Math.hypot(h.at[0] + 311, h.at[1] + 170) < 30);
  const map = new Solids({ houses, monuments: [], walls: [] });
  for (let z = -176; z <= -167; z += .1) {
    const x = -308.7 - (z + 175) * .31;
    assert.equal(map.top(toLngLat(x, z), ground), null);
    for (const sign of [-1, 1]) assert.ok(map.top(toLngLat(x + sign * .9, z), ground) != null);
  }
});

test('the walking level on Escadas de Montarroio follows the rendered treads', () => {
  const t = city('today'), stair = t.streets.find(s => s.id === 'escadas-de-montarroio')!;
  const land = (_x: number, z: number) => 28 - (z + 276) * .18;
  const town = { ...t, houses: [], walls: [], monuments: [], streets: [stair] };
  const floor = streetFloor(town, land, plotsOf(town));
  const { path, runs } = stairProfile(stair, land, 0, [stair]);
  assert.ok(runs.length > 10);
  for (const r of runs.slice(0, 8)) {
    const p = path.spot((r.a + r.b) / 2);
    assert.equal(floor(p.x, p.z), r.y);
  }
});

test('Santa Cruz lanes meet low banks, and on steep ones stay level only above a house', () => {
  const road: Street = { id: 'rua-martins-de-carvalho', from: 1400, trust: 'guess', source: 'test',
    kind: 'lane', width: 4, line: [[-240,-190],[-200,-190]] };
  const low = streetGrade(road, (_x,z) => 30 + .08 * (z + 190), 2);
  assert.ok(Math.min(low(20,-2),low(20,2)) <= 29.88);
  const high = streetGrade(road, (_x,z) => 30 + .5 * (z + 190), 2);
  for (const u of [-2,2]) assert.ok(high(20,u) - (30 + .5 * courseOf(road).spot(20).nz * u) < .36);
  const below = courseOf(road).spot(20).nz > 0 ? '1' : '2';
  const kept = streetGrade({ ...road, built: below }, (_x,z) => 30 + .5 * (z + 190), 2);
  assert.ok(Math.abs(kept(20,-2) - kept(20,2)) <= .121);
});
