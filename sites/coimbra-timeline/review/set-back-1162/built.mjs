// Where the BUILT roof and wall stand behind the edge of the plot, against the laser of 2024. First: node .../roof-fit/walls.mjs > tmp/walls.txt, then this file, from the root.
import {readFileSync,writeFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';import {buildHouse} from '../../../../lib/town/houses.ts';
import {todayOutlines} from '../../../../scripts/town/seen.mjs';import {outlineSeed} from '../../../../scripts/town/plots.mjs';
const num=new Map();todayOutlines().forEach((o,i)=>{if(o)num.set(i,outlineSeed(o.m))});
const T=new Map(JSON.parse(gunzipSync(readFileSync(process.argv[2]??'public/today/town.json.gz'))).houses.map(h=>[h.seed,h]));
const W=5200,grid=n=>{const b=readFileSync(`node_modules/.cache/coimbra-lidar/${n}.bin`);return new Uint16Array(b.buffer,b.byteOffset,b.length/2)},R=grid('roof');
const las=(x,z)=>(R[(Math.round(z)+3000)*W+Math.round(x)+2200]??0)/100;
const out=[];
for(const l of readFileSync('tmp/walls.txt','utf8').split('\n')){const m=l.match(/^№(\d+) стена (\d+), ([\d.]+) м: крыша (.*?) ·/);if(!m)continue;
 const seed=num.get(+m[1])??+m[1],h=T.get(seed);if(!h){console.log(m[1],'нет в срезе');continue}
 const o=h.outline,e=+m[2],[x,z]=o[e],[p,q]=o[(e+1)%o.length],L=Math.hypot(p-x,q-z),u=[(p-x)/L,(q-z)/L];
 const area=o.reduce((s,[a,b],i)=>{const[c,d]=o[(i+1)%o.length];return s+a*d-c*b},0),v=area>0?[-u[1],u[0]]:[u[1],-u[0]];
 const kit=new MeshKit();buildHouse(kit,h,2026,0);const tris=[];
 for(const g of kit.finish().values()){const P=g.getAttribute('position'),I=g.getIndex(),n=I?I.count:P.count,k=i=>I?I.getX(i):i;
  for(let i=0;i<n;i+=3){const t=[0,1,2].map(j=>{const c=k(i+j),X=P.getX(c)-x,Z=P.getZ(c)-z;return[X*u[0]+Z*u[1],X*v[0]+Z*v[1],P.getY(c)]});tris.push(t)}}
 // in the wall's own frame (s along, d inwards): the highest point of the model in each cell of .25 m
 const S=Math.floor(L/.5),D=40,top=new Float32Array(S*D).fill(-1e9);
 for(const[a,b,c]of tris){const det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(det)<1e-7)continue;
  for(let i=0;i<S;i++){const s=(i+.5)*L/S;if(s<Math.min(a[0],b[0],c[0])||s>Math.max(a[0],b[0],c[0]))continue;
   for(let j=0;j<D;j++){const d=-2+(j+.5)*.25,A=((s-a[0])*(c[1]-a[1])-(c[0]-a[0])*(d-a[1]))/det,B=((b[0]-a[0])*(d-a[1])-(s-a[0])*(b[1]-a[1]))/det;if(A<0||B<0||A+B>1)continue;const y=a[2]+A*(b[2]-a[2])+B*(c[2]-a[2]);if(y>top[i*D+j])top[i*D+j]=y}}}
 const mid=a=>a.sort((a,b)=>a-b)[a.length>>1],mod=[],las_=[];
 for(let i=0;i<S;i++){let j=0;while(j<D&&!(top[i*D+j]>h.floor+1.5))j++;mod.push(-2+j*.25);
  const s=(i+.5)*L/S;let d=-2;for(;d<8;d+=.25)if(las(x+u[0]*s+v[0]*d-.6,z+u[1]*s+v[1]*d+.5)>h.floor+1.5)break;las_.push(d)}
 // the lowest wall of the model: vertical triangles facing out at the ground storey
 const wall=mid(tris.filter(t=>{const d=t.map(p=>p[1]);return Math.max(...d)-Math.min(...d)<.02&&Math.min(...t.map(p=>p[2]))<h.floor+1&&Math.max(...t.map(p=>p[2]))-Math.min(...t.map(p=>p[2]))>1&&Math.max(...t.map(p=>p[0]))-Math.min(...t.map(p=>p[0]))>1&&d[0]>-1&&d[0]<5}).map(t=>t[1][1]));
 out.push([+m[1],seed,e,L,mid(mod),mid(las_),wall]);}
out.sort((a,b)=>(b[5]-b[4])-(a[5]-a[4]));
for(const[a,s,e,L,M,K,w]of out)console.log(`№${a} house-${s} стена ${e} ${L.toFixed(1)} м · край крыши: модель ${M.toFixed(2)}, лазер ${K.toFixed(2)}, разница ${(K-M).toFixed(2)} · стена первого этажа на ${w===undefined?'?':w.toFixed(2)}`);
