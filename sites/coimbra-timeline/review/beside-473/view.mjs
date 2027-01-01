// Houses of a town file from outside one of their walls: node --experimental-strip-types view.mjs town.json.gz out.jpg seed:edge …
// left: the wall as the general rule had it, middle: with what the build found next door (scripts/town/beside.mjs), both without the neighbours; right: as it stands.
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import sharp from 'sharp';
import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';import {PALETTE} from '../../../../lib/town/palette.ts';import {buildHouse} from '../../../../lib/town/houses.ts';
const [file,out,...list]=process.argv.slice(2),{houses}=JSON.parse(gunzipSync(readFileSync(file))),W=640,H=480,S=W/2/Math.tan(62*Math.PI/360);
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],nm=p=>{const l=Math.hypot(...p)||1;return p.map(v=>v/l)};
function shot([x,e,z],[tx,te,tz],draw3){
const F=nm(sub([tx,te,tz],[x,e,z])),Rt=nm(cr(F,[0,1,0])),Up=cr(Rt,F),px=Buffer.alloc(W*H*3),zb=new Float32Array(W*H).fill(1e9);for(let i=0;i<W*H;i++){px[i*3]=190;px[i*3+1]=212;px[i*3+2]=232}
const sun=nm([-.45,.8,-.35]),col=m=>{const c=PALETTE[m];const v=typeof c==='number'?c:typeof c==='string'?parseInt(c.slice(1),16):c?.color!==undefined?(typeof c.color==='number'?c.color:parseInt(String(c.color).slice(1),16)):0xaaaaaa;return[v>>16&255,v>>8&255,v&255]};
function face(P,c){const C=P.map(p=>{const d=sub(p,[x,e,z]);return[dot(d,Rt),dot(d,Up),dot(d,F)]});const Q=[];for(let i=0;i<3;i++){const p=C[i],q=C[(i+1)%3];if(p[2]>.3)Q.push(p);if((p[2]>.3)!==(q[2]>.3)){const t=(.3-p[2])/(q[2]-p[2]);Q.push(p.map((v,k)=>v+(q[k]-v)*t))}}if(Q.length<3)return;
 const n=nm(cr(sub(P[1],P[0]),sub(P[2],P[0])));if(dot(n,sub([x,e,z],P[0]))<0)return;const l=.62+.42*Math.max(0,dot(n,sun)),R=Q.map(p=>[W/2+S*p[0]/p[2],H/2-S*p[1]/p[2],1/p[2]]);
 for(let k=1;k+1<R.length;k++){const[A,B,E]=[R[0],R[k],R[k+1]],ar=(B[0]-A[0])*(E[1]-A[1])-(B[1]-A[1])*(E[0]-A[0]);if(Math.abs(ar)<1e-9)continue;
 for(let j=Math.max(0,Math.floor(Math.min(A[1],B[1],E[1])));j<=Math.min(H-1,Math.ceil(Math.max(A[1],B[1],E[1])));j++)for(let i=Math.max(0,Math.floor(Math.min(A[0],B[0],E[0])));i<=Math.min(W-1,Math.ceil(Math.max(A[0],B[0],E[0])));i++){const X=i+.5,V=j+.5,b=((X-A[0])*(E[1]-A[1])-(V-A[1])*(E[0]-A[0]))/ar,g=((B[0]-A[0])*(V-A[1])-(B[1]-A[1])*(X-A[0]))/ar;if(b<0||g<0||b+g>1)continue;const d=1/(A[2]*(1-b-g)+B[2]*b+E[2]*g),o=j*W+i;if(d<zb[o]-1e-4){zb[o]=d;for(let q=0;q<3;q++)px[o*3+q]=Math.min(255,c[q]*l)}}}}
const draw=(kit,mat)=>{for(const[m,g]of kit.finish()){if(mat)g.applyMatrix4(mat);const p=g.getAttribute('position'),c=col(m);for(let i=0;i<p.count;i+=3)face([0,1,2].map(k=>[p.getX(i+k),p.getY(i+k),p.getZ(i+k)]),c)}};
draw3(h=>{const k=new MeshKit();buildHouse(k,h,2026,0);draw(k)});return sharp(px,{raw:{width:W,height:H,channels:3}}).png().toBuffer()}
const parts=[];for(const [r,s] of list.entries()){const [seed,edge]=s.split(':').map(Number),h=houses.find(q=>q.seed===seed),a=h.outline[edge],b=h.outline[(edge+1)%h.outline.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],top=h.floor+h.floors*3,far=Math.max(9,l*.8);
 const eye=[m[0]+n[0]*far+(b[0]-a[0])/l*3,top-1,m[1]+n[1]*far+(b[1]-a[1])/l*3],to=[m[0],h.floor+h.floors*1.4,m[1]],{beside,...bare}=h,near=houses.filter(q=>q.outline&&Math.hypot(q.at[0]-m[0],q.at[1]-m[1])<45);
 const high=[m[0]+n[0]*far*1.7,top+14,m[1]+n[1]*far*1.7];
 for(const [c,q] of [[eye,d=>d(bare)],[eye,d=>d(h)],[high,d=>near.forEach(d)]].entries())parts.push({input:await shot(q[0],to,q[1]),left:c*(W+4),top:r*(H+4)})}
await sharp({create:{width:3*(W+4),height:list.length*(H+4),channels:3,background:'#fff'}}).composite(parts).jpeg({quality:85}).toFile(out);
