// Usage and source of the point table in terrace.md.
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



const [main,high,flat,shed,other]=[390132710,739473732,2076597514,1512334548,1575870266].map(seed=>town.houses.find(o=>o.seed===seed));
const opposite=town.houses.find(o=>o.seed===242864365);
// Reproduce the original 248-point comparison, before the wall survey.
flat.front.profile.parts[0].masonry.length=2;
delete high.front.profile.parts[0].masonry;
delete other.front.profile.parts[1].covers;
const homes=[main,high,flat,other,opposite];
const prev=structuredClone(homes);
const old=JSON.parse(readFileSync(new URL('terrace-before.json',import.meta.url)));
prev[1].front.profile=old[0];
prev[2].front.profile=old[1];
delete prev[3].front.profile;
delete prev[4].front;
prev[4].lidar={eaves:32.3,ridge:34.1};
const mesh=(homes,lod=0)=>{
 const k=new MeshKit();
 for(const h of homes) buildHouse(k,h,2026,lod);
 return k;
};
const rows=pts.filter(([x,z])=>inside(flat.outline,x,z));
assert.equal(rows.length,885);
// Compare identical returns to walls, roofs and their edges in 3D.
// A bounding-box test rejects faces farther than the best match.
function distance(kit){
 const triangles=[];
 for(const a of kit.parts.values()) for(let i=0;i<a.length;i+=18){
  const tri=new Triangle(...[0,6,12].map(j=>new Vector3().fromArray(a,i+j)));
  const low=tri.a.clone().min(tri.b).min(tri.c);
  const high=tri.a.clone().max(tri.b).max(tri.c);
  if(low.x<=-298&&high.x>=-310&&low.z<-133&&high.z>-144&&tri.getArea()>1e-8)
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
 const layer=(h,name)=>({parts:[['tile',mesh([h],lod).parts.get(name)??[]]]});
 const strip=structuredClone(main);
 strip.front.profile.parts[1].covers.shift();
 const bank=[mesh([main],lod),mesh([strip],lod),mesh([prev[1]],lod),layer(prev[2],'gravel'),layer(shed,'white')];
 const roof=[bank[0],bank[1],mesh([high],lod),layer(flat,'gravel'),bank[4],mesh([other],lod)];
 const capFaces=[];
 for(const v of mesh([flat],lod).parts.values()) for(let i=0;i<v.length;i+=18) {
   if([1,7,13].every(j=>Math.abs(v[i+j]-31.63)<.001)) capFaces.push(...v.slice(i,i+18));
 }
 const capLayer={parts:[['tile',capFaces]]};
 const walls=[];
 for(const a of [flat,high]){
  const r=a.front.profile.parts[0].ring;
  const sides=a===flat?[[r[4],r[0]],[r[0],r[1]]]:[[r[2],r[3]]];
  for(const v of mesh([a],lod).parts.values()) for(let i=0;i<v.length;i+=18) {
   const t=[0,6,12].map(j=>new Vector3().fromArray(v,i+j));
   const on=sides.findIndex(([[x,z],[u,w]])=>t.every(p=>Math.abs((p.x-x)*(w-z)-(p.z-z)*(u-x))<.015));
   if(on>=0) walls.push([new Triangle(...t),a===high?'Стена №5617':['Северная стена','Западная стена'][on]]);
  }
 }
 const err=(ks,[x,z,y])=>Math.min(...ks.map(k=>Math.abs(roofAt(k,x,z)-y)));
 const initial=rows.filter(p=>err(bank,p)>1);
 assert.equal(initial.length,248);
 const records=[],added=[];
 const pre=distance(mesh(prev,lod)),post=distance(mesh(homes,lod));
 const stats=sample=>[pre,post].map(fn=>{
  const d=sample.map(fn).sort((a,b)=>a-b);
  return [d.filter(t=>t>.3).length,d.filter(t=>t>1).length,d.at(-1).toFixed(3)];
 });
 console.log('3D',lod,stats(initial),stats(rows));
 if (!lod) {
   assert.deepEqual(stats(rows),[[254,20,'1.167'],[11,0,'0.412']]);
   assert.deepEqual(stats(initial),[[201,20,'1.167'],[11,0,'0.412']]);
 }
 const counts={};
 for(const p of rows){
  const [x,z,y]=p,point=new Vector3(x,y,z),target=new Vector3();
  const before=err(bank,p),after=err(roof,p);
  let nearest=Infinity,wall='';
  for(const [t,n] of walls){
   const d=t.closestPointToPoint(point,target).distanceTo(point);
   if(d<nearest){nearest=d;wall=n}
  }
  const cap=err([capLayer],p);
  const group=after<=1?['3438','Полоса','5617','Площадка','Юг','5502'][roof.findIndex(k=>err([k],p)===after)]:cap<.3?'Парапет':nearest<=.3?wall:'?';
  if(before<=1 && after<=1)continue;
  if(before<=1) {added.push([x,z,y,after,nearest,cap,post(p)]); continue;}
  counts[group]=(counts[group]??0)+1;
  if(!lod&&group==='?')console.log('?',x.toFixed(2),z.toFixed(2),y.toFixed(2),nearest.toFixed(2));
  records.push([x,z,y,before,after,nearest,pre(p),post(p)].map(n=>n.toFixed(4)).concat(group).join('\t'));
 }
 console.log(lod,counts,added.length,added.filter(r=>Math.min(r[4],r[5])<=.3).length,rows.filter(p=>err(roof,p)>1).length);
 assert.equal(records.length,248);
 assert.equal(added.length,26);
 assert.equal(rows.filter(p=>err(roof,p)>1).length,222);
 if(!lod){
 writeFileSync(new URL('terrace-edge.tsv',import.meta.url),['X м\tZ м\tLiDAR м\tПосле м\tДо стены м\tДо верха парапета м\t3D после м',...added.map(a=>a.map(v=>v.toFixed(4)).join('\t')),''].join('\n'));
 writeFileSync(new URL('terrace.tsv',import.meta.url),['X м\tZ м\tLiDAR м\tДо м\tПосле м\tДо стены м\t3D до м\t3D после м\tГруппа',...records,''].join('\n'));
 for(const h of [...prev,...homes]) console.log(h.seed,JSON.stringify(openings(new MeshKit(),h,2026).map(w=>w.floors.map(a=>a.length))));
 }
}
const court={centre:[-304,-140],n:[-.52,-1],tilt:.74,level:33,span:18};
const frames=[
 ['До · с северо-запада',prev,court],['После · с северо-запада',homes,court],
 ['Парапет',homes,{...court,tilt:.58,n:[-.2,-1],level:30,span:10}],
 ['Улица · №5617 и №5502',homes,{centre:[-292,-141],n:[1,.26],tilt:.21,level:38,span:23}],
 ['С запада',homes,{centre:[-301,-141],n:[-1,.38],tilt:.56,level:36,span:23}],
 ['Сверху · север вверху',homes,{centre:[-300,-141],n:[0,1],tilt:Math.PI/2,level:35,span:22}]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('terrace.png',import.meta.url)));
