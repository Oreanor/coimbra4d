import test from 'node:test';
import { beforeShadows } from './roofStages.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { registeredFit, repeatedFit, checkNeighbour } from '../scripts/town/compound.mjs';
import { withRegisteredRoofs } from '../scripts/town/volumes.mjs';
import { compoundFaces, elevation } from '../lib/town/roofPlanes.ts';
import type { House, Town, CompoundRoof, P } from '../lib/town/city.ts';

const dir=process.env.PUB??fileURLToPath(new URL('../public/',import.meta.url));
const json=(p:string|URL)=>JSON.parse(gunzipSync(readFileSync(p)).toString());
const town:Town=json(dir+'/today/town.json.gz');
const rows=json(new URL('../data/roof-local.json.gz',import.meta.url)).roofs;
const transfers:[number,P[],NonNullable<House['lidar']>,CompoundRoof,...unknown[]][]=[
  ...json(new URL('../data/roof-neighbours.json.gz',import.meta.url)).roofs,
  ...json(new URL('../data/roof-library-fits.json.gz',import.meta.url)).roofs,
];

test('local registration requires the reviewed footprint and roof, and respects dated fronts',()=>{
  const selected=town.houses.filter(h=>h.lidar?.registered).map(beforeShadows);
  assert.ok(selected.length>0);
  for(const h of selected){
    const row=rows.find(([id]:[number])=>id===h.seed);
    const base:House={...h,lidar:row[2]};
    const registered=registeredFit(base);
    assert.ok(registered);
    let final:House['lidar']=h.lidar?.repeated ? repeatedFit({...h,lidar:{...registered}}) : registered;
    if(h.lidar?.neighbour){
      const [,ring,prior,model]=transfers.find(([id])=>id===h.seed)!;
      assert.deepEqual(final?.compound,prior.compound);
      final=checkNeighbour({...h,lidar:prior},{ring,base:prior,model});
    }
    assert.deepEqual(final?.compound,h.lidar?.compound);
    assert.equal(registeredFit({...base,outline:base.outline!.slice().reverse()}),undefined);
    assert.equal(registeredFit({...base,lidar:{...base.lidar!,ridge:base.lidar!.ridge+.1}}),undefined);
    assert.equal(registeredFit(h),undefined);
    const plots=new Map([[h.seed,{}]]);
    withRegisteredRoofs({year:1934,houses:[base]},()=>-10,plots);
    withRegisteredRoofs({year:2026,houses:[base]},()=>999,plots);
    withRegisteredRoofs({year:2026,houses:[base]},()=>-10,new Map([[h.seed,{front:true}]]));
    assert.deepEqual(base.lidar,row[2]);
  }
});

test('both sides of a dormer meet at its measured crest, with a continuous perimeter',()=>{
  const ring:P[]=[[10,20],[10,30],[20,30],[20,20]];
  const roof:CompoundRoof={slopes:[[0,.32,10]],groups:[[0]],caps:[
    {plane:[0,0,13],gable:.48,ring:[[12,22],[12,26],[14,26],[14,22]],dormer:true,tiled:true}
  ]};
  const faces=compoundFaces(ring,roof).filter(f=>!roof.slopes.includes(f.plane));
  assert.equal(faces.length,2);
  for(const side of faces){
    assert.equal(side.outline.length,4);
    for(const p of side.outline)
      assert.ok(Math.abs(elevation(side.plane,ring[0],p)-(p[0]===13?13.48:13))<1e-6);
  }
});

test('the two rows of tiled dormers remain separate and have their own measured ridges',()=>{
  const h=town.houses.find(h=>h.seed===1402226521);
  const caps=h?.lidar?.compound?.caps?.filter(c=>c.gable)??[];
  assert.equal(caps.length,12);
  assert.ok(caps.every(c=>c.dormer && c.tiled && c.gable!>.1));
  assert.ok(new Set(caps.map(c=>c.gable)).size>1);
});
