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
const streets=(joined(city.streets,2026) as Street[]).filter(s=>s.line.some(([x,z])=>Math.hypot(x+370,z+135)<354));
const plots=todayOutlines();
const ground=await groundOf('public/today/dem/14',1450);
const houses:House[]=setHouses({...city,streets,monuments:[],walls:[],quarters:[
  {...city.quarters[0],outline:[[-1250,-1200],[1000,-1200],[1000,1300],[-1250,1300]],plot:[8,14],floors:[3,5],built:0},
]},2026,ground,[1153,1208,2797,4992,5242,6686,6863,7161,7486].map(i=>plots[i]));
const lots=new Map(houses.map(h=>[h.seed,h]));
function mesh(seed:number,detail:0|1|2) {
  const kit=new MeshKit();
  buildHouse(kit,lots.get(seed)!,2026,detail,ground);
  return new Map(kit.finish());
}
function elevations(seed:number) {
  return openings(new MeshKit(),lots.get(seed)!,2026,ground);
}
test('Fornalhinha 1208 keeps the paired balcony and shifts only the right pair of windows',()=>{
  const seed=2068787191;
  const front=elevations(seed)[0];
  assert.deepEqual(front.floors.map(a=>a.length),[4,6,6,6]);
  const top=front.floors[3];
  assert.equal(top[0].balcony,'iron');
  assert.equal(top[1].y0,top[0].y0);
  assert.ok(top[5].u-top[4].u<top[3].u-top[2].u);
  assert.equal(lots.get(seed)!.front?.profile?.parts?.length,5);
  for(const detail of [0,1] as const)assert.ok(mesh(seed,detail).has('limeOld'));
});

test('The corner gallery has its own canopy below the main roof',()=>{
  const seed=1332177629;
  for(const detail of [0,1,2] as const){
    const p=mesh(seed,detail).get('white')!.getAttribute('position');
    let vertices=0;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-32.04)<.001 && p.getX(i)<-386)vertices++;
    assert.ok(vertices>=4);
  }
  assert.equal(lots.get(seed)!.front!.profile!.measured!.roof.panels?.length,4);
});

test('Shared walls clear 2797, 7852 and the eaves of 7977',()=>{
  for(const seed of [1845410727,14668378])
    assert.ok(elevations(seed)[2].floors.every(row=>!row.length));
  assert.equal(elevations(1845410727)[3].floors[3][1].balcony,'iron');
  const rear=elevations(778092069)[2];
  assert.deepEqual(rear.floors.map(row=>row.length),[0,1,1,1,1]);
  assert.ok(lots.get(778092069)!.floor+rear.levels[1]+rear.floors[1][0].y0-.18>23.7);
});

test('The three dormers on 5242 and all measured roofs build at each detail',()=>{
  assert.equal(lots.get(1376368868)!.front!.profile!.measured!.roof.caps?.filter(c=>c.dormer).length,3);
  assert.equal(lots.size,9);
  for(const seed of lots.keys())for(const detail of [0,1,2] as const){
    let top=-Infinity;
    for(const g of mesh(seed,detail).values()){
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
        top=Math.max(top,p.getY(i));
      }
    }
    assert.ok(top>=lots.get(seed)!.front!.profile!.eaves-.1);
  }
});
