import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { cristovaoStreet } from '../lib/town/cristovao.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;
function mesh(h:House) {
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  return kit;
}
function highest(h:House) {
  return Math.max(...slopesOf(mesh(h)).map(g=>g.boundingBox!.max.y));
}

test('4237 has a gate and a single free side window under the attic',()=>{
  const h=house(1753356569),w=openings(new MeshKit(),h,2026);
  assert.deepEqual(w[0].floors.map(row=>row.length),[3,3]);
  assert.equal(w[1].floors[1].length,1);
  assert.equal(w[4].floors[0].length,2);
  const glass=mesh(h).finish().get('glass')!.getAttribute('position');
  assert.ok(Array.from({length:glass.count},(_,i)=>glass.getY(i)).some(y=>Math.abs(y-75.13)<.02));
});

test('street openings remain visible after changing the roofs',()=>{
  for(const [seed,counts] of [[1570056729,[4,4]],[869596687,[3]]] as const) {
    const w=openings(new MeshKit(),house(seed),2026);
    assert.deepEqual(w[0].floors.map(row=>row.length),counts);
  }
});

test('2527 has a separate wing and 8411 retains its single slope',()=>{
  const h=house(1314843444);
  assert.equal(cristovaoStreet(h).lidar?.parts?.length,2);
  // The fitted ridge lies between two laser returns about 0.5 m away.
  assert.ok(Math.abs(highest(h)-70.9)<.3,String(highest(h)));
  const garden=highest(house(817613587));
  assert.ok(Math.abs(garden-72.07)<.2,String(garden));
});
