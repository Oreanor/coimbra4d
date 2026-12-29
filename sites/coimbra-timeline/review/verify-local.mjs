// Mesh-space check on withheld LiDAR cells. A side-by-side comparison
// includes both the previously baked roof and the new supporting planes
// without the local details, so a change of slope cannot hide a bad cap.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { elevations } from './roof-elevations.mjs';
import assert from 'node:assert/strict';

const json=f=>JSON.parse(gunzipSync(read(f)));
const folder='node_modules/.cache/coimbra-lidar/cmc/local/';
const town=json((process.env.PUB??'public')+'/today/town.json.gz');
const data=json('data/roof-local.json.gz');
const preRepeat=new Map(json('data/roof-repeats.json.gz').roofs.map(([id,,prior])=>[id,prior]));
const rows=new Map(json(folder+'candidates.json.gz').map(r=>[r.seed,r]));
const selected=new Map(town.houses.filter(h=>h.lidar?.registered).map(h=>[h.seed,h]));
const total=[], affected=[];
function distance([x,z],p,q){
  const u=q[0]-p[0],v=q[1]-p[1];
  const t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1)));
  return Math.hypot(x-p[0]-t*u,z-p[1]-t*v);
}
function report(id,values){
  const n=values.length;
  if(!n)return;
  const mae=[0,1,2].map(j=>+(values.reduce((s,v)=>s+v[j],0)/n).toFixed(4));
  console.log(id,n,'mean absolute error (previous / supporting planes / details)',mae);
}
for (const [id,ring,base,model] of data.roofs){
  const live=selected.get(id);
  const h=live?.lidar?.repeated?{...live,lidar:preRepeat.get(id)}:live;
  assert.deepEqual(h?.lidar?.compound,model,'Check roof '+id);
  const r=rows.get(id);
  const pts=r.test.filter(pt=>ring.every((p,i)=>distance(pt,p,ring[(i+1)%ring.length])>.55));
  const before=elevations({...h,lidar:base},pts);
  const supporting=elevations({...h,lidar:{...h.lidar,compound:r.model}},pts);
  const after=elevations(h,pts);
  const checks=[];
  for(const [j,[,,alt]] of pts.entries()){
    if(![before[j],supporting[j],after[j]].every(Number.isFinite))continue;
    const err=[before[j],supporting[j],after[j]].map(y=>Math.abs(y-alt));
    checks.push(err);
    if(Math.abs(supporting[j]-after[j])>.02)affected.push(err);
  }
  total.push(...checks);
  report(id,checks);
}
report('all',total);
report('changed by small details only',affected);
