import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { shadowFit } from '../scripts/town/compound.mjs';
import { withShadowRoofs } from '../scripts/town/volumes.mjs';
import { shadows, beforeShadows, beforeSilhouettes, replaced } from './roofStages.ts';
import type { Town } from '../lib/town/city.ts';

const dir=process.env.PUB??fileURLToPath(new URL('../public/',import.meta.url));
const town:Town=JSON.parse(gunzipSync(readFileSync(dir+'/today/town.json.gz')).toString());
const houses=new Map(town.houses.map(h=>[h.seed,beforeSilhouettes(h)]));

test('every reviewed height has a shadow endpoint in the calibrated direction',()=>{
  let chimneys=0,dormers=0,other=0;
  const expected=new Set<number>();
  for(const [id,outline,prior,model,,items] of shadows){
    const live=houses.get(id)!;
    // A shadow needs the exact roof on which it was observed.
    // A later survey of the house removes that prerequisite.
    const base=beforeShadows(live);
    if (replaced(live)) {
      assert.equal(live.lidar?.shadow,undefined);
      assert.equal(shadowFit(base),undefined);
      assert.deepEqual(shadowFit({...base,front:undefined,outline,lidar:prior})?.compound,model);
    } else {
      expected.add(id);
      assert.ok(live.lidar?.shadow);
      assert.deepEqual(shadowFit(base)?.compound,model);
    }
    assert.equal(shadowFit(live),undefined);
    assert.equal(new Set(items.map(f=>f.target)).size,items.length);
    const old=prior.compound?.caps??[];
    for(const [i,c] of old.entries()){
      if(!items.some(f=>f.target===i))assert.deepEqual(model.caps![i],c);
    }
    for(const m of items){
      const [[x,z],[u,v]]=m.line;
      assert.ok(m.strips>=5 && m.inside>=7 && m.margin>=13);
      assert.ok(m.height>0 && m.rate>0 && m.length>.29);
      assert.ok(Math.abs(Math.hypot(u-x,v-z)-m.length)<.003);
      assert.ok(Math.abs(Math.atan2(v-z,u-x)*180/Math.PI-m.sun[0])<.5);
      const cap=model.caps![m.target];
      if(cap.chimney)chimneys++;
      else if(cap.dormer)dormers++;
      else other++;
      if(m.target<old.length){
        assert.ok(old[m.target].inferred && cap.inferred && m.hits<=1);
        assert.ok(Math.abs(cap.plane[2]-old[m.target].plane[2])<.30);
      }else{
        assert.ok(m.hits>=1 && m.hits<=4 && m.laser!==null);
        assert.equal(!!cap.inferred,m.hits===1);
        assert.ok(Math.abs(m.height-m.laser)<=.60);
      }
    }
  }
  assert.deepEqual(new Set(town.houses.filter(h=>h.lidar?.shadow).map(h=>h.seed)),expected);
  assert.ok(chimneys && dormers && other);
});

test('shadow estimates cannot survive a changed roof or overwrite a dated front',()=>{
  for(const [id,ring,lidar] of shadows){
    const base={...houses.get(id)!,lidar};
    assert.equal(shadowFit({...base,outline:ring.slice().reverse()}),undefined);
    assert.equal(shadowFit({...base,lidar:{...lidar,ridge:lidar.ridge+.05}}),undefined);
    assert.equal(shadowFit({...base,front:{}}),undefined);
    const plots=new Map([[id,{}]]);
    withShadowRoofs({year:1934,houses:[base]},()=>-10,plots);
    withShadowRoofs({year:2026,houses:[base]},()=>999,plots);
    withShadowRoofs({year:2026,houses:[base]},()=>-10,new Map([[id,{front:true}]]));
    assert.deepEqual(base.lidar,lidar);
  }
});
