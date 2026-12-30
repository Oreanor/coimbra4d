import test from 'node:test';
import { beforeShadows, replaced } from './roofStages.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { neighbourSurvey } from '../scripts/town/compound.mjs';
import { withNeighbourRoofs } from '../scripts/town/volumes.mjs';
import type { Town, House, CompoundRoof, P } from '../lib/town/city.ts';

const dir=process.env.PUB??fileURLToPath(new URL('../public/',import.meta.url));
const json=(p:string|URL)=>JSON.parse(gunzipSync(readFileSync(p)).toString());
const town:Town=json(dir+'/today/town.json.gz');
type Lidar=NonNullable<House['lidar']>;
type Evidence={source:number,index:number,support:number,metres:number,hits:number,target:number,family?:number};
type Entry=[number,P[],Lidar,CompoundRoof,P,Evidence[]];
type Survey={roofs:Entry[],donors:[number,P[],Lidar][]};
const nearby:Survey=json(new URL('../data/roof-neighbours.json.gz',import.meta.url));
const library:Survey=json(new URL('../data/roof-library-fits.json.gz',import.meta.url));
const roofs=[...nearby.roofs,...library.roofs],donors=[...nearby.donors,...library.donors];
const houses=new Map(town.houses.map(h=>[h.seed,beforeShadows(h)]));
// Reconstruct each survey as it was recorded. A new front can retire a
// donor as well as a target, without invalidating the archived observation.
const original=donors.map(([seed,outline,lidar])=>({...houses.get(seed)!,front:undefined,outline,lidar}));
// Only a later survey of the target itself replaces what it received.
const superseded = ([id]:Entry) => replaced(houses.get(id)!);

test('only independent measured examples can supply a neighbour',()=>{
  let sparse=0,empty=0;
  assert.ok(roofs.length>0);
  // A dated facade can supersede an earlier survey between city builds.
  const active=roofs.filter(row=>!superseded(row)).map(([id])=>id);
  assert.deepEqual(new Set(town.houses.filter(h=>h.lidar?.neighbour).map(h=>h.seed)),new Set(active));
  for(const row of roofs){
    const [id,,prior,model,,items]=row;
    const live=houses.get(id)!;
    if(superseded(row)) {
      assert.ok(!live.lidar?.neighbour);
      assert.equal(neighbourSurvey([...houses.values()])(live),undefined);
    }
    else assert.deepEqual(live.lidar?.compound,model);
    const old=prior.compound?.caps??[];
    assert.deepEqual(model.caps!.slice(0,old.length),old);
    assert.equal(model.caps!.length,old.length+items.length);
    for(const f of items) {
      assert.notEqual(f.source,id);
      const donor=original.find(d=>d.seed===f.source)!;
      const ref=donor.lidar.compound!.caps![f.index],cap=model.caps![f.target];
      assert.ok(!ref.inferred && !donor.lidar.neighbour);
      assert.ok(f.support>=(cap.dormer?4:2));
      assert.ok(f.metres>1);
      if(f.family===undefined)assert.ok(f.metres<=120);
      assert.equal(cap.dormer,ref.dormer);
      assert.equal(cap.chimney,ref.chimney);
      assert.equal(!!cap.inferred,f.hits<2);
      if(f.hits<2)sparse++;
      if(f.hits===0)empty++;
    }
  }
  assert.ok(sparse>empty && empty>0);
});

test('distant examples have a measured family and never replace a local match',()=>{
  const catalogue:{features:{seed:number,index:number,hits:number,centre:P,kind:string}[],
    groups:{kind:string,members:number[]}[]}=json(new URL('../data/roof-library.json.gz',import.meta.url));
  assert.ok(library.roofs.length>0);
  assert.equal(new Set(roofs.map(r=>r[0])).size,roofs.length);
  for(const [,ring,,model,,items] of library.roofs){
    const x=ring.reduce((sum,p)=>sum+p[0],0)/ring.length;
    const z=ring.reduce((sum,p)=>sum+p[1],0)/ring.length;
    for(const f of items){
      assert.ok(f.family!==undefined);
      const family=catalogue.groups[f.family];
      const ref=family.members.map(i=>catalogue.features[i])
        .find(s=>s.seed===f.source && s.index===f.index);
      assert.ok(ref);
      assert.equal(ref.kind,family.kind);
      assert.equal(f.support,ref.hits);
      assert.ok(Math.hypot(x-ref.centre[0],z-ref.centre[1])>120);
      const cap=model.caps![f.target];
      assert.equal(ref.kind,cap.chimney?'stack':cap.gable?'gable':'shed');
    }
  }
});

test('both ends of a match must still have their original outline and roof',()=>{
  for(const [id,ring,lidar,model,,items] of roofs){
    const live=houses.get(id)!;
    const base={...live,front:undefined,outline:ring,lidar};
    const fit=neighbourSurvey(original);
    assert.equal(fit({...base,front:{}}),undefined);
    assert.deepEqual(fit(base)?.compound,model);
    assert.equal(fit({...base,outline:ring.slice().reverse()}),undefined);
    assert.equal(fit({...base,lidar:{...lidar,eaves:lidar.eaves+.01}}),undefined);
    assert.equal(neighbourSurvey([...houses.values()])(live),undefined);
    const source=items[0].source;
    const donor=original.find(h=>h.seed===source)!;
    const rest=original.filter(h=>h.seed!==source);
    assert.equal(neighbourSurvey(rest)(base),undefined);
    assert.equal(neighbourSurvey([...rest,{...donor,outline:donor.outline.slice().reverse()}])(base),undefined);
    assert.equal(neighbourSurvey([...rest,{...donor,lidar:{...donor.lidar,neighbour:true}}])(base),undefined);
  }
});

test('historical houses, dated facades and incompatible terrain keep the earlier roof',()=>{
  const [id,,lidar]=roofs[0];
  const base={...houses.get(id)!,lidar};
  const plots=new Map([[id,{}]]);
  const housesInSlice=[base,...original];
  withNeighbourRoofs({year:1700,houses:housesInSlice},()=>-1,plots);
  withNeighbourRoofs({year:2026,houses:housesInSlice},()=>999,plots);
  withNeighbourRoofs({year:2026,houses:housesInSlice},()=>-1,new Map([[id,{front:true}]]));
  assert.deepEqual(base.lidar,lidar);
});
