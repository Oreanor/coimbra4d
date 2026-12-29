// Compare independent source and target observations. Photos remain local.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { view } from './roof-view.mjs';
import { mean,txt,svg,crop } from './photo-crop.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/';
const library=process.argv.includes('--library');
const dir=root+(library?'library/':'neighbours/');
const json=name=>JSON.parse(gunzipSync(read(name)));
const review=process.argv.includes('--review');
const town=json((process.env.PUB??(review?root+'neighbours/base':'public'))+'/today/town.json.gz');
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const alignment=json(root+'local/alignment.json.gz');
const records=new Map(alignment.records.map(r=>[r.seed,r]));
const proposals=json(dir+'proposals.json.gz');
const norm=p=>p.map(x=>x/Math.hypot(...p));
async function example(item,span,size) {
  const {ring,shift}=records.get(item.source)??{ring:houses.get(item.source).outline,shift:alignment.base};
  const c=houses.get(item.source).lidar.compound.caps[item.index];
  return crop(ring,shift,[c],mean(c.ring),span,size);
}
async function sheets() {
  const all=proposals.flatMap(r=>r.items.map((f,i)=>({...f,i,seed:r.seed,ring:r.ring,shift:r.shift})));
  for(let page=0;page<all.length;page+=12) {
    const layers=[];
    for(const [j,f] of all.slice(page,page+12).entries()) {
      const span=f.cap.dormer?6:5;
      const left=j%3*392,top=Math.floor(j/3)*241;
      layers.push({input:await example(f,span,185),left,top});
      const target=await crop(f.ring,f.shift,[f.cap],mean(f.cap.ring),span,185);
      layers.push({input:target,left:left+188,top});
      const label=txt(0,18,f.source+' / '+f.index+'     →     '+f.seed+' / '+f.i,15,true)+
        txt(0,39,'LiDAR    '+f.support+'   →   '+f.hits+'      '+f.metres+' m      '+f.score,14);
      layers.push({input:svg(375,54,label),top:top+185,left});
    }
    await sharp({create:{width:1176,height:241*Math.ceil(layers.length/9),channels:3,background:'#f7f8f5'}})
      .composite(layers).png().toFile(dir+'sheet'+page+'.png');
  }
}
async function report() {
  const data=json(library?'data/roof-library-fits.json.gz':'data/roof-neighbours.json.gz');
  const rows=library?[
    [777017701,0,13,'Два окна, по пять точек на каждом'],
    [1170653133,0,6,'Одна точка над скатом и тень от трубы'],
    [726976337,0,9,'Два окна со стороны улицы']
  ]:[
    [296117051,0,13,'Четыре окна на двух скатах'],
    [411955979,1,8,'У окна слева одна высокая точка'],
    [1914778047,0,6,'Высота трубы оценена по образцу']
  ];
  const width=1208,height=1225,size=280,layers=[];
  let s=txt(22,42,library?'Коимбра    /    Поиск по библиотеке крыш':'Коимбра    /    Детали соседних крыш',32,true);
  for(const [i,t] of ['Дом-образец',library?'Другая крыша':'Соседняя крыша','До','После'].entries())
    s+=txt(22+i*294,84,t,20,true);
  for(const [j,[id,ix,span,label]] of rows.entries()) {
    const [,ring,base,model,shift,items]=data.roofs.find(r=>r[0]===id);
    const h=houses.get(id);
    if(!h?.lidar?.neighbour)throw Error('Missing target '+id);
    const target=items[ix],cap=model.caps[target.target];
    const caps=items.map(f=>model.caps[f.target]);
    const centre=mean(caps.flatMap(c=>c.ring));
    const n=norm(cap.ring[0].map((x,i)=>x-cap.ring[1][i]));
    const frame={centre,n,span,level:cap.plane[2]-.56};
    const top=101+j*349;
    const source=await example(target,cap.dormer?6:5,size);
    const image=await crop(ring,shift,caps,centre,span,size);
    const views=[source,image,await view({...h,lidar:base},frame,size),await view(h,frame,size)];
    for(const [k,input] of views.entries())layers.push({input,top,left:22+k*294});
    s+=txt(22,top+309,records.get(target.source)?.street??'Коимбра',16,true)+txt(316,top+309,records.get(id).street,16,true)+
      txt(610,top+309,label+'  ·  '+Math.round(target.metres)+' м',17);
    s+='<path d="M22 '+(top+328)+' h1162" stroke="#d4dcd7"/>';
  }
  s+=txt(22,height-51,'Голубой контур — от двух точек LiDAR. Жёлтый — одна или ни одной. Расстояние измерено между деталями.',17);
  s+=txt(22,height-20,'Câmara Municipal de Coimbra, ORTOS 2024    •    DGT, Portugal 3D (CC BY 4.0)    •    © OpenStreetMap (ODbL)',15,false,'#536562');
  layers.push({left:0,top:0,input:svg(width,height,s)});
  await sharp({create:{width,height,channels:3,background:'#f7f8f5'}})
    .composite(layers).png().toFile(dir+'comparison.png');
}
if(review)await sheets();
else await report();
