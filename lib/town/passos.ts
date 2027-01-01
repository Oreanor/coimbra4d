import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { archCurve, facade, swept, turned } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';
import type { Detail } from './build.ts';

// SIPA 6699, photos by Threeohsix, July 2025, and DGT. Dossier 52.
// Only the two upper Passos have a six-sided roof, a raised opening
// and a tiled room. The two sculptural groups are tracked separately.
export function isUpperPasso(h:House) {
  return (h.seed===622382077 && h.front?.profile?.eaves===43.82 ||
    h.seed===28396856 && h.front?.profile?.eaves===53.56) && h.outline?.length===4;
}

/** The chapel before its neighbours were built against it: alone on the slope, its spire limewashed (Laurent, 1869); `lift`: its frame's zero under the sea's, m. */
export type Alone={lift:number;tiles:boolean};
export function upperPasso(k:MeshKit,h:House,detail:Detail,alone?:Alone) {
  const high=h.seed===28396856, r=h.outline!;
  const [[x,z],[b,c]]=r, w=Math.hypot(b-x,c-z), nx=(z-c)/w, nz=(b-x)/w;
  const f=facade(k,x,z,nx,nz), mid=w*(high ? .51:.5);
  const lift=alone?.lift??0, y=(high?53.56:43.82)-lift, ground=(high?49.77:39.82)-lift, tile=(m:string)=>alone&&!alone.tiles?'white':m;
  const bottom=Math.min(h.foot-1,ground-.6), sill=ground+(high ? .53:1.04);
  const half=high ? .5:.58, left=mid-half,right=mid+half,head=sill+(high?2.06:1.98);
  const up=v3(0,1,0);
  k.material='white';
  r.forEach(([a,b],i)=>{
    if(!i)return;
    const [u,v]=r[(i+1)%r.length], l=Math.hypot(a-u,b-v);
    facade(k,a,b,(b-v)/l,(u-a)/l).panel(0,l,bottom,y,0);
  });
  f.panel(0,left,bottom,y,0);
  f.panel(right,w,bottom,y,0);
  f.panel(left,right,bottom,sill,0);
  f.panel(left,right,head,y,0);
  k.material=alone?'white':'rough';
  f.panel(0,w,bottom,ground-.14,.008);
  k.material='stoneOld';
  swept(k,r.map(([a,b])=>[a,b]),[[0,y-.22],[.055,y-.17],[.06,y-.09],[.14,y-.06],[.14,y]]);
  const peak=(high?56.47:46.42)-lift, centre=f.at(mid-(high ? .06:.16),0,high?-2.07:-1.55);
  k.material=alone?'white':'slate';
  turned(k,centre.x,centre.z,[[high?1.42:1.21,y],[.115,peak-.27]],6,Math.atan2(-nx,nz));
  k.material='stoneDark';
  turned(k,centre.x,centre.z,[[.14,peak-.29],[.16,peak-.22],[.13,peak-.19],
    [.15,peak-.13],[.12,peak-.04],[.045,peak]],detail===2?6:12);
  k.material='stone';
  for(const a of [left-.16,right]) f.block(a,a+.16,sill,head,-.25,.04);
  for(const a of [sill-.15,head]) f.block(left-.16,right+.16,a,a+.15,-.25,.04);

  // The frame is open to the room behind the grille.
  const floor=sill-.14, depth=high?2.84:1.97, span=high?1.17:.96;
  const l=mid-span,t=mid+span,back=-depth;
  k.material=tile('azulejoWhite');
  f.panel(l,t,floor,head+.31,back);
  for(const u of [l,t]){
    const inward=f.at(mid,0,0).sub(f.at(u,0,0));
    k.quad(f.at(u,floor,back),f.at(u,floor,-.25),f.at(u,head+.31,-.25),f.at(u,head+.31,back),inward);
  }
  // A shallow vault closes the room above the opening.
  const vault=archCurve(span,.42,8).map(([u,v])=>[mid+u,head+.31+v]);
  for(let i=1;i<vault.length;i++){
    const [a,y0]=vault[i-1],[b,y1]=vault[i];
    k.quad(f.at(a,y0,back),f.at(b,y1,back),f.at(b,y1,-.25),f.at(a,y0,-.25),v3(0,-1,0));
    k.quad(f.at(a,head+.30,back),f.at(b,head+.30,back),f.at(b,y1,back),f.at(a,y0,back),f.out);
  }
  k.material='stoneOld';
  k.quad(f.at(l,floor,back),f.at(t,floor,back),f.at(t,floor,-.21),f.at(l,floor,-.21),up);
  if(high) {
    // Recess with rounded head and altar ledge.
    k.material='white';
    f.block(l+.08,t-.08,floor,floor+.84,back,back+.89);
    f.block(l+.04,t-.04,floor+.84,floor+.92,back,back+.95);
    k.material='plaster';
    f.panel(mid-.61,mid+.61,floor+.92,floor+1.74,back+.016);
    const arch=archCurve(.61,.55,12).map(([u,v])=>f.at(mid+u,floor+1.74+v,back+.016));
    k.fan(arch,f.out);
  } else {
    k.material='stoneOld';
    f.block(mid-.32,mid+.32,floor,floor+.13,back+.28,back+.8);
  }
  if(!detail && (!alone || alone.tiles)) {
    k.material='azulejoBlue';
    for (const a of [floor+.12,head-.14,head+.04])f.panel(l,t,a,a+.045,back+.009);
    for(const a of [l+.075,t-.125])f.panel(a,a+.05,floor+.12,head+.04,back+.01);
  }
  k.material=high&&!alone?'azulejoBlue':'iron';
  const n=high?9:8;
  for(let j=0;j<=n;j++){
    const u=left+.027+(right-left-.054)*j/n;
    f.block(u-.014,u+.014,sill,head,-.064,-.034);
  }
  for(let j=0;j<=6;j++){
    const a=sill+(head-sill-.026)*j/6;
    f.block(left,right,a,a+.026,-.036,-.007);
  }
  if(!detail)f.block(left+.05,left+.18,sill+.82,sill+.98,-.033,.015);

  if (alone) return;
  if (high) {
    // The entrance beside the chapel belongs to the setback, not the grille.
    k.material='white';
    f.block(-1.48,0,ground+2.35,ground+3.26,-.38,-.09);
    k.material='stoneOld';
    f.block(-1.48,0,ground+2.19,ground+2.35,-.4,-.04);
    for(const a of [-1.48,-.16]) f.block(a,a+.16,bottom,ground+2.2,-.4,-.04);
    k.material='doorGreen';
    f.panel(-1.32,-.16,bottom,ground+2.19,-.17);
    k.material='iron';
    f.block(-.765,-.74,bottom,ground+2.19,-.17,-.135);
    if(!detail)for(let j=1;j<=6;j++){
      const a=-1.31+1.14*j/7;
      f.block(a,a+.023,ground+.91,ground+2.19,-.17,-.14);
    }
  } else {
    // The visible lower flight rises in a tapering gap beside the chapel.
    for(let i=0;i<14;i++){
      const d=.27*i, u=w+.025+.04*d, v=5.19-.11*d, rise=40.57+.174*i;
      k.material='stone';
      f.block(u,v,39.9,rise,-d-.27,-d);
      k.material='stoneOld';
      f.block(u,v,rise-.045,rise+.02,-d-.28,.026-d);
      k.material='white';
      f.block(v,v+.085,39.85,rise+.46,-d-.27,-d);
    }
  }
}

