// Compare the two real image grids and the actual mesh with matching frames.
// The result stays in the local review cache along with the municipal tiles.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { view } from './roof-view.mjs';

const cache='node_modules/.cache/coimbra-lidar/';
const json=path=>JSON.parse(gunzipSync(read(path)));
const town=json((process.env.PUB??'public')+'/today/town.json.gz');
const {shift,roofs}=json('data/roof-cmc.json.gz');
const original=new Map(roofs.map(([id,,base])=>[id,base]));
const oldShift=json('data/roof-ortho.json.gz').shift;
const size=234;
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
const txt=(x,y,s,px,bold=false,color='#193a39')=>'<text x="'+x+'" y="'+y+'" font-size="'+px+'" fill="'+color+'" font-family="Arial, sans-serif" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>';
const mean=ring=>[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
const plus=(p,q)=>[p[0]+q[0],p[1]+q[1]];
const diff=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const norm=p=>p.map(x=>x/Math.hypot(...p));

function frame(h) {
  const ring=h.outline, roof=h.lidar;
  if (roof.parapets) {
    const [i,a,b,s,alt]=roof.parapets[0];
    const p=ring[i],q=ring[(i+1)%ring.length], [u,v]=norm(diff(q,p));
    const edges=[a,b].map(t=>[p[0]+u*t+v*s,p[1]+v*t-u*s]);
    return {centre:mean(edges),n:[v,-u],span:14,edges,level:roof.eaves,measure:'Длина '+m(b-a)+' м  ·  высота '+m(alt-roof.eaves)+' м'};
  }
  const cap=roof.compound.caps.at(-1), r=cap.ring;
  const windows=roof.compound.caps.filter(c=>c.dormer);
  if(windows.length>1){
    const centre=mean(windows.flatMap(c=>c.ring));
    const paths=windows.map(c=>[...c.ring,c.ring[0]]);
    const level=windows.reduce((sum,c)=>{
      const [x,z]=diff(mean(c.ring),ring[0]),[a,b,y]=c.plane;
      return sum+y+a*x+b*z;
    },0)/windows.length-.55;
    const widths=windows.map(c=>Math.hypot(...diff(c.ring[3],c.ring[0])));
    return {centre,n:norm(diff(r[0],r[1])),span:10,paths,level,measure:'Ширина '+m(Math.min(...widths))+'–'+m(Math.max(...widths))+' м'};
  }
  const centre=mean(r);
  const [a,b,y]=cap.plane, [x,z]=diff(centre,ring[0]);
  const measure=m(Math.hypot(...diff(r[3],r[0])))+' × '+m(Math.hypot(...diff(r[1],r[0])))+' м в плане';
  return {centre,n:norm(diff(r[0],r[1])),span:cap.chimney?6:9,edges:[...r,r[0]],level:y+a*x+b*z-.62,measure};
}
const m=x=>x.toFixed(1).replace('.',',');
async function fine(h,{centre,span,edges,paths=[edges]}){
  const cell=mean(h.outline).map(x=>Math.floor(x/200)*200);
  const width=span*10;
  const start=centre.map((x,j)=>Math.round((x+shift[j]-cell[j]+24)*10-width/2));
  const pos=p=>p.map((x,j)=>((x+shift[j]-cell[j]+24)*10-start[j])*size/width).join(',');
  const marks=paths.map(line=>'<polyline points="'+line.map(pos).join(' ')+'" fill="none" stroke="#52faff" stroke-width="1.8"/>').join('');
  return sharp(cache+'cmc/'+cell.join('_')+'.jpg')
    .extract({left:start[0],top:start[1],width,height:width}).resize(size,size)
    .composite([{input:svg(size,size,marks)}]).png().toBuffer();
}
async function coarse({centre,span}){
  const length=span*2;
  const [x,z]=plus(centre,oldShift).map(v=>Math.floor((v+1850)*2-length/2));
  const rgb=Buffer.alloc(length*length*3);
  for(let i=Math.floor(x/1850);i*1850<x+length;i++)for(let j=Math.floor(z/1850);j*1850<z+length;j++) {
    const data=read(cache+'ortho/2025-'+i+j+'.rgb'), u=i*1850,v=j*1850;
    const a=Math.max(x,u), b=Math.min(x+length,u+1850);
    for(let k=Math.max(z,v);k<Math.min(z+length,v+1850);k++) {
      const start=((k-v)*1850+a-u)*3;
      data.copy(rgb,((k-z)*length+a-x)*3,start,start+3*(b-a));
    }
  }

  return sharp(rgb,{raw:{width:length,height:length,channels:3}}).resize(size,size).png().toBuffer();
}

const examples=[
  [1553189604,'Вероятная труба','Светлый оголовок и тень видны рядом с коньком.'],
  [460472677,'Слуховые окна','Измерены три выступа. Остекление предположительное.'],
  [24233363,'Парапет','На краю плоской крыши видна приподнятая стенка.']
];
const width=1040,height=1022,layers=[];
let s=txt(28,47,'Коимбра    /    Детали крыш по ортофото и LiDAR',31,true);
for(const [i,t] of ['DGT  2025   ·   50 см','CMC  2024   ·   10 см','Прежняя модель','После уточнения'].entries())
  s+=txt(28+i*250,91,t,20,true);
for(const [i,[id,title,hint]] of examples.entries()) {
  const h=town.houses.find(h=>h.seed===id && h.lidar?.cmc);
  if (!h) throw Error('Missing municipal update '+id);
  const old={...h,lidar:original.get(id)}, f=frame(h);
  const top=108+i*286;
  for(const [j,input] of [await coarse(f),await fine(h,f),await view(old,f,size),await view(h,f,size)].entries())
    layers.push({top,left:28+250*j,input});
  s+=txt(28,top+261,title,19,true)+txt(260,top+261,hint,16);
  s+='<g text-anchor="end">'+txt(1012,top+261,f.measure,16,true,'#417570')+'</g>';
  s+='<path d="M28 '+(top+274)+' h984" stroke="#d4dcd7"/>';
}
s+=txt(28,978,'Голубым показаны границы модели. Пары снимков и пары видов в каждой строке даны в одном масштабе.',16);
s+=txt(28,1005,'Câmara Municipal de Coimbra, ORTOS 2024    •    DGT, Portugal 3D и ортофото (CC BY 4.0)    •    © OpenStreetMap (ODbL)',15,false,'#536562');
layers.push({left:0,top:0,input:svg(width,height,s)});
await sharp({create:{width,height,channels:3,background:'#f7f8f5'}})
  .composite(layers).png().toFile(cache+'cmc/comparison.png');
