import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { plan, turned } from './surveyKit.ts';
import { flue, hip, level, on } from './azevedo601.ts';
import { axes8481, block6485, front3356, main2840, main3382, main8481, yard8481 } from './misericordia598Rings.ts';
import { F, fronts } from './misericordia598Fronts.ts';

// Rua da Misericórdia, 2026: low houses in pairs at the north end, four white ones of the last twenty years on the west side, a building
// site on the east. Roofs off the laser of 2024 on a grid of one metre, fronts off the Street View of 2026, every camera tied to the
// corners of the houses. Two houses are younger than the laser: 6485 and 3382. See dossiers/today/rua-da-misericordia, ticket 598.
// Metres along a wall from its left end, seen from outside. All heights are absolute.
type Plot = ReturnType<typeof plan>;
type Body = { was:number; /** where the lowest storey stands, if it is not where the map puts it */ floor?:number; floors:readonly number[]; lidar:(s:Plot,o:P[])=>NonNullable<House['lidar']> };
type Caps = NonNullable<RoofPart['caps']>;
type Mass = NonNullable<RoofPart['masonry']>[number];

const part=(ring:P[],edges:number[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):RoofPart=>({ring,edges,eaves,ridge,planes,storeys:[...storeys],...more});
const single=(o:P[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):NonNullable<House['lidar']>=>({eaves,ridge,parts:[part(o,o.map((_,i)=>i),eaves,ridge,planes,storeys,more)]});
const mass=(s:Plot,u0:number,u1:number,v0:number,v1:number,bottom:number,top:number):Mass=>({ring:s.box(u0,u1,v0,v1),bottom,top});
/** A parapet along the walls named, standing on the edge of the ring. */
const rim=(o:P[],walls:readonly number[],bottom:number,top:number,t=.2):Mass[]=>walls.map(k=>{ const a=o[k], b=o[(k+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l];
  const area=o.reduce((s,[x,z],j)=>s+x*o[(j+1)%o.length][1]-o[(j+1)%o.length][0]*z,0), n:P=area<0 ? [e[1],-e[0]] : [-e[1],e[0]];
  return {ring:turned([a,b,[b[0]+n[0]*t,b[1]+n[1]*t],[a[0]+n[0]*t,a[1]+n[1]*t]]),bottom,top}; });
const grey={finish:'gravel'} as const;

const bodies=new Map<number,Body>([
  // 7260, 8455, 8408, 8086. Low rooms in the yards behind the west side; nobody sees them from a street.
  [1950077204,{was:94.64,floors:F.s7260,lidar:(s,o)=>single(o,96.3,96.9,[s.pitch(96.15,.1,0,o[0])],F.s7260)}],
  [1616087150,{was:95.06,floors:F.s8455,lidar:(s,o)=>single(o,97.2,97.9,[s.pitch(97.2,0,.2,o[0])],F.s8455,grey)}],
  [331153628,{was:95.46,floors:F.s8408,lidar:(s,o)=>single(o,97.1,97.8,[s.pitch(97.1,0,.13,o[0])],F.s8408)}],
  [1132545305,{was:95.77,floors:F.s8086,lidar:(_,o)=>single(o,97.95,97.95,[level(97.95)],F.s8086,grey)}],
  // 5515, nº 11. Two ridges one behind the other, the front one hipped at its free end.
  [526593085,{was:94.33,floors:F.s5515,lidar:(s,o)=>single(o,97.9,99.1,[s.pitch(97.9,.45,0,o[0]),s.pitch(100.25,-.42,0,o[0]),s.pitch(95.15,.45,0,o[0]),s.pitch(103.05,-.51,0,o[0]),s.pitch(105.6,0,-1.28,o[0])],F.s5515,{groups:[[0,1,4],[2,3]]})}],
  // 4614, nº 9. One ridge along the street, gables to both neighbours.
  [2074762674,{was:94.32,floors:F.s4614,lidar:(s,o)=>single(o,100.95,103.1,[s.pitch(100.9,.34,0,o[0]),s.pitch(105.4,-.35,0,o[0])],F.s4614)}],
  // 7114. Behind nº 9 under a single slope.
  [765907006,{was:95.05,floors:F.s7114,lidar:(s,o)=>single(o,97.9,97.9,[s.pitch(97.95,-.07,0,o[0])],F.s7114)}],
  // 5528 and 4388, nº 7 and nº 5. A pair under one ridge, the chimneys standing in the front; a slope of less pitch over the rooms behind.
  // The photographs put their party wall 1.45 m further south than the map does.
  [563965370,{was:94.89,floors:F.s5528,lidar:(s,o)=>({eaves:97.95,ridge:99.45,parts:[part([s.at(-1.45,0),o[1],o[2],o[3],o[4],s.at(-1.45,9.47)],[0,1,2,3,4,5],97.95,99.45,[s.pitch(97.9,.42,0,s.at(-1.45,0)),s.pitch(100.95,-.42,0,s.at(-1.45,0)),s.pitch(98.5,-.075,0,s.at(-1.45,0))],F.s5528,
    {groups:[[0,1],[0,2]],caps:[flue(s,2.19,.75,100.35,.5,.45)] as Caps})]})}],
  [1539746865,{was:95.41,floors:F.s4388,lidar:(s,o)=>({eaves:97.95,ridge:99.45,parts:[
    part([s.at(.45,0),s.at(9.05,0),s.at(9.05,9.45),o[3],o[4],o[5],o[6],s.at(.45,8.76)],[0,1,2,3,4,5,6,-1],97.95,99.45,[s.pitch(97.9,.42,0,s.at(.45,0)),s.pitch(100.95,-.42,0,s.at(.45,0)),s.pitch(98.75,-.13,0,s.at(.45,0)),s.pitch(97.6,0,.85,s.at(.45,0))],F.s4388,{groups:[[0,1,3],[0,2,3]],caps:[flue(s,5.5,.75,100.35,.5,.45)] as Caps}),
    part([s.at(-.85,0),s.at(.45,0),s.at(.45,8.76),s.at(-.6,8.7)],[0,-1,6,7],98.2,98.2,[level(98.2)],F.s4388,{...grey,masonry:[mass(s,-.9,.5,-.06,8.7,98.2,98.3)]})]})}],
  // 6831, 6485, 8076, nº 3. A flat block over the garage and its terrace, glass at the back of it. The laser still saw the tiled house.
  [1234962812,{was:96.01,floors:F.s6831,lidar:(_,o)=>single(o,99.85,99.85,[level(99.85)],F.s6831,{...grey,masonry:rim(o,[0,1,2,3,4,5],99.8,100.1,.15)})}],
  [238801659,{was:95.42,floors:F.s6485,lidar:(s,o)=>{ const g=block6485(o); return {eaves:100.4,ridge:100.75,parts:[
    part(o,[0,1,2,3],100.4,100.4,[level(100.4)],F.s6485,{...grey,masonry:rim(o,[0,1,2,3],100.3,100.72,.2)}),
    part(g,[0,-1,-1,3],98.4,98.4,[level(98.4)],F.garage,{...grey,masonry:[...rim(g,[0],98.35,99,.2),...rim(g,[3],98.35,99,.2)]})]}; }}],
  [274096988,{was:95.89,floors:F.s8076,lidar:(s,o)=>single(o,100.2,100.2,[level(100.2)],F.s8076,{...grey,masonry:[mass(s,-.3,5.3,-.45,4,100.2,100.42)]})}],
  // 3489, 5427, nº 16 and nº 12. Old houses below the street, each with two ridges.
  [1618729904,{was:94.68,floor:92.75,floors:F.s3489,lidar:(s,o)=>{ const a=on(s,o[1],o[2],'n',11), b=on(s,o[3],o[0],'n',11); return {eaves:95.3,ridge:96.8,parts:[
    part([o[0],o[1],a,b],[0,1,-1,3],95.3,96.8,[s.pitch(95.75,.42,0,o[0]),s.pitch(97.45,-.34,0,o[0]),s.pitch(93.1,0,1.4,o[0]),s.pitch(92.9,.52,0,o[0]),s.pitch(99.95,-.42,0,o[0]),level(95.1)],F.s3489,{groups:[[0,1,2],[3,4],[5]]}),
    part([b,a,o[2],o[3]],[-1,1,2,3],92.9,93.8,[s.pitch(93.55,0,.23,b),s.pitch(94.05,0,-.23,b)],[1.6])]}; }}],
  [1930683375,{was:95.1,floors:F.s5427,lidar:(s,o)=>single(o,97.45,98.6,[s.pitch(97.4,.42,0,o[0]),s.pitch(99.75,-.41,0,o[0]),s.pitch(96,.28,0,o[0]),s.pitch(100.6,-.35,0,o[0])],F.s5427,{groups:[[0,1],[2,3]]})}],
  // 3382. Bare brick and concrete of 2026 where the laser of 2024 still saw the old house: the upper room of the front hangs over the lower wall.
  [166509449,{was:95.33,floors:F.s3382,lidar:(s,o)=>{ const m=main3382(o), box=(a:number,b:number,y0:number,y1:number)=>mass(s,a,b,-.8,.62,y0,y1); return {eaves:101.4,ridge:101.95,parts:[part(m,[0,1,2,3],101.4,101.4,[level(101.4)],F.s3382,{...grey,masonry:[...rim(m,[0,1,2,3],101.3,101.95,.2),
    box(2.7,3.5,98.05,101.95),box(5.2,6.7,98.05,101.95),box(3.5,5.2,98.05,99.4),box(3.5,5.2,100.3,101.95)]})]}; }}],
  // 6484. A white shed below the street.
  [227997828,{was:95.49,floors:F.s6484,lidar:(s,o)=>single(o,97.4,98.45,[s.pitch(97.35,.42,0,o[0]),s.pitch(99.4,-.32,0,o[0])],F.s6484)}],
  // 3356, nº 1. A villa of two storeys: gables to the sides, the left bay of the front half a metre back and a little lower.
  [278769863,{was:95.8,floors:F.s3356,lidar:(s,o)=>{ const r=front3356(o); return {eaves:102.1,ridge:105.5,parts:[
    part(r.main,[0,1,2,-1,5],102.15,105.5,[s.pitch(101.85,.4,0,r.main[0]),s.pitch(108.5,-.33,0,r.main[0])],F.s3356,{caps:[flue(s,3.5,6.4,107.1,.45,.35)] as Caps}),
    part(r.wing,[-1,2,3,4],101.85,105.45,[s.pitch(101.25,.475,0,r.wing[0]),s.pitch(108.5,-.33,0,r.wing[0])],F.s3356)]}; }}],
  // 2840, nº 1A. A white box over a base of grey louvres, a terrace beside it, a free wall with a hole at the foot of the stairs.
  [963378979,{was:96.6,floors:F.s2840,lidar:(s,o)=>{ const m=main2840(o); return {eaves:105.6,ridge:106.2,parts:[
    part(m,[0,1,2,3,0,3,5],105.6,105.6,[level(105.6)],F.s2840,{...grey,masonry:[...rim(m,[0,1,2,3,4,5,6],105.5,106.2,.2),mass(s,-.9,.9,6.2,8.1,105.6,107.35),mass(s,-4.6,-4.35,.3,2.15,96.2,105.7),mass(s,-4.6,-4.35,4.8,9,96.2,105.7),mass(s,-4.6,-4.35,2.15,4.8,96.2,102.3),mass(s,-4.6,-4.35,2.15,4.8,104.85,105.7)]}),
    part([o[5],m[5],m[4],o[4]],[-1,-1,3,4],102.5,102.5,[level(102.5)],F.s2840.slice(0,2),{...grey,masonry:rim([o[5],m[5],m[4],o[4]],[2,3],102.4,102.85,.2)})]}; }}],
  // 8189, 7515. Two small houses in the garden of nº 6.
  [1593697624,{was:96.32,floor:95.6,floors:F.s8189,lidar:(s,o)=>single(o,97.2,98.1,[s.pitch(98.1,0,-.28,o[0])],F.s8189)}],
  [453832745,{was:95.25,floors:F.s7515,lidar:(s,o)=>single(o,97.75,98.65,[s.pitch(97.75,.5,0,o[0]),s.pitch(99.25,-.34,0,o[0])],F.s7515)}],
  // 7837, 4611, nº 4. A garage on the street, a flat block behind it, a tiled house on the slope.
  [762634233,{was:96.76,floors:F.s7837,lidar:(s,o)=>({eaves:100.45,ridge:100.55,parts:[
    part(o,[0,1,2,3],100.45,100.45,[level(100.45)],F.s7837,{...grey,masonry:[mass(s,-.06,5.26,-.06,4.76,100.45,100.58)]}),
    part([s.at(0,-4.5),s.at(5.05,-4.5),s.at(5.05,-.02),s.at(0,-.02)],[0,1,-1,3],99.3,99.95,[s.pitch(99.95,.14,0,s.at(0,-4.5))],[2.6])]})}],
  [1647403027,{was:96.35,floors:F.s4611,lidar:(s,o)=>single(o,98.5,100.4,[s.pitch(98.5,.56,0,o[0]),s.pitch(101.75,-.4,0,o[0])],F.s4611)}],
  // 8481. The corner house: a base behind the street wall with a terrace on it, two floors over that, a lid over the stairs, loggias round its corners.
  [348079420,{was:97.68,floors:F.s8481,lidar:(_,o)=>{ const m=main8481(o), y=yard8481(o), s=axes8481(o), deck=(u0:number,u1:number,v0:number,v1:number):Mass=>mass(s,u0,u1,v0,v1,105.85,106.34); return {eaves:106.3,ridge:109.1,parts:[
    part(m,[0,3,0,1,1,1,2,3],106.3,106.3,[level(106.3)],F.s8481,{...grey,masonry:[...rim(m,[1,2,3,4,5],106.2,107.1,.22),deck(3.08,9.05,2.6,4.4),deck(2.05,15.35,15.6,17.35),deck(2.05,3.08,7.88,15.6),
      mass(s,3.08,9.05,2.6,2.82,106.2,106.75),mass(s,3.08,3.3,2.82,7.88,106.2,106.75),mass(s,2.05,15.35,17.13,17.35,106.2,107.1),mass(s,2.05,2.27,7.88,17.13,106.2,107.1),mass(s,2.27,3.3,7.88,8.1,106.2,107.1),mass(s,15.13,15.35,15.6,17.13,106.2,107.1),
      mass(s,15.35,17.2,9.5,13.1,102.5,103),mass(s,5.9,12.9,6.35,12.25,106.2,109.1),mass(s,6.9,7.5,6.9,11.7,109.1,109.7),mass(s,10.95,11.55,6.5,11.2,109.1,109.9)]}),
    part(y,[0,1,-1,-1,-1,-1,-1,-1,2,3],99.85,99.85,[level(99.85)],[2.17],{...grey,masonry:[...rim(y,[0,9],99.8,101,.25)]})]}; }}],
]);

export const misericordia598Seeds=[...bodies.keys()];
const near=(h:House,b:Body)=>Math.min(Math.abs(h.floor-b.was),Math.abs(h.floor-(b.floor ?? b.was)))<1.8;
export const misericordia598House=(h:House):House=>{
  const b=bodies.get(h.seed);
  if(!h.outline || !b || h.front || !near(h,b)) return h;
  // What was measured is absolute: the floor goes back to the height the storeys were counted from.
  const floor=b.floor ?? b.was, up=h.floor-floor;
  return {...h,streetWalls:undefined,floor,foot:Math.min(h.foot,floor),floors:b.floors.length,...(h.land && up && {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']}),lidar:b.lidar(plan(h.outline),h.outline)};
};
export const misericordia598=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  const dressed=dress(h,look,{...front,floors:[...b.floors]}), {holes}=dressed, {pick}=front;
  return pick ? {...dressed,holes:(s,i,l)=>{ const k=pick(s.edge,l); return holes(k==null ? s : {...s,edge:k},i,l); }} : dressed;
};
