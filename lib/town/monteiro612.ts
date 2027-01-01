import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { plan, rise, turned, type Line } from './surveyKit.ts';
import { flue, hip, level, on } from './azevedo601.ts';
import { fronts } from './monteiro612Fronts.ts';

// Rua Pedro Monteiro with its corner to Rua Correia Teles, 2026: 33 buildings. Roofs off the laser of 2024 on a grid of one metre,
// fronts off the Street View of June 2026 and March 2022, every camera tied to the corners of the houses.
// See dossiers/today/rua-pedro-monteiro, ticket 612. Metres along a wall from its left end, seen from outside. All heights are absolute.
type Plot = ReturnType<typeof plan>;
type Body = { was:number; /** where the storeys are counted from, if the slice has it above the roof */ floor?:number; floors:readonly number[]; /** corners of the plan set right */ ring?:(o:P[])=>P[]; lidar:(s:Plot,o:P[])=>NonNullable<House['lidar']> };
type Caps = NonNullable<RoofPart['caps']>;
type Mass = NonNullable<RoofPart['masonry']>[number];

const part=(ring:P[],edges:number[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):RoofPart=>({ring,edges,eaves,ridge,planes,storeys:[...storeys],...more});
const single=(o:P[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):NonNullable<House['lidar']>=>({eaves,ridge,parts:[part(o,o.map((_,i)=>i),eaves,ridge,planes,storeys,more)]});
/** `d` metres from `a` on the way to `b`. */
const put=(a:P,b:P,d:number):P=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]); return [a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l]; };
/** How far the plot runs back from its first wall. */
const deep=(s:Plot,o:P[])=>{ const [x,z]=s.at(0,0); return Math.max(...o.map(p=>(p[0]-x)*s.n[0]+(p[1]-z)*s.n[1])); };
/** A slope up from each wall named, all from one height; `from` is the first corner of the part they cover. */
const slopes=(o:P[],by:readonly (readonly [number,number,number])[],from:P=o[0]):RoofPlane[]=>{ const mid:P=[o.reduce((t,p)=>t+p[0],0)/o.length,o.reduce((t,p)=>t+p[1],0)/o.length];
  return by.map(([k,y,up])=>rise(from,[o[k],o[(k+1)%o.length]] as Line,mid,y,up)); };
/** A parapet along the walls named, `t` thick, standing on the edge of the plot. */
const rim=(o:P[],walls:readonly number[],bottom:number,top:number,t=.2):Mass[]=>walls.map(k=>{ const a=o[k], b=o[(k+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l];
  const area=o.reduce((s,[x,z],j)=>s+x*o[(j+1)%o.length][1]-o[(j+1)%o.length][0]*z,0), n:P=area<0 ? [e[1],-e[0]] : [-e[1],e[0]];
  return {ring:turned([a,b,[b[0]+n[0]*t,b[1]+n[1]*t],[a[0]+n[0]*t,a[1]+n[1]*t]]),bottom,top}; });
const mass=(s:Plot,u0:number,u1:number,v0:number,v1:number,bottom:number,top:number):Mass=>({ring:s.box(u0,u1,v0,v1),bottom,top});
/** A bow between two points, standing out `by` from the line between them. */
export const bulge=(a:P,b:P,by:number,n=12):P[]=>{ const c=Math.hypot(b[0]-a[0],b[1]-a[1]), R=(c*c/4+by*by)/(2*by), t=Math.asin(c/2/R), e:P=[(b[0]-a[0])/c,(b[1]-a[1])/c];
  return Array.from({length:n+1},(_,i)=>{ const k=-t+2*t*i/n, u=c/2+R*Math.sin(k), v=R*Math.cos(k)-R+by; return [a[0]+e[0]*u-e[1]*v,a[1]+e[1]*u+e[0]*v]; }); };
/** `front` is the depth of its glass, `back` where it runs into the roof. */
const dormer=(s:Plot,u:number,half:number,front:number,back:number,top:number,gable=.3)=>({ring:s.dormerBox(u-half,u+half,front,back),plane:level(top),dormer:true as const,tiled:true as const,gable});

/** The five houses of one project at the north end: eaves, ridge and both dormers come out the same on all of them. */
const row=(was:number,u:number,stacks:readonly (readonly [number,number,number,number,number])[]):Body=>{ const floors=[106.25-was,5.75] as const;
  return {was,floors,lidar:(s,o)=>single(o,112,114.7,[s.pitch(112,.51,0,o[0]),s.pitch(117.4,-.51,0,o[0])],floors,
    {caps:[dormer(s,u,.75,.25,3.6,113.45),dormer(s,u+.15,.75,10.7,7.4,113.45),...stacks.map(([a,b,top,p,q])=>flue(s,a,b,top,p,q))] as Caps})}; };
const flat=(was:number,top:number,floor=was):Body=>({was,floor,floors:[top-floor],lidar:(_,o)=>single(o,top,top,[level(top)],[top-floor],{finish:'gravel'})});
/** A yard house: its ridge runs back from the first wall, or along it. */
const yard=(was:number,eaves:number,ridge:number,along:boolean,floors:readonly number[]):Body=>({was,floors,lidar:(s,o)=>{ const d=deep(s,o), k=(ridge-eaves)/((along ? d : s.l)/2);
  return single(o,eaves,ridge,along ? hip(s,o[0],[0,s.l,0,d],eaves,[k,k,0,0]) : hip(s,o[0],[0,s.l,0,0],eaves,[0,0,k,k]),floors); }});

export const S2246=[3.3,2.7,2.7,5.05] as const, S3097=[2.56,2.8,2.8,4.4] as const, S2643=[3.5,4.09] as const, S869=[2.4,2.85,4.25] as const, S4371=[3.95,4] as const, S3413=[5.05,3.95] as const,
  S4439=[2.1,5.4] as const, S836=[2.25,2.75,2.9,4.5] as const, S1263=[2.99,2.95,2.95,3.55] as const, S3539=[2.67,3.7,3] as const, S2217=[4.65,3.5,3.8] as const, S2212=[1.9,3.5,4.29] as const;
const bodies=new Map<number,Body>([
  // 3558, 3619, 3700, 3484, 3552. Chimneys stand on the walls between them.
  [1815501717,row(101.67,5.5,[[1,8.7,116.8,.3,.45]])],
  [1723883588,row(101.51,5.45,[])],
  [2039289914,row(101.38,5.3,[[.75,7.1,116.2,.35,.3],[.35,8.7,115.3,.3,.6]])],
  [2031946273,row(101.68,5.5,[])],
  [1122630027,row(101.99,5.35,[[1,8.5,115.2,.3,.6]])],
  // 2246. Flats over an open walk.
  [1316127634,{was:102.15,floors:S2246,lidar:(s,o)=>single(o,115.9,119.2,[s.pitch(115.9,.44,0,o[0]),s.pitch(122.45,-.433,0,o[0])],S2246)}],
  // 3097. Two houses under one number: white at the left, green tiles at the right, one roof over both.
  [883140265,{was:101.84,floors:S3097,lidar:(s,o)=>{ const x:P=[857.7,34.05]; // where the back wall, carried on, meets the long side
    return {eaves:114.4,ridge:117.1,parts:[part([o[0],o[1],o[2],o[3],x],[0,1,2,-1,5],114.4,117.1,[s.pitch(114.4,.54,0,o[0]),s.pitch(119.85,-.55,0,o[0])],S3097),
      part([x,o[3],o[4],o[5]],[-1,3,4,5],114.9,115.9,slopes(o,[[5,115.9,-.25]],x),S3097)]}; }}],
  // 2643. The gable looks to the street; a low wing runs along the south side.
  [1908634383,{was:101.61,floors:S2643,lidar:(s,o)=>{ const q=on(s,o[2],o[3],'u',0), main=[o[0],o[1],o[2],q,o[5]], low=[o[5],q,o[3],o[4]];
    return {eaves:109.2,ridge:112.7,parts:[part(main,[0,1,2,-1,5],109.2,112.7,[s.pitch(109.2,0,.636,o[0]),s.pitch(116.05,0,-.61,o[0])],S2643),
      part(low,[-1,2,3,4],104.8,105.9,[s.pitch(105.9,0,.28,o[5])],[3.19])]}; }}],
  // 869. A pair of houses with a round balcony at each end.
  [2050152655,{was:101.7,floors:S869,lidar:(s,o)=>single(o,111.2,115.2,[s.pitch(111.2,.57,0,o[0]),s.pitch(118.98,-.54,0,o[0])],S869)}],
  // 4371. A hip behind a stepped parapet.
  [2139042187,{was:101.45,floors:S4371,lidar:(s,o)=>{
    // The walls to the street and to the passage go up past the tiles: a level strip a foot wide carries the parapet, the hip starts behind it.
    const a=s.at(0,.3), b=s.at(s.l-.3,.3), c=put(o[2],o[3],.3); return {eaves:109.6,ridge:111.4,parts:[
      part([o[0],o[1],o[2],c,b,a],[0,1,2,-1,-1,3],109.6,109.6,[level(109.6)],S4371,{finish:'gravel',masonry:[mass(s,0,3.27,0,.25,109.1,110),mass(s,3.27,7.24,0,.25,109.1,110.5),mass(s,7.24,s.l,0,.25,109.1,110)]}),
      part([a,b,c,o[3]],[-1,-1,2,3],109.4,111.4,hip(s,a,[0,s.l,0,8.8],109.4,[.46,.46,.46,.46]),S4371)]}; }}],
  // 3413. The corner is cut back behind two round verandas. The tiles come round over them and a hipped dormer looks out on the corner; a terrace on posts stands at the east side.
  [1547207120,{was:101.1,floors:S3413,ring:o=>o.map((p,i):P=>i===2 ? [838.65,93] : p),lidar:(s,o)=>{ const arc=bulge(o[1],o[3],1.6), e=plan(o,4), fill=(bottom:number,top:number):Mass[]=>[{ring:turned([...arc]),bottom,top},{ring:turned([o[1],o[2],o[3]]),bottom,top}];
    const curb=(bottom:number,top:number):Mass[]=>arc.slice(1).map((b,i)=>{ const a=arc[i], c:P=[(o[1][0]+o[3][0])/2,(o[1][1]+o[3][1])/2], in_=(q:P):P=>{ const l=Math.hypot(q[0]-c[0],q[1]-c[1]); return [q[0]+(c[0]-q[0])/l*.16,q[1]+(c[1]-q[1])/l*.16]; }; return {ring:turned([a,b,in_(b),in_(a)]),bottom,top}; });
    const q=plan([o[1],o[3],o[4],o[0]]), eave=bulge(o[1],o[3],1.9), last=eave.length-1, inner=(i:number):[number,number,number]=>{ const t=2*i/last, [a,b,k]=t<1 ? [o[1],o[2],t] : [o[2],o[3],t-1]; return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,110.1+1.55*(1-Math.abs(t-1))]; };
    const skirt=eave.slice(1).map((b,i)=>({finish:'tile' as const,corners:[[...eave[i],109.98],[...b,109.98],inner(i+1),inner(i)] as [number,number,number][]}));
    return single(o,110.1,113.2,slopes(o,[0,3,4,5].map(k=>[k,110.1,.6] as const)),S3413,{covers:skirt,caps:[{ring:q.dormerBox(q.l/2-1.2,q.l/2+1.2,-.45,3),plane:level(111.95),dormer:true,tiled:true,hipRise:.35},{ring:e.box(4.95,5.75,.45,1.15),plane:level(112.8),chimney:true}] as Caps,masonry:[mass(q,q.l/2-1.18,q.l/2+1.18,-.43,1,109.9,111.5),...fill(100.6,102.5),...curb(102.5,103.75),...fill(105.6,105.95),...curb(105.95,107.4),...fill(109.1,109.95),
      mass(e,0,3.7,-2.1,0,105.85,106.15),mass(e,0,3.7,-2.1,-1.95,106.15,107.1),mass(e,0,.15,-1.95,0,106.15,107.1),mass(e,.15,.45,-2.05,-1.75,102.8,105.85),mass(e,3.3,3.6,-2.05,-1.75,102.8,105.85)]}); }}],
  // 4439. An attic of two windows in the plane of the front.
  [2054389877,{was:101.7,floors:S4439,lidar:(s,o)=>single(o,109.2,111.6,[s.pitch(109.2,.53,0,o[0]),s.pitch(113.75,-.47,0,o[0])],S4439,{masonry:[mass(s,2.87,6.17,0,2.85,109,110.72)]})}],
  // 836. Flats bent round the corner.
  [1325127164,{was:103.55,floors:S836,// The bend at corner 1 is a valley: each wing keeps its own pair of slopes, the far gable of the second one stands up.
    lidar:(_,o)=>({eaves:116,ridge:119.5,parts:[part([o[9],...o.slice(10),o[0],o[1]],[9,10,11,12,13,14,0,-1],116,119.5,slopes(o,[[0,116.2,.42],[9,115.9,.42]],o[9]),S836),
      part(o.slice(1,10),[1,2,3,4,5,6,7,8,-1],116,118.7,slopes(o,[[1,116,.42],[2,116.1,.45],[4,116.1,.45],[5,116.1,.42],[6,116,.42],[8,115.9,.42]],o[1]),S836,{masonry:(()=>{ const e=plan(o,4), t=plan(o,2); return [{ring:[[849.8,121.6],[851.3,121.6],[851.3,124],[849.8,124]],bottom:116,top:119},mass(e,-.5,4.4,-.95,0,103.3,103.55),mass(t,.05,1.5,-.9,0,105.6,105.8),mass(t,.05,1.5,-.9,0,108.35,108.55),mass(t,.05,1.5,-.9,0,111.25,111.45)]; })()})]})}],
  // 1263
  [311407138,{was:104.96,floors:S1263,lidar:(s,o)=>single(o,117.4,119.65,[s.pitch(117.4,.27,0,o[0]),s.pitch(121.9,-.27,0,o[0])],S1263,{caps:[flue(s,7.1,14.6,121.2,.35,.35)] as Caps})}],
  // 3539. Concrete: a flat deck with a closed box on it.
  [1857050458,{was:100.93,floors:S3539,lidar:(s,o)=>single(o,110.3,113.2,[level(110.3)],S3539,{finish:'gravel',masonry:[...rim(o,o.map((_,i)=>i),110,110.95),{ring:[[820.3,154.05],[830.6,154.15],[830.5,157.8],[828.9,161.2],[823.8,161.2],[820.4,157.9]],bottom:110,top:113.2}]})}],
  // 2217. A hip behind a parapet and three low flat wings.
  [249687527,{was:101.15,floors:S2217,lidar:(s,o)=>{ const r=11.45, b=11.6, main=[o[0],s.at(r,0),s.at(r,b),s.at(0,b)];
    return {eaves:113.1,ridge:116.2,parts:[
      part(main,[0,-1,6,9],113.1,116.2,hip(s,o[0],[0,r+1.1,0,b+.3],113.1,[.53,.53,.53,.53]),S2217,{masonry:rim(main,[0,1,2,3],112.9,113.55),caps:[flue(s,.55,9.2,116.7,.35,.35),flue(s,.85,11,116.7,.35,.3)] as Caps}),
      part([s.at(r,0),o[1],o[2],o[3]],[-1,1,2,-1],108.6,108.6,[level(108.6)],[4.65,2.8],{finish:'gravel'}),
      part([s.at(0,6.4),s.at(0,11.35),o[7],o[8]],[-1,6,7,8],108.8,108.8,[level(108.8)],[4.65,3],{finish:'gravel'}),
      part([s.at(4.5,b),s.at(r-.35,b),o[4],o[5]],[-1,3,4,5],108,108,[level(108)],[4.65,2.2],{finish:'gravel'})]}; }}],
  // 2212. A mansard: slate on the steep first metre, a low hip of tiles over it.
  [178962209,{was:107.11,floors:S2212,lidar:(_,o)=>{ const s=plan(o,2), d=deep(s,o), c=(u:number,v:number,y:number):[number,number,number]=>[...s.at(u,v),y], i=.92, e=119.5, t=122.4, l=s.l, m=d/2;
    return single(o,116.8,t,[...slopes(o,[0,1,2,3].map(k=>[k,116.8,3] as const)),level(e)],S2212,{finish:'slate',caps:[...[3.6,7.2,10.8].map(u=>({...dormer(s,u,.55,.15,1.5,118.95,.2),tiled:undefined})),flue(s,2.6,11.4,121.2,.35,.6),flue(s,13.6,11.4,121,.35,.6)] as Caps,
      covers:[[c(i,i,e),c(l-i,i,e),c(l-m,m,t),c(m,m,t)],[c(l-i,d-i,e),c(i,d-i,e),c(m,m,t),c(l-m,m,t)],[c(i,d-i,e),c(i,i,e),c(m,m,t),c(m,m,t)],[c(l-i,i,e),c(l-i,d-i,e),c(l-m,m,t),c(l-m,m,t)]].map(corners=>({finish:'tile' as const,corners}))}); }}],
  // 1421. Garages under one tiled roof.
  [774721455,{was:101.51,floors:[3.4],lidar:(s,o)=>single(o,104.91,106.6,[s.pitch(104.95,.45,0,o[0]),s.pitch(107.35,-.2,0,o[0]),s.pitch(104.95,0,.45,o[0])],[3.4])}],
  // 4839, 6821. The white cottages in the bend.
  [1302040772,{was:103.05,floors:[4.55],lidar:(s,o)=>single(o,107.6,110.1,hip(s,o[0],[0,s.l,0,deep(s,o)],107.6,[.6,.6,.6,.6]),[4.55])}],
  [1911061644,{was:98.98,floors:[4.4,3.52],lidar:(_,o)=>single(o,106.9,109.3,[[.14,-.319,109.36]],[4.4,3.52])}],
  // 6426, 6266, 6178. They carry the row on into the yard.
  [94844112,yard(104.58,107.9,110.3,true,[3.32])],[210767994,yard(104.29,108,110.3,false,[3.71])],[1458640426,yard(105.05,108.3,110.8,false,[3.25])],
  // Garages, sheds and lean-tos behind the gardens: 6859, 4789, 7683, 8066, 7896, 7657, 3942, 6507, 1818, 7667.
  [1487615929,flat(105.17,103.8,101.9)],[575493958,flat(107.83,109.1)],[1882911505,flat(108.19,110.6)],[1742455226,flat(108.09,112.4)],[2130891726,flat(105.64,109)],[149879027,flat(106.29,109.1)],
  [1579760149,flat(94.83,96,93.6)],[1392749781,flat(92.27,95.3)],
  [1516740617,{was:99.74,floor:97,floors:[2.3],lidar:(s,o)=>single(o,99.3,100.5,[s.pitch(100.5,-.15,0,o[0])],[2.3])}],
  [1460535126,{was:104.28,floor:103.3,floors:[2.1],lidar:(s,o)=>single(o,105.4,106.2,[s.pitch(106.2,-.2,0,o[0])],[2.1])}],
]);

const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<1.5 || (b.floor!=null && Math.abs(h.floor-b.floor)<.01);
export const monteiro612Seeds=[...bodies.keys()];
export const monteiro612House=(h:House):House=>{
  const b=bodies.get(h.seed);
  if(!h.outline || !b || h.front || !near(h,b)) return h;
  // What was measured is absolute: the floor goes back to the height the storeys were counted from.
  const floor=b.floor ?? b.was, up=h.floor-floor, outline=b.ring?.(h.outline) ?? h.outline;
  return {...h,floor,foot:Math.min(h.foot,floor),floors:b.floors.length,...(h.land && up && {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']}),outline,lidar:b.lidar(plan(outline),outline)};
};
export const monteiro612=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  const made=dress(h,look,{...front,floors:[...b.floors]});
  return made;
};
