import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { plan, rise, turned, type Line } from './surveyKit.ts';
import { flue, hip, level, on } from './azevedo601.ts';
import { F, fronts } from './conchada582Fronts.ts';

// Rua do Alto da Conchada, 2026: the street that climbs from the villa on the bend to the long house at the top. Roofs off the laser
// of 2024 on a grid of one metre, fronts off the Street View of September 2026, every camera tied to the corners of the houses.
// See dossiers/today/rua-alto-da-conchada, ticket 582. Metres along a wall from its left end, seen from outside. All heights are absolute.
type Plot = ReturnType<typeof plan>;
type Body = { /** The corners as the photographs show them, where the register has them otherwise. */ ring?:(o:P[])=>P[]; was:number; floors:readonly number[]; lidar:(s:Plot,o:P[])=>NonNullable<House['lidar']> };
type Caps = NonNullable<RoofPart['caps']>;
type Mass = NonNullable<RoofPart['masonry']>[number];

const part=(ring:P[],edges:number[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):RoofPart=>({ring,edges,eaves,ridge,planes,storeys:[...storeys],...more});
const single=(o:P[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):NonNullable<House['lidar']>=>({eaves,ridge,parts:[part(o,o.map((_,i)=>i),eaves,ridge,planes,storeys,more)]});
const mass=(s:Plot,u0:number,u1:number,v0:number,v1:number,bottom:number,top:number):Mass=>({ring:s.box(u0,u1,v0,v1),bottom,top});
/** Two slopes off the laser: the eave, the ridge and how deep it lies, then one more height behind it. */
const two=(s:Plot,o:P,eave:number,ridge:number,at:number,back:number,to:number):RoofPlane[]=>{ const k=(ridge-back)/(to-at); return [s.pitch(eave,(ridge-eave)/at,0,o),s.pitch(ridge+k*at,-k,0,o)]; };
/** A slope up from each wall named, all from one height; `from` is the first corner of the part they cover. */
const slopes=(o:P[],by:readonly (readonly [number,number,number])[],from:P=o[0]):RoofPlane[]=>{ const mid:P=[o.reduce((t,p)=>t+p[0],0)/o.length,o.reduce((t,p)=>t+p[1],0)/o.length];
  return by.map(([k,y,up])=>rise(from,[o[k],o[(k+1)%o.length]] as Line,mid,y,up)); };
/** A parapet along the walls named, standing on the edge of the plot. */
const rim=(o:P[],walls:readonly number[],bottom:number,top:number,t=.2):Mass[]=>walls.map(k=>{ const a=o[k], b=o[(k+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l];
  const area=o.reduce((s,[x,z],j)=>s+x*o[(j+1)%o.length][1]-o[(j+1)%o.length][0]*z,0), n:P=area<0 ? [e[1],-e[0]] : [-e[1],e[0]];
  return {ring:turned([a,b,[b[0]+n[0]*t,b[1]+n[1]*t],[a[0]+n[0]*t,a[1]+n[1]*t]]),bottom,top}; });
/** `front` is the depth of its glass, `back` where it runs into the roof. */
const dormer=(s:Plot,u:number,half:number,front:number,back:number,top:number,gable=.3)=>({ring:s.dormerBox(u-half,u+half,front,back),plane:level(top),dormer:true as const,tiled:true as const,gable});
const flat=(was:number,top:number):Body=>({was,floors:[top-was],lidar:(_,o)=>single(o,top,top,[level(top)],[top-was],{finish:'gravel'})});
const row=(was:number,floors:readonly number[],roof:readonly [number,number,number,number,number],more:(s:Plot,o:P[])=>Partial<RoofPart>=()=>({})):Body=>({was,floors,lidar:(s,o)=>single(o,roof[0],roof[1],two(s,o[0],...roof),floors,more(s,o))});

const bodies=new Map<number,Body>([
  // 3112, 4323
  [1654739628,row(85.51,F.s3112,[94.7,97,6.5,94.5,14.5],s=>({caps:[flue(s,2.5,9.5,97.5,.35,.35),flue(s,6,11.5,96.9,.3,.3)] as Caps}))],
  [570772822,row(86.17,F.s4323,[94.1,97,6,93.9,11.5],s=>({caps:[flue(s,.7,9,98.8,.3,.45)] as Caps}))],
  // 3140. A parapet raised in the middle; a flat wing behind the left end.
  [1868950270,{was:87.4,floors:F.s3140,lidar:(s,o)=>{ const x=on(s,o[5],o[0],'n',13.7); return {eaves:95.5,ridge:97.8,parts:[
    part([o[0],o[1],o[2],o[3],x],[0,1,2,-1,5],95.5,97.8,two(s,o[0],95.5,97.8,5.75,94.5,13),F.s3140,{masonry:[mass(s,0,2.05,-.02,.25,95.2,96.05),mass(s,2.05,7.9,-.02,.25,95.2,96.6),mass(s,7.9,s.l,-.02,.25,95.2,96.05)],
      caps:[flue(s,.55,10.5,98.4,.35,.35),flue(s,9.4,8,100,.35,.45)] as Caps}),
    part([x,o[3],o[4],o[5]],[-1,3,4,5],95.2,95.2,[level(95.2)],[5,2.8],{finish:'gravel'})]}; }}],
  // 2676. The villa of the bend: one high floor over a cellar that comes out of the hill at the south end.
  // The bay at the bend has three sides: a short one with a narrow light, the one with the balcony, one more light towards the street.
  [1304647543,{ring:o=>[[-322,-660.3],...o.slice(1,6),[-323.6,-657.2],[-322.05,-658.6]],was:88.82,floors:F.s2676,lidar:(s,o)=>({eaves:93,ridge:96,parts:[part(o,o.map((_,i)=>i),93,96,slopes(o,[[0,93,.5],[1,93,.5],[2,93,.5],[3,93,.5],[4,93,.5],[6,93,.5],[7,93,.5],[5,93,.5]]),F.s2676,
    {groups:[[0,1,2,3,4],[0,1,2,3,5,6,7]],caps:[flue(s,8.75,5.2,96.2,.35,.75)] as Caps})]})}],
  // 4278. A dormer stands on the front wall.
  [1024363428,row(89.87,F.s4278,[94.6,96.5,5.5,94.3,11.5],s=>({caps:[dormer(s,4,.78,0,4.6,96.3,.35),flue(s,1,9,99.3,.35,.35)] as Caps}))],
  // 4524
  [1647578964,{was:91.11,floors:F.s4524,lidar:(s,o)=>single(o,100.6,102.5,hip(s,o[0],[0,s.l,0,8.85],100.6,[.4,.4,.45,.45]),F.s4524,{caps:[flue(s,9.3,8.3,102.9,.3,.5)] as Caps})}],
  // 2523. A hip with two wings behind it.
  [1504731740,{was:90.88,floors:F.s2523,lidar:(s,o)=>{ const e=on(s,o[1],o[2],'n',12.7), y=on(s,o[4],o[5],'u',.1); return {eaves:99.4,ridge:102.2,parts:[
    part([o[0],o[1],e,o[4],y,o[7]],[0,1,-1,4,-1,7],99.4,102.2,hip(s,o[0],[0,s.l,0,12.65],99.4,[.47,.47,.47,.47]),F.s2523,{caps:[flue(s,10,11,103,.4,.4)] as Caps}),
    part([y,o[5],o[6],o[7]],[4,5,6,-1],99.4,101,hip(s,y,[-3,0,4.85,12.6],99.4,[.42,.42,.5,0]),F.s2523),
    part([e,o[2],o[3],o[4]],[1,2,3,-1],98.7,98.7,[level(98.7)],[3.1,2.7,2.02],{finish:'gravel'})]}; }}],
  // 2187. A stair tower stands out behind.
  [160302630,{was:92.89,floors:F.s2187,lidar:(s,o)=>({eaves:100.5,ridge:103.35,parts:[
    part([o[0],o[1],o[2],o[3],o[6],o[7]],[0,1,2,-1,6,7],100.5,103.35,two(s,o[0],100.5,103.35,5.8,100.2,11.8),F.s2187,{caps:[flue(s,.6,9,104,.35,.5),flue(s,14.3,8.5,103.9,.35,.6)] as Caps}),
    part([o[3],o[4],o[5],o[6]],[3,4,5,-1],100.8,100.8,[level(100.8)],[2.1,3.3,2.51],{finish:'gravel'})]})}],
  // 4368, 3319, 4331
  [785043774,row(94.23,F.s4368,[97.45,100.4,6,97.8,10.5])],
  [1378300607,{was:94.36,floors:F.s3319,lidar:(s,o)=>single(o,103.3,106.2,hip(s,o[0],[0,s.l,0,13.5],103.3,[.48,.48,.6,.6]),F.s3319)}],
  [574709929,row(94.79,F.s4331,[101.6,103.5,5,101.7,9.5])],
  // 4267
  [1107109031,row(94.84,F.s4267,[102.5,104.1,3.2,102.3,7.3],s=>({caps:[flue(s,6.5,6,105.3,.5,.3)] as Caps}))],
  // 4051. A closed bay stands out over the garage.
  [2047164460,{was:94.73,floors:F.s4051,lidar:(s,o)=>single(o,102.5,105,hip(s,o[0],[0,s.l,0,11.5],102.5,[.55,.55,.55,.55]),F.s4051,{caps:[flue(s,7.9,9,107.4,.35,.35)] as Caps,masonry:[mass(s,.3,4.8,-1,0,99.9,101.3),mass(s,.3,4.8,-1,0,102.15,102.5)]})}],
  // 3957, 4899, 7880, 6130, 4821
  // 3957 has a small gable running back from the ridge.
  [1353036788,{was:94.95,floors:F.s3957,lidar:(s,o)=>single(o,99.4,100.9,[...two(s,o[0],99.4,100.9,4,99.2,8),s.pitch(96.9,0,.5,o[0]),s.pitch(103.9,0,-.5,o[0])],F.s3957,{groups:[[0,1],[0,2,3]]})}],
  [830479091,row(94.93,F.s4899,[99.6,100.9,4.5,99.6,9.2],s=>({caps:[flue(s,.5,7.5,101.4,.3,.3)] as Caps}))],
  [32125017,row(95.06,F.s7880,[100.3,101.5,3.5,100.5,8.5])],
  [1814226256,row(95.17,F.s6130,[101.3,102.4,3.5,100.8,8],s=>({finish:'white',masonry:[mass(s,0,s.l,0,.2,101,101.5),mass(s,.7,5.7,.5,4,101,102.5),mass(s,.55,5.85,.35,4.1,102.5,102.6)],caps:[flue(s,5.5,6,103,.3,.3)] as Caps}))],
  [493301531,row(95.59,F.s4821,[101.4,102.5,3.2,100.8,8])],
  // 3638. A modern box with a smaller one on its deck.
  [58795003,{was:95.97,floors:F.s3638,lidar:(s,o)=>single(o,102.9,105,[level(102.9)],F.s3638,{finish:'gravel',masonry:[...rim(o,[0,1,2,3],102.6,103.15),mass(s,2.5,6,4.5,7.5,102.5,105)]})}],
  [1078434523,row(96.48,F.s4258,[103.7,105.3,4.5,103.3,10])],
  // 1295. The long house: two flats to a floor on either side of two stairs.
  [1604525431,{was:95.54,floors:F.s1295,lidar:(s,o)=>single(o,105.5,108.3,hip(s,o[0],[0,s.l,0,11],105.5,[.51,.51,.51,.51]),F.s1295,{caps:[flue(s,.7,9,108.4,.35,.4),flue(s,24.8,9,108.4,.35,.4)] as Caps})}],
  // Yards: the terrace behind 2187 (7764), a store (8248), the deck beside the long house (8264) and the paved strip along it (8436).
  [1858357369,flat(89.37,91.9)],[2100960606,flat(92.09,93.9)],[522932022,flat(94.79,97.35)],[1344378778,flat(94.1,94.5)],
  // 1933, Beco da Misericórdia: its west half is the deck of the garage nº 22A, so the street shows a wall, not a house.
  [1093771494,{was:95.25,floors:[3,1.7],lidar:(s,o)=>{ const a=on(s,o[1],o[2],'n',12.6), b=on(s,o[3],o[0],'n',12.6), mid=(p:P,q:P):P=>[p[0]+(q[0]-p[0])*.48,p[1]+(q[1]-p[1])*.48], m=mid(o[1],o[0]), n=mid(a,b); return {eaves:98.7,ridge:100.8,parts:[
    // The northern five metres stand a metre higher, with a step of wall between the two roofs.
    part([m,o[1],a,n],[0,1,-1,-1],99.75,100.8,two(s,m,99.75,100.8,4,99.4,8.5),[2.3,2.2],{over:[[2,95.5],[3,98.6]]}),
    part([o[0],m,n,b],[0,-1,-1,3],98.75,99.75,two(s,o[0],98.75,99.75,4.6,99,9.6),[2.3,1.2],{over:[[2,95.5]]}),
    part([a,o[2],o[3],b],[1,2,3,-1],95.5,95.5,[level(95.5)],[.25],{finish:'gravel'})]}; }}],
]);

export const conchada582Seeds=[...bodies.keys()];
const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<1.5;
export const conchada582House=(h:House):House=>{
  const b=bodies.get(h.seed);
  if(!h.outline || !b || h.front || !near(h,b)) return h;
  // What was measured is absolute: the floor goes back to the height the storeys were counted from.
  const up=h.floor-b.was, outline=b.ring?.(h.outline) ?? h.outline;
  // The long house had its front in data/reviewed-facades.json by pattern; the measured one stands in its place.
  return {...h,streetWalls:undefined,floor:b.was,foot:Math.min(h.foot,b.was),floors:b.floors.length,...(h.land && up && {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']}),outline,lidar:b.lidar(plan(outline),outline),
    // The house of Beco da Misericórdia behind it (214035047) was measured anew and comes up to this wall: the eave begins past its corner.
    ...(h.seed===1814226256 && h.eaves && {eaves:h.eaves.map(([e,from,to])=>[e,e===2 ? Math.max(from,1.35) : from,to] as const)})};
};
export const conchada582=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  return dress(h,look,{...front,floors:[...b.floors]});
};
