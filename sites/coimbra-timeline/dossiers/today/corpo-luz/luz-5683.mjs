// Usage and source of the point table in luz-5683.md.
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

const [south,north]=[438317278,246396576].map(seed=>town.houses.find(o=>o.seed===seed));
// Retain the original court for this historical comparison only.
// The measured lower canopy and street return are checked in luz-5683-court.mjs.
const courtyard=north.front.profile.parts[1];
if (courtyard.covers) {
  courtyard.ring.splice(2,2,[-301.3,-123.8],[-301.3,-117.9]);
  delete courtyard.masonry;
  delete courtyard.covers;
}
const oldSouth=structuredClone(south),oldNorth={...north,front:{bays:3,up:'w',wall:'plaster'}};
const [oldStrip,oldHigh]=oldSouth.front.profile.parts;
oldStrip.ring[1]=[-291.7,-117.4];
oldStrip.ring[2]=oldHigh.ring[1]=[-292.96,-117.465625];
oldHigh.overhang[1]=[-292.65,-117.44947916666668];
oldSouth.front.shopfronts[1].doorSpan=[.34,.66];
const pair=[south,north], prev=[oldSouth,oldNorth];
const part=(h,i)=>({...h,front:{...h.front,profile:{...h.front.profile,parts:[h.front.profile.parts[i]]}}});
const mesh=(homes,lod=0)=>{
  const k=new MeshKit();
  for(const h of homes) buildHouse(k,h,2026,lod);
  return k;
};
const [low,high]=north.front.profile.parts;
const rows=pts.filter(([x,z])=>inside(south.outline,x,z)||inside(north.outline,x,z));
const original=mesh(prev);
const streetHits=rows.filter(([x,z,y])=>inside(south.outline,x,z)&&x>-292.60&&z<-116.82&&y>36);
const six=streetHits.filter(([x,z,y])=>Math.abs(y-roofAt(original,x,z))>1);
console.log('other street returns',streetHits.filter(p=>!six.includes(p)));
const eight=rows.filter(([x,z,h])=>inside(south.outline,x,z)&&x>-293&&h>35.3&&h<35.6);
assert.equal(six.length,6);
assert.equal(eight.length,8);
const error=(k,[x,z,h])=>Math.abs(h-roofAt(k,x,z));
const maxError=(k,points)=>Math.max(...points.map(p=>error(k,p)));
for(const h of pair) console.log(h.seed,openings(new MeshKit(),h,2026).map(w=>w.floors.map(a=>a.length)));
for(const lod of [0,1,2]){
  const old=mesh(prev,lod), current=mesh(pair,lod);
  const a=mesh([part(south,0)],lod), b=mesh([part(north,0)],lod), c=mesh([part(north,1)],lod);
  assert.ok(maxError(a,eight)<.021);
  const closest=p=>Math.min(error(current,p),error(a,p),error(b,p));
  for (const p of streetHits) {
    const diff=error(p[2]<37 ? b : c,p);
    if(!lod) console.log(...p,'before, after',error(old,p).toFixed(3),diff.toFixed(3));
    assert.ok(diff<(p[2]<37 ? .10 : .20));
  }
  for(const house of pair) {
    const sample=rows.filter(([x,z])=>inside(house.outline,x,z));
    const stats=fn=>{
      const errors=sample.map(fn).sort((a,b)=>a-b);
      assert.ok(Number.isFinite(errors.at(-1)));
      return [errors[errors.length>>1].toFixed(3),errors.filter(e=>e>1).length];
    };
    console.log(lod,house.seed,sample.length,'old, new, both levels',stats(p=>error(old,p)),stats(p=>error(current,p)),stats(closest));
  }
  // Sample separately built houses to expose even narrow holes at the joint.
  const s=mesh([south],lod), n=mesh([north],lod);
  let count=0;
  for(const [from,to] of [[low.ring[0],high.ring[0]],[high.ring[0],high.ring[3]]]){
    const [x,z]=from, dx=to[0]-x,dz=to[1]-z, k=Math.ceil(Math.hypot(dx,dz)*100);
    for(let i=0;i<k;i++) {
      const t=(i+.5)/k;
      for(const [m,d] of [[s,.001],[n,-.001]])assert.ok(Number.isFinite(roofAt(m,x+t*dx,z+t*dz+d)));
      count++;
    }
  }
  console.log('sections',count);
}
const front={centre:[-291.7,-118.9],n:[1,.03],tilt:-.14,level:33.9,span:12.9};
const frames=[
 ['До · №5683 справа',prev,front],['После · четыре окна в ряду',pair,front],
 ['Стык двух свесов',pair,{...front,centre:[-292.5,-116.85],n:[1,.68],level:36.4,tilt:.46,span:6.3}],
 ['Улица с севера',pair,{...front,n:[1,-1.15],tilt:-.39,level:33.4,span:11.5}],
 ['Входы и витрина',pair,{...front,n:[1,.38],centre:[-291.7,-120],level:26,span:8.7}],
 ['Оба конька со двора',pair,{centre:[-296.5,-118.8],n:[-1,-.28],tilt:.79,level:38.2,span:14.5}]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('luz-5683.png',import.meta.url)));
