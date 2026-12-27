import test from 'node:test';
import { beforeShadows } from './roofStages.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { repeatedFit } from '../scripts/town/compound.mjs';
import { withRepeatedRoofs } from '../scripts/town/volumes.mjs';
import type { Town, House, CompoundRoof, P } from '../lib/town/city.ts';

const dir=process.env.PUB??fileURLToPath(new URL('../public/',import.meta.url));
const json=(p:string|URL)=>JSON.parse(gunzipSync(readFileSync(p)).toString());
const town:Town=json(dir+'/today/town.json.gz');
type Evidence={k:number,kind:'chimney'|'dormer',score:number,members:[number,number|null][]};
type Entry=[number,P[],NonNullable<House['lidar']>,CompoundRoof,P,Evidence[]];
const rows:Entry[]=json(new URL('../data/roof-repeats.json.gz',import.meta.url)).roofs;
const receiving:[number,P[],NonNullable<House['lidar']>,...unknown[]][]=[
  ...json(new URL('../data/roof-neighbours.json.gz',import.meta.url)).roofs,
  ...json(new URL('../data/roof-library-fits.json.gz',import.meta.url)).roofs,
];
const houses=new Map(town.houses.map(h=>[h.seed,beforeShadows(h)]));

test('repeated roof details apply once to the surveyed roof in the present day',()=>{
  assert.ok(rows.length>0);
  assert.equal(town.houses.filter(h=>h.lidar?.repeated).length,rows.length);
  for(const [id,ring,lidar,model] of rows){
    const h=houses.get(id)!;
    assert.ok(h.lidar?.repeated);
    // A later search can append a dormer on the other pitch.
    const snapshot=h.lidar.neighbour?receiving.find(r=>r[0]===id)?.[2]:h.lidar;
    assert.deepEqual(snapshot?.compound,model);
    assert.deepEqual(h.lidar.compound?.caps?.slice(0,model.caps!.length),model.caps);
    const base={...h,lidar};
    assert.deepEqual(repeatedFit(base)?.compound,model);
    assert.equal(repeatedFit(h),undefined);
    assert.equal(repeatedFit({...base,outline:ring.slice().reverse()}),undefined);
    assert.equal(repeatedFit({...base,lidar:{...lidar,ridge:lidar.ridge+.05}}),undefined);
    assert.equal(repeatedFit({...base,front:{}}),undefined);
    const plots=new Map([[id,{}]]);
    withRepeatedRoofs({year:1900,houses:[base]},()=>-10,plots);
    withRepeatedRoofs({year:2026,houses:[base]},()=>999,plots);
    withRepeatedRoofs({year:2026,houses:[base]},()=>-10,new Map([[id,{front:true}]]));
    assert.deepEqual(base.lidar,lidar);
  }
});

test('each member records its own support and an unmeasured height needs neighbours on both sides',()=>{
  let sparse=0, empty=0;
  for(const [id,,,model,,groups] of rows) {
    const seen=new Set<number>();
    for(const {k,kind,members,score} of groups) {
      assert.ok(model.slopes[k] && members.length>=2 && score>=.64);
      for(const [i,[index,hits]] of members.entries()) {
        assert.ok(!seen.has(index),String(id));
        seen.add(index);
        const cap=model.caps![index];
        assert.ok(cap[kind]);
        if(kind==='dormer')assert.ok(cap.gable && cap.tiled);
        if(hits===null)continue; // previously surveyed member
        assert.equal(!!cap.inferred,hits<2);
        if(hits<2)sparse++;
        if(hits===0) {
          empty++;
          const anchor=([,n]:[number,number|null])=>n!==null && n>=2;
          assert.ok(members.slice(0,i).some(anchor) && members.slice(i+1).some(anchor));
        }
      }
    }
  }
  assert.ok(empty>0 && sparse>empty);
});

test('existing measured chimney survives the row pass and tiled dormers remain distinct',()=>{
  const lid=houses.get(870380597)!.lidar!;
  const prior=rows.find(([id])=>id===870380597)![2];
  assert.ok(lid.registered && lid.repeated);
  assert.deepEqual(lid.compound!.caps![0],prior.compound!.caps![0]);
  assert.equal(lid.compound!.caps!.filter(c=>c.chimney).length,4);
  const house=houses.get(1332248533)!;
  assert.equal(house.lidar!.compound!.caps!.filter(c=>c.gable).length,7);
  assert.equal(houses.get(1402226521)!.lidar?.repeated,undefined);
});
