// The per-roof offsets belong to image analysis. Only checked features
// and their exact previous surface are needed by the town generator.
import {readFileSync as read, writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const cache='node_modules/.cache/coimbra-lidar/cmc/local/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const proposals=new Map(json(cache+'candidates.json.gz').map(r=>[r.seed,r]));
const offsets=json('data/roof-registration.json.gz');
const registered=new Map(offsets.roofs.map(([id,ring,shift,rank])=>[id,{ring,shift,rank}]));
const decisions=JSON.parse(read(new URL('./local-reviewed.json',import.meta.url)));
const selected=new Map();
for(const [id,index,kind,x,z] of decisions){
  const row=proposals.get(id);
  const c=row?.local[index];
  assert.ok(c && c.kind===kind,'Revisit '+id);
  const p=kind==='mansard'?c.feature:c.feature.ring[0];
  assert.ok(Math.hypot(p[0]-x,p[1]-z)<.025,'Changed dimensions '+id);
  const {prior,model,ring,shift,rank}=row;
  if(rank)assert.deepEqual(registered.get(id),{ring,shift,rank});
  else assert.deepEqual(shift,offsets.base);
  const entry=selected.get(id)??[id,ring,prior,structuredClone(model),shift,rank];
  const next=entry[3];
  if(kind==='mansard'){
    assert.equal(next.groups.length,1);
    assert.ok(!next.caps?.length);
    next.groups[0].push(next.slopes.length);
    next.slopes.push(c.feature);
  } else {
    assert.ok(c.feature[kind] && c.feature.ring.length===4);
    next.caps??=[];
    assert.ok(!next.caps.some(v=>JSON.stringify(v.ring)===JSON.stringify(c.feature.ring)));
    next.caps.push(c.feature);
  }
  selected.set(id,entry);
}
const source=json('data/roof-cmc.json.gz').source+' Roof-specific image registration: local_roofs.py.';
const roofs=Array.from(selected.values());
writeFileSync('data/roof-local.json.gz',gzipSync(JSON.stringify({source,roofs}),{level:9}));
console.log(roofs.length,'registered roofs');
