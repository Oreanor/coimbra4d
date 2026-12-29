// Usage and source of the point table in south.md.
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



// Preserve the two roofs as surveyed before the subsequent hall.md revision.
const prior=JSON.parse(readFileSync(new URL('hall-before.json',import.meta.url)));
const homes=[390132710,1512334548,13522746,246396576].map(seed=>prior.find(h=>h.seed===seed)??town.houses.find(h=>h.seed===seed));
const [main,shed,hall,next]=homes;
const prev=structuredClone(homes);
const [a,b]=prev[0].front.profile.parts;
a.covers.length=1;
delete a.masonry;
b.covers.length=3;
delete prev[1].front.profile.parts[0].covers;
delete prev[1].front.profile.parts[0].storeys;
delete prev[2].front;
prev[2].floors=4;
const mesh=(houses,lod=0)=>{
 const k=new MeshKit();
 for(const h of houses)buildHouse(k,h,2026,lod);
 return k;
};
const sample=h=>pts.filter(([x,z])=>inside(h.outline,x,z));
const rows=sample(shed);
assert.equal(rows.length,435);
// Compare identical returns to walls, roofs and their edges in 3D.
// A bounding-box test rejects faces farther than the best match.
function distance(kit){
 const triangles=[];
 for(const a of kit.parts.values()) for(let i=0;i<a.length;i+=18){
  const tri=new Triangle(...[0,6,12].map(j=>new Vector3().fromArray(a,i+j)));
  const low=tri.a.clone().min(tri.b).min(tri.c);
  const high=tri.a.clone().max(tri.b).max(tri.c);
  if(low.x<=-298&&high.x>=-310&&low.z<-122&&high.z>-132&&tri.getArea()>1e-8)
    triangles.push({tri,low,high});
 }
 return ([x,z,y])=>{
  const p=new Vector3(x,y,z),q=new Vector3();
  let best=Infinity;
  for(const {tri,low,high} of triangles){
    if(q.copy(p).clamp(low,high).distanceToSquared(p)>=best)continue;
    best=Math.min(best,tri.closestPointToPoint(p,q).distanceToSquared(p));
  }
  return Math.sqrt(best);
 };
}

for(const lod of [0,1,2]){
 const layers=(h,material='tile')=>{
  const k=mesh([h],lod);
  return material==='tile'?k:{parts:[['tile',k.parts.get(material)??[]]]};
 };
 const before=[layers(prev[1],'white'),layers(prev[0])];
 const after=[layers(shed,'white'),layers(main),layers(hall,'white'),layers(next)];
 const err=(ks,[x,z,y])=>Math.min(...ks.map(k=>Math.abs(roofAt(k,x,z)-y)));
 const bank=rows.filter(p=>err(before,p)>1);
 assert.equal(bank.length,96);
 const left=rows.filter(p=>err(after,p)>1);
 const near=distance(mesh(homes,lod)),old=distance(mesh(prev,lod));
 assert.equal(left.length,7);
 assert.ok(left.every(p=>bank.includes(p)));
 assert.equal(rows.filter(p=>near(p)>.3).length,2);
 assert.equal(rows.filter(p=>old(p)>.3).length,70);
 const overhangs=bank.filter(p=>err(after,p)<=1);
 assert.equal(overhangs.filter(p=>p[2]<37.6).length,58);
 assert.ok(overhangs.every(p=>err([after[1]],p)<=1));
 console.log(lod,bank.length,left.length,'new',left.filter(p=>!bank.includes(p)).length);
 for(const fn of [old,near])console.log('3D',rows.filter(p=>fn(p)>.3).length,Math.max(...rows.map(fn)));
 if(!lod) {
  console.log('left',left.map(p=>[...p.slice(0,3),near(p)].map(n=>n.toFixed(2))));
  console.log('hall',sample(hall).length,sample(hall).filter(p=>err([layers(prev[2])],p)>1).length,sample(hall).filter(p=>err([after[2]],p)>1).length);
  for(const h of [...prev,...homes])console.log(h.seed,JSON.stringify(openings(new MeshKit(),h,2026).map(w=>w.floors.map(f=>f.length))));
  const lines=bank.map(p=>[...p.slice(0,3),err(before,p),err(after,p),near(p)].map(v=>v.toFixed(4)).join('\t'));
  writeFileSync(new URL('south.tsv',import.meta.url),['X м\tZ м\tLiDAR м\tКровля до м\tКровля после м\tДо модели м',...lines,''].join('\n'));
 }
}
const court={centre:[-305,-126],n:[-.6,1],tilt:.72,level:33,span:16};
const frames=[
 ['До · южная кровля',prev,court],['После · южная кровля',homes,court],
 ['Примыкание к №3438',homes,{...court,tilt:.44,centre:[-304,-128.5],level:35,span:11}],
 ['Два окна в крыше',homes,{...court,centre:[-310,-121],n:[.1,-1],level:28,tilt:1.04,span:15}],
 ['Западный торец',homes,{centre:[-322,-117.4],n:[-1,.2],tilt:.19,level:24,span:14}],
 ['Сверху · север вверху',homes,{centre:[-310,-123],n:[0,1],tilt:Math.PI/2,level:32,span:25}]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('south.png',import.meta.url)));
