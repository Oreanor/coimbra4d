import { frontMoved, roofMoved } from './sameHouse.ts';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import * as THREE from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { glazed, line, type Wall } from './saragoca510.ts';
import { arched, crest, dormer, front, G21, G23, hood, poly, rails } from './bandeira540.ts';
import { caps, railed, solid } from './figueiraFoz538.ts';
import { bowedRail, canopy, cove, swell } from './almeida566.ts';
import { almeida604Roofs } from './almeida604Roofs.ts';

// Rua Doutor António José de Almeida, nº 125–157 and nº 118–144, 2026: part three of four.
// Fronts off the Street View of June and September 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-antonio-jose-de-almeida/facades-604.md. Metres along the front from its left end, heights over the floor of the house.

/** A plain light over the boards of a door. */
const LIGHT={transom:true,lowTransom:true};
const G31={grid:[3,1] as const}, DARK={grid:[2,3] as const,frame:'timberDark'}, BROWN={grid:[2,3] as const,frame:'timber'};
/** A stone under a light that hangs down in scallops, the sill above it. */
const aprons=(f:Wall,us:readonly number[],half:number,y:number)=>{ for(const u of us) { f.slab(u-half-.06,u+half+.06,y-.1,y,0,.14); f.block(u-half,u+half,y-.24,y-.1,0,.05); for(const s of [-1,1]) f.block(u+s*(half-.13)-.11,u+s*(half-.13)+.11,y-.36,y-.24,0,.05); } };
/** Ears on a surround, at its head. */
const ears=(f:Wall,us:readonly number[],half:number,y:number)=>{ for(const u of us) for(const s of [-1,1]) f.block(u+s*half-.07,u+s*half+.07,y-.3,y,0,.05); };
/** Small blocks in a row under a cornice. */
const dentils=(f:Wall,l:number,y:number,detail:number)=>{ if(detail<2) for(let u=.1;u<l-.1;u+=detail ? .6 : .24) f.slab(u,u+.13,y,y+.14,0,.13); };
/** A narrow roof of tiles that rises in one wave over a light. */
const wave=(kit:MeshKit,f:Wall,u:number,half:number,y:number,rise:number,detail:number)=>{
  const n=detail ? 6 : 12, at=(i:number)=>{ const t=i/n; return [u-half+2*half*t,y+rise*Math.sin(Math.PI*t)**2] as const; };
  for(let i=0;i<n;i++) { const a=at(i), b=at(i+1); kit.material='limeCream'; poly(kit,f,[[a[0],a[1]-.12],[b[0],b[1]-.12],b,a],0,.36); kit.material='tile'; poly(kit,f,[a,b,[b[0],b[1]+.12],[a[0],a[1]+.12]],0,.45); }
};
/** A front garden: a low wall with a rail on it, the gate between two posts, more posts where they stand. */
const garden=(kit:MeshKit,f:Wall,a:number,b:number,y:number,top:number,rail:number,at:number,detail:number,{wall,iron,gate,posts=[]}:{wall:string;iron:string;gate?:readonly [number,number];posts?:readonly number[]})=>{
  for(const [p,q] of gate ? [[a,gate[0]],[gate[1],b]] : [[a,b]]) { if(q-p<.3) continue; kit.material=wall; f.slab(p,q,y-1.8,y+top,at-.1,at+.1); kit.material=iron; rails(f,p+.05,q-.05,y+top,y+top+rail,at,detail,.16); }
  if(gate) { kit.material=iron; rails(f,gate[0]+.22,gate[1]-.22,y-.3,y+top+rail,at,detail,.16); }
  kit.material='limeGrey'; for(const u of [...gate ?? [],...posts]) f.slab(u-.2,u+.2,y-1.8,y+top+rail+.25,at-.2,at+.2);
};
/** The same wall for what stands by the pavement, moved out to the line the orthophoto shows. */
const out=(f:Wall,by:number):Wall=>({...f,slab:(a,b,y0,y1,p,q)=>f.slab(a,b,y0,y1,p+by,q+by)});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
/** A stretch of garden wall that runs askew: its ends along the front and out from it. */
const askew=(kit:MeshKit,f:Wall,[u0,o0]:readonly [number,number],[u1,o1]:readonly [number,number]):Wall=>{ const l=Math.hypot(u1-u0,o1-o0), c=(u1-u0)/l, s=(o1-o0)/l, q=(u:number,d:number,h:number)=>{ const [x,z]=f.point(u0+c*u-s*d,o0+s*u+c*d); return new THREE.Vector3(x,h,z); };
  return {...f,l,slab:(a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>{ const ring=(h:number)=>[q(a,d0,h),q(a,d1,h),q(b,d1,h),q(b,d0,h)]; kit.loft(ring(y0),ring(y1),[true,true]); }} as Wall; };
/** Rusty bars of iron between posts, two strips of lattice among them. */
const lattice=(kit:MeshKit,f:Wall,a:number,b:number,y:number,at:number,detail:number)=>{
  kit.material='rust'; for(const t of [0,.22,.48,.7]) f.slab(a,b,y+t,y+t+.035,at-.02,at+.02);
  if(!detail) for(const t of [.035,.515]) { const n=Math.max(2,Math.round((b-a)/.1)); for(let i=1;i<n;i++) { const u=a+(b-a)*i/n; f.slab(u-.008,u+.008,y+t,y+t+.19,at-.01,at+.01); } }
};

/** A moulding carried along a line of the plan and mitred at each bend. `line` runs as the walls do from the left of who looks at them, `profile` [out, height] from the wall below round to the wall above. */
const sweep=(kit:MeshKit,line:readonly (readonly [number,number])[],profile:readonly (readonly [number,number])[])=>{
  const n=line.slice(1).map((b,i)=>{ const a=line[i], l=Math.hypot(b[0]-a[0],b[1]-a[1]); return [(a[1]-b[1])/l,(b[0]-a[0])/l] as const; });
  const at=(i:number,d:number,y:number)=>{ const p=n[Math.max(0,i-1)], q=n[Math.min(n.length-1,i)], k=d/(1+p[0]*q[0]+p[1]*q[1]); return new THREE.Vector3(line[i][0]+(p[0]+q[0])*k,y,line[i][1]+(p[1]+q[1])*k); };
  for(let j=0;j+1<profile.length;j++) { const [d,y]=profile[j], [e,v]=profile[j+1];
    n.forEach(([x,z],i)=>kit.quad(at(i,d,y),at(i+1,d,y),at(i+1,e,v),at(i,e,v),new THREE.Vector3(x*(v-y),d-e,z*(v-y))));
    if(Math.abs(v-y)>.01 && e>-.1) for(const [i,s] of [[0,-1],[n.length,1]]) { const a=line[i ? i-1 : 0], b=line[i || 1]; kit.quad(at(i,-.02,y),at(i,d,y),at(i,e,v),at(i,-.02,v),new THREE.Vector3((b[0]-a[0])*s,0,(b[1]-a[1])*s)); } }
};
/** A front on another wall of the outline than the first. */
const onWall=(k:number,own:Front,more:Front['rows']):Front=>({...own,rows:{...more,[k]:own.rows[0]},draw:own.draw && (x=>own.draw!({...x,side:j=>x.side(j ? j : k)}))});
/** The pink pair, nº 127 and 129: stone surrounds with scallops, a bellied balcony, a frieze of blue tiles. `turn` puts the door at the other end. */
const pink=(turn:boolean,[g0,g1,u0,u1,foot,tile]:readonly number[]):Front=>{
  const l=turn ? 8.9 : 8.8, at=(u:number)=>turn ? l-u : u, L=at(1.45), M=at(4.1), R=at(6.9), [a,b]=[at(2.3),at(5.3)].sort((p,q)=>p-q);
  return front({length:l,floors:[foot-.05,8.43-foot+.05-(turn ? .4 : 0)],
    rows:[[w(L,.42,g0,g1,G23),w(M,.42,g0,g1,G23),boards(R,.5,g1,'white',{...LIGHT})].sort((p,q)=>p.u-q.u),[w(L,.42,u0,u1,G23),w(M,.44,foot+.05,u1,G23),w(R,.42,u0,u1,G23)].sort((p,q)=>p.u-q.u)],
    more:turn ? {} : {3:[[],[]]},look:{wall:'limeRosa',low:'limeRosa',band:'limeCream',wide:.2,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      kit.material='limeCream'; around(0,l,-.5,.75,.04); kit.material='limeOld'; for(const [p,q] of [[0,.38],[l-.38,l]]) f.block(p,q,y+.75,y+tile,0,.05);
      if(detail<2) { kit.material='limeCream'; aprons(f,[L,R],.62,y+u0-.2); aprons(f,[L,M],.62,y+g0-.2); ears(f,[L,M,R],.66,y+u1+.2); ears(f,[L,M],.66,y+g1+.2); }
      kit.material='azulejo'; f.block(0,l,y+tile,y+tile+.38,0,.02); if(!detail) { kit.material='white'; for(let u=.12;u<l;u+=.3) { f.block(u-.05,u+.05,y+tile+.08,y+tile+.3,.02,.026); } }
      for(const [t,h,o] of [[tile-.1,.1,.06],[tile+.38,.18,.14],[tile+.56,.2,.26]] as const) line(kit,f,'limeCream',y+t,y+t+h,o);
      kit.material='limeAsh'; f.slab(-.02,l+.02,y+tile+.76,y+tile+.88,.28,.42);
      // Only the front is pink: the blank wall on the passage of nº 127 is white up to its gable.
      if(!turn) { const g=side(3); kit.material='white'; poly(kit,g,[[0,y-1.2],[g.l,y-1.2],[g.l,y+8.35],[6.43,y+10.4],[0,y+8.35]],0,.02); }
      bowedRail(kit,f,a,b,y+foot,.95,detail,{tall:1.15}); if(detail<2) { kit.material='limeTan'; for(const s of [-1,1]) f.slab(M+s*.75-.12,M+s*.75+.12,y+foot-.62,y+foot-.28,0,.6); }
    }});
};
/** One of the low old houses, nº 133–143: three axes, a door in the middle, two dormers. */
type Low={length:number;eaves:number;rows:Parameters<typeof front>[0]['rows'];more?:Parameters<typeof front>[0]['more'];look:Parameters<typeof front>[0]['look'];plinth?:readonly [number,string];belt?:readonly [number,number,string];cornice:readonly (readonly [number,number,number,string])[];dormers:readonly Parameters<Dormer>[3][]};
type Dormer=(kit:MeshKit,f:Wall,y:number,o:{u:number;half:number;foot:number;top:number;face:number;wall:string;frame:string;peak:number;deep:number},detail:number)=>void;
const roofLight:Dormer=(kit,f,y,{u,half,foot,top,...more},detail)=>dormer(kit,f,u,half,y+foot,y+top,more.face,detail,more);
const low=({length,eaves,rows,more,look,plinth,belt,cornice,dormers}:Low):Front=>front({length,floors:[eaves],rows,more,look,
  draw:({kit,f,y,around,detail})=>{
    if(plinth) { kit.material=plinth[1]; around(0,length,-.5,plinth[0],.04); } if(belt) line(kit,f,belt[2],y+belt[0],y+belt[1],.04);
    for(const [a,b,o,c] of cornice) line(kit,f,c,y+a,y+b,o); for(const q of dormers) roofLight(kit,f,y,q,detail);
  }});
/** The blocks of the fifties, nº 149 and 151, one the mirror of the other: the stair between fluted strips, broad lights on brackets, a round corner behind. */
const twins=(l:number,turn:boolean,more:Record<number,Parameters<typeof front>[0]['rows']>):Front=>{
  const at=(u:number)=>turn ? l-u : u, W=[4.9,7.9].map(at), S=at(1.15), flip=<T extends {u:number}>(r:T[])=>r.sort((a,b)=>a.u-b.u);
  return front({length:l,floors:[3.9,3.3,5],
    rows:[flip([boards(S,.5,3.85,'doorGreen',{y0:1.55,glazed:true,blind:false}),roll(W[0],.82,2.5,3.9,.97),roll(W[1],.82,2.5,3.9,.97)]),flip([w(S,.48,5.9,7.1,G31),roll(W[0],.82,5.75,7.05,.6,G31),roll(W[1],.82,5.75,7.05,.97)]),flip([w(S,.48,9.1,10.45,G31),roll(W[0],.82,9.2,10.4,.35,G31),roll(W[1],.82,9.2,10.4,.97)])],
    more,look:{wall:'teotonioPale',low:'teotonioPale',band:'limeCream',wide:.07,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      kit.material='limeAsh'; around(0,l,-.6,1.45,.05); for(const t of [3.95,7.2,10.55]) line(kit,f,'limeCream',y+t,y+t+.1,.05); for(const [t,h,o] of [[11.1,.3,.06],[11.6,.3,.16],[11.85,.3,.34]] as const) line(kit,f,'limeCream',y+t,y+t+h,o); kit.material='tile'; f.slab(-.02,l+.02,y+12.14,y+12.28,-.2,.46);
      if(detail<2) { kit.material='limeCream'; for(const u of W) for(const t of [5.62,9.07]) { f.slab(u-1.1,u+1.1,y+t-.12,y+t,0,.42); for(const s of [-.75,.75]) f.slab(u+s-.12,u+s+.12,y+t-.32,y+t-.12,0,.3); } for(const u of W) f.slab(u-.95,u+.95,y+2.32,y+2.44,0,.14); for(const t of [5.72,8.92]) f.slab(S-.62,S+.62,y+t,y+t+.1,0,.14); }
      // The bay of the stair between strips with three flutes each.
      for(const s of [-1,1]) { const c=S+s*.98; kit.material='limeCream'; f.block(c-.24,c+.24,y+1.5,y+11.1,0,.1); if(detail<2) for(const k of [-.16,0,.16]) f.block(c+k-.045,c+k+.045,y+4.6,y+11.1,.1,.16); }
      canopy(kit,f,S-.85,S+.85,y+4.25,.9,'limeCream'); kit.material='limeGrey'; for(let i=0;i<8;i++) f.slab(S-.75,S+.75,y-.6,y+1.5-i*.2,i*.28,(i+1)*.28+.3);
      for(const s of [-1,1]) for(let i=0;i<7;i++) f.slab(S+s*.9-.1,S+s*.9+.1,y-.6,y+2.1-i*.24,.3*i,.3*(i+1));
      for(const k of Object.keys(more).map(Number)) { const g=side(k); kit.material='limeCream'; for(const t of [3.95,7.2,10.55]) g.block(0,g.l,y+t,y+t+.1,0,.05); g.block(0,g.l,y+11.6,y+12.1,0,.12); }
      const own={wall:'limeCream',iron:'iron'}; garden(kit,f,turn ? -6.3 : 0,turn ? l : 7,y,.5,.7,4.5,detail,{...own,gate:turn ? [l-1.9,l-.4] : [.4,1.9],posts:turn ? [-6.3,-3.3,3.4] : [5.5]});
      // It goes round the corner into Rua Machado de Castro, bushes behind it, up to the drive.
      if(!turn) { const line=[[7,4.5],[10.9,3.5],[14.6,1.59],[16.68,-0.72],[17.82,-3.41],[19.23,-8.23],[20.97,-13.35]] as const; for(const i of range(6)) { const g=askew(kit,f,line[i],line[i+1]); garden(kit,g,-.06,g.l+.06,y,.5,.7,0,detail,{...own,posts:i===0 ? [3.4] : i===5 ? [g.l-.2] : []}); if(i>1) { kit.material='hedge'; g.slab(0,g.l,y-.5,y+1.35,-1,-.15); } } }
    }});
};

const fronts=new Map<number,Front>([
  // ---- north side, from the west ----------------------------------------------------------------------------------
  // 3763, nº 125. The unkept elder of the pink pair: cream plaster gone brown, a red door, blinds down below.
  [352665068,front({length:8.9,floors:[3.45,3.79],
    rows:[[boards(1.6,.48,2.8,'doorMaroon'),roll(4.3,.48,.9,2.65,.85),roll(6.9,.48,.9,2.65,.97)],[w(1.45,.4,4.45,6.15,G23),w(4.35,.42,3.55,6.15,G23),w(7,.4,4.45,6.15,G23)]],
    // On the passage one axis far back: a small light below, a narrow window over it, a slit under the verge.
    more:{1:[[w(4.5,.28,2.2,2.72)],[w(4.5,.4,.6,2.35,G23)]]},
    look:{wall:'limeFaint',low:'limeFaint',band:'limeTan',wide:.18,frame:'limeCream'},
    draw:({kit,f,side,y,detail})=>{
      if(detail<2) { kit.material='timberDark'; side(1).block(4.08,4.3,y+7.05,y+7.7,0,.03); }
      if(detail<2) { kit.material='limeTan'; aprons(f,[1.45,7],.58,y+4.27); ears(f,[1.45,4.35,7],.62,y+6.33); }
      line(kit,f,'limeTan',y+6.75,y+6.85,.05); kit.material='limeWarm'; dentils(f,8.9,y+6.88,detail); line(kit,f,'limeTan',y+7.02,y+7.16,.2); kit.material='limeWarm'; f.slab(-.02,8.92,y+7.14,y+7.26,.28,.42);
      bowedRail(kit,f,2.85,5.85,y+3.48,.95,detail,{tall:1.1}); if(detail<2) { kit.material='limeTan'; for(const u of [3.6,5.1]) f.slab(u-.12,u+.12,y+2.9,y+3.2,0,.6); }
    }})],
  [2048584804,pink(false,[1.4,3.35,5.1,6.9,4.1,7.4])],
  [720731438,pink(true,[.85,2.8,4.6,6.45,3.5,7])],
  // 4338, nº 133. White, a door of white boards, a buff foot, two white dormers with points.
  [2070354132,low({length:8.4,eaves:5.82,rows:[[w(1.35,.43,1.75,3.85,G23),boards(3.95,.56,3.85,'white',{...LIGHT}),w(6.7,.43,1.75,3.85,G23)]],
    look:{wall:'limeOld',low:'limeOld',band:'limeCream',wide:.2,frame:'white'},plinth:[1.2,'limeTan'],belt:[5,5.13,'limeCream'],cornice:[[5.55,5.7,.1,'limeCream'],[5.7,5.85,.24,'limeCream']],
    dormers:[1.6,6.5].map(u=>({u,half:.62,foot:5.85,top:7.15,face:-.35,wall:'limeOld',frame:'white',peak:.62,deep:2.4}))})],
  // 4417. White; its two dormers stand on the front wall and break the eaves.
  [1317945552,front({length:8,floors:[5.05],
    rows:[[w(1.1,.44,1,3,G23),boards(3.9,.56,3.05,'white',{...LIGHT}),w(6.45,.44,1,3,G23)]],look:{wall:'limeOld',low:'limeOld',band:'limeCream',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeAsh'; around(0,8,-.5,.5,.04); for(const u of [1.1,6.45]) { f.block(u-.5,u+.5,y+.02,y+.3,0,.05); } kit.material='white'; for(const u of [.2,7.3]) f.slab(u-.04,u+.04,y+.1,y+4.9,.02,.1);
      for(const [a,b] of [[1.8,5.7],[7.15,8]]) { kit.material='limeCream'; f.slab(a,b,y+4.75,y+4.95,0,.18); kit.material='white'; f.slab(a,b,y+4.93,y+5.05,.2,.34); }
      for(const u of [1.1,6.4]) { dormer(kit,f,u,.68,y+4.1,y+6.35,.03,detail,{wall:'limeOld',peak:.68,deep:2.9}); if(detail<2) { kit.material='limeCream'; f.slab(u-.6,u+.6,y+4.05,y+4.2,0,.17); } }
    }})],
  // 4099, 4259 and 6062, nº 137–141. One long low wall, unkept: plaster off in patches, red doors, old dormers of wood.
  [62453932,low({length:8.9,eaves:4.95,rows:[[w(1.5,.42,1,2.95,{pane:'shutter',colour:'shutter'}),boards(4,.56,2.95,'doorMaroon',{...LIGHT}),w(6.6,.42,.95,2.95,G23)]],
    look:{wall:'limeFaint',low:'limeFaint',band:'limeTan',wide:.17,frame:'limeCream'},plinth:[.45,'limeSmoke'],cornice:[[4.5,4.62,.06,'limeTan'],[4.7,4.84,.2,'slateDark']],
    dormers:[{u:1.9,half:.52,foot:4.95,top:6.2,face:-.5,wall:'limeOld',frame:'white',peak:.45,deep:2},{u:6.6,half:.52,foot:4.95,top:6.25,face:-.5,wall:'timberWorn',frame:'oxblood',peak:.5,deep:2}]})],
  [1707042311,low({length:8.5,eaves:5.06,rows:[[w(1.2,.46,1,3.05,DARK),boards(3.9,.56,3.05,'doorMaroon',{...LIGHT}),w(6.5,.46,1,3.05,DARK)]],
    look:{wall:'limeFaint',low:'limeFaint',band:'limeTan',wide:.17,frame:'timberDark'},plinth:[.45,'limeSmoke'],belt:[4.3,4.78,'limeHoney'],cornice:[[4.78,4.92,.2,'slateDark']],
    dormers:[1.65,6.15].map(u=>({u,half:.52,foot:5,top:6.15,face:-.5,wall:'timberWorn',frame:'oxblood',peak:.5,deep:2}))})],
  [650326305,low({length:4.7,eaves:5,rows:[[boards(2.15,.72,3,'doorMaroon',{...LIGHT})]],look:{wall:'limeFaint',low:'limeFaint',band:'limeTan',wide:.17,frame:'timberDark'},plinth:[.45,'limeSmoke'],belt:[4.3,4.78,'limeHoney'],cornice:[[4.78,4.92,.2,'slateDark']],more:{1:[[]]},
    dormers:[{u:2.1,half:.46,foot:5,top:6.05,face:-.5,wall:'timberWorn',frame:'oxblood',peak:.45,deep:2}]})],
  // 2035, nº 143. Ochre, three storeys on a high foot: bowed balconies of plaster over two doors, white slabs on four brackets, a hedge.
  [919303850,front({length:14.1,floors:[3.95,3.5,4.9],
    rows:[[w(2.3,.82,2.4,3.75,{grid:[3,2]}),roll(5.25,.58,2.4,3.75,.97),roll(7.75,.58,2.4,3.75,.97),w(10.6,.82,2.4,3.75,{grid:[3,2]})],[roll(2.3,.82,5.8,7.15,.97),w(5.25,.56,5.05,7.15,G21),w(7.75,.56,5.05,7.15,G21),roll(10.6,.82,5.8,7.15,.97)],[w(2.3,.82,9.3,10.6,{grid:[3,2]}),w(5.25,.56,8.65,10.6,G21),w(7.75,.56,8.65,10.6,G21),w(10.6,.82,9.3,10.6,{grid:[3,2]})]],
    more:{1:[[],[roll(1.9,.55,1.85,2.85,.97)],[roll(1.9,.55,1.95,2.95,.4,G21),w(6.3,.55,1.85,3.05,G21)]]},
    look:{wall:'ochre',low:'ochre',band:'limeCream',wide:.09,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      for(const t of [3.95,7.38,10.82]) { kit.material='limeHoney'; around(0,14.1,t,t+.12,.05); } for(const [t,h,o] of [[11.75,.25,.1],[12,.3,.34]] as const) line(kit,f,'limeCream',y+t,y+t+h,o);
      for(const t of [5.02,8.62]) { solid(kit,f,4,9.15,y+t,y+t+.98,1.05,'ochre',.5); kit.material='white'; f.slab(4.05,9.1,y+t-.14,y+t+.02,-.02,1.1); f.slab(4,9.15,y+t+.96,y+t+1.04,.85,1.1); if(detail<2) for(const u of [4.7,5.9,7.25,8.45]) { f.slab(u-.14,u+.14,y+t-.4,y+t-.14,0,.75); f.slab(u-.14,u+.14,y+t-.58,y+t-.4,0,.4); } }
      if(detail<2) { kit.material='limeCream'; for(const u of [2.3,10.6]) for(const t of [2.25,5.65,9.15]) f.slab(u-1,u+1,y+t,y+t+.11,0,.15); } kit.material='ironWhite'; f.slab(12.9,13,y,y+11.8,.02,.12);
      // The stair along the east end up to the door of the first floor, its canopy.
      const g=side(1); kit.material='limeGrey'; for(let i=0;i<14;i++) g.slab(1.2+i*.3,1.5+i*.3,y-.6,y+.3+i*.32,0,1.05); g.slab(5.4,7.4,y+4.45,y+4.65,0,1.25); kit.material='white'; g.slab(5,7.6,y+7.1,y+7.25,-.02,1.35); kit.material='timberDark'; g.slab(5.9,6.8,y+4.65,y+6.8,0,.05);
      kit.material='ochre'; for(let i=0;i<14;i++) g.slab(1.2+i*.3,1.5+i*.3,y-.6,y+1.15+i*.32,1.05,1.19);
      // The wall on the street with its iron, the wicket to the stair, a last bay and a pier beside the drive; the low wall along the drive.
      const e=out(f,1.2);
      kit.material='limeTan'; for(const [a,b] of [[0,13.05],[14.7,16.9]]) e.slab(a,b,y-1.2,y+.45,3.6,3.8); for(const u of [0,4.05,8.05,13.05,14.25,16.2]) e.slab(u,u+.44,y-1.2,y+1.6,3.5,3.9);
      for(const [a,b] of [[.44,4.05],[4.49,8.05],[8.49,13.05],[14.69,16.2]]) lattice(kit,e,a,b,y+.62,3.7,detail); lattice(kit,e,13.5,14.25,y+.72,3.7,detail); lattice(kit,e,13.5,14.25,y,3.7,detail); for(const u of [13.52,13.87,14.21]) e.slab(u-.02,u+.02,y-.1,y+1.45,3.68,3.72);
      kit.material='ochreOlive'; e.slab(16.72,17.35,y-1.4,y+1.4,3.5,3.95); kit.material='limeTan'; e.slab(16.66,17.41,y+1.4,y+1.52,3.44,4.01); kit.material='limeWarm'; e.slab(17,17.16,y-1.2,y+.7,-8.2,3.5);
      kit.material='hedge'; e.slab(.1,13,y-.5,y+1.7,2.9,3.45);
    }})],
  // 2437, nº 147. Cream: the middle bay stands back, balconies with panels of lattice before it.
  [464558779,front({length:13.7,floors:[3.85,3.5,5.1],
    rows:[[roll(2,.82,2.4,3.75,.97),roll(5.45,.5,2.4,3.8,.97),roll(7.4,.5,2.4,3.8,.97),roll(10.6,.82,2.4,3.75,.97)],[roll(2,.82,5.75,7.05,.4,G31),w(5.45,.48,5,7.05,G21),w(7.4,.48,5,7.05,G21),roll(10.6,.82,5.75,7.05,.4,G31)],[w(2,.82,9.25,10.55,G31),roll(5.45,.48,8.5,10.55,.85),roll(7.4,.48,8.5,10.55,.7),w(10.6,.82,9.25,10.55,G31)]],
    more:{1:[[],[roll(1.7,.55,1.95,2.75,.5,G31)],[roll(1.7,.55,2.05,2.85,.9,G31)]]},
    look:{wall:'teotonioPale',low:'teotonioPale',band:'limeCream',wide:.09,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      for(const t of [3.85,7.32,10.72]) { kit.material='limeCream'; around(0,13.7,t,t+.11,.05); } for(const [t,h,o] of [[11.9,.25,.1],[12.15,.28,.34]] as const) line(kit,f,'limeCream',y+t,y+t+h,o);
      // The two sides stand .2 m before the bay between them.
      kit.material='teotonioPale'; for(const [a,b] of [[.02,.9],[3.1,4.35],[8.55,9.5],[11.7,13.68]]) f.block(a,b,y+1.5,y+11.9,0,.09); f.slab(4.35,8.55,y+11.35,y+11.9,0,.2);
      for(const t of [4.95,8.45]) { solid(kit,f,4.05,8.85,y+t,y+t+1.05,1.05,'teotonioPale',.5); kit.material='white'; f.slab(4.1,8.8,y+t-.14,y+t+.02,-.02,1.1); f.slab(4.05,8.85,y+t+1.03,y+t+1.1,.85,1.1); kit.material='limeTan'; for(const u of [5.45,7.45]) { f.slab(u-.55,u+.55,y+t+.28,y+t+.85,1.02,1.07); } if(!detail) { kit.material='white'; for(const u of [5.45,7.45]) for(let k=-.5;k<.55;k+=.16) f.slab(u+k,u+k+.05,y+t+.28,y+t+.85,1.06,1.09); }
        if(detail<2) { kit.material='limeCream'; for(const u of [4.75,5.85,7,8.15]) { f.slab(u-.14,u+.14,y+t-.4,y+t-.14,0,.75); f.slab(u-.14,u+.14,y+t-.58,y+t-.4,0,.4); } } }
      if(detail<2) { kit.material='limeCream'; for(const u of [2,10.6]) for(const t of [2.25,5.6,9.1]) f.slab(u-1,u+1,y+t,y+t+.11,0,.18); }
      const g=side(1); kit.material='limeCream'; for(const t of [3.85,7.32,10.72]) g.block(0,g.l,y+t,y+t+.11,0,.05);
      // The stair along the east end, up to the door of the first floor.
      kit.material='teotonioPale'; for(let i=0;i<14;i++) g.slab(1+i*.32,1.32+i*.32,y-.6,y+.3+i*.32,0,1); for(let i=0;i<14;i++) g.slab(1+i*.32,1.32+i*.32,y-.6,y+1.15+i*.32,1,1.14); kit.material='limeTan'; g.slab(5.48,6.6,y+4.45,y+4.65,0,1.14);
      garden(kit,f,-.5,16.5,y,.55,.45,4.8,detail,{wall:'limeTan',iron:'iron',gate:[14.8,16.05],posts:[-.7,16.6]}); kit.material='hedge'; for(const [a,b,t] of [[.2,4.3,1.5],[5.6,12.6,1.1]]) f.slab(a,b,y-.5,y+t,3.7,4.6);
    }})],
  [1160737588,twins(11.3,true,{8:[[roll(1.3,.75,2.4,3.5,.6,G31),w(3.85,.38,2.6,3.3,G21)],[roll(1.3,.75,1.9,3,.97),w(3.85,.38,2.2,2.95,G21)],[roll(1.3,.75,2,3,.97),w(3.85,.38,2.3,3.05,G21)]],7:[[w(.9,.6,2.4,3.8,G31)],[w(.9,.6,1.85,3.15,G31)],[w(.9,.6,2,3.2,G31)]],6:[[w(1.2,.7,2.4,3.8,G31)],[w(1.2,.7,1.85,3.15,G31)],[w(1.2,.7,2,3.2,G31)]]})],
  [1880827445,twins(10.9,false,{1:[[roll(2.4,.9,2.4,3.8,.9,G31)],[roll(2.4,.9,1.85,3.15,.6,G31)],[roll(2.4,.9,2,3.2,.9,G31)]],2:[[w(1.05,.6,2.4,3.8,G31)],[w(1.05,.6,1.85,3.15,G31)],[w(1.05,.6,2,3.2,G31)]]})],
  // 2252, nº 157. A pink villa: two arches under a loggia on piers of grey stone.
  [2095530091,front({length:7.1,floors:[4.5,2.41],
    rows:[[arched(2.25,.92,.5,2.9,.9,{pane:'plain',recess:1.3,own:true}),arched(4.95,.92,.5,2.9,.9,{pane:'plain',recess:1.3,own:true})],[{u:2.25,half:1.02,y0:5.05,y1:6.45,pane:'loggia',own:true,colour:'limeBlush'},{u:4.8,half:1.05,y0:5.05,y1:6.45,pane:'loggia',own:true,colour:'limeBlush'}]],
    // The wing stands back: a broad light below, a light in a frame of stone with a pediment above.
    // The loggia turns the corner: three more bays of it on the west wall.
    more:{2:[[w(2.3,.65,2.25,2.95,G31)],[w(2.3,.42,.3,1.45,G21)]],7:[[arched(14.8,.85,.7,2.9,.85,{pane:'plain',recess:.9,own:true})],[{u:9.4,half:1.03,y0:.55,y1:1.95,pane:'loggia',own:true},{u:12.07,half:1.02,y0:.55,y1:1.95,pane:'loggia',own:true},{u:14.8,half:1.08,y0:.55,y1:1.95,pane:'loggia',own:true}]]},
    look:{wall:'limeBlush',low:'limeBlush',band:'limeBlush',wide:.03,frame:'white',loggiaOpen:true},
    draw:({kit,f,side,y,detail})=>{
      const g=side(2); kit.material='limeSmoke'; for(const s of [-1,1]) g.block(2.3+s*.56-.11,2.3+s*.56+.11,y+4.65,y+6,0,.07); g.slab(1.6,3,y+6,y+6.14,0,.12); g.slab(1.55,3.05,y+4.5,y+4.64,0,.16); poly(kit,g,[[1.65,y+6.14],[2.95,y+6.14],[2.3,y+6.45]],0,.12); for(const s of [-1,1]) g.block(2.3+s*.78-.1,2.3+s*.78+.1,y+2.15,y+3.05,0,.06);
      const h=side(7); for(const [q,at] of [[f,[[1.23,3.27],[3.75,5.85]]],[h,[[8.37,10.43],[11.05,13.09],[13.72,15.88]]]] as const) for(const [a,b] of at) { kit.material='limeBlush'; q.slab(a,b,y+5.05,y+6.45,-1.15,-1.08); for(const u of [a,b-.02]) q.slab(u,u+.02,y+5.05,y+6.45,-1.08,-.02); }
      // On the back wall of the loggia: blinds in white frames, a light behind a grille.
      kit.material='white'; for(const [q,u,t] of [[f,4.7,.75],[h,9.4,.4]] as const) q.slab(u-t,u+t,y+5.05,y+6.2,-1.08,-1.04); kit.material='dark'; h.slab(11.75,12.4,y+5.3,y+6.1,-1.08,-1.05); kit.material='white'; if(detail<2) for(const u of [11.7,12.06,12.4]) h.slab(u,u+.05,y+5.25,y+6.15,-1.05,-1.02);
      kit.material='limeSmoke'; for(const u of [8.1,10.74,13.4,16.14]) h.block(u-.27,u+.27,y+5.1,y+6.5,0,.05); kit.material='white'; h.slab(7.8,16.45,y+4.95,y+5.1,-.1,.1); h.slab(0,h.l,y+6.62,y+6.85,-.12,.3);
      // The dormer on the west slope, and the tall chimney that goes up the outside of that wall.
      dormer(kit,h,9.1,.85,y+7.4,y+8.85,-1.7,detail,{wall:'limeBlush',peak:.55,deep:2.6}); kit.material='limeBlush'; h.slab(4.6,5.5,y-.6,y+7.2,0,.7); h.slab(4.7,5.4,y+7.2,y+10.2,.05,.65); kit.material='white'; h.slab(4.62,5.48,y+10.2,y+10.34,-.03,.73); h.slab(4.85,5.25,y+10.34,y+10.95,.18,.52); kit.material='white';
      // The white gate of two leaves under a strip of lattice, the pink wall on its grey foot running on both sides of it.
      const e=out(f,.5);
      e.slab(7.5,8.27,y-1.1,y+1,4.07,4.13); e.slab(8.33,9.1,y-1.1,y+1,4.07,4.13); for(const u of [7.5,8.24,8.32,9.06]) e.slab(u,u+.04,y+1,y+1.42,4.08,4.12); e.slab(7.5,9.1,y+1.38,y+1.42,4.08,4.12); if(!detail) for(let u=7.6;u<9.05;u+=.1) e.slab(u,u+.02,y+1,y+1.38,4.09,4.11);
      kit.material='limeSmoke'; for(const u of [.9,3.52,6.2]) f.block(u-.28,u+.28,y+5.1,y+6.5,0,.05); kit.material='white'; f.slab(.5,6.6,y+4.95,y+5.1,-.1,.1); for(const u of [2.25,4.8]) f.slab(u-.85,u+.85,y+4.55,y+4.68,0,.05); f.slab(0,f.l,y+6.62,y+6.85,-.12,.3);
      for(const [a,b] of [[-2.9,7.45],[9.15,12.9]]) { kit.material='limeSmoke'; e.slab(a,b,y-1.4,y-.3,4,4.2); kit.material='limeBlush'; e.slab(a,b,y-.3,y+.33,4.02,4.18); kit.material='hedge'; e.slab(Math.max(a,-.2)+.2,b-.25,y-.4,y+1.7,3.2,3.95); }
      // West of it the way to the garages, between two posts of rough granite; one leaf of its iron gate stands open.
      kit.material='limeTan'; e.slab(-4.9,-2.9,y-1.6,y-.1,4,4.2); kit.material='hedge'; e.slab(-4.7,-.1,y-1.2,y+1.95,3.1,4.35); kit.material='limeSmoke'; for(const u of [-8.7,-5.1]) { e.slab(u-.35,u+.35,y-1.8,y+.3,3.75,4.35); e.slab(u-.38,u+.38,y-.2,y-.17,3.72,4.38); }
      kit.material='rust'; for(const o of [2.2,3.7]) e.slab(-5.5,-5.45,y-1.2,y+.35,o,o+.05); for(const t of [-1.1,-.4,.3]) e.slab(-5.49,-5.46,y+t,y+t+.05,2.2,3.75); if(detail<2) for(let o=2.33;o<3.7;o+=.13) e.slab(-5.49,-5.47,y-1.1,y+.3,o,o+.02);
    }})],
  // 4778. The flat garage in the yard of nº 157: a white lifting door, grey iron leaves beside it.
  [2057537054,onWall(1,front({length:6.65,floors:[1.35],rows:[[]],look:{wall:'limeTan',low:'limeTan',band:'limeTan',wide:.03,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='white'; f.block(.3,2.3,y-1.3,y+.95,0,.05); if(detail<2) { kit.material='limeOld'; for(const t of [-.85,-.4,.05,.5]) f.block(.3,2.3,y+t,y+t+.02,.05,.056); }
      kit.material='limeGrey'; f.block(2.65,5.05,y-1.25,y+.75,0,.05); kit.material='dark'; f.block(2.65,5.05,y+.75,y+.95,0,.02); kit.material='limeSmoke'; for(const u of [2.65,3.83,5]) f.block(u,u+.05,y-1.25,y+.75,.05,.08); if(!detail) for(let u=2.8;u<5;u+=.14) f.block(u,u+.02,y-1.2,y+.7,.05,.06);
      kit.material='limeGrey'; f.slab(-.15,6.8,y+1.2,y+1.38,-.1,.2);
    }}),{})],
  // ---- south side, from the west ----------------------------------------------------------------------------------
  // 2790, nº 118. Pale stone and plaster, three storeys in three bays between pilasters, twin lights in the middle, eaves that stand far out over a deep cove. Claude: the carving is left plain.
  [2131698762,front({length:10.7,floors:[3.6,3.5,3.89],
    rows:[[boards(2.35,.5,2.9,'doorMaroon',{...LIGHT}),arched(4.89,.34,1.1,2.55,.3,{...G23,frame:'white'}),arched(5.81,.34,1.1,2.55,.3,{...G23,frame:'white'}),arched(8.4,.44,1.1,2.5,.25,{...G23,frame:'white'})],[w(2.3,.43,4.35,6.05,DARK),w(4.91,.33,3.68,6.05,DARK),w(5.79,.33,3.68,6.05,DARK),w(8.4,.43,4.35,6.05,DARK)],[w(2.3,.43,7.5,9.1,DARK),w(4.91,.33,7.5,9.1,DARK),w(5.79,.33,7.5,9.1,DARK),w(8.4,.43,7.5,9.1,DARK)]],
    look:{wall:'limeOld',low:'limeFaint',band:'limeCream',wide:.06,frame:'timberDark'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeGrey'; around(0,10.7,-.5,.7,.06); line(kit,f,'limeCream',y+3.4,y+3.55,.07); line(kit,f,'limeCream',y+6.95,y+7.1,.07); kit.material='limeCream'; for(const u of [.2,3.75,6.95,10.5]) f.block(u-.2,u+.2,y+.7,y+9.5,0,.06);
      cove(kit,f,10.7,y+9.6,y+10.75,.75); f.slab(0,10.7,y+10.75,y+10.95,-.02,.85); bowedRail(kit,f,3.85,6.85,y+3.66,.95,detail,{tall:1.15}); if(detail<2) { kit.material='limeTan'; for(const u of [4.4,6.3]) f.slab(u-.13,u+.13,y+3.05,y+3.38,0,.6); }
      if(detail<2) { kit.material='limeCream'; for(const [u,k] of [[2.3,.62],[5.35,1],[8.4,.62]]) { f.slab(u-k-.05,u+k+.05,y+6.3,y+6.42,0,.16); crest(f,u,y+6.4,k>.9 ? .4 : .22,.12); f.slab(u-k,u+k,y+7.22,y+7.34,0,.16); f.slab(u-k-.05,u+k+.05,y+9.28,y+9.38,0,.14); } crest(f,2.35,y+3.05,.36,.14); for(const u of [2.3,8.4]) f.slab(u-.62,u+.62,y+4.08,y+4.2,0,.16); hood(kit,f,5.35,.95,y+2.55,.45,.16,.1,10); }
    }})],
  // 2637, nº 120. White: brown frames under hoods, and at the east a narrow bay with a round-headed gate of boards and a light under a wave of tiles.
  [2082694781,front({length:9.4,floors:[3.5,3.1,3.27],
    rows:[[glazed(2.35,.45,2.5,'doorGreen'),glazed(5.3,.45,2.5,'doorGreen'),arched(8.1,.85,.02,2.05,.75,{pane:'plain',recess:.2,surveyedEntry:true})],[w(2.35,.45,4.2,5.5,BROWN),w(5.3,.45,4.2,5.5,BROWN),w(8.1,.7,4.2,5.5,{grid:[3,2],frame:'timber'})],[w(2.35,.45,7,8.55,BROWN),w(5.3,.45,7,8.55,BROWN),w(7.67,.3,7.9,8.8,{...G21,frame:'timber'}),w(8.53,.3,7.9,8.8,{...G21,frame:'timber'})]],
    look:{wall:'limeOld',low:'limeOld',band:'limeCream',wide:.11,frame:'timber'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeGrey'; for(const [a,b] of [[0,7.2],[9,9.4]]) around(a,b,-.5,.5,.04); kit.material='limeOld'; f.block(6.75,6.95,y+.5,y+9.3,0,.08); line(kit,f,'limeCream',y+9.25,y+9.5,.12); line(kit,f,'limeCream',y+9.5,y+9.75,.34);
      if(detail<2) { kit.material='limeCream'; for(const u of [2.35,5.3]) { for(const t of [5.72,8.77]) f.slab(u-.68,u+.68,y+t,y+t+.12,0,.18); for(const t of [3.96,6.76]) f.slab(u-.62,u+.62,y+t,y+t+.12,0,.14); } hood(kit,f,8.1,.85,y+2.05,.75,.18,.08,12); }
      // The gate: boards in a green frame, a band of obscured glass through the middle, the round head glazed over a green beam.
      kit.material='timberHoney'; for(const [a,b] of [[.05,1.12],[1.3,1.98]]) f.slab(7.26,8.94,y+a,y+b,-.19,-.14); kit.material='limeSmoke'; f.slab(7.26,8.94,y+1.12,y+1.3,-.19,-.15); kit.material='doorGreen'; f.slab(7.25,8.95,y+1.96,y+2.12,-.19,-.1); f.slab(8.07,8.13,y+.05,y+1.98,-.19,-.12);
      if(!detail) for(const t of [.3,.55,.8,1.05,1.32,1.55,1.77]) f.slab(7.26,8.94,y+t-.012,y+t+.012,-.15,-.13);
      wave(kit,f,8.1,1.07,y+5.95,.42,detail); // the tiles over the light with the flower box
      kit.material='timber'; f.slab(7.35,8.85,y+3.9,y+4.15,.02,.3); kit.material='hedge'; f.slab(7.37,8.83,y+4.13,y+4.38,.06,.28);
    }})],
  // 2416, nº 124. A cream pair with one bay between: a round-headed door, a diamond light under a wave of tiles, twin arches of a loggia, the eaves swelling over it.
  [1256516105,front({length:15.5,floors:[3.75,4.1],
    rows:[[...[1.7,4.75].map(u=>roll(u,.5,1.8,3.3,.97)),arched(7.95,.45,.02,2.05,.45,{pane:'door',colour:'timber',blind:true,surveyedEntry:true}),roll(11.3,.5,1.8,3.3,.97),roll(14.2,.5,1.8,3.3,.4,G21)],[roll(1.7,.5,5,6.5,.4,G23),roll(4.75,.5,5,6.5,.97),arched(7.43,.4,5.4,6.35,.4,{pane:'plain',recess:.6,own:true}),arched(8.47,.4,5.4,6.35,.4,{pane:'plain',recess:.6,own:true}),roll(11.3,.5,5,6.5,.4,G23),roll(14.2,.5,5,6.5,.97)]],
    look:{wall:'limeButter',low:'limeButter',band:'limeCream',wide:.14,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      const four=[1.7,4.75,11.3,14.2];
      kit.material='limeGrey'; for(const [a,b] of [[0,7.45],[8.45,15.5]]) around(a,b,-.5,.05,.05); kit.material='limeFaint'; for(const [a,b] of [[0,7.5],[8.4,15.5]]) f.block(a,b,y+.05,y+1.2,0,.02); line(kit,f,'limeCream',y+3.65,y+3.8,.07); kit.material='limeButter'; for(const u of [6.45,9.45]) f.block(u-.14,u+.14,y+.05,y+7.3,0,.1);
      kit.material='white'; for(const u of [1.7,4.75]) f.block(u-.48,u+.48,y+.08,y+.72,.02,.04); kit.material='glass'; for(const u of [1.7,4.75]) for(const s of [-1,1]) f.panel(u+s*.22-.18,u+s*.22+.18,y+.14,y+.66,.045); kit.material='iron'; for(const u of [11.3,14.2]) f.block(u-.45,u+.45,y+.1,y+.7,.02,.04); kit.material='limeGrey'; for(const u of [11.3,14.2]) f.slab(u-.56,u+.56,y+.74,y+.9,0,.24); kit.material='white'; for(const u of four) f.slab(u-.56,u+.56,y+3.3,y+3.48,0,.2); if(detail<2) { kit.material='limeCream'; for(const u of four) { f.slab(u-.7,u+.7,y+3.5,y+3.62,0,.16); f.slab(u-.7,u+.7,y+1.52,y+1.64,0,.16); f.slab(u-.7,u+.7,y+4.72,y+4.84,0,.16); } hood(kit,f,7.95,.5,y+2.05,.5,.2,.1,10); }
      kit.material='limeCream'; f.slab(6.8,9.1,y+5.1,y+5.35,0,.3); f.slab(6.8,9.1,y+4.85,y+5.1,0,.16); for(const u of [6.94,7.95,8.96]) f.slab(u-.09,u+.09,y+5.35,y+6.35,-.1,.12); for(const u of [7.43,8.47]) hood(kit,f,u,.42,y+6.35,.42,.1,.1,8);
      kit.material='limeCream'; poly(kit,f,[[7.95,y+2.87],[8.33,y+3.25],[7.95,y+3.63],[7.57,y+3.25]],.07,.11); kit.material='glass'; poly(kit,f,[[7.95,y+3],[8.2,y+3.25],[7.95,y+3.5],[7.7,y+3.25]],.11,.12);
      wave(kit,f,7.95,1.15,y+4.05,.4,detail); swell(kit,f,15.5,6.4,9.5,y+7.75,.75,'limeCream',detail);
    }})],
  // 4284, nº 128. Cream, painted tiles over the lights below, a balcony, one gable over the front with a light in it.
  [1203809308,front({length:8.5,floors:[3.42,3.93],
    rows:[[glazed(1.55,.42,2.65,'doorGreen'),roll(4.4,1,.9,2.1,.97,{grid:[2,1]})],[roll(1.5,.43,4.35,6.05,.45,DARK),roll(4.4,.44,3.5,6.05,.2,DARK),roll(7.05,.43,4.35,6.05,.4,DARK)]],
    look:{wall:'limeFaint',low:'limeFaint',band:'limeCream',wide:.16,frame:'timberDark'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='mosaicMist'; for(const [a,b] of [[0,1],[2.1,8.5]]) f.block(a,b,y-.5,y+.7,0,.04); line(kit,f,'limeCream',y+3.1,y+3.24,.06); kit.material='limeRose'; f.block(0,8.5,y+6.62,y+6.9,0,.02); kit.material='azulejoEmerald'; f.block(3.5,5.3,y+6.62,y+6.9,.02,.03); line(kit,f,'limeCream',y+6.94,y+7.08,.12); line(kit,f,'limeCream',y+7.08,y+7.3,.3);
      bowedRail(kit,f,3.15,5.65,y+3.48,.9,detail,{tall:1.08,iron:'limeTan'}); if(detail<2) { kit.material='limeTan'; for(const u of [3.65,5.15]) f.slab(u-.12,u+.12,y+2.92,y+3.2,0,.6); kit.material='limeCream'; for(const u of [1.5,4.4,7.05]) { f.slab(u-.64,u+.64,y+6.26,y+6.38,0,.15); if(u!==4.4) f.slab(u-.64,u+.64,y+4.05,y+4.17,0,.15); } f.slab(3.25,5.55,y+.62,y+.74,0,.15); f.slab(3.2,5.6,y+2.3,y+2.45,0,.14); f.block(4.33,4.47,y+.9,y+2.1,0,.08); }
      // The gable stands on the front; its slopes are those of the measured roof.
      kit.material='white'; f.block(3.72,5.08,y+7.35,y+8.95,.02,.07); kit.material='timberDark'; f.block(3.9,4.9,y+7.45,y+8.8,.07,.1); kit.material='glass'; for(const u of [4.15,4.65]) f.panel(u-.2,u+.2,y+7.55,y+8.7,.11); kit.material='limeAsh'; f.block(3.9,4.9,y+8.05,y+8.8,.1,.13); kit.material='limeCream'; f.slab(3.6,5.2,y+8.95,y+9.07,0,.16);
    }})],
  // 3652, nº 130. A block of four storeys in small tiles, white, its middle red and standing forward, balconies with red parapets and white rails.
  [7782791,front({length:10.4,floors:[3.3,3.3,3.3],
    rows:[[roll(2,.55,1.7,2.65,.25,{...G21,frame:'timberHoney'}),roll(5.35,.55,1.7,2.65,.97),glazed(9.3,.88,2.65,'ironWhite',{recess:.5})],[roll(2.4,.75,3.6,5.65,.5,G21),roll(5.4,.68,4.5,5.5,.6,G31),roll(8.4,.75,3.6,5.65,.5,G21)],[roll(2.4,.75,7,8.9,.3,G21),roll(5.4,.68,7.35,8.35,.97,G31),roll(8.4,.75,7,8.9,.6,G21)]],
    look:{wall:'limeAsh',low:'limeAsh',band:'white',wide:.05,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='iron'; for(const u of [2,5.35]) f.block(u-.55,u+.55,y+.3,y+.75,0,.03); kit.material='white'; for(const [a,b] of [[8.15,8.37],[10.2,10.4]]) f.block(a,b,y,y+2.9,0,.1); f.slab(8.1,10.4,y+2.75,y+2.95,0,.3);
      // The red middle, round its own two lights.
      kit.material='mosaicRed'; for(const [a,b,lo,hi] of [[3.45,4.66,3.3,9.75],[6.14,7.3,3.3,9.75],[4.66,6.14,3.3,4.42],[4.66,6.14,5.58,7.27],[4.66,6.14,8.43,9.75]]) f.slab(a,b,y+lo,y+hi,-.02,.25);
      for(const [a,b] of [[1.2,3.9],[6.9,9.7]]) for(const t of [3.55,6.95]) { kit.material='white'; f.slab(a,b,y+t-.16,y+t,-.02,1.1); kit.material='mosaicRed'; f.slab(a,b,y+t,y+t+.62,1,1.1); for(const q of [a,b-.1]) f.slab(q,q+.1,y+t,y+t+.62,0,1); kit.material='ironWhite'; for(const h of [.66,1.06]) f.slab(a,b,y+t+h,y+t+h+.04,1.03,1.07); if(detail<2) for(let u=a;u<b;u+=detail ? .72 : .2) f.slab(u,u+.03,y+t+.6,y+t+1.08,1.03,1.07); }
      kit.material='white'; f.slab(-.02,10.42,y+9.72,y+9.95,-.1,1.15);
    }})],
  // 2154, nº 134. White stone of about 1910 with carved surrounds: a middle of three lights between columns, two bellied balconies on carved brackets, green tiles. Claude: the carving is left plain.
  [1618245228,{...front({length:9.9,floors:[3.35,4.1,5.15],
    rows:[[w(4.95,4.15,.35,2.45,{grid:[4,1],frame:'timberDark'})],[w(1.87,.45,4.5,6.45,G23),w(4.07,.33,3.8,6.25,G21),arched(5.17,.47,3.8,6.15,.32,G23),w(6.27,.33,3.8,6.25,G21),w(8.47,.45,4.5,6.45,G23)],[w(1.87,.45,8.3,10.2,G23),w(4.07,.33,7.65,10,G21),arched(5.17,.47,7.65,9.95,.32,G23),w(6.27,.33,7.65,10,G21),w(8.47,.45,8.3,10.2,G23)]],
    look:{wall:'limeOld',low:'limeFaint',band:'limeCream',wide:.13,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      // The screen of bronze slats before the glass, over the whole of the shop.
      kit.material='ochreOlive'; if(detail<2) { for(let u=.75;u<9.12;u+=detail ? .5 : .16) f.slab(u,u+.06,y+.3,y+2.5,.09,.12); for(let t=.3;t<2.5;t+=detail ? .5 : .16) f.slab(.75,9.15,y+t,y+t+.05,.11,.14); } kit.material='limeGrey'; around(0,9.9,-.5,.25,.05);
      for(const [t,h,o] of [[11.3,.2,.08],[11.9,.25,.2],[12.15,.42,.42]] as const) line(kit,f,'limeCream',y+t,y+t+h,o); kit.material='limeCream'; dentils(f,9.9,y+11.74,detail);
      for(const t of [3.75,7.6]) { const a=3.05, b=7.3; bowedRail(kit,f,a,b,y+t,1,detail,{tall:1.12}); if(detail<2) { kit.material='limeCream'; for(const u of [a+.55,5.17,b-.55]) { f.slab(u-.15,u+.15,y+t-.57,y+t-.3,0,.75); f.slab(u-.13,u+.13,y+t-.92,y+t-.57,0,.42); } } }
      kit.material='azulejoEmerald'; for(const u of [4.1,6.24]) f.block(u-.4,u+.4,y+6.72,y+7.15,0,.02);
      if(detail<2) { kit.material='limeCream'; for(const u of [1.87,8.47]) for(const [a,b] of [[4.25,6.7],[8.05,10.45]]) { f.slab(u-.7,u+.7,y+a,y+a+.13,0,.2); f.slab(u-.7,u+.7,y+b,y+b+.14,0,.2); crest(f,u,y+b+.12,.3,.14); aprons(f,[u],.5,y+a); }
        for(const t of [6.15,9.95]) { hood(kit,f,5.17,.6,y+t,.45,.16,.18,12); for(const u of [4.58,5.76]) f.slab(u-.07,u+.07,y+t-2.3,y+t+.1,0,.16); crest(f,5.17,y+t+.58,.28,.24); } }
      for(const u of [1.7,4.95,8.2]) dormer(kit,f,u,.75,y+12.9,y+14.75,-1,detail,{wall:'limeOld',peak:0,tile:'lead',deep:2.2});
    }}),parts:'front'}],
  // 4433, nº 138–140. Cream, five lights above, wine-red doors, a gate of iron bars, a gabled dormer on the front between two small ones.
  [1300866544,front({length:9.5,floors:[3.65,4.45],
    rows:[[boards(1.13,.44,2.95,'doorMaroon',{y0:.25,...LIGHT}),w(3,.42,1.3,2.95,G21),boards(4.88,.44,2.95,'doorMaroon',{y0:.1,...LIGHT}),boards(7.85,1.25,2.85,'doorMaroon')],[1.13,3.02,4.9,6.8,8.75].map(u=>w(u,.43,u===4.9 ? 3.75 : 4.55,6.23,G21))],
    look:{wall:'limeFaint',low:'limeFaint',band:'limeCream',wide:.16,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeGrey'; around(0,9.5,-.5,.35,.05); line(kit,f,'limeCream',y+3.3,y+3.42,.06); for(const [t,h,o] of [[7.35,.18,.08],[7.65,.2,.2],[7.85,.22,.34]] as const) for(const [a,b] of [[0,3.65],[6.15,9.5]]) f.block(a,b,y+t,y+t+h,0,o);
      // The outer frames are red, the sashes in them white.
      kit.material='wine'; for(const [u,a,b] of [[3,1.3,2.95],[1.13,4.55,6.23],[3.02,4.55,6.23],[4.9,3.75,6.23],[6.8,4.55,6.23],[8.75,4.55,6.23]]) { for(const s of [-1,1]) f.slab(u+s*.43-.035,u+s*.43+.035,y+a,y+b,-.1,.02); f.slab(u-.43,u+.43,y+b-.07,y+b,-.1,.02); if(detail<2) f.slab(u-.4,u+.4,y+b-.5,y+b-.45,-.1,-.05); }
      if(!detail) { kit.material='limeCream'; aprons(f,[1.13,3.02,6.8,8.75],.5,y+4.3); }
      if(detail<2) { kit.material='wine'; for(let u=6.68;u<9.06;u+=detail ? .47 : .157) f.slab(u,u+.03,y+.05,y+2.78,-.06,-.03); for(const t of [.1,1.35,2.4]) f.slab(6.62,9.08,y+t,y+t+.05,-.07,-.03); }
      railed(kit,f,4,5.8,y+3.69,.75,detail,{slab:'limeTan',iron:'wine',tall:1.05}); if(detail<2) { kit.material='limeTan'; for(const u of [4.3,5.5]) f.slab(u-.11,u+.11,y+3.1,y+3.4,0,.5); kit.material='limeCream'; for(const u of [1.13,3.02,4.9,6.8,8.75]) { f.slab(u-.64,u+.64,y+6.43,y+6.56,0,.16); if(u!==4.9) f.slab(u-.64,u+.64,y+4.25,y+4.37,0,.16); } f.slab(2.37,3.63,y+1.02,y+1.14,0,.15); }
      // The middle dormer is a piece of the front itself: plaster up to a low gable of stone, a plain light in it, tiles only behind.
      dormer(kit,f,4.9,1.15,y+7.4,y+9.35,-.45,detail,{wall:'limeFaint',peak:.42,deep:3.1}); kit.material='limeFaint'; poly(kit,f,[[3.68,y+7],[6.12,y+7],[6.12,y+9.45],[4.9,y+9.95],[3.68,y+9.45]],-.14,.03);
      kit.material='limeCream'; for(const [a,b,o] of [[3.5,4.9,1],[4.9,6.3,-1]] as const) { const q0=o>0 ? 9.4 : 9.98, q1=o>0 ? 9.98 : 9.4; poly(kit,f,[[a,y+q0],[b,y+q1],[b,y+q1+.17],[a,y+q0+.17]],-.3,.24); } for(const u of [3.84,5.96]) f.block(u-.17,u+.17,y+7.5,y+9.35,.03,.09);
      for(const u of [-.52,.52]) f.slab(4.9+u-.1,4.9+u+.1,y+7.1,y+9.1,.03,.1); f.slab(4.3,5.5,y+9.05,y+9.2,.03,.12); f.slab(4.22,5.58,y+6.98,y+7.12,.03,.18);
      kit.material='glass'; f.panel(4.48,5.32,y+7.12,y+9.05,.04); kit.material='wine'; for(const u of [4.48,5.28]) f.slab(u,u+.05,y+7.12,y+9.05,.03,.09); for(const t of [8.99,8.42]) f.slab(4.48,5.32,y+t,y+t+.05,.03,.09); kit.material='white'; for(const u of [4.54,4.875,5.22]) f.slab(u,u+.05,y+7.14,y+8.42,.03,.08); for(const t of [7.12,7.7,8.37]) f.slab(4.54,5.27,y+t,y+t+.05,.03,.08);
      for(const u of [2,7.55]) dormer(kit,f,u,.5,y+8.3,y+9.35,-.6,detail,{wall:'limeCream',frame:'wine',peak:.35,deep:2});
    }})],
  // 4561, nº 142. Pink, two tall storeys: heads of pale brick over the lights, a bellied balcony over the door, a parapet before the roof. Its front is the second wall of the outline, the first is the blank wall on the passage.
  [337615950,onWall(1,front({length:8.9,floors:[4.7,4.6],
    rows:[[arched(2.42,.5,2.35,3.95,.2,{grid:[4,3]}),boards(4.86,.52,4,'doorMaroon',{y0:.1,...LIGHT}),arched(7.36,.5,2.35,3.95,.2,{grid:[4,3]})],[arched(2.42,.42,5.62,7.2,.17,{grid:[4,3]}),w(4.86,.45,4.9,7.4,{grid:[4,4]}),arched(7.36,.42,5.62,7.2,.17,{grid:[4,3]})]],
    look:{wall:'limeBlush',low:'limeBlush',band:'limeBlush',wide:.06,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeFaint'; around(0,8.9,-.5,1,.04); kit.material='limeOld'; f.block(0,.3,y+1,y+8.3,0,.05); line(kit,f,'limeCream',y+4.68,y+4.86,.08);
      // Brick over the lights and under them, and round the two vents of the cellar.
      for(const u of [2.42,7.36]) { const brick=(half:number,foot:number,rise:number,by:number)=>{ const n=detail ? 3 : 7, at=(i:number,more:number)=>{ const t=-1+2*i/n; return [u+t*(half+more*.6),foot+rise*(1-t*t)+more] as const; }; kit.material='brickPale'; for(let i=0;i<n;i++) poly(kit,f,[at(i,.02),at(i+1,.02),at(i+1,by),at(i,by)],0,.06); };
        brick(.58,y+3.95,.2,.26); brick(.5,y+7.2,.17,.22); brick(.34,y+.78,.16,.24); kit.material='brickPale'; for(const [half,t] of [[.66,2.2],[.56,5.47]]) f.slab(u-half,u+half,y+t,y+t+.13,0,.12); kit.material='dark'; f.block(u-.3,u+.3,y+.5,y+.86,.04,.06); }
      kit.material='limeCream'; f.slab(4.2,5.52,y+7.52,y+7.66,0,.14); f.slab(4.2,5.52,y+4.3,y+4.44,0,.14); for(const s of [-1,1]) f.block(4.86+s*.62-.09,4.86+s*.62+.09,y+.05,y+4.3,0,.06);
      bowedRail(kit,f,3.4,6.32,y+4.88,.9,detail,{tall:.95,iron:'rust'}); if(detail<2) { kit.material='limeTan'; for(const u of [3.95,5.77]) f.slab(u-.12,u+.12,y+4.3,y+4.6,0,.6); }
      for(const [t,h,o] of [[8.3,.5,.05],[8.95,.14,.2],[9.09,.16,.32]] as const) line(kit,f,'limeCream',y+t,y+t+h,o); kit.material='limeCream'; dentils(f,8.9,y+8.8,detail);
      kit.material='limeTan'; f.slab(0,8.9,y+9.2,y+9.9,-.22,.04); kit.material='limeCream'; for(const u of [.22,3.05,5.9,8.68]) f.slab(u-.2,u+.2,y+9.2,y+9.95,-.24,.1);
    }}),{0:[[],[]]})],
  // 1803, nº 144. Red between pilasters of white stone on a buff foot. The corner is round, three facets with a light in each below and one bowed balcony above;
  // the eaves go round it far out over a cream cove. The wall on the lane to the west is blank.
  [652892203,front({length:14.4,floors:[4.75,4.01],
    rows:[[roll(2.7,.52,2.9,4.35,.6,G31),boards(5.9,.45,3.3,'timber',{y0:.15,...LIGHT}),roll(8.85,.52,2.9,4.35,.6,G31),roll(12.75,.52,2.9,4.35,.6,G31)],[roll(2.7,.5,6.1,7.5,.4,G31),w(5.75,.27,5.3,7.3,G21),roll(8.85,.5,6.1,7.5,.6,G31),roll(12.7,.5,6.05,7.55,.6,G21)]],
    more:{1:[[],[]],7:[[roll(2.6,.46,2.9,4.35,.6,G31),roll(5.4,.46,2.9,4.35,.6,G31)],[roll(2.6,.46,1.35,2.75,.97),roll(5.4,.46,1.35,2.75,.6,G31)]],
      8:[[roll(.95,.5,2.9,4.35,.5,G31)],[]],9:[[roll(.78,.42,2.9,4.35,.97)],[roll(.77,.46,1.3,2.8,.97)]],10:[[roll(1,.42,2.9,4.35,.97)],[]]},
    look:{wall:'terracotta',low:'terracotta',band:'limeCream',wide:.13,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      const E=side(7), ring=[side(8),side(9),side(10)], street=[E.point(0),E.point(E.l),...ring.map(g=>g.point(g.l)),f.point(f.l)];
      kit.material='limeTan'; around(0,f.l,-.6,1.95,.05); for(const g of [E,...ring]) g.block(0,g.l,y-2.4,y+1.95,0,.05);
      kit.material='limeGrey'; const W=side(1); W.block(.5,W.l,y-.6,y+7.9,0,.03); kit.material='limeCream'; W.block(0,.5,y-.6,y+7.9,0,.06);
      kit.material='white'; for(const u of [.22,10.8,f.l-.22]) f.block(u-.22,u+.22,y-.6,y+7.9,0,.12); for(const u of [.24,E.l-.24]) E.block(u-.22,u+.22,y-2.4,y+7.9,0,.12);
      kit.material='limeCream'; sweep(kit,street,[...Array.from({length:8},(_,i)=>{ const t=Math.PI/2*i/7; return [Math.max(.012,.8*(1-Math.cos(t))),y+7.75+.75*Math.sin(t)] as const; }),[.9,y+8.5],[.9,y+8.72],[-.02,y+8.72]]);
      kit.material='tile'; sweep(kit,street,[[.9,y+8.7],[1,y+8.7],[1,y+8.78],[-.02,y+9],[-1.3,y+9.22]]);
      // Small shelves of stone on double scrolls, with one low bar.
      for(const [g,us] of [[f,[2.7,8.85]],[E,[2.6,5.4]]] as const) for(const u of us) {
        kit.material='white'; g.slab(u-.8,u+.8,y+5.94,y+6.06,-.02,.42); if(detail<2) for(const s of [-.58,-.38,.38,.58]) g.slab(u+s-.07,u+s+.07,y+5.62,y+5.94,0,.32);
        if(!detail) { kit.material='iron'; g.slab(u-.76,u+.76,y+6.16,y+6.185,.37,.395); for(const s of [-.74,-.25,.25,.74]) g.slab(u+s-.01,u+s+.01,y+6.06,y+6.17,.37,.395); }
      }
      railed(kit,f,11.15,14.1,y+6,.95,detail,{slab:'white',tall:1});
      // The balcony round the corner.
      const bow=[...ring.map(g=>g.point(0)),ring[2].point(ring[2].l)]; kit.material='white'; sweep(kit,bow,[[-.02,y+5.84],[.75,y+5.84],[.75,y+6],[-.02,y+6]]);
      if(detail<2) for(const g of ring) for(const u of [.3,g.l-.3]) g.slab(u-.09,u+.09,y+5.55,y+5.84,0,.5);
      kit.material='iron'; const e=.69*Math.tan(.257); ring.forEach((g,i)=>rails(g,i ? -e : 0,g.l+(i<2 ? e : 0),y+6,y+7,.69,detail,.13));
      for(const [g,u] of [[ring[0],0],[ring[2],ring[2].l-.03]] as const) { g.slab(u,u+.03,y+6.95,y+7,0,.69); if(!detail) for(let t=.16;t<.6;t+=.16) g.slab(u,u+.03,y+6,y+6.95,t-.013,t+.013); }
      if(detail<2) { kit.material='limeCream'; for(const [g,us] of [[f,[2.7,8.85,12.75]],[E,[2.6,5.4]],[ring[0],[.95]],[ring[1],[.78]],[ring[2],[1]]] as const) for(const u of us) { const k=g===f ? .7 : .62; g.slab(u-k,u+k,y+2.7,y+2.82,0,.16); g.slab(u-k,u+k,y+4.5,y+4.6,0,.14); }
        for(const [g,us] of [[f,[2.7,8.85]],[E,[2.6,5.4]],[ring[1],[.78]]] as const) for(const u of us) g.slab(u-.66,u+.66,y+7.66,y+7.76,0,.13); }
    }})],
]);

export const almeida604Seeds=[...fronts.keys()];
/** The corner of nº 144: the snapshot cuts it straight and short, the Street View of September 2026 shows three facets from 1 m along the street to 1.8 m along the side. */
const round=(h:House,o:NonNullable<House['outline']>):Partial<House>=>{
  const to=(a:readonly number[],b:readonly number[],t:number):[number,number]=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]); return [a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]; };
  const first=to(o[0],o[1],1), last=to(o[8],o[7],1.79), l=Math.hypot(first[0]-last[0],first[1]-last[1]), t=[(first[0]-last[0])/l,(first[1]-last[1])/l];
  const bend=(a:number):[number,number]=>[last[0]+t[0]*a-t[1]*.97,last[1]+t[1]*a+t[0]*.97];
  const outline=[first,...o.slice(1,8),last,bend(1.72),bend(l-1.72)], long=(k:number)=>+Math.hypot(outline[(k+1)%11][0]-outline[k][0],outline[(k+1)%11][1]-outline[k][1]).toFixed(2);
  return {outline,...(h.land && {land:[...h.land,h.land[8],h.land[8]]}),...(h.eaves && {eaves:[...h.eaves.filter(([k])=>k>0 && k<7),...[0,7,8,9,10].map(k=>[k,0,long(k)] as const)].sort((a,b)=>a[0]-b[0])})};
};
/** The roof off the laser, and the eaves of the street wall: the snapshot gives the lower of the two sides, and the storeys would shrink to it. */
export const almeida604House=(h:House):House=>{
  const own=almeida604Roofs[h.seed], o=h.outline;
  if(h.front || !o) return h;
  if(h.seed===652892203 && o.length===9) return almeida604House({...h,...round(h,o)});
  // 2067: the outline takes in a strip of the forecourt. The laser, the orthophoto and the Street View have its wall in one plane with its twin.
  if(h.seed===1160737588 && o[0][0]!==496.266) return almeida604House({...h,outline:[[496.266,-415.442],[507.254,-412.512],...o.slice(2)]});
  const moved=own && frontMoved(o,own.at), lidar=moved ? roofMoved(own.lidar,moved) : h.lidar, floors=fronts.get(h.seed)?.floors;
  return lidar && floors ? {...h,lidar:{...lidar,openingEaves:h.floor+floors.reduce((t,v)=>t+v,0)}} : lidar===h.lidar ? h : {...h,lidar};
};
/** Fronts with a slab or a cove of their own for eaves. */
const browed=new Set([2131698762,2082694781,1256516105,7782791,1618245228,1300866544,652892203,1203809308,2095530091]);
export const almeida604=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  const own={...dress(h,look,fronts.get(h.seed)),seam:undefined,parapet:undefined,measuredStoreys:true};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
