import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { cityIn, type City, type House, type Street } from '../lib/town/city.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { joined } from '../scripts/town/ends.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';

const city=cityIn(readCity() as City,2026);
const streets=(joined(city.streets,2026) as Street[]).filter(s=>s.line.some(([x,z])=>Math.hypot(x+600,z+400)<354));
const plots=todayOutlines();
const ground=await groundOf('public/today/dem/14',1450);
const houses:House[]=setHouses({...city,streets,monuments:[],walls:[],quarters:[
  {...city.quarters[0],outline:[[-1250,-1200],[1000,-1200],[1000,1300],[-1250,1300]],plot:[8,14],floors:[3,5],built:0},
]},2026,ground,[492,714,2332,5605,532,1362].map(i=>plots[i]));
const lots=new Map(houses.map(h=>[h.seed,h]));
function mesh(seed:number,detail:0|1|2) {
  const kit=new MeshKit();
  buildHouse(kit,lots.get(seed)!,2026,detail,ground);
  return new Map(kit.finish());
}
function elevations(seed:number) {
  return openings(new MeshKit(),lots.get(seed)!,2026,ground);
}

test('Simões de Castro keeps the arched facade and the high windows above 532',()=>{
  const walls=elevations(1370233812);
  assert.deepEqual(walls[0].floors.map(row=>row.length),[11,12]);
  assert.deepEqual(walls[2].floors.map(row=>row.length),[2,2]);
  assert.deepEqual(walls[3].floors.map(row=>row.length),[0,5]);
  assert.ok(walls[3].floors[1].every(o=>20.73+walls[3].levels[1]+o.y0>24.68));
});

test('Party walls are blank and the roof lights clear their edges',()=>{
  for(const [seed,count] of [[377837264,7],[668922159,3]]){
    assert.equal(elevations(seed)[2].floors[0].length,0);
    const roof=lots.get(seed)!.front!.profile!.measured!.roof;
    assert.equal(roof.panels?.length,count);
    assert.ok(elevations(seed)[0].floors[0].length===1);
    for(const detail of [0,1,2] as const)for(const g of mesh(seed,detail).values()){
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++)assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
    }
  }
});

test('The double ridge of 714 returns to the low shed behind 5605 without losing the street parapet',()=>{
  const seed=1445630680,h=lots.get(seed)!;
  const walls=elevations(seed);
  assert.equal(walls[0].floors[0].length,2);
  assert.equal(walls[2].floors[0].length,0);
  assert.equal(h.front!.profile!.parts?.length,2);
  const [a,b]=h.outline!,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(const detail of [0,1,2] as const){
    let top=-Infinity,low=-Infinity;
    for(const g of mesh(seed,detail).values()){
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        const dx=p.getX(i)-a[0],dz=p.getZ(i)-a[1];
        const u=(dx*(b[0]-a[0])+dz*(b[1]-a[1]))/l;
        const v=(dx*(b[1]-a[1])-dz*(b[0]-a[0]))/l;
        if(u>14.1)low=Math.max(low,p.getY(i));
        if(Math.abs(v)<.15 && u>=-.05 && u<l+.05)top=Math.max(top,p.getY(i));
      }
    }
    assert.ok(Math.abs(top-25.12)<.02,String(top));
    assert.ok(low<22.1 && low>21.3,String(low));
  }
});
