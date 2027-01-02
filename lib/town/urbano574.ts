import { Vector3 } from 'three';
import type { House, P, RoofPart } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { flue, hip, level, none, whole, type Wall } from './azevedo601.ts';

// Rua Abel Dias Urbano, 2026: two office blocks of the 1970s, the residence of 2024, the lawn with glass pyramids behind the hotel
// and the sheds on the lane to Arnado. Fronts off the Street View of September 2026 (the sheds: June 2020), heights tied to the
// laser of 2024, roofs and the true wall lines off the laser. See dossiers/today/rua-abel-dias-urbano, ticket 574.
// Metres along each wall from its left end, seen from outside. Heights absolute in the drawings, over the floor of the storey in the rows.
type Plot = ReturnType<typeof plan>;
type Body = { was:number; floor?:number; floors:readonly number[]; /** wall, metres outwards: where the laser has it in front of the map */ push?:readonly (readonly [number,number])[]; lidar:(s:Plot,o:P[])=>NonNullable<House['lidar']> };

const OFFICES=[3.45,3.7,3.7] as const, EAVES=32.05, PARAPET=33.25;
/** A strip along a wall of the ring, `t` metres deep from the wall line, `u0`..`u1` along it. */
const strip=(o:readonly P[],k:number,u0:number,u1:number,d0:number,d1:number):P[]=>{
  const a=o[k], b=o[(k+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l];
  // By the turn of the ring: on a short jog the middle of the plot may lie on the far side of the line.
  const side=o.reduce((t,[x,z],i)=>t+x*o[(i+1)%o.length][1]-o[(i+1)%o.length][0]*z,0)<0 ? -1 : 1, n:P=[-e[1]*side,e[0]*side];
  const at=(u:number,v:number):P=>[a[0]+e[0]*u+n[0]*v,a[1]+e[1]*u+n[1]*v], r=[at(u0,d0),at(u1,d0),at(u1,d1),at(u0,d1)];
  return r.reduce((t,[x,z],i)=>t+x*r[(i+1)%4][1]-r[(i+1)%4][0]*z,0)>0 ? r.reverse() : r;
};
const long=(o:readonly P[],k:number)=>Math.hypot(o[(k+1)%o.length][0]-o[k][0],o[(k+1)%o.length][1]-o[k][1]);
const block=(ring:P[],bottom:number,top:number)=>({ring,bottom,top});
const office=(o:P[],planes:NonNullable<RoofPart['planes']>,finish:RoofPart['finish'],ridge:number,cross?:number):NonNullable<House['lidar']>=>({eaves:EAVES,ridge,parts:[
  {ring:o,edges:o.map((_,i)=>i),eaves:EAVES,ridge,planes,finish,storeys:[...OFFICES],masonry:[
    ...o.map((_,k)=>block(strip(o,k,0,long(o,k),0,.25),EAVES-.3,PARAPET)),
    ...(cross==null ? [] : [block(strip(o,0,cross-.15,cross+.15,.25,24.5),EAVES-.1,33.1)])]}]});

/** The residence stands 1.5 m behind a frame of slabs and fins. */
const DEEP=1.5, SLABS=[[20,22.36],[25.2,25.67],[28.75,29.2],[32.25,32.67],[35.3,35.75]] as const, FIN=.24, BAYS=[11,3,11,3] as const;
const residence=(o:P[]):NonNullable<House['lidar']>=>{
  const s=plan(o), l=long(o,0), t=long(o,1), ring=([[DEEP,DEEP],[l-DEEP,DEEP],[l-DEEP,t-DEEP],[DEEP,t-DEEP]] as const).map(([u,v])=>s.at(u,v));
  const rim=o.map((_,k)=>strip(o,k,k%2 ? DEEP : 0,k%2 ? t-DEEP : l,0,DEEP));
  const fins=o.flatMap((_,k)=>Array.from({length:BAYS[k]+1},(_,i)=>{ const m=long(o,k), u=Math.min(m-FIN,Math.max(0,m*i/BAYS[k]-FIN/2)); return strip(o,k,u,u+FIN,0,i && i<BAYS[k] ? DEEP : .3); }));
  // The back wall turns out to the post at every corner.
  const corners=o.map((p,i):P[]=>{ const q=ring[i], m=Math.hypot(p[0]-q[0],p[1]-q[1]), n:P=[-(p[1]-q[1])/m*.1,(p[0]-q[0])/m*.1], c=[[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]],[q[0]-n[0],q[1]-n[1]],[p[0]-n[0],p[1]-n[1]]] as P[];
    return c.reduce((t,[x,z],j)=>t+x*c[(j+1)%4][1]-c[(j+1)%4][0]*z,0)>0 ? c.reverse() : c; });
  return {eaves:35.7,ridge:35.7,parts:[{ring,edges:[0,1,2,3],eaves:35.7,ridge:35.7,planes:[level(35.7)],finish:'gravel',storeys:[3.9,3.4,3.4,3.06],
    masonry:[...SLABS.flatMap(([a,b])=>rim.map(r=>block(r,a,b))),...[...fins,...corners].map(r=>block(r,22.3,35.35))]}]};
};

const bodies=new Map<number,Body>([
  // 184 and 189. Three storeys; the front stands 1.9 m and the yard wall 0.6 m before the line of the map.
  [1791909616,{was:21.2,floors:OFFICES,push:[[0,1.9],[2,.6]],lidar:(s,o)=>office(o,[s.pitch(32,0,.063),s.pitch(34.7,0,-.063)],'white',33.35)}],
  [465045400,{was:21.31,floor:21.2,floors:OFFICES,push:[[0,2],[4,.8]],lidar:(_,o)=>office(o,[level(EAVES)],'gravel',EAVES,28.8)}],
  // 227
  [150550353,{was:21.94,floors:[3.73,3.53,3.47,3.03],push:[[2,1.1],[3,1.1]],lidar:(_,o)=>residence(o)}],
  // 363. No house: a lawn a metre over the garden round it, with glass pyramids over the hall below.
  [990131337,{was:22.59,floor:22.3,floors:[1.15],push:[[0,1],[1,.8],[2,1],[3,1]],lidar:(_,o)=>({eaves:23.45,ridge:23.45,parts:[{ring:o,edges:[0,1,2,3],eaves:23.45,ridge:23.45,planes:[level(23.45)],finish:'gravel',storeys:[1.15],
    masonry:[block([...o],23.3,23.5)]}]})}],
  // The sheds
  [1837637521,{was:18.96,floors:[2.6,2.79],lidar:(s,o)=>whole(24.35,26.05,hip(s,o[0],[0,s.l,0,7.4],24.35,[.47,.45,0,0]))}],
  [928961108,{was:18.85,floors:[3.6,3.85],lidar:(s,o)=>whole(26.3,28.6,[s.pitch(26.3,.47,0,o[0]),s.pitch(30.45,-.375,0,o[0])],{caps:[flue(s,12.5,8.3,28.3,.3,.3)]})}],
  [1103871164,{was:19.1,floors:[1.35],lidar:(s,o)=>whole(20.45,21,[s.pitch(20.45,.2,0,o[0])],{finish:'red'})}],
  [1457126830,{was:19,floors:[1.95],lidar:(s,o)=>whole(20.95,21.75,[s.pitch(21.78,-.27,0,o[0])])}],
  [276161741,{was:19.46,floors:[2.24],lidar:(s,o)=>whole(21.7,23.35,hip(s,o[0],[0,s.l,0,0],21.7,[0,0,.48,.48]))}],
  [1213651469,{was:19.29,floors:[2.76],lidar:(s,o)=>({eaves:22.05,ridge:22.05,parts:[{ring:o,edges:[0,1,2,3],eaves:22.05,ridge:22.05,planes:[level(22.05)],finish:'gravel',storeys:[2.76],
    masonry:[block(strip(o,3,0,long(o,3),0,.2),21.9,22.85)],caps:[flue(s,5.3,.75,24.7,.35,.35),flue(s,4.4,2.3,24.3,.35,.35)]}]})}],
]);

const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<1.5;
export const urbano574Seeds=[...bodies.keys()];
const moved=(o:P[],push:Body['push']):P[]=>(push ?? []).reduce((r,[k,by])=>{
  const a=r[k], b=r[(k+1)%r.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), s=plan(r,k); return l ? r.map((p,i):P=>i===k || i===(k+1)%r.length ? [p[0]-s.n[0]*by,p[1]-s.n[1]*by] : p) : r;
},o);
export const urbano574House=(h:House):House=>{
  const b=bodies.get(h.seed);
  if(!h.outline || !b || h.front || !near(h,b)) return h;
  // What was measured is absolute: the floor goes back to the height the storeys were counted from.
  const floor=b.floor ?? b.was, up=h.floor-floor, outline=moved(h.outline,b.push);
  return {...h,floor,foot:Math.min(h.foot,floor),floors:b.floors.length,outline,
    // (the street under the ramp lies at 18.3 m by the wall of 1837637521, the laser of 2024; the land of the app is a slope from the ramp there and comes up over its windows)
    ...(h.land && (up || h.seed===1837637521) ? {land:h.land.map((v,k)=>h.seed===1837637521 && k===1 ? +(18.3-floor).toFixed(2) : typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']} : {}),lidar:b.lidar(plan(outline),outline)};
};

const BEAM='limeButter', ROUGH='clayPale', PILLAR='mosaicGrey', ALU='ironWhite', DARK='plasterDark', PITCH=4.255, WIDE=3.56;
const bays=(start:number,n:number)=>Array.from({length:n},(_,i)=>start+i*PITCH+WIDE/2);
/** Both upper floors: one wide window in each bay, two leaves over a fixed light. */
const upper=(start:number,n:number):[Hole[],Hole[]]=>[bays(start,n).map(u=>w(u,WIDE/2,1.1,3.28,{grid:[2,1],frame:ALU})),bays(start,n).map(u=>w(u,WIDE/2,.57,2.6,{grid:[2,1],frame:ALU}))];
type Shop='dark'|'light'|'door'|'roller'|'green'|'wall';
/** The ground floor between the pillars. */
const shops=(start:number,list:readonly Shop[]):Hole[]=>bays(start,list.length).flatMap((u,i):Hole[]=>{ const kind=list[i], base={recess:.35};
  return kind==='wall' ? [] : kind==='dark' ? [w(u,1.7,.35,3.2,{...base,grid:[3,2],frame:DARK})] : kind==='light' ? [w(u,1.7,.35,3.2,{...base,grid:[3,2],frame:ALU})]
    : kind==='door' ? [d(u-.95,.78,3.2,{glazed:true,colour:ALU,fanlight:true}),w(u+.86,.9,.45,3.2,{...base,grid:[1,2],frame:ALU})]
    : kind==='roller' ? [-.9,.9].map(v=>d(u+v,.8,2.75,{blind:true,colour:'mosaicGrey'})) : [d(u,1.68,2.75,{blind:true,colour:'shutter'})]; });
const FRONT184:readonly Shop[]=['dark','green','light','light','light','roller','door','light','dark','dark'], FRONT189:readonly Shop[]=['dark','dark','dark','dark','dark','dark','wall','light','door','light'];
const YARD:readonly Shop[]=Array.from({length:9},():Shop=>'dark');

/** Beams of pale render round the block, rough fields between the windows with a rib at each side, grey pillars below. */
const grid=(kit:MeshKit,f:Wall,start:number,n:number,detail:number,wall?:number)=>{
  const end=start+n*PITCH-PITCH+WIDE;
  const fields:[number,number][]=[[0,start],...Array.from({length:n-1},(_,i):[number,number]=>[start+i*PITCH+WIDE,start+(i+1)*PITCH]),[end,f.l]];
  for(const [a,b] of fields) { if(b-a<.1) continue;
    kit.material=ROUGH; f.block(a+(a ? .08 : 0),b-(b<f.l ? .08 : 0),25.75,30.95,0,.03);
    kit.material=BEAM; for(const u of [a ? a+.02 : -1,b<f.l ? b-.14 : -1]) if(u>=0) f.block(u,u+.12,25.45,31.2,0,.17);
    kit.material=PILLAR; f.block(a,b,21.1,24.65,0,.05); }
  // The fixed light under the two leaves.
  kit.material=ALU; if(!detail) for(const u of bays(start,n)) for(const y of [26.5,29.66]) f.block(u-WIDE/2,u+WIDE/2,y-.03,y+.03,-.12,-.05);
  kit.material=ALU; for(const u of bays(start,n)) if(u!==wall) f.block(u-1.72,u+1.72,23.98,24.1,0,.09);
  if(wall!=null) { kit.material=ROUGH; f.block(wall-WIDE/2,wall+WIDE/2,21.2,24.65,0,.03); }
};
const beams=(kit:MeshKit,f:Wall)=>{ kit.material=BEAM; for(const [a,b] of [[24.65,25.72],[27.98,28.89],[30.98,PARAPET]]) f.block(0,f.l,a,b,0,.1); };
const officeFront=(front:number,yard:number,back:number,list:readonly Shop[]):Front=>({floors:[],parts:true,
  rows:{0:[shops(front,list),...upper(front,10)],[yard]:[shops(back,YARD),...upper(back,9)],1:[none,none,none],3:[none,none,none],5:[none,none,none],6:[none,none,none],7:[none,none,none],[yard===2 ? 4 : 2]:[none,none,none]},
  look:{wall:BEAM,band:BEAM,wide:.05,frame:ALU},
  draw:({kit,side,detail})=>{ const f=side(0), g=side(yard), at=list.indexOf('wall');
    grid(kit,f,front,10,detail,at<0 ? undefined : bays(front,10)[at]); grid(kit,g,back,9,detail);
    for(const k of [0,1,yard]) beams(kit,side(k));
    kit.material=ROUGH; side(1).block(0,side(1).l,25.72,27.98,0,.03); side(1).block(0,side(1).l,28.89,30.98,0,.03); }});

const fronts=new Map<number,Front>([
  [1791909616,officeFront(.35,2,.72,FRONT184)],
  [465045400,officeFront(1.25,4,2.6,FRONT189)],
  // 227. Each niche: a closed wall, tall glass at its right end, a rail of thin bars along the edge.
  [150550353,{floors:[],parts:true,rows:{0:[none,none,none,none],1:[none,none,none,none],2:[none,none,none,none],3:[none,none,none,none]},look:{wall:'brickPale',band:'brickPale',wide:.05},
    draw:({kit,side,detail})=>{ for(let k=0;k<4;k++) { const f=side(k), n=BAYS[k], step=f.l/n;
      for(let j=0;j<4;j++) { const y0=SLABS[j][1], y1=SLABS[j+1][0];
        for(let i=0;i<n;i++) { const a=i*step+FIN/2, b=(i+1)*step-FIN/2, last=i===n-1;
          // At a corner the back wall turns out to the post: a strip of glass is left beside it.
          const g1=last ? f.l-DEEP-.02 : b, g0=last ? g1-.55 : i ? b-2.3 : Math.max(DEEP+.1,b-2.3);
          kit.material='glass'; f.panel(g0,g1,y0,y1,-DEEP+.02); kit.material=DARK; for(const u of last ? [g0,g1-.06] : [g0,(g0+g1)/2-.03,g1-.06]) f.block(u,u+.06,y0,y1,-DEEP,-DEEP+.07);
          kit.material='iron'; f.slab(a,b,y0+1.02,y0+1.06,-.2,-.16); if(detail) continue;
          for(let u=a+.2;u<b;u+=.4) f.block(u,u+.02,y0,y0+1.02,-.19,-.17); } } } }}],
  // 363. Four pyramids by three, off the orthophoto of 2025; their rise of a metre is a guess.
  [990131337,{floors:[],parts:true,rows:{0:[none],1:[none],2:[none],3:[none]},look:{wall:'tileGlazed',band:'tileGlazed',wide:.05},
    draw:({kit,side,detail})=>{ for(let k=0;k<4;k++) { const f=side(k); kit.material='white'; f.slab(0,f.l,23.3,23.56,-.25,.02); }
      const f=side(0), v=(u:number,q:number,y:number)=>{ const [x,z]=f.point(u,-q); return new Vector3(x,y,z); };
      for(const u of [5.1,10.7,16.3,21.9].map(u=>u*f.l/27)) for(const q of [5,12.9,20.8]) { const r=1.65, top=v(u,q,24.55), c=[v(u-r,q-r,23.55),v(u+r,q-r,23.55),v(u+r,q+r,23.55),v(u-r,q+r,23.55)], mid=v(u,q,23.55);
        kit.material='white'; f.slab(u-r-.12,u+r+.12,23.5,23.56,-q-r-.12,-q+r+.12);
        for(const [i,a] of c.entries()) { const b=c[(i+1)%4]; kit.material='hotelGlass'; kit.tri(a,b,top,a.clone().add(b).multiplyScalar(.5).sub(mid).setY(.5));
          if(!detail) { const o=a.clone().sub(mid).normalize(), t=new Vector3(-o.z,0,o.x).multiplyScalar(.03), lift=new Vector3(0,.03,0); kit.material='white'; kit.quad(a.clone().add(t).add(lift),a.clone().sub(t).add(lift),top.clone().sub(t).add(lift),top.clone().add(t).add(lift),new Vector3(o.x,.8,o.z)); } } } }}],
  // 2459. White, small windows close under the eaves, a dark red gable to the lane.
  [1837637521,{floors:[],rows:{0:[[...[9.4,17,21].map(u=>w(u,.55,1.25,1.9,{grille:'bars'})),boards(22.5,.42,1.85,'doorGreen')],[w(1.45,.47,.64,1.54,{grid:[2,2],frame:'timberDark'}),w(6,.72,.44,1.64,{grille:'bars'}),...[9.4,13.45,16.95,20.98].map(u=>w(u,.5,1.77,2.39,{grid:[3,1],frame:DARK}))]],
      1:[[boards(.85,.4,1.9,'shutter'),w(2.35,.5,.35,1.85,{grille:'bars'}),w(4.15,.7,.35,1.85,{grille:'bars'})],[w(1.8,.38,1.45,2.05,{grid:[3,2],frame:DARK}),w(5.05,.38,1.45,2.05,{grid:[3,2],frame:DARK})]],2:[none,none],3:[none,none]},look:{wall:'white',band:'white',wide:.08},
    draw:({kit,side})=>{ const f=side(1), v=(u:number,y:number)=>{ const [x,z]=f.point(u,.03); return new Vector3(x,y,z); }, [nx,nz]=f.n; kit.material='doorRed'; kit.tri(v(.1,24.38),v(f.l-.1,24.38),v(f.l/2,26.03),new Vector3(nx,0,nz)); }}],
  // 3256. Pale to the lane, a grey gable with one small window over the lower roofs.
  [928961108,{floors:[],rows:{0:[none,[w(6.4,.6,.25,1.75),w(11.3,.6,.25,1.75)]],1:[none,none],2:[none,none],3:[none,none]},look:{wall:'limeCream',band:'limeGrey',wide:.1},
    draw:({kit,side})=>{ const f=side(1), v=(u:number,y:number)=>{ const [x,z]=f.point(u,.02); return new Vector3(x,y,z); }, [nx,nz]=f.n, out=new Vector3(nx,0,nz); kit.material='limeGrey';
      f.block(0,f.l,18.8,26.27,0,.02); const r=f.l*.49; kit.tri(v(0,26.27),v(f.l,26.5),v(r,28.5),out); kit.tri(v(0,26.27),v(f.l,26.27),v(f.l,26.5),out);
      // Most of this wall is shut in by the lower houses, so its one window is drawn on it.
      kit.material=DARK; f.block(5.5,6.3,25.35,26.05,0,.05); kit.material='glass'; for(const u of [5.55,5.93]) f.panel(u,u+.32,25.4,26,.055); }}],
  // 5391. The low shed along the lane, its roof of red corrugated sheets, a garage door at the west end.
  [1103871164,{floors:[],rows:{0:[[boards(6.5,.45,1.26,'doorGreen'),w(18.6,.3,.5,1.05),w(21.1,.3,.5,1.05)]],1:[[boards(1.25,1.02,1.26,'doorGreen')]],2:[none],3:[none],4:[none],5:[none]},look:{wall:'white',band:'stoneDark',wide:.09},
    draw:({kit,side})=>{ const f=side(0); kit.material='mosaicGrey'; for(const [a,b] of [[0,5.95],[7.05,f.l]]) f.block(a,b,18.8,19.5,0,.03); }}],
  ...([1457126830,276161741,1213651469] as const).map((seed):[number,Front]=>[seed,{floors:[],...(seed===1213651469 ? {parts:true as const} : {}),rows:{0:[none],1:[none],2:[none],3:[none]},look:{wall:seed===1213651469 ? 'limeGrey' : 'white',band:'white',wide:.1}}]),
]);

export const urbano574=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  return dress(h,look,{...front,floors:[...b.floors]});
};
