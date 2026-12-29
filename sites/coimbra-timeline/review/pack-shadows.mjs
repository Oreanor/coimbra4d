// Pin the reviewed LiDAR and shadow evidence to the exact geometry and
// compare the meshed roof against whole withheld square metres.
import { readFileSync as read, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { checkShadow } from '../../../scripts/town/compound.mjs';
import { elevations } from './roof-elevations.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/shadow/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const town=json(root+'base/today/town.json.gz');
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const proposals=json(root+'proposals.json.gz');
const preview=process.argv.includes('--preview');
const choices=preview?[]:JSON.parse(read(new URL('./shadows-reviewed.json',import.meta.url)));
const selected=new Map(choices.map(([id,...v])=>[id,v]));
const registration=json('data/roof-registration.json.gz');
const offsets=new Map(registration.roofs.map(([seed,ring,shift])=>[seed,{ring,shift}]));
const roofs=[],total=[],local=[];
const mae=rows=>[0,1,2].map(j=>+(rows.reduce((s,p)=>s+p[j],0)/rows.length).toFixed(3));
function distance([x,z],p,q) {
  const u=q[0]-p[0],v=q[1]-p[1];
  const t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1)));
  return Math.hypot(x-p[0]-t*u,z-p[1]-t*v);
}

for(const r of proposals.roofs){
  const {seed,ring,prior:base,shift}=r;
  if(!preview&&!selected.has(seed))continue;
  const h=houses.get(seed),reg=offsets.get(seed);
  if(reg)assert.deepEqual(reg.ring,ring);
  assert.deepEqual(shift,reg?.shift??registration.base);
  const pts=r.test.filter(pt=>ring.every((p,i)=>distance(pt,p,ring[(i+1)%ring.length])>.55));
  const options=preview?Array.from({length:2**r.items.length-1},(_,n)=>
    r.items.flatMap((f,i)=>((n+1)&(1<<i))?[i]:[])):[selected.get(seed)[0]];
  for(const ids of options){
    const model=structuredClone(r.model),caps=model.caps??=[],items=[];
    for(const id of ids){
      const {cap,index,measurement,sun,hits,laser}=r.items[id];
      if(index!==undefined) {
        const old=base.compound.caps[index];
        assert.ok(old.inferred && hits<2);
        assert.deepEqual({...cap,plane:old.plane,ring:old.ring},old);
        for(const [j,p] of cap.ring.entries()){
          const d=Math.hypot(p[0]-old.ring[j][0],p[1]-old.ring[j][1]);
          assert.ok(!d || (old.gable && !hits && (j===1||j===2) && d<=.101));
        }
        assert.ok(Math.abs(cap.plane[2]-old.plane[2])<.30);
      } else {
        assert.ok(hits>0 && hits<=4 && Math.abs(measurement.height-laser)<=.60);
      }
      assert.ok(measurement.strips>=5 && measurement.inside>=7 && measurement.margin>=13);
      const target=index??caps.length;
      caps[target]=cap;
      const {seed:ignored,index:original,sun:light,control,inferred,kind,...evidence}=measurement;
      items.push({target,sun,hits,laser,...evidence});
    }
    const row=[seed,ring,base,model,shift,items];
    const hash=createHash('sha256').update(JSON.stringify(row)).digest('hex').slice(0,16);
    const checked=checkShadow(h,{ring,base,model});
    if(preview&&!checked)continue;
    assert.ok(checked,'Review geometry '+seed);
    if(!preview)assert.equal(hash,selected.get(seed)[1],'Review changed shadow '+seed);
    const {planes,...rest}=base;
    const next={...h,lidar:{...rest,...checked}};
    const supporting={...next,lidar:{...next.lidar,compound:r.model}};
    const heights=[h,supporting,next].map(v=>elevations(v,pts));
    const checks=[],changed=[];
    for(const [j,[,,alt]] of pts.entries()){
      const y=heights.map(v=>v[j]);
      if(!y.every(Number.isFinite))continue;
      const errors=y.map(v=>Math.abs(v-alt));
      checks.push(errors);
      if(Math.abs(y[1]-y[2])>.02)changed.push(errors);
    }
    console.log(seed,ids.join(','),checks.length,mae(checks).join('/'),changed.length,changed.length?mae(changed).join('/'):'-',hash);
    roofs.push(row);
    total.push(...checks);
    local.push(...changed);
  }
}
if(!preview){
  assert.equal(choices.length,roofs.length);
  assert.equal(new Set(roofs.map(r=>r[0])).size,roofs.length);
  console.log('previous / supporting slopes / shadow survey',total.length,mae(total),local.length,mae(local));
  const source=json('data/roof-library.json.gz').source+' Shadow heights: roof_shadows.py. Estimates calibrated on measured stacks.';
  writeFileSync('data/roof-shadows.json.gz',gzipSync(JSON.stringify({source,summary:proposals.summary,roofs}),{level:9}));
}
