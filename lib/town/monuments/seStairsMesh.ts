import type { MeshKit } from '../build.ts';
import type { Vector3 } from 'three';
import type { Detail } from './medievalKit.ts';
import { facade, DOWN, UP, v3 } from './medievalKit.ts';
import { flat } from './medievalParts.ts';
import { cells, stairRooms, stairFoot, sides } from './seStairs.ts';
import type { Rect } from './seUpper.ts';

type Level=(x:number,z:number)=>number;

/** Enclosed stairs: treads up close, a plain slope further off, from afar
 * only what stands outside the church wall. The tower stair is all inside
 * and its caller draws it up close only. */
export function drawStairs(k:MeshKit,id:string,year:number,detail:Detail=0){
  const rooms=stairRooms(id,year);
  const a=facade(k,0,0,0,1),b=facade(k,0,0,0,-1);
  function block([l,t,r,z]:Rect,lo:number,hi:number){
    a.block(l,r,lo,hi,t,z);
    b.panel(-r,-l,lo,hi,-t);
    flat(k,[l,t,r,z],lo,DOWN);
  }
  // Six faces whose top and bottom may follow the pitch of a flight.
  const plane=([l,t,r,z]:Rect,y:Level,up:Vector3)=>
    k.quad(v3(l,y(l,t),t),v3(r,y(r,t),t),v3(r,y(r,z),z),v3(l,y(l,z),z),up);
  const slab=(q:Rect,lo:Level,hi:Level,bottom=true)=>{
    const [l,t,r,z]=q;
    const face=(x:number,y:number,X:number,Z:number,out:Vector3)=>
      k.quad(v3(x,lo(x,y),y),v3(X,lo(X,Z),Z),v3(X,hi(X,Z),Z),v3(x,hi(x,y),y),out);
    face(l,t,r,t,v3(0,0,-1));face(l,z,r,z,v3(0,0,1));
    face(l,t,l,z,v3(-1,0,0));face(r,t,r,z,v3(1,0,0));
    plane(q,hi,UP);if(bottom)plane(q,lo,DOWN);
  };
  const tower=id==='se-velha-bell-tower',south=id==='se-velha-cloister';
  if(id==='se-velha' && rooms.length){
    k.material='rough';
    block(stairFoot(year),-3.8,2.77);
  }
  for(const room of rooms){
    const edges=sides(room,rooms);
    if(tower)for(const {box,y} of cells(room)){
      const [l,t,r,z]=box;
      k.material=room.steps>1?'stoneOld':'paving';
      block(box,y-.31,y);
      const high=y+1.02;
      for(const {box:[L,T,R,Z],side} of edges){
        const span:Rect=side%2?[Math.max(l,L),T,Math.min(r,R),Z]:[L,Math.max(t,T),R,Math.min(z,Z)];
        if(span[2]-span[0]<.001||span[3]-span[1]<.001)continue;
        k.material='stoneOld';block(span,y-.3,high);
        k.material='timber';block(span,high,high+.09);
      }
    }else{
      const {box,axis,start,end,steps}=room,i=Math.abs(axis)-1;
      const [from,to]=axis>0?[start,end]:[end,start];
      // The pitch runs through the nosings and meets both landings.
      const pitch=(d:number):Level=>(x,z)=>d+from+(to-from)*Math.max(0,Math.min(1,((i?z:x)-box[i])/(box[i+2]-box[i])));
      const level=(h:number):Level=>()=>h;
      const outside=room.name==='west'||room.name==='turn'||room.name==='north';
      const tall=room.name==='house'?3.45:2.86,ceiling=pitch(tall),roof=pitch(tall+.09);
      if(detail===2){
        if(south||box[2]<=9.95)continue;
        const hull:[number,number,number,number]=[...box];
        for(const {side} of edges)hull[side]+=side<2?-.11:.11;
        hull[0]=Math.max(hull[0],9.95);
        k.material='stone';slab(hull,outside?level(2.76):pitch(-.31),roof);
        k.material='paving';plane(hull,pitch(tall+.11),UP);
        continue;
      }
      k.material=steps>1?'stoneOld':'paving';
      const under=south?level(-1):room.name==='west'||room.name==='turn'?level(2.76):pitch(-.31);
      // Landings close the space under a higher flight, so they stay solid.
      if(detail||steps===1)slab(box,under,pitch(0));
      else for(const {box:[l,t,r,z],y} of cells(room)){
        flat(k,[l,t,r,z],y);
        const low=y-Math.abs(end-start)/steps;
        const [p,q]=i?[v3(l,low,axis>0?t:z),v3(r,low,axis>0?t:z)]:[v3(axis>0?l:r,low,t),v3(axis>0?l:r,low,z)];
        k.quad(p,q,q.clone().setY(y),p.clone().setY(y),v3(i?0:-Math.sign(axis),0,i?-Math.sign(axis):0));
      }
      if(!detail&&steps>1)plane(box,under,DOWN);
      // Outside the church the walls go straight down to the foot.
      const down=room.name==='west'||room.name==='turn'?level(2.76):south?level(-1):pitch(-.3);
      if(room.name==='north'){k.material='stone';slab([Math.max(box[0],9.95),box[1],box[2],box[3]+.11],level(2.76),pitch(-.3));}
      for(const e of edges){
        k.material=south?'plaster':'stone';
        slab(e.box,down,roof);
      }
      k.material='plaster';plane(box,ceiling,DOWN);
      k.material=south?'tileOld':'paving';plane(box,pitch(tall+.08),UP);
    }
    if(detail===2)continue;
    // The survey describes two lights on the way up, a third at
    // the turn and a divided opening at the west end of the gallery.
    if(room.name==='west'||room.name==='turn'||room.name==='antechoro'){
      const light=(x:number,z:number,base:number,west:boolean,pair:boolean)=>{
        const f=facade(k,x,z,west?0:-1,west?-1:0);
        const w=pair?.66:.395;
        if(detail){k.material='glass';f.panel(-w,w,base,base+1.23,.012);return;}
        k.material='stoneOld';
        for(const a of [-w-.11,w])f.block(a,a+.11,base,base+1.23,.006,.11);
        for(const h of [base-.1,base+1.23])f.block(-w-.11,w+.11,h,h+.1,.006,.15);
        k.material='glass';f.panel(-w,w,base,base+1.23,.012);
        if(pair){
          k.material='stone';
          f.block(-.064,.064,base,base+1.23,.015,.15);
          for(const h of [base,base+1.11])f.block(-.115,.115,h,h+.12,.015,.2);
        }
      };
      if(room.name==='west'){
        light(13.01,-13.6,4.92,false,false);
        light(13.01,-9.6,6.65,false,false);
      }else if(room.name==='turn')light(12.1,-5.38,7.72,true,false);
      else light(6.78,-5.38,8.69,true,true);
    }
    // A closed leaf marks the choir opposite the nine steps.
    if(room.name==='antechoro'){
      const f=facade(k,5.325,-17.6,1,0);
      k.material='timber';f.panel(-.82,.82,7.78,10.05,.015);
      if(detail)continue;
      k.material='stoneOld';
      for(const x of [-.97,.82])f.block(x,x+.15,7.78,10.05,0,.1);
      f.block(-.97,.97,10.05,10.24,0,.1);
    }
    if(room.name==='house'&&!detail){
      k.material='timber';
      for(let x=21.75;x<26.4;x+=1.17)a.block(x,x+.16,16.06,16.25,-8.45,-6.3);
    }
  }
  if(tower){
    k.material='rough';
    flat(k,[-6.58,-12.91,6.58,-.09],9.95);
    k.material='timber';flat(k,[-6.58,-12.91,6.58,-.09],37.95,DOWN);
  }
}
