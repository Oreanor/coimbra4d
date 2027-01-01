import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { each, pane, sheet as drawn, type Wall } from './vieira523.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { arched, balcony, box, boxed, chimney, flat, hood, isSmall, leaf, low, rail, slab, type Cap, type Draw } from './queiros596.ts';

// Rua Trindade Coelho, 2026 (ticket 609).
// Fronts off the Street View of 2009–2026, laid on the walls by the corners of the houses; roofs off the laser of 2024. See dossiers/today/trindade-coelho/round-609.md.
// Heights are over the sea, metres along a wall from its left end as seen from outside.

type Plan=ReturnType<typeof plan>;
type Tilt=readonly [y:number,along:number,into:number];
type Roof={ /** corners of the plan */ n:number; /** eave recorded before, so that a later survey is never overwritten */ was?:number; /** wall the metres are counted from */ edge?:number;
  /** recorded before in two bodies, which these planes replace */ parts?:true;
  eaves:number; ridge:number; floor?:number; floors?:number; finish?:CompoundRoof['finish']; slopes:readonly Tilt[]; groups?:number[][];
  caps?:(p:Plan,tilt:(t:Tilt)=>RoofPlane)=>Cap[];
  /** Walls that stand behind the recorded outline, which follows the balconies: wall, metres. */ back?:readonly [number,number];
  /** A plan of its own, with the wall of the old one that each new wall takes its land from. */ ring?:(p:Plan,r:P[])=>{ring:P[];from:number[]}; };
const deck=(y:number,n:number,more:Partial<Roof>={}):Roof=>({n,eaves:y,ridge:y,finish:'gravel',slopes:[[y,0,0]],...more});

const roofs:Record<number,Roof>={
  // North side of the street, from the east.
  // 1839. A flat roof over the front, the attic set back with its own ridge.
  1061196909:{n:8,was:111.1,eaves:110.2,ridge:114.3,floor:98,floors:4,slopes:[[110.23,0,0]],
    caps:(p,t)=>[{ring:p.box(.05,11.8,2.9,6.85),plane:t([111.4,0,.425]),tiled:true},{ring:p.box(-1.75,11.8,6.85,12.9),plane:t([117.2,0,-.423]),tiled:true},{ring:p.box(-1.75,.05,5.45,6.85),plane:t([111.4,0,.425]),tiled:true},{ring:p.box(-1.5,4,12.9,14.9),plane:t([117.2,0,-.423]),tiled:true},box(p,4.9,7.1,9.9,13.3,115)]},
  // 2228. A ridge along the street, a long wing behind.
  1244569221:{n:6,was:112.2,eaves:112.3,ridge:114.5,floor:99.2,floors:4,back:[0,1.3],slopes:[[111.77,0,.398],[116.14,0,-.244]]},
  // 1250. A terrace across the front, the attic behind it.
  276803710:{n:12,was:113.5,parts:true,floor:101.2,eaves:113.4,ridge:118.3,slopes:[[113.43,0,0]],
    caps:(p,t)=>[{ring:p.box(-.05,21.3,2.45,9.6),plane:t([115.77,0,.266]),tiled:true},{ring:p.box(-.05,21.3,9.6,10.4),plane:t([122.45,0,-.429]),tiled:true},{ring:p.box(5.3,16.6,10.4,14),plane:t([122.45,0,-.429]),tiled:true},{ring:p.box(9.45,12.55,14,16.1),plane:t([122.45,0,-.429]),tiled:true}]},
  // 1266, 1180. Twins: a low eave before the ridge, a hip on one side, a lower wing to the yard.
  19142292:{n:8,was:114.7,eaves:114.85,ridge:117.45,back:[0,1.3],slopes:[[115.35,0,.283],[119.45,0,-.262],[123.8,-.43,0],[92.6,0,8],[225,0,-8],[114.85,0,0],[227,0,-8],[114.15,0,0]],groups:[[0,1,2,3,4],[5,6],[7]],caps:p=>[chimney(p,9.2,10.8,12.3,13.5,117.7)]},
  706558477:{n:12,was:115.3,eaves:115.55,ridge:118,back:[0,1.3],slopes:[[116.05,0,.28],[119.85,0,-.25],[115.75,.42,0],[100.6,0,8],[236,0,-8],[115.55,0,0],[222,0,-8],[116.9,0,-.155],[7,0,8]],groups:[[0,1,2,3,4],[5,6],[7,8]],caps:p=>[chimney(p,9.2,11,11.2,12.8,118.4)]},
  // 192. The tower over its terrace: the plan recorded is that of the terrace.
  893823069:{n:4,eaves:117.4,ridge:118.6,floor:101.85,floors:5,finish:'gravel',slopes:[[114.83,0,.225],[123.42,0,-.228],[116.74,.159,0],[122.6,-.196,0]],caps:p=>[box(p,12,18,12.2,20,119.7),box(p,14,18,16,21.5,120.3)],
    ring:p=>({ring:[p.at(2.3,9.8),p.at(27.6,9.8),p.at(27.6,27.7),p.at(2.3,27.7)],from:[]})},
  // 578. Ridge along the slope over the gallery, a flat strip behind it and the room of the stairs.
  604199426:{n:17,was:109.8,edge:11,eaves:110,ridge:113.1,floor:96.5,slopes:[[110.08,0,.622],[115.44,0,-.466],[111.6,.503,0],[220,-8,0],[110.5,0,.5],[113.85,0,-.37],[112.05,0,0],[121.4,-.455,0],[110.15,0,0]],groups:[[0,1,2,3],[4,5,6,7],[8]],caps:p=>[box(p,10.5,13,7.5,10,114.25)]},
  // 3712. A gable to the street.
  1223674338:{n:4,was:104.6,eaves:104.4,ridge:107.7,slopes:[[102.94,.802,0],[112.71,-.801,0]]},
  // 1949. Two ridges side by side, a terrace cut into the front slope.
  301462457:{n:6,was:113,eaves:112.8,ridge:116.75,floor:104.3,back:[0,1.4],slopes:[[112.19,0,.428],[118.17,0,-.474],[155,-8,0],[112.1,0,.454],[121.34,0,-.448],[73,8,0]],groups:[[0,1,2],[3,4,5]],caps:p=>[box(p,6,12,3,6.3,113.1,{sunken:true})]},
  // 1733. Two ridges that cross.
  867842654:{n:12,eaves:115.6,ridge:118.8,slopes:[[116.02,.511,0],[121.71,-.511,0],[117.31,0,.257],[123.13,0,-.456],[112.04,0,.812],[123.33,0,-.642],[117.44,0,0],[78,8,0]],groups:[[0,1,2,3],[4,5,6,7]]},
  // 2426. Hipped, a terrace behind.
  813950653:{n:10,was:115.7,eaves:115.4,ridge:118.4,floor:108.3,back:[0,1.3],slopes:[[118.56,.552,0],[118.16,-.33,0],[114.71,0,.363],[123.72,0,-.457],[246,0,-8],[111.7,0,0]],groups:[[0,1,2,3,4],[5]]},
  // 2282. The body hipped, a wing beside it with a lower roof to the yard.
  958021525:{n:10,was:116.1,eaves:117,ridge:118.8,slopes:[[116.9,0,.45],[117.1,.35,0],[121,-.42,0],[154,0,-4],[115.9,.5,0],[121.5,0,-.27],[96,10,0],[116.3,0,.3],[121.5,0,-.5],[121.9,.7,0],[200,0,-9.5],[117.95,0,-.28],[60,0,8]],groups:[[0,1,2,3],[0,4,2,5,6],[7,8,9,10],[11,12]]},
  // 1794. A pair under one hipped roof; the wall stands back behind the balconies.
  932898023:{n:10,was:116.7,eaves:116,ridge:119.6,floor:107.6,floors:3,back:[0,1.9],slopes:[[114.81,0,.625],[125.44,0,-.558],[117.63,.339,0],[121.54,-.314,0]]},
  // 1313. Two halves at different heights, each with a ridge along the street.
  2057093906:{n:22,was:117,eaves:116,ridge:120.1,slopes:[[115.5,0,.335],[119.47,0,-.308],[117.28,0,.327],[122.69,0,-.307],[77,8,0]],groups:[[0,1],[2,3,4]],
    ring:(p,r)=>({ring:[p.at(-2.68,1.5),p.at(19.92,1.5),...r.slice(4,20)],from:[0,3,...r.slice(4,20).map((_,i)=>i+4)]})},
  // 1410. A hipped villa: the porch lies open under the roof, the right block is flush with its edge.
  674771188:{n:6,was:116.9,eaves:117.2,ridge:119.9,slopes:[[116.39,0,.467],[123.42,0,-.5],[116.89,.33,0],[124.93,-.434,0],[117.56,0,.168],[124.48,-.41,0],[119.98,0,-.18],[24.5,8,0]],groups:[[0,1,2,3],[4,5,6,7]],caps:p=>[chimney(p,7.7,8.5,6.9,7.7,121)],
    ring:(p,r)=>({ring:[p.at(0,2),p.at(11.56,2),p.at(11.56,0),...r.slice(1)],from:[0,0,0,1,2,3,4,5]})},
  // 658. Hipped, a flat strip and a lower one to the yard.
  1846764485:{n:4,was:122.7,eaves:122.8,ridge:125.3,slopes:[[122.62,0,.42],[128.21,0,-.438],[122.74,.359,0],[133.17,-.394,0],[216,0,-8],[123.05,0,0],[231,0,-8],[118.9,0,0]],groups:[[0,1,2,3,4],[5,6],[7]]},
  // Garages and sheds. Those below the street have their roofs at its height: the land recorded there is the roof itself.
  33590415:deck(106.65,4,{floor:104.1}),
  1767902089:deck(99.7,9,{floor:97.2,floors:1}),
  765351375:{n:4,eaves:102.3,ridge:103.2,floor:99.9,slopes:[[102.19,0,.293],[104.4,0,-.311]]},
  2121024960:{n:6,eaves:100.6,ridge:102.1,floor:98.4,floors:1,slopes:[[102.24,-.19,-.199]]},
  1805361847:deck(103.8,4,{floor:98.6,floors:2,caps:p=>[box(p,.05,5.6,.05,1.8,105.8)]}),
  1507796688:deck(103.7,6,{floor:99.8,floors:1,caps:p=>[box(p,7.6,8.7,.1,4.6,108)]}),
  // 1969. A row of garages under the street; at its end a pavilion of concrete that stands up to the pavement.
  1230456368:{n:4,eaves:99.7,ridge:101,floor:97.4,finish:'gravel',slopes:[[101.01,0,-.27]],caps:p=>[box(p,1,4.7,.3,3.9,108.95)]},
  62232601:deck(110.35,4,{floors:2}),
  1875830714:deck(107.85,4),
  2000308103:deck(107.9,4),
  835308148:deck(113.35,4,{floor:111}),
  709381671:deck(114.4,4,{floor:111.9}),
  315732363:deck(106.2,4,{was:106.2,floors:2}),
};
/** Houses whose recorded planes already meet the laser: kept, only written so that the front can be laid to them. */
const kept:Record<number,{floor?:number}>={1406523828:{floor:103.3},1571538775:{}};

/** Wall k moved into the plot, its ends sliding along the walls beside it. */
const behind=(r:P[],k:number,by:number):P[]=>{
  const n=r.length, {n:into}=plan(r,k), a=r[k], b=r[(k+1)%n];
  const slide=(from:P,to:P):P=>{ const d:P=[to[0]-from[0],to[1]-from[1]], t=by/(d[0]*into[0]+d[1]*into[1]); return [from[0]+d[0]*t,from[1]+d[1]*t]; };
  return r.map((q,i)=>i===k ? slide(a,r[(k+n-1)%n]) : i===(k+1)%n ? slide(b,r[(k+2)%n]) : q);
};

/** Where the top storey of a front was measured to end. The eaves of the laser lie elsewhere, and without this level the storeys are squeezed under them, away from the balconies. */
const ends:Record<number,number>={19142292:114.8,276803710:113.4,604199426:109.9,674771188:116.9,706558477:115.5,813950653:115.5,867842654:115.7,893823069:117.4,1230456368:99.9,1406523828:117.3,1571538775:120.3,1846764485:122.7,2057093906:117.3};
export const trindade609House=(h:House):House=>{ const q=shaped(h), end=ends[h.seed]; return q===h || !end || !q.lidar ? q : {...q,lidar:{...q.lidar,openingEaves:end}}; };
const shaped=(h:House):House=>{
  const o=roofs[h.seed], r=h.outline;
  if(!r || h.front || h.lidar?.compound || (h.lidar?.parts && !o?.parts)) return h;
  if(kept[h.seed]) return h.lidar?.planes ? {...h,...kept[h.seed],lidar:{...h.lidar,planes:undefined,compound:{slopes:h.lidar.planes,groups:[h.lidar.planes.map((_,i)=>i)]}}} : h;
  if(!o || r.length!==o.n || h.lidar?.eaves!==o.was) return h;
  const p=plan(r,o.edge ?? 0), own=o.ring?.(p,r), ring=own?.ring ?? (o.back ? behind(r,...o.back) : r);
  const tilt=([y,along,into]:Tilt)=>p.pitch(y,into,along,ring[0]), slopes=o.slopes.map(tilt);
  return {...h,...(o.floor && {floor:o.floor}),...(o.floors && {floors:o.floors}),outline:ring,
    ...(own && {beside:undefined,open:undefined,eaves:undefined,land:own.from.length ? own.from.map(k=>h.land?.[k] ?? 0) : undefined}),
    lidar:{eaves:o.eaves,ridge:o.ridge,compound:{slopes,groups:o.groups ?? [slopes.map((_,i)=>i)],...(o.finish && {finish:o.finish}),...(o.caps && {caps:o.caps(p,tilt)})}}};
};

export const sheet=(h:House,levels:number[],rows:Record<number,Hole[]>,look:Partial<Look>,draw:(d:Draw)=>void,street=0):Front=>{
  // The storeys end where they were measured, not at the first slope over the middle of the wall: behind a terrace or a low eave that one lies deeper.
  return drawn({...h,lidar:h.lidar && {...h.lidar,compound:undefined}},levels,Object.fromEntries(Object.entries(rows).map(([k,all])=>[k,all.filter(o=>!isSmall(o))])),look,d=>{
    draw(d); const {kit,f,v}=d; for(const o of (rows[street] ?? []).filter(isSmall)) { pane(kit,f,o.u,o.half,v(o.y0),v(o.y1),.075,o.frame); if(o.bars && d.detail<2) { kit.material='iron'; for(let i=1;i<6;i++) { const u=o.u-o.half+o.half*i/3; f.block(u-.012,u+.012,v(o.y0),v(o.y1),.12,.145); } } }
  },{},street);
};
/** A second colour over part of the wall, left open where the windows are. */
export const skin=({kit,f,v}:Draw,of:string,a:number,b:number,y0:number,y1:number,holes:readonly Hole[],out=.03)=>{
  kit.material=of; const cuts=[a,b,...holes.flatMap(o=>[o.u-o.half,o.u+o.half])].filter(u=>u>=a && u<=b).sort((p,q)=>p-q);
  for(let i=1;i<cuts.length;i++) { const s=cuts[i-1], t=cuts[i], m=(s+t)/2; if(t-s<.01) continue; let y=y0;
    for(const o of holes.filter(o=>Math.abs(o.u-m)<o.half).sort((p,q)=>p.y0-q.y0)) { if(Math.min(o.y0,y1)>y) f.block(s,t,v(y),v(Math.min(o.y0,y1)),0,out); y=Math.max(y,o.y1); } if(y<y1) f.block(s,t,v(y),v(y1),0,out); }
};
/** The door of a garage on what stands out before the wall: a leaf with its boards, `lights` panes along the top. */
export const gate=({kit,f,v,detail}:Draw,of:string,a:number,b:number,y0:number,y1:number,at:number,lights=0)=>{
  kit.material=of; f.block(a,b,v(y0),v(y1),at,at+.05); if(detail>1) return; kit.material='iron'; for(let y=y0+.5;y<y1-.15;y+=.5) f.block(a+.03,b-.03,v(y),v(y)+.02,at+.05,at+.06);
  for(let i=0;i<lights;i++) { const q=(b-a)/lights; pane(kit,f,a+q*(i+.5),q/2-.14,v(y1)-.42,v(y1)-.14,at+.05); }
};
/** A free post before the wall. */
export const post=({kit,f,v}:Draw,of:string,a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>{ kit.material=of; f.slab(a,b,v(y0),v(y1),d0,d1); };
export type At=readonly [u:number,d:number,y:number];
const spot=({f,v}:Draw,[u,d,y]:At)=>{ const [x,z]=f.point(u,d); return v3(x,v(y),z); };
/** A fence of pipes between two points, level or up a slope: the points are its foot. */
export const run=(d:Draw,of:string,a:At,b:At,high:number,step=.15,low=.08)=>{ const {kit,detail}=d, A=spot(d,a), B=spot(d,b), up=v3(0,1,0), lift=(p:typeof A,y:number)=>p.clone().setY(p.y+y); kit.material=of;
  for(const t of [low,high]) kit.beam(lift(A,t),lift(B,t),.05,.05,up,[true,true]); const n=Math.max(1,Math.round(A.distanceTo(B)/(detail>1 ? 1.2 : detail ? .4 : step))); for(let i=0;i<=n;i++) { const p=A.clone().lerp(B,i/n), w=i && i<n ? .012 : .025; kit.box(p.x,p.z,p.y,p.y+high+.02,w,w,[false,true]); } };
/** A wall whose top slopes: its middle line, the heights of the foot and of the two ends of the top. */
const cheek=(d:Draw,of:string,a:At,b:At,foot:number,wide=.2)=>{ const {kit,v}=d, A=spot(d,a), B=spot(d,b), x=B.x-A.x, z=B.z-A.z, l=Math.hypot(x,z), p=-z/l*wide/2, q=x/l*wide/2; kit.material=of;
  const ring=(c:typeof A)=>[v3(c.x+p,v(foot),c.z+q),v3(c.x+p,c.y,c.z+q),v3(c.x-p,c.y,c.z-q),v3(c.x-p,v(foot),c.z-q)]; kit.loft(ring(A),ring(B),[true,true]); };
/** Steps up into the slope: from depth d0 and height y0 to d1 and y1. */
const flight=(d:Draw,of:string,a:number,b:number,d0:number,d1:number,y0:number,y1:number)=>{ const n=d.detail>1 ? 4 : Math.round((y1-y0)/.175); for(let i=0;i<n;i++) post(d,of,a,b,y0-.6,y0+(y1-y0)*(i+1)/n,d1,d0+(d1-d0)*i/n); };
/** A pier of plaster edged with stone, as they stand between the drives. */
const pier=(d:Draw,of:string,a:number,b:number,y0:number,y1:number,at:number,deep=.3)=>{ post(d,of,a,b,y0-.4,y1-.1,at-deep,at); post(d,'limeSmoke',a-.03,b+.03,y1-.1,y1,at-deep-.03,at+.03); if(b-a>.5) for(const u of [a,b-.14]) post(d,'limeSmoke',u-.015,u+.155,y0-.4,y1-.1,at-deep-.015,at+.015); };
/** A wall on a line of its own, away from the point behind it: the ground is given at every corner. */
export const walls=(d:Draw,g:readonly (readonly [P,number])[],back:P,draw:(q:Draw,ground:number)=>void)=>{ for(let i=1;i<g.length;i++) draw({...d,f:wallOf(d.kit,[g[i-1][0],g[i][0],back],0)},(g[i-1][1]+g[i][1])/2); };
/** The old parapet of the street over the gardens and garages below it, with the posts of its fence. */
const parapet=(q:Draw,y:number)=>{ const {kit,f,v}=q; post(q,'stoneOld',0,f.l,y-3,y+.9,-.28,0); post(q,'limeSmoke',0,f.l,y+.9,y+1,-.32,.04); if(q.detail>1) return; kit.material='iron'; const n=Math.max(1,Math.round(f.l/3)); for(let i=0;i<=n;i++) { const u=(f.l-.05)*i/n; f.slab(u,u+.05,v(y+1),v(y+2.6),-.17,-.12); } for(const t of [1.05,1.8,2.55]) f.slab(0,f.l,v(y+t),v(y+t)+.03,-.155,-.13); };
const W={frame:'white'} as const, G={pane:'plain',frame:'white',grid:[2,1]} as const;
export const raised=(o:Hole,y0:number):Hole=>({...o,y0,raisedEntry:true});

/** nº 8–10 and 12, built to one design: garages in a base that carries the lowest balconies, two balconies to a floor between white piers. */
const twin=(h:House,o:{wall:string;rail:string;gates:string;lights:number;levels:number[];own:[number,number][];base:[number,number];front:[number,number][];way:[number,number];top:number;lit:number[];doors:number[];sills:[number,number][];pier:number;glazed?:number;yard:(d:Draw)=>void}):Front=>{
  const [L0,L1,L2]=o.levels, out=1.3, sides=o.lit.flatMap(u=>o.sills.map(([a,b])=>w(u,.78,a,b,W)));
  return sheet(h,o.levels,{0:[...o.own.map(([a,b])=>leaf((a+b)/2,(b-a)/2,o.top,o.gates)),...sides,...o.doors.flatMap(u=>[L0,L1,L2].map(y=>w(u,.72,y,y+2.25,W)))]},{wall:o.wall,band:'white',wide:.1},d=>{ const {f,kit,v,detail}=d, [a,b]=o.base;
    slab(d,o.wall,a,b,101.5,L0,out); for(const [s,t] of o.front) gate(d,o.gates,s,t,102.3,o.top-.05,out,o.lights); kit.material='dark'; f.block(...o.way,v(102.3),v(o.top-.05),out,out+.02); gate(d,'timberDark',(o.way[0]+o.way[1])/2-.5,(o.way[0]+o.way[1])/2+.5,102.3,o.top-.35,out+.01);
    for(const u of o.lit) for(let i=0;i<o.sills.length-1;i++) slab(d,'white',u-.78,u+.78,o.sills[i][1]+.12,o.sills[i+1][0]-.12,.04);
    for(const y of [L0,L1,L2]) { for(let i=0;i<o.doors.length;i+=2) slab(d,'white',o.doors[i]+.84,o.doors[i+1]-.84,y+.05,y+2.3,.05);
      for(const [s,t] of [[a,o.pier-.1],[o.pier+.1,b-1.3]]) { kit.material='white'; f.block(s,t,v(y)-.2,v(y)+.04,0,out); kit.material=o.rail; f.block(s+.08,t-.08,v(y)+.14,v(y)+.95,out-.07,out-.03); f.block(s+.02,s+.06,v(y)+.14,v(y)+.95,.1,out-.05); f.block(t-.06,t-.02,v(y)+.14,v(y)+.95,.1,out-.05);
        kit.material='iron'; f.block(s,t,v(y)+.97,v(y)+1.02,out-.1,out); if(detail<2) for(let u=s+.1;u<t;u+=1.05) f.block(u,u+.04,v(y)+.04,v(y)+.97,out-.07,out-.02); } }
    for(const u of [a+.02,o.pier,b-1.3]) slab(d,'white',u-.12,u+.12,L0,o.levels[3]-.05,.1); slab(d,'white',0,f.l,o.levels[3]-.2,o.levels[3]-.02,.35);
    if(o.glazed!==undefined) { const y=o.levels[o.glazed]; for(let i=0;i<5;i++) { const q=(o.pier-.2-a)/5; pane(kit,f,a+.1+q*(i+.5),q/2-.07,v(y)+.95,v(o.levels[o.glazed+1])-.3,out-.06,'iron'); } }
    o.yard(d);
  });
};

const fronts:Record<number,(h:House)=>Front>={
  // 1839. White, four storeys: garages, then three floats with one long balcony each.
  1061196909:h=>{ const floors=[[100.9,102,103.3],[103.75,104.95,106.2],[106.6,107.85,109]];
    return sheet(h,[100.9,103.75,106.6,110.2],{0:[leaf(9.37,1.05,100,'limeGrey'),leaf(12.25,1.05,100,'limeGrey'),...floors.flatMap(([l,a,b])=>[w(3.55,.75,l,b,W),w(6.47,.72,l,b,W),w(9.35,.75,a,b,W),w(12.3,.8,a,b,W)])]},{wall:'white',band:'limeOld',wide:.1},d=>{ const {f}=d;
      for(const [y] of floors) balcony(d,1.8,8.5,y+.05,1,'limeOld','ironWhite'); slab(d,'limeOld',0,f.l,100.78,100.95,.08); slab(d,'limeOld',0,f.l,109.95,110.25,.3); }); },
  // 2228, nº 4. Cream: on the left a deep loggia over a garage in the base, on the right two axes of windows.
  1244569221:h=>{ const L=[103.05,106.15,109.3];
    return sheet(h,[...L,112.3],{0:[leaf(7.62,1.02,102.25,'white'),leaf(11.3,1.1,102.25,'white'),...L.flatMap((y,i)=>[w(2.95,.6,y,[105.3,108.3,111.2][i],W),w(7.97,.57,y+1.13,y+2.48,W),w(10.65,.6,y+1.13,y+2.48,W)])]},{wall:'limeButter',band:'limeOld',wide:.1},d=>{ const {f,kit,v}=d;
      slab(d,'limeButter',0,6,98.5,102.95,1.3); gate(d,'white',2,4.55,99.4,102.1,1.3); slab(d,'limeOld',0,6.05,102.9,103.08,1.35);
      for(const y of L) { if(y>104) { kit.material='limeOld'; f.block(0,5.5,v(y)-.2,v(y)+.03,0,1.3); } rail(d,.05,5.3,y+.03,1.24,'iron',.95); slab(d,'limeOld',5.6,f.l,y-.06,y+.1,.06); } post(d,'limeButter',5.3,5.55,103,112.2,-.3,1.3); post(d,'limeButter',0,.22,103,112.2,-.3,1.3); post(d,'limeOld',0,5.6,112,112.25,-.3,1.4); post(d,'limeOld',5.6,f.l,112,112.25,-.3,.4);
      // West of the house the common stair goes up into the slope in two flights between rails of rusty iron; a rough wall closes it.
      flight(d,'stoneOld',-1.6,-.12,2.8,-1.7,100.2,103); post(d,'stoneOld',-1.6,-.12,101,103,-3,-1.7); flight(d,'stoneOld',-1.6,-.12,-3,-6,103,104.8); cheek(d,'limeIce',[-1.72,3.5,100.9],[-1.72,-1.7,103.85],99.4); cheek(d,'limeIce',[-1.72,-1.7,103.85],[-1.72,-6.3,105.6],99.6); post(d,'limeSmoke',-1.82,0,101.5,106.2,-6.5,-6.3);
      run(d,'sheetRust',[-.16,2.7,100.25],[-.16,1.35,101.1],.95); run(d,'sheetRust',[-.06,1.35,101.1],[-.06,-1.7,103],.95); run(d,'ironWhite',[-1.72,-1.7,103.85],[-1.72,-6.2,105.6],.5,.9);
      // East of it another stair of the same kind between the house and the wall of the next garden.
      flight(d,'stoneOld',f.l+.15,f.l+1.3,0,-5.6,99.4,102.9); cheek(d,'concrete',[f.l+1.45,3.7,100.45],[f.l+1.45,-.6,100.9],98,.25); cheek(d,'concrete',[f.l+1.45,-.6,102.9],[f.l+1.45,-6,104.2],98,.25);
      // Low walls of concrete before the garages, a rusty leaf turned in beside each.
      for(const [a,b,y] of [[.5,1.75,100.1],[4.8,6.15,99.8],[9.4,f.l+1.5,99.55]]) { post(d,'concrete',a,b,y-.6,y+1,3.6,3.82); post(d,'concrete',a,a+.3,y-.6,y+1.2,3.56,3.86); } for(const [u,y] of [[4.65,99.85],[9.25,99.6]]) run(d,'sheetRust',[u,3.6,y],[u,2.3,y+.05],.95,.14);
    }); },
  // 1250, nº 6. Grey-blue with white trims: two loggias between plain bays, garages in a storey of stone.
  276803710:h=>{ const L=[104.6,107.5,110.4], O={pane:'loggia',frame:'white',own:true} as const;
    const ground=[leaf(2,1.1,104.25,'iron'),leaf(5.3,1,104.25,'iron'),leaf(10.57,.62,104.35,'iron'),leaf(15.35,.95,104.25,'iron'),leaf(20,1,104.25,'iron')];
    return sheet(h,[...L,113.4],{0:[...ground,low(8.63,.6,103.75,104.25),low(12.5,.6,103.75,104.25),...L.flatMap(y=>[w(1.95,1,y+1.05,y+2.2,W),w(19.45,1.15,y+1.05,y+2.2,W),...[[5.45,1.42],[8.57,1.45],[12.82,1.6],[16.37,1.6]].map(([u,half])=>w(u,half,y,y+2.5,O))])]},{wall:'limeIce',band:'white',wide:.12},d=>{ const {f}=d;
      skin(d,'stoneAnca',0,f.l,98.5,104.45,ground); for(const y of L) { for(const [a,b] of [[3.95,10.1],[11.1,18.05]]) { slab(d,'white',a,b,y-.14,y+.05,.34); rail(d,a,b,y+.05,.3,'ironWhite',.95); } } for(const u of [3.82,10.1,10.97,18.05]) slab(d,'white',u,u+.13,104.55,114.15,.34); slab(d,'white',0,f.l,114.15,114.5,.35);
      // Its parapet hides the deck of the roof.
      post(d,'limeIce',0,f.l,113.2,114.5,-.25,.02); for(const u of [.02,f.l-.27]) post(d,'limeIce',u,u+.25,113.2,114.5,-5,-.25);
      // A garage at either side, its roof a terrace on the level of the first floor.
      for(const [a,b,s,t,y] of [[-2.5,-.02,-2.1,-.28,101.9],[f.l+.02,25,22.6,24.4,100.4]]) { post(d,'stoneAnca',a,b,y-2,104.4,-6,0); post(d,'white',a-.03,b+.03,104.4,104.58,-6.05,.1); gate(d,'iron',s,t,y,104,0); run(d,'ironWhite',[a+.05,.02,104.58],[b-.05,.02,104.58],1); } run(d,'ironWhite',[24.95,.02,104.58],[24.95,-5.9,104.58],1);
      // Between it and the pink house the concrete stair to the yard, a white wicket at its head.
      flight(d,'concrete',-3.7,-2.52,1,-3.4,102.1,104.5); cheek(d,'limeSmoke',[-3.8,1.1,102.95],[-3.8,-3.4,105.35],101.2); post(d,'limeSmoke',-3.9,-3.7,102,105.35,-6,-3.4); run(d,'ironWhite',[-2.58,1,102.1],[-2.58,-3.4,104.5],.95,1); run(d,'ironWhite',[-3.68,-3.45,104.5],[-2.55,-3.45,104.5],1.25);
    }); },
  // 1266, nº 8–10. Pink, the railings of black sheet; one balcony of the second floor is glazed in.
  19142292:h=>twin(h,{wall:'limeBlush',rail:'dark',gates:'timber',lights:0,levels:[105.75,108.7,111.45,114.8],own:[[.7,3.06]],base:[3.6,18.3],front:[[4,6.35],[6.95,9.4],[11.55,14.1],[14.6,17]],way:[9.7,11.3],top:105.35,lit:[1.95,20],doors:[5.3,8.35,11.72,14.8],sills:[[106.9,108],[109.6,110.65],[112.3,113.2]],pier:10.3,glazed:1,yard:d=>{ for(const [a,b] of [[2.7,3.96],[6.5,7.2],[9.4,10],[11.9,12.5],[14.2,14.9],[17.2,18.2]]) pier(d,'limeBlush',a,b,102.55,103.8,3.15);
    for(const [a,b] of [[4.05,6.4],[7.3,9.3],[10.1,11.8],[12.6,14.1],[15,17.1]]) { const m=(a+b)/2; run(d,'iron',[a,3,102.6],[m-.02,3,102.6],1.05); run(d,'iron',[m+.02,3,102.6],[b,3,102.6],1.05); } cheek(d,'limeHoney',[-.97,0,104.1],[-.97,3.1,103.6],102.2); }}),
  // 1180, nº 12. Its twin in yellow, the railings of grey-blue sheet, white garage doors with a row of lights.
  706558477:h=>twin(h,{wall:'limeHoney',rail:'limeSlate',gates:'white',lights:4,levels:[106,109,111.9,115.5],own:[[.7,3.1]],base:[3.7,18.7],front:[[4.2,6.6],[7.25,9.8],[11.97,14.5],[14.96,17.4]],way:[10,11.6],top:105.55,lit:[1.95,19],doors:[5.5,8.7,12.25,15.5],sills:[[107.05,108.2],[109.95,110.95],[112.65,113.7]],pier:10.57,yard:d=>{ for(const [a,b] of [[-.12,.31],[2.74,4.11],[6.8,7.4],[10.5,11.05],[12.5,13],[15.2,15.8],[18.3,19.3]]) pier(d,'limeHoney',a,b,102.95,104.05,3.15);
    for(const [a,b] of [[.35,2.7],[4.15,6.75],[7.45,10.45],[11.1,12.45],[13.05,15.15],[15.85,18.25]]) run(d,'ironWhite',[a,3,103],[b,3,103],.9); cheek(d,'limeHoney',[3.4,1.35,104.1],[3.4,2.85,103.6],102.4); }}),
  // 1653, nº 14. Beige, three storeys over garages; one balcony boarded white, the others with iron rails.
  1406523828:h=>{ const us:[number,number][]=[[2.1,.85],[4.75,.75],[8.02,.62],[10.35,.6],[14.35,.75],[16.82,.77]], out=(i:number)=>i<2 || i>3, L=[106.4,109.5,112.7];
    return sheet(h,[...L,117.3],{0:[leaf(1.87,1.2,105.6,'white'),leaf(4.89,1.06,105.6,'white'),leaf(9.35,.7,106.1,'timberDark'),low(7.95,.42,104.1,106),low(10.75,.42,104.1,106),leaf(13.9,.92,105.6,'white'),leaf(16.3,1.2,105.6,'white'),
      ...us.flatMap(([u,half],i)=>[w(u,half,107.4,108.9,W),w(u,half,out(i) ? L[1] : 110.55,112.1,W),w(u,half,out(i) ? L[2] : 113.65,115.1,W)])]},{wall:'limeButter',band:'limeOld',wide:.1},d=>{ const {f}=d;
      slab(d,'limeOld',0,f.l,106.25,106.42,.1); boxed(d,.15,6.35,109.65,1.1,'white',.9,'iron',1.02); for(const [a,b,y] of [[.15,6.35,112.95],[11.7,18.5,109.55],[11.7,18.5,112.75]]) balcony(d,a,b,y,1.1,'limeOld','iron'); post(d,'limeOld',0,f.l,117.05,117.3,-.3,.45);
      // Left of the house a garage and a barred gate under a terrace with a pergola.
      post(d,'limeButter',-3.7,-.02,103,106.2,-5,0); post(d,'limeOld',-3.75,-.02,106.2,106.42,-5.05,.1); gate(d,'white',-2.4,-.1,104.1,105.6,0); d.kit.material='dark'; f.block(-3.35,-2.65,d.v(104.1),d.v(105.9),0,.02); run(d,'iron',[-3.33,.08,104.1],[-2.67,.08,104.1],1.75,.12); run(d,'ironWhite',[-3.68,.02,106.42],[-.06,.02,106.42],1.05);
      for(const u of [-3.5,-1.9,-.3]) for(const at of [-4.6,-2.4]) post(d,'limeMadder',u,u+.1,106.4,108.7,at,at+.1); for(const at of [-4.6,-2.4]) post(d,'limeMadder',-3.7,-.1,108.7,108.82,at,at+.1); if(d.detail<2) for(let u=-3.6;u<-.2;u+=.55) post(d,'limeMadder',u,u+.07,108.82,108.92,-4.9,-2);
      // Low walls along the pavement, wickets between them, cross walls between the gardens.
      const G=[[-2.76,-2.1],[-.13,.49],[2.38,2.7],[4.05,5.66],[7.3,8.2],[9.3,10.4],[12.3,13.6],[15.1,15.7],[17.6,18.7]]; G.forEach(([a,b],i)=>{ const y=104-i*.075; pier(d,'limeButter',a,b,y,y+.95,5); if(i>1) { const e=G[i-1][1]; run(d,i%2 ? 'ironWhite' : 'latticeRust',[e+.05,4.85,y+.04],[a-.05,4.85,y],.82); } });
      for(const [u,y] of [[-.13,103.9],[5.2,103.55],[7.6,103.5],[10.2,103.4],[12.6,103.35]]) post(d,'limeButter',u,u+.2,y-.5,y+.6,1.4,4.7);
    }); },
  // 1949, nº 16–18. Yellow over a blue-grey base with a low arch; a long balcony between piers of stone.
  301462457:h=>{ const us:[number,number][]=[[2.5,.9],[6.17,.82],[9.6,.7]];
    return sheet(h,[107.35,109.5,112.8],{0:us.flatMap(([u,half])=>[w(u,half,107.8,108.87,W),w(u,half,109.5,111.75,W)])},{wall:'limeButter',band:'limeOld',wide:.1},d=>{ const {f,kit,v}=d;
      slab(d,'limeDove',0,f.l,103,107.5,1.4); post(d,'limeDove',-1.9,15.5,103,107,0,1.39); post(d,'limeDove',-1.9,15.5,107,107.5,1.2,1.4); post(d,'limeOld',-1.95,15.55,107.5,107.64,1.15,1.45); kit.material='dark'; f.block(5.1,11,v(104),v(105.6),1.4,1.42); arched(d,'dark',5.1,11,105.6,.65,1.38,1.42); hood(d,'limeOld',8.05,2.95,105.6,.65,.14,1.44);
      kit.material='limeOld'; f.block(0,11.7,v(109.28),v(109.48),0,1.05); rail(d,.05,11.65,109.48,1,'iron',.95); for(const [a,b] of [[.5,.9],[4.25,4.85],[7.7,8.4],[11.3,11.6]]) slab(d,'stoneOld',a,b,107.3,112.5,.3); post(d,'limeOld',0,f.l,112.6,112.8,-.3,.4); run(d,'ironWhite',[5.6,.1,112.85],[f.l-.1,.1,112.85],.6);
      // The wall of the street: a foot of stone, blue-grey plaster, a white fence; tall white gates between two piers.
      for(const [a,b] of [[-3.6,1.8],[6.7,16]]) { post(d,'stoneOld',a,b,103.4,104.9,3.15,3.43); post(d,'limeDove',a,b,104.9,105.6,3.18,3.4); post(d,'limeOld',a,b,105.6,105.7,3.14,3.44); run(d,'ironWhite',[a+.05,3.3,105.7],[b-.05,3.3,105.7],1.05,.13); }
      for(const [a,b] of [[1.8,2.4],[6.1,6.7],[16,16.5]]) { post(d,'stoneOld',a,b,103.4,105.85,3.05,3.5); post(d,'limeOld',a-.05,b+.05,105.85,105.97,3,3.55); } run(d,'white',[2.45,3.25,104.4],[4.23,3.25,104.4],1.75,.12); run(d,'white',[4.27,3.25,104.4],[6.05,3.25,104.4],1.75,.12); cheek(d,'limeSmoke',[16.25,-2,105.9],[16.25,3.1,105.6],103.2);
      // On the left a stair goes up beside the terrace to a small annexe in the garden.
      flight(d,'stoneOld',-3.2,-2.2,2.4,-1.2,104.7,107.2); cheek(d,'limeSmoke',[-3.3,2.5,105.3],[-3.3,-1,107.9],103.6); post(d,'limeSmoke',-3.4,-.6,105.5,109.4,-4,-1.2); post(d,'limeOld',-3.5,-.5,109.4,109.55,-4.1,-1.05); gate(d,'timberDark',-3.05,-2.3,107.2,109.1,-1.2);
    }); },
  // 1733, nº 20. A cream villa above the street: the bay under a curved gable, windows in pairs.
  867842654:h=>sheet(h,[112.5,115.7],{1:[w(8.1,.38,110.2,111.5,W),w(9.33,.55,110.2,111.5,W),w(7.72,.5,113.6,114.9,W),w(9.1,.5,113.6,114.9,W),w(1.6,.32,113.8,114.6,W),w(3.2,.24,113.8,114.6,W),w(4.9,.3,113.8,114.6,W)]},{wall:'limeCream',band:'limeOld',wide:.12},d=>{ const {f,kit,v}=d;
    arched(d,'tile',5.66,11.28,115.3,2.75,-.34,.02); arched(d,'limeCream',5.84,11.1,115.3,2.58,-.3,.12); hood(d,'limeOld',8.47,1.6,115.2,.75,.16,.2); slab(d,'tile',0,5.84,114.72,114.86,.35); slab(d,'tile',11.1,f.l,115.1,115.24,.35); slab(d,'limeOld',0,f.l,112.35,112.5,.06);
    // The garden stands on two terraces behind tall walls along the pavement.
    for(const [a,b,y] of [[-4,4.5,110.1],[4.5,18,108.6]]) { kit.material='limeCream'; f.slab(a,b,v(104),v(y),8.7,9); f.slab(a,a+.3,v(104),v(y),0,9); f.slab(b-.3,b,v(104),v(y),0,9); kit.material='limeTan'; f.slab(a,b,v(y),v(y)+.1,8.66,9.06); f.slab(a,b,v(y)-1.2,v(y)-1.1,9,9.05); kit.material='hedge'; f.slab(a+.3,b-.3,v(y)-.5,v(y)-.25,.02,8.7); }
  },1),
  // 2426, nº 22. Pink, before it a terrace of stone with a white rail; the door under an arch.
  813950653:h=>sheet(h,[111.45,115.5],{8:[leaf(2.09,.5,110.9,'timberDark'),leaf(4.35,.42,110.6,'timberDark'),w(2.08,.48,111.6,113.9,W),w(4.31,.4,112.13,113.77,{...W,own:true})],0:[w(2.3,.65,109.6,110.95,W),w(2.3,.65,112.85,114.2,W)],7:each([7.3,10.38],u=>w(u,.62,110.2,111.35,W)).concat(each([7.3,10.38],u=>w(u,.62,113.3,114.7,W)))},{wall:'limeApricot',band:'limeOld',wide:.14},d=>{ const {f,kit,v,side,detail}=d;
    // The terrace: a tall wall of stone with an arched way into the cellar, two steps at the door.
    post(d,'stoneBuff',-1.4,5.05,104,108.75,0,2.5); post(d,'limeOld',-1.45,5.1,108.75,108.9,0,2.58); kit.material='dark'; f.block(.56,2.05,v(105.3),v(107.1),2.5,2.52); arched(d,'dark',.56,2.05,107.1,.6,2.48,2.52); hood(d,'limeOld',1.3,.75,107.1,.6,.16,2.56); run(d,'ironWhite',[-1.35,2.5,108.9],[5,2.5,108.9],.9); run(d,'ironWhite',[-1.35,2.5,108.9],[-1.35,.1,108.9],.9);
    hood(d,'limeOld',4.35,.45,110.6,.3,.14,.12); balcony(d,1,3.4,111.55,.8); post(d,'limeOld',0,f.l,115.2,115.45,-.3,.4); const ovals=(a:number,b:number,at:number,of:string)=>{ const n=detail ? 12 : 24, p=(i:number,k:number,r:number)=>spot(d,[4.31+a*r*Math.sin(i*2*Math.PI/n),k,112.95+b*r*Math.cos(i*2*Math.PI/n)]); kit.material=of; for(let i=0;i<n;i++) { const [k,t]=[p(i,at,1),p(i+1,at,1)], o=spot(d,[4.31,at+1,112.95]).sub(spot(d,[4.31,at,112.95])); kit.tri(spot(d,[4.31,at,112.95]),k,t,o); } };
    ovals(.56,1,.1,'limeOld'); ovals(.4,.82,.115,'white'); ovals(.33,.75,.125,'glass');
    // From its end a stair goes down before the right half of the house.
    const g=side(0), q:Draw={...d,f:g}, n=detail>1 ? 4 : 18; for(let i=0;i<n;i++) { const a=.1+5.1*i/n; post(q,'stoneBuff',a,a+5.1/n,104,108.75-(108.75-105.75)*(i+.5)/n,.02,1.3); } run(q,'ironWhite',[.1,1.25,108.75],[5.2,1.25,105.75],.95,.17); post(q,'stoneBuff',-.3,.1,104,108.75,.02,1.3);
    kit.material='limeOld'; g.block(1.5,3.1,v(112.2),v(112.35),0,.5); rail(q,1.5,3.1,112.35,.46,'iron',.4); kit.material='limeOld'; g.slab(0,g.l,v(115.2),v(115.45),-.3,.4);
    // The street: two stone piers and a wicket; to the left a pink wall under a fence of white pickets as far as the next garden.
    for(const [a,b] of [[-.7,.06],[2.2,2.75]]) { post(d,'stoneOld',a,b,104.6,106.7,5.2,5.7); post(d,'limeOld',a-.05,b+.05,106.7,106.8,5.15,5.75); } run(d,'ironWhite',[.1,5.45,105.4],[2.15,5.45,105.4],1.15,.13);
    walls(d,[[[574.9,-248.6],106.3],[[578.7,-247.9],106.15],[[582,-248],106.05],[[586,-248.3],105.9],[[591.7,-249.2],105.7]],[586,-262],(t,y)=>{ const l=t.f.l; post(t,'stoneOld',0,l,y-1,y+.3,-.26,.03); post(t,'limeApricot',0,l,y+.3,y+.9,-.24,0); post(t,'stoneOld',0,l,y+.9,y+1,-.28,.05); });
    walls(d,[[[575,-249.05],107.35],[[580,-248.7],107.3],[[586,-249.5],107.5],[[590.6,-251.3],107.6]],[586,-262],(t,y)=>{ const l=t.f.l; post(t,'limeApricot',0,l,y-1.8,y-.02,-.22,0); post(t,'stoneOld',0,l,y-.02,y+.06,-.26,.04); for(const h of [.3,1.2]) post(t,'white',0,l,y+h,y+h+.06,-.16,-.12); if(detail>1) return; const m=Math.round(l/(detail ? .4 : .2)); for(let i=0;i<m;i++) { const u=l*(i+.5)/m; post(t,'white',u-.04,u+.04,y+.06,y+1.5,-.12,-.08); } });
    const e=side(7); if(detail<2) { kit.material='limeOld'; e.block(0,e.l,v(111.4),v(111.55),0,.06); }
  },8),
  // 2282. A white villa on the corner: bands of slats beside the windows.
  958021525:h=>{ const S={pane:'plain',frame:'white',grid:[7,1]} as const;
    return sheet(h,[110.5,113.5,117],{0:[w(2.15,.48,114.55,115.75,W),w(5.75,1,114.55,115.6,G),w(5.85,.95,111.75,112.85,G)],1:[w(4.9,.9,113.8,116.05,S),w(4.7,.95,112,113.3,S),w(6.28,.3,110.5,112.9,{pane:'plain',frame:'white'}),w(7.35,.6,114.65,115.65,W),w(8.1,.5,112,113.1,W)]},{wall:'white',band:'limeOld',wide:.1},d=>{ const {f,kit,v,side}=d;
      slab(d,'limeOld',0,f.l,113.47,113.63,.08); post(d,'limeOld',0,f.l,116.8,117,-.3,.45); const e=side(1); kit.material='limeOld'; e.block(0,e.l,v(113.47),v(113.63),0,.08); e.slab(0,e.l,v(116.8),v(117),-.3,.45);
      // The garden wall round the corner, white over a low foot of stone.
      walls(d,[[[557.3,-259.2],107.1],[[560.3,-256],106.95],[[564.3,-253.3],106.75],[[567.7,-251.3],106.6],[[572,-249.7],106.4],[[574.9,-248.6],106.3]],[567,-262],(q,y)=>{ const l=q.f.l, gap=Math.abs(y-106.5)<.02; for(const [a,b] of gap ? [[0,1.85],[2.65,l]] : [[0,l]]) { post(q,'stoneOld',a,b,y-1.2,y+.35,-.24,.03); post(q,'white',a,b,y+.35,y+1.1,-.22,0); post(q,'stone',a,b,y+1.1,y+1.2,-.27,.05); run(q,'ironGreen',[a+.05,-.15,y+1.2],[b-.05,-.15,y+1.2],.7,1.4); }
        if(gap) { run(q,'iron',[1.9,-.1,y+.1],[2.6,-.1,y+.1],1.3,.12); flight(q,'stoneOld',1.87,2.63,-.3,-2.2,y,y+1.3); } });
      // Over the path behind the wicket an iron pergola of hoops.
      if(d.detail<2) for(const at of [1.9,.9,-.1]) { kit.material='sheetRust'; const n=10, p=(i:number)=>spot(d,[9.85+1.5*Math.cos(Math.PI*i/n),at,109.5+1.3*Math.sin(Math.PI*i/n)]); for(let i=0;i<n;i++) kit.beam(p(i),p(i+1),.05,.05,v3(0,1,0)); for(const u of [8.35,11.35]) post(d,'sheetRust',u-.025,u+.025,107,109.5,at-.025,at+.025); }
    }); },
  // 1794, nº 29 and 31. A pair: the left half white, the right grey, stairs to the two doors in the middle.
  932898023:h=>{ const half=(m:(u:number)=>number):Hole[]=>[w(m(11.66),.29,108.23,108.84,W),w(m(12.95),.65,108.23,108.84,W),w(m(14.25),.27,108.23,108.84,W),w(m(12.95),.65,110.55,111.9,W),w(m(14.25),.3,110.55,111.9,W),w(m(9.8),.6,113.75,115,W),w(m(13),.8,112.65,115,W),raised(leaf(m(9.7),.5,111.6,'timberDark'),109.3)];
    const right=half(u=>u), all=[...right,...half(u=>15.6-u)];
    return sheet(h,[109.2,112.65,116],{0:all},{wall:'white',band:'limeOld',wide:.1},d=>{ const {f,kit,v}=d;
      skin(d,'limeGrey',7.8,f.l,109.2,115.8,right.map(o=>({...o,half:o.half+.1,y0:o.y0-.1,y1:o.y1+.1}))); slab(d,'limeSlate',0,7.8,109.05,109.22,.07); slab(d,'limeSlate',0,.3,109.2,115.8,.05); slab(d,'limeSmoke',7.8,f.l,109.05,109.22,.07); post(d,'limeOld',7.72,7.88,107,116,-.3,.1);
      for(const [a,b,c,e,m] of [[5.3,8.17,.85,4.4,5.9],[8.26,11.1,11.2,14.75,9.7]]) { slab(d,'limeOld',a,b,111.9,112.03,.95); balcony(d,c,e,112.65,1.5,'limeOld','iron'); kit.material='stoneOld'; f.block(m-.75,m+.75,v(106.5),v(109.28),0,.9); for(let i=0;i<8;i++) f.block(m-.65,m+.65,v(106.3),v(109.1)-i*.2,.9+i*.26,1.16+i*.26); }
      post(d,'limeOld',0,f.l,115.75,116,-.3,.5);
      // White cheeks beside the steps; along the pavement a low wall with a black rail, open before the two stairs.
      for(const u of [5.05,6.75,8.85,10.55]) cheek(d,'white',[u,.1,110.05],[u,2.9,109],106.3,.2); for(const [a,b] of [[0,5.1],[6.7,8.9],[10.5,f.l+2.5]]) { post(d,'stoneOld',a,b,106.8,108.4,3.4,3.67); post(d,'white',a,b,108.4,108.85,3.43,3.65); post(d,'limeOld',a,b,108.85,108.93,3.39,3.7); run(d,'iron',[a+.05,3.55,108.93],[b-.05,3.55,108.93],.45,.2); } for(const a of [5.15,8.95]) run(d,'iron',[a,3.55,108.15],[a+1.5,3.55,108.15],1.15,.13); for(const [a,b] of [[11.3,12.6],[2.9,4.2]]) post(d,'white',a,b,107.5,108.75,2.5,3);
    }); },
  // 1313, nº 21. Brick and white concrete: balconies like trays on both sides of a glazed stair. The wall begins 2.68 m left of the old corner.
  2057093906:h=>{ const o=2.68, L=[106.57,110.4,113.9];
    const all:Hole[]=[...L.flatMap(y=>[w(o+1.2,.9,y,y+2.3,G),w(o+4.4,.9,y,y+2.3,G),w(o+13.65,.55,y+.9,y+2.4,W),w(o+15.45,.55,y+.9,y+2.4,W)]),raised(w(o+9.45,.85,108.2,110.1,{pane:'door',colour:'glass'}),108.2),w(o+9.45,.85,111.2,113.75,{pane:'plain',frame:'white',grid:[2,3]}),w(o+9.45,.85,114.15,117.1,{pane:'plain',frame:'white',grid:[2,3]})];
    return sheet(h,[110.4,113.9,117.3],{0:all},{wall:'brick',band:'white',wide:.1},d=>{ const {f,kit,v,detail}=d; const wide=all.map(o=>({...o,half:o.half+.1,y0:o.y0-.1,y1:o.y1+.1})); skin(d,'limeOld',1.2,7.6,102,116,wide); skin(d,'limeOld',7.6,f.l,102,117.55,wide);
      const beam=(a:number,b:number,y:number)=>{ kit.material='white'; f.block(a,b,v(y)+.42,v(y)+.6,1.28,1.42); if(detail<2) for(let u=a+.5;u<b;u+=1.9) f.block(u,u+.16,v(y)-.35,v(y)+.42,1.36,1.5); };
      for(const y of [107.05,110.45,113.95]) { kit.material='white'; f.block(o-2.5,o+6.67,v(y)-.2,v(y)+1.15,1.25,1.4); f.block(o-2.5,o+6.67,v(y)-.2,v(y),0,1.3); f.block(o-2.5,o-2.38,v(y),v(y)+1.15,0,1.3); beam(o-2.5,o+6.67,y+1.15); }
      for(const y of [108.5,112.15,115.45]) { kit.material='white'; f.block(o+12.3,f.l,v(y)-.2,v(y)+1.2,1.25,1.4); f.block(o+12.3,f.l,v(y)-.2,v(y),0,1.3); f.block(f.l-.12,f.l,v(y),v(y)+1.2,0,1.3); beam(o+12.3,f.l,y+1.2); }
      slab(d,'brick',o+6.67,o+7.4,101.5,117.5,1.2); slab(d,'brick',o+10.5,o+12.3,101.5,118,1.2); for(const y of [110.35,113.85]) slab(d,'white',o+7.4,o+10.5,y,y+.25,.3);
      // The roof is lower over the balconies on the left: what stands above it has a back.
      post(d,'white',0,o+6.67,115.95,116.35,-.45,1.6); post(d,'white',o+6.67,f.l,117.55,118,-.3,1.6); post(d,'brick',o+6.67,o+7.4,116,117.6,-.3,1.2); kit.material='stoneOld'; for(let i=0;i<8;i++) f.block(o+8.4,o+10.5,v(105.5),v(108.15)-i*.2,i*.28,.28+i*.28);
      // Planters on both sides of the way in; the wall of concrete along the pavement with its black rail, a gate in it.
      cheek(d,'concrete',[10.7,1.3,107.6],[11.3,3.4,107.3],105.5,.3); cheek(d,'concrete',[14.1,1.3,107.7],[13.35,3.65,107.45],105.5,.3);
      const line:At[][]=[[[2.6,3.3,107.15],[7,3.3,107.25],[11.35,3.45,107.35]],[[13.3,3.75,107.5],[17,4.8,107.7],[21,6.1,107.9],[24,6.6,108]]]; for(const g of line) for(let i=1;i<g.length;i++) { cheek(d,'concrete',g[i-1],g[i],105.3,.22); run(d,'iron',g[i-1],g[i],.42,.5,.2); } run(d,'iron',[11.45,3.45,106.55],[13.25,3.7,106.6],1.2,.13);
    }); },
  // 1410. A villa with a deep porch on pillars over its basement; the block on the right comes forward.
  674771188:h=>sheet(h,[113.95,116.9],{0:[w(2.55,.75,114.4,116,G),w(6.6,.8,114.4,116,G),raised(leaf(10.7,.5,116.1,'timberDark'),114)],2:[w(2.9,.9,112.1,113.3,G),w(2.9,.95,114.95,116.4,G)]},{wall:'teotonioPale',band:'limeOld',wide:.12},d=>{ const {f,kit,v,side}=d;
    slab(d,'stoneOld',0,11.5,108.5,113.85,2); slab(d,'limeOld',0,11.5,113.85,114,2.05); gate(d,'timberDark',5.8,7.3,110.4,113.2,2); rail(d,.1,10,114,1.95,'iron',.95); for(const [a,b] of [[0,.3],[4.2,4.8],[8.4,8.8]]) post(d,'stoneOld',a,b,114,116.45,1.6,2); slab(d,'azulejoBlue',9.1,9.7,114.5,115.9,.03);
    kit.material='white'; f.block(-.3,11.5,v(116.4),v(116.62),0,2.35); kit.material='tile'; for(let i=0;i<5;i++) f.block(-.35,11.5,v(116.62)+i*.17,v(116.62)+(i+1)*.17,0,2.4-i*.42);
    const e=side(2); kit.material='stoneOld'; e.block(0,1.8,v(108.5),v(113.5),0,.08); e.block(3.95,e.l,v(108.5),v(113.5),0,.08); e.block(1.8,3.95,v(108.5),v(111.9),0,.08); kit.material='limeOld'; e.block(0,e.l,v(113.45),v(113.6),0,.12); e.slab(0,e.l,v(116.95),v(117.2),-.3,.4);
    // The white wall of the garden along the pavement, two iron gates between posts of stone.
    const g:[P,number][]=[[[555.7,-269.6],108.31],[[553.5,-272.9],108.76],[[551.3,-276.3],109.03],[[549.3,-279.3],109.18],[[547.9,-282],109.26],[[546.9,-284.7],109.3],[[546.6,-287],109.38],[[547.1,-289.8],109.6],[[547.9,-293.2],109.96],[[549.1,-296.9],110.29],[[550.2,-300.8],110.54],[[551.2,-304.4],110.78]];
    walls(d,g,[575,-290],(q,y)=>{ const l=q.f.l, open=Math.abs(y-109.49)<.02 || Math.abs(y-110.125)<.02, m=l/2;
      for(const [a,b] of open ? [[0,m-.75],[m+.75,l]] : [[0,l]]) { post(q,'stoneOld',a,b,y-1,y+.25,-.24,.02); post(q,'white',a,b,y+.25,y+1.2,-.22,0); post(q,'stoneOld',a,b,y+1.2,y+1.28,-.26,.04); }
      if(open) { for(const u of [m-1.05,m+.75]) post(q,'stoneOld',u,u+.3,y-1,y+1.65,-.3,.08); if(q.detail<2) rail(q,m-.75,m+.75,y+.05,-.1,'iron',1.4); } });
  }),
  // 2402, nº 35. White over a cream ground storey, rounded balconies on the right.
  1571538775:h=>{ const ground=[w(2.62,.68,113.15,114.2,W),w(5.25,.65,113.15,114.2,W),w(9.8,.7,113.15,114.2,W)];
    return sheet(h,[114.85,117.6,120.3],{0:[...ground,w(2.45,.75,116.05,117.1,W),w(5.15,.75,116.05,117.1,W),w(9.7,.8,114.85,116.9,G),w(2.58,.72,118.8,119.95,W),w(5.2,.78,118.8,119.95,W),w(9.7,.8,117.6,119.7,G)],1:[116.4,119.05].flatMap(y=>[w(6.2,.24,y,y+.85,W),w(6.95,.24,y,y+.85,W),w(7.7,.24,y,y+.85,W),w(11.2,.35,y,y+.85,W)])},{wall:'white',band:'limeOld',wide:.1},d=>{ const {f,kit,v,side,detail}=d;
      skin(d,'limeCream',0,f.l,110,114.6,ground); for(const y of [114.9,117.62]) { kit.material='white'; f.block(7.7,f.l,v(y)-.2,v(y),0,1); f.block(8.1,f.l-.4,v(y)-.2,v(y),1,1.25); f.block(8.1,f.l-.4,v(y),v(y)+.55,1.13,1.25); for(const a of [7.7,f.l-.42]) f.block(a,a+.42,v(y),v(y)+.55,.95,1.1); for(const a of [7.7,f.l-.12]) f.block(a,a+.12,v(y),v(y)+.55,0,1); rail(d,8.1,f.l-.4,y+.55,1.2,'iron',.4); }
      post(d,'limeOld',0,f.l,120.1,120.35,-.3,.4); const e=side(1); if(detail<2) { kit.material='limeOld'; e.slab(0,e.l,v(120.1),v(120.35),-.3,.4); }
      // The wall before the yard, in steps with the street, and the two gates of white bars (ticket 1255). Off the panoramas of June 2026, its tops by the laser and .35 higher, as much as the drawn pavement.
      for(const [a,b,y] of [[-1.9,-1.3,113.5],[-1.3,-.4,113.13],[-.4,2.6,112.8],[2.6,6,112.5],[6,12.9,112.2],[13.9,14.5,111.8],[14.5,15.3,111.53]]) { post(d,'limeGrey',a,b,109.6,y-.14,3.12,3.36); post(d,'limeSmoke',a-.02,b+.02,y-.14,y,3.08,3.4); }
      if(detail<2) { rail(d,-5.9,-1.9,112.4,3.24,'ironWhite',1); rail(d,12.9,13.9,110.9,3.24,'ironWhite',.95); }
      // The pavement goes up to this wall (panorama VvCEG_xVutZdLvgADGpJ2A, June 2026). The drawn one bends away to the south: a strip of it, each place its height and how wide it is missing.
      const strip=([[-8,113.69,.87],[-6,113.39,.79],[-4,113.06,.71],[-2,112.72,.63],[0,112.39,.55],[2,112.08,.47],[4,111.81,.39],[6,111.58,.31],[8,111.39,.23],[10,111.25,.15],[12.6,111.09,.04]] as const).map(([u,y,gap])=>[3.3,3.4+gap+.1].map(out=>spot(d,[u,out,y+(detail ? .12 : 0)])));
      if(detail<2) { kit.material='marble'; for(let i=1;i<strip.length;i++) kit.quad(strip[i-1][0],strip[i-1][1],strip[i][1],strip[i][0],v3(0,1,0)); }
    }); },
  // 658, nº 36–37. A white block of three floors over a plinth of stone, two doors in one portal, two balconies to a floor.
  1846764485:h=>{ const us:[number,number][]=[[1.12,.62],[5.7,.78],[8.4,.7],[11.65,.9],[13.97,.9],[17.3,.7],[19.95,.75],[23.75,.65]], cellar=([[1.05,.65],[5.6,.7],[8.2,.7],[17.65,.75],[20.25,.75]] as [number,number][]).map(([u,half])=>w(u,half,111.9,112.47,W));
    return sheet(h,[113.25,116.2,119.3,122.7],{0:[...cellar,...us.flatMap(([u,half],i)=>[...(i===3 || i===4 ? [] : [w(u,half,114.13,115.3,W)]),w(u,half,117.35,118.55,W),w(u,half,120.45,121.6,W)])]},{wall:'white',band:'limeOld',wide:.1,/** the back ends a storey lower: no strip of glass over it from afar */ stripTop:120.26},d=>{ const {f,kit,v}=d;
      skin(d,'stoneOld',0,f.l,106,113.2,cellar,.07); slab(d,'stoneOld',10.66,15.13,109,115.4,.12); kit.material='dark'; f.block(11.3,14.3,v(112.5),v(114.8),.12,.14); gate(d,'timber',11.75,12.57,112.55,114.7,.14); gate(d,'timber',12.98,13.8,112.55,114.7,.14); kit.material='stoneOld'; for(let i=0;i<8;i++) f.block(11.2,14.4,v(109.5),v(112.5)-i*.18,.12+i*.28,.4+i*.28);
      for(const y of [116.2,119.27]) for(const [a,b] of [[4.5,9.85],[15.8,21.3]]) { kit.material='white'; f.block(a,b,v(y)-.18,v(y),0,1); f.block(a,b,v(y),v(y)+.65,.9,1); for(const u of [a,b-.1]) f.block(u,u+.1,v(y),v(y)+.65,0,.95); rail(d,a+.1,b-.1,y+.65,.95,'iron',.3); } post(d,'limeOld',0,f.l,122.45,122.7,-.3,.5);
      // The garden wall 5.4 m before the house: a foot of stone, grey plaster and a low rail between square piers, two white piers and a green gate on the axis of the portal (ticket 1255).
      // Places and tops off three panoramas of June 2026, checked by the laser; .3 higher, as much as the drawn pavement.
      for(const [a,b,y] of [[-2.6,.15,110.75],[1.25,3.9,111.2],[5.1,8.1,111.75],[9.4,11,112.3],[15.2,19.05,112.25],[20.2,23,112.8],[24.2,27.3,113.4]]) { post(d,'stoneOld',a,b,y-2.3,y-.55,5.18,5.42); post(d,'limeSmoke',a,b,y-.55,y,5.2,5.4); if(d.detail<2) rail(d,a,b,y,5.3,'iron',.3); }
      for(const [a,b,y] of [[-3.7,-2.6,111.1],[.15,1.25,111.65],[3.9,5.1,112.1],[8.1,9.4,112.6],[19.05,20.2,113.1],[23,24.2,113.6]]) { post(d,'stoneOld',a,b,y-2.6,y-.95,5.14,5.44); post(d,'limeSmoke',a,b,y-.95,y,5.15,5.43); }
      for(const u of [11,14]) { post(d,'stoneOld',u,u+1.2,109,111.6,5.13,5.43); post(d,'white',u,u+1.2,111.6,112.85,5.14,5.42); } if(d.detail<2) rail(d,12.2,14,111.25,5.28,'doorGreen',1.55);
      // the paved terrace from the gate to the portal, above the gardens on both sides
      post(d,'limeOld',9.5,17.6,108.9,111.15,.07,5.18);
    }); },
  // 192. The tower: brick between bands of white concrete, narrow windows in pairs in the strips of brick. The sides away from the street are taken to be alike.
  893823069:h=>{ const strips=[[105.4,107.1],[108.7,110],[111.4,112.8],[114.2,116.05]], bands=[[104,105.4],[107.1,108.7],[110,111.4],[112.8,114.2],[116.05,117.4]];
    const row=(us:number[],ground=true)=>[...(ground ? us.map(u=>leaf(u,.45,104,'timberDark')) : []),...strips.flatMap(([a,b])=>us.map(u=>w(u,.47,a+.04,b-.04,{pane:'plain',frame:'timberDark'})))], us=[.9,7.05,8.65,13,14.7,18.97,20.5,24.3];
    return sheet(h,[104.4,108,110.6,113.4,117.4],{0:row(us),1:row([2.5,8.95,15.4],false),2:row(us.map(u=>25.3-u),false),3:row([2.5,8.95,15.4],false)},{wall:'brickRed',band:'brickRed',wide:.05,/** the slopes lie behind a parapet: the storeys keep their height */ eavesDrop:{0:0,1:0,2:0,3:0}},d=>{ const {f,kit,v,side}=d;
      for(const k of [0,1,2,3]) { const e=side(k); kit.material='white'; for(const [a,b] of bands) e.block(0,e.l,v(a),v(b),0,.1); e.slab(0,e.l,v(116.05),v(117.4),-.3,.1); }
      kit.material='concrete'; f.slab(-2.3,27.7,v(92.6),v(101.8),-22.4,9.7); const g=side(2); kit.material='limeOld'; g.slab(-2.2,27.6,v(101.8),v(102.7),4.45,4.6); g.block(1.5,11.5,v(103.8),v(104),0,1.4);
      walls(d,[[[718.6,-299.2],102],[[691.6,-286],102.7],[[678.4,-279.6],103.05],[[670.6,-276],103.2],[[649.8,-266.4],104.3]],[676,-250],parapet);
    }); },
  // 578. The block below the street: its gallery looks up to it, three storeys of wide glazing.
  604199426:h=>{ const M={pane:'plain',frame:'white',grid:[4,3]} as const, ends=(u:number,half:number)=>[[99.7,101.7],[103.2,105.2],[106.55,108.6]].map(([a,b])=>w(u,half,a,b,M)), g:[number,number][]=[[2.18,1.38],[4.53,.56],[6.25,.75],[7.95,.55],[10.2,1.3]], side=(u:number,half:number,ys:number[],high:number)=>ys.map(y=>w(u,half,y,y+high,W));
    return sheet(h,[99.2,102.15,105.6,109.9],{4:[...[[99.7,101.7],[103.2,105.2],[106.55,108.6]].flatMap(([a,b])=>g.map(([u,half])=>w(u,half,a,b,M))),w(8.07,.55,96.9,98.5,M),w(10.35,1.3,96.9,98.5,M)],7:[w(2.57,.5,106.8,108.1,W),...side(5.5,.5,[97.35,100.58,103.73,106.8],1.3)],1:side(2.05,.57,[100.1,103.4,106.7],1.33),3:ends(1.25,.75),5:ends(1,.6),0:side(3.85,.55,[101.07,104.45,107.65],.8)},{wall:'limeButter',band:'white',wide:.1},d=>{ const {f}=d;
      for(const y of [99,102,105.45]) slab(d,'white',0,f.l,y,y+.2,.08); slab(d,'terracotta',0,f.l,109.82,109.95,.12);
      walls(d,[[[760,-300],98.43],[[753,-301.4],98.95],[[746,-302.7],99.57],[[737,-303.5],100.47],[[728,-302.4],101.28],[[719,-299.4],101.98]],[740,-285],parapet); },4); },
  // 1969. Of the garages the street shows only the wall along the pavement and the pavilion at its end: a roof of concrete over a band of glass.
  1230456368:h=>sheet(h,[99.9],{0:[],1:[],2:[],3:[]},{wall:'concrete',band:'concrete',wide:.05},d=>{ const {f,kit,v}=d;
    walls(d,[[[649.4,-266],104.4],[[637,-260.3],104.6],[[624,-254.3],104.8],[[616.4,-250.8],104.9]],[640,-240],parapet);
    for(let i=0;i<3;i++) pane(kit,f,1.68+i*1.17,.5,v(107.3),v(108.75),-.29,'iron'); kit.material='concrete'; f.slab(.5,5.2,v(108.95),v(109.25),-4.4,.2);
  }),
};
export const trindade609Seeds=Object.keys(fronts).map(Number);
export const trindade609Roofs=[...Object.keys(roofs).map(Number),...Object.keys(kept).map(Number)];

export const trindade609=(h:House,look:Look):Look=>{
  const front=fronts[h.seed];
  // The fronts are measured to the roofs of this survey: without them a later survey has come first.
  if(!front || h.front || !h.outline || !h.lidar?.compound) return look;
  const all=dress(h,look,front(h));
  return {...all,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{
    const row=all.holes(s,i,l); return i || s.edge===undefined ? row : row.map(o=>o.pane==='door' || o.y0>=.31 ? o : o.y0<-20 ? {...o,y0:.06} : o.y1>.7 ? {...o,y0:.31} : o); }};
};
