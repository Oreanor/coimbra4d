// Circulation attested in Nota III, pp. 469–473, and Elsden 1772.
// See review/se-stairs.md for the inferred lengths and the tower interior.
import { inRect, type Rect } from './seUpper.ts';

export const hasChoir=(year:number)=>year>=1500&&year<1894;
export const hasBells=(year:number)=>year>=1218&&year<1775;
// External stair enclosure between the church wall and the west walk.
// The later wax house already encloses the western part of this strip.
export function stairFoot(year:number):Rect {
  return [9.94,-16.3,13.1,year>=1700?-11.3:-5.28];
}
export type StairRoom={name:string; box:Rect; start:number; end:number; steps:number; axis:number; open:number[]};
export function stairRooms(id:string,year:number){
  const rooms:StairRoom[]=[];
  // Edges 0,1,2,3 are left, top, right, bottom on the local plan.
  const add=(name:string,box:Rect,start:number,end=start,steps=1,axis=1,open:number[]=[])=>{
    rooms.push({name,box,start,end,steps,axis,open});
  };
  if(id==='se-velha' && hasChoir(year)){
    add('west',[11.19,-16.3,13.01,-7.2],2.8,6.8,22,2,[1]);
    add('turn',[11.19,-7.2,13.01,-5.38],6.8);
    add('north',[8.2,-7.2,11.19,-5.38],6.8,7.78,5,-1);
    add('antechoro',[5.32,-19.05,8.2,-5.38],7.78);
    if(year<1775){
      add('nine',[8.2,-18.48,11.44,-16.72],7.78,9.4,9,1);
      add('head',[11.44,-18.48,13.68,-16.72],9.4,9.4,1,1,[2]);
    }
  }
  if(id==='se-velha-cloister' && hasBells(year)){
    const z=year<1500?-18.35:-15.9;
    add('south',[15.48,z-.9,18.4,z+.9],6,6,1,1,[0]);
    add('foot',[18.4,z-.9,20.2,z+.9],6);
    add('stone',[18.4,z+.9,20.2,-5],6,12.8,36,2);
    add('sineiro',[18.4,-5,20.2,.1],12.8,12.8,1,2,[3]);
    add('threshold',[20.2,-4.65,21.5,-3.15],12.8);
    add('house',[21.5,-8.25,23.65,-3.02],12.8);
  }
  if(id==='se-velha-bell-tower' && hasBells(year)){
    // The survey fixes the shell. The stair winding inside it is conjectural.
    add('tower',[-7.01,-7.76,-5.64,-5.86],10.4,10.4,1,1,[0]);
    add('base',[-5.64,-9.6,-3.96,-5.86],10.4);
    let y=10.4;
    for(let i=0;i<2;i++){
      const landing=(box:Rect,open:number[]=[])=>add('landing',box,y,y,1,1,open);
      const rise=(box:Rect,n:number,axis:number)=>{
        const h=y+18.5*n/100;
        add('flight',box,y,h,n,axis);
        y=h;
      };
      landing([-5.64,-11.28,-3.96,-9.6]);
      rise([-3.96,-11.28,3.96,-9.6],16,1);
      landing([3.96,-11.28,5.64,-9.6]);
      rise([3.96,-9.6,5.64,-3.4],9,2);
      landing([3.96,-3.4,5.64,-1.72]);
      rise([-3.96,-3.4,3.96,-1.72],16,-1);
      landing([-5.64,-3.4,-3.96,-1.72]);
      rise([-5.64,-9.6,-3.96,-3.4],9,-2);
    }
    add('belfry',[-5.64,-11.28,-3.96,-9.6],28.9);
    add('bells',[-3.96,-11.28,3.96,-4.05],28.9);
  }
  return rooms;
}
export function cells(room:StairRoom){
  const {box,steps,axis,start,end}=room;
  const k=Math.abs(axis)-1, run=(box[k+2]-box[k])/steps;
  return Array.from({length:steps},(_,j)=>{
    const part:[number,number,number,number]=[...box];
    part[k]=box[k]+run*j; part[k+2]=box[k]+run*(j+1);
    return {box:part,y:start+(end-start)*(axis>0?j+1:steps-j)/steps};
  });
}
export function stairHeight(rooms:StairRoom[],x:number,z:number,eye:number){
  for(const room of rooms){
    if(!inRect(room.box,x,z))continue;
    const k=Math.abs(room.axis)-1;
    const j=Math.max(0,Math.min(room.steps-1,Math.floor(((k?z:x)-room.box[k])*room.steps/(room.box[k+2]-room.box[k]))));
    const h=room.start+(room.end-room.start)*(room.axis>0?j+1:room.steps-j)/room.steps;
    if(Math.abs(eye-h-1.7)<.52)return h;
  }
  return null;
}
// Cut jambs at adjacent landings, including returns on different levels.
export function sides(r:StairRoom,rooms:StairRoom[]){
  const edges:{box:Rect;side:number}[]=[];
  for(let side=0;side<4;side++){
    if(r.open.includes(side))continue;
    const at=r.box[side],i=side%2,j=1-i;
    let spans=[[r.box[j],r.box[j+2]]];
    for(const n of rooms){
      if(n===r||n.box[(side+2)%4]!==at)continue;
      if(Math.min(...[r.start,r.end].flatMap(a=>[Math.abs(a-n.start),Math.abs(a-n.end)]))>.23)continue;
      spans=spans.flatMap(([l,b])=>[[l,Math.min(b,n.box[j])],[Math.max(l,n.box[j+2]),b]].filter(([a,c])=>c-a>.001));
    }
    const a=side<2?at-.11:at;
    for(const [l,b] of spans)edges.push({box:i?[l,a,b,a+.11]:[a,l,a+.11,b],side});
  }
  return edges;
}
