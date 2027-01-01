import type { P } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { bar } from './henriques621Fences.ts';

// What stands between the houses of Rua do Alto da Conchada, 2026, ticket 582: garden walls, wickets, steps, the garage nº 22A.
// By rays from the Street View of September 2026 onto the line of the fronts, give or take 0.3 m. Absolute heights.
type Ends = readonly [number,number];
/** Metres along a line on the street and `v` into the plots behind it (the east side: -1). */
const along=(a:P,b:P,turn:1|-1)=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l], n:P=[e[1]*turn,-e[0]*turn]; return {l,at:(u:number,v=0):P=>[a[0]+e[0]*u+n[0]*v,a[1]+e[1]*u+n[1]*v]}; };
type Line = ReturnType<typeof along>;
/** A box between two points of the line, `v0` to `v1` deep, its foot and head level or climbing. */
const box=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,foot:number|Ends,head:number|Ends,mat:string)=>{ const m=(v0+v1)/2, y=(k:number|Ends):Ends=>typeof k==='number' ? [k,k] : k; kit.material=mat; bar(kit,s.at(u0,m),s.at(u1,m),y(foot),y(head),(v1-v0)/2); };
/** The same run back from the street. */
const side=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,foot:Ends,head:Ends,mat:string)=>{ const m=(u0+u1)/2; kit.material=mat; bar(kit,s.at(m,v0),s.at(m,v1),foot,head,(u1-u0)/2); };
const post=(kit:MeshKit,s:Line,u:number,foot:number,head:number,mat:string,cap=mat,half=.14,v=.05)=>{ box(kit,s,u-half,u+half,v-half,v+half,foot-.5,head-.1,mat); box(kit,s,u-half-.05,u+half+.05,v-half-.05,v+half+.05,head-.1,head,cap); };
/** Uprights between two rails; `curls` adds short cross pieces that stand for the scrolls. */
const rail=(kit:MeshKit,a:P,b:P,low:Ends,high:Ends,detail:number,mat:string,step=.13,curls=false)=>{ kit.material=mat; for(const y of [low,[high[0]-.05,high[1]-.05]] as Ends[]) bar(kit,a,b,y,[y[0]+.04,y[1]+.04],.015); if(detail>1) return;
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(l/(detail ? step*4 : step))), p=(k:number):P=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k], y=(e:Ends,k:number)=>e[0]+(e[1]-e[0])*k;
  for(let i=0;i<=n;i++) { const q=p(i/n), lo=y(low,i/n), hi=y(high,i/n); bar(kit,q,[q[0]+.02,q[1]],[lo,lo],[hi,hi],.01); if(curls && !detail && i<n) for(const k of [.3,.7]) { const h=lo+(hi-lo)*k; bar(kit,q,p((i+1)/n),[h,h+(i%2 ? .09 : -.09)],[h+.025,h+(i%2 ? .115 : -.065)],.008); } } };
/** A gate with a closed foot and, if asked, a bow over its head. */
const gate=(kit:MeshKit,s:Line,u0:number,u1:number,foot:number,shut:number,head:number,detail:number,mat:string,{leaves=1,arch=0,curls=false,v=.05}:{leaves?:number;arch?:number;curls?:boolean;v?:number}={})=>{
  for(let i=0;i<leaves;i++) { const a=u0+(u1-u0)*(i+.02)/leaves, b=u0+(u1-u0)*(i+.98)/leaves; if(shut>foot+.05) box(kit,s,a,b,v-.015,v+.015,foot+.05,shut,mat); if(shut<head-.1) rail(kit,s.at(a,v),s.at(b,v),[Math.max(foot+.05,shut),Math.max(foot+.05,shut)],[head,head],detail,mat,.13,curls); }
  if(arch) { const n=detail ? 4 : 10, h=(k:number)=>head+arch*Math.sin(Math.PI*k); for(let i=0;i<n;i++) { const p=i/n, q=(i+1)/n; kit.material=mat; bar(kit,s.at(u0+(u1-u0)*p,v),s.at(u0+(u1-u0)*q,v),[h(p),h(q)],[h(p)+.04,h(q)+.04],.015); } } };
/** Steps that climb away from the street. */
const steps=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,low:number,high:number,mat:string,detail:number)=>{ const n=detail ? 4 : Math.max(2,Math.round((high-low)/.17)); for(let i=0;i<n;i++) box(kit,s,u0,u1,v0+(v1-v0)*i/n,v1,low-.6,low+(high-low)*(i+1)/n,mat); };

const S='limeSand', W='white';
/** 2523 to 4267: a garage under a pierced parapet, an iron gate before the garden steps, the long garage nº 22A, the gate nº 24. */
export const fenceGarage=(kit:MeshKit,detail:number)=>{ const s=along([-329.8,-689.5],[-343.7,-714.2],-1);
  // The garage of 2523 with a terrace over it.
  box(kit,s,0,2.6,.02,4.7,92,95.1,W); box(kit,s,0,2.6,.02,.2,95.1,95.75,W); box(kit,s,-.04,2.64,-.05,.25,95.75,95.87,W); if(!detail) for(let u=.25;u<2.4;u+=.3) box(kit,s,u,u+.14,0,.025,95.3,95.6,'dark');
  box(kit,s,.45,2.5,-.02,.03,92.75,95,'doorCrimson'); if(detail<2) for(let u=.8;u<2.4;u+=.34) box(kit,s,u,u+.03,-.03,-.015,92.75,95,'timberDark');
  box(kit,s,2.6,3.55,0,.2,92.4,94.9,W); box(kit,s,2.55,3.6,-.04,.24,94.9,95,W); gate(kit,s,3.6,4.55,93.1,93.3,94.5,detail,'iron',{curls:true}); steps(kit,s,3.6,4.6,.5,5,93.15,94.9,'concrete',detail); box(kit,s,4.58,5.5,0,.22,92.8,95.1,W);
  box(kit,s,2.7,3.5,.5,4.5,93,95.1,'hedge'); box(kit,s,4.7,5.4,.5,5,93,95.3,'hedge');
  // nº 22A: one wall with a deck behind it. Two sectional doors, an entrance with a light, a beige foot.
  const low=(u:number)=>93.3+(u-5.5)*.057; box(kit,s,5.5,16.72,.1,3.3,92.5,95.2,W); box(kit,s,5.5,26.4,0,.22,[92.6,93.6],96.7,W); box(kit,s,5.46,26.44,-.05,.27,96.7,96.82,W); side(kit,s,5.5,5.7,.2,3.3,[92.6,93.2],[96.7,96.7],W);
  { let at=5.5; for(const [u,h] of [[19.7,1.3],[22.9,.95],[25.3,.38]] as const) { box(kit,s,at,u-h,-.04,.01,[low(at)-.6,low(u-h)-.6],[low(at)+.25,low(u-h)+.25],S); at=u+h; } box(kit,s,at,26.4,-.04,.01,[93.9,93.9],[94.75,94.75],S); }
  for(const [u,h] of [[19.7,1.3],[22.9,.95]] as const) { box(kit,s,u-h,u+h,-.015,.02,low(u)-.1,96,'slateDark'); if(detail<2) for(let y=94.55;y<95.9;y+=.48) box(kit,s,u-h,u+h,-.022,-.01,y,y+.03,'dark'); }
  box(kit,s,24.93,25.68,-.015,.02,94.3,95.95,'slateDark'); box(kit,s,24.97,25.64,-.03,0,95.95,96.2,'limeHoney'); if(!detail) { box(kit,s,23.95,24.3,-.03,0,95.9,96.3,'azulejo'); for(const u of [21.2,21.65]) box(kit,s,u-.15,u+.15,-.02,0,96.2,96.35,'limeSmoke'); }
  box(kit,s,26.2,26.3,-.1,0,94.4,96.6,'iron');
  // nº 24: a barred door in a low wall.
  box(kit,s,26.4,26.6,0,.2,94,96.2,W); box(kit,s,27.45,28.25,0,.2,94,96.2,W); box(kit,s,26.6,27.45,0,.2,95.75,96.2,W); gate(kit,s,26.6,27.45,94.5,94.9,95.75,detail,'iron'); steps(kit,s,26.5,27.9,.6,3.2,94.5,95.6,'concrete',detail); };
/** 2676 to 4524: the taupe wall with white curls, a wicket, the double gate under the porch. */
export const fenceVilla=(kit:MeshKit,detail:number)=>{ const s=along([-326.8,-669.2],[-329.1,-673.3],1), T='limeWarm';
  for(const u of [.2,1.7,2.72]) post(kit,s,u,88.9+u*.17,91.5,S,W,.15); box(kit,s,.35,1.55,0,.2,88.3,90.7,T); box(kit,s,.3,1.6,-.04,.24,90.7,90.8,S); rail(kit,s.at(.35,.1),s.at(1.55,.1),[90.82,90.82],[91.4,91.4],detail,'ironWhite',.13,true);
  gate(kit,s,1.85,2.57,89.2,90.1,91.2,detail,'ironWhite',{arch:.25,curls:true}); steps(kit,s,1.85,2.57,.3,2.6,89.2,90,'concrete',detail);
  // The porch of 4524 over the drive.
  box(kit,s,2.9,3.15,0,.3,88.8,94.9,W); gate(kit,s,3.17,4.66,89.6,89.9,91.8,detail,'iron',{leaves:2,arch:.25,curls:true}); box(kit,s,2.5,4.7,-.3,4.6,94.9,95.2,W); side(kit,s,2.9,3.1,.3,4.6,[89,89.5],[91.6,91.6],W); rail(kit,s.at(2.55,-.25),s.at(4.68,-.25),[95.25,95.25],[96.15,96.15],detail,'ironWhite',.14); rail(kit,s.at(2.55,-.25),s.at(2.55,4.5),[95.25,95.25],[96.15,96.15],detail,'ironWhite',.14);
  box(kit,s,3.15,4.7,0,.2,94,94.9,'limeDamask'); box(kit,s,4.6,4.68,.2,4.6,89,94.9,W); for(const v of [2.3,4.4]) box(kit,s,2.9,3.1,v-.1,v+.1,91.6,94.9,W); steps(kit,s,3.15,4.65,1.6,5.6,89.6,91.6,'concrete',detail);
  // The garden wall round the bend: taupe, stone posts, white curls on top.
  const path:[number,number,number,boolean][]=[[-321.75,-660.1,88,true],[-321.5,-658.2,87.55,true],[-320.9,-655.6,86.95,false],[-319.4,-653.4,86.72,false],[-318.2,-651.2,86.5,true],[-317.3,-648.8,86.2,false],[-318,-647.7,86.1,true],[-320,-647.6,86.15,false],[-323,-648.9,86.3,true],[-326,-650.2,86.5,false],[-327.9,-651,86.6,true]]; // the height is that of the coping
  for(const [i,[x,z,y,stands]] of path.entries()) { const next=path[i+1], l=along([x,z],next ? [next[0],next[1]] : [x+1,z],1); if(stands) { box(kit,l,-.17,.17,-.17,.17,y-1.5,y+.8,S); box(kit,l,-.22,.22,-.22,.22,y+.8,y+.9,W); } if(!next) break;
    const r=next[2]; box(kit,l,0,l.l,-.12,.12,[y-1.6,r-1.6],[y-.07,r-.07],T); box(kit,l,0,l.l,-.16,.16,[y-.07,r-.07],[y,r],S); rail(kit,l.at(.05),l.at(l.l-.05),[y+.06,r+.06],[y+.7,r+.7],detail,'ironWhite',.14,true); } };
/** The stairs at an end of the long house. `at` turns metres from its wall into metres along the street. Stone steps climb from the gate under
 * the deck to the landing of the first flat; a white flight on the outer side comes back up to the deck, another along the wall goes on to the door above. */
const stairs=(kit:MeshKit,s:Line,at:(d:number)=>number,ground:number,deck:number,detail:number)=>{ const LAND=97.7, TOP=101.35, W='white', R='ironWhite';
  const put=(d0:number,d1:number,v0:number,v1:number,foot:number,head:number,mat=W)=>{ const a=at(d0), b=at(d1); box(kit,s,Math.min(a,b),Math.max(a,b),v0,v1,foot,head,mat); };
  const flight=(d0:number,d1:number,v0:number,v1:number,y0:number,y1:number)=>{ const a=at(d0), b=at(d1), u0=Math.min(a,b), u1=Math.max(a,b); side(kit,s,u0,u1,v0,v1,[y0-.42,y1-.42],[y0-.1,y1-.1],W); const n=detail ? 3 : Math.max(3,Math.round(Math.abs(y1-y0)/.17)); for(let i=0;i<n;i++) { const k=(y0<y1 ? i+1 : i)/n; put(d0,d1,v0+(v1-v0)*i/n,v0+(v1-v0)*(i+1)/n,y0+(y1-y0)*(i+.5)/n-.3,y0+(y1-y0)*k); } };
  const fence=(d0:number,v0:number,d1:number,v1:number,y0:number,y1:number)=>rail(kit,s.at(at(d0),v0),s.at(at(d1),v1),[y0+.08,y1+.08],[y0+.95,y1+.95],detail,R,.13);
  put(0,2.05,-.1,2.4,deck-.4,deck); put(1.15,2.05,2.4,2.95,deck-.4,deck); put(.05,2,2.2,2.4,deck-.65,deck-.4); for(const v of [-.1,2.2]) put(1.83,2.05,v,v+.2,ground-.8,deck-.4);
  const u0=Math.min(at(.15),at(1.1)), u1=Math.max(at(.15),at(1.1)); steps(kit,s,u0,u1,.8,3.5,ground,LAND,'limeSand',detail); put(0,2.05,3.5,6.1,ground-1.6,LAND);
  flight(1.15,2.05,2.95,4.9,deck,LAND); flight(.03,.95,2.4,4.5,deck,TOP); put(0,1,4.5,6.3,TOP-.28,TOP); for(const v of [4.75,5.95]) { put(0,.75,v,v+.16,TOP-.5,TOP-.28); put(0,.4,v,v+.16,TOP-.72,TOP-.5); }
  fence(.05,-.05,2,-.05,deck,deck); fence(2,-.05,2,2.95,deck,deck); fence(2,2.95,2,4.9,deck,LAND); fence(1.15,2.4,1.15,2.95,deck,deck); fence(1.15,2.95,1.15,4.9,deck,LAND); fence(2,4.9,2,6.05,LAND,LAND); fence(0,6.05,2,6.05,LAND,LAND);
  fence(.93,2.4,.93,4.5,deck,TOP); fence(.97,4.5,.97,6.25,TOP,TOP); fence(0,6.25,.97,6.25,TOP,TOP); };
/** The short gaps of both sides. */
export const fenceGaps=(kit:MeshKit,detail:number)=>{
  { const s=along([-333.7,-682],[-335.1,-684.7],1); box(kit,s,.02,1.55,0,.2,90.6,93.1,W); box(kit,s,0,1.6,-.04,.24,93.1,93.2,W); for(const u of [1.7,2.9]) post(kit,s,u,91.4,93.7,W,W,.13); gate(kit,s,1.85,2.77,91.5,92.3,93.5,detail,'ironWhite',{arch:.3,curls:true}); steps(kit,s,1.85,2.77,.4,3,91.5,92.3,'concrete',detail); }
  { const s=along([-342.8,-697.5],[-344.6,-701.6],1); gate(kit,s,.12,1.05,93.75,94.5,95.4,detail,'ironWhite'); box(kit,s,1.05,3.25,0,.2,93.2,95.55,'limeSmoke'); box(kit,s,1,3.3,-.04,.24,95.55,95.65,S); post(kit,s,1.18,93.7,95.9,W,W,.14); post(kit,s,3.25,94,96.1,'limeSmoke',S,.16); gate(kit,s,3.43,4.42,94,94.5,95.8,detail,'iron',{curls:true}); }
  { const s=along([-323.1,-677.2],[-324.3,-679],-1); box(kit,s,.02,.95,0,.18,89.6,91.4,W); for(const u of [1.03,2.06]) post(kit,s,u,90.3,92.55,W,W,.09); gate(kit,s,1.13,1.97,90.4,91.1,92.3,detail,'sheetGrey'); steps(kit,s,1.1,2,.4,2.6,90.4,91.4,'concrete',detail); }
  { const s=along([-353.7,-717.6],[-354.2,-718],1); gate(kit,s,.02,.62,94.5,95.3,96.5,detail,'frameNavy',{v:.1}); } };
/** 4267 to 3957: open steps beside the house, a tiled post, a closed white gate. */
export const fenceStairs=(kit:MeshKit,detail:number)=>{ const s=along([-350,-726.5],[-352.2,-729],-1); steps(kit,s,.05,1.35,.1,3.9,94.95,97,'concrete',detail); steps(kit,s,.05,1.35,3.9,4.1,97,97,'concrete',2); side(kit,s,1.35,1.5,.3,6.5,[94.5,95],[96.1,98],W); box(kit,s,1.5,1.95,0,.45,94.5,96.75,W); box(kit,s,1.46,1.99,-.04,.49,96.75,96.85,S); box(kit,s,1.56,1.89,.06,.39,96.85,97.25,'hedge');
  gate(kit,s,2,3.15,94.95,96.65,96.7,detail,'ironWhite',{leaves:2}); box(kit,s,3.15,3.3,0,.2,94.5,96.9,W);
  // The balustrade goes on up to a porch on one white post.
  side(kit,s,1.35,1.5,4.1,7,[97,97],[97.9,97.9],'limeTerra'); box(kit,s,1.3,1.5,6.6,6.8,97.9,99.9,W); box(kit,s,.05,1.7,4.6,7,99.9,100.05,W); box(kit,s,.05,1.35,4.1,7,94.5,97,'concrete'); };
/** 3112: a low kerb of stone under the shop, where the pavement falls away. */
export const fenceLow=(kit:MeshKit,detail:number)=>{ const s=along([-308.6,-651],[-303.6,-642.3],-1); if(detail<2) box(kit,s,.1,1.15,-.35,-.02,85,85.42,'limeGrey'); };
/** 4051 to 1295: two gates of rusty sheet in an old wall, boards over stone, the porch of the long house. */
export const fenceYard=(kit:MeshKit,detail:number)=>{ const s=along([-362.4,-732.6],[-371.5,-748.6],1), R='rubbleGrey', sheet=(u0:number,u1:number,y:number,v=0)=>{ box(kit,s,u0,u1,v+.02,v+.06,94.6,y,'sheetRust'); if(!detail) for(let u=u0+.1;u<u1;u+=.2) box(kit,s,u,u+.06,v,v+.025,94.6,y,'rust'); };
  post(kit,s,.3,94.6,96.3,W,W,.18); gate(kit,s,.5,1.75,94.65,95.5,96.1,detail,'ironWhite'); box(kit,s,1.8,2.3,0,.25,94.1,96.75,'concrete'); sheet(2.3,4,96.75); box(kit,s,1.8,4.2,-.03,.27,96.75,97,'concrete');
  // Old rubble to chest height, pale boards over it and one length of sheet, held by a dark post and two of concrete.
  box(kit,s,4,9.6,0,.35,94.1,96.1,R); box(kit,s,9.6,12,0,.35,94.1,97.1,R); for(const [a,b] of [[4.2,6.1],[7.1,9.6]]) { box(kit,s,a,b,.05,.12,96.1,96.72,'limeAsh'); if(!detail) for(const y of [96.3,96.51]) box(kit,s,a,b,.035,.05,y,y+.015,'limeDark'); } box(kit,s,6.1,7.1,.05,.1,96.1,96.72,'sheetRust');
  if(detail<2) for(const [u,m] of [[4.3,'timberWorn'],[6,'limeSmoke'],[7.15,'limeSmoke'],[9.5,'timberWorn']] as const) box(kit,s,u-.07,u+.07,-.04,.04,94.3,96.85,m);
  // The second gate is the front of the shed behind it.
  sheet(12.1,14.8,97.05,-.2); box(kit,s,12,14.9,-.24,.1,97.05,97.3,'concrete'); box(kit,s,14.8,16.3,-.1,.35,94.2,97.5,R); box(kit,s,16.3,16.6,-.05,.4,94.2,98.9,'limeFaint');
  // The porch: a short deck on posts over a white gate, the stairs of the flats behind it.
  for(const u of [16.75,18.25]) post(kit,s,u,94.8,97.1,S,S,.13); gate(kit,s,16.95,18.1,94.85,96,96.95,detail,'ironWhite',{leaves:2}); stairs(kit,s,d=>18.4-d,94.9,99.25,detail); };
/** North end of the long house: the same porch, then a high cream wall. */
export const fenceNorth=(kit:MeshKit,detail:number)=>{ const s=along([-383.8,-770.9],[-388.06,-778.63],1); for(const u of [.25,2.05]) post(kit,s,u,96.2,98.3,S,S,.13); gate(kit,s,.45,1.85,96.25,97.3,98.1,detail,'ironWhite',{leaves:2}); stairs(kit,s,d=>d,96.2,99.35,detail);
  box(kit,s,2.3,7,0,.25,[95.8,96],[98.5,98.5],'limeFaint'); box(kit,s,2.26,7.04,-.04,.29,98.5,98.6,W); };
