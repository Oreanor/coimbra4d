// The survey remains offline. Review candidates against their image
// crops and withheld heights, then pin each chosen row to its geometry.
import { readFileSync as read, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { checkRepeat } from '../../../scripts/town/compound.mjs';
import { elevations } from './roof-elevations.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/repeats/';
const json=f=>JSON.parse(gunzipSync(read(f)));
const town=json((process.env.PUB??root+'base')+'/today/town.json.gz');
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const proposals=json(root+'proposals.json.gz');
const alignment=json('data/roof-registration.json.gz');
const offsets=new Map(alignment.roofs.map(([seed,ring,shift])=>[seed,{ring,shift}]));
const preview=process.argv.includes('--preview');
const choices=preview?null:JSON.parse(read(new URL('./repeats-reviewed.json',import.meta.url)));
const selected=new Map(choices?.map(([id,...v])=>[id,v]));
const result=[], total=[], changed=[];

function distance([x,z],p,q) {
  const u=q[0]-p[0],v=q[1]-p[1];
  const t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1)));
  return Math.hypot(x-p[0]-t*u,z-p[1]-t*v);
}
const centre=cap=>[0,1].map(i=>cap.ring.reduce((s,p)=>s+p[i],0)/4);
const apart=(a,b)=>[a,b].some(r=>r.some(([x,z],i)=>{
  const [u,v]=r[(i+1)%4], len=Math.hypot(x-u,z-v);
  const projection=([p,q])=>(p*(z-v)+q*(u-x))/len;
  return Math.max(...a.map(projection))+.08<Math.min(...b.map(projection));
}));

function compose(r,indices) {
  const model=structuredClone(r.prior.compound??r.model);
  const caps=model.caps??=[];
  const evidence=[];
  for(const index of indices) {
    const {items,score,k,kind}=r.rows[index];
    assert.ok(items.length>=2);
    const members=[];
    for(const {cap,hits} of items) {
      assert.ok(cap[kind] && !!cap.inferred===(hits<2));
      const [x,z]=centre(cap);
      const old=caps.findIndex(c=>{
        const [u,v]=centre(c);
        return Math.hypot(u-x,v-z)<.7;
      });
      // Keep any already measured chimney. Only refine an unclassified
      // earlier projection when a matching gabled dormer resolves its shape.
      if(old!==-1) {
        const c=caps[old];
        if(!(cap.gable && !c.gable && !c.chimney && !c.dormer)) {
          assert.ok(c.chimney && cap.chimney);
          members.push([old,null]);
          continue;
        }
      }
      const j=old===-1?caps.length:old;
      assert.ok(caps.every((c,i)=>i===j || apart(c.ring,cap.ring)),'Overlap on '+r.seed);
      caps[j]=cap;
      members.push([j,hits]);
    }
    evidence.push({k,kind,score,members});
  }
  return [r.seed,r.ring,r.prior,model,r.shift,evidence];
}

const error=points=>[0,1,2].map(j=>+(points.reduce((s,p)=>s+p[j],0)/points.length).toFixed(3));
for(const r of proposals) {
  if(!preview && !selected.has(r.seed))continue;
  const offset=offsets.get(r.seed);
  if(offset)assert.deepEqual(offset.ring,r.ring,'Refresh footprint '+r.seed);
  assert.deepEqual(r.shift,offset?.shift??alignment.base,'Refresh registration '+r.seed);
  const h=houses.get(r.seed);
  const options=preview?r.rows.map((_,i)=>[i]):[selected.get(r.seed)[0]];
  if(preview && r.rows.length>1)options.push([0,1]);
  for(const indices of options) {
    let entry;
    try {entry=compose(r,indices);}
    catch(e){if(!preview)throw e;continue;}
    const [id,ring,base,model]=entry;
    const hash=createHash('sha256').update(JSON.stringify(entry)).digest('hex').slice(0,16);
    const checked=checkRepeat(h,{ring,base,model});
    if(preview && !checked)continue;
    assert.ok(checked,'Review geometry '+id);
    if(!preview)assert.equal(hash,selected.get(id)[1],'Review changed proposals '+id+' '+hash);
    const pts=r.test.filter(pt=>ring.every((p,i)=>distance(pt,p,ring[(i+1)%ring.length])>.55));
    const {planes,...rest}=base;
    const next={...h,lidar:{...rest,...checked}};
    const supporting={...next,lidar:{...next.lidar,compound:base.compound??r.model}};
    const heights=[h,supporting,next].map(o=>elevations(o,pts));
    const checks=[],local=[];
    for(const [j,[,,alt]] of pts.entries()) {
      const y=heights.map(v=>v[j]);
      if(!y.every(Number.isFinite))continue;
      const err=y.map(v=>Math.abs(v-alt));
      checks.push(err);
      if(Math.abs(y[1]-y[2])>.02)local.push(err);
    }
    total.push(...checks);
    changed.push(...local);
    console.log(id,indices.join(','),checks.length,error(checks).join('/'),local.length,local.length?error(local).join('/'):'-',hash);
    result.push(entry);
  }
}
if(!preview) {
  assert.equal(choices.length,result.length);
  console.log('previous / supporting slopes / with rows',total.length,error(total),changed.length,error(changed));
  const source=json('data/roof-local.json.gz').source+' Repeated features: photo_rows.py. Return counts refer to the training split.';
  writeFileSync('data/roof-repeats.json.gz',gzipSync(JSON.stringify({source,roofs:result}),{level:9}));
}
