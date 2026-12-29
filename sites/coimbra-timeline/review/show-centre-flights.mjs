import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {photoCamera,view} from './roof-view.mjs';

const roof=JSON.parse(gunzipSync(read('public/today/town.json.gz'))).houses.find(h=>h.seed===1682433389);
const flight=JSON.parse(read(new URL('./centre-flights.json',import.meta.url))).flights.move;
const cache='node_modules/.cache/coimbra-lidar/cmc';
const video=cache+'/flights/move.mp4';
if (createHash('sha256').update(read(video)).digest('hex')!==flight.sha256) throw Error('Expected the reviewed Move clip');
const cuts=[[1,154,160,368],[5,0,160,480]];
const shots=[...cuts.map(([i,...box])=>photoCamera(flight.cameras[i],flight.size,box)),
  {centre:[-273.25,-53.1],n:[-11,-4.1],level:48,span:16,distance:21,tilt:-.91},
  {centre:[-268,-52],n:[.4,1],level:50,span:21,tilt:.64}];
const size=380, tiles=[];
for(const [i,frame] of shots.entries()){
  tiles.push({input:await view(roof,frame,size),left:i%2*size,top:(1+Math.floor(i/2))*size});
}
for(const [col,[i,left,top,width]] of cuts.entries()){
  const png=execFileSync('ffmpeg',['-v','error','-threads','2','-i',video,'-vf',
    'trim=start_frame='+flight.frames[i]+',crop='+[width,width,left,top].join(':'),
    '-frames:v','1','-c:v','png','-f','image2pipe','pipe:1']);
  tiles.push({input:await sharp(png).resize(size,size).png().toBuffer(),left:col*size,top:0});
}
const footer=Buffer.from(`<svg width="760" height="38"><text x="15" y="24" font-family="Arial" font-size="15" fill="#263c40">Visit Coimbra · 360 / 400     |     Coimbra 2026     |     DGT Portugal 3D (CC BY 4.0) · CMC</text></svg>`);
tiles.push({input:footer,left:0,top:3*size});
await sharp({create:{width:size*2,height:size*3+38,channels:3,background:'#fff'}})
  .composite(tiles).jpeg({quality:95}).toFile('node_modules/.cache/coimbra-lidar/cmc/locations/baixa-roof.jpg');
