// before / after from one camera, back faces culled as in the scene. node … views278.mjs outDir [filter]
import {mkdirSync} from 'node:fs';import {Vector3} from 'three';import sharp from 'sharp';
import {PALETTE} from '../../../../lib/town/palette.ts';import {group} from './scene278.mjs';
const [dir,only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const W=760,H=520,SE=['se-velha','se-velha-cloister','se-velha-cloister-upper','se-velha-press','se-velha-wax-house','se-velha-bell-tower','se-velha-bell-tower-foot','se-velha-spire','se-velha-terrace','se-velha-sacristy','se-velha-sacristy-end'];
// name, year, detail, eye, target, vertical angle, ids, base
const V=[
 ['passage-1660-from-church',1660,0,[12.2,5.1,-17.6],[24,4.4,-17.6],62],['passage-1660-from-walk',1660,0,[17.6,5.1,-17.4],[8,4.6,-17.6],62],['passage-2026-from-church',2026,0,[11.5,5.1,-30.8],[24,4.4,-30.8],62],
 ['stairs-1660-near',1660,0,[27,17,14],[12,7,-12],44],['stairs-1660-mid',1660,1,[27,17,14],[12,7,-12],44],['stairs-1660-far',1660,2,[27,17,14],[12,7,-12],44],
 ['stairs-1660-low',1660,0,[24,4,6],[11,5,-9],50],['stairs-1660-low-mid',1660,1,[24,4,6],[11,5,-9],50],['stairs-1777-near',1777,0,[27,17,14],[12,7,-12],44],['inside-1660-west',1660,0,[12.1,4.7,-15.6],[12.1,7.2,-7],66],
 ['cloister-1395-near',1395,0,[14,34,8],[31,4,-22],44],['cloister-1395-far',1395,2,[14,34,8],[31,4,-22],44],['cloister-1777-near',1777,0,[14,34,8],[31,4,-22],44],['cloister-1777-mid',1777,1,[14,34,8],[31,4,-22],44],['cloister-1777-far',1777,2,[14,34,8],[31,4,-22],44],
 ['tower-1660-near',1660,0,[95,34,20],[30,14,-20],38],['tower-1660-mid',1660,1,[95,34,20],[30,14,-20],38],['tower-1660-far',1660,2,[95,34,20],[30,14,-20],38],
 ['nave-2026',2026,0,[0,3,-6],[0,5.5,-34],66],
 ['letters-front-near',2026,0,[14,3,24],[4,8,0],52,['letters'],'letters'],['letters-front-mid',2026,1,[14,3,24],[4,8,0],52,['letters'],'letters'],
 ['letters-basement-near',2026,0,[36,-3,-76],[14,2,-60],52,['letters'],'letters'],['letters-basement-mid',2026,1,[36,-3,-76],[14,2,-60],52,['letters'],'letters'],['letters-roof-mid',2026,1,[30,34,-86],[2,14,-52],40,['letters'],'letters'],['letters-roof-near',2026,0,[20,24,-70],[2,16,-54],40,['letters'],'letters']];
const cache=new Map(),get=async(...k)=>{const s=JSON.stringify(k);if(!cache.has(s)){if(cache.size>3)cache.delete(cache.keys().next().value);cache.set(s,await group(...k))}return cache.get(s)};
function draw(parts,eye,at,fov){
 const E=new Vector3(...eye),w=E.clone().sub(new Vector3(...at)).normalize(),u=new Vector3(w.z,0,-w.x).normalize(),v=w.clone().cross(u),s=H/2/Math.tan(fov*Math.PI/360),L=new Vector3(.45,.8,.4).normalize();
 const rgb=Buffer.alloc(W*H*3);for(let i=0;i<W*H;i++){rgb[i*3]=255;rgb[i*3+1]=90;rgb[i*3+2]=200}const depth=new Float32Array(W*H);
 const near=.05,p=new Vector3();
 for(const {mat,a} of parts){const c=parseInt((PALETTE[mat]||'#aaaabb').slice(1),16);
  for(let t=0;t<a.length;t+=9){let q=[0,3,6].map(k=>{p.set(a[t+k],a[t+k+1],a[t+k+2]).sub(E);return [p.dot(u),p.dot(v),-p.dot(w)]});
   const e1=[a[t+3]-a[t],a[t+4]-a[t+1],a[t+5]-a[t+2]],e2=[a[t+6]-a[t],a[t+7]-a[t+1],a[t+8]-a[t+2]],n=new Vector3(e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]).normalize();
   if(n.x*(eye[0]-a[t])+n.y*(eye[1]-a[t+1])+n.z*(eye[2]-a[t+2])<=0)continue;
   const poly=[];for(let i=0;i<3;i++){const A=q[i],B=q[(i+1)%3];if(A[2]>near)poly.push(A);if((A[2]>near)!==(B[2]>near)){const f=(near-A[2])/(B[2]-A[2]);poly.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,near])}}
   if(poly.length<3)continue;const P=poly.map(([x,y,z])=>[W/2+s*x/z,H/2-s*y/z,1/z]),sh=.62+.4*Math.max(0,n.dot(L))+.06*n.y,col=[c>>16,c>>8&255,c&255].map(x=>Math.min(255,x*sh));
   for(let k=1;k+1<P.length;k++){const [A,B,C]=[P[0],P[k],P[k+1]],ar=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(Math.abs(ar)<1e-9)continue;
    const x0=Math.max(0,Math.ceil(Math.min(A[0],B[0],C[0])-.5)),x1=Math.min(W-1,Math.floor(Math.max(A[0],B[0],C[0])-.5)),y0=Math.max(0,Math.ceil(Math.min(A[1],B[1],C[1])-.5)),y1=Math.min(H-1,Math.floor(Math.max(A[1],B[1],C[1])-.5));
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const X=i+.5,Y=j+.5,b=((X-A[0])*(C[1]-A[1])-(Y-A[1])*(C[0]-A[0]))/ar,g=((B[0]-A[0])*(Y-A[1])-(B[1]-A[1])*(X-A[0]))/ar;if(b<0||g<0||b+g>1)continue;const z=A[2]+b*(B[2]-A[2])+g*(C[2]-A[2]),o=j*W+i;if(z<=depth[o])continue;depth[o]=z;rgb[o*3]=col[0];rgb[o*3+1]=col[1];rgb[o*3+2]=col[2]}}}}
 for(let i=0;i<W*H;i++)if(!depth[i]){rgb[i*3]=214;rgb[i*3+1]=226;rgb[i*3+2]=236}
 return rgb}
for(const [name,year,d,eye,at,fov,ids=SE,base='se-velha'] of V){if(only&&!new RegExp(only).test(name))continue;
 const im=[];for(const index of ['../../../../tmp/exec3/before/lib/town/monuments/index.ts',undefined])im.push({input:draw(await get(year,d,ids,index,base),eye,at,fov),raw:{width:W,height:H,channels:3},left:im.length*(W+10),top:0});
 await sharp({create:{width:W*2+10,height:H,channels:3,background:'#fff'}}).composite(im).png().toFile(`${dir}/${name}.png`);console.log(name)}
