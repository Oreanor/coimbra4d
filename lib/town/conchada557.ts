import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { plan, rise, turned, type Line } from './surveyKit.ts';
import { flue, hip, level, on } from './azevedo601.ts';
import { bow, long269, south537 } from './conchada557Rings.ts';
import { F, fronts } from './conchada557Fronts.ts';

// Alameda da Conchada and Rua Raul dos Reis Carvalheira, 2026: the row that climbs from the round corner to the school under the
// cemetery, two towers and the long block below them. Roofs off the laser of 2024 on a grid of one metre, fronts off the Street View
// of 2026, every camera tied to the corners of the houses. See dossiers/today/alameda-da-conchada, ticket 557.
// Metres along a wall from its left end, seen from outside. All heights are absolute.
type Plot = ReturnType<typeof plan>;
type Body = { was:number; floors:readonly number[]; lidar:(s:Plot,o:P[])=>NonNullable<House['lidar']> };
type Caps = NonNullable<RoofPart['caps']>;
type Mass = NonNullable<RoofPart['masonry']>[number];

const part=(ring:P[],edges:number[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):RoofPart=>({ring,edges,eaves,ridge,planes,storeys:[...storeys],...more});
const single=(o:P[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):NonNullable<House['lidar']>=>({eaves,ridge,parts:[part(o,o.map((_,i)=>i),eaves,ridge,planes,storeys,more)]});
const mass=(s:Plot,u0:number,u1:number,v0:number,v1:number,bottom:number,top:number):Mass=>({ring:s.box(u0,u1,v0,v1),bottom,top});
/** A parapet along the walls named, standing on the edge of the ring. */
const rim=(o:P[],walls:readonly number[],bottom:number,top:number,t=.2):Mass[]=>walls.map(k=>{ const a=o[k], b=o[(k+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l];
  const area=o.reduce((s,[x,z],j)=>s+x*o[(j+1)%o.length][1]-o[(j+1)%o.length][0]*z,0), n:P=area<0 ? [e[1],-e[0]] : [-e[1],e[0]];
  return {ring:turned([a,b,[b[0]+n[0]*t,b[1]+n[1]*t],[a[0]+n[0]*t,a[1]+n[1]*t]]),bottom,top}; });

const bodies=new Map<number,Body>([
  // 1947. The round corner: two wings that meet under one roof.
  [1180729403,{was:82.52,floors:F.s1947,lidar:(s,o)=>{ const ring=[o[0],o[1],...bow(o),...o.slice(3)], mid:P=[-262,-632], r=(a:P,b:P,y:number,k:number)=>rise(o[0],[a,b] as Line,mid,y,k);
    return {eaves:93.4,ridge:95.6,parts:[part(ring,[0,1,1,2,2,3,4,5,6,7,8],93.4,95.6,[s.pitch(92.95,.45,0,o[0]),s.pitch(98.9,-.57,0,o[0]),s.pitch(93.3,0,.52,o[0]),r(o[1],o[3],93,.5),r(o[3],o[4],93.1,.48),rise(o[0],[o[5],o[6]] as Line,mid,93.6,.5)],F.s1947,
      {groups:[[0,1,2,3,4],[3,4,5]]})]}; }}],
  // 2237. A white parapet, two slopes behind it.
  [1193509576,{was:83.22,floors:F.s2237,lidar:(s,o)=>single(o,93.2,96,[s.pitch(93.1,.42,0,o[0]),s.pitch(98.95,-.4,0,o[0])],F.s2237,{masonry:rim(o,[0],92.9,93.85,.25),caps:[flue(s,7.9,8.6,96.7,.6,.4),flue(s,14.6,4,96.7,.4,.6),flue(s,14.6,9,96.6,.4,.8)] as Caps})}],
  // 4203. A wing at the back; the scrolled attic stands over the middle bay.
  [76901974,{was:83.25,floors:F.s4203,lidar:(s,o)=>{ const x=on(s,o[1],o[2],'n',11.2); return {eaves:89.8,ridge:92.2,parts:[
    part([o[0],o[1],x,o[4],o[5]],[0,1,-1,4,5],89.8,92.2,[s.pitch(89.4,.43,0,o[0]),s.pitch(94.95,-.45,0,o[0])],F.s4203,{masonry:[mass(s,3.6,6.36,-.05,.25,89.6,91.35)]}),
    part([x,o[2],o[3],o[4]],[1,2,3,-1],89.4,89.4,[level(89.4)],[3.6,2.55],{finish:'gravel'})]}; }}],
  // 2947. Two fronts that bend with the street under one hip.
  [1415705069,{was:86.64,floors:F.s2947,lidar:(s,o)=>({eaves:93,ridge:95.5,parts:[
    part([o[0],o[1],o[2],o[3],o[4],o[7],o[8]],[0,1,2,3,-1,7,8],93,95.5,[...hip(s,o[0],[0,15.2,.2,9.2],93.05,[.56,.5,.6,.6]),rise(o[0],[o[1],o[2]] as Line,o[4],93.05,.56)],F.s2947),
    part([o[4],o[5],o[6],o[7]],[4,5,6,-1],93,93,[level(93)],F.s2947,{finish:'gravel'})]})}],
  // 2987. The tiled house: a garage with a loft at the left, a terrace over the porch at the right.
  [320993771,{was:85.43,floors:F.s2987,lidar:(s,o)=>{ const a=s.at(3.3,0), a2=s.at(3.3,2.8), c=s.at(2.1,2.8), b=s.at(9.96,0), b2=s.at(9.96,3.4), e=on(s,o[1],o[2],'n',3.4); return {eaves:92.4,ridge:94.9,parts:[
    part([a,b,b2,e,o[2],o[3],o[4],c,a2],[0,-1,-1,1,2,3,-1,-1,-1],92.4,94.9,[...hip(s,a,[2,13.6,.1,14.3],92.4,[.36,.47,.6,.5]),s.pitch(91.18,.36,0,a),s.pitch(92.4+.5*10.4,0,-.5,a)],F.s2987,{groups:[[0,1,2,5],[4,1,2,3]],caps:[flue(s,3.2,11.5,95.9,.5,.3)] as Caps}),
    part([o[0],a,a2,c,o[4],o[5]],[0,-1,-1,-1,4,5],91.5,91.5,[s.pitch(91.5,-.06,0,o[0])],[3.3,2.77]),
    part([b,o[1],e,b2],[0,1,-1,-1],88.95,88.95,[level(88.95)],[3.52],{finish:'gravel'})]}; }}],
  // 1320. A long front with two wings behind it.
  [1984949546,{was:85.53,floors:F.s1320,lidar:(s,o)=>single(o,96.3,98.7,[s.pitch(96.2,.43,0,o[0]),s.pitch(101,-.36,0,o[0]),s.pitch(96.3,0,.45,o[0]),s.pitch(105.5,0,-.44,o[0]),s.pitch(100.9,0,-.43,o[0]),s.pitch(92,0,.43,o[0]),s.pitch(105,-.5,0,o[0])],F.s1320,
    {groups:[[0,1,2,3],[0,2,4,6],[0,5,3,6]],masonry:rim(o,[0],96,96.85,.25),caps:[flue(s,8,15.4,99.5,.8,.3),flue(s,13.1,15.5,99.5,.7,.6)] as Caps})}],
  // 2489. The green house: a white parapet, a low wing behind.
  [2028277198,{was:86.39,floors:F.s2489,lidar:(s,o)=>({eaves:96,ridge:98.7,parts:[
    part([o[0],o[1],o[2],o[3],o[6],o[7]],[0,1,2,-1,6,7],96,98.7,hip(s,o[0],[0,s.l,.6,11.3],95.95,[.46,.56,.5,.5]),F.s2489,{masonry:rim(o,[0],95.6,96.5,.25)}),
    part([o[3],o[4],o[5],o[6]],[3,4,5,-1],95.4,95.4,[level(95.4)],[3.4,3.1,2.51],{finish:'gravel'})]})}],
  // 4894
  [1068002278,{was:86,floors:F.s4894,lidar:(s,o)=>single(o,93.4,95.1,hip(s,o[0],[0,s.l,1,11.9],93.3,[.33,.37,.45,.45]),F.s4894,{masonry:rim(o,[0],93,93.85,.25)})}],
  // 3669. Chimneys stand on the party wall with the blue house.
  [1892470595,{was:86.19,floors:F.s3669,lidar:(s,o)=>single(o,95.4,97.8,hip(s,o[0],[0,s.l,0,13.6],95.3,[.46,.45,.46,.46]),F.s3669,{caps:[flue(s,9,5.3,98.4,.25,.6),flue(s,9,10.5,97.9,.25,.4)] as Caps})}],
  // 6856. A small house in the yard under a single slope of sheet.
  [340635773,{was:90.27,floors:F.s6856,lidar:(s,o)=>single(o,92.1,93,[s.pitch(93,0,-.14,o[0])],F.s6856)}],
  // 1907. Over the high retaining wall; a terrace in the corner behind.
  [1078488711,{was:91.14,floors:F.s1907,lidar:(s,o)=>{ const y=s.at(9.9,10.3); return {eaves:101.9,ridge:103.9,parts:[
    part([...o.slice(0,8),y,o[9],o[10]],[0,1,2,3,4,5,6,-1,-1,9,10],101.9,103.9,[s.pitch(102.15,.4,0,o[0]),s.pitch(105.45,-.35,0,o[0])],F.s1907,{caps:[flue(s,16,1,104.6,.35,.35)] as Caps}),
    part([y,o[7],o[8],o[9]],[-1,7,8,-1],99,99,[level(99)],[4.5,3.36],{finish:'gravel'})]}; }}],
  // 1390. The old school: one ridge, the slope runs on over the low wing to the avenue.
  [671245275,{was:83,floors:F.s1390,lidar:(s,o)=>{ const roof=(p:P)=>[s.pitch(86.85,0,.26,p),s.pitch(89.65,0,-.25,p)]; return {eaves:86.8,ridge:88.25,parts:[
    part([...o.slice(0,9),o[11]],[0,1,2,3,4,5,6,7,-1,11],86.8,88.25,roof(o[0]),F.s1390),
    part([o[8],o[9],o[10],o[11]],[8,9,10,-1],85.5,86.9,[s.pitch(86.85,0,.26,o[8])],[2.5])]}; }}],
  // 2872. The low building behind the school, as the laser saw it in 2024: a flat cover.
  [2121285950,{was:83.62,floors:[3.03],lidar:(_,o)=>single(o,86.65,86.65,[level(86.65)],[3.03],{finish:'gravel'})}],
  // 5554, 8007. Two small houses inside the wall of the burial ground.
  [2085242993,{was:81.67,floors:F.s5554,lidar:(s,o)=>single(o,85.85,86.65,[s.pitch(85.85,.34,0,o[0]),s.pitch(87.4,-.33,0,o[0])],F.s5554)}],
  [1956659608,{was:82.17,floors:F.s8007,lidar:(s,o)=>single(o,85,85.8,hip(s,o[0],[0,s.l,0,3.3],85,[.45,.45,.45,.45]),F.s8007)}],
  // 3232. Walls of a house without a roof; trees hide it from the street.
  [1459226890,{was:77.75,floors:F.s3232,lidar:(s,o)=>single(o,79.4,79.4,[level(79.4)],F.s3232,{finish:'gravel',masonry:[...rim(o,[0,1,2,3],79,84.5,.5),mass(s,.5,11.6,5.4,5.7,79,83.5),mass(s,3.9,4.2,.5,10.7,79,83.5),mass(s,7.8,8.1,5.7,10.7,79,83.5)]})}],
  // 537. The black tower: its three lowest balconies run out to the edge of the plot, each deeper than the one above.
  [919535495,{was:72.75,floors:F.s537,lidar:(s,o)=>{ const m=south537(o), d=(u:number,y:number,top:number):Mass[]=>[mass(s,14.4,u,-.9,24.6,y-.25,y),mass(s,u-.15,u,-.9,24.6,y,top),mass(s,15.6,u-.15,-.9,-.75,y,top),mass(s,14.4,u-.15,24.45,24.6,y,top)];
    return {eaves:109.1,ridge:112.2,parts:[
      part(m,[0,1,2,3,-1,7],109.1,111.5,hip(s,o[0],[0,14.4,0,23.6],109.1,[.4,.4,.35,.4]),F.s537,{masonry:[mass(s,-.8,15.6,-1,25.8,109.1,109.45),mass(s,-.2,6.5,11.6,16.2,109,112.2),...d(18,77.65,78.9),...d(17.4,80.9,82),...d(16.8,83.8,84.9),mass(s,14.4,16.4,-.9,24.6,86.5,86.75)],caps:[flue(s,7.5,7,113,.9,.5),flue(s,8.5,10.1,113,.9,.6),flue(s,7.3,18.8,113,.6,.6)] as Caps}),
      part([o[4],o[5],o[6],o[7]],[4,5,6,-1],112.2,112.2,[level(112.2)],[...F.s537.slice(0,-1),5.95],{finish:'gravel'})]}; }}],
  // 845. The red tower: a hip with a lid at its edge, the white stairs at the back.
  [333224857,{was:69.63,floors:F.s845,lidar:(s,o)=>({eaves:105.6,ridge:108.2,parts:[
    part([o[0],o[1],o[2],o[5],o[6],o[7]],[0,1,-1,5,6,7],105.6,108.2,hip(s,o[0],[0,11.5,0,28.6],105.75,[.5,.5,.45,.45]),F.s845,{masonry:[mass(s,-1,12.6,-.9,29.5,105.6,105.9),mass(s,5,11.4,13,17.2,105,108.5),mass(s,9.6,11.4,14.5,16.7,108.5,110.3),mass(s,-.9,2.3,19.6,23.4,105.8,107.1)],caps:[flue(s,8.6,10.6,109.2,1.9,.6),flue(s,7.9,19.7,109.2,1.9,.6)] as Caps}),
    part([o[2],o[3],o[4],o[5]],[2,3,4,-1],108.5,108.5,[level(108.5)],[...F.s845.slice(0,-1),5.9],{finish:'gravel'})]})}],
  // 269. The long block: a flat roof behind a parapet, two heads of stairs, galleries on the valley side under their own slab.
  [418977746,{was:65.52,floors:F.s269,lidar:(s,o)=>{ const m=long269(o); return {eaves:78.15,ridge:82.3,parts:[part(m,[0,1,4,7],78.15,78.15,[level(78.15)],F.s269,{finish:'gravel',masonry:[...rim(m,[0,1,3],77.9,79.15,.25),
    mass(s,14.9,19.4,1.3,9.3,78.1,81.55),mass(s,29.9,34.5,1.3,9.4,78.1,81.55),mass(s,-1.8,50.3,11.95,15.4,80.15,80.45),...[65.52,68.2,71.5,74.8].map(y=>mass(s,-1.6,50.2,11.9,14.7,y-.22,y)),mass(s,-1.8,-1.45,11.9,15.2,62,80.2),mass(s,50,50.35,11.9,15.2,58.5,80.2)]})]}; }}],
]);

/** Its neighbour is the deck it stands on: no wall of it is shared. */
const TOWER=333224857;
export const conchada557Seeds=[...bodies.keys()];
const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<1.8;
export const conchada557House=(h:House):House=>{
  const b=bodies.get(h.seed);
  if(!h.outline || !b || h.front || !near(h,b)) return h;
  // What was measured is absolute: the floor goes back to the height the storeys were counted from.
  const up=h.floor-b.was;
  return {...h,streetWalls:undefined,...(h.seed===TOWER && {joined:undefined}),floor:b.was,foot:Math.min(h.foot,b.was),floors:b.floors.length,...(h.land && up && {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']}),lidar:b.lidar(plan(h.outline),h.outline)};
};
export const conchada557=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  const dressed=dress(h,look,{...front,floors:[...b.floors]}), {holes}=dressed, {pick}=front;
  return pick ? {...dressed,holes:(s,i,l)=>{ const k=pick(s.edge,l); return holes(k==null ? s : {...s,edge:k},i,l); }} : dressed;
};
