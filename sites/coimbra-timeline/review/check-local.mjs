// Contact sheets of projected LiDAR details at the local and common offsets.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import {seams} from '../../../scripts/town/compound.mjs';
const cache='node_modules/.cache/coimbra-lidar/cmc/', out=cache+'local/';
const json=name=>JSON.parse(gunzipSync(read(out+name+'.json.gz')));
const rows=json('candidates'), {base}=json('alignment');
const mean=ring=>[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
const list=[];
function hinge(r,c){
  const m=r.model;
  const lines=seams(r.ring,{slopes:[...m.slopes,c.feature],groups:[[...m.groups[0],m.slopes.length]]});
  const l=lines.filter(l=>l.i===m.slopes.length || l.j===m.slopes.length).sort((a,b)=>b.length-a.length)[0];
  return l?[l.p,l.q]:[];
}
for(const r of rows){
  const {ring,seed,shift,rank}=r;
  const cell=mean(ring).map(x=>Math.floor(x/200)*200);
  for(const [i,c] of r.local.entries()){
    const points=c.kind==='mansard'?hinge(r,c):c.feature.ring;
    if(!points.length)continue;
    const edges=points.length===2?points:[...points,points[0]];
    list.push({seed,i,cell,ring,centre:mean(points),kind:c.kind,edges,shift,rank,
      n:c.evidence[0],wide:points.length===2?18:11});
  }
}
const size=205;
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
async function page(k) {
  const part=list.slice(k,k+25);
  const frames=[];
  for(const [j,f] of part.entries()){
    const d=f.wide*10;
    const origin=f.centre.map((x,i)=>Math.round((x+f.shift[i]-f.cell[i]+24)*10-d/2));
    const [left,top]=origin;
    const path=(shift,color,pattern='')=>{
      const pos=p=>p.map((x,i)=>((x+shift[i]-f.cell[i]+24)*10-origin[i])*size/d).join(',');
      return '<polyline points="'+f.edges.map(pos).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="1.5" '+pattern+'/>';
    };
    const marks=(f.rank?path(base,'#ffec83','stroke-dasharray="3,3"'):'')+path(f.shift,'#0ff');
    const input=await sharp(cache+f.cell.join('_')+'.jpg').extract({left,top,width:d,height:d}).resize(size,size)
      .composite([{input:svg(size,size,marks)}]).png().toBuffer();
    const x=j%5*212,y=Math.floor(j/5)*236;
    frames.push({input,top:y,left:x},{input:svg(size,28,'<text x="2" y="19" font-size="13" font-family="Arial">'+(j+k)+' '+f.seed+' '+f.kind+' '+f.n+' r'+f.rank+'</text>'),top:y+size,left:x});
  }
  await sharp({create:{width:1060,height:236*Math.ceil(part.length/5),channels:3,background:'#f7f8f5'}})
    .composite(frames).png().toFile(out+'sheet'+k+'.png');
}
console.log(list.length,'candidates');
for(let i=0;i<list.length;i+=25)await page(i);
