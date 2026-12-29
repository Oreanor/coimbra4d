// The survey remains offline. Review candidates against their image
// crops and withheld heights, then pin each chosen row to its geometry.
import { readFileSync as read, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { checkNeighbour } from '../../../scripts/town/compound.mjs';
import { elevations } from './roof-elevations.mjs';

const library=process.argv.includes('--library');
const cache='node_modules/.cache/coimbra-lidar/cmc/';
const root=cache+(library?'library/':'neighbours/');
const json=f=>JSON.parse(gunzipSync(read(f)));
const town=json((process.env.PUB??cache+'neighbours/base')+'/today/town.json.gz');
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const proposals=json(root+'proposals.json.gz');
const preview=process.argv.includes('--preview');
const choices=preview?null:JSON.parse(read(new URL(library?'./library-reviewed.json':'./neighbours-reviewed.json',import.meta.url)));
const catalogue=library?json('data/roof-library.json.gz'):undefined;
const reserved=new Set(library?json('data/roof-neighbours.json.gz').roofs.map(r=>r[0]):[]);
const selected=new Map(choices?.map(([id,...v])=>[id,v]));
const result=[], total=[], changed=[];

function distance([x,z],p,q) {
  const u=q[0]-p[0],v=q[1]-p[1];
  const t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1)));
  return Math.hypot(x-p[0]-t*u,z-p[1]-t*v);
}
const alignment=json('data/roof-registration.json.gz');
const offsets=new Map(alignment.roofs.map(([seed,ring,shift])=>[seed,{ring,shift}]));
const donors=new Map();
function compose(r,indices) {
  assert.ok(!reserved.has(r.seed),'Local matches take precedence');
  const offset=offsets.get(r.seed);
  if(offset)assert.deepEqual(offset.ring,r.ring);
  assert.deepEqual(r.shift,offset?.shift??alignment.base);
  const model=structuredClone(r.prior.compound??r.model);
  const caps=model.caps??=[];
  const items=[];
  for(const index of indices) {
    const {cap,...item}=r.items[index];
    const donor=houses.get(item.source);
    const ref=donor.lidar?.compound?.caps?.[item.index];
    assert.ok(ref && !ref.inferred && donor.seed!==r.seed && !donor.lidar.neighbour);
    assert.ok(item.support>=(cap.dormer?4:2) && !!ref.dormer===!!cap.dormer);
    if(library) {
      const feature=catalogue.features.find(f=>f.seed===item.source && f.index===item.index);
      assert.equal(feature?.hits,item.support);
      item.family=catalogue.groups.findIndex(g=>g.members.includes(catalogue.features.indexOf(feature)));
      assert.ok(item.family>=0);
    }
    assert.equal(!!cap.inferred,item.hits<2);
    assert.ok(!caps.includes(cap));
    donors.set(item.source,[item.source,donor.outline,donor.lidar]);
    items.push({...item,target:caps.length});
    caps.push(cap);
  }
  return [r.seed,r.ring,r.prior,model,r.shift,items];
}

const error=points=>[0,1,2].map(j=>+(points.reduce((s,p)=>s+p[j],0)/points.length).toFixed(3));
for(const r of proposals) {
  if(!preview && !selected.has(r.seed))continue;
  const h=houses.get(r.seed);
  const options=preview?r.items.map((_,i)=>[i]):[selected.get(r.seed)[0]];
  if(preview && r.items.length>1)options.push(r.items.map((_,i)=>i));
  if(preview && library && r.items.length>2) {
    // Review shorter rows too when just one element disagrees with the scan.
    const all=r.items.map((_,i)=>i);
    for(const skip of all)options.push(all.filter(i=>i!==skip));
  }
  for(const indices of options) {
    const entry=compose(r,indices);
    const [id,ring,base,model]=entry;
    const hash=createHash('sha256').update(JSON.stringify([entry,...entry[5].map(c=>donors.get(c.source))])).digest('hex').slice(0,16);
    const checked=checkNeighbour(h,{ring,base,model});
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
  console.log('previous / supporting slopes / with neighbour matches',total.length,error(total),changed.length,error(changed));
  const source=json('data/roof-repeats.json.gz').source+'  Cross-building image matches: neighbour_roofs.py. Frozen pre-transfer donors.';
  const file=library?'data/roof-library-fits.json.gz':'data/roof-neighbours.json.gz';
  writeFileSync(file,gzipSync(JSON.stringify({source:library?catalogue.source:source,
    donors:[...donors.values()],roofs:result}),{level:9}));
}
