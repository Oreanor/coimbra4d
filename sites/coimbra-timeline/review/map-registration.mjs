// Local road names, outlines and registration quality, no orthophoto pixels.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const json=f=>JSON.parse(gunzipSync(read(f)));
const {records}=json('node_modules/.cache/coimbra-lidar/cmc/local/alignment.json.gz');
const selected=new Set(json('data/roof-local.json.gz').roofs.map(r=>r[0]));
const width=1100,height=875;
const colour=['#cbd4d2','#459da1','#145966','#d2551c'];
const text=(x,y,v,s=16,bold=false)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-family="Arial" fill="#16383c" font-weight="'+(bold?'bold':'normal')+'">'+v+'</text>';
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><rect width="100%" height="100%" fill="#fafaf6"/>';
svg+=text(26,46,'Коимбра    /    Привязка ортофото к крышам',32,true);
const labels=['Общая поправка','По одной оси','По двум осям','Изменённая крыша'];
const counts=labels.map((_,j)=>j===3?selected.size:records.filter(r=>(r.rank??0)===j).length);
for (const [j,label] of labels.entries()){
  const x=[26,325,575,818][j];
  svg+='<rect x="'+x+'" y="73" width="17" height="17" rx="3" fill="'+colour[j]+'"/>'+text(x+25,88,label+'   '+counts[j],17,true);
}
function panel(left,top,w,h,regions,title){
  const poly=regions.flatMap(r=>r.ring);
  const x=poly.map(p=>p[0]),z=poly.map(p=>p[1]);
  const x0=Math.min(...x),z0=Math.min(...z);
  const scale=Math.min((w-24)/(Math.max(...x)-x0),(h-55)/(Math.max(...z)-z0));
  const xy=([u,v])=>[left+12+(u-x0)*scale,top+42+(v-z0)*scale];
  let s='<rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" rx="8" fill="#f1f3ef"/>'+text(left+15,top+27,title,18,true);
  for(const r of regions){
    const c=colour[selected.has(r.seed)?3:r.rank??0];
    s+='<polygon points="'+r.ring.map(p=>xy(p).join(',')).join(' ')+'" fill="'+c+'" stroke="white" stroke-width=".55"/>';
  }
  for(const r of regions.filter(r=>selected.has(r.seed))){
    const [u,v]=xy([0,1].map(i=>r.ring.reduce((a,p)=>a+p[i],0)/r.ring.length));
    s+='<circle cx="'+u+'" cy="'+v+'" r="13" fill="none" stroke="#d2551c" stroke-width="1.5"/>';
  }
  return s;
}
const west=r=>r.ring.reduce((s,p)=>s+p[0],0)/r.ring.length< -380 && r.ring.reduce((s,p)=>s+p[1],0)/r.ring.length>250;
svg+=panel(26,117,675,685,records.filter(r=>!west(r)),'Центр и прилегающие улицы');
svg+=panel(718,117,358,510,records.filter(west),'Санта-Клара');
svg+=text(734,674,'Как читать карту',19,true)+text(734,710,'Чем темнее цвет, тем больше',17)+text(734,735,'направлений удалось уточнить.',17);
svg+=text(734,770,'Рамки карты в разных масштабах.',16);
svg+=text(26,836,'Все '+records.length+' контуров из списка центра. Оранжевые отметки входят в число домов первых трёх групп.',16);
svg+=text(26,860,'Контуры © участники OpenStreetMap (ODbL)   •   DGT, Portugal 3D (CC BY 4.0)   •   CMC, ORTOS 2024',14)+'</svg>';
await sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL('./registration.png',import.meta.url)));
