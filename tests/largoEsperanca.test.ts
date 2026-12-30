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
const streets=(joined(city.streets,2026) as Street[]).filter(s=>s.line.some(([x,z])=>Math.hypot(x+1024,z-800)<354));
const plots=todayOutlines();
const ground=await groundOf('public/today/dem/14',1450);
const houses:House[]=setHouses({...city,streets,monuments:[],walls:[],quarters:[
  {...city.quarters[0],outline:[[-1350,300],[-500,300],[-500,1200],[-1350,1200]],plot:[8,14],floors:[3,5],built:0},
]},2026,ground,[292,489,4156,4824,4892,4967,5334,5995,6012,6396,7069,7721,8017,8024,8092].map(i=>plots[i]));
const lots=new Map(houses.map(h=>[h.seed,h]));
function mesh(seed:number,detail:0|1|2) {
  const kit=new MeshKit();
  buildHouse(kit,lots.get(seed)!,2026,detail,ground);
  return new Map(kit.finish());
}
function elevations(seed:number) {
  return openings(new MeshKit(),lots.get(seed)!,2026,ground);
}

test('The Largo retains fifteen houses in addition to the custom chapel',()=>{
  assert.equal(lots.size,15);
  for(const [seed,h] of lots){
    assert.ok(h.front?.profile);
    for(const detail of [0,1,2] as const){
      const built=mesh(seed,detail);
      assert.ok(built.size);
      for(const g of built.values()){
        const p=g.getAttribute('position');
        for(let i=0;i<p.count;i++)assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)),String(seed));
      }
    }
  }
});

test('Two projecting balconies align with the eastern bay beside the three triple lights',()=>{
  const facade=elevations(2100281713)[0];
  assert.deepEqual(facade.floors.map(f=>f.length),[4,3,3]);
  const h=lots.get(2100281713)!, [a,b]=h.outline!;
  const dx=(b[0]-a[0])/h.w,dz=(b[1]-a[1])/h.w;
  for(const detail of [0,1] as const){
    const p=mesh(h.seed,detail).get('ironWhite')!.getAttribute('position');
    for(const i of [1,2]){
      const row=facade.floors[i];
      assert.deepEqual(row.filter(o=>o.y0<.1).map(o=>o.u),[2.62]);
      const rail:number[]=[];
      for(let j=0;j<p.count;j++){
        const x=p.getX(j)-h.at[0],z=p.getZ(j)-h.at[1];
        if(Math.abs(p.getY(j)-h.floor-facade.levels[i]-1)<.01 && z*dx-x*dz>.65)rail.push(x*dx+z*dz);
      }
      assert.ok(Math.abs(Math.max(...rail)-3.68)<.01 && Math.abs(Math.min(...rail)-1.56)<.01);
    }
  }
  assert.deepEqual(elevations(1265021652)[0].floors.map(f=>f.length),[4,3,9]);
  assert.equal(elevations(550393225)[0].floors[2].filter(o=>o.y0<.1).length,1);
});

test('The upper terrace keeps the party wall continuous and clears the low roofs',()=>{
  const low=lots.get(1909523686)!,high=lots.get(1334645190)!;
  assert.deepEqual(low.outline!.slice(3,5),[high.outline![0],high.outline!.at(-1)]);
  for(const e of elevations(high.seed).slice(1,3))assert.ok(e.floors.slice(0,2).every(r=>!r.length));
  assert.equal(high.front!.profile!.measured!.roof.panels?.length,1);
  assert.equal(lots.get(429718429)!.front!.profile!.measured!.roof.panels?.length,2);
  assert.equal(lots.get(1078850182)!.front!.profile!.measured!.roof.panels?.length,1);
  const p=mesh(low.seed,0).get('tileOld')!.getAttribute('position');
  assert.ok(Array.from({length:p.count},(_,i)=>p.getZ(i)).some(z=>z<781));
});

test('The long ranges retain the rear shed, paired roof lights and exposed beams',()=>{
  const roof=lots.get(1644539575)!.front!.profile!.measured!.roof;
  assert.equal(roof.panels?.length,9);
  assert.equal(roof.caps?.length,9);
  assert.ok(mesh(1644539575,0).has('slate'));
  assert.ok(mesh(65444966,0).has('timber'));
  assert.equal(lots.get(1038166228)!.front!.profile!.parts?.length,2);
});
