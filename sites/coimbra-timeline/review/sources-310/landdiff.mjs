// laser against the ground before and after, round the wing, the garden and the barn's east end
import {readFileSync} from 'node:fs';import {groundOf} from '../../../../scripts/town/ground.mjs';
const b=readFileSync('node_modules/.cache/coimbra-lidar/ground.bin'),L=(x,z)=>{const h=b.readUInt16LE(2*((z+3000)*5200+x+2200));return h?h/100:NaN};
const Z={garden:[-206,-258,-168,-224],corner:[-215,-275,-190,-256],street:[-222,-289,-166,-272],around:[-280,-310,-130,-190]};
for(const y of ['today','y1934']){const f=await groundOf(`public/${y}/dem/14`,700),g=await groundOf(`tmp/n310/land/${y}/dem/14`,700);
for(const [n,[x0,z0,x1,z1]] of Object.entries(Z)){const A=[],B=[];for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const l=L(x,z);if(l===l){A.push(f(x+.5,z+.5)-l);B.push(g(x+.5,z+.5)-l)}}
const s=a=>{a.sort((p,q)=>p-q);const q=t=>a[Math.floor(t*(a.length-1))].toFixed(1);return `p10 ${q(.1)} p50 ${q(.5)} p90 ${q(.9)}`};console.log(y,n,A.length,'было',s(A),'| стало',s(B))}
let far=0,most=0;for(let x=-600;x<600;x+=3)for(let z=-600;z<600;z+=3){if(x>-290&&x<-120&&z>-320&&z<-180)continue;const d=Math.abs(f(x,z)-g(x,z));if(d>.3)far++;most=Math.max(most,d)}console.log(y,'вне участка изменилось больше 0,3 м точек:',far,'из 160000, максимум',most.toFixed(1))}
