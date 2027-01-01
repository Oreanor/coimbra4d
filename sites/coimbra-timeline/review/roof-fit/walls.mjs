// Walls standing over bare ground: node --no-warnings --experimental-strip-types walls.mjs [town.json.gz] [least metres, 1.25]
// For every house of 2026 with a described front: how far behind each wall the laser of 2024 first sees a roof, where the strip between is open ground.
// A candidate, not a verdict: a glass roof, a demolished house or a tree over the edge look alike, so check the photograph.
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {todayOutlines} from '../../../../scripts/town/seen.mjs';import {outlineSeed} from '../../../../scripts/town/plots.mjs';
const [,,town='public/today/town.json.gz',least='1.25']=process.argv,W=5200;
const grid=n=>{const b=readFileSync(`node_modules/.cache/coimbra-lidar/${n}.bin`);return new Uint16Array(b.buffer,b.byteOffset,b.length/2)};
const R=grid('roof'),G=grid('ground'),at=(a,x,z)=>(a[(Math.round(z)+3000)*W+Math.round(x)+2200]??0)/100;
const num=new Map();todayOutlines().forEach((o,i)=>{if(o)num.set(outlineSeed(o.m),i)});
const found=[];let n=0;
for(const h of JSON.parse(gunzipSync(readFileSync(town))).houses){const o=h.outline;if(!o||h.front?.from!==2026)continue;n++;
  const area=o.reduce((s,[x,z],i)=>{const [p,q]=o[(i+1)%o.length];return s+x*q-p*z},0);
  o.forEach(([x,z],e)=>{const [p,q]=o[(e+1)%o.length],l=Math.hypot(p-x,q-z),m=Math.floor(l);if(l<4.5)return;
    const u=[(p-x)/l,(q-z)/l],v=area>0?[-u[1],u[0]]:[u[1],-u[0]],starts=[];let bare=0,seen=0;
    for(let k=0;k<m;k++){const s=(k+.5)*l/m;let first=6.25;
      // The laser lies .6 m west and .5 m south of the map
      for(let d=-1;d<=6;d+=.25){const X=x+u[0]*s+v[0]*d-.6,Z=z+u[1]*s+v[1]*d+.5;if(at(R,X,Z)>h.floor+1.5){first=d;break}if(d>0){seen++;if(at(G,X,Z))bare++}}
      starts.push(first);}
    const off=starts.sort((a,b)=>a-b)[m>>1];if(off>=+least&&bare/seen>.6)found.push([off,num.get(h.seed)??h.seed,e,l,h.at]);});}
found.sort((a,b)=>b[0]-a[0]);
for(const [off,id,e,l,c] of found)console.log(`№${id} стена ${e}, ${l.toFixed(1)} м: крыша ${off>6?'не видна':`через ${off} м`} · ${c.map(a=>a.toFixed(0)).join(', ')}`);
console.log(`Домов с фасадом ${n}, под подозрением ${new Set(found.map(f=>f[1])).size}`);
