// Review each proposed shape against the actual roof mesh and withheld heights.
import { readFileSync as read, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { checkSilhouette } from '../../../scripts/town/compound.mjs';
import { elevations } from './roof-elevations.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/silhouette/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const houses=new Map(json(root+'base/today/town.json.gz').houses.map(h=>[h.seed,h]));
const proposals=json(root+'proposals.json.gz');
const preview=process.argv.includes('--preview');
const choices=preview?[]:JSON.parse(read(new URL('./silhouettes-reviewed.json',import.meta.url)));
const selected=new Map(choices.map(([id,...v])=>[id,v]));
const alignment=json('data/roof-registration.json.gz');
const offsets=new Map(alignment.roofs.map(([id,ring,shift])=>[id,{ring,shift}]));
const roofs=[],local=[];
const mae=rows=>[0,1].map(j=>+(rows.reduce((s,p)=>s+p[j],0)/rows.length).toFixed(3));

for (const r of proposals){
  const {seed,ring,prior:base,shift}=r;
  if(!preview&&!selected.has(seed))continue;
  const h=houses.get(seed),reg=offsets.get(seed);
  if(reg)assert.deepEqual(reg.ring,ring);
  assert.deepEqual(shift,reg?.shift??alignment.base);
  const old=elevations(h,r.test);
  const model=structuredClone(base.compound),items=[];
  const options=preview?r.items.map((f,i)=>i):selected.get(seed)[0];
  for(const i of options){
    const {index,cap,old:previous,shadow,...m}=r.items[i];
    assert.ok(m.after-m.before>=.044 && m.minGain>=.011);
    const target=preview?structuredClone(base.compound):model;
    target.caps[index]=cap;
    const trial=checkSilhouette(h,{ring,base,model:target});
    if(preview&&!trial)continue;
    assert.ok(trial,'Review geometry '+seed);
    const item={target:index,...m};
    const hash=createHash('sha256').update(JSON.stringify([seed,ring,base,shift,item,cap])).digest('hex').slice(0,16);
    if(!preview){
      // An overhanging coping is an image hypothesis only. It cannot
      // be baked as a taller or wider shaft in the current mesh format.
      assert.ok(!cap.coping);
      assert.equal(hash,selected.get(seed)[1][items.length],'Stale silhouette '+seed);
      items.push(item);
      continue;
    }
    const now=elevations({...h,lidar:{...base,...trial}},r.test);
    const changes=r.test.flatMap(([,,z],k)=>Number.isFinite(now[k]+old[k])&&Math.abs(now[k]-old[k])>.02?
      [[Math.abs(old[k]-z),Math.abs(now[k]-z)]]:[]);
    console.log(seed,i,m.mode,m.before+'/'+m.after,changes.length,changes.length?mae(changes).join('/'):'-',hash);
  }
  if(preview)continue;
  assert.ok(items.length>0&&new Set(items.map(f=>f.target)).size===items.length);
  const checked=checkSilhouette(h,{ring,base,model});
  assert.ok(checked);
  const now=elevations({...h,lidar:{...base,...checked}},r.test);
  for(const [k,[,,z]] of r.test.entries()){
    if(Number.isFinite(now[k]+old[k])&&Math.abs(now[k]-old[k])>.02)
      local.push([Math.abs(old[k]-z),Math.abs(now[k]-z)]);
  }
  roofs.push([seed,ring,base,model,shift,items]);
}
if(!preview){
  assert.equal(choices.length,roofs.length);
  assert.equal(new Set(roofs.map(r=>r[0])).size,roofs.length);
  const all=roofs.flatMap(r=>r[5]);
  const source=json('data/roof-shadows.json.gz').source+' Projected outlines: roof_silhouettes.py.';
  const {stats}=json(root+'survey.json.gz');
  console.log(roofs.length,all.length,'IoU',mae(all.map(m=>[m.before,m.after])),'changed',local.length,mae(local));
  writeFileSync('data/roof-silhouettes.json.gz',gzipSync(JSON.stringify({source,stats,roofs}),{level:9}));
}
