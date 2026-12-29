// Compare the previous and current mesh on reserved laser returns only.
// Keep the non-roof triangles out, except for the actual parapet crest.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { elevations } from './roof-elevations.mjs';

const json=f=>JSON.parse(gunzipSync(read(f)));
const town=json((process.env.PUB??'public')+'/today/town.json.gz');
const reference=new Map(json('data/roof-cmc.json.gz').roofs.map(([id,,old])=>[id,old]));
const checks=new Map(json('node_modules/.cache/coimbra-lidar/cmc/checks.json.gz'));
const changes=town.houses.filter(h=>h.lidar?.cmc);


const initial=new Map(json('node_modules/.cache/coimbra-lidar/cmc/initial.json.gz'));
for (const raw of [true,false]) {
console.log(raw?'Before checking margins':'Production (includes reviewed margins)');
const summary={houses:changes.length,tested:0,corrected:0,worse:0,same:0,n:0,affected:0,old:0,now:0};
for(const h of changes){
  const pts=checks.get(h.seed);
  if(!pts)continue;
  const before=elevations({...h,lidar:reference.get(h.seed)},pts), candidate=raw && initial.get(h.seed);
  const after=elevations(candidate ? {...h,lidar:{...h.lidar,compound:candidate}} : h,pts);
  let count=0,x=0,y=0;
  pts.forEach(([,,alt],i)=>{
    if(!Number.isFinite(before[i]) || !Number.isFinite(after[i]))return;
    summary.n++;
    if(Math.abs(before[i]-after[i])<.02)return;
    count++; x+=Math.abs(alt-before[i]); y+=Math.abs(alt-after[i]);
  });
  summary.tested++;
  summary.affected+=count; summary.old+=x;summary.now+=y;
  if(count && x>y) summary.corrected++; else if(count && x<y)summary.worse++;else summary.same++;
  if(count)console.log(h.seed,pts.length,count,x.toFixed(2),y.toFixed(2));
}
console.log(summary);
}
