import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { drum, french, grate, win, type Wall } from './azevedo601.ts';
import { bar } from './henriques621Fences.ts';
import { niche } from './junqueiroFronts533.ts';
import { fenceGarage, fenceGaps, fenceLow, fenceNorth, fenceStairs, fenceVilla, fenceYard } from './conchada582Fences.ts';

// Fronts of Rua do Alto da Conchada, ticket 582: openings by rays from ten points of the Street View of September 2026.
// Metres along a wall from its left end, seen from outside. All heights are absolute.
/** Openings dealt out to the storeys they start in. A wall left out keeps what the rules give it: nobody has seen it. */
const rows=(base:number,floors:readonly number[],by:Record<number,Hole[]>):Record<number,Hole[][]>=>Object.fromEntries(Object.entries(by).map(([k,list])=>{
  const out:Hole[][]=floors.map(()=>[]); for(const o of list) { let i=0, y=base; while(i+1<floors.length && o.y0>=y+floors[i]-.01) y+=floors[i++]; out[i].push({...o,y0:o.y0-y,y1:o.y1-y}); }
  return [k,out.map(r=>r.sort((a,b)=>a.u-b.u))];
}));
const door=(u:number,half:number,y0:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>boards(u,half,y1,colour,{y0,...more});
const look=(wall:string,band:string,wide:number,frame:string,more:Partial<Look>={}):Partial<Look>=>({wall,band,wide,frame,measuredStoreys:true,...more});
/** A light or a leaf laid on a wall where no storey has it. */
const laid=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,frame:string,detail:number,n=2,fill='glass',d=0,m=1)=>{ kit.material=fill; f.block(u-half,u+half,y0,y1,d,d+.03); if(detail>1) return; kit.material=frame;
  for(let i=0;i<=n;i++) { const c=u-half+2*half*i/n; f.block(Math.max(u-half,c-.03),Math.min(u+half,c+.03),y0,y1,d+.03,d+.06); } for(let i=0;i<=m;i++) { const y=y0+(y1-.06-y0)*i/m; f.block(u-half,u+half,y,y+.06,d+.03,d+.06); } };
/** Joints of a wall of tiles, both ways, open at the holes: [middle, half width, bottom, top] of each. */
const joints=(kit:MeshKit,f:Wall,y0:number,y1:number,step:number,mat:string,holes:readonly (readonly [number,number,number,number])[])=>{ kit.material=mat; const cut=(from:number,to:number,gaps:[number,number][],put:(a:number,b:number)=>void)=>{ let at=from; for(const [a,b] of gaps.sort((p,q)=>p[0]-q[0])) { if(a>at) put(at,Math.min(a,to)); at=Math.max(at,b); } if(to>at) put(at,to); };
  for(let y=y0;y<y1;y+=step) cut(.1,f.l-.1,holes.filter(h=>y>h[2]-.02 && y<h[3]).map(h=>[h[0]-h[1],h[0]+h[1]]),(a,b)=>f.block(a,b,y,y+.014,0,.005));
  for(let u=.3;u<f.l-.1;u+=step) cut(y0,y1,holes.filter(h=>Math.abs(u-h[0])<h[1]+.02).map(h=>[h[2],h[3]]),(a,b)=>f.block(u,u+.014,a,b,0,.005)); };
/** A band along a wall, open where the doors are: [middle, half width] of each, from left to right. */
const band=(f:Wall,y0:number,y1:number,out:number,gaps:readonly (readonly [number,number])[]=[],u0=0,u1=f.l)=>{ let at=u0; for(const [u,half] of gaps) { if(u-half>at) f.block(at,u-half,y0,y1,0,out); at=u+half; } if(u1>at) f.block(at,u1,y0,y1,0,out); };
const sills=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[],tall=.1,out=.12)=>{ kit.material=mat; for(const [u,half,y] of list) f.block(u-half-.14,u+half+.14,y-tall,y,0,out); };
const pipe=(kit:MeshKit,f:Wall,u:number,y0:number,y1:number,mat:string)=>{ kit.material=mat; f.block(u-.05,u+.05,y0,y1,0,.1); };
/** A rail on a slab: thin uprights, or `along` bars that run with the wall. */
const rail=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,detail:number,mat:string,tall=.95,along=false,step=.13)=>{ kit.material=mat; const a=out-.06, b=out-.03;
  for(const y of along ? [.25,.5,.75,tall-.05] : [.08,tall-.05]) { f.slab(u0,u1,at+y,at+y+.045,a,b); for(const u of [u0,u1-.03]) f.slab(u,u+.03,at+y,at+y+.045,0,a); }
  const n=Math.max(1,Math.round((u1-u0)/(along ? 1.2 : detail ? step*4 : step))); if(detail<2) for(let i=0;i<=n;i++) { const u=Math.min(u1-.025,u0+(u1-u0)*i/n); f.slab(u,u+.025,at,at+tall,a,b); } };
const slab=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,mat:string,tall=.16,consoles:readonly number[]=[])=>{ kit.material=mat; f.block(u0,u1,at-tall,at,0,out); for(const u of consoles) { f.block(u-.1,u+.1,at-tall-.18,at-tall,0,out*.75); f.block(u-.1,u+.1,at-tall-.4,at-tall-.18,0,out*.4); } };
/** Stone frame with ears and a shelf over it. */
const eared=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[])=>{ kit.material=mat; for(const [u,half,y] of list) { f.block(u-half-.27,u-half-.02,y-.3,y+.16,0,.05); f.block(u+half+.02,u+half+.27,y-.3,y+.16,0,.05); f.block(u-half-.24,u+half+.24,y+.16,y+.27,0,.13); } };

const S='limeSand', W='white';
export const F={s3112:[2.6,2.73,3.86],s4323:[4.6,3.33],s3140:[5,3.1],s2676:[4.18],s4278:[3.33,1.4],s4524:[3.29,3.2,3],s2523:[3.1,2.7,2.72],s2187:[2.1,3.3,2.21],s4368:[3.22],s3319:[2.54,3.2,3.2],s4267:[4.4,3.26],
  s4331:[4.1,2.71],s4051:[5.1,2.67],s3957:[2.25,2.2],s4899:[2.4,2.27],s7880:[2.7,2.54],s6130:[2.6,3.53],s4821:[3,2.81],s1295:[2.95,3.3,3.71],s3638:[3.2,3.73],s4258:[4,3.22]} as const;

export const fronts=new Map<number,Front>([
  // 3112. Two deep loggias over the garage and the shop.
  [1654739628,{floors:[],parts:true,rows:rows(85.51,F.s3112,{0:[door(.62,.44,85.45,87.45,'timberDark'),door(2.97,1.15,85.1,87.3,W),w(6.75,1.6,85.15,87.3,{pane:'plain',grid:[2,1],own:true}),
    ...[[88.11,88.85,89.7,90.35],[90.84,91.55,92.6,93.25]].flatMap(([y,a,b,c])=>[win(.85,.27,a,b),french(2.62,.68,y+.03,y+2.05,{colour:'timber'}),{...niche(6.7,3.15,y+.03,c,1.25),pane:'inner' as const,colour:'limeAsh',frame:'limeAsh',walk:'concrete'}])],
    5:[win(13.2,.3,91.5,92.6),win(11.7,.3,91.5,92.6)]}),look:look('limeAsh','limeGrey',.1,'timber'),
    draw:({kit,side,detail})=>{ const f=side(0), g=side(5); kit.material='limeGrey'; band(f,84.3,87.55,.04,[[.62,.54],[2.97,1.25],[6.75,1.7]]); f.block(0,f.l,87.55,88.05,0,.07); f.block(0,f.l,90.45,90.8,0,.07);
      // At the back of a loggia a wide glazed door stands beside a light.
      for(const y of [88.14,90.87]) { laid(kit,f,5.4,1.1,y,y+2,'timber',detail,3,'glass',-1.24); laid(kit,f,8.3,.7,y+.8,y+2,'timber',detail,2,'glass',-1.24); slab(kit,f,3.5,9.9,y,.5,'limeGrey',.18); rail(kit,f,3.5,9.9,y,.5,detail,'timberDark',1,true); slab(kit,f,1.85,3.35,y,.4,'limeGrey',.14); rail(kit,f,1.85,3.35,y,.4,detail,'timberDark',.95); }
      kit.material='dark'; f.block(3.8,8.3,93.5,94,0,.02); if(detail<2) { kit.material='limeAsh'; for(let u=4.1;u<8.2;u+=.42) f.block(u,u+.12,93.5,94,.02,.05); }
      for(const u of [.08,f.l-.08]) pipe(kit,f,u,85,94.5,'iron'); kit.material='sheetGrey'; f.block(0,f.l,94.4,94.6,0,.2); kit.material='dark'; g.block(12.4,13.4,86.5,86.8,0,.02); fenceLow(kit,detail); }}],
  // 4323. Worn brick rose between stone quoins.
  [570772822,{floors:[],parts:true,rows:rows(86.17,F.s4323,{0:[roll(1.65,.48,88.45,89.95,.55),roll(6.38,.5,88.45,89.95,.55),door(3.92,.55,86.55,89.95,'timberHoney',{fanlight:true,entryLeaf:'lowFanlight',leaves:2.7}),win(1.65,.48,91.6,93.1),win(6.38,.5,91.6,93.1),french(3.98,.49,90.98,93.1,{colour:W})]}),look:look('limeMadder',S,.16,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='brickOrange'; band(f,84.8,87.4,.04,[[3.92,.71]]); kit.material=W; band(f,87.4,87.6,.06,[[3.92,.71]]); f.block(0,f.l,90.5,90.78,0,.07); f.block(0,f.l,93.75,94,0,.14); for(const u of [0,f.l-.34]) { f.block(u,u+.34,87.6,90.5,0,.05); f.block(u,u+.34,90.78,93.75,0,.05); }
      for(const [u,h,y0,y1] of [[1.5,.42,86.85,87.34],[6.3,.44,86.4,87.2]]) laid(kit,f,u,h,y0,y1,W,detail,1,'limeGrey',.04); sills(kit,f,S,[[1.65,.48,88.33],[6.38,.5,88.33],[1.65,.48,91.48],[6.38,.5,91.48]]);
      slab(kit,f,2.6,5,90.98,.65,S,.16,[2.9,4.7]); rail(kit,f,2.65,4.95,90.98,.65,detail,'iron',.95); if(!detail) { kit.material='iron'; for(let u=2.8;u<4.9;u+=.36) { f.slab(u,u+.2,91.3,91.33,.59,.61); f.slab(u,u+.2,91.55,91.58,.59,.61); } } }}],
  // 3140. White mouldings over terracotta; a balcony of pierced stone between two pilasters.
  [1868950270,{floors:[],parts:true,rows:rows(87.4,F.s3140,{0:[door(1.38,.5,88.35,90.9,W,{glazed:true,blind:undefined}),door(8.85,.62,87.7,91.1,W,{glazed:true,blind:undefined}),roll(4.25,.56,90.15,91.5,.3),roll(6.1,.56,90.15,91.5,.3),
    french(4.25,.56,92.62,94.75,{colour:W}),french(6.1,.56,92.62,94.75,{colour:W}),win(1.4,.5,93.35,94.75),win(8.85,.52,93.35,94.75)]}),look:look('limeTerra',W,.13,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeSteel'; band(f,86.6,89.1,.05,[[1.38,.63],[8.85,.75]]); kit.material=W; band(f,89.1,89.25,.07,[[1.38,.63],[8.85,.75]]);
      for(const [a,b] of [[2.65,3.2],[7.1,7.75]]) { f.block(a,b,89.25,95.05,0,.12); f.block(a-.06,b+.06,95.05,95.25,0,.16); } for(const u of [0,f.l-.25]) f.block(u,u+.25,89.25,95.05,0,.06); kit.material='limePeach'; f.block(3.2,7.1,91.72,92.37,0,.03); f.block(5,5.35,89.25,91.72,0,.03); kit.material=W;
      // Aprons under the lights of the ground floor, fields under those of the upper one.
      for(const u of [4.25,6.1]) { f.block(u-.7,u+.7,89.4,90.02,0,.06); if(!detail) { kit.material='limeSteel'; for(let a=u-.6;a<u+.6;a+=.2) f.block(a,a+.06,89.45,89.98,.06,.075); kit.material=W; } } for(const u of [1.4,8.85]) { f.block(u-.6,u+.6,91.35,92.95,0,.05); if(detail<2) { kit.material='limePeach'; f.block(u-.48,u+.48,91.45,92.85,.05,.06); kit.material=W; for(const a of [-.17,0,.17]) f.block(u+a-.035,u+a+.035,91.95,92.85,.06,.085); f.block(u-.22,u+.22,91.88,91.95,.06,.085); f.block(u-.22,u+.22,91.55,91.62,.06,.085); for(const a of [-.22,.16]) f.block(u+a,u+a+.06,91.62,91.88,.06,.085); } }
      sills(kit,f,W,[[4.25,.56,90.13],[6.1,.56,90.13],[1.4,.5,93.33],[8.85,.52,93.33]]);
      slab(kit,f,3.15,7.15,92.55,.75,W,.18,[3.45,4.6,5.75,6.85]); kit.material=W; f.slab(3.15,7.15,93.45,93.62,.6,.75); for(let i=0;i<=4;i++) { const u=Math.min(6.97,3.15+i*.97); f.slab(u,u+.18,92.55,93.45,.6,.75); } for(const u of [3.15,7]) f.slab(u,u+.15,92.55,93.62,0,.6);
      if(detail) f.slab(3.3,7,92.7,93.45,.65,.68); else { f.slab(3.3,7,92.95,93.02,.65,.7); for(let u=3.4;u<7;u+=.24) f.slab(u,u+.09,92.6,93.45,.65,.7); }
      for(const u of [4.5,6.4]) grate(kit,f,u-.35,u+.35,88.2,88.7,.06,detail); if(!detail) { kit.material=W; for(const [u,h,y0,y1] of [[1.38,.5,88.9,90.75],[8.85,.62,88.3,90.95]]) for(let i=1;i<5;i++) { const a=u-h+2*h*i/5; f.block(a-.025,a+.025,y0,y1,-.1,-.05); } }
      kit.material=W; f.block(0,f.l,95.25,95.4,0,.12); for(const [a,b,y] of [[0,2.05,96.05],[2.05,7.9,96.6],[7.9,f.l,96.05]]) f.slab(a,b,y,y+.1,-.3,.1); }}],
  // 2676. The villa: three bays to the street, a porch bay that ends in a stepped scale over the cornice.
  [1304647543,{floors:[],parts:true,rows:rows(88.82,F.s2676,{0:[win(2.35,.62,90.55,91.95,{grid:[2,1]}),door(5.1,.58,88.84,91.45,W,{fanlight:true,entryLeaf:'lowFanlight',leaves:2.05}),win(8.25,.62,90.55,91.95,{grid:[2,1]})],
    1:[win(1.6,.62,90.6,92.1,{grid:[2,1]}),win(5.6,.5,90.6,92.1),win(6.9,.5,90.6,92.1)],4:[win(2.2,.52,90.5,91.9,{grid:[2,1]}),win(4.75,.52,90.5,91.9,{grid:[2,1]})],5:[win(.95,.3,90.5,91.9)],6:[french(1.04,.46,89.62,91.9,{colour:W})],7:[win(.84,.31,90.4,91.9)]}),look:look('limeWarm',W,.16,W),
    draw:({kit,side,detail})=>{ const f=side(0), ring=[0,1,2,3,4,5,6,7]; kit.material=W; for(const k of ring) { const s=side(k); s.block(0,s.l,92.45,92.62,0,.08); s.block(0,s.l,92.62,92.95,0,.2); kit.material='limeTan'; if(k===0) band(s,89.5,89.62,.04,[[5.1,1.4]]); else if(k!==6) s.block(0,s.l,89.5,89.62,0,.04); kit.material=W; }
      // The bay of the door stands out a hand and climbs over the cornice in steps.
      kit.material='limeWarm'; f.block(3.7,4.35,88,92.5,0,.14); f.block(5.85,6.5,88,92.5,0,.14); f.block(4.35,5.85,91.65,92.5,0,.14); kit.material=W; for(const [a,b,y] of [[3.65,6.55,93.15],[4,6.2,93.5],[4.45,5.75,93.95]]) f.slab(a,b,92.5,y,-.1,.24);
      if(detail<2) { kit.material='limeGrey'; f.slab(4.25,5.95,92.7,93.35,.24,.27); kit.material=W; for(let j=0;j<3;j++) for(let i=0;i<5+j%2;i++) { const u=4.33+i*.32-(j%2)*.14; f.slab(Math.max(4.25,u),Math.min(5.95,u+.24),92.76+j*.2,92.84+j*.2,.27,.3); } }
      kit.material='limeWarm'; for(const u of [.03,f.l-.45]) f.block(u,u+.45,87,92.45,0,.07); for(const u of [1.25,9.5]) pipe(kit,f,u,88,92.6,'limeTan'); sills(kit,f,W,[[2.35,.62,90.4],[8.25,.62,90.4]]);
      kit.material='limeGrey'; f.block(4.35,5.85,87.4,88.82,0,.55); f.block(4.2,6,87.4,88.4,.55,.85);
      // The cellar comes out under the floor where the hill falls away.
      { const g=side(4); for(const u of [2.2,4.75]) { laid(kit,g,u,.5,87.3,88.6,W,detail); kit.material=W; g.block(u-.72,u+.72,88.66,88.84,0,.1); } }
      // Friezes of painted tiles over the lights of the south end, each in the white frame of its window.
      for(const [k,u,half] of [[4,2.2,.52],[4,4.75,.52],[6,1.04,.46],[7,.84,.31]] as const) { const g=side(k); kit.material=W; g.block(u-half-.18,u+half+.18,91.9,92.43,0,.05); kit.material='azulejo'; g.block(u-half,u+half,92.12,92.3,.05,.06); if(!detail) { kit.material='ochre'; for(let x=u-half+.1;x<u+half-.05;x+=.24) g.block(x,x+.08,92.17,92.25,.06,.065); } }
      kit.material='limeWarm'; for(const [k,u0,u1] of [[6,0,.3],[6,1.74,2.03],[7,0,.28],[7,1.42,1.69]] as const) side(k).block(u0,u1,87,92.45,0,.05);
      // A stepped wall with a shell stands behind the eave over the balcony, a low post and a tall one beside it.
      { const g=side(6); kit.material=W; for(const [a,b,y] of [[.3,1.72,93.75],[.45,1.58,94],[.68,1.35,94.25]]) g.slab(a,b,92.9,y,-.42,-.24); for(const [a,b,y] of [[.02,.24,93.65],[1.78,2.02,94.15]]) { g.slab(a,b,92.9,y,-.45,-.21); g.slab(a-.04,b+.04,y,y+.1,-.49,-.17); }
        if(!detail) { kit.material='limeGrey'; for(let i=0;i<7;i++) { const t=Math.PI*(i+.5)/7; bar(kit,g.point(1.02,-.23),g.point(1.02-.46*Math.cos(t),-.23),[93.35,93.35+.55*Math.sin(t)],[93.39,93.39+.55*Math.sin(t)],.015); } } }
      // A round balcony before the glazed door of the bay.
      { const g=side(6), c=g.point(1.04,.05), n=detail ? 12 : 24; kit.material=W; drum(kit,c,.5,.78,89.36,89.6,n); kit.material='ironWhite'; const p=(i:number):P=>[c[0]+.74*Math.cos(i/n*2*Math.PI),c[1]+.74*Math.sin(i/n*2*Math.PI)], out=(q:P)=>(q[0]-c[0])*g.n[0]+(q[1]-c[1])*g.n[1]+.05;
        for(let i=0;i<n;i++) { const a=p(i), b=p(i+1); if(out(a)<.03 || out(b)<.03) continue; for(const y of [89.7,90.68]) bar(kit,a,b,[y,y],[y+.04,y+.04],.02); if(!detail) bar(kit,a,[a[0]+.025,a[1]],[89.6,89.6],[90.68,90.68],.012); } }
      // The tall chimney on the north wall: white, stepped, slots at the head.
      { const g=side(1); kit.material=W; g.slab(3.4,4.3,92.95,96.4,-.55,.05); g.slab(3.25,4.45,96.4,96.6,-.7,.2); if(detail<2) { kit.material='dark'; for(const u of [3.55,3.8,4.05]) g.slab(u,u+.12,95.6,96.3,.05,.06); } }
      fenceVilla(kit,detail); }}],
  // 4278. Peeled peach; a dormer with its own iron balcony stands on the wall over the door.
  [1024363428,{floors:[],parts:true,rows:rows(89.87,F.s4278,{0:[win(1.85,.46,91.3,92.6),door(4.15,.56,89.6,92.5,'doorGreen',{fanlight:true,entryLeaf:'lowFanlight',leaves:2.2}),win(6.4,.54,91.3,92.6)],1:[win(1.9,.45,91.6,92.7,{grille:'bars'}),win(4.3,.3,90.1,90.6)]}),look:look('limePeach',S,.15,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeSmoke'; band(f,88.3,90.1,.05,[[4.15,.72]]); kit.material='sheetGrey'; f.block(0,3.15,94.35,94.5,0,.16); f.block(4.85,f.l,94.35,94.5,0,.16);
      for(const [u,h,y0,y1] of [[2,.36,89.5,90.05],[6.8,.34,89,89.65]]) { kit.material='doorGreen'; f.block(u-h,u+h,y0,y1,.05,.08); } sills(kit,f,S,[[1.85,.46,91.17],[6.4,.54,91.17]]);
      laid(kit,f,4,.5,93.75,95.85,W,detail,2); if(detail<2) { kit.material='doorGreen'; for(const u of [3.56,4.06]) f.block(u,u+.38,93.8,94.5,.03,.05); } kit.material=S; for(const u of [3.34,4.5]) f.block(u,u+.16,93.75,96.02,0,.06); f.block(3.34,4.66,95.86,96.02,0,.06);
      slab(kit,f,3.2,4.8,93.72,.4,S,.12); rail(kit,f,3.25,4.75,93.72,.4,detail,'iron',.85); kit.material='azulejo'; f.block(5.14,5.44,91.9,92.3,0,.03); }}],
  // 4524. Pink over slabs of stone; white shelves tie the lights of every floor together.
  [1647578964,{floors:[],parts:true,rows:rows(91.11,F.s4524,{0:[2.35,5.05,7.75].flatMap(u=>[roll(u,.5,92.15,93.45,.25),roll(u,.5,95.3,96.55,.35),roll(u,.54,98.45,99.7,.3)])}),look:look('limeDamask',W,.08,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='stoneBuff'; f.block(0,f.l,89,91.35,0,.05); f.block(0,f.l,91.35,91.85,0,.06); if(!detail) { kit.material='limeSmoke'; for(let u=1.2;u<f.l;u+=1.2) f.block(u,u+.03,89,91.3,.05,.056); f.block(0,f.l,90.4,90.43,.05,.056); } kit.material=W; f.block(0,f.l,91.85,92.02,0,.1);
      for(const u of [2.35,5.1,7.85]) { kit.material='dark'; f.block(u-.45,u+.45,90.75,91.05,.05,.062); }
      kit.material=W; for(const [a,b] of [[93.55,93.67],[95.08,95.2],[96.65,96.77],[98.23,98.35],[99.8,99.92]]) f.block(1.2,8.95,a,b,0,.28); for(const u of [.1,f.l-.1]) pipe(kit,f,u,90,100.5,'iron'); kit.material='timber'; f.block(0,f.l,100.4,100.55,0,.3); }}],
  // 2523. Stained cream over a white ground floor; two balconies of iron bars in the middle bay.
  [1504731740,{floors:[],parts:true,rows:rows(90.88,F.s2523,{0:[...[2.15,5.95,9.75].map(u=>roll(u,.62,92.35,93.35,.8)),win(2.15,.66,94.95,96.2,{grid:[3,2]}),french(5.95,.64,94.05,96.2,{colour:W}),win(9.75,.64,94.95,96.2,{grid:[3,2]}),win(2.15,.66,97.35,98.65,{grid:[3,2]}),french(5.95,.64,96.78,98.65,{colour:W}),win(9.75,.64,97.35,98.65,{grid:[3,2]})],
    6:[win(1.5,.45,95.3,96.4),win(1.5,.45,97.7,98.8)],7:[]}),look:look('limeTan',S,.13,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=W; band(f,89.8,93.85,.03,[[2.15,.75],[5.95,.75],[9.75,.75]]); for(const u of [2.15,5.95,9.75]) { f.block(u-.75,u+.75,89.8,92.2,0,.03); f.block(u-.75,u+.75,93.5,93.85,0,.03); } kit.material=S; f.block(0,f.l,93.85,94,0,.08);
      for(const u of [2.15,9.75]) for(const y of [94.8,97.2]) { slab(kit,f,u-.85,u+.85,y,.32,S,.12); if(detail<2) for(const a of [u-.7,u,u+.58]) f.block(a,a+.12,y-.32,y-.12,0,.2); }
      for(const y of [94,96.72]) { slab(kit,f,4.35,7.55,y,.9,S,.2,[4.7,5.95,7.2]); kit.material=S; f.slab(4.35,7.55,y,y+.45,.78,.9); for(const u of [4.35,7.43]) f.slab(u,u+.12,y,y+.45,0,.78); kit.material='iron'; for(const k of [.62,.8]) f.slab(4.35,7.55,y+k,y+k+.03,.82,.86); for(const u of [4.4,5.95,7.45]) f.slab(u,u+.04,y+.45,y+.8,.82,.86); }
      for(const u of [.1,f.l-.1]) pipe(kit,f,u,91,99.2,'limeWarm'); kit.material='timber'; f.block(0,f.l,99.2,99.35,0,.28); fenceGarage(kit,detail); fenceGaps(kit,detail); }}],
  // 2187. Ochre between white belts, four bays of stone frames.
  [160302630,{floors:[],parts:true,rows:rows(92.89,F.s2187,{0:[1.72,2.85,5.75,9.3,12.5,13.63].flatMap(u=>{ const h=u===9.3 ? .6 : .41; return [roll(u,h,93.15,94.15,.85,u===9.3 ? {grille:'bars'} : {}),win(u,h,95.6,97.3),win(u,h,98.85,99.95)]; })}),look:look('ochre','stone',.14,W),
    draw:({kit,side,detail})=>{ const f=side(0), us=[[1.72,.41],[2.85,.41],[5.75,.41],[9.3,.6],[12.5,.41],[13.63,.41]] as const; kit.material=W; f.block(0,f.l,91,92.95,0,.03); band(f,92.95,94.35,.03,us.map(([u,h])=>[u,h+.14] as const)); f.block(0,f.l,94.35,94.75,0,.03); f.block(0,f.l,94.75,94.95,0,.1); f.block(0,f.l,98.05,98.25,0,.1); f.block(0,f.l,100.2,100.4,0,.2);
      for(const u of [0,7.3,f.l-.4]) { f.block(u,u+.45,94.95,98.05,0,.08); f.block(u,u+.45,98.25,100.2,0,.08); } if(detail<2) eared(kit,f,'stone',us.map(([u,h])=>[u,h,97.3] as const)); sills(kit,f,'stone',us.flatMap(([u,h])=>[[u,h,95.45],[u,h,98.7]] as const)); pipe(kit,f,f.l-.55,93.5,100.3,W); }}],
  // 4368. One white floor, nº 13.
  [785043774,{floors:[],parts:true,rows:rows(94.23,F.s4368,{0:[win(2.25,.47,95.1,96.5),door(4.35,.44,94.3,96.5,'timber',{fanlight:true,entryLeaf:'lowFanlight',leaves:1.8}),win(6.15,.45,95.1,96.5)]}),look:look(W,S,.15,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=W; band(f,93.3,94.8,.06,[[4.35,.6]]); if(!detail) { kit.material='limeGrey'; for(const y of [94.15,94.5]) band(f,y,y+.02,.064,[[4.35,.6]]); } for(const [u,h] of [[1.95,.43],[6.3,.44]]) grate(kit,f,u-h,u+h,94.15,94.6,.06,detail);
      eared(kit,f,S,[[2.25,.47,96.5],[4.35,.44,96.5],[6.15,.45,96.5]]); sills(kit,f,S,[[2.25,.47,94.97],[6.15,.45,94.97]]); kit.material=W; f.block(0,f.l,96.98,97.15,0,.1); f.block(0,f.l,97.15,97.4,0,.22); pipe(kit,f,f.l-.1,94.3,97.2,W); }}],
  // 3319. Terracotta over a ground floor of stone, nº 15; a balcony over nearly the whole width.
  [1378300607,{floors:[],parts:true,rows:rows(94.36,F.s3319,{0:[door(.55,.4,94.4,96.5,'limeCrimson'),roll(2.2,.57,95,96,.9),door(4.25,.5,94.35,96.5,'limeCrimson'),roll(6.95,.6,95,96,.9),door(8.75,.5,94.4,96.5,'limeCrimson'),
    roll(.62,.45,97.4,98.85,.6),roll(2.3,.75,97.4,98.85,.6),{...win(4.65,.42,97.5,98.7,{grid:[4,6]}),pane:'plain'},roll(7.2,.75,97.4,98.85,.6),roll(9.1,.45,97.4,98.85,.6),
    win(.8,.48,100.95,102.4),french(2.5,.6,100.2,102.4,{colour:W}),{...win(4.65,.42,100.8,102.2,{grid:[4,6]}),pane:'plain'},french(6.9,.6,100.2,102.4,{colour:W}),win(9,.48,100.95,102.4)]}),look:look('limeTerra',S,.1,W),
    draw:({kit,side,detail})=>{ const f=side(0), g:[number,number][]=[[.55,.5],[2.2,.67],[4.25,.6],[6.95,.7],[8.75,.6]]; kit.material=S; band(f,93.4,96.65,.04,g); for(const [u,h] of [g[1],g[3]]) { f.block(u-h,u+h,93.4,94.88,0,.04); f.block(u-h,u+h,96.1,96.65,0,.04); } f.block(0,f.l,96.65,97.05,0,.09);
      if(!detail) { kit.material='limeWarm'; for(const y of [94.9,95.5,96.1]) band(f,y,y+.02,.045,g); }
      slab(kit,f,1.6,8.3,100.15,.95,S,.2); kit.material='limeTerra'; for(const [a,b] of [[1.6,3.4],[4,5.4],[6,8.3]]) f.slab(a,b,100.15,100.8,.83,.95); for(const u of [1.6,8.18]) f.slab(u,u+.12,100.15,100.8,0,.83); kit.material='iron'; f.slab(1.6,8.3,101.05,101.1,.87,.91); for(let u=1.7;u<8.3;u+=1.6) f.slab(u,u+.04,100.15,101.05,.87,.91); if(!detail) for(const [a,b] of [[3.4,4],[5.4,6]]) for(let u=a+.1;u<b;u+=.13) f.slab(u,u+.02,100.2,101.05,.88,.9);
      kit.material=S; f.block(0,f.l,102.95,103.25,0,.22); pipe(kit,f,f.l-.1,94.4,103,W); }}],
  // 4267. Three floors high, blank at the foot; painted fields join the lights of both floors.
  [1107109031,{floors:[],parts:true,rows:rows(94.84,F.s4267,{0:[2.2,5.15,8.55,11.6].flatMap(u=>[roll(u,.56,97.15,98.6,.55),roll(u,.58,100.35,101.85,.5)]),1:[french(5.4,.45,100.1,102.1,{colour:W})],2:[1.8,4.7].flatMap(u=>[win(u,.5,97.15,98.5),win(u,.5,100.35,101.75)]),3:[french(5.2,.42,99.95,101.95,{colour:W}),win(2.6,.4,100.6,101.8)]}),look:look('limeAsh',W,.07,W),
    draw:({kit,side,detail})=>{ const f=side(0), us=[2.2,5.15,8.55,11.6]; kit.material='limeGrey'; f.block(0,f.l,93.8,96.1,0,.03); kit.material=W; f.block(0,f.l,99.3,99.45,0,.08); f.block(0,f.l,102.2,102.45,0,.2);
      for(const [i,u] of us.entries()) { kit.material=i<2 ? 'limeHoney' : 'ochre'; for(const [a,b,c,e] of [[96.3,97.08,98.67,99.3],[99.45,100.28,101.92,102.2]]) { f.block(u-.95,u+.95,a,b,0,.03); f.block(u-.95,u+.95,c,e,0,.03); for(const s of [-1,1]) f.block(Math.min(u+s*.95,u+s*.65),Math.max(u+s*.95,u+s*.65),b,c,0,.03); } } sills(kit,f,W,us.flatMap(u=>[[u,.56,97.15],[u,.58,100.35]] as const));
      pipe(kit,f,f.l-.1,94.6,102.3,'rust'); for(const [s,a,b,y] of [[side(1),4.5,6.9,100.05],[side(3),4.3,6.9,99.9]] as const) { slab(kit,s,a,b,y,.8,W,.16); rail(kit,s,a,b,y,.8,detail,'ironWhite',.95); } fenceStairs(kit,detail); }}],
  // 4331. Grey blue mosaic, nº 23.
  [574709929,{floors:[],parts:true,rows:rows(94.79,F.s4331,{0:[roll(1.5,.56,96.6,98.3,.5),roll(5.05,.56,96.6,98.3,.5),door(7.55,.46,94.85,97.1,'timberDark'),roll(1.5,.54,99.75,101.05,.5),roll(5.05,.54,99.75,101.05,.5),roll(7.5,.48,99.75,101.05,.5)]}),look:look('limeDove',W,.05,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=S; band(f,93.7,95.05,.05,[[7.55,.6]]); for(const u of [1.6,5.15]) grate(kit,f,u-.45,u+.45,94.75,95.25,.05,detail); sills(kit,f,S,[1.5,5.05].map(u=>[u,.56,96.47] as const)); sills(kit,f,S,[[1.5,.54,99.62],[5.05,.54,99.62],[7.5,.48,99.62]]); laid(kit,f,7.55,.46,97.12,97.68,'timberDark',detail,3); kit.material=W; for(const u of [7,8.01]) f.block(u,u+.09,94.85,97.8,0,.08); f.block(7,8.1,97.7,97.82,0,.08); f.block(0,f.l,101.4,101.55,0,.2); for(const u of [.1,f.l-.1]) pipe(kit,f,u,94.7,101.4,W);
      if(!detail) joints(kit,f,95.1,101.4,.66,'limeAsh',[[1.5,.72,96.35,98.4],[5.05,.72,96.35,98.4],[7.55,.53,94,97.8],[1.5,.7,99.5,101.15],[5.05,.7,99.5,101.15],[7.5,.64,99.5,101.15]]); }}],
  // 4051. Green modern house: a closed bay over the garage, lights turned round the corner between white fins.
  [2047164460,{floors:[],parts:true,rows:rows(94.73,F.s4051,{0:[door(1.85,1.1,94.7,97.25,W),door(3.9,.38,94.7,97.3,W,{glazed:true,blind:undefined}),roll(6.9,1,97.3,98.6,1,{rollerFinish:'limeCream'}),roll(6.9,1,101,102.1,1,{rollerFinish:'limeCream'})],1:[roll(1.15,.75,97.3,98.6,1,{rollerFinish:'limeCream'}),roll(1.15,.75,101,102.1,1,{rollerFinish:'limeCream'}),win(7,.32,100.4,101.7),win(6.95,.32,97.6,98.2)]}),look:look('limeOlive','limeOlive',.05,W),
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1); kit.material='limeOlive'; for(const [y,b] of [[97.45,f.l],[97.95,5],[98.45,5]]) f.slab(.3,b,y,y+.1,0,.3); laid(kit,f,1.8,.42,98.75,99.3,W,detail,2);
      // The bay: its floor and cap are in the body, the strip of glass runs round three sides.
      kit.material='glass'; f.slab(.35,4.75,101.3,102.15,.05,.95); kit.material=W; if(detail<2) for(let u=.32;u<4.8;u+=.88) f.slab(u,u+.07,101.3,102.15,.93,.98); f.slab(.3,4.8,101.28,101.36,.93,1.02); f.slab(.3,4.8,99.84,99.94,0,1.02);
      // Ribs between the lights at the corner.
      kit.material='limeOlive'; for(const y of [97.2,100.9]) { for(const u of [5.85,6.5,7.15,7.8]) f.block(u,u+.09,y,y+1.5,0,.2); for(const u of [.38,1,1.62]) g.block(u,u+.09,y,y+1.5,0,.2); f.block(5.8,f.l,y-.1,y,0,.24); f.block(5.8,f.l,y+1.5,y+1.6,0,.24); g.block(0,2,y-.1,y,0,.24); g.block(0,2,y+1.5,y+1.6,0,.24); }
      // The balcony right of the bay has a round end.
      { const n=detail ? 8 : 16, c=f.point(6,0), R=1, p=(i:number):P=>{ const t=i/n*Math.PI/2; return [c[0]+f.n[0]*R*Math.cos(t)+(f.point(1,0)[0]-f.point(0,0)[0])*R*Math.sin(t),c[1]+f.n[1]*R*Math.cos(t)+(f.point(1,0)[1]-f.point(0,0)[1])*R*Math.sin(t)]; };
        for(const [y0,y1] of [[99.75,99.92],[102.2,102.4]]) { kit.material=W; f.slab(4.8,6,y0,y1,0,1); for(let i=0;i<n;i++) { const a=p(i), b=p(i+1), v=(q:P,y:number)=>new Vector3(q[0],y,q[1]), out=new Vector3((a[0]+b[0])/2-c[0],0,(a[1]+b[1])/2-c[1]).normalize(); kit.tri(v(c,y1),v(a,y1),v(b,y1),new Vector3(0,1,0)); kit.tri(v(c,y0),v(a,y0),v(b,y0),new Vector3(0,-1,0)); kit.quad(v(a,y0),v(b,y0),v(b,y1),v(a,y1),out); } }
        kit.material='ironWhite'; for(const y of [100.2,100.5,100.8]) { f.slab(4.8,6,y,y+.05,.94,.99); for(let i=0;i<n;i++) bar(kit,p(i),p(i+1),[y,y],[y+.05,y+.05],.02); } laid(kit,f,5.35,.4,99.95,102,W,detail,1); }
      laid(kit,g,5.15,.5,99.3,101.9,W,detail,3,'glass',0,7); if(detail<2) { kit.material=S; for(const [a,b] of [[1.3,1.34],[1.83,1.87],[2.36,2.4]]) f.block(a,b,94.75,97.25,-.13,-.1); kit.material='dark'; for(const u of [1.02,1.57,2.1,2.66]) f.block(u-.14,u+.14,96.75,97.05,-.13,-.1); } pipe(kit,g,2.7,94.5,102.3,W); fenceYard(kit,detail); }}],
  // 3957. Grey and white tiles, nº 30.
  [1353036788,{floors:[],parts:true,rows:rows(94.95,F.s3957,{0:[roll(1.08,.44,95.95,96.85,1),door(3.55,.48,94.95,96.85,'timberDark'),roll(5.95,.38,95.95,96.85,1),roll(7.7,.38,95.95,96.85,1),win(1.05,.4,98,99,{pane:'plain'}),french(3.65,.44,97.25,99.1,{colour:W}),win(6.05,.38,98,99,{pane:'plain'}),win(7.75,.38,98,99,{pane:'plain'})]}),look:look('azulejoWhite',S,.12,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=W; band(f,94.2,95.7,.04,[[3.55,.6]]); rail(kit,f,3.05,4.25,97.25,.16,detail,'ironWhite',.9); sills(kit,f,S,[[1.05,.4,97.88],[6.05,.38,97.88],[7.75,.38,97.88],[1.08,.44,95.83],[5.95,.38,95.83],[7.7,.38,95.83]]); kit.material='timber'; f.block(0,f.l,99.22,99.36,0,.18); pipe(kit,f,f.l-.08,94.9,99.3,'timber');
      // The pattern of the tiles: a grey diamond to every four of them.
      if(!detail) { kit.material='limeGrey'; for(let y=95.8;y<99.1;y+=.28) for(let u=.18;u<f.l-.15;u+=.28) if(!([[1.08,.6,95.75,97],[3.55,.64,94,97],[5.95,.54,95.75,97],[7.7,.54,95.75,97],[1.05,.56,97.8,99.15],[3.65,.6,97.1,99.3],[6.05,.54,97.8,99.15],[7.75,.54,97.8,99.15]] as const).some(([c,h,a,b])=>u+.2>c-h && u<c+h && y+.2>a && y<b)) f.block(u,u+.2,y,y+.2,0,.006); } }}],
  // 4899. Pale yellow over an orange foot.
  [830479091,{floors:[],parts:true,rows:rows(94.93,F.s4899,{0:[roll(1.2,.46,95.75,96.85,1),french(3.15,.46,94.95,96.9,{colour:W}),roll(5.4,.47,95.8,96.85,.5,{grille:'bars'}),door(7.8,.5,94.95,96.9,W),roll(1.1,.42,97.9,98.95,.7),roll(5.35,.42,97.9,98.95,.7),roll(7.9,.42,97.9,98.95,.7)]}),look:look('limeFaint',W,.09,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limePeach'; band(f,94.2,95.65,.03,[[3.15,.55],[7.8,.59]]); kit.material='limeGrey'; for(const [u,h,y] of [[5.4,.56,95.65],[7.8,.59,94.9]]) { f.block(u-h-.16,u-h,y,97,0,.05); f.block(u+h,u+h+.16,y,97,0,.05); f.block(u-h-.16,u+h+.16,96.98,97.14,0,.05); } if(!detail) for(const u of [4.3,6.6]) grate(kit,f,u-.2,u+.2,95.1,95.3,.03,detail); kit.material=W; f.block(0,f.l,99.4,99.55,0,.18); for(const u of [.08,f.l-.08]) pipe(kit,f,u,94.9,99.5,W); sills(kit,f,W,[1.1,5.35,7.9].map(u=>[u,.42,97.78] as const)); }}],
  // 7880. The narrow white house.
  [32125017,{floors:[],parts:true,rows:rows(95.06,F.s7880,{0:[french(1.6,.46,95,96.85,{colour:W}),roll(1.5,.5,98.15,99.45,.55)]}),look:look(W,'limeGrey',.17,W),draw:({kit,side})=>{ const f=side(0); kit.material='limeGrey'; f.block(0,1,94.3,95.6,0,.04); f.block(2.25,f.l,94.3,95.6,0,.04); sills(kit,f,'limeGrey',[[1.5,.5,98]]); }}],
  // 6130. Bare render the colour of earth, lintels of brick.
  [1814226256,{floors:[],parts:true,rows:rows(95.17,F.s6130,{0:[door(1.35,.45,95.05,97,'timber'),win(3.05,.46,95.85,97),win(4.8,.46,95.85,97),win(1.35,.45,98.4,99.5),win(3.05,.45,98.4,99.5),win(4.8,.45,98.4,99.5)],2:[win(2.2,.42,96.4,97.5),win(4.6,.45,96.4,97.5),win(3.1,.45,98.5,99.6)]}),look:look('earth','earth',.04,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeMadder'; band(f,94.3,95.7,.03,[[1.35,.52]]); kit.material='brickGlazed'; for(const u of [1.35,3.05,4.8]) for(const y of [97.05,99.55]) f.block(u-.6,u+.6,y,y+.2,0,.03); kit.material='limeWarm'; for(const y of [97.4,98.15]) f.block(0,f.l,y,y+.08,0,.04); sills(kit,f,'limeWarm',[3.05,4.8].map(u=>[u,.46,95.83] as const)); kit.material='concrete'; f.slab(0,f.l,101.5,101.58,-.24,.06); if(!detail) pipe(kit,f,f.l-.08,95,101.3,'limeSmoke'); }}],
  // 4821. Pink, a hood of tiles over the wide light and a lean-to over the one above it.
  [493301531,{floors:[],parts:true,rows:rows(95.59,F.s4821,{0:[win(1.35,.5,96.3,97.3),door(3.3,.42,95.4,97.5,W,{glazed:true,blind:undefined}),roll(5.35,.5,96.3,97.3,.5),roll(7.75,.9,96.3,97.2,.5),roll(1.2,.5,99.3,100.5,.6),roll(5.3,.52,99.3,100.5,.6),roll(7.8,.46,98.85,99.9,.6)]}),look:look('limeRosa',W,.12,W),
    draw:({kit,side})=>{ const f=side(0); kit.material='limeSmoke'; band(f,94.5,95.8,.03,[[3.3,.55]]); sills(kit,f,W,[[1.35,.5,96.18],[5.35,.5,96.18],[7.75,.9,96.18],[1.2,.5,99.18],[5.3,.52,99.18],[7.8,.46,98.73]]);
      const v=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); }, up=new Vector3(f.n[0]*.4,1,f.n[1]*.4).normalize(); kit.material='tile'; for(const [a,b,y,t,out] of [[6.65,8.85,97.5,.35,.5],[6,8.9,100.1,.45,.55]]) { kit.quad(v(a,y,out),v(b,y,out),v(b,y+t,0),v(a,y+t,0),up); kit.quad(v(a,y-.06,out),v(b,y-.06,out),v(b,y+t-.06,0),v(a,y+t-.06,0),up.clone().negate()); f.slab(a,b,y-.06,y,out-.04,out); } }}],
  // 3638. A grey modern front, a slatted strip for the stairs at its left end.
  [58795003,{floors:[],parts:true,rows:rows(95.97,F.s3638,{0:[door(.55,.45,95.85,98.4,'slateDark'),win(2.78,.95,97.35,98.5,{pane:'plain',grid:[2,1]}),win(5.75,1.05,97.35,98.5,{pane:'plain',grid:[2,1]}),door(7.95,.7,95.65,98.5,'slateDark',{glazed:true,blind:undefined}),{...win(.55,.45,99.45,101.7,{grid:[1,8]}),pane:'plain' as const},win(2.78,.95,100.5,101.7,{pane:'plain',grid:[2,1]}),win(7.55,1.15,100.5,101.7,{pane:'plain',grid:[2,1]})]}),look:look('limeDove','slateDark',.04,'slateDark'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='slateDark'; f.block(3.8,6.35,100.46,101.74,0,.03); f.block(.06,1.04,98.44,99.4,0,.03); f.block(.06,1.04,101.74,102.9,0,.03); kit.material='limeSmoke'; f.block(1.1,f.l,99.15,99.19,0,.01); f.block(0,f.l,103.15,103.22,-.22,.05); if(!detail) { kit.material='sheetGrey'; for(let y=99.55;y<101.7;y+=.18) f.block(.1,1,y,y+.05,-.06,-.02); } }}],
  // 4258. Brown glazed tiles to the floor of the balcony, cream over them.
  [1078434523,{floors:[],parts:true,rows:rows(96.48,F.s4258,{0:[win(2,.55,97.85,99,{grille:'bars'}),door(3.6,.55,96.25,99,'sheetGrey'),win(5.5,.95,97.85,99,{grille:'bars',grid:[3,1]}),door(7.6,.54,96,99,W),win(1.97,.64,101.3,102.45),french(6.1,.95,100.5,102.45,{colour:W})]}),look:look('limeFaint',W,.05,W),
    draw:({kit,side,detail})=>{ const f=side(0), g:[number,number][]=[[2,.6],[3.6,.6],[5.5,1],[7.6,.59]]; kit.material='brickGlazed'; band(f,96.9,99.1,.03,g); for(const [u,h] of [g[0],g[2]]) f.block(u-h,u+h,96.9,97.75,0,.03); f.block(0,f.l,99.1,100.1,0,.03); kit.material='timberDark'; band(f,95,96.9,.05,[g[1],g[3]]);
      slab(kit,f,4.9,8.85,100.45,.9,'limeFaint',.2); rail(kit,f,4.95,8.8,100.45,.9,detail,'timber',.95); kit.material='tile'; f.block(0,f.l,103.45,103.65,0,.3); pipe(kit,f,.1,96.3,103.3,'timber'); }}],
  // 1295. The long house: the same flats on either side of two stairs.
  [1604525431,{floors:[],parts:true,rows:rows(95.54,F.s1295,{0:[...[2.2,6,8.7,16.8,19.5,23.3].flatMap(u=>{ const outer=u<3 || u>23, h=outer ? .75 : .55, g={grid:[outer ? 3 : 2,1] as const}; return [win(u,outer ? .77 : .5,96.92,97.46,g),win(u,h,outer ? 98.9 : 98.95,outer ? 100.3 : 100.15,g),win(u,h,102.2,103.65,g)]; }),
    door(11.8,.5,95.45,98.35,'timber'),door(13.75,.5,95.4,98.35,'timber'),...[11.35,14.2].map(u=>({...win(u,.5,98.95,100.3,{grid:[4,5]}),pane:'plain' as const})),french(11.35,.5,101.85,103.7,{colour:W}),french(14.2,.5,101.85,103.7,{colour:W})],
    1:[door(5.3,.45,97.75,100.4,W)],2:Array.from({length:7},(_,i)=>3.35+3.1*i).flatMap(u=>[win(u,.5,96.15,97.15),win(u,.5,98.95,100.15),win(u,.5,102.2,103.6)]),3:[door(5.2,.45,97.75,100.4,W)]}),look:look('limeFaint',W,.08,W),
    draw:({kit,side,detail})=>{ const f=side(0), us=[2.2,6,8.7,16.8,19.5,23.3]; kit.material='limeSteel'; { const s=side(2); s.block(0,s.l,93,96.07,0,.04); s.block(0,s.l,97.23,97.6,0,.04); band(s,96.07,97.23,.04,Array.from({length:7},(_,i)=>[3.35+3.1*i,.58] as const)); } let at=0; for(const [u,h,y] of [...us.map(u=>[u,(u<3 || u>23 ? .77 : .5)+.08,1] as const),[11.8,.58,0] as const,[13.75,.58,0] as const].sort((a,b)=>a[0]-b[0])) { f.block(at,u-h,94,97.6,0,.04); if(y) { f.block(u-h,u+h,94,96.84,0,.04); f.block(u-h,u+h,97.54,97.6,0,.04); } at=u+h; } f.block(at,f.l,94,97.6,0,.04);
      sills(kit,f,W,us.filter(u=>u>3 && u<23).flatMap(u=>[[u,.55,98.95],[u,.55,102.2]] as const),.12,.25);
      for(const u of [2.2,23.3]) for(const y of [98.5,101.8]) { slab(kit,f,u-1.05,u+1.05,y,.62,W,.22,[u-.7,u+.7]); rail(kit,f,u-1.05,u+1.05,y,.62,detail,'ironWhite',.6); } slab(kit,f,10.4,15.1,101.8,.95,W,.18,[10.8,12.75,14.7]); rail(kit,f,10.4,15.1,101.8,.95,detail,'ironWhite',.9); slab(kit,f,10.5,15,100.75,.55,'concrete',.14);
      // A bar across every light of the two upper floors, a hand under its head.
      if(detail<2) { kit.material=W; for(const u of us) { const outer=u<3 || u>23, h=outer ? .75 : .55; for(const y of [outer ? 99.88 : 99.75,103.2]) f.slab(u-h,u+h,y,y+.07,-.1,-.02); } }
      // The doors on the stairs at both ends: a light over the leaf, small square lights in it.
      for(const [k,u] of [[1,5.3],[3,5.2]] as const) { const g=side(k); kit.material='limeGrey'; g.block(u-.52,u+.52,101.35,104.06,0,.03); kit.material=W; g.block(u-.42,u+.42,101.35,104,.03,.05); if(detail<2) { kit.material='glass'; g.slab(u-.39,u+.39,99.8,100.3,-.1,-.04); g.slab(u-.36,u+.36,103.42,103.92,.05,.07); if(!detail) for(const [x,y] of [[.06,101.75],[.12,102],[0,102],[-.06,102.25],[.06,102.25],[.1,102.5],[.02,102.72],[.12,102.85]]) g.slab(u+x-.04,u+x+.04,y,y+.13,.05,.065); } kit.material=W; g.block(u-.88,u+.88,104.5,104.75,0,.55); }
      // The gallery at the back stands on posts; how far it runs along the wall is assumed.
      { const g=side(2), a=g.l-6; kit.material=W; g.block(a,g.l,97.85,98.2,0,1.05); g.block(a,g.l,101.05,101.25,0,1.05); g.slab(a,g.l,101.25,101.9,.95,1.05); for(const u of [a,g.l-.1]) g.slab(u,u+.1,101.25,101.9,0,.95); for(const u of [a,a+2.95,g.l-.12]) { g.slab(u,u+.12,98.2,101.05,.93,1.05); g.slab(u,u+.12,93,97.85,.93,1.05); } }
      // One white frame holds both doors.
      kit.material=W; for(const u of [11.1,12.66,14.35]) f.block(u,u+.18,95,98.5,0,.14); f.block(11.1,14.53,98.43,98.6,0,.4); for(const u of [.12,f.l-.12]) pipe(kit,f,u,95,105.3,W); for(const k of [0,1,2,3]) { const s=side(k); kit.material=W; s.block(0,s.l,105.2,105.45,0,.3); } fenceNorth(kit,detail); }}],
  // Yards: bare low walls.
  ...([[1858357369,89.37,2.53,4,'limeAsh'],[2100960606,92.09,1.81,4,'limeSmoke'],[522932022,94.79,2.56,4,W],[1344378778,94.1,.4,4,'concrete']] as const).map(([seed,base,tall,n,wall]):[number,Front]=>[seed,{floors:[],parts:true,rows:rows(base,[tall],Object.fromEntries(Array.from({length:n},(_,i)=>[i,[]]))),look:look(wall,wall,.05,W)}]),
  // 1933. The wall of its deck on this street; the doors in it are drawn with the garage.
  [1093771494,{floors:[],parts:true,rows:rows(95.25,[3,1.7],{2:[]}),look:look(W,S,.1,W)}],
]);
