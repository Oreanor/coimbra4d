import type {MeshKit} from './build.ts';
import {DOWN,UP,v3,type V3} from './monuments/medievalKit.ts';
import {pierce} from './monuments/cruzPassages.ts';
import type {PrivatePlan} from './altaPrivate.ts';

/** The two leaves of no 11 in the Largo da Sé Velha, folded back against the jambs of its passage. */
export function openLeaves(kit:MeshKit,{seed,door,half,entry,point}:PrivatePlan){
  if(seed!==215731754)return;
  const at=(u:number,v:number,y:number)=>{const [x,z]=point(u,v);return v3(x,y,z)},along=at(1,0,0).sub(at(0,0,0));
  kit.material='doorGreen';
  for(const s of [-1,1])for(const e of [-1,1]){
    const u=door+s*(half-.03)+e*.02;
    kit.quad(at(u,.1,entry),at(u,.62,entry),at(u,.62,entry+2.2),at(u,.1,entry+2.2),along.clone().multiplyScalar(e));
  }
}
// Work in the house frame while cutting the door, plinth and inner lining.
// All uncut points and their lighting normals stay in the town frame.
export function privateEntry(kit:MeshKit,p:PrivatePlan,draw:()=>void){
  const {door,exit,half,turn,level,entry,dir,point,local,end}=p;
  const raw=kit.tri;
  const toLocal=(q:V3)=>{const [u,v]=local(q.x,q.z);return v3(u,q.y,v)};
  const at=(u:number,v:number,y:number)=>{const [x,z]=point(u,v);return v3(x,y,z)};
  const world=(q:V3)=>at(q.x,q.z,q.y);
  kit.tri=(a,b,c,n)=>raw.call(kit,world(a),world(b),world(c),n);
  pierce(kit,2026,0,0,0,[
    [door-half,-.9,door+half,1,entry+2.65],
    [exit-half,end-1.25,exit+half,end+.32,level+2.65]
  ]);
  const clip=kit.tri;
  kit.tri=(a,b,c,n)=>clip(toLocal(a),toLocal(b),toLocal(c),n);
  try{draw()}finally{kit.tri=raw}
  const wall=(a:number,b:number,x:number,z:number,low:number,high:number)=>{
    if(high<=low)return;
    const A=at(a,b,low),B=at(x,z,low);
    kit.quad(A,B,at(x,z,high),at(a,b,high),v3(A.z-B.z,0,B.x-A.x));
  };
  for(const {box:[l,t,r,b],axis,y,before} of p.cells){
    kit.material='stone';
    const flat=(h:number,n:V3)=>kit.quad(at(l,t,h),at(r,t,h),at(r,b,h),at(l,b,h),n);
    flat(y,UP);
    if(axis==='x'){
      const u=dir>0?l:r;
      // In the reflected house frame an increasing v faces positive u.
      // Reverse both riser and soffit on the downhill run at Rua da Ilha.
      const forward=(y-before)*dir<0;
      wall(u,forward?t:b,u,forward?b:t,Math.min(y,before),Math.max(y,before));
      kit.material='plaster';
      wall(r,t,l,t,y-.1,y+2.65);wall(l,b,r,b,y-.1,y+2.65);
      wall(u,forward?b:t,u,forward?t:b,Math.min(y,before)+2.65,Math.max(y,before)+2.65);
    }else{
      const first=t<0, front=first?0:t, rear=first?b:end-.28;
      const left=(dir>0)===first;
      kit.material='plaster';
      const from=first?front:turn+half, to=first?turn-half:rear;
      wall(l,left?front:from,l,left?rear:to,y-.2,y+2.65);
      wall(r,left?to:rear,r,left?from:front,y-.2,y+2.65);
      if(!first){
        wall(r,t,l,t,y-.2,y+2.65);
      }else{
        wall(l,b,r,b,y-.2,y+2.65);
        kit.material='stone';
        wall(l,t,r,t,y-.6,y);
      }
    }
    // The soffit stops with the walls: past them its back would show from above, over the street and in the court.
    const n0=axis==='z'?Math.max(0,t):t, n1=axis==='z'&&t>=0?end-.28:b;
    kit.material='plaster';kit.quad(at(l,n0,y+2.65),at(r,n0,y+2.65),at(r,n1,y+2.65),at(l,n1,y+2.65),DOWN);
    // where the measured court is wider than the wall over it, one looks down on this ceiling
    kit.quad(at(l,n0,y+2.67),at(r,n0,y+2.67),at(r,n1,y+2.67),at(l,n1,y+2.67),UP);
  }
  kit.material='stone';
  const [a,b,c,d]=p.court.map(([x,z])=>v3(x,level-.005,z));
  kit.quad(a,b,c,d,UP);
}
