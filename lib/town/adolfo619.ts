import type { House, P, RoofPlane } from './city.ts';
import { plan, turned } from './surveyKit.ts';

// Rua Adolfo Coelho, its northern half: 27 houses, sheds and yards, 2026. Roofs off the laser of 2024 and the aerial photo of 2025, fronts off the Street View of January 2022 and June 2026.
// See dossiers/today/rua-adolfo-coelho/adolfo-619.md. Metres along a wall from its left end and into the plot, heights over the floor of the map.

type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
type Cap=NonNullable<Compound['caps']>[number];
type Plan=ReturnType<typeof plan>;
type Land=NonNullable<House['land']>[number];
/** Height at the wall and rise into the plot, for a wall of the plan. */
type Edge=readonly [edge:number,height:number,rise:number];
/** A plane so steep that it stands for a wall between two levels of the roof. */
const STEEP=40;

/** By how much the lowest floor lies under the floor of the map: 867 has garages under it to the north, 6493 one under the level of the street, the sheds stand in yards below it. */
export const LOWER619:Readonly<Record<number,number>>={996494493:3.4,891126974:.5,267827565:.35,1599201655:1.7,1129638605:1.6,1797936467:1.4};
/** Storeys from the lowest floor, where the map has other numbers: 3529 has its third one in the roof, 5159 a low one behind the lean-to. */
const STOREYS:Readonly<Record<number,number>>={623367505:2,2134548881:3};

/** The same house with its lowest floor where it stands. */
const moved=(h:House,by:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+by)*100)/100;
  return {...h,floor:h.floor-by,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};

/** Corners that the pictures, the laser and the aerial photo put elsewhere than the map: number of the corner, its place. */
const CORNERS:Readonly<Record<number,readonly (readonly [number,number,number])[]>>={
  // The fronts of the four houses opposite stand .9 m before the walls beside them, the map has nearly three.
  2010560067:[[0,668.75,-486.18],[1,667.35,-481.08]],444337361:[[0,667.44,-481.08],[1,666.04,-476.58]],
  1195605856:[[0,664.24,-470.68],[1,662.84,-465.58]],1489426413:[[0,662.75,-465.58],[1,661.45,-461.08]],
  // 4443 ends a metre before the map has it, where its cladding does; the flat house 5739 begins at the corner of its neighbour.
  1076520649:[[1,655.64,-476.68]],1198692625:[[0,655.64,-476.68]],974760097:[[1,660.45,-496.4]],
};
/** 5819 and 6493: one house, rebuilt after the laser was flown, its new roof reaches farther into the yard. The street wall bends where the garage begins, 9.8 m from the south end: four frames of June 2026 solved together. Corners, and the wall of the map that each new one continues. */
const REBUILT:Readonly<Record<number,{ ring:P[]; from:readonly number[] }>>={
  570596340:{ring:[[660.55,-492.6],[648.2,-493.4],[645.6,-485.4],[650.5,-484.5],[650.5,-485.5],[657.8,-483.2],[660.45,-492.26]],from:[0,1,2,2,2,3,4]},
  891126974:{ring:[[660.55,-492.6],[660.5,-496.4],[649.4,-497],[648.2,-493.4]],from:[0,1,2,3]},
};
/** 867: three round bays before a straight front and a wing that stands out over the drive on either side; the map has the bays and the front in one line and no wings. */
export const BLOCK:readonly P[]=[[668.5,-503],[671.8,-503.83],[672.5,-502.95],[673.9,-502.5],[675.6,-502.6],[677.2,-503.3],[678.4,-504.6],[678.9,-506.2],[682,-506.98],[682.5,-505.7],[683.8,-505],[685.2,-505.4],[686,-506.9],
  [684.74,-511.22],[685.99,-510.86],[683.16,-520.6],[679.7,-521.9],[678.7,-520.1],[676.9,-519.7],[675.1,-520.6],[674.2,-518.7],[673.3,-518.7],[672.8,-520.6],[673.7,-521],[672.4,-524.7],[667.8,-523.3],[667.3,-522.4],[667.8,-520.1],[670.1,-519.7],[670.5,-517.8],[669.2,-517.4],[667.8,-518.3],[665.1,-516],[663.2,-517.4],
  [660.1,-514.7],[662.58,-506.5],[664,-506.97],[665.5,-502.3],[666,-501.2],[667,-500.6],[668.2,-500.9],[668.8,-501.9]];
/** The ground beside 867 falls from the street to the drive behind it. */
const drive=([x,z]:P)=>{ const t=Math.max(0,Math.min(1,(-503-z)/18)),front=-.15-Math.max(0,Math.min(1,(x-671)/8))*.6;return Math.round((front*(1-t)-3.7*t)*100)/100; };

const placed=(h:House):House=>{
  if(h.seed===996494493) { const ring=BLOCK.map((p):P=>[p[0],p[1]]),{beside:_,...rest}=h;return {...rest,outline:ring,open:[0,1,2,3,4,5,6,7,8,9,10,11],land:ring.map((p,i):Land=>{ const q=ring[(i+1)%ring.length],a=drive(p),b=drive(q);return Math.abs(a-b)<.05 ? a : [a,b]; })}; }
  const b=REBUILT[h.seed];if(b) { const to=(e:number)=>b.from.lastIndexOf(e);
    return {...h,outline:b.ring.map((p):P=>[p[0],p[1]]),...(h.land && {land:b.from.map(e=>h.land![e])}),...(h.open && {open:h.open.map(e=>typeof e==='number' ? to(e) : [to(e[0]),e[1],e[2]] as const)}),...(h.beside && {beside:h.beside.map(w=>({...w,edge:to(w.edge)}))})}; }
  const c=CORNERS[h.seed];if(!c) return h;
  const ring=h.outline!.map((p):P=>[p[0],p[1]]);for(const [i,x,z] of c) ring[i]=[x,z];
  // The rebuilt 5819 stands against the short wall of 5739, so no eave runs there.
  return {...h,outline:ring,...(h.seed===1198692625 && h.eaves && {eaves:h.eaves.filter(([e])=>e!==2)})};
};

const roofed=(h:House):House=>{
  const r=h.outline!,y=h.floor,f=plan(r),from=(e:number)=>plan(r,e);
  const turn=Math.sign(r.reduce((s,p,i)=>{ const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]; },0));
  /** The slope over one wall, also where the wall turns back beside a bay. */
  const over=([e,height,rise]:Edge):RoofPlane=>{
    const p=r[e],q=r[(e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*turn,(q[0]-p[0])/l*turn],[a,b]=[n[0]*rise,n[1]*rise];
    return [a,b,y+height+a*(r[0][0]-p[0])+b*(r[0][1]-p[1])];
  };
  const level=(top:number):RoofPlane=>[0,0,y+top];
  /** The roof stops at this depth from the street wall: 1 begins there, -1 ends there. */
  const cut=(top:number,at:number,way:1|-1):RoofPlane=>f.pitch(y+top-way*STEEP*at,way*STEEP), side=(top:number,at:number,way:1|-1):RoofPlane=>f.pitch(y+top-way*STEEP*at,0,way*STEEP);
  const roof=(eaves:number,ridge:number,compound:Compound):House=>({...h,lidar:{eaves:y+eaves,ridge:y+ridge,compound}});
  const flat=(top:number,finish?:Compound['finish'],more:Partial<Compound>={})=>roof(top,top,{...(finish && {finish}),slopes:[level(top)],groups:[[0]],...more});
  /** Slopes that meet: one list for every part of the roof. */
  const slopes=(eaves:number,ridge:number,parts:readonly (readonly RoofPlane[])[],caps:Cap[]=[],finish?:Compound['finish'])=>{ let n=0;
    return roof(eaves,ridge,{...(finish && {finish}),slopes:parts.flat(),groups:parts.map(p=>p.map(()=>n++)),...(caps.length && {caps})}); };
  const stack=(u:number,v:number,top:number,a=.35,b=.35,g:Plan=f):Cap=>({ring:g.box(u-a,u+a,v-b,v+b),plane:level(top),chimney:true});
  const deck=(s0:number,s1:number,d0:number,d1:number,top:number,finish:Cap['finish']='slate'):Cap=>({ring:f.box(s0,s1,d0,d1),plane:level(top),finish});
  /** The same by places on the map. */
  const patch=(x0:number,x1:number,z0:number,z1:number,top:number,finish:Cap['finish']='slate'):Cap=>({ring:turned([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]),plane:level(top),finish});
  /** A small room in the slope under a saddle roof of its own: middle and half its width along the wall, front and back, height of its sides, rise to its ridge. */
  const gabled=(u:number,half:number,d0:number,d1:number,side:number,rise:number,cheeks?:string):Cap[]=>[-1,1].map((s):Cap=>({ring:f.box(Math.min(u,u+s*half),Math.max(u,u+s*half),d0,d1),plane:f.pitch(y+side+rise*(1+s*u/half),0,-s*rise/half),finish:'tile',...(cheeks && {cheeks:cheeks as Cap['cheeks']})}));
  const pot=(x:number,z:number,top:number,a=.45,b=.35):Cap=>({ring:turned([[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]]),plane:level(top),chimney:true});
  switch(h.seed) {
    // ---- west side, from the south
    // 1225. A very low white roof of sheets behind a parapet, which is drawn with the front; vents and a hatch on it, a strip of terrace lower along the back.
    case 172336416: return slopes(9.4,10.3,[[over([0,9.4,.14]),f.pitch(y+9.4+.14*12.6,-.14),cut(9.75,12.1,-1)],[level(9)]],[deck(6.1,16.8,12.3,13.8,9.05,'gravel'),patch(633.6,636.8,-436.3,-434,10.8),
      ...([[637.2,-443.5],[639.9,-438.5],[633,-437.8],[640.9,-434.9],[638.4,-432.8],[633.7,-431.3],[637.1,-430.4]] as const).map(([x,z])=>pot(x,z,10.95,.35,.35))],'white');
    // 4440. A garage: its front part higher.
    case 2040372709: return slopes(3.05,3.05,[[level(3.05),cut(3.05,8.9,-1)],[level(1.75)]],[],'limeSmoke');
    // 3529. A saddle roof, in its middle a gable with a window over either long wall.
    case 623367505: return slopes(8.3,11.4,[[over([0,8.3,.62]),over([2,8.56,.63])],[f.pitch(y+10.35-.52*4.8,0,.52),f.pitch(y+10.35+.52*8.8,0,-.52),side(10.35,4.8,1),side(10.35,8.8,-1)]],[stack(9.7,9.2,13.6,.4,.5)]);
    // 6576. The upper storey lies back behind a terrace on the street.
    case 483001068: return slopes(5.6,8.5,[[level(5.55)],[level(8.5),cut(8.5,1.75,1)]],[deck(2.5,3.6,8.3,9.6,9.9)],'slate');
    // 3841, 4443 and 4581. Three saddle roofs in a row; 3841 ends with a terrace on the level of the yard.
    case 267827565: return slopes(5.48,7.7,[[over([0,5.48,.35]),f.pitch(y+10.74,-.434),cut(5.5,12,-1)],[level(1.2)]]);
    case 1076520649: return slopes(3.53,5.65,[[over([0,3.53,.31]),f.pitch(y+7.99,-.346)]]);
    case 1198692625: return slopes(4.16,6.1,[[over([0,4.16,.32]),over([4,2.66,.33])]]);
    // 5819 and 6493. Not in the laser; the height of the eave by the pictures, the slopes like next door.
    case 570596340: return slopes(5.4,7.2,[[over([5,5.4,.31]),over([1,5.4,.31])]]);
    case 891126974: return slopes(5.4,7.2,[[over([0,5.4,.31]),over([2,5.4,.31])]]);
    case 974760097: return flat(4.4,'white');
    // 867. A hipped roof behind parapets, the bays end in round crowns with a floor lower than it.
    case 996494493: {
      const east=plan([[686,-506.9],[681.9,-521],[661.4,-515.1],[665.5,-502.3]]),west=plan([[661.4,-515.1],[665.5,-502.3],[686,-506.9],[681.9,-521]]),front=plan([[665.5,-502.3],[671.8,-503.83],[686,-507.3],[681.9,-521],[661.4,-515.1]]),o=r[0];
      return slopes(12.7,16.6,[[east.pitch(y+14.82,.357,0,o),west.pitch(y+15.04,.354,0,o),east.pitch(y+14.52,0,.255,o),east.pitch(y+18.48,0,-.235,o),front.pitch(y+15+STEEP*.2,STEEP,0,o)],[level(12.7)]],
        [patch(666.6,673.4,-525,-518.8,16.1,'gravel'),patch(666.2,668.3,-503.8,-502.4,12.7,'gravel'),patch(673.2,676.2,-505.7,-503,12.7,'gravel'),patch(682.6,685,-507.8,-506.2,12.7,'gravel'),
          pot(670.8,-504.7,17.9,1.1,.8),pot(665.1,-504.6,17,.4,.7),pot(680,-507.9,17.8,1.1,.8),pot(674,-510.2,17.6,1.3,.8),pot(667.5,-512.3,17.5,.7,.5),pot(665.7,-513.6,17.1,.9,.8),pot(677,-515.3,17.5,.9,.4),pot(679.5,-517.2,17.2,.9,.4),pot(670.6,-524,18.5,.9,.4)]);
    }

    // ---- east side, from the south
    // 4686. A saddle roof along the street, behind its northern part a flat attic, then an open yard.
    case 1931668108: return slopes(7.35,9.5,[[over([0,7.35,.42]),f.pitch(y+9.5+.5*5.4,-.5),cut(7.5,9.5,-1)],[level(9.6),side(9.6,2.7,1),cut(9.6,5,1),cut(9.6,9.6,-1)],[f.pitch(y+4.1-.4*10,.4)]],[stack(.4,4.5,10.6,.35,.5),stack(.45,7.2,12,.35,.4)]);
    // 5159. Two roofs one behind the other.
    case 2134548881: return slopes(7.4,8.5,[[over([0,7.4,.17]),cut(8.5,6.6,-1)],[f.pitch(y+7.1-.33*6.9,.33),f.pitch(y+8.35+.27*12,-.27)]]);
    case 2145281466: return flat(3.9,'gravel');
    case 1544795097: return slopes(2.5,3.9,[[over([0,2.5,.3])]]);
    case 924422560: return slopes(2.48,3.2,[[over([0,2.48,.21]),over([2,2.46,.26])]]);
    // 4710, 5409, 5420, 4543. Saddle roofs in a row, the ends hipped, 5420 and 4710 with a small room in the front slope.
    case 1489426413: return slopes(6.4,8.65,[[over([0,6.4,.5]),f.pitch(y+8.65+.53*4.5,-.53),over([3,7,.5]),cut(7,8.3,-1)],[level(3.95)]],[...gabled(2.32,.6,1.1,4.1,8.3,.42),pot(667.4,-461.9,8.75,.4,.35)]);
    case 1195605856: return slopes(6.74,8.95,[[over([0,6.74,.51]),over([2,7.02,.55])]],[pot(668.5,-464.75,9.9,.45,.55),pot(669.2,-466.9,9.05,.4,.35)]);
    case 444337361: return slopes(7.16,9.6,[[over([0,7.16,.55]),over([4,7.44,.61])]],[...gabled(6.15,.52,2.2,3.8,8.95,.4,'brickRed'),pot(672.6,-477.5,9.75,.45,.4)]);
    case 2010560067: return slopes(7.25,9.8,[[over([0,7.25,.62]),over([2,7.8,.6]),over([5,8.8,.5])],[over([5,8.8,.5]),over([3,8.35,.58]),over([4,8.6,.42]),over([0,7.25,.62])]],[pot(673.9,-482.1,10.05,.4,.35)]);

    // ---- sheds and yards
    case 1129638605: return slopes(-.1,1.1,[[over([0,-.3,.43]),over([2,-.1,.3])]]);
    case 1599201655: return slopes(.1,1.1,[[over([2,.01,.19])]]);
    case 999429542: return flat(.75,'gravel',{caps:[patch(629.5,631.2,-457.7,-454.9,3.45,'tile')]});
    case 1300014694: return flat(2.8,'slate');
    // 3828. Sheets, one level; a strip by the houses higher, the corner by the yard of 7636 lower.
    case 984081339: return flat(4.6,'slate',{caps:[patch(637.4,638.9,-477,-471.6,5.8),patch(634.4,636.2,-468.8,-465.3,3.85,'gravel')]});
    case 1797936467: return flat(3.4,'white');
    case 393948468: return slopes(2.93,3.9,[[over([0,2.93,.19])]]);
  }
  return h;
};
export const adolfo619Seeds=[1599201655,1129638605,172336416,2040372709,924422560,1931668108,999429542,2134548881,623367505,1544795097,1300014694,2145281466,483001068,1489426413,984081339,267827565,1195605856,1076520649,1198692625,444337361,2010560067,393948468,570596340,891126974,974760097,1797936467,996494493] as const;
const own=new Set<number>(adolfo619Seeds);

export const adolfo619House=(h:House):House=>{
  // 3529 comes with slopes of an earlier measurement; the chimney tells its roof of this street from that one.
  if(!own.has(h.seed) || !h.outline || h.front || h.lidar?.parts || h.lidar?.compound && !(h.seed===623367505 && !h.lidar.compound.caps)) return h;
  const made=roofed(placed(h));
  return moved(made,LOWER619[h.seed] ?? 0,STOREYS[h.seed] ?? h.floors);
};
