import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { sotaPlot } from '../lib/town/sotaStreet.ts';
import { inside } from '../scripts/town/outlines.mjs';

const stock:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString()).houses;
const plots=JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/sota-esteireiros-2026.json',import.meta.url),'utf8'));
const house=(seed:number):House=>{
  const h=stock.find(h=>h.seed===seed)!;
  const {profile,outline,floor,sourceFloors}=plots.find((r:{seed:number})=>r.seed===seed);
  return {...h,outline,floor,floors:sourceFloors,front:{...h.front,profile},lidar:undefined};
};
const walls=(seed:number)=>openings(new MeshKit(),house(seed),2026);

test('Sota 2169 keeps two high lights above the adjoining roof',()=>{
  const front=walls(551954765)[0];
  assert.deepEqual(front.floors.map(f=>f.length),[3,5]);
  const upper=front.floors[1].filter(o=>o.u+front.l/2<7);
  assert.equal(upper.length,2);
  assert.ok(upper.every(o=>o.y0>=1.55));
});

test('Sota roof details remain inside the measured outlines',()=>{
  for (const [seed,count,top] of [[1687211369,6,35.31],[455690181,3,36.89]]) {
    const m=sotaPlot(house(seed)).front!.profile!.measured!;
    assert.equal(m.roof.panels?.length,count);
    assert.ok(m.roof.caps?.some(c=>c.plane[2]===top));
    for (const c of m.roof.caps??[]) for(const p of c.ring) assert.ok(inside(m.outline,...p),String(seed));
  }
});
import { bermudesBank } from '../lib/town/monuments/riverFront.ts';
import { MeshKit as LandmarkKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';

test('Bank 605 has a patinated cap and basement lights only in the current survey',()=>{
  const bank=(JSON.parse(readFileSync(new URL('../data/monuments.json',import.meta.url),'utf8')) as Monument[]).find(m=>m.id==='banco-de-portugal')!;
  for(const year of [1934,2026]){
    const kit=new LandmarkKit();
    bermudesBank(kit,bank,()=>-1.79,0,year);
    const geometry=kit.finish();
    const top=geometry.get('bronzePatina')?.getAttribute('position');
    assert.equal(Boolean(top),year===2026);
    if (!top) continue;
    assert.ok(Math.max(...Array.from({length:top.count},(_,i)=>top.getY(i)))>14);
    const p=geometry.get('glass')!.getAttribute('position');
    const lights=new Set<number>();
    for(let i=0;i<p.count;i++) if(p.getX(i)<-bank.size[0]/2 && p.getY(i)<-2)lights.add(p.getZ(i));
    assert.equal(lights.size,8);
  }
});
