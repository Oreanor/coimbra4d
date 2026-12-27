// Local review only. The shipped data never contains municipal imagery.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { view } from './roof-view.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const mean=ring=>[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
const norm=p=>p.map(x=>x/Math.hypot(...p));
const size=348,width=1128;
const rows=[
  [1731631814,0,12,'Beco da Pedreira','Высота среднего выступа оценена по двум соседним.'],
  [1332248533,1,18,'Travessa de Montarroio','Два ската. Четыре окна с одной стороны, три с другой.'],
  [1471534793,0,13,'Rua Carlos Alberto Pinto de Abreu','Три вероятные трубы. По одной точке на каждую.']
];
const height=185+rows.length*411;
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
const txt=(x,y,s,px,bold=false,color='#193a39')=>'<text x="'+x+'" y="'+y+'" font-size="'+px+'" fill="'+color+'" font-family="Arial, sans-serif" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>';
async function crop(ring,shift,caps,centre,span,size) {
  const cell=mean(ring).map(x=>Math.floor(x/200)*200);
  const pixels=span*10;
  const start=centre.map((v,i)=>Math.round((v+shift[i]-cell[i]+24)*10-pixels/2));
  const pos=p=>p.map((x,i)=>((x+shift[i]-cell[i]+24)*10-start[i])*size/pixels).join(',');
  const lines=caps.map(cap=>{
    const colour=cap.inferred?'#fff16d':'#55f6ff';
    return '<polygon points="'+cap.ring.map(pos).join(' ')+'" fill="none" stroke="#132d36" stroke-opacity=".6" stroke-width="3"/>'+
      '<polygon points="'+cap.ring.map(pos).join(' ')+'" fill="none" stroke="'+colour+'" stroke-width="1.7"/>';
  }).join('');
  return sharp(root+cell.join('_')+'.jpg').extract({left:start[0],top:start[1],width:pixels,height:pixels}).resize(size,size)
    .composite([{input:svg(size,size,lines)}]).png().toBuffer();
}

async function sheets() {
  const list=json(root+'repeats/proposals.json.gz').flatMap(r=>r.rows.map((row,i)=>({
    ...row,seed:r.seed,ring:r.ring,shift:r.shift,i
  })));
  const size=262;
  for(let page=0;page<list.length;page+=16) {
    const layers=[];
    for(const [j,{seed,ring,shift,i,items,kind,score}] of list.slice(page,page+16).entries()) {
      const caps=items.map(f=>f.cap),points=caps.flatMap(c=>c.ring);
      const bounds=[0,1].map(k=>points.map(p=>p[k]));
      const centre=bounds.map(v=>(Math.min(...v)+Math.max(...v))/2);
      const span=4+Math.ceil(Math.max(...bounds.map(v=>Math.max(...v)-Math.min(...v))));
      const input=await crop(ring,shift,caps,centre,span,size);
      const top=Math.floor(j/4)*314,left=j%4*272;
      const label=txt(4,18,seed+' / '+i+'   '+kind+'   '+score,14,true)+
        txt(4,37,'LiDAR    '+items.map(c=>c.hits).join('   '),14);
      layers.push({top,left,input},{top:top+size,left,input:svg(size,48,label)});
    }
    await sharp({create:{width:1088,height:314*Math.ceil(layers.length/8),channels:3,background:'#f7f8f5'}})
      .composite(layers).png().toFile(root+'repeats/sheet'+page+'.png');
  }
}

if(process.argv.includes('--review')) {
  await sheets();
} else {
  await comparison();
}

async function comparison() {
  const town=json((process.env.PUB??'public')+'/today/town.json.gz');
  const entries=json('data/roof-repeats.json.gz').roofs;
  const layers=[];
  let s=txt(24,43,'Коимбра    /    Повторяющиеся детали крыш',31,true);
  for(const [i,t] of ['Ортофото  ·  10 см','Прежняя модель','После распознавания'].entries())s+=txt(24+i*366,86,t,21,true);
  for(const [j,[id,side,span,title,note]] of rows.entries()){
    const h=town.houses.find(h=>h.seed===id);
    if(!h?.lidar?.repeated)throw Error('Missing roof '+id);
    const [,ring,base,model,shift,groups]=entries.find(r=>r[0]===id);
    const row=groups[side].members.map(([index])=>model.caps[index]);
    const centre=mean(model.caps.flatMap(c=>c.ring));
    const n=norm(model.slopes[groups[side].k].slice(0,2).map(x=>-x));
    const frame={centre,n,span,level:row[0].plane[2]-.56};
    const photo=await crop(ring,shift,model.caps,centre,span,size);
    const top=103+j*411;
    for(const [k,input] of [photo,await view({...h,lidar:base},frame,size),await view(h,frame,size)].entries())
      layers.push({top,left:24+k*366,input});
    s+=txt(24,top+380,title,19,true)+txt(390,top+380,note,18);
    s+='<path d="M24 '+(top+395)+' h1080" stroke="#d4dcd7"/>';
  }
  s+=txt(24,height-48,'Голубой контур — две и более точки LiDAR в поддержку детали. Жёлтый — одна или ни одной.',18);
  s+=txt(24,height-18,'Câmara Municipal de Coimbra, ORTOS 2024    •    DGT, Portugal 3D (CC BY 4.0)    •    © OpenStreetMap (ODbL)',15,false,'#536562');
  layers.push({left:0,top:0,input:svg(width,height,s)});
  await sharp({create:{width,height,channels:3,background:'#f7f8f5'}})
    .composite(layers).png().toFile(root+'repeats/comparison.png');
}
