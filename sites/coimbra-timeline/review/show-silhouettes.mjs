import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { crop, mean, svg, txt } from './photo-crop.mjs';
import { view } from './roof-view.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/',dir=root+'silhouette/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const proposals=json(dir+'proposals.json.gz');
const names=new Map(json(root+'local/alignment.json.gz').records.map(r=>[r.seed,r.street]));
const entries=proposals.flatMap(r=>r.items.map((f,i)=>({r,f,i})));
const fmt=x=>x.toFixed(2).replace('.',',');
const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const dimension=(c,f)=>length(c.ring[0],c.ring[f.mode==='width'?3:1]);

async function pair(r,f,size){
  const before=r.prior.compound.caps[f.index];
  const centre=mean([...before.ring,...f.shadow]),span=f.cap.dormer?6:5;
  return Promise.all([[before,f.old,'#ffb665'],[f.cap,f.shadow,'#acff75']].map(([cap,points,colour])=>
    crop(r.ring,r.shift,[cap],centre,span,size,[],[{points,colour}])));
}
async function candidates(){
  for(let page=0;page<entries.length;page+=12){
    const layers=[];
    for(const [j,{r,f,i}] of entries.slice(page,page+12).entries()){
      const left=j%3*395,top=Math.floor(j/3)*241;
      const [a,b]=await pair(r,f,188);
      layers.push({input:a,left,top},{input:b,left:left+190,top});
      const old=r.prior.compound.caps[f.index];
      const label=txt(0,18,r.seed+' / '+i+'     '+f.mode+'    '+fmt(dimension(old,f))+' → '+fmt(dimension(f.cap,f)),15,true)+
        txt(0,39,'IoU    '+fmt(f.before)+' → '+fmt(f.after)+'     LiDAR    '+f.hits,15);
      layers.push({input:svg(386,50,label),left,top:top+188});
    }
    await sharp({create:{width:1185,height:241*Math.ceil(layers.length/9),channels:3,background:'#f7f8f5'}})
      .composite(layers).jpeg({quality:93}).toFile(dir+'pairs'+page+'.jpg');
  }
}
async function comparison(){
  const {roofs}=json('data/roof-silhouettes.json.gz');
  const houses=new Map(json((process.env.PUB??dir+'fresh')+'/today/town.json.gz').houses.map(h=>[h.seed,h]));
  const width=1152,height=1180,size=264,layers=[];
  let s=txt(24,43,'Коимбра    /    Форма по силуэту тени',30,true);
  for(const [j,label] of ['Прежняя тень','Уточнённая тень','Модель до','Модель после'].entries())
    s+=txt(24+280*j,86,label,18,true);
  for(const [j,[id,label]] of [[1377117152,'Труба'],[264768801,'Надстройка'],[345193071,'Слуховое окно']].entries()){
    const r=proposals.find(v=>v.seed===id);
    const [,ring,base,model,,items]=roofs.find(v=>v[0]===id);
    const f=r.items.find(v=>v.index===items[0].target);
    const h=houses.get(id),c=model.caps[f.index],old=base.compound.caps[f.index];
    if(!h.lidar?.silhouette)throw Error('Missing reviewed house '+id);
    const top=103+j*330;
    const frame={centre:mean(c.ring),level:c.plane[2]-.5,span:c.dormer?5:3.8,
      n:c.ring[0].map((x,i)=>x-c.ring[1][i])};
    const views=[...await pair(r,f,size),await view({...h,lidar:base},frame,size),await view(h,frame,size)];
    for(const [i,input] of views.entries())layers.push({input,top,left:24+280*i});
    s+=txt(24,top+294,names.get(id),17,true)+txt(304,top+294,label+'    ·    глубина '+fmt(dimension(old,f))+' → '+fmt(dimension(c,f))+' м',17)+
      txt(814,top+294,'Совпадение    '+Math.round(f.before*100)+'% → '+Math.round(f.after*100)+'%',16,true);
    s+='<path d="M24 '+(top+313)+' h1104" stroke="#d4dcd7"/>';
  }
  s+=txt(24,height-58,'Оранжевая и зелёная линии показывают расчётную тень. Проценты отражают совпадение по площади с тенью на снимке.',16);
  s+=txt(24,height-25,'Câmara Municipal de Coimbra, ORTOS 2024    •    DGT, Portugal 3D (CC BY 4.0)    •    © OpenStreetMap (ODbL)',15,false,'#536562');
  layers.push({input:svg(width,height,s),left:0,top:0});
  await sharp({create:{width,height,channels:3,background:'#f7f8f5'}})
    .composite(layers).jpeg({quality:95}).toFile(dir+'comparison.jpg');
}
if(process.argv.includes('--review'))await candidates();
else await comparison();
