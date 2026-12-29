// Usage and source of the point table in terrace-wall.md.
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

const town = JSON.parse(gunzipSync(readFileSync(process.argv[3] ?? 'public/today/town.json.gz')));
const pts = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(s => s.split(' ').map(Number));



const [main,high,flat,other]=[390132710,739473732,2076597514,1575870266].map(seed=>town.houses.find(o=>o.seed===seed));
const opposite=town.houses.find(o=>o.seed===242864365);
const homes=[main,high,flat,other,opposite];
const prev=structuredClone(homes);
prev[2].front.profile.parts[0].masonry.length=2;
delete prev[1].front.profile.parts[0].masonry;
delete prev[3].front.profile.parts[1].covers;
for(const i of [1,2,3]){
 const windows=h=>openings(new MeshKit(),h,2026).map(w=>w.floors.map(f=>f.map(o=>[o.u,o.half,o.y0,o.y1])));
 assert.deepEqual(windows(homes[i]),windows(prev[i]));
}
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
 const before=distance(mesh(prev,lod)), after=distance(mesh(homes,lod));
 const data=rows.map(p=>[...p.slice(0,3),before(p),after(p)]);
 const original=data.filter(a=>a[3]>.3), left=data.filter(a=>a[4]>.3);
 assert.equal(original.length,[11,11,12][lod]);
 assert.equal(left.length,[2,3,3][lod]);
 assert.ok(left.every(a=>a[3]>.3));
 console.log('remaining',left.map(a=>a.map(v=>+v.toFixed(3))));
 console.log(lod,original.length,left.length,'new',left.filter(a=>a[3]<=.3).length,'max',Math.max(...data.map(a=>a[4])));
 if(!lod) {
  console.log(original.map(a=>a.map(v=>+v.toFixed(3))));
  writeFileSync(new URL('terrace-wall.tsv',import.meta.url),['X м\tZ м\tLiDAR м\tДо м\tПосле м',...original.map(a=>a.map(n=>n.toFixed(4)).join('\t')),''].join('\n'));
 }
}
const court={centre:[-302.1,-141.6],n:[-.6,-1],tilt:.35,level:25,span:9};
const frames=[
 ['Северная стена до',prev.slice(0,4),court],['После · открытый разрез',homes.slice(0,4),court],
 ['Нижние выступы',homes.slice(0,4),{...court,centre:[-301.6,-141.6],n:[-.85,-1],level:27,span:4.7}],
 ['Стена №5617',homes.slice(0,4),{...court,centre:[-300.8,-138.3],n:[-1,-.5],level:35.4,span:7}],
 ['Свес №5502',homes,{...court,centre:[-300.4,-142],n:[-1,.55],level:41,span:6}],
 ['Вид с запада',homes,{...court,centre:[-303,-141],n:[-1,.3],level:34,tilt:.63,span:18}]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('terrace-wall.png',import.meta.url)));
