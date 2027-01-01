import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { head, sheet, type Wall } from './vieira523.ts';
import { poly, rails } from './bandeira540.ts';
import { along, down, low, recut, type Kit } from './almeida562.ts';
import { plan } from './surveyKit.ts';
import { onLine591 } from './jesus591Line.ts';

// Rua Frei Tomé de Jesus, 2026 (ticket 591): the long block of flats on the north, 277, the one on the south, 253, and the buildings in the yards.
// Fronts off the Street View of June 2026 laid flat on the wall, heights and the lines of the walls off the laser of 2024. The yards were not seen from the
// street: their walls and roofs are off the laser and the aerial photo of 2025, their doors are a guess. See dossiers/today/rua-frei-tome-de-jesus/591.md.

type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
type Roof=Compound & {eaves:number;ridge:number;floor?:number;/** the street wall stands so far behind the line of the map */ back?:number};
const flat=(y:number,floor:number,back?:number):Roof=>({eaves:y,ridge:y,slopes:[[0,0,y]],groups:[[0]],finish:'gravel',floor,back});
/** The gabled piers of 277: their middles along the street. */
const PIERS=[.6,10.1,19.9,29.5,36.6,45.9], PIER=1.55;
const roofs:Record<number,(r:P[])=>Roof>={
  // 277: two slopes; over each pier a small roof with its gable to the street, running back until the slope swallows it.
  1711692563:r=>{ const g=plan(r), over=PIERS.map(u=>[g.pitch(89.88-.58*u,0,.58),g.pitch(89.88+.58*u,0,-.58),g.pitch(88.98-40*(u-PIER),0,40),g.pitch(88.98+40*(u+PIER),0,-40),g.pitch(88.98+40*6.6,-40)]);
    return {eaves:88.2,ridge:90.9,slopes:[g.pitch(87.75,.345),g.pitch(94.25,-.36),...over.flat()],groups:[[0,1],...over.map((q,i)=>q.map((_,k)=>2+i*q.length+k))],floor:75.05}; },
  // 253: the attic stands back behind a terrace, deeper in the west; four lofts rise over the ridge; the west end is lower and flat.
  339002629:r=>{ const g=plan(r), front=g.pitch(91.8,.4), behind=g.pitch(99.45,-.39), wall=(v:number)=>g.pitch(90.4-40*v,40);
    return {eaves:90.3,ridge:95.7,slopes:[[0,0,90.3],front,behind,wall(1.9),g.pitch(90.4+40*45.1,0,-40),wall(2.95),g.pitch(92+40*55.2,0,-40),[0,0,92],wall(2.9),g.pitch(90.4-40*55.1,0,40)],groups:[[0],[1,2,3,4],[1,2,5,6],[7,8,9]],floor:78.2,
      caps:([[6.3,12,6.2,11.2],[20.2,24.2,4.9,11.6],[34.2,39.6,6.4,11],[50.8,55.2,3.4,11]] as const).map(([a,b,c,d])=>({ring:g.box(a,b,c,d),plane:[0,0,96.3] as RoofPlane,finish:'tile' as const}))}; },
  // 1284: a row of garages along the lane behind 277, open to the lane, two storeys high over the slope on the north.
  1768784435:()=>flat(72.6,70),
  682777897:()=>({eaves:88.5,ridge:90,slopes:[[.301,.104,90.42]],groups:[[0]],floor:85.9}),
  // 4774: flat, the west part half a metre higher.
  2093825014:r=>{ const g=plan(r); return {eaves:95.6,ridge:96.3,slopes:[[0,0,95.6],g.pitch(96.45,-.08),g.pitch(96.4-40*10.4,0,40)],groups:[[0],[1,2]],finish:'gravel',floor:88}; },
  2116475275:()=>flat(84.95,82.5), 907012077:()=>flat(82.25,80.2), 1309067221:()=>flat(81.55,79,1.6), 152690822:()=>flat(81.2,78.8,1.5),
  2113718588:()=>({eaves:88,ridge:88.7,slopes:[[-.005,.197,88.1]],groups:[[0]],finish:'gravel',floor:85.8}),
  998165483:()=>({eaves:91.6,ridge:92.6,slopes:[[.096,-.244,92.39]],groups:[[0]],floor:87.7}),
};
const STREET:Record<number,number>={1768784435:2,682777897:4,2116475275:1,907012077:3};
const shape=(given:House):House=>{
  const make=roofs[given.seed]; if(!make || !given.outline || given.front || given.lidar?.compound || given.lidar?.parts) return given;
  const h=onLine591(given), r=h.outline!;
  const {eaves,ridge,floor,back,...compound}=make(r), own:House={...h,...(floor && down(h,floor)),lidar:{eaves,ridge,compound}}, f=along(r[0],r[1]), all=r.map((_,i)=>i);
  if(h.seed===1711692563) return recut(own,[f.at(-.85,1.4),f.at(47.4,1.4),...r.slice(2)],all,h.open);
  if(h.seed===339002629) { const made=recut(own,[f.at(.7,1.6),f.at(f.l,1.6),...r.slice(2)],all,h.open);
    // A sunken court runs along the front at the level of its floor, 78.2, half a metre under the pavement.
    return {...made,...(made.land && {land:[Array<number>(28).fill(0),...made.land.slice(1)]})}; }
  return back ? recut(own,[f.at(0,back),f.at(f.l,back),...r.slice(2)],all,h.open) : own;
};
export const jesus591NewHouse=(h:House):House=>{ const made=shape(h), y=made===h ? undefined : head(made,STREET[h.seed] ?? 0); return y===undefined ? made : {...made,lidar:{...made.lidar!,eaves:y}}; };

// ---- small parts ------------------------------------------------------------------------------------------------
/** A canopy of canvas with a low gable over an entrance. */
const canopy=(kit:Kit,f:Wall,u:number,half:number,y:number,of:string)=>{ kit.material=of; poly(kit,f,[[u-half,y],[u+half,y],[u+half,y+.16],[u,y+.5],[u-half,y+.16]],.02,1.05); };
/** A trough for plants under a light. */
const trough=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,of:string,out=.42)=>{ kit.material=of; f.slab(a,b,y0,y1,-.02,out); };
const pipe=(kit:Kit,f:Wall,u:number,y0:number,y1:number)=>{ kit.material='white'; f.slab(u-.05,u+.05,y0,y1,.02,.12); };
const entrance=(u:number,half:number,top:number,colour:string):Hole=>boards(u,half,top,colour,{y0:-99,recess:.9,fanlight:true,walk:'limeAsh'});

// ---- 277: grey, gabled piers with loggias, between them bays of small tiles with troughs under every light --------------------------------
const S=.85; // the wall begins so far west of the map
type Bay={a:number;b:number;cut:number};
const BAYS:Bay[]=[{a:2.35,b:8.2,cut:2},{a:12,b:15,cut:1},{a:15.2,b:17.95,cut:1},{a:21.6,b:27.6,cut:2},{a:31.4,b:34.5,cut:1},{a:38.5,b:43.9,cut:2}].map(q=>({...q,a:q.a+S,b:q.b+S}));
const LIFT=[78.9,81.95,85] as const, GREEN='doorGreen';
/** How far the white shutters were down in June 2026, pane by pane from the west: the ground floor, then the three above. The two panes at the east end are blurred. */
const DOWN=[[1,1,.95,.3,1,.95,.35,.4,.4],[1,1,1,.15,.65,.65,1,.9,.5],[1,1,.9,.8,.6,.4,.3,.8,.8],[.5,1,1,0,.7,.75,.9,.5,.7]];
const shut=(k:number)=>k ? {rollerDrop:k,rollerFinish:'white'} : {};
const f277=(h:House)=>{ const piers=PIERS.map(u=>u+S), G={frame:'dark'} as const;
  const bays=BAYS.flatMap(({a,b,cut})=>Array.from({length:cut},(_,i)=>{ const l=(b-a)/cut; return [a+l*(i+.5),l/2-.07] as const; }));
  return sheet(h,[78.05,81.1,84.15,88.2],{0:[
    ...bays.flatMap(([u,half],i)=>[w(u,half,76.1,77.55,{...G,grid:[3,1],...shut(DOWN[0][i])}),...LIFT.map((y,k)=>w(u,half,y,y+1.65,{...G,grid:[3,1],...shut(DOWN[k+1][i])}))]),
    ...piers.flatMap((u,i)=>[...(i===1 || i===2 || i===4 ? [entrance(u,.75,77.5,'dark')] : [w(u,.97,i ? 75.9 : 75.3,77.6,{...G,grid:[2,2],...shut(i ? 0 : 1)})]),...LIFT.map((y,k)=>w(u,.97,y,y+1.7,{...G,grid:[2,2],recess:.5,...(i===0 && k===1 && {rollerDrop:.7,rollerFinish:'limeCream'}),...(i===2 && k===2 && {rollerDrop:1,rollerFinish:'limeBlush'})}))])],
    1:[],3:[2.5,8,13].flatMap(u=>LIFT.map(y=>w(u,.2,y+.7,y+1.3,{...G,grid:[1,1]})))},
  {wall:'limeSmoke',band:'limeSmoke',wide:.02},
  ({kit,f,side,v,detail})=>{ const L=f.l, E=head(h)!;
    for(const {a,b} of BAYS) { kit.material='mosaicGrey'; for(const [p,q] of [[74.5,76.05],[77.62,78.05],[80.62,81.1],[83.68,84.15],[86.72,88]] as const) f.block(a-.05,b+.05,v(p),v(q),0,.05);
      for(const y of LIFT) { trough(kit,f,a-.1,b+.15,v(y)-.85,v(y)-.15,'limeSlate'); kit.material=GREEN; if(detail<2) rails(f,a,b,v(y),v(y)+.36,.1,detail,.18); }
      // the deep eave over the bay
      kit.material='timberDark'; f.slab(a-.2,b+.2,v(E)-.3,v(E)-.18,-.02,.5); f.slab(a-.25,b+.25,v(E)-.18,v(E)+.02,-.02,.95); }
    for(const [i,u] of piers.entries()) { const t=v(E);
      kit.material='limeSmoke'; poly(kit,f,[[u-PIER+.02,t-.3],[u+PIER-.02,t-.3],[u+PIER-.02,t+.72],[u,t+1.6],[u-PIER+.02,t+.72]],-.1,.06);
      // the glass of the loft: a small house over a stem
      kit.material='dark'; poly(kit,f,[[u-.56,t+.02],[u+.56,t+.02],[u+.56,t+.66],[u,t+.98],[u-.56,t+.66]],.06,.085); f.block(u-.17,u+.17,t-.78,t+.02,.06,.085); kit.material='glass'; f.panel(u-.5,u-.03,t+.08,t+.64,.1); f.panel(u+.03,u+.5,t+.08,t+.64,.1); f.panel(u-.12,u+.12,t-.73,t,.1);
      if(detail<2) { kit.material=GREEN; for(const y of LIFT) rails(f,u-.95,u+.95,v(y),v(y)+.36,.05,detail,.18); } if(i===1 || i===2 || i===4) canopy(kit,f,u,1.15,v(77.6),GREEN); }
    for(const u of [2.2,11.6,15.1,18.3,28,31.2,35,44.2]) pipe(kit,f,u+S,v(75),v(E)-.2);
    // beds and a low wall along the pavement
    kit.material='white'; for(const [a,b] of [[9.2,10],[12.2,18.6],[22.5,28.5]] as const) f.slab(a,b,v(74),v(75.9),2.3,2.5); low(kit,f,0,9,v(74),v(76.7),5,'limeAsh'); low(kit,f,12.5,L,v(74),v(77),5,'limeAsh');
    const g=side(3); kit.material='limeSmoke'; g.block(0,g.l,v(E)-.25,v(E),0,.04);
  }); };

// ---- 253: pale plaster, green frames and blinds, troughs under the wide lights, three entrances, the attic behind a terrace --------------------
const T=.7;
const NARROW=[2.15,11.3,21.1,23.7,33.8,43.2,49.9,53], DOORS=[11.3,21.1,53], WIDE=[[5.25,1.35],[8.3,1.25],[14.5,1.45],[17.85,1.45],[27.1,1.4],[30.6,1.5],[36.75,1.35],[39.9,1.4],[46.55,1.5],[55.5,.95]] as const;
const TROUGHS=[[3.65,9.6],[12.9,16.05],[16.3,19.4],[25.6,28.6],[28.95,32.25],[35.2,41.35],[44.95,48.15],[54.45,56.5]] as const, FLOORS=[81.4,84.4,87.35] as const;
const f253=(h:House)=>{ const C={frame:GREEN} as const;
  return sheet(h,[80.5,83.4,86.55,90.3],{0:[...WIDE.flatMap(([u,half])=>[...(u===30.6 ? [boards(u-T,1.45,80.45,'dark',{y0:-99,recess:1.2})] : [w(u-T,half,78.55,80.15,{...C,grid:[2,2]})]),...FLOORS.map(y=>w(u-T,half,y,y+1.65,{...C,grid:[3,2]}))]),
    ...NARROW.flatMap(u=>[DOORS.includes(u) ? entrance(u-T,.78,80.3,GREEN) : w(u-T,.9,78.55,80.15,{...C,grid:[2,2]}),...FLOORS.map(y=>w(u-T,.9,y,y+1.65,{...C,grid:[2,2]}))])],
    // the yard is not seen: its windows are set here, or 3 cm of the floor would move them
    12:[w(5.35,.5,81.45,82.7,{...C,grid:[2,2]}),...[1.95,5.35,8.75,12.15,15.55,18.95,22.35,25.75].flatMap(u=>[84.35,87.5].map(y=>w(u,.5,y,y+1.25,{...C,grid:[2,2]})))],19:[]},
  {wall:'limeCream',band:'limeCream',wide:.02},
  ({kit,f,v,detail})=>{ const L=f.l, E=90.35;
    for(const [a,b] of TROUGHS) { for(const y of FLOORS) trough(kit,f,a-T,b-T,v(y)-.72,v(y)-.16,y<82 ? 'limeSlate' : 'limeOlive');
      // the strip of tiles over the wide lights
      kit.material='limeTan'; f.slab(a-T-.15,b-T+.15,v(89.35),v(89.62),-.02,.35); for(let i=0;i<3;i++) { kit.material='tileOld'; f.slab(a-T-.2,b-T+.2,v(89.62)+i*.2,v(89.82)+i*.2,-.02,.7-i*.2); } }
    for(const u of DOORS) canopy(kit,f,u-T,1.1,v(80.42),GREEN);
    for(const u of [3.45,12.7,19.6,32.5,41.6,48.45,54.25]) pipe(kit,f,u-T,v(78.2),v(89.4));
    kit.material='limeCream'; for(const u of NARROW) f.slab(u-T-1.15,u-T+1.15,v(E)-.5,v(E)+.25,-.2,.03); kit.material=GREEN; if(detail<2) rails(f,.1,L-.1,v(E),v(E)+.75,-.12,detail,.3);
    // the wall of the attic over the terrace and its lights
    for(const [a,b,d] of [[.1,45.1-T,-.28],[45.1-T,55.2-T,-1.33],[55.2-T,L-.1,-1.28]] as const) { kit.material='limeCream'; f.slab(a,b,v(90.3),v(90.3)+(a>50 ? 1.65 : d<-1 ? 2.7 : 2.2),d-.1,d); if(d===-1.33) f.slab(a-.1,a,v(90.3),v(92.5),d,-.28); const n=a>50 ? 0 : Math.round((b-a)/3); for(let i=0;i<n;i++) { const u=a+(i+.5)*(b-a)/n, top=d<-1 ? 2.3 : 1.85; kit.material=GREEN; f.slab(u-1.2,u+1.2,v(90.3)+.3,v(90.3)+top,d,d+.03); kit.material='glass'; for(const s of [-.6,.6]) f.panel(u+s-.54,u+s+.54,v(90.3)+.36,v(90.3)+top-.06,d+.04); } }
    // the ramp to the garages, the wall at the west end with the door under the neighbour's forecourt
    kit.material='limeAsh'; f.slab(28.7-T,28.9-T,v(77.3),v(79),.1,4); f.slab(32.3-T,32.5-T,v(77.3),v(79),.1,4); low(kit,f,33-T,L,v(77.3),v(78.9),4.4,'limeAsh'); low(kit,f,13-T,28.6-T,v(77.3),v(78.7),4.4,'limeAsh');
    kit.material='limeCream'; f.slab(L-.2,L,v(77.3),v(81.3),.05,2.4); f.slab(L-.2,L,v(77.3),v(80.6),2.4,4.6); kit.material=GREEN; f.slab(L-.24,L-.2,v(78),v(80.1),2.6,4.4);
  }); };

// ---- the yards ------------------------------------------------------------------------------------------------------
const garages=(us:readonly number[],top:number,half=1.15,colour='limeSmoke'):Hole[]=>us.map(u=>boards(u,half,top,colour,{y0:-99,walk:'limeAsh'}));
const leaf=(u:number,top:number,y0=-99)=>boards(u,.42,top,'timberWorn',{y0});
const shed=(h:House,levels:number[],rows:Record<number,Hole[]>,wall='limeAsh')=>sheet(h,levels,{...Object.fromEntries(h.outline!.map((_,k)=>[k,[]])),...rows},{wall,band:wall,wide:.04},undefined,{},STREET[h.seed] ?? 0);
const SMALL={grid:[2,1] as const,frame:'white'};
const sheets:Record<number,(h:House)=>Front>={
  1711692563:f277, 339002629:f253,
  1768784435:h=>shed(h,[72.5],{2:garages(Array.from({length:16},(_,i)=>1.9+i*3),72.2)}),
  682777897:h=>shed(h,[88.5],{4:[w(2.6,.5,86.9,87.9,SMALL),leaf(5.2,87.95),w(8.2,.5,86.9,87.9,SMALL),w(12,.5,86.9,87.9,SMALL)]},'limeOld'),
  2093825014:h=>shed(h,[90.9,93.4,96],{0:[leaf(2.5,90.2),...[5.5,9,12.5,15.5].flatMap(u=>[...(u>5 ? [w(u,.5,89.1,90.3,SMALL)] : []),w(u,.5,91.8,93,SMALL),w(u,.5,94.2,95.3,SMALL)])]},'limeOld'),
  2116475275:h=>shed(h,[84.9],{1:[leaf(1.6,84.5),w(4.6,.5,83.5,84.4,SMALL),leaf(7.6,84.5),w(10,.5,83.5,84.4,SMALL)]},'limeOld'),
  907012077:h=>shed(h,[82.2],{3:garages([2,5.3],81.95)}),
  1309067221:h=>shed(h,[81.5],{0:garages([2.3],80.75,1.65,'frameNavy')},'limeCelery'),
  152690822:h=>shed(h,[81.2],{0:garages([2.3],80.8,1.25)},'limeCream'),
  2113718588:h=>shed(h,[88],{0:[leaf(1.5,87.7),w(3.4,.45,86.8,87.6,SMALL)]},'limeOld'),
  998165483:h=>shed(h,[91.6],{0:[leaf(1.5,89.7),w(4,.5,89.3,90.3,SMALL)]},'limeOld'),
};
export const jesus591NewSeeds=Object.keys(sheets).map(Number);
export const jesus591New=(h:House,look:Look):Look=>{
  const own=sheets[h.seed]; if(!own || h.front || !h.lidar?.compound) return look;
  return {...dress(h,look,own(h)),seam:undefined,parapet:undefined};
};
