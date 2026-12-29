// Local visual review only. No ortho pixels enter the runtime catalog.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { mean, txt, svg } from './photo-crop.mjs';
import { view } from './roof-view.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/',dir=root+'multi/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const town=json((process.env.PUB??root+'silhouette/fresh')+'/today/town.json.gz');
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const rows=json(dir+'results.json.gz').roofs;
const preview=process.argv.includes('--preview');
const choices=preview?[[1402226521,9],[1402226521,10],[1057385005,0],[453863359,2],[1908349406,0],[1965796296,2],[792157444,0],[26499880,0]]:
  json('data/roof-multi.json.gz').roofs.flatMap(([id,,,,,items])=>items.map(m=>[id,m.target]));
const size=208,stride=220,width=1126;
const minus=(p,q)=>p.map((v,i)=>v-q[i]);
const norm=p=>p.map(x=>x/Math.hypot(...p));
const prior=new Map(json(root+'silhouette/fresh/today/town.json.gz').houses.map(h=>[h.seed,h]));
const tiles=new Map();
async function photo(y,r,shift,centre,span,before,after){
  const cell=mean(r.ring).map(x=>Math.floor(x/200)*200);
  const file=root+(y===2024?'':y+'/')+cell.join('_')+'.rgb';
  if(!tiles.has(file))tiles.set(file,read(file));
  const pixels=span*10;
  const start=centre.map((v,i)=>Math.round((v+shift[i]-cell[i]+24)*10-pixels/2));
  const pos=p=>p.map((v,i)=>((v+shift[i]-cell[i]+24)*10-start[i])*size/pixels).join(',');
  const outline=(f,color)=>'<polygon points="'+f.ring.map(pos).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="1.6"/>';
  const overlay=outline(before,'#fdb44e')+(after?outline(after,'#61ffde'):'');
  return sharp(tiles.get(file),{raw:{width:2480,height:2480,channels:3}})
    .extract({left:start[0],top:start[1],width:pixels,height:pixels}).resize(size,size)
    .composite([{input:svg(size,size,overlay)}]).png().toBuffer();
}
async function sheet(items,page){
  const layers=[],height=170+items.length*267;
  let text=txt(20,40,'Коимбра    /    Сопоставление съёмок',28,true);
  const years=preview?[2018,2021,2024,2025]:[2021,2024,2025];
  const labels=preview?['DGT 2018','CMC 2021','CMC 2024','DGT 2025','Модель']:
    ['CMC 2021','CMC 2024','DGT 2025','До','После'];
  for(const [j,label] of labels.entries())
    text+=txt(20+stride*j,80,label,17,true);
  for(const [j,[id,k]] of items.entries()){
    const top=97+j*267,r=rows.find(v=>v.seed===id),m=r.items.find(v=>v.index===k);
    const h=structuredClone(houses.get(id)),cap=prior.get(id).lidar.compound.caps[k];
    const newer=m.proposal?.cap,centre=mean(cap.ring),span=cap.chimney?5:7;
    if(preview&&newer)h.lidar.compound.caps[k]=newer;
    if(!preview&&JSON.stringify(h.lidar.compound.caps[k])!==JSON.stringify(newer))throw Error('Stale '+id);
    for(const [i,y] of years.entries()){
      const left=20+stride*i;
      if(!m.views[y]){text+=txt(left+18,top+106,'Нет надёжной тени',15,false,'#617474');continue;}
      layers.push({input:await photo(y,r,m.views[y].shift,centre,span,cap,newer),left,top});
    }
    const n=norm(minus(cap.ring[0],cap.ring[1]));
    const level=cap.plane[2]+minus(centre,r.ring[0]).reduce((s,v,i)=>s+v*cap.plane[i],0)-.5;
    const frame={centre,n,span,level};
    if(!preview)layers.push({input:await view(prior.get(id),frame,size),left:20+3*stride,top});
    layers.push({input:await view(h,frame,size),left:20+4*stride,top});
    const dim=f=>[3,1].map(t=>Math.hypot(...minus(f.ring[0],f.ring[t])).toFixed(2).replace('.',',')).join(' × ');
    text+=txt(20,top+235,r.street+(preview?'   /   '+id+'   /   '+k:''),16,true);
    text+=txt(520,top+235,(cap.chimney?'Труба':cap.dormer?'Слуховое окно':'Надстройка')+'    '+dim(cap)+(newer?' → '+dim(newer):'')+' м',16);
  }
  text+=txt(20,height-45,'Оранжевый контур — прежняя модель. Бирюзовый — уточнение. Для расчёта нужны различимые тени и устойчивая привязка.',15);
  text+=txt(20,height-17,'Câmara Municipal de Coimbra, ORTOS 2021 / 2024    •    Fonte: Direção-Geral do Território (CC BY 4.0)    •    © OpenStreetMap (ODbL)',14,false,'#536562');
  layers.push({input:svg(width,height,text),top:0,left:0});
  await sharp({create:{width,height,channels:3,background:'#f7f8f5'}}).composite(layers)
    .jpeg({quality:95}).toFile(dir+(preview?'preview':'comparison')+page+'.jpg');
}
for(let j=0;j<choices.length;j+=4)await sheet(choices.slice(j,j+4),j);
