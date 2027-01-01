import type { House, P, RoofPlane } from './city.ts';
import { plan, turned } from './surveyKit.ts';

// Rua José Pinto Loureiro: 25 houses, garages and sheds, 2026. Roofs off the laser of 2024 and the aerial photo of 2025, fronts off the Street View of January 2022 and June 2026.
// See dossiers/today/rua-jose-pinto-loureiro/loureiro-623.md. Metres along a wall from its left end and into the plot, heights over the floor of the map.

type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
type Cap=NonNullable<Compound['caps']>[number];
type Land=NonNullable<House['land']>[number];
/** Height at the wall and rise into the plot, for a wall of the plan. */
type Edge=readonly [edge:number,height:number,rise:number];
/** A plane so steep that it stands for a wall between two levels of the roof. */
const STEEP=40;

/** By how much the lowest floor lies under the floor of the map: the street falls steeply past the houses, the garages open to yards below it. */
export const LOWER623:Readonly<Record<number,number>>={393812621:1.85,738744048:1.15,1925160688:.3,1755850409:1.5,296193885:3.3,917811633:2.2,817613288:4,1002811604:2.6,1346140876:2.9,2140309697:.6};
/** Storeys from the lowest floor, where the map has other numbers. */
const STOREYS:Readonly<Record<number,number>>={1755850409:3,1191938113:3,1743779304:2};

/** The same house with its lowest floor where it stands. */
const moved=(h:House,by:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+by)*100)/100;
  return {...h,floor:h.floor-by,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};

/** Plans that the pictures, the laser and the aerial photo put otherwise than the map: corners, and the wall of the map that each new one continues. */
const PLANS:Readonly<Record<number,{ ring:P[]; from:readonly number[]; land?:readonly Land[] }>>={
  // nº 21: the middle part with the garage and the veranda stands back 1.4 m, and no yard is cut into the back: a flat roof lies there.
  1191938113:{ring:[[706.1,-492.7],[704.35,-501.1],[705.73,-501.1],[704.7,-506],[694.7,-504.2],[695.6,-499.1],[694.7,-496.9],[697.4,-485.5],[709.3,-485.9],[708.8,-492.7]],from:[0,0,0,1,2,5,6,7,8,9],land:[[.1,-.3,-.9],-.9,[-.9,-1.3,-1.7],-2.3,-1.6,-1.2,[-.8,-.6,-.4,0,.4,.8],1.2,1.4,.2]},
  // nº 19A: its front is 7.4 m wide, the south wall stands .4 m farther back, a passage runs along it.
  1603620251:{ring:[[710.17,-478.6],[709.3,-485.9],[699.7,-485.5],[700.56,-477.6]],from:[0,1,2,3]},
  // nº 25-27: the street falls 1.5 m along the front, the yard goes on down behind it.
  1755850409:{ring:[[704.7,-511.9],[702,-527],[690.6,-525.1],[690.6,-524.2],[689.7,-523.8],[690.6,-518.7],[691.5,-519.2],[693.3,-509.6]],from:[0,1,2,3,4,5,6,7],land:[[0,-.3,-.9,-1.45,-1.5],[-1.5,-2,-2.4],-2.2,-2,-2,-1.2,[-1.2,-.5,.4],[.6,.5,.1]]},
  // The carport ends 3.8 m behind the front of nº 25.
  656452762:{ring:[[696,-525.98],[696,-528.75],[685.6,-527],[686.5,-523.3],[690.6,-524.2],[690.6,-525.1]],from:[0,1,2,3,4,5]},
};
/** The seven houses of one design are all 14 m deep; the map has their fronts up to 1.6 m too far back or .9 m too far out. Metres by which the front and the back wall move into the plot. */
const DEPTH:Readonly<Record<number,readonly [front:number,back:number]>>={457443884:[-1,-.2],393812621:[.8,.5],738744048:[.9,.2],126822620:[.7,.2],1069867774:[-1.4,-.6],1925160688:[-1.6,-.3],1289441353:[-1.4,-.6]};
const placed=(h:House):House=>{
  const to=(p:P,q:P,by:number):P=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [Math.round((p[0]+(q[0]-p[0])*by/l)*100)/100,Math.round((p[1]+(q[1]-p[1])*by/l)*100)/100]; };
  /** What stands beside the walls stays where it was, counted from corners that moved. */
  const beside=(by:Readonly<Record<number,number>>)=>h.beside && {beside:h.beside.map(w=>({...w,start:w.start-(by[w.edge] ?? 0),end:w.end-(by[w.edge] ?? 0)}))};
  const m=DEPTH[h.seed];if(m) { const [a,b,c,d]=h.outline!;return {...h,outline:[to(a,d,m[0]),to(b,c,m[0]),to(c,b,m[1]),to(d,a,m[1])],...beside({1:m[0],3:m[1]}),...(h.seed===393812621 && {land:[-1.7,[-1.7,-1,.1],.3,[.3,-.9,-1.7]],/* the next house stands farther out: the eave of the front ends before its wall */eaves:h.eaves?.map(([e,p,q])=>[e,p,e ? q : q-.5] as const)})}; }
  // nº 17: the front of the map is the edge of the parapets, the wall stands 1.3 m behind it.
  if(h.seed===1290039693) { const r=h.outline!;return {...h,outline:[to(r[0],r[8],1.3),to(r[1],r[2],1.3),...r.slice(2)],...beside({1:1.3})}; }
  const b=PLANS[h.seed];if(!b) return h;const last=(e:number)=>b.from.lastIndexOf(e);
  return {...h,outline:b.ring.map((p):P=>[p[0],p[1]]),...(h.land && {land:b.land ? [...b.land] as Land[] : b.from.map(e=>h.land![e])}),...(h.open && {open:h.open.flatMap(e=>{ const k=last(typeof e==='number' ? e : e[0]);return k<0 ? [] : [typeof e==='number' ? k : [k,e[1],e[2]] as const]; })}),
    ...(h.beside && {beside:h.beside.flatMap(w=>{ const k=last(w.edge);return k<0 ? [] : [{...w,edge:k}]; })})};
};

const roofed=(h:House):House=>{
  const r=h.outline!,y=h.floor,f=plan(r),[x0,z0]=r[0];
  const turn=Math.sign(r.reduce((s,p,i)=>{ const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]; },0));
  /** The slope over one wall. */
  const over=([e,height,rise]:Edge):RoofPlane=>{
    const p=r[e],q=r[(e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*turn,(q[0]-p[0])/l*turn],[a,b]=[n[0]*rise,n[1]*rise];
    return [a,b,y+height+a*(x0-p[0])+b*(z0-p[1])];
  };
  const level=(top:number):RoofPlane=>[0,0,y+top];
  /** A slope that has this height at a place on the map. */
  const at=(x:number,z:number,top:number,a:number,b=0):RoofPlane=>[a,b,y+top+a*(x0-x)+b*(z0-z)];
  /** The roof stops at a line of the map: it lies to the west, east, north or south of it. */
  const west=(x:number,top:number)=>at(x,0,top,-STEEP), east=(x:number,top:number)=>at(x,0,top,STEEP), north=(z:number,top:number)=>at(0,z,top,0,-STEEP), south=(z:number,top:number)=>at(0,z,top,0,STEEP);
  const roof=(eaves:number,ridge:number,compound:Compound):House=>({...h,lidar:{eaves:y+eaves,ridge:y+ridge,compound}});
  const flat=(top:number,finish?:Compound['finish'],more:Partial<Compound>={})=>roof(top,top,{...(finish && {finish}),slopes:[level(top)],groups:[[0]],...more});
  /** Slopes that meet: one list for every part of the roof. */
  const slopes=(eaves:number,ridge:number,parts:readonly (readonly RoofPlane[])[],caps:Cap[]=[],finish?:Compound['finish'])=>{ let n=0;
    return roof(eaves,ridge,{...(finish && {finish}),slopes:parts.flat(),groups:parts.map(p=>p.map(()=>n++)),...(caps.length && {caps})}); };
  const way=(()=>{ const [p,q]=[r[0],r[1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[0]-p[0])/l,(q[1]-p[1])/l]; })();
  /** A chimney at a place of the map: half its width along the front, half its depth. */
  const pot=(x:number,z:number,top:number,a=.45,b=.35):Cap=>({ring:turned(([[-a,-b],[a,-b],[a,b],[-a,b]] as const).map(([s,t]):[number,number]=>[x+way[0]*s-way[1]*t,z+way[1]*s+way[0]*t])),plane:level(top),chimney:true});
  const patch=(a:number,b:number,c:number,d:number,top:number,finish:Cap['finish']='slate'):Cap=>({ring:turned([[a,c],[b,c],[b,d],[a,d]]),plane:level(top),finish});
  /** A saddle roof along the street, for the seven houses of one design. */
  const saddle=(front:number,a:number,back:number,b:number,ridge:number,caps:Cap[])=>slopes(front,ridge,[[over([0,front,a]),over([2,back,b])]],caps);
  switch(h.seed) {
    // ---- east side, from the south: seven houses of one design
    case 457443884: return saddle(13.9,.308,13.9,.308,16.05,[pot(729,-466.3,16.7,.7),pot(732.5,-467.6,16.6,.4,.7),pot(732.2,-469.6,16.5)]);
    case 393812621: return saddle(12.6,.312,12.75,.312,14.9,[pot(727.2,-476.5,16.4,.7),pot(731,-478.4,15.9,.9,.4),pot(730.9,-480.2,15.5)]);
    case 738744048: return saddle(13.05,.326,13.2,.326,15.45,[pot(726,-486.5,16.2,.6),pot(728.7,-489.8,15.8,.5),pot(730,-487,15.7)]);
    case 126822620: return saddle(14.4,.323,14.4,.323,16.7,[pot(724.5,-497,17.9,.6),pot(727.6,-499.7,17,.5),pot(728.6,-497.3,17.1)]);
    case 1069867774: return saddle(13.95,.297,14,.297,16.05,[pot(718.5,-518.8,16.5,.5),pot(720.5,-520.7,16.9,.5,.45)]);
    case 1925160688: return saddle(13.5,.296,13.65,.296,15.65,[pot(717,-534.7,17.2,.5,.9),pot(719.5,-532.7,16.5,.5),pot(716.6,-529.2,17,.7)]);
    case 1289441353: return saddle(13.97,.292,14.02,.292,16.05,[pot(715.3,-540.2,16.9,.6),pot(718,-543.7,16.7,.5)]);

    // ---- west side, from the south
    // nº 15, the shed in the yard: its south end a little lower.
    case 1194938138: return slopes(4.25,4.25,[[level(4.25),north(-455.6,4.25)],[level(3.95)]],[],'limeSmoke');
    case 1290039693: return slopes(14.72,17.4,[[over([0,15.05,.24]),over([5,14.72,.25])]],[pot(692.6,-476,18),pot(699.6,-472.2,18.1),pot(701,-470.1,18.7,.5,.7),pot(701.9,-475.9,18.2,.5),pot(704,-475.6,18,.5)]);
    // nº 19. A hip over the south wall.
    case 1603620251: return slopes(6.65,9.3,[[over([0,7.55,.44]),over([2,6.65,.46]),over([3,7.25,.42])]],[]);
    // nº 21. Three roofs, each lower than the one to the south of it, a flat one between the last two.
    case 1191938113: return slopes(8.55,11.1,[[over([8,8.8,.34]),at(697,-490,9.15,.33),south(-492.65,11.3)],[over([0,8.5,.4]),at(695,-496,8.05,.335,.004),north(-492.63,10.6),south(-498.5,10.71)],
      [over([2,5.45,.42]),at(695,-503,5.3,.36),north(-500.6,7.43)],[over([2,5.45,.42]),east(702.9,7.52)],[at(695,-503,5.3,.36),west(697.6,8.3),north(-498.37,7.9)],[level(5.35)]],[pot(696.8,-503.2,8.9),pot(699.9,-500.2,7.9,.45,.8),pot(700,-491.7,12.1,.6),pot(699.5,-487.2,11.3),pot(703,-501.7,8,.55),pot(703,-497.2,10.8)]);
    // nº 25-27. The ridge runs from the street into the plot; a terrace is cut into the south slope.
    case 1755850409: { const n=over([1,7,.47]),s=over([7,7.35,.42]);
      return slopes(7,10.5,[[n,s,west(696.45,10.8)],[n,s,east(700.3,10.8)],[n,s,north(-514.6,10.8)],[n,s,south(-512.6,10.8)],[level(6.94)]],[pot(693.3,-523.8,9.4,.55),pot(699,-524.25,10.4,.62,.5),pot(693,-518.2,11.4),pot(693,-514.2,10.2),pot(698.2,-515.6,10.5,.4)]); }
    case 656452762: return slopes(2.95,3.35,[[over([1,2.95,.1])]]);
    // The ruin under ivy behind it, and a lower lean-to towards the street.
    case 1743779304: return slopes(5.4,6.5,[[at(686.4,-532,6.35,-.33),at(686.4,-532,6.35,.35),west(689.4,6.6),north(-528.6,6.6)],[level(2.95)]]);
    // nº 49. Flat, its parapet is drawn with the front; a hatch on it.
    case 2140309697: return flat(9.5,'gravel',{caps:[patch(689.1,691.4,-552.4,-550.1,10.55,'white')]});

    // ---- the block over the street
    case 296193885: return slopes(25.5,28.6,[[over([0,25.45,.37]),over([4,25.95,.37])],[over([2,25.5,.35]),over([4,25.95,.37]),east(707.3,28.8)]],[pot(691.2,-574.7,30.4,.9,.5),pot(695.6,-575.6,29.4,.6,.6),pot(695.6,-571.7,29.6,.6,.6),pot(699,-575.6,30.2,.9,.4),pot(699,-571.7,29.2,.9,.4),pot(705,-575.6,29.3,.5,.9),pot(708,-570,30,1.2,.9),pot(708.5,-566.2,28.6,.9,.5),pot(710.5,-576.2,29.4,.9,.5),pot(713.5,-570.3,30.6,1,.7),pot(716.8,-575.7,29.4,.8,.35),pot(716.8,-568.7,29.4,.8,.35)]);

    // ---- garages and sheds
    case 266233467: return flat(3.05,'limeSmoke');
    case 1310225807: return flat(3.35,'limeSmoke');
    case 917811633: return flat(.55,'limeSmoke');
    case 1507179530: return slopes(3.7,4.15,[[over([0,3.65,.06])]],[],'limeSmoke');
    case 741300723: return flat(1.95,'limeSmoke');
    // The garages stand along the south side, before them a yard on the level of their floor.
    case 817613288: return slopes(-.3,-.3,[[level(-.3),south(-551.3,-.3)],[level(-2.6)]],[],'limeSmoke');
    case 351642941: return flat(1.9,'limeSmoke');
    case 1346140876: return flat(-.8,'limeSmoke');
    case 1002811604: return flat(-.3,'limeSmoke');
  }
  return h;
};
export const loureiro623Seeds=[266233467,1194938138,457443884,1290039693,393812621,1603620251,738744048,126822620,917811633,1191938113,1310225807,1755850409,1069867774,656452762,1925160688,1743779304,817613288,1289441353,2140309697,1507179530,741300723,1002811604,351642941,1346140876,296193885] as const;
const own=new Set<number>(loureiro623Seeds);
/** Walls that stand free of a neighbour besides the front and the back: their lights are seen or may be there. */
const FREE:Readonly<Record<number,NonNullable<House['open']>>>={457443884:[1],1069867774:[1],1290039693:[4,5,8],1603620251:[2,3],1191938113:[1,2,3,4,6,8],1755850409:[1,4,6],656452762:[1,2],1743779304:[4],2140309697:[1,2,3],296193885:[2,4]};

export const loureiro623House=(h:House):House=>{
  if(!own.has(h.seed) || !h.outline || h.front || h.lidar?.parts || h.lidar?.compound) return h;
  const made=roofed(placed(h));
  return moved({...made,...(FREE[h.seed] && {open:FREE[h.seed]})},LOWER623[h.seed] ?? 0,STOREYS[h.seed] ?? h.floors);
};
