import type { Detail, MeshKit } from './build.ts';
import type { Ground, House, P } from './city.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

export function isMercadoLanding(h:House) {
  return h.seed===1528841278 && h.outline?.length===4 && h.outline[0][0]===43.9 &&
    h.outline[0][1]===-169.4 && h.lidar?.eaves===91.2 && !h.front && !h.courts;
}

/**
 * Upper end of the Elevador do Mercado: an open canopy on posts over the head of the inclined track, a paved belvedere round it.
 * Fronts and rails: photographs of August 2025 (Threeohsix, Rua Padre António Vieira 15-19). Plan: the city's orthophotos of 2021 and 2024.
 * Levels: laser of 2024 (deck 87.65, canopy 91.17, tops of the glass 89.8, stair 86.4 to 85.0). Dossier: rua-padre-antonio-vieira/README.md
 * Metres along the street front (u) and in from it (t).
 */
const DECK=87.65,BASE=78.1,LEFT=-4.82,RIGHT=12.9,BACK=9.62,FRONT=-1.5,GLASS=89.8,LEAN=.6;
/** West and east side of the track pit at a depth. */
const pitL=(t:number)=>4.8+LEAN*(t-8.85),pitR=(t:number)=>7.15+LEAN*(t-8.3),PIT=1.5;
const STAIR={u0:10.2,u1:12.1,t0:2.1,t1:7.8,low:84.9};
const STEP=.14;
/** Floor of the pit: level at its head, then down with the rails. */
const pitFloor=(u:number,t:number)=>Math.min(86.4,84.7-.95*((t+LEAN*u)/1.166-9.2));
const box=(u:number,v:number,t:number,w:number):P[]=>[[u,t],[v,t],[v,w],[u,w]];
/** The deck in convex pieces round the pit and the stair. */
const decks=():P[][]=>[
  [[LEFT,STEP],[pitL(STEP),STEP],[pitL(BACK),BACK],[LEFT,BACK]],
  [[pitL(STEP),STEP],[pitR(STEP),STEP],[pitR(PIT),PIT],[pitL(PIT),PIT]],
  [[pitR(STEP),STEP],[STAIR.u0,STEP],[STAIR.u0,BACK],[pitR(BACK),BACK]],
  box(STAIR.u0,RIGHT,STEP,STAIR.t0),box(STAIR.u0,RIGHT,STAIR.t1,BACK),box(STAIR.u1,RIGHT,STAIR.t0,STAIR.t1),
  box(1.8,RIGHT,FRONT,STEP),
];
const pit=():P[]=>[[pitL(PIT),PIT],[pitR(PIT),PIT],[pitR(BACK),BACK],[pitL(BACK),BACK]];
const axes=(h:House)=>{const r=h.outline!,a=r[0],x=r[1][0]-a[0],z=r[1][1]-a[1],l=Math.hypot(x,z);return {a,x:x/l,z:z/l};};
/** For the walk: the deck to stand on, and what stands on it. */
export function mercadoWalk(h:House) {
  const {a,x,z}=axes(h),ring=(p:P[]):P[]=>p.map(([u,t])=>[a[0]+u*x+t*z,a[1]+u*z-t*x]);
  return {floors:decks().map(ring),level:DECK,low:DECK-3,high:GLASS,
    solids:[pit(),box(STAIR.u0,RIGHT,STAIR.t0,STAIR.t1)].map(ring),canopy:ring(CANOPY),soffit:90.86};
}
/** The roof reaches half a metre beyond the outline on the east, a hand on the street. */
const CANOPY:P[]=[[0,-.2],[9.55,-.2],[9.55,4.3],[.3,9.85]];

export function mercadoLanding(kit:MeshKit,h:House,detail:Detail,ground?:Ground) {
  const saved=kit.material,{a,x,z}=axes(h);
  const wall=facade(kit,a[0],a[1],-z,x),at=(u:number,t:number,y:number)=>wall.at(u,y,-t);
  type Height=number|((u:number,t:number)=>number);
  const h0=(y:Height,u:number,t:number)=>typeof y==='number'?y:y(u,t);
  const solid=(p:P[],low:Height,high:Height)=>kit.loft(p.map(([u,t])=>at(u,t,h0(low,u,t))),p.map(([u,t])=>at(u,t,h0(high,u,t))),[true,true]);
  const UP=v3(0,1,0),n=(u:number,v:number,t:number,w:number)=>{const p=at(u,t,0),q=at(v,w,0);return v3(q.z-p.z,0,p.x-q.x).normalize();};
  for(const p of decks()){kit.material='concrete';solid(p,BASE,DECK-.12);kit.material='setts';solid(p,DECK-.12,DECK);}
  // The pit under its rails
  kit.material='concrete';
  const cut=(t:number):[P,P]=>[[pitL(t),t],[pitR(t),t]],bend=(8.629-LEAN*1.9)/(1+LEAN*LEAN);
  for(const [t,w] of [[PIT,bend],[bend,BACK]]){const [p,q]=cut(t),[r,s]=cut(w);solid([p,q,s,r],BASE,pitFloor);}
  kit.material='iron';
  for(const k of [.28,.72]){const p=(t:number)=>{const u=pitL(t)+(pitR(t)-pitL(t))*k;return at(u,t,pitFloor(u,t)+.1);};kit.beam(p(bend+.2),p(BACK),.09,.12,UP,[true,true]);}
  // The stair goes down towards the street, along the house on the east
  const steps=detail===2?1:detail?8:15,run=(STAIR.t1-1.7-STAIR.t0)/steps;
  kit.material='concrete';solid(box(STAIR.u0,STAIR.u1,STAIR.t0,STAIR.t0+1.7),BASE,STAIR.low);
  for(let i=0;i<steps;i++){const t=STAIR.t0+1.7+run*i,y=STAIR.low+(DECK-STAIR.low)*(detail===2?.5:(i+1)/(steps+1));solid(box(STAIR.u0,STAIR.u1,t,t+run),BASE,y);}
  // The pavement comes up to the deck on the west, and falls away below a white wall on the east.
  const land=(s:number,t:number)=>{const p=at(s,t,0);return ground?.(p.x,p.z)??(87.73-.047*s);};
  for(let i=0;i<4;i++){
    const u=LEFT+(1.8-LEFT)*i/4,v=LEFT+(1.8-LEFT)*(i+1)/4;
    for(const [low,high] of [[-3.3,-1.7],[-1.7,STEP]])solid(box(u,v,low,high),84.8,(s,t)=>t===STEP?DECK:t===-3.3?land(s,t)+.025:Math.max(land(s,t)+.075,(land(s,t)+DECK)/2));
  }
  kit.material='concrete';
  for(let i=0;i<4;i++){const u=1.8+(RIGHT-1.8)*i/4,v=1.8+(RIGHT-1.8)*(i+1)/4;solid(box(u,v,-3.3,-2),84.8,(s,t)=>land(s,t)+.03);}
  kit.material='limeGrey';solid(box(1.8,RIGHT,-2,FRONT),84.8,DECK+.62);solid(box(-4.2,-2.6,-2.05,-1.35),86,DECK+.45);
  // Canopy: seamed metal over red-brown boards, a thin edge
  const roof=(u:number,t:number)=>91.1392+.001*u+.009*t;
  kit.material='rust';solid(CANOPY,90.86,90.9);
  kit.material='ironWhite';solid(CANOPY,90.9,roof);
  if(!detail)for(let i=1;i<17;i++){const u=i*.55;solid(box(u,u+.05,-.18,9.95-u*.6),(s,t)=>roof(s,t)-.02,(s,t)=>roof(s,t)+.02);}
  kit.material='iron';
  const post=(u:number,t:number,top=90.86,w=.09)=>solid(box(u-w,u+w,t-w,t+w),DECK-.1,top);
  for(const u of [.15,3.35,8.6]){post(u,.75);post(u,u>8?2.5:3.1);}
  // Glass about the pit: a front to the street, both sides, two ties across the open end
  const glaze=(u:number,v:number,t:number,w:number,top:number,panes:number)=>{
    const p=(s:number,y:number)=>at(u+(v-u)*s,t+(w-t)*s,y),out=n(u,v,t,w);
    kit.material='glassClear';kit.quad(p(0,DECK+.08),p(1,DECK+.08),p(1,top-.05),p(0,top-.05),out);kit.quad(p(0,DECK+.08),p(0,top-.05),p(1,top-.05),p(1,DECK+.08),out.clone().negate());
    kit.material='lead';for(const y of [DECK+.05,top-.03])kit.beam(p(0,y),p(1,y),.06,.06,out,[true,true]);
    const k=detail===2?1:panes;for(let i=0;i<=k;i++)kit.beam(p(i/k,DECK),p(i/k,top),.06,.06,out,[true,true]);
  };
  glaze(pitL(PIT),pitR(PIT),PIT,PIT,GLASS,2);
  glaze(pitL(3.9),pitL(BACK-.1),3.9,BACK-.1,GLASS,5);glaze(pitR(PIT),pitR(BACK-.1),PIT,BACK-.1,GLASS,7);
  // The grey portal of the car, on the west of the pit
  kit.material='lead';
  for(const [t,w] of [[PIT,2.05],[3.4,3.9]])solid([[pitL(t)-.12,t],[pitL(t)+.14,t],[pitL(w)+.14,w],[pitL(w)-.12,w]],DECK-.1,GLASS+.15);
  solid([[pitL(2.05)-.12,2.05],[pitL(2.05)+.14,2.05],[pitL(3.4)+.14,3.4],[pitL(3.4)-.12,3.4]],DECK+2.05,GLASS+.15);
  kit.material='slate';solid([[pitL(2.05)+.02,2.05],[pitL(2.05)+.08,2.05],[pitL(3.4)+.08,3.4],[pitL(3.4)+.02,3.4]],DECK,DECK+2.05);
  kit.material='lead';
  for(const t of [8.35,BACK-.1])kit.beam(at(pitL(t),t,GLASS),at(pitR(t-1.1),t-1.1,GLASS),.08,.08,UP,[true,true]);
  // Tubular rails on the edges, glass beside the stair
  const guard=(u:number,v:number,t:number,w:number)=>{
    const m=Math.max(1,Math.ceil(Math.hypot(v-u,w-t)/1.5)),p=(s:number,y:number)=>at(u+(v-u)*s,t+(w-t)*s,y),out=n(u,v,t,w);
    kit.material='iron';for(let i=0;i<=m;i++)kit.beam(p(i/m,DECK-.03),p(i/m,DECK+1.05),.05,.05,out,[true,true]);
    for(const y of detail===2?[]:detail?[.5]:[.18,.36,.54,.72])kit.beam(p(0,DECK+y),p(1,DECK+y),.022,.022,UP,[true,true]);
    kit.material='lead';kit.beam(p(0,DECK+1.05),p(1,DECK+1.05),.06,.06,UP,[true,true]);
  };
  const edge=BACK-.11;
  guard(LEFT+.12,pitL(edge)-.05,edge,edge);guard(pitR(edge)+.05,RIGHT-.12,edge,edge);guard(LEFT+.12,LEFT+.12,STEP+.1,edge);
  glaze(STAIR.u0-.06,STAIR.u0-.06,STAIR.t0,STAIR.t1,DECK+1.9,5);glaze(STAIR.u0-.06,RIGHT-.1,STAIR.t0-.06,STAIR.t0-.06,DECK+1.9,2);
  kit.material='limeGrey';solid(box(12.45,RIGHT,STAIR.t0,BACK),DECK-.1,DECK+.35);
  // The glass shelter of the bus stop, without its posters
  const S={u0:-3.8,u1:-.95,t0:-.5,t1:1.2,top:DECK+2.45};
  kit.material='lead';for(const u of [S.u0,S.u1])for(const t of [S.t0,S.t1])post(u,t,S.top,.05);
  solid(box(S.u0-.05,S.u1+.05,S.t0-.05,S.t1+.05),S.top,S.top+.09);
  glaze(S.u0,S.u1,S.t1,S.t1,S.top,2);glaze(S.u0,S.u0,S.t0,S.t1,S.top,1);
  if(detail<2){kit.material='lead';solid(box(S.u0+.3,S.u1-.3,S.t1-.5,S.t1-.12),DECK+.42,DECK+.48);}
  kit.material=saved;
}
