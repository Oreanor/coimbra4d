// A diagnostic sheet from the actual level-1 meshes. Both renders of a
// building share the same camera, scale, illumination and material palette.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { withLidar } from '../../../scripts/town/lidar.mjs';
import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../lib/town/houses.ts';
import { PALETTE } from '../../../lib/town/palette.ts';

const town = JSON.parse(gunzipSync(readFileSync((process.env.PUB ?? 'public')+'/today/town.json.gz')));
const delta = id => {
  const [a,b] = town.houses.find(o=>o.seed===id).lidar.parts;
  return Math.abs(a.eaves-b.eaves).toFixed(1).replace('.',',');
};
const width = 1260, height = 1056, layers = [];
const svg = (w,h,body) => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>');
const text = (x,y,s,size=19,bold=false,color='#173e39') =>
  '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-family="Arial, sans-serif" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>';
const label = (x,y,body) => layers.push({left:x,top:y,input:body});
const side = 244;
async function ortho(h) {
  const xx = h.outline.map(p=>p[0]), zz = h.outline.map(p=>p[1]);
  const west = Math.min(...xx), north = Math.min(...zz);
  const w = Math.max(...xx)-west, l = Math.max(...zz)-north, d = Math.ceil(Math.max(w,l))+10;
  const x = Math.floor(west+(w-d)/2), z = Math.floor(north+(l-d)/2);
  const tiles = [];
  for (let i=Math.floor(x/925); i*925<x+d; i++) for (let j=Math.floor(z/925); j*925<z+d; j++) {
    const u=i*925,v=j*925,a=Math.max(u,x),b=Math.max(v,z);
    const input=await sharp('sites/coimbra-timeline/library/today26-dgt-ortos/2025-'+(i+2)+(j+2)+'.img')
      .extract({left:(a-u)*2,top:(b-v)*2,width:(Math.min(u+925,x+d)-a)*2,height:(Math.min(v+925,z+d)-b)*2})
      .png().toBuffer();
    tiles.push({left:2*(a-x),top:2*(b-z),input});
  }
  const rings=h.courts?.rings ?? h.lidar.parts.map(w=>w.ring);
  const marks=rings.map(r=>'<polygon points="'+r.map(([a,b])=>[(a-x)*side/d,(b-z)*side/d].join(',')).join(' ')+'" fill="none" stroke="#52f3ff" stroke-width="1.7"/>').join('');
  const photo=await sharp({create:{width:d*2,height:d*2,channels:3,background:'#fff'}}).composite(tiles).png().toBuffer();
  return sharp(photo).resize(side,side).composite([{input:svg(side,side,marks)}]).png().toBuffer();
}

function mesh(h, az, tilt) {
  const kit = new MeshKit();
  buildHouse(kit,h,2026,1);
  const s=Math.sin(az),c=Math.cos(az),a=Math.sin(tilt),b=Math.cos(tilt);
  const project=(x,y,z)=>[x*c-z*s,(x*s+z*c)*a-y*b,(x*s+z*c)*b+y*a];
  const triangles=[];
  for(const [name,geo] of kit.finish()){
    const p=geo.getAttribute('position'), n=geo.getAttribute('normal');
    const base=Number.parseInt((PALETTE[name]??'#c4b391').slice(1),16);
    for(let i=0;i<p.count;i+=3){
      const [u,v,w]=project(n.getX(i),n.getY(i),n.getZ(i));
      if(w<=0)continue;
      const light=.63+.46*Math.max(0, .51*u-.62*v+.52*w);
      const rgb=[16,8,0].map(k=>Math.min(255,Math.round(((base>>k)&255)*light)));
      const points=[i,i+1,i+2].map(j=>project(p.getX(j),p.getY(j),p.getZ(j)));
      triangles.push({points,rgb});
    }
  }
  return triangles;
}

// A small orthographic depth buffer makes rear walls and the bottoms of
// narrow shafts visible only through actual gaps in the roof.
async function render(triangles,bounds) {
  const size=side*3, depth=new Float32Array(size*size).fill(-Infinity);
  const buf=Buffer.alloc(size*size*4);
  const {cx,cy,scale}=bounds;
  for(const {points,rgb} of triangles){
    const p=points.map(([x,y,d])=>[(x-cx)*scale+size/2,(y-cy)*scale+size/2,d]);
    const [[x,y,z],[u,v,w],[r,s,t]]=p, det=(u-x)*(s-y)-(v-y)*(r-x);
    if(Math.abs(det)<.00001)continue;
    for(let j=Math.ceil(Math.min(y,v,s));j<=Math.max(y,v,s);j++)for(let i=Math.ceil(Math.min(x,u,r));i<=Math.max(x,u,r);i++){
      const a=((i-x)*(s-y)-(j-y)*(r-x))/det, b=((j-y)*(u-x)-(i-x)*(v-y))/det;
      if(a<0 || b<0 || a+b>1)continue;
      const d=z+(w-z)*a+(t-z)*b,k=j*size+i;
      if(depth[k]>d)continue;
      depth[k]=d;
      buf.set(rgb,4*k);buf[4*k+3]=255;
    }
  }
  return sharp(buf,{raw:{width:size,height:size,channels:4}}).resize(side,side).png().toBuffer();
}

let words=text(32,52,'Коимбра    /    Как изменились крыши',36,true);
words+=text(32,104,'Ортофото 2025',21,true)+text(315,104,'Прежняя модель',21,true)+text(600,104,'С разбиением',21,true);
const examples=[
  [1650914315, -2.94, .64, 'Два крыла', 'Перепад карнизов — '+delta(1650914315)+' м.', 'Оба крыла получили отдельные', 'крыши по высоте съёмки.'],
  [1678914604, -2.54, .57, 'Низкая пристройка', 'Перепад карнизов — '+delta(1678914604)+' м.', 'Теперь над низкой частью', 'остаётся свободное пространство.'],
  [173541035, -.6, 1.43, 'Два двора-колодца', 'Внутри одного контура видна земля', 'на 14 м ниже поверхности крыши.', 'В модели появились два проёма.']
];
for(const [row,[id,az,tilt,title,...lines]] of examples.entries()){
  const h=town.houses.find(o=>o.seed===id);
  const {lidar,courts,...prior}=h;
  prior.floors=lidar?.previous??h.floors;
  withLidar({year:2026,houses:[prior]});
  const meshes=[prior,h].map(o=>mesh(o,az,tilt));
  const points=meshes.flat().flatMap(t=>t.points);
  const extent=k=>[Math.min(...points.map(p=>p[k])),Math.max(...points.map(p=>p[k]))];
  const [x0,x1]=extent(0),[y0,y1]=extent(1);
  const bounds={cx:(x0+x1)/2,cy:(y0+y1)/2,scale:side*2.88/Math.max(x1-x0,y1-y0)};
  const top=128+row*282;
  label(32,top,await ortho(h));
  for (let i=0;i<2;i++)label(306+i*278,top,await render(meshes[i],bounds));
  words+=text(863,top+66,title,25,true);
  lines.forEach((s,i)=>{words+=text(863,top+112+31*i,s,19);});
  words+='<path d="M32 '+(top+261)+' h1196" stroke="#d3dbd4"/>';
}
words+=text(32,1000,'Голубые линии показывают границы новых объёмов и дворов. В каждой паре моделей ракурс и масштаб совпадают.',18);
words+=text(32,1030,'DGT, Portugal 3D 2024 и ортофото 2025 (CC BY 4.0)    •    Контуры © участники OpenStreetMap (ODbL)',16,false,'#48605d');
label(0,0,svg(width,height,words));
await sharp({create:{width,height,channels:3,background:'#f7f8f5'}}).composite(layers).png()
  .toFile('sites/coimbra-timeline/review/volumes.png');
