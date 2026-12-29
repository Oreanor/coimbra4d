// Review the actual building mesh against the local municipal orthophoto.
// Perspective street views isolate the house, without other street furniture.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { mean, crop, txt, svg } from './photo-crop.mjs';
import { view } from './roof-view.mjs';

const multi=process.argv.includes('--multi');
const silhouettes=multi||process.argv.includes('--silhouettes');
const root='node_modules/.cache/coimbra-lidar/cmc/',dir=root+(multi?'multi/':silhouettes?'silhouette/':'shadow/');
const json=name=>JSON.parse(gunzipSync(read(name)));
const candidates=process.argv.includes('--candidates');
const town=json((candidates?dir+'base':process.env.PUB??dir+'fresh')+'/today/town.json.gz');
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const streets=new Map(json(root+'local/alignment.json.gz').records.map(r=>[r.seed,r.street]));
const minus=(p,q)=>p.map((v,i)=>v-q[i]);
const norm=p=>p.map(x=>x/Math.hypot(...p));
const dist=(p,q)=>Math.hypot(...minus(p,q));
const fmt=x=>x.toFixed(2).replace('.',',');
function street(h,facing){
  const centre=mean(h.outline);
  const radius=Math.max(...h.outline.map(p=>dist(p,centre)));
  const ideal=Math.max(1.2*(h.lidar.ridge-h.floor),1.6*radius,12);
  let cost=Infinity,nearest,n;
  for(const s of town.streets){
    for(let i=1;i<s.line.length;i++){
      const p=s.line[i-1],[x,z]=minus(s.line[i],p),[a,b]=minus(centre,p);
      const count=Math.ceil(Math.hypot(x,z)/3);
      for(let j=0;j<=count;j++){
        const t=j/(count||1),v=[t*x-a,t*z-b],d=Math.hypot(...v);
        if(d<=radius+3)continue;
        const score=Math.abs(d-ideal)+.6*Math.abs((x*v[0]+z*v[1])/(Math.hypot(x,z)||1))+
          (facing?2*ideal*(1-(v[0]*facing[0]+v[1]*facing[1])/d):0);
        if(score<cost){nearest=d;n=v;cost=score;}
      }
    }
  }
  const level=(h.lidar.eaves+h.floor)/2,dy=h.floor+1.65-level;
  const tilt=Math.atan2(dy,nearest),distance=Math.hypot(dy,nearest);
  const [u,v]=norm(n),co=Math.cos(tilt),si=Math.sin(tilt);
  let span=0;
  for(const p of h.outline){
    const [x,z]=minus(p,centre),d=u*x+v*z;
    for(const y of [h.floor-level,h.lidar.ridge-level]){
      const factor=distance/(distance-co*d-si*y);
      span=Math.max(span,factor*Math.max(Math.abs(v*x-u*z),Math.abs(si*d-co*y)));
    }
  }
  return {centre,n,level,tilt,distance,span:span*2.18};
}

async function sheet(rows,name,review){
  const size=review?201:283,cols=review?5:3,gap=15,pad=23,stride=size+gap;
  const width=pad*2+stride*cols-gap,height=117+rows.length*(size+59)+61;
  const layers=[];
  let s=txt(pad,42,silhouettes?'Коимбра    /    Форма по силуэту тени':'Коимбра    /    Высота по тени',29,true);
  const headings=review?['Ортофото','До','После','Обратный вид','С улицы']:['Ортофото и тень','До','После'];
  for(const [i,t] of headings.entries())s+=txt(pad+i*stride,82,t,18,true);
  for(const [j,[id,ring,base,model,shift,items]] of rows.entries()){
    const top=97+j*(size+59),h=houses.get(id);
    if(!(multi?h?.lidar?.multiShadow:silhouettes?h?.lidar?.silhouette:h?.lidar?.shadow))throw Error('Missing surveyed roof '+id);
    const caps=items.map(f=>model.caps[f.target]),c=caps[0];
    const centre=mean(caps.flatMap(c=>c.ring));
    const n=norm(minus(c.ring[0],c.ring[1]));
    const span=Math.max(c.dormer?8:6,Math.ceil(2.9*Math.max(...caps.flatMap(c=>c.ring.map(p=>dist(p,centre))))));
    const frame={centre,n,span,level:c.plane[2]-.52};
    const ortho=await crop(ring,shift,caps,centre,span,size,silhouettes?[]:items.map(f=>f.line));
    const views=[ortho,await view({...h,lidar:base},frame,size),await view(h,frame,size)];
    if(review)views.push(await view(h,{...frame,n:n.map(x=>-x),tilt:.56},size),await view(h,street(h,multi?n:null),size));
    for(const [i,input] of views.entries())layers.push({input,top,left:pad+i*stride});
    const heights=caps.map(c=>{
      const [x,z]=minus(mean(c.ring),ring[0]);
      const value=([a,b,y])=>a*x+b*z+y;
      const roof=Math.max(...model.groups.map(g=>Math.min(...g.map(k=>value(model.slopes[k])))));
      return fmt(value(c.plane)-roof);
    });
    const kind=c.dormer?'Слуховое окно':c.chimney?(caps.length>1?'Трубы':'Труба'):(caps.length>1?'Надстройки':'Надстройка');
    const label=silhouettes?('Дом '+id+'    ·    '+items.length+' изм.    ·    '+items.map(f=>fmt(multi?f.views[2024].after:f.after)).join(' / ')):
      kind+'    ·    '+heights.join(' / ')+' м над скатом'+(review?'    ·    '+id:'');
    s+=txt(pad,top+size+26,streets.get(id),15,true)+txt(pad+Math.max(300,stride),top+size+26,label,16);
    s+='<path d="M'+pad+' '+(top+size+42)+' h'+(width-2*pad)+'" stroke="#d4dcd7"/>';
  }
  s+=txt(pad,height-50,silhouettes?'Под моделями указана доля совпадения расчётной и наблюдаемой тени по площади.':
    'Зелёная линия показывает длину тени. Высота в центре детали учитывает уклон кровли и данные LiDAR.',15);
  s+=txt(pad,height-20,'Câmara Municipal de Coimbra, ORTOS 2024    •    DGT, Portugal 3D (CC BY 4.0)    •    © OpenStreetMap (ODbL)',14,false,'#536562');
  layers.push({input:svg(width,height,s),left:0,top:0});
  await sharp({create:{width,height,channels:3,background:'#f7f8f5'}})
    .composite(layers).jpeg({quality:93}).toFile(dir+name+'.jpg');
}

async function proposals(){
  const all=json(dir+'proposals.json.gz').roofs.flatMap(r=>r.items.map((f,i)=>({r,f,i})));
  for(let page=0;page<all.length;page+=16){
    const layers=[];
    for(const [j,{r,f,i}] of all.slice(page,page+16).entries()){
      const top=Math.floor(j/4)*270,left=j%4*240;
      const {cap,measurement:m}=f;
      const img=await crop(r.ring,r.shift,[cap],mean(cap.ring),7,228,[m.line]);
      layers.push({input:img,left,top});
      const s=txt(0,16,r.seed+' / '+i+'     LiDAR  '+f.hits,14,true)+
        txt(0,34,'Тень '+fmt(m.length)+' м    Высота '+fmt(m.height)+' м',14);
      layers.push({input:svg(235,42,s),left,top:top+228});
    }
    await sharp({create:{width:960,height:Math.ceil(layers.length/8)*270,channels:3,background:'#f7f8f5'}})
      .composite(layers).jpeg({quality:92}).toFile(dir+'candidates'+page+'.jpg');
  }
}

if(silhouettes){
  const {roofs}=json(multi?'data/roof-multi.json.gz':'data/roof-silhouettes.json.gz');
  for(let i=0;i<roofs.length;i+=5)await sheet(roofs.slice(i,i+5),'review'+i,true);
}
else if(candidates)await proposals();
else{
  const {roofs}=json('data/roof-shadows.json.gz');
  await sheet([1273977391,264768801,1731631814].map(id=>roofs.find(r=>r[0]===id)),'comparison',false);
  if(process.argv.includes('--review')){
    for(let i=0;i<roofs.length;i+=5)await sheet(roofs.slice(i,i+5),'review'+i,true);
  }
}
