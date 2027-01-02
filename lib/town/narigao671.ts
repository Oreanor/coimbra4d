import type { House, P } from './city.ts';
import { Vector3 } from 'three';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { w } from './flores483.ts';
import { GARAGE_LANE } from './gableYard.ts';
import { pane } from './vieira523.ts';
import { leaf, slab, type Draw } from './queiros596.ts';
import { post, run, sheet, skin } from './trindade609.ts';
import { chimney } from './queiros596.ts';
import { before, deck, fronted, head, past, roofed, veil, type Roof } from './antero617.ts';

// Azinhaga da Quinta do Narigão, 2026 (ticket 671): three blocks of flats of 1992-1994, the garages and terraces between them, the flats of 1989 at the south end.
// Roofs off the laser of 2024, fronts off the Street View of 2022-2026. See dossiers/today/azinhaga-da-quinta-do-narigao/round-671.md.
// Heights are over the sea. On the blocks x runs east along the south side from its middle, v runs north from the face of the southern bays.

/** Height between floors in the blocks. */
const H=3.07;
/** A block: where its middle and the face of its southern bays lie in the frame of the map's south wall, the low walls and the ends of the body. */
type Block={ c:number; s:number; west:number; east:number; south:number; north:number; deep:number; floors:number; f0:number; flat:number };
const A283:Block={c:20.3,s:-.5,west:-18.95,east:18.95,south:1.6,north:15.35,deep:16.9,floors:6,f0:115.5,flat:135.35}, A291:Block={...A283,c:20.5,s:-.75};
const B491:Block={c:18.4,s:-.7,west:-18.9,east:18.3,south:1.3,north:11.2,deep:12.5,floors:5,f0:115.35,flat:131.7};
/** A chimney: its middle, half its width along the block and across it, its top. */
type Stack=readonly [x:number,v:number,half:number,deep:number,top:number];
/** The body: a box under a flat rim, the tiled roof over its middle part only. */
const body=(b:Block,was:number,ridge:number,rise:number,end:number,rim:number,edge:number,west:number,east:number,stacks:readonly Stack[],hip?:P):Roof=>{ const m=b.deep/2, x=(v:number)=>b.c+v, d=(v:number)=>b.s+v;
  return {n:was===133.2 ? 12 : 4,edge:1,was,eaves:b.flat,ridge,end:b.flat,floor:107.2,floors:b.floors+3,
    slopes:[[b.flat,0,0],[ridge-rise*d(m),0,rise],[ridge+rise*d(m),0,-rise],past(b.flat,d(rim)),before(b.flat,d(b.deep-rim)),past(b.flat,x(-end),false),before(b.flat,x(end),false),past(b.flat,d(edge)),before(b.flat,d(b.deep-edge)),past(b.flat,x(west),false),before(b.flat,x(east),false),...(hip ? [[hip[0]+.6*x(hip[1]),-.6,0] as const] : [])],groups:[[0],[1,2,3,4,5,6,...(hip ? [11] : [])],[1,2,7,8,9,10,...(hip ? [11] : [])]],
    ring:[[x(b.west),d(b.south),1],[x(b.east),d(b.south),2],[x(b.east),d(b.north),was===133.2 ? 7 : 3],[x(b.west),d(b.north),0]],caps:p=>stacks.map(([u,v,half,deep,top])=>chimney(p,x(u)-half,x(u)+half,d(v)-deep,d(v)+deep,top))}; };
const NINE:readonly Stack[]=[[-14.3,6.6,.5,.75,140.4],[-14.6,12,.5,.45,140.1],[-9.3,12,.8,.4,139.9],[-4.5,7.8,.75,.45,140.3],[.2,7.6,.75,.45,140.4],[4.6,7.8,.75,.45,140.3],[9.6,12,.8,.4,140.1],[14.7,12,.5,.45,140],[15,6.4,.5,.75,140.4]];
const EIGHT:readonly Stack[]=[[-15.2,3.3,.45,.7,137],[-7.3,5.9,.45,.4,137.3],[-7.1,8.5,.45,.7,136.8],[-.5,10.5,.4,.45,136.8],[0,4.8,.4,.4,137],[5.9,8.9,.45,.75,136.8],[6.7,6.1,.45,.4,137],[11.2,7.2,.45,.4,136.8],[14.2,10,.4,.7,137]];

const roofs:Record<number,Roof>={
  1749827342:body(A283,137.1,139,.27,16.6,2.3,3.3,-20.2,19.9,NINE),
  576654602:body(A291,137.5,139.1,.27,16.6,2.3,3.3,-20.2,19.9,NINE),
  470282213:body(B491,133.2,135.85,.2,14.75,1.3,3.6,-14.75,17,EIGHT,[134.4,15.6]),
  // The garages and terraces between the blocks: low by the lane, a storey higher by the avenue.
  614054685:{n:4,was:112.8,edge:1,eaves:113.2,ridge:116.2,end:113.2,floor:107.64,floors:2,finish:'gravel',slopes:[[113.2,0,0],[116.2,0,0],past(113.2,13.4,false)],groups:[[0],[1,2]]},
  1892473429:{n:4,edge:1,eaves:112.7,ridge:116.1,end:112.7,floor:107.9,floors:2,finish:'gravel',slopes:[[112.7,0,0],[116.1,0,0],past(112.7,13.2,false)],groups:[[0],[1,2]]},
  1676223635:{n:4,edge:1,eaves:112.7,ridge:116.1,end:112.7,floor:107.9,floors:2,finish:'gravel',slopes:[[112.7,0,0],[116.1,0,0],past(112.7,13.2,false)],groups:[[0],[1,2]]},
  334848814:{n:4,edge:1,eaves:113.25,ridge:116.35,end:113.25,floor:108.2,floors:2,finish:'gravel',slopes:[[113.25,0,0],[116.35,0,0],past(113.25,13.7,false)],groups:[[0],[1,2]]},
  1407538511:{n:4,edge:1,eaves:113.2,ridge:116.2,end:113.2,floors:2,finish:'gravel',slopes:[[113.2,0,0],[116.2,0,0],past(113.2,14,false)],groups:[[0],[1,2]]},
  // A shed with a lean-to roof.
  840955951:{n:4,eaves:104.55,ridge:105.3,end:105.3,floor:102.6,floors:1,slopes:[[105.62,-.06,-.25]]},
  // The low hall by the avenue: a slope of tiles behind it, a flat roof over the shop.
  1097460828:{n:4,was:111.9,eaves:111.05,ridge:115.3,end:111.2,floors:1,slopes:[[111.05,.143,0],[115.3,0,0],[115.3-144,12,4]],groups:[[0],[1,2]]},
  // 1093. Two wings at right angles and the head of the stair between them; the north wall stands 1.7 m inside the line of the map.
  430214081:{n:12,was:125.5,eaves:125.2,ridge:128.3,end:125.4,floor:106,floors:6,slopes:[[125.05,.39,0],[130.85,-.39,0],[121.1,0,.39],[133.9,0,-.39],before(125,13.6),past(125,6.2,false)],groups:[[0,1,4],[2,3,5]],
    ring:[[1.7,.3,0],[13.4,.3,1],[13.4,7.6,2],[12.72,7.6,5],[12.72,11.9,6],[17.95,11.9,7],[18.14,22.45,8],[6.41,22.64,9],[6.39,13.4,10],[1.7,13.5,11]],finish:'slate',caps:p=>[head(p,6.6,12.74,7.1,11.92,128.3),chimney(p,7.5,8.5,12.5,13.1,129.1),chimney(p,6.7,7.3,4.5,5.1,129)]},
};

const v3=(x:number,y:number,z:number)=>new Vector3(x,y,z);
/** Another wall of the same house. */
const on=(d:Draw,k:number):Draw=>({...d,f:d.side(k)});
/** A wall counted from somewhere else, or backwards: what stands at s on it stands at `at(s)`. */
const counted=(d:Draw,zero:number,way:1|-1):Draw=>{ const f=d.f, t=(a:number,b:number):[number,number]=>way>0 ? [zero+a,zero+b] : [zero-b,zero-a]; return {...d,f:{...f,block:(a,b,...m)=>f.block(...t(a,b),...m),slab:(a,b,...m)=>f.slab(...t(a,b),...m),panel:(a,b,...m)=>f.panel(...t(a,b),...m),point:(u,at)=>f.point(zero+way*u,at)}}; };

const TILE='limeAsh', CASE='dark';
/** A window on the face of a bay: dark frame, glass, a blind let down so far. */
const lit=(d:Draw,u:number,half:number,y0:number,y1:number,at:number,cols:number,blind=0,rows:readonly number[]=[])=>{ const {kit,f,v,detail}=d; pane(kit,f,u,half,v(y0),v(y1),at,CASE); if(detail<2) { kit.material=CASE; for(let i=1;i<cols;i++) { const s=u-half+2*half*i/cols; f.slab(s-.03,s+.03,v(y0),v(y1),at+.03,at+.07); } for(const y of rows) f.slab(u-half,u+half,v(y)-.03,v(y)+.03,at+.03,at+.07); }
  if(blind) { kit.material='white'; f.slab(u-half+.03,u+half-.03,v(y1-(y1-y0)*blind),v(y1),at+.04,at+.065); } };
const BLIND=[0,.95,.35,.95,0,.6,.95];
/** An opening down to the ground for the gate of a garage, and the gate: one leaf of ribbed steel, slots under its head. */
const garage=(u:number,half:number,top:number,foot:number,recess=.25):Hole=>w(u,half,foot,top,{pane:'inner',own:true,recess});
const shut=(d:Draw,of:string,u:number,half:number,top:number,at=-.2,slots=true)=>{ const {kit,f,v,detail}=d; kit.material=of; f.block(u-half,u+half,v(105.3),v(top),at,at+.05); if(detail>1) return; kit.material='iron'; if(slots) for(const y of [.14,.24,.34]) f.slab(u-half+.06,u+half-.06,v(top-y),v(top-y)+.045,at+.05,at+.065); if(detail) return; const n=Math.round(half*2/.22); for(let i=1;i<n;i++) { const s=u-half+2*half*i/n; f.slab(s-.012,s+.012,v(105.3),v(top-(slots ? .42 : .05)),at+.05,at+.058); } };
/** A column of windows over the whole height of a bay: white fields between them, two bars of steel before it. */
const column=(d:Draw,u:number,half:number,at:number,base:number,n:number,sill:number,top:number,cols:number,seed:number,bars:boolean,end:number)=>{ slab(d,'white',u-half,u+half,base+.15,end,at+.015);
  for(let k=0;k<n;k++) lit(d,u,half,base+H*k+sill,Math.min(end-.1,base+H*k+top),at+.02,cols,BLIND[(k*3+seed)%7],cols>1 && sill<.5 ? [base+H*k+sill+.75] : []);
  if(bars) { d.kit.material=CASE; for(const s of [-1,1]) d.f.slab(u+s*half/3-.045,u+s*half/3+.045,d.v(base+.35),d.v(end+.25),at+.12,at+.2); } };
/** A bay: a closed body before the wall from `low` up, under a roof of its own back to the ridge. */
const bay=(d:Draw,line:readonly P[],low:number,back:number,out:number)=>{ veil(d,TILE,line,low,back,out); const up=line.map(([u,y]):P=>[u,y+.12]); veil(d,'tile',up,0,back,out-.1,.1); veil(d,'white',line.map(([u,y]):P=>[u,y+.2]),0,out-.12,out+.06,.45); slab(d,'white',line[0][0],line[line.length-1][0],low,low+.3,out+.04); };
/** Balconies one over another: a floor, a closed parapet, a pipe over it. */
const tubs=(d:Draw,a:number,b:number,from:number,to:number,f0:number,d0:number,out:number,ends:readonly (0|1)[],pipe:string)=>{ const {kit,f,v,detail}=d; for(let k=from;k<to;k++) { const y=f0+H*k; kit.material='white'; f.slab(a,b,v(y+.1),v(y+.4),d0,out); f.slab(a,b,v(y+.1),v(y+1.32),out-.13,out); for(const e of ends) f.slab(e ? b-.13 : a,e ? b : a+.13,v(y+.4),v(y+1.32),d0,out-.13);
  kit.material=pipe; f.slab(a+.12,b-.12,v(y+1.5),v(y+1.55),out-.1,out-.05); if(detail<2) for(const u of [a+.12,(a+b)/2,b-.17]) f.slab(u,u+.05,v(y+1.32),v(y+1.5),out-.1,out-.05); } };
/** Glass in a grid of steel from the floor to the ceiling of a low storey. */
const grid=(a:number,b:number,y0:number,y1:number,cols:number,rows=4):Hole=>w((a+b)/2,(b-a)/2,y0,y1,{frame:CASE,grid:[cols,rows],own:true});
/** Balcony doors under a blind. */
const doors=(u:number,half:number,base:number,i:number):Hole=>w(u,half,base+.48,base+2.85,{frame:CASE,grid:[2,1],own:true,rollerDrop:[.3,.95,.1,.6][i%4],rollerFinish:'white'});
const each=(from:number,to:number,f:(k:number)=>Hole[])=>Array.from({length:to-from},(_,i)=>f(from+i)).flat();
/** The storeys of a block: garages, offices, the glass storey, the flats. */
const storeys=(b:Block)=>[109.8,112,b.f0,...Array.from({length:b.floors},(_,k)=>b.f0+H*(k+1)).filter(y=>y<b.flat-1),b.flat];

/** The west end by the lane: gates of garages, tall lights of the offices, glass over them, all between white piers. */
const lane=(l:number,colour:string,small:boolean,foot:number)=>{ const P=[0,.27,.7,1].map(t=>.35+(l-.7)*t), S=[[P[0],P[1]-.22],[P[1]+.22,P[2]-.22],[P[2]+.22,P[3]]] as const;
  const holes:Hole[]=S.flatMap(([a,b],i)=>{ const c=i===1 ? 2 : 1, q=(b-a)/c, half=Math.min(1.35,q/2-.14); return [...Array.from({length:c},(_,j)=>garage(a+q*(j+.5),half,109.42,foot)),...(small ? [w((a+b)/2,i===1 ? .75 : .5,110.55,111.5,{frame:CASE,grid:[2,1]})] : [w(a+.42,.28,110.05,111.66,{frame:CASE,grid:[1,2]}),w(b-.42,.28,110.05,111.66,{frame:CASE,grid:[1,2]})]),grid(a+.1,b-.1,112.16,115.15,i===1 ? 8 : 4)]; });
  return {holes,piers:P,draw:(d:Draw)=>{ for(const u of P) slab(d,'white',Math.max(0,u-.24),Math.min(l,u+.24),105.5,115.3,.22); for(const [y0,y1] of [[109.56,109.92],[111.76,112.08]]) slab(d,'white',0,l,y0,y1,.1); for(const o of holes.filter(o=>o.y0===foot)) shut(d,colour,o.u,o.half,109.42); }}; };

/** 283 and 291, two blocks of one drawing. */
const twin=(b:Block,colour:string,foot:number)=>(h:House):Front=>{ const L=b.east-b.west, W=b.north-b.south, low=lane(W,colour,false,foot), F=b.f0, top=b.floors, m=b.deep/2, S0=-b.west, N0=b.east, glass=(k:0|2)=>{ const at=(x:number)=>k ? b.east-x : x-b.west; const g=(p:number,q:number,y0:number,y1:number,n:number)=>{ const [s,t]=[at(p),at(q)].sort((i,j)=>i-j); return grid(s,t,y0,y1,n,y0>115 ? 3 : 4); }; return [g(-18.5,-15.7,112.16,115.2,5),g(-15.1,-11.3,113.3,115.2,5),g(-10.9,-7.1,113.3,115.2,5),g(-6.5,-3,113.3,115.2,5),g(-2.6,1,113.3,115.2,5),...(k ? [[6.1,9.2],[9.6,12.6],[14.4,18.4]] : [[7.6,11.1],[11.6,15],[15.4,18.5]]).map(([p,q])=>g(p,q,116.45,118.2,5))]; };
  const wing=(u:number,i:number,from=0)=>each(from,top,k=>[doors(u,1.15,F+H*k,k+i)]), mid=[-1.85,-.6,1.9];
  return sheet(h,storeys(b),{
    0:[...glass(0),...[-5.65,5.65].flatMap((x,i)=>wing(x+S0,i))],
    1:[...[[.5,3.9,4],[4.35,9.4,6],[9.85,W-.5,4]].map(([p,q,n])=>grid(p,q,116.45,118.2,n,3)),...wing(1.95,1,1),...wing(W-1.95,2,1)],
    2:[...glass(2),...mid.flatMap((x,i)=>each(0,top,k=>[w(N0-x,.4,F+H*k+.95,F+H*k+2.75,{frame:CASE,grid:[1,2],rollerDrop:BLIND[(k*2+i)%7],rollerFinish:'white'})])),...[-13.3,13.3].flatMap(x=>each(0,top,k=>[w(N0-x,.33,F+H*k+1.65,F+H*k+2.6,{frame:CASE,grid:[1,1]})]))],
    3:[...low.holes,...wing(1.9,0),...wing(W-1.9,3)]},{wall:TILE,band:'white',wide:.01},d0=>{
      const south=counted(d0,S0,1), north=counted(on(d0,2),N0,-1), west=on(d0,3), east=on(d0,1), pipe='ironGreen', R=b.flat;
      // The southern bays: two under gables, the middle one under two humps.
      for(const [s,lowY,n0] of [[-1,F,0],[1,F+H,1]] as const) { const X=(p:number,q:number):[number,number]=>s<0 ? [p,q] : [-q,-p], [a,e]=X(-15.2,-7.4); bay(south,[[a,137.5],[(a+e)/2,138.95],[e,137.5]],lowY,b.south-m,b.south); for(const [c,i] of [[-13.55,1],[-9.15,4]] as const) column(south,s<0 ? c : -c,1.14,b.south,lowY,7-n0,.95,2.9,3,i+n0,true,137.1);
        // The northern bays, wide lights to the floor.
        const [p,q]=X(-12.8,-5.9); bay(north,[[p,137.5],[(p+q)/2,138.95],[q,137.5]],lowY,m-b.north,b.deep-b.north); for(const [c,i] of [[-10.9,0],[-7.6,2]] as const) column(north,s<0 ? c : -c,1.16,b.deep-b.north,lowY,7-n0,.35,2.95,3,i+n0,true,137.1); }
      bay(south,[[-3.9,137.3],[-2.5,138.5],[-1.1,138.5],[0,137.8],[1.1,138.5],[2.5,138.5],[3.9,137.3]],F,b.south-m,b.south);
      for(const x of [-1.8,1.8]) { column(south,x,.58,b.south,F,6,.95,2.85,1,x>0 ? 2 : 5,false,133.9); lit(south,x,.58,135.7,137.7,b.south+.02,2,0,[136.9]); slab(south,pipe,x-.58,x+.58,137.25,137.7,b.south+.075); }
      // The dormer over the north side.
      bay(north,[[-2.1,137.4],[0,138.8],[2.1,137.4]],R-.05,m-b.north,.06); for(const x of [-.85,.85]) { lit(north,x,.55,135.75,137.5,.08,2,0,[136.8]); slab(north,pipe,x-.55,x+.55,137.1,137.5,.14); }
      // The piers of the two ends under gables with green glass.
      for(const [e,k0] of [[west,0],[east,1]] as const) { const a=3.65, z=9.95, c=(a+z)/2, lowY=F+H*k0; bay(e,[[a,137.6],[c,139],[z,137.6]],lowY,-3.2,1.8); for(const s of [-1,1]) { column(e,c+s*.85,.5,1.8,lowY,top-k0,1.15,2.8,1,s+3+k0,false,F+H*top-.05); lit(e,c+s*1.5,1.3,135.5,137.5,1.82,5,0,[136.1,136.8]); slab(e,pipe,c+s*1.5-1.3,c+s*1.5+1.3,137.05,137.55,1.875); } }
      // Balconies at the ends and between the southern bays.
      for(const [e,k0,o] of [[west,0,2.4],[east,1,2.25]] as const) { tubs(e,.05,3.65,k0,top,F,0,o,[0],pipe); tubs(e,9.95,W-.05,k0,top,F,0,o,[1],pipe); post(e,'white',0,W,F+H*k0-.12,F+H*k0+.1,0,o); }
      tubs(south,-7.4,-3.9,0,top,F,0,b.south-.1,[],pipe); tubs(south,3.9,7.4,0,top,F,0,b.south-.1,[],pipe); post(south,'white',-15.2,7.4,F-.1,F+.1,0,b.south);
      // The flat rim of the roof over the ends, the balconies and the north wall.
      const rim=(e:Draw,p:number,q:number,o0:number,o1:number)=>{ post(e,'white',p,q,R-.9,R+.06,o0,o1); };
      rim(south,-7.4,-3.9,-.2,b.south); rim(south,3.9,7.4,-.2,b.south); for(const s of [-1,1]) { const [p,q]=s<0 ? [b.west-2.4,-15.2] : [15.2,b.east+2.25]; rim(south,p,q,0,b.south); const [i,j]=s<0 ? [b.west-2.4,-12.8] : [12.8,b.east+2.25]; rim(north,i,j,0,b.deep-b.north); } rim(north,-5.9,5.9,0,b.deep-b.north);
      for(const [e,o] of [[west,2.4],[east,2.25]] as const) { rim(e,0,3.65,0,o); rim(e,9.95,W,0,o); }
      for(const [e,p,q] of [[south,b.west,-16.65],[south,16.65,b.east]] as const) { post(e,'limeOld',p,q,R-.02,R+.05,-3.7,0); post(e,'limeOld',p,q,R-.02,R+.05,-W,-10.1); }
      low.draw(west); slab(on(d0,0),'white',0,.5,105.5,115.3,.1); slab(on(d0,0),'white',3.3,3.75,111.7,115.3,.1); slab(on(d0,0),'white',0,3.75,111.76,112.08,.08); const q=on(d0,2); slab(q,'white',L-.5,L,105.5,115.3,.1); slab(q,'white',L-3.75,L-3.3,111.7,115.3,.1); slab(q,'white',L-3.75,L,111.76,112.08,.08);
      for(const u of [0,4.12,9.62,W]) slab(east,'white',Math.max(0,u-.25),Math.min(W,u+.25),115.8,118.4,.12); }); };

/** Half a drum before a wall from one height to another. */
const drum=({kit,f,v,detail}:Draw,of:string,u:number,half:number,out:number,y0:number,y1:number,trim=0)=>{ const n=detail>1 ? 8 : detail ? 14 : 24, ring=(y:number)=>Array.from({length:n+1},(_,i)=>{ const t=Math.PI*i/n, [x,z]=f.point(u-(half-trim)*Math.cos(t),(out-trim)*Math.sin(t)); return v3(x,v(y),z); }); kit.material=of; kit.loft(ring(y0),ring(y1),[true,true]); };
const round=(d:Draw,u:number,half:number,out:number,f0:number,n:number,top:number)=>{ const {kit,f,v,detail}=d; drum(d,'white',u,half,out,f0,f0+1);
  for(let k=0;k<n;k++) { const y=f0+H*k; drum(d,'glass',u,half,out,y+1,y+2.5,.1); drum(d,'white',u,half,out,y+2.5,k<n-1 ? y+H+1 : top); for(const [p,q] of [[1,1.07],[2.05,2.11],[2.43,2.5]]) drum(d,CASE,u,half,out,y+p,y+q,.06); if(detail<2) { kit.material=CASE; for(const t of [.12,.31,.5,.69,.88]) { const a=Math.PI*t, [x,z]=f.point(u-(half-.07)*Math.cos(a),(out-.07)*Math.sin(a)); kit.box(x,z,v(y+1),v(y+2.5),.05,.05,[false,false]); } } } };

/** 491: the same system with round bays at the ends and balconies round the corners. */
const round491=(h:House):Front=>{ const b=B491, L=b.east-b.west, W=b.north-b.south, F=b.f0, m=b.deep/2, S0=-b.west, N0=b.east, top=5, low=lane(W,'stoneDark',true,108.1), o=b.south, oN=b.deep-b.north;
  const glass=(k:0|2)=>{ const at=(x:number)=>k ? b.east-x : x-b.west, g=(p:number,q:number,y0:number,y1:number,n:number)=>{ const [s,t]=[at(p),at(q)].sort((i,j)=>i-j); return grid(s,t,y0,y1,n,y0>115 ? 3 : 4); }; return [g(-18.5,-15,112.16,115.05,4),g(-14.5,-10.9,112.95,115.05,4),g(-10.4,-6.8,112.95,115.05,4),g(-6.3,-2.7,112.95,115.05,4),g(5.2,9.2,116.3,118.1,4),g(9.7,13.7,116.3,118.1,4),g(14.2,17.9,116.3,118.1,4)]; };
  const wing=(u:number,i:number,from=0)=>each(from,top,k=>[doors(u,1.3,F+H*k,k+i)]), side=(us:readonly number[],from:number)=>us.flatMap((u,i)=>each(from,top,k=>[w(u,.5,F+H*k+1,F+H*k+2.5,{frame:CASE,grid:[1,1],rollerDrop:BLIND[(k*2+i+1)%7],rollerFinish:'white'})])), c=W/2;
  return sheet(h,storeys(b),{0:[...glass(0),...wing(-16.4+S0,0),...wing(16+S0,1,1)],1:[...[[.45,2.9,3],[3.3,6.5,4],[6.9,W-.45,3]].map(([p,q,n])=>grid(p,q,116.3,118.1,n,3)),...side([2,W-2],1)],2:[...glass(2),...wing(N0+16.4,2),...wing(N0-16,3,1)],3:[...low.holes,...side([1.5,W-1.5],0)]},{wall:TILE,band:'white',wide:.01},d0=>{
    const south=counted(d0,S0,1), north=counted(on(d0,2),N0,-1), west=on(d0,3), east=on(d0,1), pipe='ironGreen', R=b.flat;
    // The level way before the garages, and the low banks at its two ends (gableYard.ts).
    { const {kit}=d0, {floor:low,ring:q}=GARAGE_LANE, at=(p:readonly number[],y:number)=>new Vector3(p[0],y,p[1]), up=new Vector3(0,1,0); kit.material='asphalt'; kit.quad(at(q[0],low),at(q[1],low),at(q[2],low),at(q[3],low),up);
      kit.material='limeGrey'; for(const [w0,w1,s] of [[q[0],q[3],-1],[q[1],q[2],1]] as const) kit.tri(at(w0,low),at(w1,low),at(w0,low+.75),new Vector3(.356*-s,0,.934*s)); }
    for(const [e,out] of [[south,o],[north,oN]] as const) { const back=-(b.north-b.south)/2;
      for(const [s,lowY,n0] of [[-1,F,0],[1,F+H,1]] as const) { const p=s<0 ? -14 : 5.4; bay(e,[[p,134.4],[p+4.3,135.5],[p+8.6,134.4]],lowY,back,out); for(const [x,half,i] of [[-12.6,1.17,1],[-7.3,1.3,4]] as const) column(e,s<0 ? x : -x,half,out,lowY,6-n0,.95,2.9,3,i+n0,true,134);
        const [i,j]=s<0 ? [b.west,-14] : [14,b.east]; tubs(e,i+.02,j,n0,top,F,0,out+.6,s<0 ? [0] : [1],pipe); post(e,'white',i,j,R-.85,R+.06,0,out+.6); post(e,'white',i,j,lowY-.1,lowY+.1,0,out+.6); }
      // The middle stands back from the bays, two humps over it with green glass.
      bay(e,[[-4.9,133.8],[-3.3,135],[-1.5,135],[0,134.1],[1.5,135],[3.3,135],[4.9,133.8]],F,back,out-.8); for(const x of [-2.4,2.4]) { column(e,x,.5,out-.8,F,5,.95,2.8,1,x>0 ? 1 : 4,false,130.6); lit(e,x,.7,132.2,134.3,out-.78,2,0,[133.5]); slab(e,pipe,x-.7,x+.7,133.85,134.3,out-.725); } post(e,'white',-5.4,5.4,F-.1,F+.12,0,out-.8); }
    for(const [e,n0] of [[west,0],[east,1]] as const) { round(e,c,2.05,n0 ? 1.8 : 1.9,F+H*n0,top-n0,R+.3); slab(e,'white',0,W,F+H*n0-.1,F+H*n0+.16,.08); for(const u of [e===west ? 1.5 : 2,W-(e===west ? 1.5 : 2)]) for(let k=n0;k<top;k++) slab(e,'white',u-.5,u+.5,F+H*k+2.56,Math.min(R-.1,F+H*(k+1)+.94),.02); slab(e,'limeOld',0,W,R-.5,R+.1,.1); }
    low.draw(west); for(const u of [.02,L-.1]) { const e=u<1 ? on(d0,0) : on(d0,2), q=u<1 ? .03 : L-.11; slab(e,pipe,q,q+.08,106,R-.6,.1); } slab(on(d0,0),'white',0,.45,105.8,115.2,.06); slab(on(d0,0),'white',0,3.9,111.76,112.08,.07); slab(on(d0,2),'white',L-.45,L,105.8,115.2,.06); slab(on(d0,2),'white',L-3.9,L,111.76,112.08,.07); for(const u of [0,3.1,6.7,W]) slab(east,'white',Math.max(0,u-.2),Math.min(W,u+.2),115.8,118.3,.1); }); };

/** A rail of bent pipes on the rim of a terrace. */
const pipes=(d:Draw,a:number,b:number,y:number,at:number)=>{ const {kit,f,v,detail}=d; kit.material='ironGreen'; const n=Math.max(1,Math.round((b-a)/2.6)), q=(b-a)/n; for(let i=0;i<n;i++) { const p=a+q*i+.1, e=a+q*(i+1)-.1; f.slab(p,e,v(y)+.88,v(y)+.94,at-.03,at+.03); if(detail<2) { f.slab(p+.1,e-.1,v(y)+.64,v(y)+.69,at-.03,at+.03); f.slab(p+.2,e-.2,v(y)+.4,v(y)+.45,at-.03,at+.03); } for(const u of [p,e-.06]) f.slab(u,u+.06,v(y),v(y)+.88,at-.03,at+.03); } };
/** Red tiles on a terrace and on its higher part by the avenue. */
const tiled=(d:Draw,step:number,low:number,high:number,deep:number)=>{ const s=on(d,1); post(s,'brickRose',.45,step-.05,low-.05,low+.03,-deep,-.2); post(s,'brickRose',step+.05,s.f.l-.05,high-.05,high+.03,-deep,-.05); };
/** A garage under a terrace: a rim of concrete, gates on the lane. */
const rimmed=(d:Draw,k:number,a:number,b:number,y:number,high:number,of='concrete')=>{ const e=on(d,k); post(e,of,a,b,y-.35,y+high,-.2,.08); };

const fronts:Record<number,(h:House)=>Front>={
  1749827342:twin(A283,'doorGreen',107),
  576654602:twin(A291,'slateDark',107.9),
  470282213:round491,
  // 4494. Offices by the lane, blind lights in the concrete of the passage.
  614054685:h=>{ const side=[w(12.3,.35,111.9,112.35,{frame:CASE,grid:[1,1],own:true}),w(7.4,1.5,111.2,112.1,{frame:CASE,grid:[3,1],own:true})]; return sheet(h,[113.2],{0:[w(2.85,.33,110.05,111.7,{frame:CASE,grid:[1,2],rollerDrop:.9,rollerFinish:'white'}),w(4.2,.33,110.05,111.7,{frame:CASE,grid:[1,2],rollerDrop:.8,rollerFinish:'white'}),garage(4.75,.5,109.3,107.6)],1:[],2:[],3:side},{wall:TILE,band:'white',wide:.01},d=>{ const n=on(d,3); skin(n,'concrete',0,n.f.l,105.5,112.9,side,.02); shut(d,'panelPale',4.75,.5,109.3,-.2,false); for(const k of [0,3]) rimmed(d,k,0,on(d,k).f.l,113.2,.15); slab(d,'white',0,d.f.l,109.5,109.85,.08); slab(d,'white',0,.3,105.5,113,.1); pipes(n,.2,n.f.l-1.2,113.35,-.1); }); },
  // 3322. Three gates of boards under a rim of concrete.
  1892473429:h=>sheet(h,[112.7],{0:[garage(.85,.7,110.6,108.45),garage(3.45,1.4,110.6,108.45),garage(6.8,1.45,110.6,108.45)],1:[],2:[],3:[]},{wall:TILE,band:'white',wide:.01},d=>{ rimmed(d,0,0,d.f.l,112.7,.55); rimmed(d,1,0,13,112.7,.55); slab(d,'white',0,d.f.l,111.2,111.9,.06); for(const [u,q] of [[.85,.7],[3.45,1.4],[6.8,1.45]]) shut(d,'stoneDark',u,q,110.6); tiled(d,13.2,112.7,116.1,8.7); const s=on(d,1); slab(s,'limeDark',0,s.f.l,105.5,112.2,.03); }),
  // 3226. The same on the other side: one gate stands deep in a porch.
  1676223635:h=>sheet(h,[112.7],{0:[garage(1.45,1.15,110.6,108.65,1.8),garage(4.6,1.2,110.6,108.65),garage(7.3,1.1,110.6,108.65)],1:[],2:[],3:[]},{wall:TILE,band:'white',wide:.01},d=>{ rimmed(d,0,0,d.f.l,112.7,.55); rimmed(d,3,0,13,112.7,.55); slab(d,'white',0,d.f.l,111.2,111.9,.06); shut(d,'panelPale',1.45,1.1,110.2,-1.78,false); for(const [u,q] of [[4.6,1.2],[7.3,1.1]]) shut(d,'limeDark',u,q,110.6); }),
  // 4212. A white wall with one slit, a gate on the lane, pipes round the terrace.
  334848814:h=>{ const slit=[w(8.6,1.55,111.9,112.25,{frame:CASE,grid:[4,1],own:true})]; return sheet(h,[113.25],{0:[garage(2.2,.95,110.9,108.75)],1:slit,2:[],3:[]},{wall:TILE,band:'white',wide:.01},d=>{ const s=on(d,1); skin(s,'white',0,s.f.l,105.5,112.9,slit,.02); shut(d,'slateDark',2.2,.95,110.9); rimmed(d,0,0,d.f.l,113.25,.1,'white'); rimmed(d,1,0,13.4,113.25,.1,'white'); pipes(s,.2,13.4,113.35,-.1); tiled(d,13.7,113.25,116.35,5.8); }); },
  // 6251. The terrace along the south side of the first block.
  1407538511:h=>sheet(h,[113.2],{0:[w(1.9,.3,110.05,111.7,{frame:CASE,grid:[1,2],rollerDrop:.9,rollerFinish:'white'})],1:[w(3.3,.9,111.7,112.05,{frame:CASE,grid:[2,1]})],2:[],3:[]},{wall:'white',band:'white',wide:.01},d=>{ rimmed(d,0,0,d.f.l,113.2,.7,'white'); rimmed(d,1,0,13.8,113.2,.7,'white'); slab(d,'white',0,d.f.l,109.5,109.85,.08); }),
  840955951:h=>sheet(h,[105.3],{0:[],1:[],2:[leaf(1.8,.5,104.4,'timberWorn')],3:[]},{wall:'limeGrey',band:'limeGrey',wide:.01},()=>{}),
  // 6039. The back of the hall: bare render and concrete.
  1097460828:h=>sheet(h,[111.2],{0:[],1:[],2:[],3:[]},{wall:'limeGrey',band:'limeGrey',wide:.01},()=>{}),
  // 1093. Flats of 1989: white render scored at every floor, balconies closed with glass.
  430214081:h=>{ const S=109.42, P=2.93, F={frame:'white',grid:[2,1]} as const, light=(u:number,half:number,k:number,i:number):Hole=>w(u,half,S+P*(k-1)+1.6,S+P*(k-1)+2.68,{...F,rollerDrop:[.85,0,.4,.15,.8,.2][(k+i)%6],rollerFinish:'white'}), six=[0,1,2,3,4,5], levels=[S,S+P,S+2*P,S+3*P,S+4*P,125.4];
    const plain=(us:readonly number[])=>us.flatMap((u,i)=>six.slice(0,5).map(k=>light(u,.6,k,i*2)));
    return sheet(h,levels,{0:[...six.slice(0,5).map(k=>light(3.75,.62,k,0)),w(9.1,1,118.6,120.4,{...F,own:true})],1:[],2:[],3:[...[0,1,2,3,4].map(k=>w(3.27,.48,110.63+P*k,111.73+P*k,{frame:'dark',grid:[1,1],own:true})),w(3.58,.62,106.85,108.78,{...F,own:true})],
      4:[-1,0,1,2,3,4].flatMap(k=>[w(1.37,.25,S+P*k+1.12,S+P*k+2.25,{...F,grid:[1,1],rollerDrop:k%2 ? .9 : 0,rollerFinish:'white'}),...(k<0 ? [] : [w(3.55,1,S+P*k+.28,S+P*k+2.45,{...F,rollerDrop:[.1,.9,.4,.5,.2][k],rollerFinish:'white'})])]),5:[],6:plain([2.6,5.9,9.1]),7:plain([3,6.5]),8:[],9:plain([3.5,7,10.3])},{wall:'white',band:'white',wide:.01},d=>{ const {kit,f,v,detail}=d;
      for(const k of [0,1,4,5,6,7,8,9]) { const e=on(d,k); if(detail<2) { kit.material='limeGrey'; for(let i=0;i<5;i++) e.f.block(0,e.f.l,v(S+P*i)-.02,v(S+P*i)+.02,0,.008); } }
      // The gable over the lane with two small lights, the tiles out over it and over the two long walls.
      veil(d,'white',[[.02,125.5],[5.74,127.8],[11.68,125.5]],125.2,-.1,.01); lit(d,3.75,.6,125.65,126.6,.02,2,.3); lit(d,7.1,.5,125.4,126.5,.02,1,.95);
      veil(d,'slateDark',[[-1.15,125.27],[5.74,127.97],[12.45,125.35]],0,-.15,.75,.1); veil(d,'limeOld',[[-1.1,125.19],[5.74,127.87],[12.4,125.26]],0,-.05,.7,.07);
      const eave=(e:Draw,a:number,b:number,y:number,out:number)=>{ post(e,'limeOld',a,b,y-.18,y,0,out-.06); post(e,'slateDark',a,b,y,y+.13,0,out); };
      const s=on(d,1); eave(s,-.6,7.35,125.28,.75); eave(on(d,9),0,on(d,9).f.l+.6,125.2,1.1); eave(on(d,4),.3,5.9,125.1,.7); eave(on(d,6),-.5,11.9,125.1,.5);
      const closed=(e:Draw,a:number,b:number,out:number,y0:number,y1:number,rows:readonly (readonly [number,number])[],n:number)=>{ post(e,'white',a,b,y0,y1,0,out); for(const [p,q] of rows) { const m=p+(q-p)*.68; lit(e,(a+b)/2,(b-a)/2-.2,p,q,out,1); e.kit.material='ironWhite'; for(let i=0;i<=n;i++) { const u=a+.2+(b-a-.4)*i/n; e.f.slab(u-.03,u+.03,v(p),v(q),out+.03,out+.09); } for(const y of [p,m,q]) e.f.slab(a+.14,b-.14,v(y)-.03,v(y)+.03,out+.03,out+.09);
        for(const [s,g] of [[a,-1],[b,1]] as const) { e.kit.material='glass'; e.f.slab(g<0 ? s-.02 : s,g<0 ? s : s+.02,v(p),v(q),.12,out-.12); if(detail<2) { e.kit.material='ironWhite'; for(const t of [.1,out/2,out-.14]) e.f.slab(g<0 ? s-.05 : s,g<0 ? s : s+.05,v(p),v(q),t,t+.05); e.f.slab(g<0 ? s-.05 : s,g<0 ? s : s+.05,v(m)-.03,v(m)+.03,.1,out-.09); } } } };
      const row=(k:number)=>[S+P*(k-1)+1.72,S+P*(k-1)+3.16] as const; closed(d,6.3,11,.95,105.6,117,[row(0),row(1),row(2)],6); closed(d,6.3,11,.95,118.45,123.2,[row(4)],6);
      // The tower of bays on the south side stands on a plinth and ends under an eave of its own.
      closed(s,4.03,7.28,1.64,106.3,124.5,six.map(k=>[107.78+P*k,109.33+P*k] as const),3); post(s,'white',4.15,7.2,105.2,106.3,0,1.2); post(s,'limeOld',3.7,7.6,124.4,124.52,0,2); post(s,'slateDark',3.65,7.65,124.52,124.64,0,2.05); post(s,'white',4.03,7.28,124.6,125.2,0,.3);
      // Steps of stone to the door in the corner, rails before the long windows.
      const c=on(d,3); for(let i=0;i<5;i++) post(c,'stoneBuff',.05,c.f.l+2.2,105,106.83-.2*i,0,1.1+.34*i); post(c,'white',2.75,4.2,109.05,109.15,0,.7);
      const q=on(d,4); for(let k=0;k<5;k++) { const y=S+P*k+.3; run(q,'iron',[2.5,.12,y],[4.6,.12,y],.95,.12); } }); },
};

export const narigao671Seeds=Object.keys(fronts).map(Number), narigao671Roofs=Object.keys(roofs).map(Number);
const measured=roofed(roofs);
/** No wall here leans on a neighbour: the map calls the stair wall of 1093 and some ends of the terraces shared. */
/** Where the way before a row of garages lies, the laser of 2024: wall, height. The land of the app is fitted anew with every bake and came up over the foot of their doors. */
const ways:Record<number,readonly (readonly [number,number])[]>={470282213:[[3,GARAGE_LANE.floor],[0,GARAGE_LANE.floor]],1892473429:[[0,108.4],[1,108.4]],1676223635:[[0,108.6],[1,108.6]],334848814:[[0,108.7]]};
export const narigao671House=(h:House):House=>{ const m=measured(h), way=ways[h.seed]; return m===h ? h : {...m,joined:undefined,...(way && m.land && {land:m.land.map((v,k)=>{ const at=way.find(([e])=>e===k); return at ? +(at[1]-m.floor).toFixed(2) : v; })})}; }, narigao671=fronted(fronts,roofs);
