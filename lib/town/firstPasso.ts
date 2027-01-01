import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { archCurve, facade, swept, turned } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';
import type { Detail } from './build.ts';
import type { Look } from './houses.ts';
import type { Alone } from './passos.ts';

// SIPA 6699, Threeohsix 01, 03 and 04. This is the lower chapel at the
// Travessa, not a third copy of the hexagonal roofs up the hill.
export function isFirstPasso(h:House){
  return h.seed===1262083910 && h.outline?.length===5 && h.front?.profile?.eaves===33.65;
}

export function firstPasso(k:MeshKit,h:House,d:Detail,alone?:Alone){
  const ring=h.outline!, [x,z]=ring[0], side=Math.hypot(ring[1][0]-x,ring[1][1]-z), f=alone?facade(k,x,z,(z-ring[1][1])/side,(ring[1][0]-x)/side):facade(k,x,z,1,0), up=v3(0,1,0), lift=alone?.lift??0;
  const mid=1.44, left=mid-.39, right=mid+.39, y=30.97-lift, head=32.94-lift, eave=33.65-lift;
  const bottom=Math.min(h.foot-1,y-.6);
  // A separate gate fills the short chamfer. The rectangular chapel ends
  // on the left jamb of that gate.
  const plan:[number,number][]=[ring[0],ring[1],ring[3],ring[4]].map(([a,b])=>[a,b]);
  k.material='white';
  for(let i=1;i<4;i++){
    const [a,b]=plan[i],[p,q]=plan[(i+1)%4],len=Math.hypot(p-a,q-b);
    facade(k,a,b,(b-q)/len,(p-a)/len).panel(0,len,bottom,eave,0);
  }
  f.panel(0,left,bottom,eave,0);
  f.panel(right,3.2,bottom,eave,0);
  f.panel(left,right,bottom,y,0);
  f.panel(left,right,head,eave,0);
  k.material='stone';
  for(const a of [left-.13,right])f.block(a,a+.13,bottom,head,-.24,.037);
  f.block(left-.13,right+.13,head,head+.16,-.24,.04);
  f.block(mid-.17,mid+.17,head+.16,eave-.09,0,.03);
  k.material='stoneOld';
  swept(k,plan,[[0,eave-.126],[.047,eave-.11],[.047,eave-.068],[.083,eave-.04],[.083,eave]]);
  k.material='iron';
  for(let j=0;j<=8;j++){
    const u=left+.015+j*.09375;
    f.block(u-.013,u+.013,y,head,-.101,-.075);
  }
  for(let j=0;j<=6;j++){
    const a=y+.016+j*.322;
    f.block(left,right,a,a+.027,-.076,-.049);
  }
  if(!d)f.block(left+.05,left+.15,y+.94,y+1.08,-.052,-.014);

  // The altar is visible through the grille. Leave its figure to the sculpture pass.
  k.material='dark';
  f.panel(.24,2.88,y,head+.18,-2.84);
  const tiled=!alone||alone.tiles;
  if(d<2){
    k.material='paving';
    k.quad(f.at(.24,y,-2.84),f.at(2.88,y,-2.84),f.at(2.88,y,0),f.at(.24,y,0),up);
    for(const a of [.24,2.88]){
      k.material=tiled?'azulejoWhite':'white';
      k.quad(f.at(a,y,-2.84),f.at(a,y,-.235),f.at(a,head+.33,-.235),f.at(a,head+.33,-2.84),alone?f.at(1.56,0,0).sub(f.at(a,0,0)):v3(0,0,a<1?-1:1));
    }
    const arch=archCurve(1.32,.56,10);
    k.material='white';
    for(let i=1;i<arch.length;i++){
      const [a,b]=arch[i-1],[u,v]=arch[i];
      k.quad(f.at(1.56+a,head+.33+b,-2.84),f.at(1.56+u,head+.33+v,-2.84),
        f.at(1.56+u,head+.33+v,-.23),f.at(1.56+a,head+.33+b,-.23),v3(0,-1,0));
    }
    f.panel(.24,2.88,y,34.02-lift,-2.83);
    k.material='azulejoWhite'; if(tiled)f.panel(.24,2.88,y,y+1.73,-2.82);
    k.material='azulejoBlue';
    if(tiled)for(const a of [y+.12,y+1.57,y+1.66])f.panel(.24,2.88,a,a+.034,-2.81);
    k.material='stone';
    f.block(.24,2.88,y,y+.26,-2.8,-1.58);
    k.material='white';
    f.block(.88,2.24,y,y+.62,-2.77,-1.47);
    f.block(.82,2.3,y+.62,y+.685,-2.77,-1.42);
  }

  // Spherical cap clipped by the actual four walls. The rear abuts the
  // recess of 5057, so it is higher there than at the street cornice.
  const top=f.at(.89,0,-2.41),cx=alone?top.x:x-2.41,cz=alone?top.z:z-.89,crown=32.03-lift,steps=d===0?10:5;
  k.material=alone?'white':'slate';
  const radius=Math.sqrt(2.85**2-(eave-crown)**2);
  const point=(a:number,b:number,t:number)=>{
    const frac=t*Math.min(1,radius/Math.hypot(a-cx,b-cz));
    const u=(a-cx)*frac,v=(b-cz)*frac;
    return v3(cx+u,Math.max(eave+.003,crown+Math.sqrt(Math.max(0,2.85**2-u*u-v*v))),cz+v);
  };
  plan.forEach(([a,b],i)=>{
    const [p,q]=plan[(i+1)%4];
    const sample=(n:number,j:number)=>point(a+(p-a)*n/steps,b+(q-b)*n/steps,j/steps);
    for(let n=0;n<steps;n++){
      k.tri(v3(cx,34.88-lift,cz),sample(n,1),sample(n+1,1),up);
      for(let j=1;j<steps;j++)
        k.quad(sample(n,j),sample(n+1,j),sample(n+1,j+1),sample(n,j+1),up);
      const l=sample(n,steps),r=sample(n+1,steps);
      k.quad(l,r,v3(r.x,eave,r.z),v3(l.x,eave,l.z),v3(b-q,0,p-a));
    }
  });
  k.material='stoneDark';
  turned(k,cx,cz,[[.217,34.83],[.217,35.36],[.24,35.4],[.23,35.45],[.19,35.53],[.095,35.59]].map(([r,a]):[number,number]=>[r,a-lift]),d?8:16);
  k.material='iron';
  if(alone){
    f.block(.875,.905,35.56-lift,36.39-lift,-2.425,-2.395); f.block(.75,1.03,36.19-lift,36.22-lift,-2.428,-2.392);
    return;
  }
  k.box(cx,cz,35.56,36.39,.015,.015);
  k.box(cx,cz,36.19,36.22,.018,.14);
  const [a,b]=ring[1],[p,q]=ring[2], L=Math.hypot(a-p,b-q), gate=facade(k,a,b,(b-q)/L,(p-a)/L);
  k.material='stone';
  for(const u of [0,L-.16]){
    gate.block(u,u+.16,bottom,33.23,-.27,.01);
    gate.block(u-.02,u+.18,33.19,33.27,-.28,.03);
    const c=gate.at(u+.08,0,-.12);
    turned(k,c.x,c.z,[[.09,33.27],[.06,33.33],[.093,33.4],[.074,33.48],[.02,33.53]],8);
  }
  k.material='doorGreen';
  gate.block(.16,L-.16,bottom,32.42,-.19,-.12);
  k.material='iron';
  for(let j=0;j<=6;j++){
    const u=.174+(L-.348)*j/6;
    gate.block(u-.013,u+.013,31.9,33.13,-.11,-.08);
  }
  for(const a of [31.94,32.13,32.91])gate.block(.16,L-.16,a,a+.028,-.11,-.078);
  const arc=archCurve((L-.32)/2,.19,10);
  for(let j=1;j<arc.length;j++){
    const pt=(i:number)=>gate.at(L/2+arc[i][0],33.1+arc[i][1],-.085);
    k.beam(pt(j-1),pt(j),.032,.032,gate.out);
  }
}

// The upper windows turn the corner twice, overlooking the dome. Keep the
// street entrances separate from the grille and from the green iron gate.
export function houseByFirstPasso(h:House,look:Look):Look{
  const outline=h.outline!;
  const level=34.78, sill=35.55;
  return {...look,wall:'ochre',low:'ochre',wide:.145,deep:.14,band:'stone',frame:'wine',
    grand:false,corners:undefined,base:undefined,belts:'stone',cornice:'stone',
    generatedWindows:false,opposite:undefined,second:undefined,
    floors:[level-h.floor,38.18-level],holes(s,i,l){
      if(s.first && !i)return [
        {u:-1.28,half:1.55,y0:.12,y1:2.99,pane:'shop',colour:'wine',surveyedEntry:true},
        {u:1.72,half:.69,y0:.04,y1:2.99,pane:'shop',colour:'wine',surveyedEntry:true},
      ];
      if(s.edge==null || s.edge>2)return look.holes(s,i,l);
      if(!i)return [];
      return (s.first?[-1.42,1.43]:[0]).map(u=>({
        u,half:.57,y0:sill-level,y1:37.32-level,pane:'casement',frame:'wine',grid:[1,1],
      }));
    },front(f,_levels,top,detail){
      if(detail===2)return;
      const k=f.kit;
      for(let j=0;j<=2;j++){
        const [a,b]=outline[j],[x,z]=outline[j+1],w=Math.hypot(x-a,z-b);
        const face=facade(k,(a+x)/2,(b+z)/2,(b-z)/w,(x-a)/w);
        k.material='stone';
        face.block(-w/2,w/2,level-.055,level+.055,0,.043);
        face.block(-w/2,w/2,top-.24,top-.14,0,.085);
        face.block(-w/2,w/2,top-.14,top-.08,0,.126);
        for(const u of j?[0]:[-1.42,1.43]){
          k.material='wine';
          face.block(u-.57,u+.57,36.91,36.985,-.119,-.039);
          k.material='ironWhite';
          for(const a of [u-.499,u-.022,u+.454])face.block(a,a+.045,sill+.062,36.91,-.098,-.055);
          for(const y of [sill+.06,36.847])face.block(u-.5,u+.5,y,y+.057,-.098,-.055);
          k.material='stone';
          face.block(u-.74,u+.74,sill-.19,sill-.09,0,.095);
          face.block(u-.74,u+.74,37.45,37.51,0,.1);
          for(const sign of [-1,1]){
            const a=face.at(u,sill-.19,.042);
            for(let i=0;i<5;i++){
              const p=(n:number)=>face.at(u+sign*(.055+.59*n/5),sill-.19-.31*(1-Math.sqrt(n/5)),.042);
              k.tri(a,p(i),p(i+1),face.out);
            }
          }
        }
      }
      for(const [u,w]of [[-1.28,1.55],[1.72,.69]]){
        k.material='wine';
        for(const y of [h.floor+1.53,h.floor+2.52])f.block(u-w,u+w,y,y+.056,-.1,-.033);
        if(w<1)f.block(u-.026,u+.026,h.floor+.52,h.floor+2.56,-.1,-.03);
        k.material='ironWhite';
        const n=w>1?4:2;
        for(let i=0;i<=n;i++){
          const a=u-w+.085+(2*w-.17)*i/n;
          f.block(a-.024,a+.024,h.floor+.7,h.floor+2.49,-.072,-.021);
        }
        f.block(u-w+.08,u+w-.08,h.floor+1.55,h.floor+1.58,-.072,-.021);
      }
      if(!detail){
        const c=f.at(-.94,0,-.87);
        k.material='iron';
        turned(k,c.x,c.z,[[.085,38.68],[.085,40.22],[.154,40.22],[.154,40.29],[.036,40.32]],10);
      }
    }};
}

