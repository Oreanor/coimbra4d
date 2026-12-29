// continuity between neighbouring years: streets that vanish and return, houses that change size/turn/floors, monuments that move
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {footOf} from 'file:///C:/work/coimbra/scripts/town/widths.mjs';
const Y=[['aeminium',100],['qulumriya',1000],['kingdom',1185],['y1500',1500],['y1660',1660],['y1777',1777],['y1873',1873],['y1934',1934],['today',2026]];
const T=Y.map(([id,y])=>({id,y,...JSON.parse(gunzipSync(readFileSync(`public/${id}/town.json.gz`)))}));
const S=JSON.parse(readFileSync('data/streets.json','utf8')),M=JSON.parse(readFileSync('data/monuments.json','utf8'));
const mid=r=>[r.reduce((a,p)=>a+p[0],0)/r.length,r.reduce((a,p)=>a+p[1],0)/r.length];
const area=r=>Math.abs(r.reduce((a,p,i)=>{const q=r[(i+1)%r.length];return a+p[0]*q[1]-p[1]*q[0]},0)/2);
console.log('houses, floors:');
for(const t of T){const f={};t.houses.forEach(h=>f[h.floors]=(f[h.floors]??0)+1);console.log(t.y,t.houses.length,JSON.stringify(f))}
for(let i=0;i+1<T.length;i++){const a=T[i],b=T[i+1],grid=new Map();const key=(x,z)=>Math.floor(x/10)+','+Math.floor(z/10);
 const A=a.houses.map(h=>{const r=footOf(h);return{h,r,m:mid(r),s:area(r)}});A.forEach(q=>{const k=key(...q.m);grid.has(k)?grid.get(k).push(q):grid.set(k,[q])});
 let same=0,up=0,down=0,big=0,jump=[];
 for(const h of b.houses){const r=footOf(h),m=mid(r),s=area(r);let best=null,bd=4;for(let x=-1;x<2;x++)for(let z=-1;z<2;z++)for(const q of grid.get(key(m[0]+x*10,m[1]+z*10))??[]){const d=Math.hypot(q.m[0]-m[0],q.m[1]-m[1]);if(d<bd){bd=d;best=q}}
  if(!best||Math.min(s,best.s)/Math.max(s,best.s)<.75)continue;same++;const f=h.floors-best.h.floors;if(f>0)up++;if(f<0){down++;if(f<-1)jump.push([...m.map(Math.round),best.h.floors,h.floors])}if(f>2)big++}
 console.log(`${a.y}->${b.y}: same place ${same}, grew ${up} (by 3+: ${big}), lost floors ${down}`,JSON.stringify(jump.slice(0,8)))}
// a street standing in year i and i+2 but not i+1 (by its line)
const lines=T.map(t=>{const g=new Map();for(const w of t.streets)for(let k=0;k+1<w.line.length;k++){const[p,q]=[w.line[k],w.line[k+1]],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/3)||1;for(let j=0;j<=n;j++){const x=p[0]+(q[0]-p[0])*j/n,z=p[1]+(q[1]-p[1])*j/n,c=Math.floor(x/8)+','+Math.floor(z/8);g.has(c)?g.get(c).push([x,z,w.id]):g.set(c,[[x,z,w.id]])}}return g});
const near=(g,x,z,d)=>{const X=Math.floor(x/8),Z=Math.floor(z/8);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const p of g.get((X+a)+','+(Z+b))??[])if(Math.hypot(p[0]-x,p[1]-z)<d)return p[2];return null};
console.log('\nstreets gone for one year and back (metres):');
for(let i=1;i+1<T.length;i++){const lost={};for(const w of T[i-1].streets){let n=0,all=0;for(let k=0;k+1<w.line.length;k++){const[p,q]=[w.line[k],w.line[k+1]],L=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;all+=L;if(!near(lines[i],x,z,7)&&near(lines[i+1],x,z,5))n+=L}if(n>15)lost[w.id]=Math.round(n)+'/'+Math.round(all)}console.log(T[i].y,JSON.stringify(lost))}
console.log('\nstreets that slide 3-7 m between years:');
for(let i=0;i+1<T.length;i++){const s={};for(const w of T[i].streets){let n=0;for(let k=0;k+1<w.line.length;k++){const[p,q]=[w.line[k],w.line[k+1]],L=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;if(!near(lines[i+1],x,z,3)&&near(lines[i+1],x,z,7))n+=L}if(n>30)s[w.id]=Math.round(n)}console.log(T[i].y+'->'+T[i+1].y,JSON.stringify(s))}
console.log('\nmonuments of one site, following on, that move or turn:');
const by={};M.forEach(m=>(by[m.site+'|'+m.kind]??=[]).push(m));for(const l of Object.values(by))for(const a of l)for(const b of l)if(a!==b&&a.to===b.from){const d=Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1]),t=Math.abs(((a.turn-b.turn+540)%360)-180);if(d>1||t>3||Math.abs((a.floor??0)-(b.floor??a.floor??0))>.4)console.log(' ',a.id,'->',b.id,a.to,'moved',d.toFixed(1),'turned',t.toFixed(0),'floor',a.floor,b.floor)}
