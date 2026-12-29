// Visual audit of actual roof meshes. Use the same half-metre DGT pixels
// and the same registration as the detector, without a web map dependency.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { view } from './roof-view.mjs';
import { seams } from '../../../scripts/town/compound.mjs';
import { withLidar } from '../../../scripts/town/lidar.mjs';
import { groundOf } from '../../../scripts/town/ground.mjs';
const folder=(process.env.PUB??'public')+'/today';
const cache='node_modules/.cache/coimbra-lidar/';
const json=path=>JSON.parse(gunzipSync(read(path)));
const town=json(folder+'/town.json.gz'), {shift,roofs}=json('data/roof-ortho.json.gz');
const rows=new Map(roofs.map(([id,,base])=>[id,base]));
// Reproduce this comparison at the DGT stage, before municipal review.
const originals=new Map(json('data/roof-cmc.json.gz').roofs.map(([id,,base])=>[id,base]));
const houses=town.houses.filter(h=>h.lidar?.compound?.photo)
  .map(h=>h.lidar.cmc ? {...h,lidar:originals.get(h.seed)} : h);
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
const txt=(x,y,s,px,bold=false,color='#193a39')=>'<text x="'+x+'" y="'+y+'" font-size="'+px+'" fill="'+color+'" font-family="Arial, sans-serif" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>';
const mean=ring=>[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
const plus=(p,q)=>[p[0]+q[0],p[1]+q[1]];
const diff=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const norm=p=>p.map(x=>x/Math.hypot(...p));
const size=270;
function detail(h) {
  const m=h.lidar.compound, original=rows.get(h.seed);
  const added=m.caps?.slice(original.caps?.length??0)??[];
  const line=seams(h.outline,m).filter(v=>v.kind==='mansard'&&v.j>=original.slopes.length).sort((a,b)=>b.length-a.length)[0];
  const ring=added[0]?.ring;
  const centre=ring?mean(ring):line?mean([line.p,line.q]):mean(h.outline);
  const n=ring?norm(diff(ring[0],ring[1])):norm(m.slopes.at(-1).slice(0,2).map(x=>-x));
  return {added,line,centre,n};
}

async function photo(h,l) {
  const {centre,added,line}=detail(h);
  const length=l*2;
  const [x,z]=plus(centre,shift).map(v=>Math.floor((v+1850)*2-length/2));
  const rgb=Buffer.alloc(length*length*3);
  for(let i=Math.floor(x/1850);i*1850<x+length;i++)for(let j=Math.floor(z/1850);j*1850<z+length;j++) {
    const data=read(cache+'ortho/2025-'+i+j+'.rgb'), u=i*1850,v=j*1850;
    const a=Math.max(x,u), b=Math.min(x+length,u+1850);
    for(let k=Math.max(z,v);k<Math.min(z+length,v+1850);k++) {
      const start=((k-v)*1850+a-u)*3;
      data.copy(rgb,((k-z)*length+a-x)*3,start,start+3*(b-a));
    }
  }
  const pos=p=>plus(p,shift).map((v,i)=>((v+1850)*2-[x,z][i])*size/length).join(',');
  const outline=(ring,color,w)=>'<polygon points="'+ring.map(pos).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>';
  let marks=outline(h.outline,'#e2ffff',1.25);
  for(const cap of added) marks+=outline(cap.ring,'#74f6ff',2.2);
  if(line) marks+='<polyline points="'+pos(line.p)+' '+pos(line.q)+'" fill="none" stroke="#74f6ff" stroke-width="2.5"/>';
  return sharp(rgb,{raw:{width:length,height:length,channels:3}}).resize(size,size)
    .composite([{input:svg(size,size,marks)}]).png().toBuffer();
}

async function atlas() {
  const layers=[];
  for(const [i,h] of houses.entries()) {
    const {added,line}=detail(h);
    const top=Math.floor(i/4)*314,left=(i%4)*287;
    layers.push({top,left,input:await photo(h,14)});
    const name=added[0]?.dormer?'window':added.length?'cap':'break';
    layers.push({top:top+size,left,input:svg(size,40,txt(6,24,h.seed+'  '+name,17))});
    console.log(h.seed,JSON.stringify(added),line?.length);
  }
  await sharp({create:{width:1148,height:314*Math.ceil(houses.length/4),channels:3,background:'#f7f8f5'}})
    .composite(layers).png().toFile(cache+'photo-audit.png');
}

if (process.argv.includes('--atlas')) await atlas();


async function compare(){
  const examples=[
    [228383119,'Мансардный скат',['По линии на снимке уточнено','место перехода к более','крутому нижнему скату.']],
    [1071857698,'Вероятное окно',['У выступа высокая передняя','стенка. Проём и рама','показаны предположительно.']],
    [179391595,'Надстройка',['Над черепицей выделяется','небольшая площадка','с собственным уклоном.']]
  ];
  const ground=await groundOf(folder+'/dem/14');
  const width=1230,height=1115,layers=[];
  let s=txt(28,48,'Коимбра    /    Детали крыш по LiDAR и ортофото',33,true);
  for(const [i,t] of ['Ортофото DGT 2025','Прежняя модель','После уточнения'].entries())
    s+=txt(28+i*292,99,t,21,true);
  for(const [i,[id,title,lines]] of examples.entries()) {
    const h=houses.find(h=>h.seed===id);
    if (!h) throw Error('Missing roof '+id);
    const {lidar,...old}=h;
    old.floors=lidar.previous??h.floors;
    withLidar({year:2026,houses:[old]},ground,true,true,false);
    const f=detail(h), model=lidar.compound;
    const elevation=([a,b,y])=>y+a*(f.centre[0]-h.outline[0][0])+b*(f.centre[1]-h.outline[0][1]);
    const y=Math.max(...model.groups.map(g=>Math.min(...g.map(k=>elevation(model.slopes[k])))));
    f.level=f.added.length?(y+elevation(f.added[0].plane))/2:y;
    f.span=f.line?14:10;
    const top=117+i*301, left=904;
    for(const [j,input] of [await photo(h,f.span),await view(old,f),await view(h,f)].entries())
      layers.push({top,left:28+292*j,input});
    s+=txt(left,top+58,title,23,true);
    for(const [j,line] of lines.entries())s+=txt(left,top+103+27*j,line,19);
    const m=x=>x.toFixed(1).replace('.',',');
    let measure;
    if(f.line) {
      const angle=k=>Math.round(Math.atan(Math.hypot(...model.slopes[k].slice(0,2)))*180/Math.PI);
      measure='Уклоны   '+angle(f.line.i)+'°  и  '+angle(f.line.j)+'°';
    } else {
      const r=f.added[0].ring;
      measure=m(Math.hypot(...diff(r[3],r[0])))+' × '+m(Math.hypot(...diff(r[1],r[0])))+' м';
    }
    s+=txt(left,top+219,measure,20,true,'#417570');
    s+='<path d="M28 '+(top+284)+' h1170" stroke="#d4dcd7"/>';
  }
  s+=txt(28,1053,'Голубая линия на снимке показывает найденную границу. Обе модели в каждой строке показаны с одной точки.',18);
  s+=txt(28,1088,'DGT, Portugal 3D 2024 и ортофото 2025 (CC BY 4.0)    •    Контуры © участники OpenStreetMap (ODbL)',16,false,'#536562');
  layers.push({left:0,top:0,input:svg(width,height,s)});
  await sharp({create:{width,height,channels:3,background:'#f7f8f5'}}).composite(layers).png().toFile('sites/coimbra-timeline/review/ortho.png');
}

if (!process.argv.includes('--atlas')) await compare();
