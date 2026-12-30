// Independent: LiDAR class 6 cells inside each measured facet, not the planes the model was built from
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {inside} from '../../../../scripts/town/outlines.mjs';
import {buildHouse} from '../../../../lib/town/houses.ts';import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';
const town=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')));
const laser=readFileSync('node_modules/.cache/coimbra-lidar/roof.bin');
const at=(x,z)=>laser.readUInt16LE(2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200))*.01;
const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?+a[a.length>>1].toFixed(2):NaN};
function plane(p){let s=Array(9).fill(0),t=[0,0,0];for(const [x,z,y] of p){const v=[x,z,1];for(let i=0;i<3;i++){t[i]+=v[i]*y;for(let j=0;j<3;j++)s[i*3+j]+=v[i]*v[j]}}
 const d=(m)=>m[0]*(m[4]*m[8]-m[5]*m[7])-m[1]*(m[3]*m[8]-m[5]*m[6])+m[2]*(m[3]*m[7]-m[4]*m[6]),D=d(s);return [0,1,2].map(c=>{const m=[...s];for(let r=0;r<3;r++)m[r*3+c]=t[r];return d(m)/D})}
for(const seed of [1584936231,1944802978]){
  const h=town.houses.find(h=>h.seed===seed),kit=new MeshKit();buildHouse(kit,h,2026,0);
  const facets=new Map();
  for(const [mat,g] of kit.finish()){if(!['tile','gravel','slate'].includes(mat))continue;const p=g.getAttribute('position'),n=g.getAttribute('normal');
    for(let i=0;i<p.count;i+=3){if(n.getY(i)<.3)continue;const t=[0,1,2].map(k=>[p.getX(i+k),p.getZ(i+k),p.getY(i+k)]),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),c=(nx*t[0][0]+nz*t[0][1])/ny+t[0][2];
      const key=[mat,ny.toFixed(4),(nx/ny).toFixed(2),(nz/ny).toFixed(2),c.toFixed(1)].join(' ');if(!facets.has(key))facets.set(key,{nx,ny,nz,c,tri:[]});facets.get(key).tri.push(t)}}
  console.log('==',seed,h.at);
  for(const [key,f] of facets){const cells=[];let area=0;
    for(const t of f.tri){const r=t.map(p=>[p[0],p[1]]);area+=Math.abs((r[1][0]-r[0][0])*(r[2][1]-r[0][1])-(r[2][0]-r[0][0])*(r[1][1]-r[0][1]))/2;
      const xs=r.map(p=>p[0]),zs=r.map(p=>p[1]);
      for(let x=Math.floor(Math.min(...xs))+.5;x<Math.max(...xs);x++)for(let z=Math.floor(Math.min(...zs))+.5;z<Math.max(...zs);z++)if(inside(r,x,z)){const y=at(x,z);if(y>0)cells.push([x,z,y,f.c-(f.nx*x+f.nz*z)/f.ny])}}
    const diff=cells.map(c=>c[2]-c[3]),near=cells.filter((c,i)=>Math.abs(diff[i]-med(diff))<1),pl=near.length>8?plane(near):null;
    if(area<2&&!cells.length)continue;
    console.log(key,'area',area.toFixed(1),'cells',cells.length,'median',med(diff),'mae',med(diff.map(Math.abs)),pl?'LiDAR ny '+(1/Math.hypot(pl[0],1,pl[1])).toFixed(3):'')}
}
