// The municipal imagery and the comparison stay in the local analysis cache.
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import sharp from 'sharp';
import {view} from './roof-view.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const path=process.env.PUB??'public';
const town=json(path+'/today/town.json.gz');
const {base,records}=json(root+'local/alignment.json.gz');
const prior=new Map(json('data/roof-local.json.gz').roofs.map(([id,,old])=>[id,old]));
const mean=ring=>[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
const norm=p=>p.map(x=>x/Math.hypot(...p));
const size=310,width=1020,height=934;
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
const txt=(x,y,s,px,bold=false,color='#193a39')=>'<text x="'+x+'" y="'+y+'" font-size="'+px+'" fill="'+color+'" font-family="Arial, sans-serif" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>';
const layers=[];
let s=txt(26,46,'Коимбра    /    Совмещение по каждой крыше',32,true);
for(const [i,t] of ['Ортофото  ·  10 см','Прежняя модель','После уточнения'].entries())s+=txt(26+i*329,90,t,21,true);
for(const [j,id] of [1402226521,383462350].entries()){
  const h=town.houses.find(h=>h.seed===id), obs=records.find(r=>r.seed===id);
  if(!h?.lidar?.registered)throw Error('Missing local roof '+id);
  const old={...h,lidar:prior.get(id)};
  const list=h.lidar.compound.caps, group=list.filter(c=>c.gable);
  const focus=group.length?group[Math.floor(group.length/4)]:list.at(-1);
  const r=focus.ring,centre=mean(r),n=norm(r[0].map((x,i)=>x-r[1][i]));
  const [a,b,y]=focus.plane,level=y+a*(centre[0]-h.outline[0][0])+b*(centre[1]-h.outline[0][1])-.64;
  const span=j===0?16:9, f={centre,n,level,span};
  const cell=mean(h.outline).map(x=>Math.floor(x/200)*200);
  const pixels=span*10;
  const start=centre.map((v,i)=>Math.round((v+obs.shift[i]-cell[i]+24)*10-pixels/2));
  function trace(shift,colour,dash){
    const pos=p=>p.map((x,i)=>((x+shift[i]-cell[i]+24)*10-start[i])*size/pixels).join(',');
    return list.map(c=>{
      const points=c.gable?[mean([c.ring[0],c.ring[3]]),mean([c.ring[1],c.ring[2]])]:[...c.ring,c.ring[0]];
      return '<polyline points="'+points.map(pos).join(' ')+'" fill="none" stroke="'+colour+'" stroke-width="1.7" '+dash+'/>';
    }).join('');
  }
  const lines=trace(base,'#ffe87d','stroke-dasharray="4,3"')+trace(obs.shift,'#55f6ff','');
  const photo=await sharp(root+cell.join('_')+'.jpg').extract({left:start[0],top:start[1],width:pixels,height:pixels}).resize(size,size)
    .composite([{input:svg(size,size,lines)}]).png().toBuffer();
  const top=108+j*376;
  for(const [k,input] of [photo,await view(old,f,size),await view(h,f,size)].entries())
    layers.push({top,left:26+k*329,input});
  const street=obs.street;
  s+=txt(26,top+340,street,20,true)+txt(260,top+340,j?'Надстройка с вероятным окном. Форма рамы условная.':'Фрагмент двух рядов. У каждого из 12 выступов свой конёк.',18);
  s+='<path d="M26 '+(top+357)+' h968" stroke="#d4dcd7"/>';
}
s+=txt(26,880,'Жёлтый пунктир показывает общую привязку, голубая линия — локальную. В каждой паре видов камера одна.',17);
s+=txt(26,913,'Câmara Municipal de Coimbra, ORTOS 2024    •    DGT, Portugal 3D (CC BY 4.0)    •    © OpenStreetMap (ODbL)',15,false,'#536562');
layers.push({left:0,top:0,input:svg(width,height,s)});
await sharp({create:{width,height,channels:3,background:'#f7f8f5'}})
  .composite(layers).png().toFile(root+'local/comparison.png');
