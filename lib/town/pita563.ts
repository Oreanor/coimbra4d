import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { plan, rise, turned, type Line } from './surveyKit.ts';
import { flue, level } from './azevedo601.ts';
import { body755, court2683, head512, head557, heads1197, passage1197, south336, stairs336, terraces1197, walls557, north336 } from './pita563Rings.ts';
import { F, fronts } from './pita563Fronts.ts';

// Rua José Carlos Gomes Pita, Rua Álvaro Viana de Lemos, Rua Carminé Nobre and Travessa Coelho da Rocha, 2026: five blocks of flats on
// the hill, a house of slats below them, a house over Rua da Coutada and the small row in the lane. Roofs off the laser of 2024 on a grid
// of one metre, fronts off the Street View of 2014, 2022 and 2026. See dossiers/today/gomes-pita, ticket 563.
// Metres along a wall from its left end, seen from outside. All heights are absolute.
type Plot = ReturnType<typeof plan>;
/** `to`: where the ground floor belongs, when the map has it elsewhere. */
type Body = { was:number; to?:number; floors:readonly number[]; lidar:(s:Plot,o:P[])=>NonNullable<House['lidar']> };
type Caps = NonNullable<RoofPart['caps']>;
type Mass = NonNullable<RoofPart['masonry']>[number];

const part=(ring:P[],edges:number[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):RoofPart=>({ring,edges,eaves,ridge,planes,storeys:[...storeys],...more});
const single=(o:P[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):NonNullable<House['lidar']>=>({eaves,ridge,parts:[part(o,o.map((_,i)=>i),eaves,ridge,planes,storeys,more)]});
const mass=(ring:readonly P[],bottom:number,top:number):Mass=>({ring:turned([...ring]),bottom,top});
/** A parapet along the walls named, standing on the edge of the ring. */
const rim=(o:P[],walls:readonly number[],bottom:number,top:number,t=.2):Mass[]=>walls.map(k=>{ const s=plan(o,k); const c=(u:number,v:number)=>s.at(u,v), [x,z]=c(s.l/2,.1);
  const within=o.reduce((w,[ax,az],i)=>{ const [bx,bz]=o[(i+1)%o.length]; return (az>z)!==(bz>z) && x<(bx-ax)*(z-az)/(bz-az)+ax ? !w : w; },false), d=within ? t : -t; return mass([c(0,0),c(s.l,0),c(s.l,d),c(0,d)],bottom,top); });
const wall=(o:P[],k:number):Line=>[o[k],o[(k+1)%o.length]];
/** A plane through a height over a point, with its fall to the east and to the south. */
const tilt=(o:P,[x,z]:P,y:number,east:number,south:number):RoofPlane=>[east,south,y+east*(o[0]-x)+south*(o[1]-z)];
const flat={finish:'gravel'} as const;

const bodies=new Map<number,Body>([
  // 557. Lote 13: white and brick, a deep porch of stairs between them; the top floor stands back from the avenue under a round lantern.
  [2117923302,{was:69.59,floors:F.s557,lidar:(_,o)=>{ const r=walls557(o), s=plan(o); return {eaves:84.9,ridge:87.3,parts:[part(r,[0,0,0,0,0,1,2,3,4,5,6,7],84.9,84.9,[level(84.9)],F.s557,{...flat,masonry:[mass(s.box(13.3,15.2,0,3.4),74.6,85),...rim(o,[0,1,2,3,4,5,6,7],84.8,85.85),mass(head557,84.8,87.3)]})]}; }}],
  // 755. White to the corner, dark brick behind it; a terrace along the valley, one floor lower.
  [313217735,{was:68.18,floors:F.s755,lidar:(_,o)=>{ const {main,strip,lift}=body755(o); return {eaves:82.5,ridge:85.3,parts:[
    part(main,[-1,2,3,3,3,4,5,6,-1],82.5,82.5,[level(82.5)],F.s755,{...flat,masonry:[...rim(main,[1,2],82.4,83.2),...rim(main,[3,4,5,6,7],82.4,84.2),mass(lift,82.4,85.3)]}),
    part(strip,[-1,6,7,0,1,-1],79.2,79.2,[level(79.2)],F.s755.slice(0,-1),flat)]}; }}],
  // 512. Brick and white; the head of the stairs is a ring of glass with a lantern in its court.
  [2140512312,{was:65.98,floors:F.s512,lidar:(_,o)=>single(o,79.9,82.4,[level(79.9)],F.s512,{...flat,masonry:[...rim(o,[0,1,2,3,4,5],79.8,80.75),mass(head512(o),79.8,82.4)]})}],
  // 1197. Brick at the corner, a bow of terraces to the east, each wider than the one above.
  [97398309,{was:65.15,floors:F.s1197,lidar:(_,o)=>single(o,80,83.25,[level(80)],F.s1197,{...flat,masonry:[...rim(o,[0,5,6,7,8,9,10],79.9,81.1),...heads1197.map(([r,y])=>mass(r,79.9,y)),...rim(passage1197,[2,5],82.6,83.25),...terraces1197(o).flatMap(({floors,rim:t,tops})=>tops.flatMap(y=>[...floors.map(q=>mass(q,y-.35,y)),...t.map(q=>mass(q,y,y+1.05))]))]})}],
  // 336. Two blocks side by side, the south one a floor lower; the stairs rise at the joint.
  [282915630,{was:62.99,floors:F.n336,lidar:(_,o)=>{ const n=north336(o), s=south336(o); return {eaves:77.1,ridge:80,parts:[
    part(n,[2,3,4,5,-1],77.1,77.1,[level(77.1)],F.n336,{...flat,masonry:[...rim(n,[0,1,2,3],77,78),mass(stairs336,73.9,79.9)]}),
    part(s,[0,1,-1,6,7],74,74,[level(74)],F.s336,{...flat,masonry:rim(s,[0,1,3,4],73.9,74.9)})]}; }}],
  // 2683. Two boxes of slats with white floors between them; panels for the sun on the higher one.
  [692714295,{was:58.37,floors:F.n2683,lidar:(_,o)=>{ const {n,s}=court2683(o); return {eaves:69.2,ridge:69.2,parts:[
    part(n,[2,3,4,5,-1,1],69.2,69.2,[level(69.2)],F.n2683,flat), part(s,[0,-1,6,7],65.9,65.9,[level(65.9)],F.s2683,flat)]}; }}],
  // 3809. Over Rua da Coutada: two floors of loggias under one ridge. The map has its floor on the hill behind.
  [669979959,{was:48.23,to:42.9,floors:F.s3809,lidar:(_,o)=>single(o,51.9,54.1,[rise(o[0],wall(o,1),o[3],51.95,.33),rise(o[0],wall(o,3),o[1],52,.38)],F.s3809,{caps:[{ring:plan(o,2).box(4,5.1,1.1,1.8),plane:level(56.2),chimney:true}] as Caps})}],
  // 8287. A lean-to under it.
  [2013858519,{was:45.06,to:41.4,floors:F.s8287,lidar:(_,o)=>single(o,43.9,44.5,[tilt(o[0],[-1119,252.7],44.2,0,-.22)],F.s8287)}],
  // 5499, 5204, 6430, 6194, 5652. The row in the lane: every roof a step over the one below.
  [1347782187,{was:35.94,floors:F.s5499,lidar:(_,o)=>single(o,38.7,40.4,[tilt(o[0],[-1143.6,375],38.75,-.33,.02),tilt(o[0],[-1152.3,376],38.75,.44,.02)],F.s5499)}],
  [48214968,{was:35.72,floors:F.s5204,lidar:(_,o)=>single(o,38.3,40.1,[rise(o[0],wall(o,4),o[2],38.65,.38),rise(o[0],wall(o,0),o[2],38.65,.38),rise(o[0],wall(o,2),o[0],38.15,.42)],F.s5204)}],
  [950889300,{was:36.42,floors:F.s6430,lidar:(s,o)=>single(o,39.6,41.35,[s.pitch(39.6,.38,0,o[0]),s.pitch(43.7,-.5,0,o[0])],F.s6430)}],
  [1778461673,{was:37.35,floors:F.s6194,lidar:(s,o)=>single(o,40.4,42,[s.pitch(40.4,.37,0,o[0]),s.pitch(43.6,-.35,0,o[0])],F.s6194)}],
  [1253936900,{was:39.63,to:39.2,floors:F.s5652,lidar:(s,o)=>single(o,41.3,42.9,[rise(o[0],wall(o,6),o[2],41.35,.34),rise(o[0],wall(o,1),o[4],41.3,.36),s.pitch(41.35,.5,0,o[0]),tilt(o[0],[-1154.5,395],42.3,-.18,0)],F.s5652,{caps:[flue(plan(o,6),.75,1.5,43.36,.3,.3)] as Caps})}],
  // 6641, 7680. A garage under a flat cover, a shed of brick in the trees behind it.
  [963228370,{was:37.54,to:37,floors:F.s6641,lidar:(_,o)=>single(o,39.2,39.6,[tilt(o[0],[-1159.5,378],39.35,-.07,0)],F.s6641,flat)}],
  [1763786223,{was:39.01,to:38.2,floors:F.s7680,lidar:(_,o)=>single(o,39.9,40.8,[tilt(o[0],[-1162,368.7],40.35,-.25,0)],F.s7680)}],
]);

export const pita563Seeds=[...bodies.keys()];
const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<.9 || Math.abs(h.floor-(b.to ?? b.was))<.9;
export const pita563House=(h:House):House=>{
  const b=bodies.get(h.seed);
  if(!h.outline || !b || h.front || !near(h,b)) return h;
  // What was measured is absolute: the floor goes to the height the storeys were counted from.
  const at=b.to ?? b.was, up=h.floor-at;
  return {...h,streetWalls:undefined,beside:undefined,floor:at,foot:Math.min(h.foot,at),floors:b.floors.length,...(h.land && up && {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']}),lidar:b.lidar(plan(h.outline),h.outline)};
};
export const pita563=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  const dressed=dress(h,look,{...front,floors:[...b.floors]}), {holes}=dressed, {pick}=front;
  return pick ? {...dressed,holes:(s,i,l)=>{ const k=pick(s.edge,l); return holes(k==null ? s : {...s,edge:k},i,l); }} : dressed;
};
