// Compare the actual monument geometry with the source camera and
// inspect it from the opposite direction and a pedestrian viewpoint.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { viewGeometry, photoCamera } from './roof-view.mjs';
import { svg, txt } from './photo-crop.mjs';
import { MeshKit,frameOf } from '../../../lib/town/build.ts';
import { unpack } from '../../../lib/town/unpack.ts';
import { faculty } from '../../../lib/town/monuments/modernBlocks.ts';
import { JERONIMO_KINDS } from '../../../lib/town/monuments/saoJeronimo.ts';

const dir='node_modules/.cache/coimbra-lidar/cmc/oblique/';
const packed=read('public/today/town.json.gz');
const original=JSON.parse(gunzipSync(packed));
const today=await unpack(packed);
const {params}=JSON.parse(read(dir+'alta-south.json'));
const {size,file}=JSON.parse(read(new URL('../data-in/oblique-alta.json',import.meta.url)));
const length=338,stride=350,width=stride*4+28;
const layers=[];
let s=txt(20,40,'Коимбра    /    Наклонная съёмка и LiDAR',28,true);

function build(id,updated) {
  const m=(updated?today:original).monuments.find(v=>v.id===id);
  const kit=new MeshKit();
  (id==='physics'?faculty:JERONIMO_KINDS.jeronimoChurch)(kit,m,()=>0,0,updated?today.year:2025);
  const geometry=kit.finish();
  for(const geo of geometry.values())geo.applyMatrix4(frameOf(m.at,m.turn,m.floor));
  return geometry;
}
const entries=[
  ['physics','Физика и химия    /    Южное крыло',[815,860,533],[110,231],124,25],
  ['physics','Физика и химия    /    Восточная надстройка',[1770,578,556],[180,218],124,30],
  ['sao-jeronimo-wards-1920','Сан-Жерониму    /    Мансарда и труба',[1664,194,336],[231,82],121,41]
];
const models=new Map();
for(const [i,t] of ['Кадр с дрона','До','После','С обратной стороны'].entries())s+=txt(20+i*stride,80,t,18,true);
for(const [i,[id,title,box,centre,level,span]] of entries.entries()){
  if(!models.has(id))models.set(id,[build(id,false),build(id,true)]);
  const [old,now]=models.get(id),frame=photoCamera(params,size,box);
  const [left,top,w]=box;
  const images=[
    await sharp(dir+file).extract({left,top,width:w,height:w}).resize(length).png().toBuffer(),
    await viewGeometry(old,frame,length),await viewGeometry(now,frame,length),
    await viewGeometry(now,{centre,level,span,n:[.2,-1],tilt:.65},length)
  ];
  images.forEach((input,j)=>layers.push({input,top:98+i*390,left:20+j*stride}));
  s+=txt(20,460+i*390,title,17,true);
}
const foot=98+3*390;
s+=txt(20,foot,'Модель с уровня улицы и вид сверху',19,true);
for(const [j,id] of ['physics','sao-jeronimo-wards-1920'].entries()){
  const [centre,level,n,span,distance]=j?[[233,80],114,[.58,.82],52,46]:[[142,193],113,[0,1],174,148];
  const geometry=models.get(id)[1];
  for(const [k,frame] of [{centre,level,n,span,distance,tilt:Math.asin(((j?104.55:101.65)-level)/distance)},
    {centre,level,n,span,tilt:1.26}].entries()){
    layers.push({input:await viewGeometry(geometry,frame,length),top:foot+18,left:20+(2*j+k)*stride});
  }
}
const height=foot+419;
s+=txt(20,height-26,'Кадр 11713467 • ed1toR / Pexels    |    Fonte: Direção-Geral do Território, Portugal 3D (CC BY 4.0)    |    Câmara Municipal de Coimbra, ORTOS 2024',15);
layers.push({input:svg(width,height,s),top:0,left:0});
await sharp({create:{width,height,channels:3,background:'#f7f8f5'}}).composite(layers).jpeg({quality:95}).toFile(dir+'comparison.jpg');
