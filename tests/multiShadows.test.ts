import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { multiFit } from '../scripts/town/compound.mjs';
import { withMultiRoofs } from '../scripts/town/volumes.mjs';
import { multi,beforeMulti, replaced } from './roofStages.ts';
import type { Town } from '../lib/town/city.ts';

const dir=process.env.PUB??fileURLToPath(new URL('../public/',import.meta.url));
const town:Town=JSON.parse(gunzipSync(readFileSync(dir+'/today/town.json.gz')).toString());
const houses=new Map(town.houses.map(h=>[h.seed,h]));

test('reviewed multi-year contours gain laser support and match all three shadows better',()=>{
  assert.ok(multi.length);
  assert.deepEqual(new Set(town.houses.filter(h=>h.lidar?.multiShadow).map(h=>h.seed)),
    new Set(multi.filter(([id])=>!replaced(houses.get(id)!)).map(([id])=>id)));
  for(const [id,outline,prior,model,,items] of multi){
    const live=houses.get(id)!;
    if(replaced(live)) assert.ok(!live.lidar?.multiShadow);
    else {
      assert.ok(live.lidar?.multiShadow);
      assert.deepEqual(multiFit(beforeMulti(live))?.compound,model);
    }
    // The archived contour still applies to the exact roof it was seen on.
    assert.deepEqual(multiFit({...live,front:undefined,outline,lidar:prior})?.compound,model);
    assert.equal(multiFit(live),undefined);
    assert.deepEqual({...model,caps:prior.compound!.caps},prior.compound);
    const previous=prior.compound!.caps!;
    assert.equal(model.caps!.length,previous.length);
    assert.equal(items.length,new Set(items.map(f=>f.target)).size);
    for(const [i,c] of model.caps!.entries()){
      const m=items.find(f=>f.target===i);
      if(!m){assert.deepEqual(c,previous[i]);continue;}
      assert.deepEqual({...c,ring:previous[i].ring},previous[i]);
      assert.notDeepEqual(c.ring,previous[i].ring);
      assert.ok(m.hits>=5&&m.added>0);
      for(const y of [2021,2024,2025]){
        const v=m.views[y];
        assert.ok(v.after>v.before+.02);
      }
      assert.ok(Math.abs(m.views[2024].sun[0]-m.views[2021].sun[0])>=10);
    }
  }
});

test('multi-year corrections cannot override dated houses or a changed survey',()=>{
  for(const [id,ring,lidar] of multi){
    const h={...houses.get(id)!,lidar};
    assert.equal(multiFit({...h,outline:ring.slice().reverse()}),undefined);
    assert.equal(multiFit({...h,lidar:{...lidar,eaves:lidar.eaves+.05}}),undefined);
    assert.equal(multiFit({...h,front:{}}),undefined);
    const plots=new Map([[id,{}]]);
    withMultiRoofs({year:1934,houses:[h]},()=>-10,plots);
    withMultiRoofs({year:2026,houses:[h]},()=>999,plots);
    withMultiRoofs({year:2026,houses:[h]},()=>-10,new Map([[id,{front:true}]]));
    assert.deepEqual(h.lidar,lidar);
  }
});
