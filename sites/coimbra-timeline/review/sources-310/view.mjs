// A look at monuments from the code, without a bake: node --experimental-strip-types view.mjs out.png year x z eye tx tz teye fov [detail] (heights over the sea; eye 'g+1.6' stands on the ground)
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import sharp from 'sharp';
import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';import {frameOf,groundFrom} from '../../../../lib/town/build.ts';
import {MONUMENTS} from '../../../../lib/town/monuments/index.ts';import {PALETTE} from '../../../../lib/town/palette.ts';import {buildHouse} from '../../../../lib/town/houses.ts';
import {cutsOf} from '../../../../lib/looks/groundCuts.ts';import {inCut} from '../../../../lib/town/groundCut.ts';
import {groundOf} from '../../../../scripts/town/ground.mjs';import {readCity,reliefOf} from '../../../../scripts/town/bake.mjs';
const [out,year,...a]=process.argv.slice(2),Y=+year,ground=await groundOf(reliefOf(Y>1950?'today':'y'+Y)),h=(s,x,z)=>s.startsWith('g')?ground(x,z)+Number(s.slice(1)):Number(s);
const x=+a[0],z=+a[1],e=h(a[2],x,z),tx=+a[3],tz=+a[4],te=h(a[5],tx,tz),fov=+a[6],D=+(a[7]??0),W=1200,H=800,S=W/2/Math.tan(fov*Math.PI/360);
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],nm=p=>{const l=Math.hypot(...p)||1;return p.map(v=>v/l)};
const F=nm(sub([tx,te,tz],[x,e,z])),Rt=nm(cr(F,[0,1,0])),Up=cr(Rt,F),px=Buffer.alloc(W*H*3),zb=new Float32Array(W*H).fill(1e9);for(let i=0;i<W*H;i++){px[i*3]=190;px[i*3+1]=212;px[i*3+2]=232}
const sun=nm([-.45,.8,-.35]),col=m=>{const c=PALETTE[m];const v=typeof c==='number'?c:typeof c==='string'?parseInt(c.slice(1),16):c?.color!==undefined?(typeof c.color==='number'?c.color:parseInt(String(c.color).slice(1),16)):0xaaaaaa;return[v>>16&255,v>>8&255,v&255]};
function face(P,c){const C=P.map(p=>{const d=sub(p,[x,e,z]);return[dot(d,Rt),dot(d,Up),dot(d,F)]});const Q=[];for(let i=0;i<3;i++){const p=C[i],q=C[(i+1)%3];if(p[2]>.3)Q.push(p);if((p[2]>.3)!==(q[2]>.3)){const t=(.3-p[2])/(q[2]-p[2]);Q.push(p.map((v,k)=>v+(q[k]-v)*t))}}if(Q.length<3)return;
 const n=nm(cr(sub(P[1],P[0]),sub(P[2],P[0])));if(dot(n,sub([x,e,z],P[0]))<0)return;const l=.62+.42*Math.max(0,dot(n,sun)),R=Q.map(p=>[W/2+S*p[0]/p[2],H/2-S*p[1]/p[2],1/p[2]]);
 for(let k=1;k+1<R.length;k++){const[A,B,E]=[R[0],R[k],R[k+1]],ar=(B[0]-A[0])*(E[1]-A[1])-(B[1]-A[1])*(E[0]-A[0]);if(Math.abs(ar)<1e-9)continue;
 for(let j=Math.max(0,Math.floor(Math.min(A[1],B[1],E[1])));j<=Math.min(H-1,Math.ceil(Math.max(A[1],B[1],E[1])));j++)for(let i=Math.max(0,Math.floor(Math.min(A[0],B[0],E[0])));i<=Math.min(W-1,Math.ceil(Math.max(A[0],B[0],E[0])));i++){const X=i+.5,V=j+.5,b=((X-A[0])*(E[1]-A[1])-(V-A[1])*(E[0]-A[0]))/ar,g=((B[0]-A[0])*(V-A[1])-(B[1]-A[1])*(X-A[0]))/ar;if(b<0||g<0||b+g>1)continue;const d=1/(A[2]*(1-b-g)+B[2]*b+E[2]*g),o=j*W+i;if(d<zb[o]-1e-4){zb[o]=d;for(let q=0;q<3;q++)px[o*3+q]=Math.min(255,c[q]*l)}}}}
const draw=(kit,mat)=>{for(const[m,g]of kit.finish()){if(mat)g.applyMatrix4(mat);const p=g.getAttribute('position'),c=col(m);for(let i=0;i<p.count;i+=3)face([0,1,2].map(k=>[p.getX(i+k),p.getY(i+k),p.getZ(i+k)]),c)}};
for(const m of readCity().monuments)if(m.from<=Y&&(m.to===undefined||m.to>Y)&&MONUMENTS[m.kind]&&Math.hypot(m.at[0]-tx,m.at[1]-tz)<190){const k=new MeshKit();try{MONUMENTS[m.kind](k,m,groundFrom(m.at,m.turn,m.floor??ground(...m.at),ground),D,Y);draw(k,frameOf(m.at,m.turn,m.floor??ground(...m.at)))}catch(err){console.log('fail',m.id,String(err).slice(0,120))}}
// (near the target the ground is drawn finely and left out where the scene leaves it out, lib/looks/groundCuts.ts)
const cuts=cutsOf(Y),NEAR=20,G=4,tri=(P)=>{const c=[0,1,2].map(k=>(P[0][k]+P[1][k]+P[2][k])/3);if(!cuts.some(q=>inCut(q,c[0],c[2],c[1],Y)))face(P,[126,140,104])};
const quad=(X,Z,g)=>{const q=(u,v)=>[u,ground(u,v),v];tri([q(X,Z),q(X,Z+g),q(X+g,Z)]);tri([q(X+g,Z),q(X,Z+g),q(X+g,Z+g)])};
for(let i=-45;i<45;i++)for(let j=-45;j<45;j++)if(Math.max(Math.abs(i*G+2),Math.abs(j*G+2))>NEAR)quad(tx+i*G,tz+j*G,G);
for(let X=-NEAR;X<NEAR;X+=.2)for(let Z=-NEAR;Z<NEAR;Z+=.2)quad(tx+X,tz+Z,.2);
await sharp(px,{raw:{width:W,height:H,channels:3}}).png().toFile(out);console.log(out);
