// Geometry diagnostic only. This never contributes steps to the walk.
// Flood the cells accessible at eye height, even allowing diagonal
// movement and arbitrary changes of grade. Compare to the real track.
// An exhausted search is evidence about this grid, not a historic plan.
import {unpack} from '../../lib/town/unpack.ts';
import {Solids} from '../../lib/town/solids.ts';
import {toLngLat,groundOf,drawnGround} from './ground.mjs';
import {readFileSync as read, writeFileSync as write} from 'node:fs';
for(const id of ['today','y1395']) {
 const t=await unpack(read('public/'+id+'/town.json.gz')),g=drawnGround(await groundOf('public/'+id+'/dem/14')),s=new Solids(t);
 const f=(x,z)=>s.raisedFloor(x,z,g(x,z),g);
 const test=(x,z)=>{let a=toLngLat([x,z]),floor=f(x,z);return s.top(a,()=>g(x,z))!=null||s.blocked(a,floor+1.7,()=>g(x,z))};

 const d=process.argv[2]??'check';
 const {track}=JSON.parse(read('output/alta-walk/'+d+'/'+t.year+'.json'));
 const {stations}=JSON.parse(read('output/alta-walk/'+d+'/'+t.year+'-plan.json'));
 const groups=new Map();
 for(const p of stations)if(/^(sao-joao-cloister|jesus-college|se-velha-cloister|se-nova-sacristy|pedreira|house-)/.test(p.id)&&!p.id.includes('gallery')){
   if(!groups.has(p.id))groups.set(p.id,[]);
   groups.get(p.id).push(p);
 }
 const out=[];
 for(const [name,pts] of groups){
   const res=6, W=2401, mid=(W-1)/2,off=mid+mid*W, seen=new Set(), q=[];
   let start=pts.find(p=>!test(p.x,p.z));
   if(!start)continue;
   const {x,z}=start;
   const point=k=>[x+(k%W-mid)/res,z+(Math.floor(k/W)-mid)/res];
   let bounds=[x,z,x,z],escape=false;q.push(off);seen.add(off);
   for(let i=0;i<q.length;i++){
     const k=q[i],[a,b]=point(k);
     bounds=[Math.min(bounds[0],a),Math.min(bounds[1],b),Math.max(bounds[2],a),Math.max(bounds[3],b)];
     if(Math.max(Math.abs(a-x),Math.abs(b-z))>=135){escape=true;break}
     for(const delta of [1,-1,W,-W,W-1,W+1,1-W,-1-W]){
       let j=k+delta;if(seen.has(j))continue;seen.add(j);
       if(!test(...point(j)))q.push(j);
     }
   }
   const cells=new Set(q);
   const intersects=track.some(([a,b])=>Math.abs(a-x)<135 && Math.abs(b-z)<135 &&
     cells.has(off+Math.round((a-x)*res)+W*Math.round((b-z)*res)));
   out.push({name,x,z,escape,intersects,bounds:bounds.map(v=>+v.toFixed(2)),cells:q.length,gridPerMetre:res});
 }
 write('output/alta-walk/closure-'+t.year+'.json',JSON.stringify(out));
}
