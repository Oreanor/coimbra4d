// Only manually reviewed changes with improved shadow overlap in all three
// surveys, additional training returns and no worse held-out surface.
import { readFileSync as read, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { elevations } from './roof-elevations.mjs';
import { checkSilhouette } from '../../../scripts/town/compound.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const prior=json(root+'silhouette/fresh/today/town.json.gz');
const {stats,roofs:results}=json(root+'multi/results.json.gz');
const preview=process.argv.includes('--preview');
const choices=preview?{}:JSON.parse(read(new URL('./multi-reviewed.json',import.meta.url)));
const roofs=[];
for(const r of results){
  const {seed,ring}=r;
  if(!preview&&!choices[seed])continue;
  const house=prior.houses.find(h=>h.seed===seed);
  const base=house.lidar,model=structuredClone(base.compound);
  const items=[];
  for(const f of r.items){
    const p=f.proposal;
    if(!p||!p.added||p.mode!=='depth'||p.hits<5)continue;
    const views=Object.fromEntries(Object.entries(f.views).map(([year,v])=>[year,{...v,after:p.after[year]}]));
    if(![2021,2024,2025].every(y=>views[y])||!Object.values(views).every(v=>v.after>v.before+.02))continue;
    const {hits,added,mode,cap}=p;
    const item={target:f.index,mode,hits,added,views};
    assert.deepEqual({...cap,ring:model.caps[f.index].ring},model.caps[f.index]);
    const key=createHash('sha256').update(JSON.stringify([seed,ring,base,item,cap])).digest('hex').slice(0,16);
    if(preview){console.log(seed,f.index,key);continue;}
    if(!choices[seed].includes(key))continue;
    items.push(item);
    model.caps[f.index]=cap;
  }
  if(preview)continue;
  assert.ok(items.length&&items.length===choices[seed].length);
  const checked=checkSilhouette(house,{ring,base,model});
  assert.ok(checked);
  const before=elevations(house,r.test),after=elevations({...house,lidar:{...base,...checked}},r.test);
  for(const [k,[,,z]] of r.test.entries()){
    if(Number.isFinite(before[k]+after[k]))assert.ok(Math.abs(after[k]-z)<=Math.abs(before[k]-z)+.02);
  }
  roofs.push([seed,ring,base,model,items[0].views[2024].shift,items]);
}
if(!preview){
  assert.equal(roofs.length,Object.keys(choices).length);
  const source='Câmara Municipal de Coimbra ORTOS 2021, 2024. Fonte: Direção-Geral do Território (DGT), ortos 2018, 2025 and Portugal 3D (CC BY 4.0). multi_shadows.py. No imagery included.';
  writeFileSync('data/roof-multi.json.gz',gzipSync(JSON.stringify({source,stats,roofs}),{level:9}));
  console.log(roofs.length,'roofs',roofs.flatMap(r=>r[5]).length,'details');
}
