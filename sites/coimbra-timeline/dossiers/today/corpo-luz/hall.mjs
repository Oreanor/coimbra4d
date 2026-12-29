// Usage and source of the point table in hall.md.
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



const prev=JSON.parse(readFileSync(new URL('hall-before.json',import.meta.url)));
const homes=prev.map(({seed})=>town.houses.find(o=>o.seed===seed));
const [hall,shed,north,west]=homes;
const mesh=(houses,lod=0)=>{
 const k=new MeshKit();
 for(const h of houses)buildHouse(k,h,2026,lod);
 return k;
};
const rows=pts.filter(([x,z])=>inside(hall.outline,x,z));
assert.equal(rows.length,2284);
// Compare identical returns to walls, roofs and their edges in 3D.
// A bounding-box test rejects faces farther than the best match.
function distance(kit){
 const triangles=[];
 for(const a of kit.parts.values()) for(let i=0;i<a.length;i+=18){
  const tri=new Triangle(...[0,6,12].map(j=>new Vector3().fromArray(a,i+j)));
  const low=tri.a.clone().min(tri.b).min(tri.c);
  const high=tri.a.clone().max(tri.b).max(tri.c);
  if(low.x<=-298&&high.x>=-326&&low.z<-111&&high.z>-131&&tri.getArea()>1e-8)
    triangles.push({tri,low,high});
 }
 const cache=new Map();
 return point=>{
  if(cache.has(point))return cache.get(point);
  const [x,z,y]=point;
  const p=new Vector3(x,y,z),q=new Vector3();
  let best=Infinity;
  for(const {tri,low,high} of triangles){
    if(q.copy(p).clamp(low,high).distanceToSquared(p)>=best)continue;
    best=Math.min(best,tri.closestPointToPoint(p,q).distanceToSquared(p));
  }
  cache.set(point,Math.sqrt(best));
  return cache.get(point);
 };
}

for(const lod of [0,1,2]){
 const layer=(h,name='tile')=>({parts:[['tile',mesh([h],lod).parts.get(name)??[]]]});
 const before=layer(prev[0],'white');
 const base=structuredClone(hall);
 for(const part of base.front.profile.parts)delete part.covers;
 const roof=[layer(hall,'white'),layer(hall,'tile'),layer(hall,'gravel'),layer(shed,'white'),layer(north),layer(west),layer(base,'white')];
 const lowShed=structuredClone(shed);
 lowShed.front.profile.parts[0].covers=lowShed.front.profile.parts[0].covers.slice(3);
 roof.push(layer(lowShed,'white'));
 const err=(k,[x,z,y])=>Math.abs(roofAt(k,x,z)-y);
 const diff=p=>Math.min(...roof.map(k=>err(k,p)));
 const control=[before,layer(prev[1],'white'),layer(prev[2]),layer(prev[3])];
 const oldDeck=structuredClone(prev[1]);
 oldDeck.front.profile.parts[0].covers=oldDeck.front.profile.parts[0].covers.slice(3);
 control.push(layer(oldDeck,'white'));
 console.log('control',rows.filter(p=>Math.min(...control.map(k=>err(k,p)))>1).length);
 const bank=rows.filter(p=>err(before,p)>1);
 assert.equal(bank.length,222);
 const left=rows.filter(p=>diff(p)>1);
 const near=distance(mesh(homes,lod)),old=distance(mesh(prev,lod));
 console.log(lod,bank.length,left.length,'new',left.filter(p=>!bank.includes(p)).length);
 for(const fn of [old,near])console.log('3D',rows.filter(p=>fn(p)>.3).length,rows.filter(p=>fn(p)>1).length,Math.max(...rows.map(fn)));
 assert.ok(rows.every(p=>near(p)<=1));
 assert.ok(left.length<=60);
 assert.ok(left.every(p=>bank.includes(p)));
 if(!lod) {
  console.log('walls within .3',left.filter(p=>near(p)<=.3).length);
  // Count each return once even when the exposed deck is present in two layers.
  console.log('layers',roof.map((_,i)=>bank.filter(p=>diff(p)<=1&&roof.findIndex(k=>err(k,p)===diff(p))===i).length));
  console.log('remaining',rows.filter(p=>near(p)>1).slice(0,20).map(p=>p.slice(0,3).map(n=>n.toFixed(2))));
  console.log('openings',openings(new MeshKit(),hall,2026)[0].floors.map(row=>row.map(o=>[o.pane,o.balcony])));
  console.log('new',left.filter(p=>!bank.includes(p)).filter((_,i)=>!(i%5)).map(p=>p.slice(0,3).map(v=>+v.toFixed(2))));
  const lines=bank.map(p=>[...p.slice(0,3),err(before,p),diff(p),old(p),near(p)].map(v=>v.toFixed(4)).join('\t'));
  writeFileSync(new URL('hall.tsv',import.meta.url),['X м\tZ м\tLiDAR м\tКровля до м\tКровля после м\t3D до м\t3D после м',...lines,''].join('\n'));
 }
}
const court={centre:[-316,-120],n:[-.6,1],tilt:.82,level:29,span:28};
const frames=[
 ['До · западная часть двора',prev,court],['После · западная часть двора',homes,court],
 ['Северный свес',homes,{...court,centre:[-322,-122],n:[.6,1],level:32,span:12}],
 ['Западный торец без соседей',[hall],{...court,centre:[-323,-117],n:[-1,.16],level:24,tilt:.22,span:14}],
 ['Двор и световые окна',homes,{centre:[-309,-124],n:[-.3,-1],tilt:1.04,level:28,span:17}],
 ['Сверху · север вверху',homes,{centre:[-316,-121],n:[0,1],tilt:Math.PI/2,level:32,span:29}]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('hall.png',import.meta.url)));
