// what stands across the side passage at eye height: rays along church x, z in the doorway, every triangle hit from either side
import {group} from './scene278.mjs';
for(const year of process.argv[2].split(",").map(Number))for(const [name,index] of [['before','../../../../tmp/exec3/before/lib/town/monuments/index.ts'],['now',undefined]]){
 let parts;try{parts=await group(year,0,['se-velha','se-velha-cloister','se-velha-cloister-upper','se-velha-press'],index)}catch(e){console.log(year,name,e.message.slice(0,150));continue}
 const Z=year<1939?-17.6:-30.8,hits={};
 for(const dz of [-.7,0,.7])for(const y of [4.6,5.2]){const z=Z+dz;
  for(const {id,mat,a} of parts)for(let i=0;i<a.length;i+=9){const [ax,ay,az,bx,by,bz,cx,cy,cz]=a.slice(i,i+9);
   const d=(by-ay)*(cz-az)-(bz-az)*(cy-ay);if(Math.abs(d)<1e-9)continue;const u=((y-ay)*(cz-az)-(z-az)*(cy-ay))/d,v=((by-ay)*(z-az)-(bz-az)*(y-ay))/d;
   if(u<0||v<0||u+v>1)continue;const x=ax+u*(bx-ax)+v*(cx-ax);if(x>8.5&&x<19){const k=id+' '+mat+' x='+x.toFixed(1)+' '+(d>0?'front→':'back→');hits[k]=(hits[k]||0)+1}}}
 console.log(year,name,JSON.stringify(hits));}
