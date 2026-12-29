// Local checks only. The site never receives CMC or video pixels.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { photoCamera,view } from './roof-view.mjs';
import { flights } from '../../../lib/town/flightRoofData.ts';
import { flightRoof } from '../../../lib/town/flightRoofs.ts';

const cache='node_modules/.cache/coimbra-lidar/cmc', N=228;
const town=JSON.parse(gunzipSync(read('public/today/town.json.gz'))).houses;
const reviews=JSON.parse(read(new URL('./video-roofs.json',import.meta.url)));
const cameras=JSON.parse(read(new URL('./centre-flights.json',import.meta.url))).flights;
const records=JSON.parse(gunzipSync(read(cache+'/local/alignment.json.gz'))).records;
const images=new Map(),layers=[];
const text=(left,top,value,size=17)=>{
  const input=Buffer.from(`<svg width="${N*5-left}" height="40"><text x="0" y="${size}" font-family="Arial" font-size="${size}" fill="#173637">${value}</text></svg>`);
  layers.push({input,left,top});
};
function frame(name,i) {
  const key=name+i;
  if(!images.has(key)){
    const path=cache+'/flights/'+name+'.mp4';
    if(createHash('sha256').update(read(path)).digest('hex')!==cameras[name].sha256) throw Error('Wrong video');
    images.set(key,execFileSync('ffmpeg',['-v','error','-threads','2','-i',path,'-vf',
      'trim=start_frame='+cameras[name].frames[i],'-frames:v','1','-c:v','png','-f','image2pipe','pipe:1'],{maxBuffer:12e6}));
  }
  return images.get(key);
}
async function clip(input,x,y,w) {
  const src=sharp(input);
  const {width,height}=await src.metadata();
  const left=Math.round(x-w/2),top=Math.round(y-w/2);
  const l=Math.max(0,left),t=Math.max(0,top),r=Math.min(width,left+w),b=Math.min(height,top+w);
  if(l>=r||t>=b)throw Error('No matching frame');
  const raw=await src.extract({left:l,top:t,width:r-l,height:b-t}).toBuffer();
  return sharp(raw).extend({left:l-left,top:t-top,right:left+w-r,bottom:top+w-b,background:'#192a31'})
    .resize(N,N).png().toBuffer();
}
text(10,8,'Байша    /    Детали крыш по видеопролётам, LiDAR и ортофото',24);
['Видео','Модель с той же точки','Ортофото CMC','Со стороны улицы','С обратной стороны'].forEach((s,i)=>text(i*N+8,46,s));
for (const [j,row] of flights.entries()){
  const h=town.find(a=>a.seed===row.seed);
  if(!flightRoof(h,2026))throw Error('Stale match '+row.seed);
  const {street,flight}=reviews.find(r=>r.seed===row.seed);
  const {shift}=records.find(r=>r.seed===row.seed);
  const {size,cameras:poses,frames}=cameras[flight];
  const level=row.volumes.reduce((a,v)=>a+v.top,0)/row.volumes.length;
  const centre=[0,1].map(k=>row.volumes.reduce((a,v)=>a+v.front[k]+v.inward[k]*.5,0)/row.volumes.length);
  const n=row.volumes[0].inward.map(a=>-a);
  const span=row.volumes.length>1?21:8;
  const i=row.seed===553184367?1:4,c=poses[i];
  const [x,y,inv]=photoCamera(c,size,[0,0,1]).project(...centre,level,1);
  const w=Math.round(Math.max(66,c[6]*span*inv));
  const top=104+j*(N+37);
  text(8,top-28,`${street}   /   ${row.seed}   ·   ${flight==='move'?'Visit Coimbra':'360Portugal'}   ·   кадр ${frames[i]}`);
  const pos=centre.map((v,k)=>v+shift[k]),tile=pos.map(v=>Math.floor(v/200)*200);
  const orth=pos.map((v,k)=>(v-tile[k]+24)*10);
  const rowImages=[await clip(frame(flight,i),x,y,w),
    await view(h,photoCamera(c,size,[x-w/2,y-w/2,w]),N),
    await clip(cache+'/'+tile.join('_')+'.jpg',...orth,span*10),
    await view(h,{centre,n,span:span*1.1,level:level-1,tilt:-.78,distance:(level-h.foot-2.6)/Math.sin(.78)},N),
    await view(h,{centre,n:n.map(a=>-a),level:level-.5,span,tilt:.89},N)];
  rowImages.forEach((input,index)=>layers.push({input,top,left:index*N}));
}
const height=105+flights.length*(N+37);
text(10,height-25,'Visit Coimbra   ·   360Portugal   ·   CMC 2024   ·   DGT Portugal 3D (CC BY 4.0)   ·   Отдельные дома, условные материалы',15);
await sharp({create:{width:N*5,height,channels:3,background:'#f1f5f2'}}).composite(layers)
  .jpeg({quality:96}).toFile(cache+'/video-roofs/comparison.jpg');
