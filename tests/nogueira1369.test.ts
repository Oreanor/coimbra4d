import test from 'node:test';
import assert from 'node:assert/strict';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed, setHouses } from '../scripts/town/plots.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { Solids } from '../lib/town/solids.ts';
import { ageMap } from '../lib/town/ages.ts';
import { buildWay } from '../lib/town/ways.ts';
import type { House, Street } from '../lib/town/city.ts';

const plots = todayOutlines();
const wall = plots[13881], cleared = plots[13882];
const lane = {id:'rua-da-nogueira', kind:'street', width:7,
  line:[[-510.6,-240.1],[-489.7,-249.7],[-483.3,-255.6],[-457.3,-294.8]]};
const quarter = {id:'test', kind:'town', built:1800, plot:[7,10], floors:[1,3],
  outline:[[-505,-282],[-456,-282],[-456,-233],[-505,-233]]};
function placed(street:typeof lane) {
  const town = {streets:[street], monuments:[], quarters:[quarter], walls:[]};
  const houses:House[] = setHouses(town, 2026, () => 19, [wall, cleared], null);
  return houses.filter(o => [1802486806,1295534623].includes(o.seed));
}
const [h] = placed(lane);

test('13881 survives the mapped paving band but cannot move into the road axis', () => {
  assert.deepEqual(placed(lane).map(o => o.seed), [1802486806]);
  assert.deepEqual(placed({...lane,id:'other'}), []);
  assert.deepEqual(placed({...lane,line:[[-475.2,-264.1],[-483.4,-253.1]]}), []);
});

test('Nogueira retains the two survey numbers but only the street wall occupies ground', () => {
  assert.equal(h.seed, 1802486806);
  assert.equal(h.d, .5);
  assert.equal(outlineSeed(cleared.m), 1295534623);
  assert.ok('cleared' in cleared && cleared.cleared);
  assert.equal(h.front?.retained, 'level');
  const town = { year: 2026, houses: [h], monuments: [], walls: [] };
  const solids = new Solids(town);
  const map = ageMap(town, 160, .2, h.at);
  const pixel = (x:number,z:number) => map[Math.floor(80+(z-h.at[1])/.2)*160+Math.floor(80+(x-h.at[0])/.2)];
  assert.equal(solids.met(-479.1, -258.45, 21), h);
  assert.ok(pixel(-479.1, -258.45));
  assert.equal(solids.met(-475.05, -255.425, 21), undefined);
  assert.equal(pixel(-475.05, -255.425), 0);
});

test('13881 keeps the blocked arches, eight open lights and three balconies without its old roof', () => {
  const [face, ...others] = openings(new MeshKit(), h, 2026);
  assert.deepEqual(face.floors.map(f => f.length), [4,4,4]);
  assert.ok(others.every(s => !s.floors.flat().length));
  assert.ok(face.floors[0].every(o => o.blind && o.rise && o.y0 < .1 && o.y1 > 2.5));
  assert.deepEqual(face.floors.map(f => f.filter(o => o.balcony).length), [0,2,1]);
  assert.equal(face.floors[1].filter(o => o.bracketed).length, 2);
  assert.ok(face.floors[2][0].rail);
  for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    buildHouse(kit, h, 2026, detail);
    const mesh = kit.finish();
    assert.ok(mesh.size && !mesh.has('glass') && !mesh.has('tile') && !mesh.has('gravel'));
    if (detail === 2) continue;
    const steel = mesh.get('rust')!.getAttribute('position');
    let depth = 0;
    for (let i=0; i<steel.count; i++)
      depth = Math.max(depth, (steel.getX(i)-h.at[0])*.802+(steel.getZ(i)-h.at[1])*.598);
    assert.ok(depth > 4 && depth < 5);
  }
});

test('Beco do Bacalhau clears the retained wall even after removal of the adjacent full-depth house', () => {
  const way:Street = {id:'beco-do-bacalhau', kind:'lane', width:3, from:1770, trust:'known', source:'2026',
    line:[[-476,-266.5],[-455,-248.8],[-433.6,-277]], room:[0,-1.5,1.5,30.7,-1.5,1.5,31.7,-1.23,1.5]};
  const length = Math.hypot(8.2,11);
  // Intersect the actual edging with the plane halfway through the thickness.
  function gap(year:number, detail:0|1|2) {
    const kit = new MeshKit();
    buildWay(kit, way, () => 19, detail, year);
    let distance = Infinity;
    for (const mesh of kit.finish().values()) {
      const p = mesh.getAttribute('position');
      const depth = (i:number) => (11*(p.getX(i)+479.3)+8.2*(p.getZ(i)+258.6))/length;
      const along = (i:number) => (8.2*(p.getX(i)+479.3)-11*(p.getZ(i)+258.6))/length;
      for (let i=0; i<p.count; i++) {
        const j = i%3===2 ? i-2 : i+1, a = depth(i), b = depth(j);
        if ((a-.25)*(b-.25)>0 || a===b) continue;
        distance = Math.min(distance, along(i)+(along(j)-along(i))*(.25-a)/(b-a)-length/2);
      }
    }
    return distance;
  }
  for (const detail of [0,1,2] as const) {
    const offset = gap(2026, detail);
    assert.ok(offset > .15 && offset < .32, `L${detail} clearance ${offset}`);
  }
  assert.ok(gap(1934,1)<0);
  assert.deepEqual(way.room?.slice(0,6),[0,-1.5,1.5,30.7,-1.5,1.5]);
});
