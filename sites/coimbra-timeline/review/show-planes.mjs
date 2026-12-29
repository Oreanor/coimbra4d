// Same scale and north-up projection in each row. Material shade is
// controlled by the normals of the actual level-2 roof mesh.
import { existsSync, readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../lib/town/houses.ts';
import { groundOf } from '../../../scripts/town/ground.mjs';
import { withLidar } from '../../../scripts/town/lidar.mjs';
import { crestCollector } from './ridges.mjs';
import { seams } from '../../../scripts/town/compound.mjs';

const compound=process.argv.includes('--compound');
const output=compound?'compound':'planes';
const dir=(process.env.PUB ?? 'public')+'/today';
const town=JSON.parse(gunzipSync(read(dir+'/town.json.gz'))), ground=await groundOf(dir+'/dem/14');
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
const size=238, layers=[];
const txt=(x,y,s,px,bold=false,color='#193a39')=>'<text x="'+x+'" y="'+y+'" font-size="'+px+'" fill="'+color+'" font-family="Arial, sans-serif" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>';
const examples=compound?[
  [476225528, 'Два конька', 'Между двумя крышами', 'образовалась ендова.'],
  [1078434523, 'Перелом ската', 'Нижняя часть ската круче', 'верхней. Излом отмечен', 'пунктиром.'],
  [178095472, 'Надстройка', 'Над частью ската появилась', 'отдельная крыша. Ниже', 'показан её разрез.']
]:[
  [2110654275, 'Поворот конька', 'По данным LiDAR ось крыши', 'нужно повернуть почти на 90°.'],
  [178095472, 'Смещение конька', 'Скаты разной ширины. Линия', 'их встречи смещена от центра.'],
  [1464467240, 'Четыре ската', 'К основным плоскостям', 'примыкают два торцевых ската.']
];

function frame(h) {
  const x=h.outline.map(p=>p[0]), z=h.outline.map(p=>p[1]);
  const a=Math.min(...x), b=Math.min(...z), c=Math.max(...x), d=Math.max(...z);
  const span=Math.ceil(Math.max(c-a,d-b)*1.21);
  const west=Math.floor((a+c-span)/2),north=Math.floor((b+d-span)/2);
  const point=([x,z])=>[(x-west)*size/span,(z-north)*size/span].join(',');
  return {west,north,span,point};
}

async function photo({west:x,north:z,span:d},marks) {
  const tiles=[];
  for(let i=Math.floor(x/925);i*925<x+d;i++)for(let j=Math.floor(z/925);j*925<z+d;j++){
    const u=i*925,v=j*925,a=Math.max(u,x),b=Math.max(v,z);
    const input=await sharp('sites/coimbra-timeline/library/today26-dgt-ortos/2025-'+(i+2)+(j+2)+'.img')
      .extract({left:(a-u)*2,top:(b-v)*2,width:(Math.min(u+925,x+d)-a)*2,height:(Math.min(v+925,z+d)-b)*2})
      .png().toBuffer();
    tiles.push({left:2*(a-x),top:2*(b-z),input});
  }
  const b=await sharp({create:{width:d*2,height:d*2,channels:3,background:'#fff'}}).composite(tiles).png().toBuffer();
  return sharp(b).resize(size,size).composite([{input:svg(size,size,marks)}]).png().toBuffer();
}

function mesh(h,{point}) {
  const kit=new MeshKit(), collector=crestCollector();
  buildHouse(kit,h,2026,2);
  const directions = new Map(), triangles=[];
  let faces='';
  for (const [material,g] of kit.finish()) {
    if(!/^(tile|tileOld|tilePale|gravel|thatch)$/.test(material)) continue;
    const p=g.getAttribute('position'),n=g.getAttribute('normal');
    for(let i=0;i<p.count;i+=3){
      collector.triangle(p,n,i);
      if(n.getY(i)<.4) continue;
      triangles.push([0,1,2].map(j=>[p.getX(i+j),p.getZ(i+j),p.getY(i+j)]));
      const xy=[0,1,2].map(j=>point([p.getX(i+j),p.getZ(i+j)]));
      const shape=xy.join(' ');
      // The horizontal component of the upward normal points downhill.
      // Place one arrow at the area-weighted centre of each planar face.
      const dx=n.getX(i), dz=n.getZ(i);
      if(Math.hypot(dx,dz)>.1){
        const key=[dx,dz].map(x=>x.toFixed(3)).join('/');
        const [[x,y],[u,v],[a,b]]=xy.map(pair=>pair.split(',').map(Number));
        const area=Math.abs((u-x)*(b-y)-(a-x)*(v-y))*.5;
        const d=directions.get(key)??{x:0,y:0,area:0,angle:Math.atan2(dz,dx)*180/Math.PI};
        d.x+=area*(x+u+a)/3;
        d.y+=area*(y+v+b)/3;
        d.area+=area;
        directions.set(key,d);
      }
      const light=.88+.6*(-.63*n.getX(i)-.78*n.getZ(i));
      const rgb=[208,116,76].map(c=>Math.min(255,Math.round(c*light))).join(',');
      faces+='<polygon points="'+shape+'" fill="rgb('+rgb+')" stroke="rgb('+rgb+')" stroke-width=".8"/>';
    }
  }
  const stroke=(color,width)=>collector.crests.map(line=>'<polyline points="'+line.map(point).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>').join('');
  let arrows='';
  for(const {x,y,area,angle} of directions.values()){
    if(area<800) continue;
    arrows+='<g transform="translate('+x/area+' '+y/area+') rotate('+angle+')" stroke-linecap="round" stroke-linejoin="round" fill="none">';
    for (const [color,w] of [['#74391e',4],['#fff5d5',2]]) {
      arrows+='<path d="M-11 0 H11 M4 -6 L11 0 L4 6" stroke="'+color+'" stroke-width="'+w+'"/>';
    }
    arrows+='</g>';
  }
  let marks=stroke('#753e2c',5)+stroke('#fff5d5',2.4)+arrows;
  const model=h.lidar?.compound;
  if(model) {
    marks='';
    for (const {kind,p,q} of seams(h.outline,model)){
      if(!['ridge','valley','mansard'].includes(kind)) continue;
      const color=kind==='valley'?'#65f6ff':'#fff5d5';
      const dash=kind==='mansard'?'6 5':'none';
      for (const [c,w] of [['#663622',5],[color,2.4]])
        marks+='<polyline points="'+point(p)+' '+point(q)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
    }
    for(const cap of model.caps??[]) {
      marks+='<polygon points="'+cap.ring.map(point).join(' ')+'" fill="#ffdb7b" fill-opacity=".72" stroke="#674727" stroke-width="2"/>';
    }
  }
  return {img:svg(size,size,faces+marks),triangles};
}

// Slice both rendered meshes through the centre of the first wall, then
// project the unused returns from the entire roof onto the same section.
async function profile(h,old,now) {
  const cache='node_modules/.cache/coimbra-lidar/plane-checks.json.gz';
  if(!existsSync(cache)) return;
  const [, ,points]=JSON.parse(gunzipSync(read(cache))).find(([id])=>id===h.seed);
  const [[x,z],[a,b]]=h.outline, length=Math.hypot(a-x,b-z);
  const u=(a-x)/length, v=(b-z)/length;
  const local=([i,j,y])=>[(i-x)*v-(j-z)*u,y,(i-x)*u+(j-z)*v-length/2];
  const X=d=>91+57*d, Y=y=>137+57*(56-y);
  let chart='<rect width="1180" height="586" fill="#f7f8f5"/>';
  chart+=txt(30,46,compound?'Надстройка на правом скате третьего дома':'Где сходятся скаты второго дома',31,true);
  chart+=txt(30,82,'Высота над уровнем моря, м',18);
  for(let y=50;y<=56;y++){
    chart+='<path d="M75 '+Y(y)+' H1135" stroke="#d4dcd7"/>'+txt(39,Y(y)+6,y,16);
  }
  for(let d=0;d<=18;d+=2){
    chart+='<path d="M'+X(d)+' 115 V490" stroke="#e1e6e2"/>'+txt(X(d)-7,510,d,16);
  }
  for(const [model,color,dash] of [[old,'#b65528','9 5'],[now,'#04877c','none']]){
    const levels=new Map();
    for(const tri of model.triangles){
      const vertices=tri.map(local), ends=[];
      for(const [i,[d,y,t]] of vertices.entries()){
        const [e,w,r]=vertices[(i+1)%3];
        if(t===0) ends.push([X(d),Y(y)]);
        if(t*r<0) ends.push([X(d+(e-d)*t/(t-r)),Y(y+(w-y)*t/(t-r))]);
      }
      if(ends.length===2) {
        chart+='<path d="M'+ends[0]+' L'+ends[1]+'" stroke="'+color+'" stroke-width="4" stroke-dasharray="'+dash+'"/>';
        for(const [x,y] of ends) {
          const key=x.toFixed(1), other=levels.get(key);
          if(other!=null && Math.abs(y-other)>1) chart+='<path d="M'+x+' '+y+' V'+other+'" stroke="'+color+'" stroke-width="2"/>';
          levels.set(key,y);
        }
      }
    }
  }
  for(const [d,y] of points.map(local)){
    chart+='<circle cx="'+X(d)+'" cy="'+Y(y)+'" r="4.3" fill="#203f5b" stroke="#f7f8f5" stroke-width="1"/>';
  }
  chart+='<path d="M396 76 h44" stroke="#b65528" stroke-width="4" stroke-dasharray="9 5"/>'+txt(452,82,'Прежняя крыша',18);
  chart+='<path d="M634 76 h44" stroke="#04877c" stroke-width="4"/>'+txt(690,82,'Новая крыша',18);
  chart+='<circle cx="860" cy="76" r="5" fill="#203f5b"/>'+txt(875,82,points.length+' контрольных точек',18);
  chart+=txt(393,544,'Расстояние от передней стены в глубину дома, м',18);
  chart+=txt(30,573,'DGT, Portugal 3D 2024 (CC BY 4.0)    •    Контуры © участники OpenStreetMap (ODbL)',15,false,'#536562');
  await sharp(svg(1180,586,chart)).png().toFile('sites/coimbra-timeline/review/'+(compound?'compound':'plane')+'-profile.png');
}

const width=1180, height=1010;
let s=txt(30,48,compound?'Коимбра    /    Составные крыши по LiDAR':'Коимбра    /    Плоскости крыш по LiDAR',34,true);
for(const [i,t] of ['Ортофото 2025','Прежняя модель','По точкам LiDAR'].entries()) s+=txt(30+i*258,98,t,21,true);
s+=txt(829,98,'Вид сверху   ·   север вверху',18,false,'#536562');
for(const [row,[id,title,...lines]] of examples.entries()) {
  const current=town.houses.find(o=>o.seed===id);
  if(!current?.lidar) throw new Error('Review roof '+id);
  const previous=simple=>{
    const {lidar,...house}=current;
    house.floors=lidar.previous??house.floors;
    withLidar({year:2026,houses:[house]},ground,simple,false);
    return house;
  };
  const before=previous(compound), h=compound?current:previous(true);
  const pitches=compound?h.lidar?.compound?.slopes:h.lidar?.planes;
  if (!pitches) throw new Error('Missing slopes for '+id);
  const view=frame(h), old=mesh(before,view), now=mesh(h,view), top=119+row*276;
  if(id===178095472) await profile(h,old,now);
  const outline='<polygon points="'+h.outline.map(view.point).join(' ')+'" fill="none" stroke="#74f6ff" stroke-width="1.5"/>';
  layers.push({top,left:30,input:await photo(view,outline)});
  layers.push({top,left:288,input:old.img},{top,left:546,input:now.img});
  s+=txt(829,top+62,title,25,true);
  lines.forEach((v,k)=>{s+=txt(829,top+105+k*28,v,19);});
  const slopes=pitches.map(([x,z])=>Math.round(Math.atan(Math.hypot(x,z))*180/Math.PI)+'°').sort().join('  ·  ');
  s+=txt(829,top+191,'Уклоны   '+slopes,18,true,'#417570');
  s+='<path d="M30 '+(top+256)+' h1120" stroke="#d4dcd7"/>';
}
s+=txt(30,959,compound?'На модели справа коньки отмечены светлыми линиями, ендовы — голубыми. Надстройка выделена жёлтым.':'Голубой контур — граница дома. Светлая линия — конёк. Стрелки показывают, куда стекает вода по скатам.',18);
s+=txt(30,989,'DGT, Portugal 3D 2024 и ортофото 2025 (CC BY 4.0)    •    Контуры © участники OpenStreetMap (ODbL)',16,false,'#536562');
layers.push({left:0,top:0,input:svg(width,height,s)});
await sharp({create:{width,height,channels:3,background:'#f7f8f5'}}).composite(layers).png().toFile('sites/coimbra-timeline/review/'+output+'.png');
