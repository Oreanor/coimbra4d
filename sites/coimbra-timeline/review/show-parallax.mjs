// Compare the actual monument geometry with the source camera and
// inspect it from the opposite direction and a pedestrian viewpoint.
import { readFileSync as read } from 'node:fs';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { viewGeometry, photoCamera } from './roof-view.mjs';
import { svg, txt } from './photo-crop.mjs';
import { MeshKit,frameOf } from '../../../lib/town/build.ts';
import { unpack } from '../../../lib/town/unpack.ts';
import { faculty } from '../../../lib/town/monuments/modernBlocks.ts';

import { Vector3 } from 'three';

const root='node_modules/.cache/coimbra-lidar/cmc/oblique/';
const {frames,cameras}=JSON.parse(read(root+'parallax.json'));
execFileSync('ffmpeg',['-v','error','-threads','3','-i',root+'alta-original.mp4',
  '-vf',"select='eq(n,30)+eq(n,190)+eq(n,270)'",'-fps_mode','passthrough',
  '-q:v','1','-start_number','0','-y',root+'colour-%d.jpg']);
const today=await unpack(read('public/today/town.json.gz'));
const size=[2560,1440], cell=306, stride=318, width=stride*4+28;
const layers=[];
let s=txt(20,38,'Коимбра    /    Параллакс и LiDAR',26,true);
for(const [i,t] of ['Ранний кадр','Поздний кадр','Модель в том же ракурсе','С обратной стороны'].entries())
  s+=txt(20+stride*i,75,t,17,true);

function build(id) {
  const m=today.monuments.find(v=>v.id===id);
  const kit=new MeshKit();
  faculty(kit,m,()=>0,0,today.year);
  const geometry=kit.finish(), matrix=frameOf(m.at,m.turn,m.floor);
  for(const geo of geometry.values())geo.applyMatrix4(matrix);
  return {geometry, matrix};
}
const rows=[
  ['physics','Две вытяжки и труба на скате',[10,-79,25],1,7,23],
  ['physics','Западная надстройка и парапет',[34.3,-81.4,26],1,7,24],
  ['general-library','Общая библиотека    /    Центральный конёк и боковые объёмы',[3.2,-32,22],5,7,36],
];
for(const [i,[id,label,at,early,late,span]] of rows.entries()){
  const {geometry,matrix}=build(id);
  const p=new Vector3(at[0],at[2],at[1]).applyMatrix4(matrix);
  const photos=[];
  let frame;
  for(const j of [early,late]){
    const camera=cameras[j];
    const [u,v,d]=photoCamera(camera,size,[0,0,size[0]]).project(p.x,p.z,p.y,size[0]);
    const w=Math.min(size[1],Math.round(camera[6]*span*d));
    const left=Math.round(Math.max(0,Math.min(size[0]-w,u-w/2)));
    const top=Math.round(Math.max(0,Math.min(size[1]-w,v-w/2)));
    frame=photoCamera(camera,size,[left,top,w]);
    const file=root+'colour-'+[30,190,270].indexOf(frames[j])+'.jpg';
    photos.push(await sharp(file).extract({left,top,width:w,height:w}).resize(cell).png().toBuffer());
  }
  photos.push(await viewGeometry(geometry,frame,cell),
    await viewGeometry(geometry,{centre:[p.x,p.z],level:p.y,n:[.22,-1],span,tilt:.72},cell));
  photos.forEach((input,k)=>layers.push({input,top:94+i*360,left:20+stride*k}));
  s+=txt(20,425+i*360,label+'     /     '+frames[early]+' → '+frames[late],17,true);
}
const foot=1182;
s+=txt(20,foot,'Модель с уровня улицы и сверху    /    Физика и химия, Общая библиотека',18,true);
for(const [j,id] of ['physics','general-library'].entries()){
  const {geometry}=build(id);
  const [centre,level,n,span,distance]=j?[[51,184],111,[.24,.97],104,98]:[[142,193],113,[0,1],174,148];
  for(const [k,frame] of [{centre,level,n,span,distance,tilt:Math.asin((101.65-level)/distance)},
    {centre,level,n,span,tilt:1.26}].entries()){
    layers.push({input:await viewGeometry(geometry,frame,cell),top:foot+18,left:20+(2*j+k)*stride});
  }
}
const height=foot+380;
s+=txt(20,height-20,'ed1toR / Pexels 11713467    •    Fonte: Direção-Geral do Território, Portugal 3D (CC BY 4.0)',15);
layers.push({input:svg(width,height,s),top:0,left:0});
await sharp({create:{width,height,channels:3,background:'#f7f8f5'}}).composite(layers).jpeg({quality:95}).toFile(root+'flight.jpg');
