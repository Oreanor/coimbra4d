// Top of the built model against the laser of 2024, by cells of 1 x 1 m, from the root of the project:
//   node --no-warnings --experimental-strip-types sites/coimbra-timeline/review/roof-fit/top.mjs tmp/roofs.json SEED...
// Prints how many cells are more than a metre out, and how many have open ground under the outline where the laser
// met no roof: a row of those along a wall means the real wall stands further in; the file it writes is what fit.py reads.
import {readFileSync,writeFileSync,openSync,readSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';import {buildHouse} from '../../../../lib/town/houses.ts';
const T=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses,[,,out,...seeds]=process.argv;
const R=openSync('node_modules/.cache/coimbra-lidar/roof.bin','r'),B=Buffer.alloc(2);
const G=openSync('node_modules/.cache/coimbra-lidar/ground.bin','r');
const at=(x,z,file=R)=>{readSync(file,B,0,2,2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200));return B.readUInt16LE(0)/100};
const inside=(r,x,z)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[c,d]=r[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k};
const near=(r,x,z)=>{let m=1e9;for(let i=0;i<r.length;i++){const[a,b]=r[i],[c,d]=r[(i+1)%r.length],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-t*u,z-b-t*v))}return m};
const res=[];
for(const s of seeds.map(Number)){const h=T.find(v=>v.seed===s),o=h.outline;if(!o){console.log(s,'no outline');continue}
 const xs=o.map(p=>p[0]),zs=o.map(p=>p[1]),x0=Math.floor(Math.min(...xs)),x1=Math.ceil(Math.max(...xs)),z0=Math.floor(Math.min(...zs)),z1=Math.ceil(Math.max(...zs)),W=x1-x0,H=z1-z0;
 const top=new Float32Array(W*H).fill(-1e9),kit=new MeshKit();buildHouse(kit,h,2026,1);
 const cells=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(inside(o,x0+i+.5,z0+j+.5))cells.push([i,j]);
 for(const g of kit.finish().values()){const p=g.getAttribute('position'),ix=g.getIndex(),n=ix?ix.count:p.count,q=k=>ix?ix.getX(k):k;
  for(let k=0;k<n;k+=3){const[a,b,c]=[q(k),q(k+1),q(k+2)],ax=p.getX(a),az=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c),D=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(Math.abs(D)<1e-7)continue;
   for(let j=Math.max(0,Math.floor(Math.min(az,bz,cz)-z0-.5));j<=Math.min(H-1,Math.ceil(Math.max(az,bz,cz)-z0));j++)for(let i=Math.max(0,Math.floor(Math.min(ax,bx,cx)-x0-.5));i<=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx)-x0));i++){
    const x=x0+i+.5,z=z0+j+.5,u=((x-ax)*(cz-az)-(cx-ax)*(z-az))/D,v=((bx-ax)*(z-az)-(x-ax)*(bz-az))/D;if(u<0||v<0||u+v>1)continue;const y=p.getY(a)+u*(p.getY(b)-p.getY(a))+v*(p.getY(c)-p.getY(a));if(y>top[j*W+i])top[j*W+i]=y}}}
 let n=0,bad=0,hi=0,lo=0,open=0;const C=[];for(const[i,j]of cells){const x=x0+i+.5,z=z0+j+.5,l=at(x,z),m=top[j*W+i],e=near(o,x,z);C.push([x,z,+l.toFixed(2),+m.toFixed(2),+e.toFixed(2)]);if(e<.7)continue;if(l<5){if(at(x,z,G)>5)open++;continue}n++;const d=l-m;if(Math.abs(d)>1){bad++;d>0?hi++:lo++}}
 const L=h.lidar??{};console.log(s,`клеток ${n}, хуже 1 м ${bad} (${Math.round(100*bad/Math.max(1,n))}%), лазер выше ${hi}, ниже ${lo}, открытая земля под контуром ${open}`);res.push({seed:s,outline:o,floor:h.floor,cells:C,adj:h.adjoining??null,snap:L});}
writeFileSync(out,JSON.stringify(res));
