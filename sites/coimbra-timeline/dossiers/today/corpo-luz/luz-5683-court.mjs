// Usage and source of the point table in luz-5683-court.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { openings } from '../../../../../lib/town/houses.ts';
import { inside } from '../../../../../scripts/town/outlines.mjs';
import { viewGeometry } from '../../../review/roof-view.mjs';
import { roofAt } from './court-geometry.mjs';

const town = JSON.parse(gunzipSync(readFileSync(process.argv[3] ?? 'public/today/town.json.gz')));
const pts = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(s => s.split(' ').map(Number));


const [south,north]=[246396576,390132710].map(seed=>town.houses.find(o=>o.seed===seed));
// Freeze the northern edge before the separate luz-3438 courtyard survey.
const [longRoof,returnRoof]=north.front.profile.parts;
longRoof.ring[3][1]=returnRoof.ring[1][1]=returnRoof.ring[2][1]=-134.7;
delete returnRoof.covers;
const oldSouth=structuredClone(south),oldNorth=structuredClone(north);
delete oldNorth.front.profile;
const rear=oldSouth.front.profile.parts[1];
rear.ring.splice(2,2,[-301.3,-123.8],[-301.3,-117.9]);
delete rear.covers;
delete rear.masonry;
const pair=[south,north], prev=[oldSouth,oldNorth];
const part=(h,i)=>({...h,front:{...h.front,profile:{...h.front.profile,parts:[h.front.profile.parts[i]]}}});
const mesh=(homes,lod=0)=>{
  const k=new MeshKit();
  for(const h of homes) buildHouse(k,h,2026,lod);
  return k;
};

const rows=pts.filter(([x,z])=>inside(south.outline,x,z));
assert.equal(rows.length,645);
const error=(k,[x,z,h])=>Math.abs(h-roofAt(k,x,z));
const layersOf=(h,lod)=>[mesh([part(h,0)],lod),mesh([part(h,1)],lod)];
const nearest=(layers,p)=>Math.min(...layers.map(k=>error(k,p)));
for (const lod of [0,1,2]){
 const prior=layersOf(oldSouth,lod), now=layersOf(south,lod), adjacent=mesh([north],lod);
 const before=rows.filter(p=>nearest(prior,p)>1);
 assert.equal(before.length,19);
 // Select upward triangles of the light canopy and the small masonry cap.
 const upper=now[1];
 const white={parts:[['tile',upper.parts.get('white')]]};
 const after=[...now,adjacent,white];
 const residual=p=>nearest(after,p);
 const left=rows.filter(p=>residual(p)>1);
 console.log('LOD',lod,'over 1m',left.length);
 assert.equal(left.length,5);
 assert.ok(left.every(p=>before.includes(p)));
 assert.equal(before.filter(p=>residual(p)<.2).length,14);
 const six=pts.filter(([x,z,h])=>x>-292.6 && z<-116.82 && z>-117.4+(x+291.7)*.5/9.6 && h>36);
 assert.equal(six.length,7); // includes the seventh return at 36.23 m
 assert.ok(six.every(p=>nearest(now,p)<.20));
 if(!lod) for(const p of before)console.log(...p.slice(0,3),residual(p).toFixed(3));
 const bank=pts.filter(([x,z])=>inside(north.outline,x,z));
 for(const k of [mesh([oldNorth],lod),adjacent]){
  const values=bank.map(p=>error(k,p)).sort((a,b)=>a-b);
  console.log('3438',values.length,values[values.length>>1].toFixed(3),values.filter(v=>v>1).length);
 }
 const current=mesh([south],lod);
 for(let i=0;i<910;i++){
  const x=-291.705-i*.01;
  assert.ok(Number.isFinite(roofAt(current,x,-123.799)));
  assert.ok(Number.isFinite(roofAt(adjacent,x,-123.801)));
 }
}
for(const h of [...prev,...pair])console.log(h.seed,openings(new MeshKit(),h,2026).map(w=>w.floors.map(a=>a.length)));
const court={centre:[-301.4,-121.7],n:[-1,-.28],tilt:.4,level:33.7,span:16};
const frames=[
 ['До · двор',prev,court],['После · двор',pair,court],
 ['Кромка и выступ',pair,{centre:[-298.8,-123.5],n:[-.6,1],tilt:.66,level:39,span:7.8}],
 ['Стык над улицей',pair,{centre:[-292.3,-123.7],n:[1,.62],tilt:.43,level:37.5,span:8}],
 ['Со стороны улицы',pair,{centre:[-291.7,-124.4],n:[1,-.1],tilt:-.14,level:32,span:19}],
 ['№3438 и №5683 сверху',pair,{centre:[-299.5,-125.9],n:[0,1],tilt:Math.PI/2,level:37,span:20}]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('luz-5683-court.png',import.meta.url)));
