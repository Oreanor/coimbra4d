// Model roof against DGT class 6 (May-July 2024) in each metre cell inside the wall line. From the project root:
//   node --experimental-strip-types sites/coimbra-timeline/review/check-roof-lidar.mjs 4555 2828
// TOWN=path reads another town.json.gz. The grid is made by data-in/lidar_grid.py. Heights in metres above sea level.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {readOutlines,inside} from '../../../scripts/town/outlines.mjs';
import {outlineSeed} from '../../../scripts/town/plots.mjs';
import {buildHouse} from '../../../lib/town/houses.ts';
import {MeshKit} from '../../../src/world3d/landmarks/meshKit.ts';
const town=JSON.parse(gunzipSync(readFileSync(process.env.TOWN||'public/today/town.json.gz'))),by=new Map(town.houses.map(h=>[h.seed,h])),ol=readOutlines();
const laser=readFileSync('node_modules/.cache/coimbra-lidar/roof.bin');
const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},q=(a,t)=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(t*(a.length-1))]};
const core=(r,x,z)=>inside(r,x,z)&&r.every(([a,b],i)=>{const [u,v]=r[(i+1)%r.length],dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a-t*dx,z-b-t*dz)>=.8});
export function check(no){
  const h=by.get(outlineSeed(ol[no].m));if(!h)return {no,flag:'missing'};
  const r=h.outline??ol[no].ring,xs=r.map(p=>p[0]),zs=r.map(p=>p[1]),cells=[];
  for(let x=Math.floor(Math.min(...xs))+.5;x<Math.max(...xs);x++)for(let z=Math.floor(Math.min(...zs))+.5;z<Math.max(...zs);z++){
    if(!core(r,x,z)||h.courts?.rings.some(c=>inside(c,x,z)))continue;
    cells.push({x,z,y:laser.readUInt16LE(2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200))*.01,m:-Infinity});}
  const kit=new MeshKit();buildHouse(kit,h,2026,0);
  for(const a of kit.parts.values())for(let i=0;i<a.length;i+=18){
    const x=a[i],y=a[i+1],z=a[i+2],u=a[i+6],v=a[i+7],w=a[i+8],p=a[i+12],s=a[i+13],t=a[i+14],det=(u-x)*(t-z)-(w-z)*(p-x);
    if(Math.abs(det)<1e-8)continue;
    for(const c of cells){const b=((c.x-x)*(t-z)-(c.z-z)*(p-x))/det,d=((u-x)*(c.z-z)-(w-z)*(c.x-x))/det;if(b>=-1e-7&&d>=-1e-7&&b+d<=1.0000001)c.m=Math.max(c.m,y+b*(v-y)+d*(s-y));}}
  const pair=cells.filter(c=>c.y>0&&c.m>0),diff=pair.map(c=>c.y-c.m);
  // slope of both surfaces across the first wall: near third against far third
  return {no,cells:cells.length,pairs:pair.length,floor:h.floor,laserLow:+q(pair.map(c=>c.y),.1)?.toFixed(2),laserHigh:+q(pair.map(c=>c.y),.95)?.toFixed(2),
    modelLow:+q(pair.map(c=>c.m),.1)?.toFixed(2),modelHigh:+q(pair.map(c=>c.m),.95)?.toFixed(2),delta:+med(diff).toFixed(2),mae:+med(diff.map(Math.abs)).toFixed(2),p90:+q(diff.map(Math.abs),.9)?.toFixed(2)};
}
if(process.argv[1].endsWith('check-roof-lidar.mjs'))console.table(process.argv.slice(2).map(n=>check(+n)));
