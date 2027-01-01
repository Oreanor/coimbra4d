// model from above against the laser survey, 1 m cells, absolute heights
import {readFileSync,openSync,readSync,writeFileSync} from 'node:fs';import sharp from 'sharp';
import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';import {frameOf,groundFrom} from '../../../../lib/town/build.ts';
import {MONUMENTS} from '../../../../lib/town/monuments/index.ts';import {buildWall} from '../../../../lib/town/walls.ts';import {buildWay} from '../../../../lib/town/ways.ts';
import {groundOf} from '../../../../scripts/town/ground.mjs';import {gunzipSync} from 'node:zlib';import {readCity,reliefOf,settled} from '../../../../scripts/town/bake.mjs';
const R={prison:[480,130,800,360],barracks:[490,350,660,490],lagrimas:[-740,1090,-540,1260],spring:[-880,1290,-740,1400],celas:[1090,-770,1215,-630],unistadium:[-930,250,-650,520],citystadium:[1410,380,1660,700],stadiumsouth:[1420,560,1650,800],townhall:[-330,-285,-225,-185],almedina:[-300,-10,-225,65],ponteSC:[-490,225,-320,440],pedroines:[-10,1075,240,1190],acude:[-1345,-795,-1140,-625],rainha:[-70,1770,340,1870],quayW:[-575,40,-370,260],quayE:[-290,310,-140,560]};
const f=openSync('node_modules/.cache/coimbra-lidar/roof.bin'),W0=5200;
const lidar=([x0,z0,x1,z1])=>{const W=x1-x0,H=z1-z0,g=new Float32Array(W*H),b=Buffer.alloc(W*2);for(let j=0;j<H;j++){readSync(f,b,0,W*2,((z0+j+3000)*W0+x0+2200)*2);for(let i=0;i<W;i++)g[j*W+i]=b.readUInt16LE(i*2)/100}return g};
const ground=await groundOf(reliefOf('today')),city=readCity(),baked=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz'))),town={streets:baked.streets,walls:baked.walls,monuments:city.monuments.filter(m=>m.from<=2026&&(m.to===undefined||m.to>2026)).map(m=>({...(baked.monuments.find(b=>b.id===m.id)??{}),...m})).map(m=>settled(m,ground))},only=(process.argv[2]||'').split(',').filter(Boolean);
const inBox=(p,[x0,z0,x1,z1],m)=>p[0]>x0-m&&p[0]<x1+m&&p[1]>z0-m&&p[1]<z1+m;
const out=[];
for(const [name,r] of Object.entries(R)){if(only.length&&!only.includes(name))continue;const [x0,z0,x1,z1]=r,W=x1-x0,H=z1-z0,g=new Float32Array(W*H).fill(-99),own=new Int16Array(W*H).fill(-1),names=[];
 const put=(kit,mat,id)=>{const n=names.push(id)-1;for(const [,q] of kit.finish()){if(mat)q.applyMatrix4(mat);const p=q.getAttribute('position');for(let i=0;i<p.count;i+=3){const v=[0,1,2].map(k=>[p.getX(i+k)-x0,p.getY(i+k),p.getZ(i+k)-z0]);const D=(v[1][2]-v[2][2])*(v[0][0]-v[2][0])+(v[2][0]-v[1][0])*(v[0][2]-v[2][2]);if(Math.abs(D)<1e-6)continue;
  for(let X=Math.max(0,Math.floor(Math.min(v[0][0],v[1][0],v[2][0])));X<=Math.min(W-1,Math.ceil(Math.max(v[0][0],v[1][0],v[2][0])));X++)for(let Z=Math.max(0,Math.floor(Math.min(v[0][2],v[1][2],v[2][2])));Z<=Math.min(H-1,Math.ceil(Math.max(v[0][2],v[1][2],v[2][2])));Z++){const x=X+.5,z=Z+.5,a=((v[1][2]-v[2][2])*(x-v[2][0])+(v[2][0]-v[1][0])*(z-v[2][2]))/D,b=((v[2][2]-v[0][2])*(x-v[2][0])+(v[0][0]-v[2][0])*(z-v[2][2]))/D;if(a<0||b<0||a+b>1)continue;const y=a*v[0][1]+b*v[1][1]+(1-a-b)*v[2][1],k=Z*W+X;if(y>g[k]){g[k]=y;own[k]=n}}}}};
 for(const m of town.monuments)if(inBox(m.at,r,120)&&MONUMENTS[m.kind]){const k=new MeshKit();try{MONUMENTS[m.kind](k,m,groundFrom(m.at,m.turn,m.floor,ground),0,2026);put(k,frameOf(m.at,m.turn,m.floor),m.id)}catch(e){console.log('fail',m.id,String(e).slice(0,80))}}
 for(const w of town.walls)if(w.line.some(p=>inBox(p,r,60))){const k=new MeshKit();buildWall(k,w,ground,0,2026);put(k,null,'wall:'+w.id)}
 for(const s of town.streets)if(s.kind==='bridge'&&s.line.some(p=>inBox(p,r,60))){const k=new MeshKit();buildWay(k,s,ground,0,2026,town.streets);put(k,null,'bridge:'+s.id)}
 const L=lidar(r),G=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)G[j*W+i]=ground(x0+i+.5,z0+j+.5);
 const st={};for(let k=0;k<W*H;k++){if(own[k]<0||!L[k])continue;const s=st[names[own[k]]]??={d:[],lo:0,n:0};if(g[k]-G[k]<1.5)continue;s.n++;s.d.push(g[k]-L[k])}
 // the drawn ground against bare survey ground: cells with nothing on them
 const free=[];for(let k=0;k<W*H;k+=7)if(own[k]<0&&L[k]&&Math.abs(L[k]-G[k])<1.5)free.push(L[k]-G[k]);free.sort((a,b)=>a-b);
 console.log('##',name,'ground bias',(free[free.length>>1]??NaN).toFixed(2));
 for(const [id,s] of Object.entries(st)){if(s.n<8)continue;const d=s.d.sort((a,b)=>a-b),q=t=>d[Math.floor(t*(d.length-1))].toFixed(1);console.log('  ',id,'cells',s.n,'model-lidar p10/50/90',q(.1),q(.5),q(.9),'| >3m off',(100*d.filter(v=>Math.abs(v)>3).length/s.n).toFixed(0)+'%')}
 const px=(f)=>{const b=Buffer.alloc(W*H*3);for(let k=0;k<W*H;k++){const c=f(k);b[k*3]=c[0];b[k*3+1]=c[1];b[k*3+2]=c[2]}return b};
 const top=[...L].map((v,k)=>v-G[k]).sort((a,b)=>a-b)[Math.floor(W*H*.995)]||20,sh=v=>{const t=Math.max(0,Math.min(1,v/Math.max(8,top)));return [t*255,t*255,40+t*215]};
 const im=[px(k=>L[k]?sh(L[k]-G[k]):[90,0,0]),px(k=>own[k]<0?[30,50,30]:sh(g[k]-G[k])),px(k=>{if(own[k]<0)return L[k]-G[k]>3?[0,90,0]:[245,245,245];const d=g[k]-L[k];if(!L[k])return[120,120,120];const t=Math.min(1,Math.abs(d)/6);return d>0?[255,255*(1-t),255*(1-t)]:[255*(1-t),255*(1-t),255]})];
 const S=Math.max(1,Math.min(4,Math.floor(620/W))),parts=await Promise.all(im.map(b=>sharp(b,{raw:{width:W,height:H,channels:3}}).resize(W*S,H*S,{kernel:'nearest'}).png().toBuffer()));
 await sharp({create:{width:W*S*3+12,height:H*S,channels:3,background:'#fff'}}).composite(parts.map((input,i)=>({input,left:i*(W*S+6),top:0}))).png().toFile(''+(process.env.OUT||'tmp')+'/'+name+'.png');}
