import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { silhouetteFit } from '../scripts/town/compound.mjs';
import { withSilhouettes } from '../scripts/town/volumes.mjs';
import { silhouettes, beforeSilhouettes, replaced } from './roofStages.ts';
import type { Town } from '../lib/town/city.ts';

const dir=process.env.PUB??fileURLToPath(new URL('../public/',import.meta.url));
const town:Town=JSON.parse(gunzipSync(readFileSync(dir+'/today/town.json.gz')).toString());
const houses=new Map(town.houses.map(h=>[h.seed,h]));

test('only reviewed contours improve the projected shadow across illumination variants',()=>{
  let stacks=0,windows=0,blocks=0;
  assert.deepEqual(new Set(town.houses.filter(h=>h.lidar?.silhouette).map(h=>h.seed)),
    new Set(silhouettes.filter(([id])=>!replaced(houses.get(id)!)).map(([id])=>id)));
  for(const [id,outline,prior,model,,items] of silhouettes){
    const live=houses.get(id)!;
    if(replaced(live)) assert.ok(!live.lidar?.silhouette);
    else {
      assert.ok(live.lidar?.silhouette);
      assert.deepEqual(silhouetteFit(beforeSilhouettes(live))?.compound,model);
    }
    // The archived contour still applies to the exact roof it was seen on.
    assert.deepEqual(silhouetteFit({...live,front:undefined,outline,lidar:prior})?.compound,model);
    assert.equal(silhouetteFit(live),undefined);
    assert.deepEqual(prior.compound!.slopes,model.slopes);
    assert.deepEqual(prior.compound!.groups,model.groups);
    assert.equal(prior.compound!.caps!.length,model.caps!.length);
    assert.equal(new Set(items.map(f=>f.target)).size,items.length);
    for(const [i,c] of model.caps!.entries()){
      const old=prior.compound!.caps![i];
      const m=items.find(f=>f.target===i);
      if(!m){assert.deepEqual(old,c);continue;}
      assert.ok(m.after>=.53 && m.after-m.before>=.044 && m.minGain>.01);
      assert.deepEqual({...c,ring:old.ring},old);
      assert.notDeepEqual(c.ring,old.ring);
      for(const [j,p] of c.ring.entries())
        assert.ok(Math.hypot(p[0]-old.ring[j][0],p[1]-old.ring[j][1])<=.311);
      if(c.chimney)stacks++;
      else if(c.dormer)windows++;
      else blocks++;
    }
  }
  assert.ok(stacks && windows && blocks);
});

test('shape changes require the surveyed roof, outline, date and terrain',()=>{
  for(const [id,ring,lidar] of silhouettes){
    const base={...houses.get(id)!,lidar};
    assert.equal(silhouetteFit({...base,outline:ring.slice().reverse()}),undefined);
    assert.equal(silhouetteFit({...base,lidar:{...lidar,ridge:lidar.ridge+.05}}),undefined);
    assert.equal(silhouetteFit({...base,front:{}}),undefined);
    const plots=new Map([[id,{}]]);
    withSilhouettes({year:1934,houses:[base]},()=>-10,plots);
    withSilhouettes({year:2026,houses:[base]},()=>999,plots);
    withSilhouettes({year:2026,houses:[base]},()=>-10,new Map([[id,{front:true}]]));
    assert.deepEqual(base.lidar,lidar);
  }
});
