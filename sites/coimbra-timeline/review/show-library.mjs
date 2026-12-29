// Contact sheet of representative examples. Keep municipal images in the local cache.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { crop, mean, svg, txt } from './photo-crop.mjs';

const root='node_modules/.cache/coimbra-lidar/cmc/';
const json=name=>JSON.parse(gunzipSync(read(name)));
const town=json(root+'neighbours/base/today/town.json.gz');
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const {groups,features}=json('data/roof-library.json.gz');
const count=new Set(features.map(f=>f.seed)).size;
const size=208,cols=5,width=1160,height=222+Math.ceil(groups.length/cols)*282;
const layers=[];
const names={gable:'Двускатное окно',shed:'Односкатное окно',stack:'Труба'};
const format=n=>n.toFixed(2).replace('.',',');
let s=txt(26,47,'Коимбра    /    Образцы деталей крыш',32,true);
s+=txt(26,83,features.length+' деталей с '+count+' домов. Контуры наложены на ортофото. Сторона каждого кадра — 5 м.',19);
for(const [i,g] of groups.entries()){
  const source=g.members.map(j=>features[j]).sort((a,b)=>b.hits-a.hits)[0];
  const h=houses.get(source.seed);
  const c=h.lidar.compound.caps[source.index];
  const input=await crop(h.outline,source.shift,[c],mean(c.ring),5,size);
  const left=26+i%cols*226,top=111+Math.floor(i/cols)*282;
  layers.push({left,top,input});
  s+=txt(left,top+233,names[g.kind]+'  ·  '+g.members.length,17,true);
  s+=txt(left,top+255,format(g.median[0])+' × '+format(g.median[1])+' м',16,false,'#516966');
}
s+=txt(26,height-70,'Число рядом с названием — количество образцов в группе. Под ним — медианная ширина и глубина.',17);
s+=txt(26,height-32,'Câmara Municipal de Coimbra, ORTOS 2024    •    DGT, Portugal 3D (CC BY 4.0)    •    © OpenStreetMap (ODbL)',15,false,'#536562');
layers.push({left:0,top:0,input:svg(width,height,s)});
await sharp({create:{width,height,channels:3,background:'#f7f8f5'}})
  .composite(layers).png().toFile(root+'library/types.png');
