import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../../../../../../src/world3d/landmarks/meshKit.ts';
import {buildHouse,openings} from '../../../../../../lib/town/houses.ts';
import {Raycaster,Mesh,MeshBasicMaterial,DoubleSide,Vector3} from 'three';
import {viewGeometry} from '../../../../review/roof-view.mjs';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const town=JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz'))).houses;
const by=id=>town.find(h=>h.seed===id);
const kitFor=houses=>{const k=new MeshKit();for(const h of houses)buildHouse(k,h,2026,0);return k;};
const sheets=async(name,frames,w=360,geometries=homes=>kitFor(homes).finish())=>{
 const layers=[],gap=8,row=w+48;
 for(const [i,[text,homes,centre,n,level,span,tilt=.25]] of frames.entries()){
 const left=gap+i%3*(w+gap),top=Math.floor(i/3)*row;
 const title=`<svg width="${w}" height="40"><text x="4" y="27" font-family="Arial" font-size="16" fill="#1c3640">${text}</text></svg>`;
 layers.push({input:Buffer.from(title),left,top});
 const meshes=Array.from(geometries(homes),([name,g])=>[name.startsWith('glass')?'glass':name,g]);
 const frame={centre,n:[n[0]-.48*n[1],n[1]+.48*n[0]],level,span,tilt};
 layers.push({input:await viewGeometry(meshes,frame,w),left,top:top+40});
 }
 await sharp({create:{width:w*3+gap*4,height:row*Math.ceil(frames.length/3),channels:3,background:'#f9faf7'}}).composite(layers).png().toFile(fileURLToPath(new URL(name,import.meta.url)));
};

import {inside} from '../../../../../../scripts/town/outlines.mjs';
import {roofAt} from '../court-geometry.mjs';
import assert from 'node:assert/strict';
export {by,kitFor,sheets};
export function check(file,ids,nos,limit=.1){
const prev=JSON.parse(fs.readFileSync(new URL(file,import.meta.url)));
const houses=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3])):ids.map(by);
const raw=fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).map(s=>s.split(' ').map(Number));
const area=houses.flatMap(h=>h.outline);
const others=town.filter(h=>!ids.includes(h.seed)&&h.outline?.some(([x,z])=>area.some(([a,b])=>Math.abs(x-a)<12&&Math.abs(z-b)<12)));
const mat=new MeshBasicMaterial({side:DoubleSide});
const collision=[...houses,...others].flatMap(h=>Array.from(kitFor([h]).finish(),([name,g])=>{
 const mesh=new Mesh(g,mat);mesh.name=String(h.seed);return mesh;
}));
const ray=new Raycaster();
for(const [i,h] of houses.entries()){
 const old=kitFor([prev[i]]),now=kitFor([h]);
 const sample=raw.filter(([x,z])=>inside(h.outline,x,z));
 const change=[old,now].map(k=>{
  // Include exposed white terrace triangles, which roofAt normally skips.
  if (k===now && h.front?.profile?.parts?.some(w=>w.finish==='white') && k.parts.has('white')) k.parts.set('tile-white',k.parts.get('white'));
  if (k.parts.has('gravel')) k.parts.set('tile-gravel',k.parts.get('gravel'));
  // A measured stack replaces tiles inside its footprint.
  const stacks=k===now ? (h.front?.profile?.measured?.roof.caps??[]).filter(c=>c.chimney && !c.plane[0] && !c.plane[1]) : [];
  const delta=sample.map(([x,z,y])=>Math.abs((stacks.find(c=>inside(c.ring,x,z))?.plane[2]??roofAt(k,x,z))-y)).sort((a,b)=>a-b);
  return [delta[Math.floor(delta.length/2)].toFixed(2),delta.filter(a=>a>1).length];
 });
 const obstacles=collision.filter(m=>m.name!==String(h.seed));
 const rings=h.front?.profile?.parts?.map(p=>p.ring)??[h.outline];
 const index=rings.flatMap(r=>r.map((a,j)=>[a,r[(j+1)%r.length]]));
 const walls=openings(new MeshKit(),h,2026);
 const hits=new Set();
 for(const [j,w] of walls.entries()){
  const [a,b]=index[j];
  const along=new Vector3(b[0]-a[0],0,b[1]-a[1]).normalize(),normal=new Vector3(-along.z,0,along.x);
  const mid=new Vector3((a[0]+b[0])/2,h.floor,(a[1]+b[1])/2);
  for(const [k,row] of w.floors.entries()) for(const o of row){
   for(const du of [0,o.half+.06,-o.half-.06])for(const dy of [o.y0+.08,(o.y0+o.y1)/2,o.y1-.03]){
    const p=mid.clone().addScaledVector(along,o.u+du);p.y+=w.levels[k]+dy;
    ray.far=o.balcony?.85:.19;ray.set(p.addScaledVector(normal,-.025),normal);
    const m=ray.intersectObjects(obstacles,false)[0];
    if(m)hits.add([j,k+1,o.u.toFixed(1),m.object.name].join('/'));
   }
  }
 }
 if(limit){assert.ok(+change[1][0]<(Array.isArray(limit)?limit[i]:limit));assert.equal(hits.size,0,JSON.stringify([...hits]));}
 console.log(nos[i],sample.length,change, walls.map(w=>w.floors.map(f=>f.length).join('')).join('|'),[...hits]);
}
return {prev,houses};
}
