import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { bars, box, planes } from './manuel512.ts';
import { onFloor } from './sameFloor.ts';
import { garden } from './milagreLane552.ts';

// Travessa Nova da Rua António José de Almeida, 2026: fronts and roofs.
// Fronts off the Street View of January 2022 and September 2026, each frame laid on its wall from the corners of the plot; eaves off the laser of 2024.
// See dossiers/today/travessa-nova-antonio-jose-de-almeida/551.md. Metres along a wall from its left end, heights over the floor of the storey.
type Arg = Parameters<NonNullable<Front['draw']>>[0];
type Wall = ReturnType<Arg['side']>;
type Kit = Arg['kit'];
type Row = Hole[];
const none:Row[]=[];
const pane=(u:number,half:number,y0:number,y1:number,grid:readonly [number,number],more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{grid,...more});

/** A stone frame with a sill, and a keystone where the house has them. */
const frame=(kit:Kit,f:Wall,u:number,half:number,y0:number,y1:number,key=false)=>{
  kit.material='stone';
  for(const s of [-1,1]) f.block(u+s*(half+.09)-.09,u+s*(half+.09)+.09,y0,y1,0,.05);
  f.block(u-half-.18,u+half+.18,y1,y1+.18,0,.06); f.block(u-half-.24,u+half+.24,y0-.14,y0,0,.12); if(key) f.block(u-.1,u+.1,y1+.02,y1+.34,.05,.11);
};
/** Steps up to a raised door between two sloping cheeks. */
const stairs=(kit:Kit,f:Wall,u:number,half:number,y:number,up:number)=>{
  kit.material='stoneOld'; const n=Math.max(2,Math.round(up/.18));
  for(let i=0;i<n;i++) f.block(u-half,u+half,y-.5,y+up*(1-i/n),0,.9+.28*i);
  const far=.9+.28*(n-1);
  for(const s of [-1,1]) {
    const c=u+s*(half+.12); f.block(c-.12,c+.12,y-.5,y+up+.3,0,.9);
    const q=(v:number,out:number,t:number)=>{ const [x,z]=f.point(v,out); return new Vector3(x,t,z); }, a=c-.12, b=c+.12, hi=y+up+.3, lo=y+.35;
    kit.quad(q(a,.9,hi),q(a,far,lo),q(b,far,lo),q(b,.9,hi)); kit.quad(q(a,far,y-.5),q(b,far,y-.5),q(b,far,lo),q(a,far,lo));
    kit.quad(q(a,.9,y-.5),q(a,far,y-.5),q(a,far,lo),q(a,.9,hi)); kit.quad(q(b,far,y-.5),q(b,.9,y-.5),q(b,.9,hi),q(b,far,lo));
  }
};
/** Steps along the wall from `u0` up to a landing before a raised door at `u`, no farther out than `out`. */
const sideStairs=(kit:Kit,f:Wall,u:number,half:number,y:number,up:number,out:number)=>{
  kit.material='stoneOld'; const n=Math.max(2,Math.round(up/.18)), near=u-half-.1;
  f.block(near,u+half+.25,y-.5,y+up,0,out); for(let i=1;i<n;i++) f.block(near-.28*i,near-.28*(i-1),y-.5,y+up*(1-i/n),0,out);
};
/** A round stair light behind a cross of wrought iron. */
const rose=(kit:Kit,f:Wall,u:number,y:number,detail:number)=>{
  kit.material='stone'; f.block(u-.42,u+.42,y-.42,y+.42,0,.04); kit.material='glass'; f.panel(u-.3,u+.3,y-.3,y+.3,.05);
  kit.material='iron'; f.block(u-.03,u+.03,y-.72,y+.72,.06,.1); f.block(u-.66,u+.66,y-.03,y+.03,.06,.1);
  if(!detail) for(const s of [-.3,0,.3]) { f.block(u+s-.015,u+s+.015,y-.4,y+.4,.06,.09); f.block(u-.4,u+.4,y+s-.015,y+s+.015,.06,.09); }
};
/** A stone slab on two consoles with an iron rail. */
const balcony=(kit:Kit,f:Wall,u0:number,u1:number,y:number,out:number,detail:number,high=.95)=>{
  kit.material='stone'; f.block(u0,u1,y-.16,y,0,out); for(const u of [u0+.35,u1-.65]) f.block(u,u+.3,y-.5,y-.16,0,out*.75);
  kit.material='iron'; bars(kit,f,u0+.04,u1-.04,y+.06,y+high,out-.04,.13,detail); f.block(u0+.04,u1-.04,y+high*.35,y+high*.35+.03,out-.07,out-.04);
};
/** The white balcony of 1886: a solid wall with three lozenges in the middle and iron at both ends. */
const lozenges=(kit:Kit,f:Wall,u0:number,u1:number,y:number,detail:number)=>{
  const m=(u0+u1)/2, wall='limeMint';
  kit.material=wall; f.block(u0,u1,y-.3,y,0,1); for(const u of [u0+.5,m-1.4,m+1,u1-.9]) f.block(u,u+.4,y-.62,y-.3,0,.7);
  f.slab(m-2.1,m+2.1,y,y+.9,.9,1); for(const u of [u0,u1-.5]) f.slab(u,u+.5,y,y+.9,.9,1); for(const u of [u0,u1-.1]) f.block(u,u+.1,y,y+.9,0,1);
  kit.material='white'; f.block(u0,u1,y+.9,y+1,.86,1.05); kit.material='iron'; for(const [a,b] of [[u0+.5,m-2.1],[m+2.1,u1-.5]]) bars(kit,f,a,b,y+.05,y+.88,.97,.16,detail);
  if(!detail) { kit.material='stoneOld'; for(const s of [-.6,0,.6]) for(const [h,t] of [[.07,.26],[.14,.13]]) f.block(m+s-h,m+s+h,y+.48-t,y+.48+t,1,1.012); }
};

/** A stretch of the garden wall of 1886 from `a` to `b`: a white coping with groups of zigzags cut through under it. `cuts` are the middles of the groups in metres from `a`. */
const zigzagWall=(kit:Kit,a:P,b:P,top:number,foot:readonly [number,number],cuts:readonly number[],detail:number,half=.12)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]), at=(u:number):P=>[a[0]+(b[0]-a[0])*u/l,a[1]+(b[1]-a[1])*u/l], low=(u:number)=>foot[0]+(foot[1]-foot[0])*u/l;
  const body=(u:number,v:number,t:number)=>garden(kit,[[...at(u),t,low(u)],[...at(v),t,low(v)]],half,'limeMint');
  let from=0; for(const c of cuts) { body(from,c-.8,top-.14); body(c-.8,c+.8,top-.56); from=c+.8; } body(from,l,top-.14);
  garden(kit,[[...at(0),top,top-.14],[...at(l),top,top-.14]],half+.05,'white');
  if(detail<2) for(const c of cuts) for(let i=0;i<6;i++) {
    const [u,v]=[c-.72+i*.24,c-.72+(i+1)*.24], [p,q]=[at(u),at(v)], [g,h]=i%2 ? [top-.15,top-.55] : [top-.55,top-.15];
    kit.material='white'; kit.beam(new Vector3(p[0],g,p[1]),new Vector3(q[0],h,q[1]),.1,half*1.4,new Vector3(b[1]-a[1],0,a[0]-b[0]).normalize());
  }
};
/** The garden of 1886 stands 3 to 5 m over the lane behind its wall, which sinks in a wave to the gate at the upper corner; a low wall of the same kind goes on before the house. */
const mintGarden=(kit:Kit,detail:number)=>{
  // three lengths of one straight wall, the middle one higher, set by two panoramas from the front of 4757; the corner runs on past the gate
  const A:P=[173.35,-494.75], B:P=[174.8,-501.85], C:P=[176.55,-510], D:P=[176.9,-512.3], G:P=[177.8,-514.4], Q:P=[178.9,-515.15], R:P=[183.6,-514.5], S:P=[205,-509.2], T=110.9;
  zigzagWall(kit,A,B,111.15,[104.6,106.2],[2,5.4],detail); zigzagWall(kit,B,C,111.75,[106.2,107.2],[2.05,6.3],detail);
  garden(kit,[[...C,111.16,107.2],[...D,111.16,107.3]],.12,'limeMint'); garden(kit,[[...C,111.3,111.16],[...D,111.3,111.16]],.17,'white');
  // the wave: a few chords of an S
  const wave=[[0,111.16],[.16,110.95],[.3,110.45],[.46,110.2],[.58,109.95],[1,109.95]].map(([t,y])=>[D[0]+(G[0]-D[0])*t,D[1]+(G[1]-D[1])*t,y,107.3] as const);
  garden(kit,wave,.12,'limeMint'); garden(kit,wave.slice(0,5).map(([x,z,y])=>[x,z,y+.1,y] as const),.17,'white');
  garden(kit,[[...Q,109.9,107.3],[179.5,-515.4,109.9,107.3]],.2,'limeMint'); garden(kit,[[179.5,-515.4,109.95,107.3],[180.1,-515.27,110.3,107.35],[180.8,-515.1,110.5,107.4],[...R,110.5,107.5]],.12,'limeMint'); garden(kit,[[179.5,-515.4,110.05,109.95],[180.1,-515.27,110.4,110.3],[180.8,-515.1,110.6,110.5],[...R,110.6,110.5]],.17,'white');
  zigzagWall(kit,R,S,T,[107.5,109.3],[2.6,6.5,10.4,14.3,18.2],detail);
  kit.material='iron'; const l=Math.hypot(Q[0]-G[0],Q[1]-G[1]), out=new Vector3(Q[1]-G[1],0,G[0]-Q[0]).normalize();
  const on=(t:number,y:number)=>new Vector3(G[0]+(Q[0]-G[0])*t,y,G[1]+(Q[1]-G[1])*t);
  for(const y of [107.95,109.7]) kit.beam(on(0,y),on(1,y),.05,.04,out); if(!detail) for(let u=.06;u<l;u+=.12) kit.beam(on(u/l,107.8),on(u/l,109.8),.025,.025,out);
  // the lawn up to the house
  kit.material='hedge'; const lawn=(...c:readonly (readonly [number,number,number])[])=>{ const v=c.map(([x,y,z])=>new Vector3(x,y,z)); kit.fan(v,new Vector3(0,1,0)); };
  lawn([A[0],109.9,A[1]],[B[0],109.9,B[1]],[183.2,109.9,-505.5],[181.2,109.9,-492.9]); lawn([B[0],109.9,B[1]],[C[0],109.9,C[1]],[D[0],109.9,D[1]],[185.7,109.9,-507.5],[183.2,109.9,-505.5]);
  lawn([D[0],109.9,D[1]],[183,109.9,-513],[R[0],109.9,R[1]],[199.3,110.1,-504.5],[185.7,109.9,-507.5]); lawn([R[0],109.9,R[1]],[S[0],110.1,S[1]],[199.3,110.1,-504.5]);
};
/** The rough grey wall before 3773 and its green gates. */
const greyWall=(kit:Kit,detail:number)=>{
  garden(kit,[[166.6,-506,110.6,106],[164.6,-513.8,111.1,107],[162.6,-517.2,111.3,107.3]],.14,'rubbleGrey'); garden(kit,[[164.9,-519.9,111.1,107.5],[168.9,-521.8,111.1,107.6]],.14,'rubbleGrey');
  garden(kit,[[168.9,-521.8,111.65,107.6],[173.9,-531.4,111.75,107.8],[175,-533.5,111.75,107.8],[177.2,-534.6,111.2,107.8]],.14,'rubbleGrey');
  const a=new Vector3(162.6,0,-517.2), b=new Vector3(164.9,0,-519.9), on=(t:number,y:number)=>a.clone().lerp(b,t).setY(y), out=new Vector3(b.z-a.z,0,a.x-b.x).normalize();
  garden(kit,[[162.6,-517.2,110.2,107.7],[163.75,-518.55,110.9,107.7],[164.9,-519.9,110.2,107.7]],.03,'ironGreen');
  kit.material='ironGreen'; kit.beam(on(0,111.1),on(1,111.1),.05,.05,out); if(!detail) for(let i=1;i<24;i++) kit.beam(on(i/24,110.1),on(i/24,111.25),.03,.03,out);
};

/** White doors and panels in the green frames of the two shop fronts of 4757. The ground of the model stands up to 0.9 m over the floor at the upper shop and lifts its sill: its panels go up by as much, so they come down by themselves when the ground does. */
const shopPanels=(kit:Kit,f:Wall,y:number,land:readonly [number,number])=>{
  for(const [u,foot] of [[1.6,-.1],[4.95,-.35]]) {
    const ground=land[0]+(land[1]-land[0])*(u-1.1)/f.l, top=ground<.5 ? .72 : ground+.42;
    kit.material='white'; for(const [a,b] of [[-1,-.42],[.42,1]]) f.block(u+a,u+b,y+foot,y+top,-.14,-.035); f.block(u-.34,u+.34,y+foot,y+top+.02,-.14,-.03); for(const s of [-.34,.27]) f.block(u+s,u+s+.07,y+top+.02,y+1.68,-.14,-.03); f.block(u-.34,u+.34,y+1.62,y+1.7,-.14,-.03);
    kit.material='doorGreen'; for(const s of [-.42,.36]) f.block(u+s,u+s+.06,y+.02,y+1.98,-.1,.04); for(const [a,b] of [[-1.06,-.42],[.42,1.06]]) f.block(u+a,u+b,y+top,y+top+.1,-.1,.03);
  }
};

const red=[2.3,5.2,7.25,9.25,12.2] as const, redHalf=[.48,.3,.5,.32,.58] as const;
const cream=[1.3,4.25,9.25,12.3] as const;
const mint=[.8,3.65,7.2,10.1] as const, mintHalf=[.52,.72,.77,.62] as const;
const grey=[2.05,5.85,8.15,11.8] as const;

// ---- 121, the long block: three pairs of flats side by side, two kitchens to a storey between them.
const S=2.82, HALL=2.9, storeys=[0,1,2,3,4,5,6] as const, SECTION=13.5, LINK=3.75;
const starts=[0,1,2].map(i=>i*(SECTION+LINK));
const french=starts.flatMap(s=>[s+.9,s+SECTION-.9]), small=starts.flatMap(s=>[s+4.55,s+SECTION-4.55]), kitchens=starts.slice(0,2).flatMap(s=>[s+SECTION+1.03,s+SECTION+LINK-1.03]);
const byPlace=(a:Hole,b:Hole)=>a.u-b.u;
const gates=[2,5.1,8.3,14.2,17.9,20.9,23.7,29.7,33.3,36.8,42.8,46.4], halls=[11.3,26.7,39.7];
const flat=(i:number):Row=>[...french.map((u,j)=>roll(u,.62,.1,2.25,[.1,.95,.35,.6,.97][(i*2+j)%5])),...small.map((u,j)=>roll(u,.6,1.4,2.25,[0,.3,0,.95][(i+j*3)%4],{pane:'casement',grid:[2,1]})),...kitchens.map(u=>w(u,.66,1.15,2.25,{grid:[2,1]}))].sort(byPlace);
const glazed=(l:number):Row=>[w(l/2,l/2-.14,.95,2.3,{grid:[2,1]})];
const ends=(l:number):Row=>[w(1.25,1.12,.95,2.3,{grid:[3,1]}),w(l/2,.35,1.45,2.05,{pane:'plain'}),w(l-1.25,1.12,.95,2.3,{grid:[3,1]})];
const block:Front={floors:[HALL,...storeys.map(()=>S)],
  // the garages and the halls open on the yard, which the record does not know: they are drawn on the wall, so that no steps grow before them
  rows:{0:[[],...storeys.map(flat)],
    6:[[],...storeys.map(flat)],3:[[],...storeys.map(()=>ends(9.8))],9:[[],...storeys.map(()=>ends(9.8))],
    ...Object.fromEntries([2,10].map(k=>[k,[[],...storeys.map(()=>glazed(k===2 ? 2.4 : 2.1))]])),...Object.fromEntries([4,8].map(k=>[k,[[],...storeys.map(()=>glazed(k===4 ? 2.4 : 2.1))]])),
    ...Object.fromEntries([1,5,7,11].map(k=>[k,[[],...storeys.map(()=>[])]]))},
  look:{wall:'terracotta',band:'white',wide:0},
  draw:({kit,side,y,levels,detail})=>{
    // the storeys are stretched to the eaves of the laser: the bands go by the floors as they are built
    const at=(i:number)=>i<7 ? levels[i+1] : 2*levels[7]-levels[6], top=at(7);
    /** White from the head of one opening to the sill of the next one up. */
    const strip=(f:Wall,a:number,b:number,y0:number,y1:number)=>{ kit.material='white'; for(const i of storeys) f.block(a,b,i ? at(i-1)+y1 : at(0),at(i)+y0,0,.035); f.block(a,b,at(6)+y1,top,0,.035); };
    for(const k of [0,6]) {
      const f=side(k);
      kit.material='white'; f.block(0,f.l,at(0)-.32,at(0),0,.05); f.block(0,f.l,y+2.4,at(0)-.32,0,.03); if(k) f.block(0,f.l,y-2.5,y+2.4,0,.03);
      for(const u of french) { strip(f,u-.68,u+.68,.1,2.25); kit.material='iron'; for(const i of storeys) bars(kit,f,u-.66,u+.66,at(i)+.12,at(i)+.95,.1,.13,detail); }
      for(const u of small) strip(f,u-.63,u+.63,1.4,2.25);
      for(const u of kitchens) strip(f,u-.68,u+.68,1.15,2.25);
      if(!detail) { kit.material='ironWhite'; for(const s of starts.slice(0,2)) for(const u of [s+SECTION+.16,s+SECTION+LINK-.16]) f.block(u-.05,u+.05,y,top,.04,.14); }
    }
    const g=side(0);
    kit.material='white'; g.block(0,g.l,y-.3,y+2.4,0,.03);
    for(const u of gates) { kit.material='limeGrey'; g.block(u-1.22,u+1.22,y,y+2.27,.03,.05); kit.material='limeSmoke'; g.block(u-1.15,u+1.15,y,y+2.2,.05,.07); if(!detail) { kit.material='limeGrey'; for(const v of [-.77,-.38,0,.38,.77]) g.block(u+v-.012,u+v+.012,y+.05,y+2.15,.07,.08); } }
    for(const u of halls) { kit.material='glass'; g.block(u-.85,u+.85,y,y+2.35,.03,.06); kit.material='ironWhite'; for(const v of [-.85,-.3,.3,.79]) g.block(u+v,u+v+.06,y,y+2.35,.06,.1); for(const t of [0,.9,2.29]) g.block(u-.85,u+.85,y+t,y+t+.06,.06,.1); }
    for(const k of [1,2,3,4,5,7,8,9,10,11]) { const f=side(k); kit.material='white'; f.block(0,f.l,y-2.5,at(0),0,.03); }
    for(const k of [3,9]) { const f=side(k); for(const u of [1.25,f.l-1.25]) strip(f,u-1.25,u+1.25,.95,2.3); }
    for(const k of [2,4,8,10]) { const f=side(k); strip(f,0,f.l,.95,2.3); }
    kit.material='white'; for(let k=0;k<12;k++) { const f=side(k); f.slab(-.12,f.l+.12,top-.15,top+.62,-.1,.2); }
  }};

const fronts=new Map<number,Front>([
  [828133057,block],
  // 2407, nº 1. Red, white stone frames with keystones, a white foot with cellar lights.
  [78457780,{floors:[3.6,3.35,3.7],
    rows:{0:[[...red.map((u,i)=>i===2 ? d(u,.6,2.8,{colour:'white',raisedEntry:true,y0:.5}) : pane(u,redHalf[i],1.3,2.77,[i===4 ? 3 : i%2 ? 1 : 2,1],{frame:'white'}))],
      ...[0,1].map(()=>red.map((u,i)=>pane(u,redHalf[i],1,2.5,[i===4 ? 3 : i%2 ? 1 : 2,1],{frame:'white'})))]},
    look:{wall:'limeMadder',band:'stone',wide:0},
    draw:({kit,side,y,levels})=>{
      const f=side(0); red.forEach((u,i)=>{ if(i!==2) frame(kit,f,u,redHalf[i],y+1.3,y+2.77,true); for(const l of [1,2]) frame(kit,f,u,redHalf[i],levels[l]+1,levels[l]+2.5,true); });
      kit.material='white'; for(const [a,b] of [[0,6.3],[8.2,f.l]]) f.block(a,b,y-.6,y+.66,0,.05); f.block(0,f.l,y+10.1,y+10.42,0,.22);
      kit.material='stone'; for(const s of [-1,1]) f.block(7.25+s*.76-.16,7.25+s*.76+.16,y+.5,y+2.8,0,.1); f.block(6.3,8.2,y+2.8,y+3.1,0,.14); f.block(7.1,7.4,y+2.9,y+3.35,.1,.2);
      for(const u of [9.25,12.2]) { kit.material='stone'; f.block(u-.6,u+.6,y-.02,y+.52,.05,.09); kit.material='glass'; f.panel(u-.48,u+.48,y+.08,y+.42,.1); }
      stairs(kit,f,7.25,.75,y,.5);
    }}],
  // 2017, nº 3. Cream, two iron balconies side by side at different heights of the stair, two round lights behind wrought crosses.
  [838475416,{floors:[4.9,3.25,2.5],
    rows:{0:[[pane(cream[0],.52,2.45,3.75,[1,1],{frame:'blue'}),pane(cream[1],.55,2.45,3.75,[1,1],{frame:'blue'}),d(6.85,.48,3.7,{colour:'timberDark',raisedEntry:true,y0:1.8}),roll(cream[2],.55,2.45,3.75,.95),roll(cream[3],.58,2.45,3.75,.6)],
      [pane(cream[0],.5,.85,2.1,[1,1],{frame:'blue'}),pane(cream[1],.52,.05,2.1,[2,1],{frame:'blue'}),roll(cream[2],.55,.05,2.1,.3),roll(cream[3],.6,.85,2.1,.97)],
      [roll(cream[0],.5,.85,2.15,.4),pane(cream[1],.52,.85,2.15,[2,1],{frame:'blue'}),roll(cream[2],.57,.85,2.15,.45),roll(cream[3],.6,.85,2.15,.3)]]},
    look:{wall:'limeCream',band:'stone',wide:0},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      cream.forEach((u,i)=>{ frame(kit,f,u,.56,y+2.45,y+3.75); frame(kit,f,u,.56,levels[1]+(i===1 || i===2 ? .05 : .85),levels[1]+2.1); frame(kit,f,u,.56,levels[2]+.85,levels[2]+2.15); });
      balcony(kit,f,2.1,5.5,levels[1],.85,detail); balcony(kit,f,7.4,10.7,levels[1],.85,detail); balcony(kit,f,.4,2.2,levels[2]+.7,.4,detail,.35); balcony(kit,f,.4,2.2,y+2.3,.4,detail,.35);
      rose(kit,f,6.85,levels[1]+1.15,detail); rose(kit,f,6.85,levels[2]+1.4,detail);
      kit.material='stone'; f.block(6.2,7.5,y+3.7,y+3.92,0,.08); f.block(6.5,7.2,y+3.92,y+4.15,0,.08);
      for(const u of cream) { kit.material='stone'; f.block(u-.62,u+.62,y+.02,y+.98,0,.04); kit.material='glass'; f.panel(u-.5,u+.5,y+.14,y+.86,.045); kit.material='iron'; if(!detail) for(let v=-.4;v<.5;v+=.2) f.block(u+v-.012,u+v+.012,y+.14,y+.86,.06,.08); }
      stairs(kit,f,6.85,.7,y,1.8);
    }}],
  // 1886, nº 5. Pale green since its last coat, round corners, two white balconies with lozenges, dark green blinds.
  [569671954,{floors:[5.2,3.35,3.25],
    rows:{0:[mint.map((u,i)=>pane(u,mintHalf[i],2.8,4.15,[i===1 || i===2 ? 3 : 2,2],{frame:'white'})),
      mint.map((u,i)=>i===1 || i===2 ? roll(u,mintHalf[i],.05,2.35,.25,{rollerFinish:'doorGreen',frame:'white',pane:'casement',grid:[3,3]}) : roll(u,mintHalf[i],1,2.35,.3,{rollerFinish:'doorGreen',frame:'white',pane:'casement',grid:[2,2]})),
      mint.map((u,i)=>roll(u,mintHalf[i],i===1 || i===2 ? .05 : 1.05,2.45,.97,{rollerFinish:'doorGreen'}))],
      ...Object.fromEntries([1,2,3,12,13,14,15].map(k=>[k,[[],[],[]]])),
      4:[[pane(5.9,.5,2.8,4.1,[2,2],{frame:'white'})],[pane(5.9,.5,1,2.3,[2,2],{frame:'white'})],[pane(5.9,.5,1.05,2.4,[2,2],{frame:'white'})]]},
    look:{wall:'limeMint',band:'limeMint',wide:0},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      for(const l of [1,2]) lozenges(kit,f,1.9,9,levels[l],detail);
      mintGarden(kit,detail);
      // the balcony in the corner of the west side, over the garden
      { const g=side(4), b=levels[1]; kit.material='limeMint'; g.slab(-1.5,g.l,b-.3,b,0,2.1); g.slab(-1.5,g.l,b,b+.9,2,2.1); g.slab(g.l-.1,g.l,b,b+.9,0,2); g.slab(-1.5,-1.4,b,b+.9,1.2,2); for(const u of [-.9,1.2,3]) g.slab(u,u+.35,b-.62,b-.3,0,1.8);
        kit.material='white'; g.slab(-1.55,g.l+.05,b+.9,b+1,1.95,2.15); if(!detail) { kit.material='stoneOld'; for(const s of [-.5,0,.5]) for(const [h,t] of [[.07,.26],[.14,.13]]) g.block(.6+s-h,.6+s+h,b+.48-t,b+.48+t,2.1,2.112); } }
      kit.material='stone'; for(const u of mint) { const i=mint.indexOf(u), h=mintHalf[i]; f.block(u-h-.12,u+h+.12,y+2.66,y+2.8,0,.12); if(i===0 || i===3) for(const [l,s] of [[1,1],[2,1.05]]) f.block(u-h-.12,u+h+.12,levels[l]+s-.14,levels[l]+s,0,.12); }
      kit.material='doorGreen'; if(!detail) for(const u of [.05,f.l-.15]) f.block(u,u+.1,y,y+11.6,.02,.12);
      // the ledges that run round the corners
      kit.material='white'; for(const k of [13,14,15,0,1,2,3,4]) { const g=side(k); for(const h of [levels[1]-.55,levels[2]-.55]) g.block(0,g.l,h,h+.06,0,.03); g.slab(0,g.l,y+11.35,y+11.6,-.05,.25); }
    }}],
  // 2173, nº 74 of Rua António José de Almeida: grey patterned tiles between white strips, a foot of pale slabs.
  [58196674,{floors:[3.4,2.85,2.85,2.4],
    rows:{0:[[roll(2.05,.65,1.6,2.7,.93),roll(5,.68,1.6,2.7,.97),d(7.15,.65,2.7,{glazed:true,colour:'dark',raisedEntry:true}),roll(9.1,.7,1.6,2.7,.97),roll(11.8,.72,1.6,2.7,.97)],
      ...[0,1,2].map(i=>grey.map((u,j)=>roll(u,.68,.08,2.1,[.97,.95,.95,.97,.55,.5,.97,.6,.5,.4,.97,.97][i*4+j],{frame:'wine'})))]},
    look:{wall:'limeGrey',band:'white',wide:0},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0); kit.material='white'; f.block(0,f.l,y+2.85,y+3.4,0,.04); f.block(0,f.l,y+11.1,y+11.45,0,.3);
      for(const u of grey) { for(const i of [1,2]) f.block(u-.72,u+.72,levels[i]+2.1,levels[i+1]+.08,0,.04); }
      kit.material='iron'; for(const u of grey) for(const i of [1,2,3]) bars(kit,f,u-.8,u+.8,levels[i]+.06,levels[i]+.95,.16,.13,detail);
      kit.material='stone'; for(const [a,b,t] of [[0,1.35,2.85],[2.75,4.27,2.85],[5.73,6.45,2.85],[7.85,8.35,2.85],[9.85,11.03,2.85],[12.57,f.l,2.85],[1.35,2.75,1.55],[4.27,5.73,1.55],[8.35,9.85,1.55],[11.03,12.57,1.55]] as const) f.block(a,b,y-.9,y+t,0,.05);
      kit.material='ironWhite'; if(!detail) for(const u of [.02,f.l-.14]) f.block(u,u+.12,y-.5,y+11.1,.04,.16);
    }}],
  // 4757, nº 11: stone ground floor with two green shop fronts, white above, two long balconies with iron hearts; the garden wall runs on down the lane.
  [837832365,{floors:[2.5,2.9,2.7],
    rows:{0:[[d(1.6,1.1,2,{glazed:true,colour:'doorGreen',grid:[3,1]}),d(4.95,1.1,2,{glazed:true,colour:'doorGreen',grid:[3,1]}),d(6.83,.34,1.55,{colour:'ironGreen'})],
      [roll(1.65,.47,.05,2,.95),roll(4.95,.47,.05,2,.9),roll(6.92,.3,.9,2,.97)],[roll(1.65,.47,.05,2.1,.9),pane(4.95,.47,.05,2.1,[2,1],{frame:'doorGreen'}),roll(6.92,.3,.95,2.1,.97)]],
      // the back: the common rule put one more window behind the house next door
      2:[[],[w(5.61,.5,.91,2.1,{pane:'shutter'})],[w(5.61,.5,.91,2.1)]]},
    look:{wall:'white',band:'stoneOld',wide:.16},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='stoneOld'; for(const [a,b] of [[0,.48],[2.72,3.83],[6.17,6.45],[7.25,f.l]]) f.block(a,b,y-.9,y+2.05,0,.05); for(const [a,b,t] of [[0,.5,2.02],[.5,2.7,2.24],[2.7,6.45,2.02],[7.25,f.l,2.02]]) f.block(a,b,y+t,y+2.3,0,.06);
      kit.material='doorGreen';
      for(const [a,b] of [[0,.3],[6.35,f.l]]) for(const [p,q] of a ? [[levels[1]-.2,levels[1]+.88],[levels[1]+2.02,levels[2]+.93],[levels[2]+2.12,y+8]] : [[levels[1]-.2,y+8]]) f.block(a,b,p,q,0,.04);
      f.block(0,f.l,levels[2]-.35,levels[2]-.2,0,.06);
      for(const l of [1,2]) {
        const b=levels[l]; kit.material='limeAsh'; f.block(-.05,6.4,b-.2,b-.02,0,1.1); f.slab(-.05,6.4,b+.02,b+.14,.98,1.1);
        kit.material='doorGreen'; bars(kit,f,-.02,6.37,b+.14,b+.98,1.06,.5,2); if(!detail) for(let u=.02;u<6.35;u+=.53) { f.block(u-.02,u+.02,b+.14,b+.96,1.02,1.06); for(const s of [.13,.26,.4]) f.block(u+s-.012,u+s+.012,b+(s===.26 ? .14 : .3),b+(s===.26 ? .55 : .86),1.03,1.05); }
      }
      // the wall of the garden, with its panels of balusters
      kit.material='white'; for(const [a,b,t] of [[f.l,12.1,3.2],[12.1,16.35,2.75]]) { f.slab(a,b,y-3.2,y+t,-.3,0); f.slab(a,b,y+t+.55,y+t+.7,-.34,.04); for(let u=a;u<b-.3;u+=1.95) f.slab(u,Math.min(b,u+.75),y+t,y+t+.55,-.28,-.02); if(!detail) for(let u=a+.85;u<b;u+=1.95) for(let v=0;v<1.05;v+=.22) if(u+v<b-.1) f.slab(u+v,u+v+.1,y+t,y+t+.55,-.22,-.08); }
    }}],
  // 5132: three garages in a row, green doors between rough piers.
  [754872450,{floors:[2.45],rows:{0:[[d(2.5,1,1.85,{colour:'doorGreen',blind:true}),d(5.35,1.02,1.85,{colour:'doorGreen',blind:true}),d(8.7,1.5,1.85,{colour:'doorGreen',blind:true})]]},look:{wall:'limeAsh',band:'limeAsh',wide:0},
    draw:({kit,side,y})=>{ const f=side(0); kit.material='stone'; f.block(0,f.l,y+2.12,y+2.4,0,.18); }}],
  // 3773, the yellow house behind its garden wall: one tall storey, a lit loft, white corner strips.
  [2138085395,{floors:[4.9,1.4],
    rows:{0:[[pane(1.25,.46,2.7,4.75,[2,3],{frame:'white'}),d(5.85,.36,4.75,{glazed:true,colour:'white',raisedEntry:true,y0:2.4}),pane(8.75,.46,2.7,4.75,[2,3],{frame:'white'})],[pane(4.3,.4,.1,.65,[2,1],{frame:'white'})]]},
    look:{wall:'yellow',band:'limeCream',wide:.1},
    draw:({kit,side,y,detail})=>{ const f=side(0); kit.material='white'; f.block(0,.35,y-.4,y+6,0,.05); f.block(f.l-.35,f.l,y-.4,y+6,0,.05); f.block(0,f.l,y+5.6,y+6.05,0,.12); kit.material='limeCream'; f.block(.35,f.l-.35,y+4.8,y+4.9,0,.03); sideStairs(kit,f,5.85,.55,y,2.4,1.25); greyWall(kit,detail); }}],
  // 4590: a blank wall to the lane with three slits.
  [1580241086,{floors:[4.5],rows:{2:[[]],5:[[]]},look:{wall:'white',band:'white',wide:0},
    draw:({kit,side,y})=>{ const f=side(5), m=f.l*.66; kit.material='dark'; for(const s of [-.22,0,.22]) f.block(m+s-.05,m+s+.05,y+1.7,y+2.8,0,.01); for(const u of [.2,.38,.5]) f.block(f.l*u-.1,f.l*u+.1,y+3,y+3.15,0,.01); }}],
  // 5833: the gable end at the mouth of the lane is a blank white wall.
  [799228548,{floors:[4.5],rows:{0:[[]]},look:{wall:'white',band:'white',wide:0},draw:()=>{}}],
]);

type Roof={ was:number; floors:number; floor?:number; eaves:number; ridge:number; slopes:readonly (readonly [number,number,number])[]; groups:number[][]; finish?:CompoundRoof['finish']; ring?:(o:readonly P[])=>P[];
  caps?:(o:readonly P[])=>NonNullable<CompoundRoof['caps']> };
const stack=(o:readonly P[],u:number,v:number,top:number,half=.35)=>({plane:[0,0,top] as [number,number,number],chimney:true,ring:box(o,u-half,u+half,v-.35,v+.35)});
/** Corners given in metres along the first wall and inwards. */
const laid=(points:readonly (readonly [number,number])[])=>(o:readonly P[]):P[]=>points.map(([u,v])=>box(o,u,u+1,v,v+1)[0]);
/** The laser finds the three villas 1.2 m farther from the lane than the old outline has them. */
const back=(o:readonly P[]):P[]=>{ const [a,b]=[box(o,0,1,0,1)[0],box(o,0,1,1.2,2)[0]]; return o.map(p=>[p[0]+b[0]-a[0],p[1]+b[1]-a[1]]); };
const roofs=new Map<number,Roof>([
  [828133057,{was:109.01,floor:110.6,floors:8,eaves:133.9,ridge:135.85,finish:'gravel',slopes:[[0,.3,133.75],[0,-.3,138],[.28,0,134.35],[-.28,0,147.85]],groups:[[0,1,2,3]],
    ring:laid([[6.2,4.3],[54.1,4.3],[54.1,7.2],[56.5,7.2],[56.5,17],[54.1,17],[54.1,18.4],[6.2,18.4],[6.2,17],[4.1,17],[4.1,7.2],[6.2,7.2]])}],
  [838475416,{was:110.67,floors:3,eaves:121.3,ridge:125,ring:back,slopes:[[0,.58,120.9],[0,-.57,129.7],[.62,0,121.1],[-.6,0,130.7]],groups:[[0,1,2,3]],caps:o=>[stack(o,7.5,12.9,125.9,.8)]}],
  [78457780,{was:110.67,floors:3,eaves:121.3,ridge:124.3,ring:back,slopes:[[0,.52,121],[0,-.5,127.7],[.5,0,121.6],[-.53,0,129.1]],groups:[[0,1,2,3]],caps:o=>[stack(o,.2,4.8,125.4,.6)]}],
  [569671954,{was:109.62,floors:3,eaves:121.2,ridge:124.7,slopes:[[0,.5,120.9],[0,-.53,129.2],[.48,0,122.5],[-.48,0,128.2]],groups:[[0,1,2,3]],caps:o=>[stack(o,-1.3,8.9,125.3,.5),stack(o,7.7,8.3,126)],
    ring:o=>{ const t=back(o); return [...laid([[1.8,0],[14,0],[14.9,.55],[15.5,1.6],[15.8,3.3]])(t),...t.slice(3),...laid([[-.35,2.2],[.05,1],[.8,.25]])(t)]; }}],
  [837832365,{was:106.01,floors:3,eaves:114.1,ridge:115.9,slopes:[[0,.37,114.15],[0,-.42,118.1]],groups:[[0,1]]}],
  [2138085395,{was:108.61,floors:2,eaves:114.7,ridge:117,slopes:[[0,.42,114.7],[0,-.45,119.75]],groups:[[0,1]],caps:o=>[stack(o,2.5,.9,118.3,.28),stack(o,8.6,1.4,117.9,.42)]}],
  [1028324986,{was:108.42,floors:1,eaves:112.2,ridge:112.3,finish:'slate',slopes:[[0,-.19,112.35]],groups:[[0]]}],
  [754872450,{was:105.39,floors:1,eaves:107.85,ridge:107.85,finish:'gravel',slopes:[[0,0,107.85]],groups:[[0]]}],
  [799228548,{was:103.95,floors:1,eaves:108.4,ridge:109.55,slopes:[[.26,0,108.35],[-.3,0,110.85]],groups:[[0,1]]}],
  [1580241086,{was:109.62,floors:1,eaves:114.1,ridge:116.2,slopes:[[.42,0,113.95],[-.5,0,118.8]],groups:[[0,1]],caps:o=>[stack(o,6.9,4.5,117.6)],
    ring:laid([[0,0],[9.5,0],[9.5,8],[5.9,8],[5.9,10.35],[3.1,10.3]])}],
  // 8153, a low roof in the sunken yard; 8339 and 7926, the flat parts behind 4757 and in its garden.
  [1335094043,{was:110.53,floor:108.4,floors:1,eaves:110.7,ridge:110.7,finish:'gravel',slopes:[[0,0,110.7]],groups:[[0]]}],
  [1141700984,{was:107.93,floors:2,eaves:113.55,ridge:113.55,finish:'gravel',slopes:[[0,0,113.55]],groups:[[0]]}],
  [365344981,{was:104.9,floors:2,eaves:110.35,ridge:110.35,finish:'gravel',slopes:[[0,0,110.35]],groups:[[0]]}],
  [766470777,{was:108.58,floors:1,eaves:111.2,ridge:111.6,slopes:[[0,-.15,111.6]],groups:[[0]]}],
  [1440630769,{was:93.39,floors:1,eaves:96.5,ridge:97.4,slopes:[[0,.14,96.5]],groups:[[0]]}],
]);

/** Whether the walls already stand where the laser has them: some callers ask with the outline of the record. */
const moved=(h:House,r:Roof)=>{ const o=h.outline!, villa=({838475416:-495.4,78457780:-500.6} as Record<number,number>)[h.seed]; return !r.ring || (villa ? Math.abs(o[0][1]-villa)>.5 : o.length>=({828133057:12,569671954:15,1580241086:6} as Record<number,number>)[h.seed]); };
/** Floors of the houses whose roof stood right and only the front is written here. */
const frontOnly:Record<number,number>={58196674:102.07};
export const nova551Seeds=[...fronts.keys()];
export const nova551Roofs=[...roofs.keys()];
export const nova551House=(h:House):House=>{
  const r=roofs.get(h.seed), o=h.outline;
  if(!r || !o || h.front || !onFloor(h,r.was)) return h;
  const ring=r.ring && !moved(h,r) ? r.ring(o) : [...o];
  return {...h,outline:ring,floors:r.floors,...(r.floor ? {floor:r.floor} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes:planes(ring,r.slopes),groups:r.groups,finish:r.finish,caps:r.caps?.(ring)}}};
};
/** The front of 4757 with its shop panels at the height of the ground before it. */
const shopFront=(h:House,f:Front):Front=>{
  const at=(k:number)=>{ const v=h.land?.[k]; return typeof v==='number' ? v : v?.[0] ?? 0; };
  return {...f,draw:x=>{ f.draw?.(x); shopPanels(x.kit,x.side(0),x.y,[at(0),at(1)]); }};
};
export const nova551=(h:House,look:Look):Look=>{
  const r=roofs.get(h.seed), f=h.seed===837832365 ? shopFront(h,fronts.get(h.seed)!) : fronts.get(h.seed);
  // The front goes with the walls and the roof: where the floor has left the one written down, all three keep the common rule.
  if(!onFloor(h,r?.was ?? frontOnly[h.seed]) && !(r?.floor!==undefined && onFloor(h,r.floor))) return look;
  return f && h.outline ? dress(r?.ring && !moved(h,r) ? {...h,outline:r.ring(h.outline)} : h,look,{...f,follow:true}) : look;
};

/** The yard of 121 over the lane: a white wall with barred cellar lights, a low parapet broken by the steps. */
export const isTerrace551=(h:House,year:number)=>year===2026 && h.seed===828133057 && h.outline?.length===12;
export function terrace551(kit:Kit,h:House,detail:number) {
  const o=h.outline!, l=Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1]), a=[(o[1][0]-o[0][0])/l,(o[1][1]-o[0][1])/l], n=[a[1],-a[0]], y=h.floor;
  const at=(u:number,v:number,t:number)=>new Vector3(o[0][0]+a[0]*(u-6.2)+n[0]*(v-4.3),y+t,o[0][1]+a[1]*(u-6.2)+n[1]*(v-4.3));
  const slab=(u0:number,u1:number,v0:number,v1:number,y0:number,y1:number)=>{
    const c=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>[at(u,v,y0),at(u,v,y1)]);
    for(let i=0;i<4;i++) { const [p,q]=c[i], [r,s]=c[(i+1)%4]; kit.quad(p,r,s,q); } kit.quad(c[0][1],c[1][1],c[2][1],c[3][1]);
  };
  kit.material='paving'; slab(.3,53,.3,4.3,-4.5,0); slab(.3,6.2,4.3,22,-4.5,0);
  kit.material='white'; slab(0,31.6,0,.3,-4.5,.38); slab(33,53,0,.3,-4.5,.38); slab(31.6,33,0,.3,-4.5,0); slab(0,.3,.3,22,-4.5,.38); slab(0,6.2,22,22.3,-4.5,.38);
  for(const [p,q] of [[4.3,6.4],[7.5,9.5],[11.8,13.8]]) {
    kit.material='glass'; kit.quad(at(p,-.02,-1.4),at(q,-.02,-1.4),at(q,-.02,-.7),at(p,-.02,-.7));
    kit.material='ironWhite'; if(!detail) { for(let u=p;u<=q;u+=.3) slab(u-.015,u+.015,-.07,-.04,-1.42,-.68); for(const t of [-1.4,-1.05,-.72]) slab(p,q,-.07,-.04,t,t+.03); }
  }
}
