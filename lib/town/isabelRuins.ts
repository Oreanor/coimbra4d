import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';

// Two adjoining, partly roofless buildings on Calçada de Santa Isabel.
// The CMC 2021/24 aerials distinguish the surviving tile from the open
// rooms. The broken edges and the wall heights inside are approximate.
export function isIsabelRuin(h:House) {
  return h.outline?.length===4 && !!h.front?.profile?.measured &&
    ((h.seed===1168388900 && h.front.profile.eaves===73.14) ||
     (h.seed===1488446779 && h.front.profile.eaves===76.19));
}

export function isabelRuin(k:MeshKit,h:House) {
  const [a,b,c,d]=h.outline!, south=h.seed===1168388900;
  const up=v3(0,1,0), low=h.foot-1;
  // u runs from the street into the plot, v from north to south.
  function point(u:number,v:number) {
    const axis=(i:0|1)=>(1-u)*(a[i]*(1-v)+b[i]*v)+u*(d[i]*(1-v)+c[i]*v);
    const x=axis(0),z=axis(1);
    const y=Math.min(...h.front!.profile!.measured!.roof.slopes.map(([dx,dz,t])=>t+dx*(x-a[0])+dz*(z-a[1])));
    return v3(x,y,z);
  }
  function sheet(l:number,t:number,r:number,bottom:number,material:string,offset:number) {
    const corners=[point(l,t),point(l,bottom),point(r,bottom),point(r,t)];
    for (const p of corners) p.y=offset<0 ? p.y+offset : offset;
    k.material=material;
    k.quad(corners[0],corners[1],corners[2],corners[3],up);
    if(offset>=0) return;
    k.material='rough';
    const back=corners.map(p=>v3(p.x,p.y-.15,p.z));
    k.quad(back[3],back[2],back[1],back[0],v3(0,-1,0));
    corners.forEach((p,i)=>{
      const j=(i+1)%4;
      k.quad(p,back[i],back[j],corners[j]);
    });
  }
  function wall(u:number,v:number,u1:number,v1:number,drop=0) {
    const p=point(u,v), q=point(u1,v1), dx=q.x-p.x, dz=q.z-p.z, w=.12/Math.hypot(dx,dz);
    const ring=[-1,1].flatMap(sign=> (sign<0?[p,q]:[q,p]).map(r=>v3(r.x+sign*w*dz,r.y-drop-.08,r.z-sign*w*dx)));
    k.material='stoneOld';
    k.quad(ring[0],ring[1],ring[2],ring[3],up);
    k.material='rough';
    ring.forEach((r,i)=>{
      const s=ring[(i+1)%4];
      k.quad(v3(r.x,low,r.z),v3(s.x,low,s.z),s,r,v3(r.z-s.z,0,s.x-r.x));
    });
  }
  sheet(0,0,1,1,'stoneDark',h.foot+.28);
  wall(.02,.02,.02,.98);
  wall(.98,.02,.98,.98);
  wall(.02,.98,.98,.98);
  if(south) {
    wall(.02,.02,.98,.02);
    wall(.02,.44,.98,.44,.65);
    wall(.55,.44,.55,.98);
    sheet(0,.44,.55,1,'tile',-.01);
    sheet(.55,.79,.78,1,'tile',-.01);
    sheet(.55,0,.98,.32,'tile',-.01);
  } else {
    wall(.02,.02,.46,.02);
    wall(.46,.02,.98,.02);
    wall(.52,.02,.52,.98);
    wall(.52,.37,.98,.37,.68);
    sheet(0,0,.46,1,'stoneOld',-.01);
    sheet(.46,.41,1,1,'tile',-.01);
    sheet(.46,0,.6,.41,'tile',-.01);
  }
}
