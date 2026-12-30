import type { Detail, MeshKit } from './build.ts';
import type { Ground, House, P } from './city.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

export function isMercadoLanding(h:House) {
  return h.seed===1528841278 && h.outline?.length===4 && h.outline[0][0]===43.9 &&
    h.outline[0][1]===-169.4 && h.lidar?.eaves===91.2 && !h.front && !h.courts;
}

// Upper terminal only. The vertical tower and its bridge are down at
// the market. The DGT platform is above the smoothed terrain of the hill.
export function mercadoLanding(kit:MeshKit,h:House,detail:Detail,ground?:Ground) {
  const saved=kit.material,r=h.outline!,a=r[0],x=r[1][0]-a[0],z=r[1][1]-a[1],l=Math.hypot(x,z);
  const wall=facade(kit,a[0],a[1],-z/l,x/l),at=(u:number,t:number,y:number)=>wall.at(u,y,-t);
  const deck=87.65,base=78.1,left=-4.82,right=11.86,back=9.62,front=.14;
  const ring:P[]=r.map(([u,t])=>[((u-a[0])*x+(t-a[1])*z)/l,((u-a[0])*z-(t-a[1])*x)/l]);
  function solid(p:P[],low:number,high:number|((u:number,t:number)=>number)) {
    kit.loft(p.map(([u,t])=>at(u,t,low)),p.map(([u,t])=>at(u,t,typeof high==='number'?high:high(u,t))),[true,true]);
  }
  const rectangle=(u:number,v:number,t:number,w:number):P[]=>[[u,t],[v,t],[v,w],[u,w]];
  // Retaining walls and the paved return around the diagonal track mouth.
  const west:P[]=[[left,front],[.5,front],[.5,back],[left,back]];
  const east:P[]=[[.5,front],[right,front],[right,back],[6.68,back],[5.41,6.51],[.5,9.54]];
  const middle:P[]=[[.5,9.54],[3.29,7.82],[4.24,back],[.5,back]];
  kit.material='concrete';
  solid(west,base,deck);solid(middle,base,deck);
  // Split the nonconvex east apron so all horizontal faces remain convex.
  solid([east[0],east[1],[right,6.51],east[4]],base,deck);
  solid([east[0],east[4],east[5]],base,deck);
  solid([east[4],[right,6.51],east[2],east[3]],base,deck);
  const slope=(u:number,t:number)=>deck-.03-1.12*(t+.617*u-9.85);
  kit.material='slate';
  solid([middle[1],east[4],east[3],middle[2]],base,slope);
  kit.material='ironWhite';
  for(const u of [3.83,4.91]){
    const t=9.85-.617*u,v=u+(back-t)*.51;
    kit.beam(at(u,t,slope(u,t)+.04),at(v,back,slope(v,back)+.04),.08,.08,v3(0,1,0),[true,true]);
  }
  // A continuous approach meets the drawn road, including its crossfall.
  kit.material='concrete';
  for(let i=0;i<8;i++){
    const u=left+(right-left)*i/8,v=left+(right-left)*(i+1)/8;
    for (const [low,high] of [[-3.3,-1.7],[-1.7,front]]) solid(rectangle(u,v,low,high),84.8,(s,t)=>{
      if (t===front) return deck;
      const p=at(s,t,0),land=ground?.(p.x,p.z)??(87.73-.047*s);
      return t===-3.3 ? land+.025 : Math.max(land+.075,(land+deck)/2);
    });
  }
  // White metal roof. The 89 returns follow this nearly horizontal plane.
  const roof=(u:number,t:number)=>91.1392+.001*u+.009*t;
  const inside=ring.map(([u,t]):P=>[4.4+(u-4.4)*.947,3.8+(t-3.8)*.94]);
  kit.material='limeGrey';
  solid(inside,deck-.25,90.88);
  kit.material='ironWhite';
  solid(ring,90.88,roof);
  if (!detail) {
    for(let i=1;i<16;i++){
      const u=i*.55,v=u+.05;
      const end=(s:number)=>ring[3][1]+(ring[2][1]-ring[3][1])*(s-ring[3][0])/(l-ring[3][0])-.05;
      solid([[u,.04],[v,.04],[v,end(v)],[u,end(u)]],roof(u,0)-.02,(s,t)=>roof(s,t)+.018);
    }
  }
  // The door position and mullion intervals are provisional. Keep the
  // glazing unmarked and the retaining wall free of domestic windows.
  function screen(i:number,start:number,width:number,panes:number) {
    const [u,t]=inside[i],[v,w]=inside[(i+1)%4];
    const p=at(u,t,0),q=at(v,w,0),len=Math.hypot(q.x-p.x,q.z-p.z);
    const f=facade(kit,p.x,p.z,(p.z-q.z)/len,(q.x-p.x)/len);
    const end=start+width;
    kit.material='glass';
    f.panel(start,end,deck+.025,90.59,.015);
    kit.material='iron';
    for(let j=0;j<=panes;j++){
      const m=start+width*j/panes;
      f.block(m-.035,m+.035,deck,90.65,0,.065);
    }
    for(const y of [deck,89.89,90.59])f.block(start,end,y,y+.06,0,.065);
    if(!detail) {
      kit.material='ironWhite';
      for(const sign of [-1,1]){
        const mid=start+width/2+sign*.13;
        f.block(mid-.018,mid+.018,deck+.8,deck+1.23,.015,.091);
      }
    }
  }
  screen(0,.64,3.96,4);
  screen(2,3.85,2.4,2);
  // Coping and guards beside the drop, interrupted by the track.
  function guard(u:number,v:number,t:number,w:number) {
    const n=Math.ceil(Math.hypot(v-u,w-t)/1.3);
    const pt=(s:number,y:number)=>at(u+(v-u)*s,t+(w-t)*s,y);
    kit.material='iron';
    for(let i=0;i<=n;i++)kit.beam(pt(i/n,deck-.03),pt(i/n,deck+1.05),.06,.06,v3(1,0,0),[true,true]);
    for(const y of detail===2?[1.05]:[.25,.65,1.05])
      kit.beam(pt(0,deck+y),pt(1,deck+y),.055,.055,v3(0,1,0),[true,true]);
  }
  guard(left+.12,4.03,back-.11,back-.11);
  guard(6.83,right-.12,back-.11,back-.11);
  guard(left+.12,left+.12,front+.08,back-.11);
  guard(right-.12,right-.12,front+.08,back-.11);
  guard(4.03,3.18,back-.11,7.96);
  guard(6.83,5.56,back-.11,6.59);
  kit.material=saved;
}
