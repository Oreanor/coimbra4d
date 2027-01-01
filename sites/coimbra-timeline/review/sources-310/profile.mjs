// Absolute heights off the laser grid in a monument's own axes: node prof.mjs id u0 u1 du v0 v1 dv
import {readFileSync,openSync,readSync} from 'node:fs';
const [id,...a]=process.argv.slice(2),[u0,u1,du,v0,v1,dv]=a.map(Number);
const m=JSON.parse(readFileSync('data/monuments.json','utf8'));const it=(Array.isArray(m)?m:m.monuments).find(x=>x.id===id);
const f=openSync('node_modules/.cache/coimbra-lidar/roof.bin'),b=Buffer.alloc(2);
const L=(x,z)=>{readSync(f,b,0,2,((Math.floor(z)+3000)*5200+Math.floor(x)+2200)*2);return b.readUInt16LE(0)/100};
const t=it.turn*Math.PI/180,ox=Math.sin(t),oz=-Math.cos(t);
// The frame of lib/town/build.ts
export const at=(u,v)=>[it.at[0]+oz*u+ox*v,it.at[1]-ox*u+oz*v];
console.log('floor',it.floor,'turn',it.turn,'  columns u, rows v (negative = back)');
console.log('      '+Array.from({length:Math.floor((u1-u0)/du)+1},(_,i)=>String(u0+i*du).padStart(6)).join(''));
for(let v=v1;v>=v0;v-=dv)console.log(String(v).padStart(6)+Array.from({length:Math.floor((u1-u0)/du)+1},(_,i)=>{const h=L(...at(u0+i*du,v));return (h?(h-(it.floor||0)).toFixed(1):'·').padStart(6)}).join(''));
