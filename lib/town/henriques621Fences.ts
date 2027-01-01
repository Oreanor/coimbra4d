import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// Garden walls, gates and steps along the west side of Avenida Dom Afonso Henriques, 2026. Everything stands in one frame:
// `s` metres north along the row from the joint of 518 and 1341, `t` metres from their fronts towards the avenue.
// Posts by rays from two panoramas each; the face of the walls comes out at t 4.2 along the whole row, give or take 0.3 m.
const ORIGIN:P=[884,165.3], E:P=[.3424,-.9396], N:P=[.9396,.3424], FACE=4.2;
export const spot=(s:number,t:number):P=>[ORIGIN[0]+E[0]*s+N[0]*t,ORIGIN[1]+E[1]*s+N[1]*t];
const UP=new Vector3(0,1,0), DOWN=new Vector3(0,-1,0);

/** A closed bar between two points of the plan: its foot and its head may climb from `a` to `b`, `half` metres to each side. */
export const bar=(kit:MeshKit,a:P,b:P,foot:readonly [number,number],head:readonly [number,number],half:number)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, on=new Vector3((b[0]-a[0])/l,0,(b[1]-a[1])/l), side=new Vector3(-on.z,0,on.x), v=(p:P,y:number,d:number)=>new Vector3(p[0]+side.x*d,y,p[1]+side.z*d);
  kit.quad(v(a,foot[0],half),v(b,foot[1],half),v(b,head[1],half),v(a,head[0],half),side); kit.quad(v(a,foot[0],-half),v(b,foot[1],-half),v(b,head[1],-half),v(a,head[0],-half),side.clone().negate());
  kit.quad(v(a,head[0],half),v(b,head[1],half),v(b,head[1],-half),v(a,head[0],-half),UP); kit.quad(v(a,foot[0],half),v(b,foot[1],half),v(b,foot[1],-half),v(a,foot[0],-half),DOWN);
  kit.quad(v(a,foot[0],half),v(a,foot[0],-half),v(a,head[0],-half),v(a,head[0],half),on.clone().negate()); kit.quad(v(b,foot[1],half),v(b,foot[1],-half),v(b,head[1],-half),v(b,head[1],half),on);
};
/** A box in the frame of the row. */
export const box=(kit:MeshKit,s0:number,s1:number,t0:number,t1:number,y0:number,y1:number)=>bar(kit,spot(s0,(t0+t1)/2),spot(s1,(t0+t1)/2),[y0,y0],[y1,y1],(t1-t0)/2);
/** A strip that climbs away from the avenue, or along it. */
export const ramp=(kit:MeshKit,a:readonly [number,number],b:readonly [number,number],foot:readonly [number,number],head:readonly [number,number],half:number)=>bar(kit,spot(...a),spot(...b),foot,head,half);
/** A tiled plane given by its four corners, drawn from both sides. */
export const cover=(kit:MeshKit,p:readonly (readonly [number,number,number])[],mat='tile')=>{ const c=p.map(([s,t,y])=>{ const [x,z]=spot(s,t); return new Vector3(x,y,z); }); kit.material=mat; kit.quad(c[0],c[1],c[2],c[3],UP); kit.quad(c[0],c[1],c[2],c[3],DOWN); };

const wall=(kit:MeshKit,s0:number,s1:number,top:readonly [number,number],mat:string,cap:string,more=0)=>{ const t=FACE-.13; kit.material=mat; bar(kit,spot(s0,t),spot(s1,t),[top[0]-1.7,top[1]-1.7],[top[0]-.1,top[1]-.1],.13); kit.material=cap; bar(kit,spot(s0,t),spot(s1,t),[top[0]-.1,top[1]-.1],[top[0]+more,top[1]+more],.17); };
const post=(kit:MeshKit,s:number,half:number,top:number,mat:string,cap=mat)=>{ kit.material=mat; box(kit,s-half,s+half,FACE-.13-half,FACE-.13+half,top-2.9,top-.1); kit.material=cap; box(kit,s-half-.05,s+half+.05,FACE-.18-half,FACE-.08+half,top-.1,top); };
const hedge=(kit:MeshKit,s0:number,s1:number,y0:number,y1:number)=>{ kit.material='hedge'; box(kit,s0,s1,FACE-.95,FACE-.3,y0,y1); };
/** Crossed rods between two rails, as the long fence of 518 and 7087 has them. */
const lattice=(kit:MeshKit,s0:number,s1:number,y0:number,y1:number,detail:number,mat:string)=>{ const t=FACE-.13; kit.material=mat;
  for(const y of [y0+.06,y1-.1]) box(kit,s0,s1,t-.015,t+.015,y,y+.03); if(detail>1) return;
  const n=Math.max(1,Math.round((s1-s0)/(detail ? .8 : .4))), w=(s1-s0)/n; for(let i=0;i<n;i++) { const a=s0+i*w; if(!detail) for(const [p,q] of [[a,a+w],[a+w,a]]) { ramp(kit,[p,t],[q,t],[y0+.06,y1-.1],[y0+.09,y1-.07],.008); } box(kit,a-.01,a+.01,t-.01,t+.01,y0,y1); } };
/** Leaves of iron: bars over a closed foot, `shut` metres of it. */
const gate=(kit:MeshKit,s0:number,s1:number,y0:number,y1:number,detail:number,mat:string,shut:number,leaves=1,flat=false)=>{ const t=FACE-.13;
  for(let i=0;i<leaves;i++) { const a=s0+(s1-s0)*i/leaves+.02, b=s0+(s1-s0)*(i+1)/leaves-.02; kit.material=mat; for(const s of [a,b-.05]) box(kit,s,s+.05,t-.025,t+.025,y0,y1); box(kit,a,b,t-.02,t+.02,y1-.05,y1); if(shut>0) box(kit,a,b,t-.015,t+.015,y0+.04,y0+shut);
    if(detail || y0+shut>y1-.2) continue; const from=y0+shut; if(flat) for(let y=from+.16;y<y1-.08;y+=.19) box(kit,a,b,t-.015,t+.015,y,y+.05); else for(let s=a+.14;s<b-.06;s+=.13) box(kit,s-.01,s+.01,t-.01,t+.01,from,y1); } };

/** The pavement goes on to the foot of the garden walls: heights of the land every six metres of the row, lifted as the avenue is. */
const LAND=[112.33,112.45,112.48,112.34,112.33,112.46,112.5,112.49,112.6,112.64,112.61,112.64,112.86,113.02,113.17,113.42,113.45,113.4,113.41,113.58,113.7,113.57,113.64,113.79,113.8];
export const pave=(kit:MeshKit,s0:number,s1:number,detail:number)=>{ const at=(s:number)=>{ const k=Math.min(LAND.length-1.001,Math.max(0,(s+64)/6)), i=Math.floor(k); return LAND[i]+(LAND[i+1]-LAND[i])*(k-i)+[.215,.345,.35][detail]; }, n=Math.ceil((s1-s0)/3); kit.material='marble';
  for(let i=0;i<n;i++) { const a=s0+(s1-s0)*i/n, b=s0+(s1-s0)*(i+1)/n; bar(kit,spot(a,(FACE+5.5)/2-.05),spot(b,(FACE+5.5)/2-.05),[at(a)-.5,at(b)-.5],[at(a),at(b)],(5.5-FACE)/2+.05); } };
const STONE='limeGrey', WHITE='ironWhite';
/** Before 2075 and the garage 7087. */
export const fence2075=(kit:MeshKit,detail:number)=>{
  wall(kit,-61.4,-53.95,[113.55,113.55],STONE,STONE); hedge(kit,-61.3,-54,113.2,114.95);
  for(const s of [-61.4,-53.75,-51.35,-49.6,-48.15]) post(kit,s,.2,114.55,STONE);
  gate(kit,-53.55,-51.55,112.35,114.25,detail,'iron',.75,2,true); wall(kit,-51.15,-49.8,[113.4,113.4],STONE,STONE); for(const y of [113.75,114.1]) { kit.material='iron'; box(kit,-51.15,-49.8,FACE-.16,FACE-.1,y,y+.05); }
  gate(kit,-49.4,-48.35,112.35,114.25,detail,'iron',.75,1,true);
  post(kit,-47.7,.24,115.15,'limeSand'); gate(kit,-47.45,-43.28,112.35,115.05,detail,WHITE,1,2); post(kit,-43.02,.24,115.15,'limeSand');
};
/** The long wall of 518 with its clipped hedge; the porch of the house stands in the line. */
export const fence518=(kit:MeshKit,detail:number)=>{
  const run=(a:number,b:number,y:number,green=true)=>{ wall(kit,a,b,[y,y],'limeCream','limeSand'); lattice(kit,a,b,y,y+1.2,detail,WHITE); if(green) hedge(kit,a+.05,b-.05,y-.3,y+1.35); };
  run(-42.78,-38.35,113.8); run(-37.87,-33.2,113.8); run(-32.72,-29.85,113.8); run(-28,-23.62,113.7); run(-23.16,-18.63,113.5); run(-16.03,-10.7,113.25,false); run(-10.2,-4.65,113.25,false);
  for(const [s,y] of [[-38.11,115.12],[-32.96,115.12],[-29.62,115.12],[-28.22,115.12],[-23.4,114.75],[-10.45,114.65],[-4.4,114.88],[-1.55,114.88]] as const) post(kit,s,.23,y,'limeSand');
  gate(kit,-29.38,-28.46,112.5,115.05,detail,WHITE,.9); gate(kit,-4.15,-1.8,112.6,114.8,detail,WHITE,.05,2); wall(kit,-1.3,-.15,[113.25,113.25],'limeCream','limeSand'); lattice(kit,-1.3,-.6,113.25,114.5,detail,WHITE); post(kit,-.4,.2,114.6,'limeSand');
};
/** Green gates between stone posts and a hedge: 1341. */
export const fence1341=(kit:MeshKit,detail:number)=>{
  kit.material=STONE; box(kit,-.05,.55,FACE-.3,FACE,111.7,114.83);
  for(const s of [.95,1.55,2.6,3.45,10.52,11.45,13.1,14,16.95]) post(kit,s,.19,114.95,'limeFaint');
  wall(kit,3.65,10.33,[113.8,113.85],'limeFaint','limeFaint'); hedge(kit,3.7,10.3,113.5,115.1); wall(kit,10.7,11.25,[113.85,113.85],'limeFaint','limeFaint'); hedge(kit,10.72,11.25,113.6,115); wall(kit,13.28,13.82,[113.9,113.9],'limeFaint','limeFaint');
  gate(kit,1.75,2.4,112.65,114.85,detail,'doorGreen',1); gate(kit,11.65,12.9,112.95,114.9,detail,'doorGreen',.95,2); gate(kit,14.2,16.75,113,114.9,detail,'doorGreen',1.88,4);
  if(!detail) { kit.material='ironGreen'; for(let i=0;i<4;i++) for(const y of [113.15,113.75,114.35]) box(kit,14.3+i*.64,14.74+i*.64,FACE-.12,FACE-.1,y,y+.42); }
};
/** Iron spikes on a low wall: 2580. */
export const fence2580=(kit:MeshKit,detail:number)=>{
  const run=(a:number,b:number,y0:number,y1:number,hed=false)=>{ wall(kit,a,b,[y0,y1],'limeGrey','limeSmoke'); gate(kit,a,b,(y0+y1)/2-.02,(y0+y1)/2+.95,detail,'iron',0); if(hed) hedge(kit,a+.05,b-.05,y0-.3,y0+1.2); };
  run(17.15,22.4,113.95,114.05,true); run(24.1,26.85,114.08,114.1); run(27.25,30.05,114.1,114.12); run(32,35.5,114.1,114.12);
  for(const s of [22.58,23.9,27.05,30.25,31.75]) post(kit,s,.2,115.05,'limeSmoke');
  gate(kit,22.78,23.7,113.3,114.95,detail,'iron',.6); gate(kit,30.45,31.55,113.45,115,detail,'iron',.6);
};
/** White piers, black gates and a pink rail of posts: 2635. */
export const fence2635=(kit:MeshKit,detail:number)=>{
  const PINK='limeBlush', pier=(s:number)=>post(kit,s,.24,115.25,'white',PINK);
  for(const s of [35.85,42.42,47.1,51.75,56.1,57.95]) pier(s); post(kit,59.3,.2,115.2,'white');
  gate(kit,36.15,38.75,113.35,115.1,detail,'iron',.75,2,true); kit.material='white'; box(kit,38.8,41.15,FACE-.3,FACE,112,115.15); kit.material=PINK; box(kit,38.75,41.2,FACE-.36,FACE+.06,115.15,115.27);
  gate(kit,41.2,42.15,113.35,115.1,detail,'iron',.75,1,true); gate(kit,56.4,57.7,113.65,115.1,detail,'iron',.6,1,true);
  for(const [a,b] of [[42.67,46.85],[47.35,51.5],[52,55.85],[58.2,59.1]]) { wall(kit,a,b,[114.45,114.45],'white',PINK,.06); kit.material=PINK; box(kit,a,b,FACE-.25,FACE,114.98,115.12);
    if(detail>1) { box(kit,a,b,FACE-.15,FACE-.1,114.5,114.98); continue; } const n=Math.round((b-a)/(detail ? .8 : .42)); for(let i=0;i<=n;i++) { const s=a+.1+(b-a-.2)*i/n; box(kit,s-.09,s+.09,FACE-.2,FACE-.05,114.5,114.98); } }
};
/** Yellow posts with blue green caps, a violet foot and red gates: 2177. */
export const fence2177=(kit:MeshKit,detail:number)=>{
  const Y='limeLemon', CAP='bridgeTeal', RED='limeCrimson';
  for(const s of [59.95,61.15,63.55,73.45,75.25]) post(kit,s,.25,115.72,Y,CAP);
  gate(kit,60.22,60.88,113.65,115.45,detail,RED,.9,1,true); gate(kit,61.42,62.4,113.65,115.45,detail,RED,.9,1,true); gate(kit,73.72,74.98,113.85,115.45,detail,RED,.9,2,true);
  for(const [a,b] of [[62.45,63.3],[63.8,73.2]]) { wall(kit,a,b,[114.5,114.5],'limeHeather',CAP); kit.material=Y; for(const y of [114.88,115.33]) box(kit,a,b,FACE-.2,FACE-.08,y,y+.13); const n=Math.max(1,Math.round((b-a)/1.55)); for(let i=0;i<=n;i++) { const s=a+.06+(b-a-.12)*i/n; box(kit,s-.06,s+.06,FACE-.2,FACE-.08,114.5,115.46); } }
};
