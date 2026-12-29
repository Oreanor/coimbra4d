// Usage and source of the point table in luz-3438.md.
import assert from 'node:assert/strict';
import { readFileSync,writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { Triangle, Vector3 } from 'three';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { openings } from '../../../../../lib/town/houses.ts';
import { inside } from '../../../../../scripts/town/outlines.mjs';
import { viewGeometry } from '../../../review/roof-view.mjs';
import { roofAt } from './court-geometry.mjs';

const town = JSON.parse(gunzipSync(readFileSync(process.argv[3] ?? 'public/today/town.json.gz')));
const pts = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(s => s.split(' ').map(Number));



const homes=[390132710,739473732,2076597514,1512334548].map(seed=>town.houses.find(o=>o.seed===seed));
const [main,high,flat,shed]=homes;
const prev=structuredClone(homes);
delete prev[1].front.profile;
for(const h of prev.slice(2)) delete h.front;
const [a,b]=prev[0].front.profile.parts;
a.ring[3][1]=b.ring[1][1]=b.ring[2][1]=-134.7;
delete b.covers;
const mesh=(homes,lod=0)=>{
  const k=new MeshKit();
  for(const h of homes) buildHouse(k,h,2026,lod);
  return k;
};


const rows=pts.filter(([x,z])=>inside(main.outline,x,z));
assert.equal(rows.length,1476);
const error=(k,[x,z,y])=>Math.abs(roofAt(k,x,z)-y);
const diff=(ks,p)=>Math.min(...ks.map(k=>error(k,p)));
const sheet=(k,finish)=>({parts:[['tile',k.parts.get(finish)??[]]]});
const separate=structuredClone(main);
const strips=separate.front.profile.parts[1].covers;
separate.front.profile.parts[1].covers=[];
const onlyStrip=i=>{
 const h=structuredClone(separate);
 h.front.profile.parts[1].covers=[strips[i]];
 return h;
};
for(const h of [...prev,...homes])console.log(h.seed,openings(new MeshKit(),h,2026).map(w=>w.floors.map(a=>a.length)));
for(const lod of [0,1,2]){
 const old=mesh([prev[0]],lod);
 const bank=rows.filter(p=>error(old,p)>1);
 assert.equal(bank.length,203);
 const roofs=[mesh([main],lod),mesh([onlyStrip(1)],lod),mesh([high],lod),sheet(mesh([flat],lod),'gravel')];
 const left=rows.filter(p=>diff(roofs,p)>1);
 const added=left.filter(p=>!bank.includes(p));
 assert.equal(left.length,57);
 assert.equal(added.length,0);
 assert.equal(bank.filter(p=>diff(roofs,p)<.2).length,135);
 // Check only the vertical face of the return against the original points.
 // This second metric never removes returns from the roof-only count.
 const faces=[];
 for(const v of roofs[0].parts.values()) for(let i=0;i<v.length;i+=18) {
   const pts=[0,6,12].map(j=>new Vector3().fromArray(v,i+j));
   if(pts.every(p=>Math.abs(p.z+133.78)<.001 && p.x<=-300.79))
     faces.push(new Triangle(...pts));
 }
 const wallDistance=([x,z,y])=>{
   const p=new Vector3(x,y,z), target=new Vector3();
   return Math.min(...faces.map(f=>f.closestPointToPoint(p,target).distanceTo(p)));
 };
 const byWall=p=>wallDistance(p)<=.30;
 console.log(lod,'within .2',bank.filter(p=>diff(roofs,p)<.2).length,'left',left.length,'added',added.length,'wall',left.filter(byWall).length);
 if(!lod) {
  console.log('other',left.filter(p=>!byWall(p)).map(p=>p.slice(0,3)));
  const layer=p=>roofs.findIndex(k=>error(k,p)===diff(roofs,p));
  const labels=['Кровля №3438','Нижний скат','№5617','Терраса'];
  console.log('by nearest layer',roofs.map((_,i)=>bank.filter(p=>diff(roofs,p)<=1&&layer(p)===i).length));
  const records=bank.map(p=>{
    const d=diff(roofs,p), wall=wallDistance(p);
    const group=d<=1 ? labels[layer(p)] : byWall(p) ? 'У стены' : 'Не установлено';
    return [...p.slice(0,3),error(old,p),d,wall].map(v=>v.toFixed(4)).concat(group).join('\t');
  });
  writeFileSync(new URL('luz-3438.tsv',import.meta.url),
    ['X м\tZ м\tLiDAR м\tОшибка до м\tОшибка после м\tДо стены крыла м\tГруппа',...records,''].join('\n'));
  console.log('within .20 m of wall',left.filter(p=>wallDistance(p)<=.20).length);
  for (const [i,h] of homes.entries()){
   const sample=pts.filter(([x,z])=>inside(h.outline,x,z));
   const metrics=(layers)=>{const a=sample.map(p=>diff(layers,p)).sort((a,b)=>a-b);return [a[a.length>>1].toFixed(3),a.filter(e=>e>1).length]};
   console.log(h.seed,sample.length,metrics([mesh([prev[i]])]),metrics([...roofs,sheet(mesh([shed]),'white')]));
  }
 }
}
const court={centre:[-304.3,-134.5],n:[-.52,-1],tilt:.6,level:34.5,span:16};
const frames=[
 ['До · северный край',prev,court],['После · северный край',homes,court],
 ['Примыкание над двором',homes,{...court,tilt:.21,n:[-.7,-1],level:34.1,span:9.1}],
 ['Улица · №3438 слева',homes,{centre:[-292,-132],n:[1,.26],tilt:.21,level:37.5,span:20}],
 ['С запада',homes,{centre:[-301,-132],n:[-1,.38],tilt:.56,level:36,span:23}],
 ['Сверху · север вверху',homes,{centre:[-300,-133],n:[0,1],tilt:Math.PI/2,level:35,span:22}]
];
const layers=[], w=420, gap=12, row=w+65;
for (const [i,[text,homes,frame]] of frames.entries()) {
  const left=gap+i%3*(w+gap), y=Math.floor(i/3)*row;
  const title=`<svg width="${w}" height="55" xmlns="http://www.w3.org/2000/svg"><text x="4" y="36"
    font-family="Arial" font-size="21" fill="#1c3640">${text}</text></svg>`;
  layers.push({input:Buffer.from(title),left,top:y});
  layers.push({input:await viewGeometry(Array.from(mesh(homes).finish(),([name,g])=>[name.startsWith("glass") ? "glass" : name,g]),frame,w),left,top:y+55});
}
await sharp({create:{width:w*3+gap*4,height:row*2,channels:3,background:'#f9faf7'}})
  .composite(layers).png().toFile(fileURLToPath(new URL('luz-3438.png',import.meta.url)));
