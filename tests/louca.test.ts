import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { loucaPlot } from '../lib/town/louca.ts';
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

test('153, 3845 and 2464 have their raised roofs in the final mesh',()=>{
  for (const [seed,expected] of [[670609983,30.89],[1504182253,42.2],[2063381237,36.54]]) {
    const h=house(seed),initial=structuredClone(h);
    const top=highest(h);
    assert.ok(Math.abs(top-expected)<.04,String([seed,top]));
    assert.deepEqual(initial,h);
  }
  const walls=openings(new MeshKit(),house(2063381237),2026);
  assert.deepEqual(walls[0].floors.map(row=>row.length),[5,5,5,3]);
  assert.equal(walls.find(w=>w.k===3)!.floors[0].length,7);
});

test('both shops at 4554 keep two glazed bays on the middle floor after the split',()=>{
  const h=house(1444402494);
  const [[x,z],[a,b]]=h.outline!,l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  const glass=mesh(h).finish().get('glass')!.getAttribute('position'),edges=new Set<number>();
  for (let i=0;i<glass.count;i++) {
    const dx=glass.getX(i)-x,dz=glass.getZ(i)-z;
    if (glass.getY(i)>23 && glass.getY(i)<27 && Math.abs(dx*ez-dz*ex)<.55)
      edges.add(Math.round((dx*ex+dz*ez)*100));
  }
  assert.equal([...edges].filter(u=>u<282).length,4);
  assert.equal([...edges].filter(u=>u>282).length,4);
});

test('roof details and party walls of Rua da Louça',()=>{
  const corner=loucaPlot(house(992551708));
  assert.equal(corner.front?.profile?.measured?.roof.panels?.length,8);
  assert.equal(corner.front?.crownedDormers,true);
  assert.equal(loucaPlot(house(179210141)).front?.profile?.measured?.roof.caps?.length,4);
  assert.equal(loucaPlot(house(1296474528)).floors,3);
  assert.equal(loucaPlot(house(699296379)).floors,3);
  for(const seed of [1270969097,1930121866,1954644993,699296379]) {
    const back=openings(new MeshKit(),house(seed),2026).find(w=>w.k===2)!;
    assert.equal(back.floors[0].length,0);
    if(seed===1954644993) assert.equal(back.floors[3].some(o=>o.u>0),false);
  }
});
