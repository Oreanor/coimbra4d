import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import { bar } from './henriques621Fences.ts';
import { axes8481, CORNER8481 } from './misericordia598Rings.ts';

// What stands between the houses of Rua da Misericórdia, 2026, ticket 598: garden walls, gates, the concrete wall on Alto da Conchada.
// By rays from the Street View of September 2026 onto the edge of the pavement, give or take 0.4 m. Absolute heights.
type Ends = readonly [number,number];
/** Metres along a line on the street and `v` into the plots on its left (1) or right (-1). */
const along=(a:P,b:P,turn:1|-1=1)=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l], n:P=[e[1]*turn,-e[0]*turn]; return {l,at:(u:number,v=0):P=>[a[0]+e[0]*u+n[0]*v,a[1]+e[1]*u+n[1]*v]}; };
type Line = ReturnType<typeof along>;
const ends=(y:number|Ends):Ends=>typeof y==='number' ? [y,y] : y;
/** A box between two points of the line, `v0` to `v1` deep, its foot and head level or climbing. */
const box=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,foot:number|Ends,head:number|Ends,mat:string)=>{ const m=(v0+v1)/2; kit.material=mat; bar(kit,s.at(u0,m),s.at(u1,m),ends(foot),ends(head),(v1-v0)/2); };
/** The same run back from the street. */
const side=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,foot:number|Ends,head:number|Ends,mat:string)=>{ const m=(u0+u1)/2; kit.material=mat; bar(kit,s.at(m,v0),s.at(m,v1),ends(foot),ends(head),(u1-u0)/2); };
const post=(kit:MeshKit,s:Line,u0:number,u1:number,foot:number,head:number,mat:string,cap=mat,deep=.3)=>{ box(kit,s,u0,u1,-.02,deep,foot-.5,head-.1,mat); box(kit,s,u0-.04,u1+.04,-.06,deep+.04,head-.1,head,cap); };
/** Uprights between two rails; `curls` adds cross pieces for the scrolls, `spikes` lets every upright rise over the upper rail. */
const rail=(kit:MeshKit,a:P,b:P,low:number|Ends,high:number|Ends,detail:number,mat:string,{step=.14,curls=false,spikes=0}:{step?:number;curls?:boolean;spikes?:number}={})=>{ kit.material=mat; const lo=ends(low), hi=ends(high); for(const y of [lo,[hi[0]-.05,hi[1]-.05]] as Ends[]) bar(kit,a,b,y,[y[0]+.04,y[1]+.04],.015); if(detail>1) return;
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(l/(detail ? step*4 : step))), p=(k:number):P=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k], y=(e:Ends,k:number)=>e[0]+(e[1]-e[0])*k;
  for(let i=0;i<=n;i++) { const q=p(i/n), y0=y(lo,i/n), y1=y(hi,i/n); bar(kit,q,[q[0]+.02,q[1]],[y0,y0],[y1+spikes,y1+spikes],.01); if(curls && !detail && i<n) for(const k of [.3,.7]) { const h=y0+(y1-y0)*k; bar(kit,q,p((i+1)/n),[h,h+(i%2 ? .09 : -.09)],[h+.025,h+(i%2 ? .115 : -.065)],.008); } } };
/** Sheet with ribs, or a plain leaf when `step` is 0. */
const sheet=(kit:MeshKit,s:Line,u0:number,u1:number,foot:number|Ends,head:number|Ends,mat:string,rib:string,detail:number,step=.22,v=.08)=>{ box(kit,s,u0,u1,v-.02,v+.02,foot,head,mat); if(detail || !step) return; const f=ends(foot), h=ends(head); for(let u=u0+step/2;u<u1;u+=step) { const k=(u-u0)/(u1-u0), a=f[0]+(f[1]-f[0])*k, b=h[0]+(h[1]-h[0])*k; box(kit,s,u,u+.04,v-.045,v-.02,a,b,rib); } };
const steps=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,low:number,high:number,mat:string,detail:number)=>{ const n=detail ? 3 : Math.max(2,Math.round((high-low)/.17)); for(let i=0;i<n;i++) box(kit,s,u0,u1,v0+(v1-v0)*i/n,v1,low-.6,low+(high-low)*(i+1)/n,mat); };
/** A hedge: a body with an uneven head, in lengths of a metre and a half. */
const hedge=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,foot:number,head:number)=>{ const n=Math.max(1,Math.round((u1-u0)/1.5)); for(let i=0;i<n;i++) { const w=(k:number)=>head+.28*Math.sin(k*2.3+u0); box(kit,s,u0+(u1-u0)*i/n,u0+(u1-u0)*(i+1)/n,v0+.08*(i%2),v1,foot,[w(i),w(i+1)],i%3 ? 'hedge' : 'lawn'); } };
/** A clipped ball of leaves. */
const crown=(kit:MeshKit,[x,z]:P,y:number,r:number,detail:number)=>{ kit.material='hedge'; const n=detail ? 6 : 10, m=detail ? 3 : 5, ring=(i:number)=>{ const a=-Math.PI/2+Math.PI*i/m, q=r*Math.max(.05,Math.cos(a)); return Array.from({length:n},(_,k)=>new Vector3(x+q*Math.cos(k/n*2*Math.PI),y+r*.85*Math.sin(a),z+q*Math.sin(k/n*2*Math.PI))); }; for(let i=0;i<m;i++) kit.loft(ring(i),ring(i+1),[i===0,i===m-1]); };
/** Two leaves of iron under a bow, closed at the foot by a second row of bars. */
const bowed=(kit:MeshKit,s:Line,u0:number,u1:number,v:number,foot:number,low:number,high:number,detail:number,mat:string)=>{ const n=detail ? 4 : 10, h=(k:number)=>low+(high-low)*Math.sin(Math.PI*k); for(let i=0;i<n;i++) { const a=i/n, b=(i+1)/n; rail(kit,s.at(u0+(u1-u0)*a,v),s.at(u0+(u1-u0)*b,v),foot,[h(a),h(b)],detail,mat,{step:.13,spikes:.1}); } box(kit,s,u0,u1,v-.02,v+.02,foot+(low-foot)*.5,foot+(low-foot)*.5+.05,mat); for(const u of [u0,(u0+u1)/2-.03,u1-.06]) box(kit,s,u,u+.06,v-.03,v+.03,foot,h((u-u0)/(u1-u0)),mat); };

const W='ironWhite', P0='rose', C='concrete', S='limeGrey', SILVER='lead', GREEN='ironGreen', RIB='doorGreen';
/** The west side runs north from 850 m, the east side south from 889 m. */
const west=along([-375.3,-850],[-375.4,-890]), east=along([-368.5,-889],[-368.5,-864]);

/** nº 11: a white wall under silver spikes, its wicket, white sheets on both sides of the yard. */
export const fence5515=(kit:MeshKit,detail:number)=>{ for(const [a,b] of [[28.5,29.6],[31.4,38.9]]) { box(kit,west,a,b,0,.22,93.3,94.92,W); rail(kit,west.at(a,.1),west.at(b,.1),95,95.72,detail,SILVER,{step:.16,curls:true,spikes:.24}); }
  rail(kit,west.at(29.66,.1),west.at(31.34,.1),94.4,95.72,detail,SILVER,{step:.16,curls:true,spikes:.24}); side(kit,west,38.72,38.9,0,10.6,93.4,[95.1,95.5],W); for(const [u,y] of [[30.85,96.35],[38.68,96.2]]) { side(kit,west,u,u+.05,.3,1,95,[y-.3,y],W); side(kit,west,u,u+.05,1,u>35 ? 5 : 1.05,94.2,y,W); } };
/** nº 9: white piers, green leaves with iron scrolls over them, green sheet on a low wall, a creeper behind it. */
export const fence4614=(kit:MeshKit,detail:number)=>{ for(const [a,b] of [[20,20.78],[25.1,25.9]]) box(kit,west,a,b,-.02,.35,93.6,96.15,W);
  for(let i=0;i<2;i++) box(kit,west,20.8+2.14*i,22.92+2.14*i,.1,.15,94.5,96.05,GREEN); for(const [a,b,p,q] of [[20.8,22.94,96.1,96.75],[22.94,25.08,96.75,96.1]]) { rail(kit,west.at(a,.12),west.at(b,.12),96.05,[p,q],detail,GREEN,{step:.3,curls:true,spikes:.12}); }
  sheet(kit,west,19.9,21.9,[96.15,96.45],[97.15,97.3],GREEN,RIB,detail); box(kit,west,25.9,28.45,0,.2,93.5,94.95,W); sheet(kit,west,25.9,28.45,94.95,97.25,GREEN,RIB,detail); hedge(kit,west,23.2,28.3,.35,1.3,94.3,97.6); side(kit,west,28.42,28.47,.1,5,94.3,97.2,GREEN); };
/** nº 7 and nº 5: one low pink wall, white scrolls between pillars, a grey gate of crossed bars. */
export const fencePair=(kit:MeshKit,detail:number)=>{ const wall=(a:number,b:number,y=95.45)=>{ box(kit,west,a,b,.03,.25,94,y,P0); box(kit,west,a,b,0,.28,y,y+.06,S); rail(kit,west.at(a,.14),west.at(b,.14),y+.15,y+.72,detail,W,{step:.3,curls:true}); };
  for(const [a,b,y] of [[5.4,6.05,96.35],[8.9,9.95,96.5],[11.5,12.4,96.36],[12.42,12.92,96.28],[15.45,16.45,96.26],[17.05,17.5,96.24],[19.1,19.85,96.1]]) post(kit,west,a,b,94.3,y,P0,S);
  wall(6.05,8.9,95.5); wall(9.95,11.5); wall(12.92,15.45); wall(17.5,19.1,95.4); for(const [a,b] of [[16.48,17.03]]) rail(kit,west.at(a,.1),west.at(b,.1),94.9,96.05,detail,W,{step:.14,curls:true});
  // Three leaves: a sheet at the foot, bars to the corners above it.
  for(let i=0;i<3;i++) { const a=1.15+1.41*i, b=a+1.37; box(kit,west,a,b,.1,.14,94.95,95.45,'mosaicGrey'); for(const y of [95.45,95.85,96.2]) box(kit,west,a,b,.1,.14,y,y+.04,'mosaicGrey'); for(const u of [a,b-.05]) box(kit,west,u,u+.05,.09,.15,94.9,96.25,'mosaicGrey'); if(!detail) for(const [p,q] of [[95.49,96.2],[96.2,95.49]]) box(kit,west,a,b,.11,.13,[p,q],[p+.03,q+.03],'mosaicGrey'); } box(kit,west,1.0,5.4,-.02,.3,94,94.92,S);
  side(kit,west,12.38,12.46,.3,1.5,94.6,[96.2,96.5],P0); };
/** nº 3: white walls, a dark leaf that slides before the garage, a narrow wicket, a clipped tree. */
export const fence6485=(kit:MeshKit,detail:number)=>{ const s=along([-374.9,-841.6],[-374.2,-846.6]), n=along([-374.2,-846.5],[-375.3,-851]); box(kit,s,0,2.15,0,.3,94.9,96.8,W); sheet(kit,s,2.15,4.95,95.5,96.85,'graniteDark','graniteDark',1,0,.35); box(kit,s,2.15,5,.1,.2,94.8,95.52,C);
  box(kit,n,0,1.55,0,.3,94.6,97.1,W); sheet(kit,n,1.55,2.15,95.1,97,'mosaicGrey','mosaicGrey',1,0,.2); box(kit,n,2.15,n.l,0,.3,94.6,[97.1,97.3],W); side(kit,n,n.l-.3,n.l,0,2.1,94.6,97.3,W); side(kit,s,-.3,0,0,3,94.9,98.3,W);
  const t=n.at(3.5,1.2); kit.material='timberDark'; kit.box(t[0],t[1],95.2,97.8,.07,.07); for(const [u,v,y,r] of [[3.5,1.2,98.2,.95],[3,1,97.35,.5],[4.1,1.4,97.4,.45]]) crown(kit,n.at(u,v),y,r,detail); };
/** nº 1: a rendered wall under spikes, two arched gates, the boundary wall that shuts the drive of nº 1A off. */
export const fence3356=(kit:MeshKit,detail:number)=>{ const s=along([-373.5,-828.9],[-374.5,-839.3]), g=along([-372.5,-826.6],[-373.5,-828.9]), b=along([-372.3,-826.9],[-388,-822.2],-1); post(kit,s,0,.42,95.6,97.85,W,S); box(kit,s,.42,10.3,0,.22,94.8,97.1,W); box(kit,s,.42,10.3,-.03,.25,97.1,97.18,S);
  rail(kit,s.at(.45,.1),s.at(6.5,.1),97.22,97.85,detail,'iron',{spikes:.12}); post(kit,s,6.5,6.95,95.6,97.85,W,S); rail(kit,s.at(6.95,.1),s.at(10.3,.1),97.22,97.85,detail,'iron',{spikes:.12}); post(kit,s,10.3,10.6,95.6,97.9,W,S); bowed(kit,s,10.63,11.6,.1,95.9,97.45,97.95,detail,'iron'); post(kit,s,11.63,12.3,95.6,97.9,W,S);
  bowed(kit,g,.05,g.l-.05,0,96.1,97.75,98.4,detail,'iron'); box(kit,b,0,b.l,0,.28,95.5,99.5,W); box(kit,b,.02,b.l,.28,.3,95.6,99.46,'mosaicGrey'); steps(kit,s,10.63,11.6,.3,1.2,95.95,96.25,C,detail); };
/** nº 1A: the box with two grey doors, a wicket, a pier, a long wall, a double grey gate. */
export const fence2840=(kit:MeshKit,detail:number)=>{ const q=along([-368.3,-813],[-369.5,-816.1]), s=along([-370,-819.1],[-373.1,-827]), m=along([-369.5,-816.1],[-370,-819.1]); box(kit,q,0,q.l,0,1.5,96.6,100.2,W); box(kit,q,-.02,q.l+.02,-.03,1.53,100.2,100.28,S);
  for(let i=0;i<2;i++) box(kit,q,1+.62*i,1.6+.62*i,-.04,0,97.35,98.65,'mosaicPearl'); if(!detail) for(const y of [97.5,98.35]) for(let i=0;i<4;i++) box(kit,q,1.06,2.16,-.05,-.04,y+i*.06,y+.03+i*.06,'sheetGrey'); rail(kit,q.at(.1,.2),q.at(q.l-.1,.2),100.3,100.62,2,SILVER); rail(kit,q.at(.1,.2),q.at(q.l-.1,.2),100.5,100.62,detail,SILVER,{step:1});
  sheet(kit,m,.02,1.1,96.6,98.5,'limeSmoke','limeSmoke',1,0,.12); box(kit,m,1.1,m.l,0,.3,95.9,98.85,W); box(kit,m,1.08,m.l+.02,-.03,.33,98.85,98.91,S); box(kit,s,0,.6,0,.3,95.8,98.85,W); box(kit,s,.6,4.2,0,.3,95.6,98.55,W); box(kit,s,-.02,4.22,-.03,.33,98.55,98.6,S);
  for(let i=0;i<2;i++) sheet(kit,s,4.22+1.98*i,6.18+1.98*i,[96.3,96.2],98.5,'limeSmoke','limeSmoke',1,0,.15); box(kit,s,8.18,8.45,-.02,.3,95.6,98.65,W);
  // the balcony that runs out through the hole of the free wall, over the yard of the corner house
  const b=along([-374.3,-814.44],[-371.93,-815.37],-1), d=1.55; box(kit,b,0,b.l,-.25,d,102.32,102.62,W); box(kit,b,-.02,b.l+.02,.26,d+.03,102.62,102.66,S); const loop:P[]=[b.at(.05,.3),b.at(.05,d-.05),b.at(b.l-.05,d-.05),b.at(b.l-.05,.3)]; kit.material=SILVER; for(let i=0;i<3;i++) { for(const y of [102.8,102.97,103.14,103.31,103.5]) bar(kit,loop[i],loop[i+1],[y,y],[y+.03,y+.03],y>103.4 ? .025 : .012); const q=loop[i+1]; bar(kit,q,[q[0]+.04,q[1]],[102.62,102.62],[103.5,103.5],.02); } };
/** The corner house: slats in the street wall, the gate of its yard, board-marked concrete and a round white wall on Alto da Conchada. */
/** What hangs on the corner house over its terrace, in its own axes: decks, glass over a white band round two corners, the post under one of them, the pipe of the oven. */
export const loggias8481=(kit:MeshKit,o:readonly P[],detail:number)=>{ const s=axes8481(o), cube=(a0:number,a1:number,b0:number,b1:number,y0:number,y1:number,mat:string)=>{ kit.material=mat; bar(kit,s.at(a0,(b0+b1)/2),s.at(a1,(b0+b1)/2),[y0,y0],[y1,y1],(b1-b0)/2); };
  const glass=(a0:number,b0:number,a1:number,b1:number,low:number,high:number)=>{ const p=s.at(a0,b0), q=s.at(a1,b1), l=Math.hypot(q[0]-p[0],q[1]-p[1]), n=Math.max(1,Math.round(l/1.9)); kit.material='glassFrost'; bar(kit,p,q,[high-.03,high-.03],[high,high],.012); bar(kit,p,q,[low,low],[low+.05,low+.05],.015); if(detail<2) for(let i=0;i<=n;i++) { const c=(k:number):P=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k], k=Math.min(i/n,1-.02/l); bar(kit,c(k),c(k+.02/l),[low,low],[high,high],.01); } };
  // the box over the street, open to the east, a hole in its south wall
  cube(3.08,9.05,2.6,4.4,102.45,103.3,W); cube(3.08,3.58,2.6,2.85,103.3,105.85,W); cube(3.08,3.3,2.85,3.1,103.3,105.85,W); cube(3.08,3.3,3.95,4.4,103.3,105.85,W); cube(3.08,3.3,3.1,3.95,103.3,104,W); cube(3.08,3.3,3.1,3.95,105.6,105.85,W);
  glass(3.58,2.7,9.02,2.7,103.33,104.3); cube(3.58,9.05,2.57,2.63,103.24,103.3,S);
  // the long one over the terrace: floor, band, glass round the corner, its two closed ends
  cube(2.05,15.35,15.6,17.35,102.5,103,W); cube(2.05,3.08,7.88,15.6,102.5,103,W); cube(2.05,14.35,17.13,17.35,103,103.45,W); cube(2.05,2.27,8.6,17.13,103,103.45,W); cube(2.02,14.35,17.1,17.38,103.45,103.49,S); cube(2.02,2.3,8.6,17.1,103.45,103.49,S);
  glass(2.16,17.24,14.35,17.24,103.5,104.25); glass(2.16,8.6,2.16,17.24,103.5,104.25); cube(14.35,15.35,15.6,17.35,103,105.85,W); cube(2.05,3.08,7.88,8.6,103,105.85,W);
  // under it: rooms to the south, a post at the corner, the sitting place with its rail
  cube(2.05,3.08,7.88,14.75,99.85,102.5,W); cube(2.05,2.75,17.03,17.35,99.85,102.5,W); cube(2.05,7.1,15.6,17.35,96.6,99.88,W); rail(kit,s.at(2.78,17.3),s.at(7.05,17.3),99.96,101,detail,'iron',{step:.13}); rail(kit,s.at(7.05,17.3),s.at(7.05,15.65),99.96,101,detail,'iron',{step:.13});
  const e=along(s.at(2.05,17.35),CORNER8481); rail(kit,e.at(.05,-.06),e.at(e.l-.3,-.06),99.96,101,detail,'iron',{step:.13});
  cube(15.35,17.2,9.5,13.1,97,102.5,W);
  // an oven against the south wall, its round steel pipe past the eaves
  cube(1.35,2.05,12.35,13.25,99.85,102.15,W); if(detail<2) cube(1.33,1.37,12.5,13.1,100.6,101.3,'dark'); const [px,pz]=s.at(1.72,12.8), r=detail===2 ? 4 : detail ? 6 : 12; kit.material='ironPale'; turned(kit,px,pz,[[.13,102.1],[.13,108.35],[.15,108.36],[.15,108.52],[.02,108.56]],r); if(detail<2) { kit.material='iron'; turned(kit,px,pz,[[.155,108.3],[.155,108.36]],r); }
  // rails of iron over the box
  kit.material='iron'; for(const h of [106.95,107.13]) { bar(kit,s.at(3.2,2.7),s.at(9,2.7),[h,h],[h+.035,h+.035],.018); bar(kit,s.at(3.2,2.7),s.at(3.2,7.8),[h,h],[h+.035,h+.035],.018); } if(detail<2) for(const q of [[3.2,2.7],[5.1,2.7],[7.1,2.7],[8.98,2.7],[3.2,5.2],[3.2,7.78]] as P[]) { const p=s.at(...q); bar(kit,p,[p[0]+.035,p[1]],[106.7,106.7],[107.16,107.16],.018); } };
export const fence8481=(kit:MeshKit,detail:number)=>{ const s=along([-367.3,-808.35],[-368.3,-812.9]), h=along([-393.2,-793.8],[-385.9,-789]), g=along([-385.9,-789],[-384.6,-788]); for(const [u0,u1,y0,y1] of [[0,s.l,95.9,97.55],[0,s.l,99.5,100.95],[s.l-.25,s.l,97.5,99.5]]) box(kit,s,u0,u1,0,.25,y0,y1,W); box(kit,s,0,s.l,-.03,.28,100.95,101.01,S);
  box(kit,s,0,s.l-.25,.2,.24,97.55,99.5,'dark'); if(detail<2) for(let u=.05;u<s.l-.3;u+=detail ? .3 : .13) box(kit,s,u,u+.045,.02,.12,97.55,99.5,'graniteDark');
  box(kit,h,0,h.l,0,.3,95.8,[99.5,100.2],C); if(!detail) for(const y of [97.6,98.2,98.8,99.4]) box(kit,h,0,h.l,-.008,0,[y,y+.25],[y+.02,y+.27],'limeSmoke'); rail(kit,h.at(0,.15),h.at(h.l,.15),[99.55,100.25],[100.6,101.3],detail,'iron',{step:.13}); side(kit,h,h.l-.3,h.l,0,3.5,96,[100.2,99.9],C);
  sheet(kit,g,.05,g.l-.03,97.2,98.85,'azulejoBlue','azulejoBlue',1,0,.15); const bend:P[]=[[-384.5,-787.9],[-381.5,-785.7],[-379.2,-784.3],[-377.5,-784],CORNER8481]; bend.slice(1).forEach((p,i)=>{ const w=along(bend[i],p); box(kit,w,-.02,w.l+.02,0,.25,96,98.6,W); box(kit,w,-.02,w.l+.02,-.03,.28,98.6,98.66,S); }); };

/** East side, from the north: grey sheet on a wall of blocks, granite posts, blue leaves, the wicket of nº 16, an old wall with a green rail. */
export const fence3489=(kit:MeshKit,detail:number)=>{ box(kit,east,.65,6.65,0,.25,93.2,94.6,'rubbleGrey'); box(kit,east,.65,6.65,.03,.22,94.6,95,'limeSmoke'); sheet(kit,east,.65,6.65,95,96.35,'mosaicMist','mosaicGrey',detail,.4); for(const [a,b] of [[6.65,6.95],[7.85,8.2]]) box(kit,east,a,b,-.02,.28,93.3,96.4,'graniteRose'); sheet(kit,east,6.95,7.85,94,96.35,'mosaicGrey','mosaicGrey',1,0);
  box(kit,east,8.2,12.35,0,.2,93.4,95.75,'blueSteel'); for(const [a,b] of [[12.35,12.6],[13.6,13.85],[15.05,15.55],[16.25,16.75]]) box(kit,east,a,b,-.02,.28,93.4,95.95,'limeDark'); for(const [a,b] of [[12.6,13.6],[13.85,15.05]]) sheet(kit,east,a,b,94.35,95.85,'blueSteel','blueSteel',1,0);
  box(kit,east,15.55,16.25,.08,.12,94.4,95,W); rail(kit,east.at(15.55,.1),east.at(16.25,.1),95,95.75,detail,W,{step:.16}); box(kit,east,16.75,23.1,0,.25,93.6,95.7,'limeWarm'); rail(kit,east.at(16.75,.12),east.at(23.1,.12),95.72,96.12,detail,'ironGreen',{step:.16}); };
/** nº 12: a door of green sheet under its own small roof, a low wall before the empty house. */
export const fence5427=(kit:MeshKit,detail:number)=>{ for(const [a,b] of [[23.1,23.75],[24.7,25.2]]) box(kit,east,a,b,-.02,.3,93.8,96.05,'limeWarm'); sheet(kit,east,23.75,24.7,94.6,96.2,GREEN,RIB,detail,.16); box(kit,east,23.6,25.1,-.1,.55,[96.22,96.3],[96.3,96.38],GREEN); box(kit,east,25.2,28.85,0,.25,94,95.35,'limeWarm'); box(kit,east,28.85,29.65,0,.35,94.2,96.15,'limeWarm'); rail(kit,east.at(29.65,.15),east.at(30.9,.15),95.2,96.1,detail,'rust',{spikes:.1}); };
/** Between the building site and nº 6: what is left of a wall of stones, old posts, a hedge grown over it. */
export const fence6484=(kit:MeshKit,detail:number)=>{ const s=along([-365.2,-842.6],[-361.9,-829.3]), k=s.l; box(kit,s,0,k,0,.4,94.6,[95.9,96.9],'rubbleWarm'); if(!detail) for(const u of [2.2,3.4,4.6,10,12.2]) box(kit,s,u,u+.16,-.02,.16,95,[96.35+u*.05,96.35+u*.05],'limeDark'); hedge(kit,s,.5,k-.3,.45,2.2,94.5,97.5); hedge(kit,s,6,k-.3,1.8,3.2,94.5,98.3); };
/** nº 6: a rendered wall, pale rose, before the garden. */
export const fence8189=(kit:MeshKit,_detail:number)=>{ const s=along([-361.9,-829],[-360.1,-814.3]); box(kit,s,0,s.l,0,.25,95,[97.85,98.15],'limeBlush'); box(kit,s,0,s.l,-.02,.27,[97.85,98.15],[97.9,98.2],'limeMauve'); };
/** nº 4: white walls with green sheet over them, a double gate of the same sheet, a hedge. */
export const fence7837=(kit:MeshKit,detail:number)=>{ const s=along([-358.13,-807.58],[-356.35,-801.25]); for(const [a,b] of [[.02,2.1],[4.7,6.5]]) { box(kit,s,a,b,0,.25,95.8,98.35,W); sheet(kit,s,a,b,98.35,99.3,'ironGreen','ironGreen',1,0,.14); } for(let i=0;i<2;i++) sheet(kit,s,2.12+1.3*i,3.38+1.3*i,96.8,99.3,'ironGreen','ironGreen',1,0,.1); hedge(kit,s,4.6,6.5,.5,1.6,96.5,99.9); void detail; };

/** Two small gables of cement over a flue, open to the street and to the yard. */
export const vents=(kit:MeshKit,at:(u:number,d:number)=>P,u0:number,u1:number,d0:number,d1:number,y:number,rise:number,mat:string)=>{ const v=(u:number,h:number,d:number)=>{ const [x,z]=at(u,d); return new Vector3(x,h,z); }, n=new Vector3(...(()=>{ const a=at(0,0), b=at(0,1); return [b[0]-a[0],0,b[1]-a[1]] as const; })());
  for(let i=0;i<2;i++) { const a=u0+(u1-u0)*i/2, b=a+(u1-u0)/2, m=(a+b)/2; kit.material=mat; for(const [p,q] of [[a,m],[b,m]]) { const t=.06, up=new Vector3(0,1,0); kit.quad(v(p,y,d1),v(q,y+rise,d1),v(q,y+rise,d0),v(p,y,d0),up); const w=p<q ? t : -t; for(const [d,k] of [[d1,1],[d0,-1]] as const) kit.quad(v(p,y,d),v(p+w*1.6,y,d),v(q,y+rise-t*1.6,d),v(q,y+rise,d),n.clone().multiplyScalar(k)); }
    kit.material='dark'; for(const [d,k] of [[d1-.03,1],[d0+.03,-1]] as const) kit.tri(v(a+.05,y,d),v(b-.05,y,d),v(m,y+rise-.07,d),n.clone().multiplyScalar(k)); } };
