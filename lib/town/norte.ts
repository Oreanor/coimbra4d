import { onFloor } from './sameFloor.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { isBellRange } from './bellYard.ts';

// See dossiers/today/{rua-borges-carneiro,rua-do-norte,travessa-da-rua-do-norte}.
// The edge numbers, uphill thresholds and shared walls refer to this snapshot.
const lots = new Map<number,[number,number,number,P[]]>([
  [1848802801, [397, 88.72, 2, [[-110.7,108.3],[-109.8,116.5],[-41.8,106.5],[-43.2,98.7]]]],
  [2019154875, [1090, 74.35, 5, [[-72.4,52.7],[-71,69.6],[-56.9,68.6],[-57.8,60.9],[-58.7,60.9],[-61.9,44.5],[-70.1,44.5]]]],
  [1932698669, [1938, 75.05, 3, [[-32.7,19.4],[-32.7,5.3],[-43.6,6.2],[-43.6,7.1],[-46.4,7.1],[-49.1,20.8]]]],
  [2013709813, [1972, 83.7, 2, [[-18.6,56.8],[-25.8,40.4],[-35.4,43.6],[-34.1,46.8],[-41.8,49],[-39.5,56.3],[-26.8,51.3],[-23.1,59.1]]]],
  [2089091983, [3137, 71.84, 3, [[-67.8,35.7],[-68.8,43.9],[-61.9,44.5],[-61.4,46.8],[-53.7,45.8],[-54.6,34.9]]]],
  [2052359638, [3336, 70.89, 3, [[-59.6,20.3],[-49.1,20.8],[-46.4,7.1],[-49.1,7.1],[-50.5,10.3],[-55,9.4],[-55.9,12.1],[-61,12.1]]]],
  [1595931537, [3420, 76.76, 3, [[-45,-1.1],[-55.9,-3.9],[-58.7,4.3],[-60.5,4.8],[-61.4,8.4],[-61,12.1],[-55.9,12.1],[-55,9.4],[-50.5,10.3],[-48.7,5.7],[-54.1,4.3],[-52.8,-0.7],[-45.5,1.6]]]],
  [546771624, [3443, 85.81, 4, [[-15.4,62.3],[-4.9,56.8],[-8.1,48.1],[-20.4,52.7]]]],
  [1840765736, [4970, 73.45, 2, [[-36.3,23],[-45,22.6],[-45.5,30.8],[-35.4,30.8]]]],
  [270997285, [5019, 81.21, 3, [[-49.6,67.3],[-38.2,65.5],[-41.4,59.1],[-50.5,60]]]],
  [302491255, [5228, 79.44, 4, [[-15.8,50.9],[-20.8,38.5],[-25.8,40.4],[-20.4,52.7]]]],
  [1548500741, [5249, 78.14, 3, [[-13.1,22.6],[-21.7,22.1],[-21.7,30.3],[-12.2,28.5],[-11.7,24]]]],
  [1158706071, [5505, 69.59, 3, [[-67,28.8],[-68.3,35.6],[-55.9,34.9],[-56.4,30.3],[-57.8,30.8],[-59.6,29]]]],
  [1507063982, [5825, 69.33, 3, [[-56.9,23],[-66.4,24],[-66,29],[-59.6,29],[-57.8,30.8],[-56.4,30.3]]]],
  [1119010070, [5840, 79.71, 4, [[-56.9,68.6],[-49.6,67.3],[-50.5,60],[-57.8,60.9]]]],
  [1400877610, [6607, 81.4, 2, [[-7.4,47.9],[-8.7,42.9],[-17.6,46.3],[-15.8,50.9]]]],
  [1235434610, [7651, 77.61, 2, [[-11.5,31.3],[-12,28.5],[-20.4,29.9],[-19.9,33.1]]]],
  [271059554, [7900, 74.72, 1, [[-54.1,41.7],[-48.2,40.4],[-48.7,37.2],[-54.6,38.1]]]],
  [1496915840, [5800, 76.93, 4, [[-10.3,38.4],[-11.2,31.2],[-19.9,33.1],[-17.2,40.4]]]],
  [1705875669, [8399, 74.23, 1, [[-41.4,34],[-41.4,30.8],[-45.5,30.8],[-45.5,34]]]],
  [634961655, [8057, 77.56, 2, [[-23.1,33.1],[-21.7,36.3],[-19.5,34.9],[-20.4,29.9],[-24.5,31.3],[-24,33.1]]]],
  [595338443, [5143, 71.87, 4, [[-45,22.6],[-52.8,22.6],[-51.4,33.1],[-45.5,32.6]]]],
  [388850007, [7289, 71.41, 3, [[-52.8,22.6],[-56.9,23],[-56.4,30.3],[-51.8,29.9]]]],
]);

// The southern opening of 1938 reaches the edge of the flat roof. Keep
// the original survey intact and split just that street edge for the mesh.
const recess:P[]=[[-42.86,20.267],[-43.29,15.58],[-38.48,15.15],[-38.07,19.858]];
export function norteCourt(h:House):House {
  // LO-175361. The roof coordinates refer to the unrotated first vertex.
  const lot=lots.get(h.seed);
  // The yard before its end and the lane along it lie as bellYard.ts lays them (laser of 2024), not as the coarse land has them.
  if(isBellRange(h,2026) && onFloor(h,88.72)) return {...h,land:[[1.05,1.05,1.07,1.1],Array.from({length:34},(_,i)=>+(1.2+4.5*i/33).toFixed(2)),h.land?.[2] ?? 4.2,h.land?.[3] ?? .6]};
  if(h.seed===1751600970 && onFloor(h,74.43) && !h.front && h.lidar?.eaves===85.7 &&
      h.lidar.ridge===87.9 && !h.lidar.planes && !h.lidar.compound && !h.lidar.parts &&
      JSON.stringify(h.outline)==='[[-73.6,69.1],[-75.4,48.3],[-85,48],[-82.9,79.1],[-74.6,78]]')
    return {...h,lidar:{...h.lidar,compound:{
      slopes:[[.493,-.0301,90.6469],[-.4726,.0292,85.0377],[-.0493,-.4664,89.8792],[.0586,.5183,97.3864]],
      groups:[[0,1,2,3]],panels:[{kind:'skylight',corner:[-81.74,48.79],across:[.58,-.06],up:[-.07,-.54]}]
    }}};
  if (lot && onFloor(h,lot[1]) && h.floors===lot[2] && !h.front && !h.streetWalls &&
      !h.courts && !h.towers && JSON.stringify(h.outline)===JSON.stringify(lot[3])) {
    if(lot[0]===3137 && h.lidar?.eaves===80.65 && h.lidar.ridge===82.58 &&
        h.lidar.planes?.length===3 && !h.lidar.compound && !h.lidar.parts) {
      const {planes,...lidar}=h.lidar;
      return {...h,lidar:{...lidar,compound:{slopes:planes,groups:[[0,1,2]],
        panels:[{kind:'skylight',corner:[-62.1,38.44],across:[.59,-.02],up:[-.03,-.64]}]}}};
    }
    if (lot[0]===1090 && h.lidar?.eaves===90.9 && h.lidar.ridge===93.7 &&
        !h.lidar.planes && !h.lidar.compound && !h.lidar.parts) {
      const stack=(x:number,z:number,y:number)=>({chimney:true,plane:[0,0,y] as const,
        ring:[[x-.26,z+.44],[x+.26,z+.44],[x+.26,z-.44],[x-.26,z-.44]] as P[]});
      return {...h,lidar:{...h.lidar,compound:{
        slopes:[[-.5833,.0965,96.8515],[.5244,-.0094,90.3956],[-.0229,-.5884,100.3819],
          [-.0165,.5862,94.8081],[.5457,.129,90.4383],[.0349,.6046,84.424]],
        groups:[[0,1,2,3,4],[1,2,5]],
        caps:[stack(-70.9,64.42,92.88),stack(-59.49,67.62,92.59),stack(-63.55,46.84,92.49)],
        panels:[{kind:'skylight',corner:[-67.26,48.1],across:[1.18,.03],up:[.02,-.91]}]
      }}};
    }
    if (lot[0]===4970 && h.lidar?.eaves===81.9 && h.lidar.ridge===83.8 &&
        !h.lidar.parts && !h.lidar.planes && !h.lidar.compound && !h.lidar.parapets)
      return {...h,lidar:{eaves:81.1,ridge:84.05,planes:[[-.00274,.35517,81.24537]]}};
    if (!h.lidar) switch (lot[0]) {
      // The short upper street elevation wraps around an open court.
      // Two intersecting ridges meet the lower, narrow entrance wing.
      case 3420: return {...h,lidar:{eaves:78.95,ridge:81.4,compound:{
        slopes:[[-.38674,-.10537,75.8385],[.38135,.01645,85.90866],
          [-.11739,.42817,75.63676],[.04,-.225,83.52],[.48,0,86.79],
          [-.1,0,78.95]],
        groups:[[0,1],[2,3,4],[5]],
      }}};
      case 7651: return {...h,lidar:{eaves:88.04,ridge:90.21,
        planes:[[-.35494,.08845,88.13475],[.38768,-.10291,91.97528]]}};
      case 7900: return {...h,lidar:{eaves:77.75,ridge:78.75,planes:[[-.04033,-.25428,77.76836]]}};
      case 8057: return {...h,lidar:{eaves:82.46,ridge:84.32,planes:[[-.40416,.11427,83.91745]]}};
      case 8399: return {...h,floors:3,lidar:{eaves:83.7,ridge:84.5,planes:[[.00207,-.23563,83.72744]]}};
    }
  }
  if (h.seed!==1932698669 || !onFloor(h,75.05) || h.floors!==3 ||
      h.lidar?.eaves!==84.6 || h.lidar.ridge!==84.6 || h.lidar.parts || h.lidar.planes ||
      h.lidar.compound || h.front || h.streetWalls || h.courts || h.towers ||
      !h.outline || !h.land || h.land.length!==6 ||
      JSON.stringify(h.outline)!==JSON.stringify(lots.get(h.seed)![3])) return h;
  return {...h,outline:[...h.outline,...recess],open:[5,9],
    land:[...h.land.slice(0,5),[-3.1,-2.9,-2.6],-2.4,.34,.34,[-1.2,-.7]]};
}

// Long range behind Norte. The seven flat decks step up independently of
// the rising ground. The east end abuts the taller Melos stair wing.
function decks(ring:P[],look:Look) {
  const [a,b,c,d]=ring, span=Math.hypot(c[0]-b[0],c[1]-b[1]);
  const cuts=[0,10.2,23.7,34.8,46,57.4,66.1,span];
  const point=(p:P,q:P,t:number):P=>[p[0]+(q[0]-p[0])*t/span,p[1]+(q[1]-p[1])*t/span];
  return [93.33,93.78,94.23,94.67,95.12,95.57,96.02].map((cap,k)=>{
    const start=cuts[k],end=cuts[k+1],height=cap-88.72;
    // The lower part stands under the yard at 89.8 m. Its end has a door and two windows with bars, and the wall on the lane is blank
    // but for a door 20.5 m along (Street View, June 2020, ticket 1428).
    const low=k===0 ? 1.08 : k===1 ? 2.28 : height-2.25, seen=k<2 ? {wall:'white',low:'white',band:'limeSand',wide:.18} : {};
    const style:Look={...look,...seen,roof:{...look.roof,form:'flat',over:0,tile:'tile'},
      jetty:0,chimneys:0,dormer:false,parapet:false,belts:undefined,
      floors:[low,height-low],
      holes(s,i,l) {
        if (s.edge===0 && k===0) return i ? [
          {u:1.9-l/2,half:.48,y0:.16,y1:2.72,pane:'door',transom:false,surveyedEntry:true,colour:'timberDark'},
          ...[4.15,6.35].map((u):Hole=>({u:u-l/2,half:.49,y0:1.44,y1:2.72,pane:'casement',grille:'bars'}))] : [];
        if (s.edge!==1) return [];
        if (k<2) return k && i ? [{u:20.5-(start+end)/2,half:.55,y0:.02,y1:1.95,pane:'door',transom:false,surveyedEntry:true,colour:'timberDark'}] : [];
        return look.holes(s,i,span).map(o=>({...o,u:o.u+span/2-(start+end)/2+(k===6 ? .66 : 0)}))
          .filter(o=>Math.abs(o.u)+o.half+.14<l/2);
      }};
    return {ring:[point(a,d,start),point(b,c,start),point(b,c,end),point(a,d,end)],look:style};
  });
}

function bays(l:number) {
  const win=(t:number,half=.46,y0=.8,y1=2.12):Hole=>({
    u:(t-.5)*l, half,y0,y1,pane:'casement', // glazed to the sill on the photographs of 2006
  });
  const door=(t:number,half=.52):Hole=>({...win(t,half,0,2.2),pane:'door',transom:true,surveyedEntry:true});
  const slit=(t:number):Hole=>win(t,.14,1.34,1.82);
  const row=(n:number)=>Array.from({length:n},(_,i)=>win((i+.5)/n));
  const pair=():Hole[]=>[
    {...win(.26,.51,.04,2.17),balcony:'iron',rail:[-l*.46,l*.46]},
    win(.74,.51,.04,2.17),
  ];
  return {win,door,slit,row,pair};
}

// Borges 2–6 and Norte 7 share a corner. The two-bay part drops one
// storey towards the west. Both roof volumes follow the original boundary.
function corner(ring:P[],look:Look) {
  const [a,b,c,d,e,f]=ring;
  const split:P=[a[0]+(b[0]-a[0])*.335,a[1]+(b[1]-a[1])*.335];
  const low:Look={...look,floors:[3.59,3.04],roof:{...look.roof,form:'hip',rise:1.28,over:.12},
    holes(s,i,l) {
      const {win,door,pair}=bays(l);
      if (s.edge===1) return i ? pair().map(o=>o.rail ? {...o,rail:[-l*.46,l*.38] as const} : o) : [{...door(.47,1.32),hood:true}];
      if (s.edge!==0) return [];
      return [.25,.75].map(x=>({...(i ? win(x) : door(x,.65)),hood:!!i}));
    }};
  const high:Look={...look,floors:[3.63,2.46,2.45],roof:{...look.roof,form:'hip',rise:1.68,over:.12},
    holes(s,i,l) {
      if (s.edge!==0) return [];
      const {win,door}=bays(l);
      return [{...(i ? win(.5) : door(.5)),hood:!!i}];
    }};
  return [{ring:[split,b,c,d],look:low},{ring:[a,split,d,e,f],look:high}];
}

function front(no:number,k:number,i:number,l:number):Hole[] | undefined {
  const {win,door,slit,row,pair}=bays(l);
  if (no===1090 && k===1) {
    // Norte 21–23. The two street entrances are at different levels.
    if (!i) return [door(.095),...[.26,.42,.58].map((t,j)=>
      ({...win(t,.44,5.06+j*.38,6.58),grille:'grid' as const})),door(.91)];
    if (i===1) return row(6).slice(0,5);
    return row(6);
  }
  if (k!==0) return;
  switch (no) {
    case 7289: return [.25,.75].map(x=>({...(i ? win(x,.39) : door(x,.44)),hood:true}));
    case 5143: return i ? row(3) : [win(.17),door(.5),door(.83)].map(o=>({...o,hood:true}));
    case 4970: return i ? row(4).map(o=>({...o,apron:'stone'})) :
      [door(.125),win(.375,.46,1.14),win(.625),door(.875)];
    case 5505: return i ? row(3) : [win(.17),win(.5),door(.83)];
    case 3137: return !i ? [{...door(.2,.7),rise:.18,hood:true,colour:'doorRed',y1:2.39},
      {...door(.55,.65),hood:true,colour:'doorRed',y1:2.52,roundFanlights:true},win(.85)] : i===1 ? row(2) : pair();
    case 1090:
      if (!i) return [door(.07),slit(.19),door(.31),win(.45,.46,1.32,2.64),door(.59),{...slit(.73),y0:2.33,y1:2.82},win(.88,.46,2.72,3.45)];
      if (i===1) return [win(.1),slit(.3),win(.5),win(.7)];
      return row(5).map((o,j)=>i===2 && j>0 && j<4 ? {...o,y0:.04,balcony:'iron'} : o);
    case 5840: return !i ? [door(.17),{...win(.5),grille:'grid'},door(.83)] : row(i===1 ? 2 : 3);
    case 5019: return i ? row(4) : [slit(.07),win(.23),door(.44),win(.65),win(.86,.46,1.23,2.33)];
  }
}

const paint = new Map([
  [7289,'limeCream'], [5143,'limeOld'], [4970,'white'],
  [5825,'yellow'], [5505,'white'], [3137,'blue'], [1090,'limeCream'], [5840,'limeOld'], [5019,'white'],
]);

export function norte(h:House,look:Look):Look {
  const top=h.front?.profile?.eaves;
  if(h.seed===1119010070 && top===89.85) {
    // Ginja 2023, plate I. The entry at 27 begins above the garage sill.
    return {...look,floors:[3.78,2.38,2.36,top-h.floor-8.52],holes(s,i,l) {
      if(s.edge!==0)return look.holes(s,i,l);
      const {door,win}=bays(l);
      if(!i)return [
        {...door(.193,1.22),y1:2.33,colour:'doorRed',blind:true,transom:false},
        {...win(.556,.49,.79,1.98),transom:false,grid:[2,3]},
        {...door(.857,.52),y0:1.04,y1:3.47,raisedEntry:true,transom:false,fanlight:true,colour:'doorRed'}
      ];
      return (i===1?[.136,.536]:[.136,.536,.875]).map(t=>({
        ...win(t,i===3?.38:.5,i===3?.23:.36,i===3?1.08:1.84),transom:false,
        grid:[2,i===3?2:3] as const,rise:i===3?.13:0
      }));
    }};
  }
  if(h.seed===1525291817 && top===83.5) {
    // Borges Carneiro 24-26, CMC card p. 9. The front bends between the two
    // doors. Three low storeys end at the tiled lip (LiDAR 82.3 m) and the
    // fourth stands back behind it, so only its low lights show above.
    const attic=top-h.floor-6.9;
    return {...look,floors:[2.3,2.3,2.3,attic],holes(s,i,l) {
      if(s.edge!==0 && s.edge!==1)return look.holes(s,i,l);
      const {door,win}=bays(l),bend=s.edge===1;
      if(!i)return bend ? [{...door(.33,.46),y1:1.98,rise:.16,transom:false,colour:'timberDark'}] :
        [{...win(.27,.3,.86,1.72),transom:false,pane:'sash'},{...door(.7,.5),y1:2.02,transom:false,glazed:true,colour:'timberDark'}];
      if(i===3)return [{...win(bend ? .64 : .3,.4,.17,attic-.2),transom:false,pane:'sash',frame:'timberDark'}];
      return [{...win(bend ? .36 : .22,.42,.62,1.8),transom:false,apron:'stone'}];
    }};
  }
  if(h.seed===270997285 && top===92.45)
    return {...look,holes(s,i,l) {
      if(s.edge!==0 || i)return look.holes(s,i,l);
      const {door,win,slit}=bays(l);
      return [slit(.07),win(.23),{...door(.44),transom:false,fanlight:true,y1:2.59},win(.65),
        {...win(.86,.46,1.41,2.7),apron:'stone'}];
    }};
  if(h.seed===460232341 && top===88.65) {
    // No. 37 turns onto the lower pavement. Its wide gate has its own sill.
    const side=look.opposite;
    return {...look, floors:[2.15,top-h.floor-2.15],second:s=>s.edge===3 || !!look.second?.(s),
      opposite(s) {
        if(s.edge!==3)return side?.(s)??{look,offset:0};
        const offset=82.51-h.floor;
        return {offset,look:{...look,opposite:undefined,second:undefined,floors:[3.25,top-85.76],
          holes(_s,i,l){
            const {door,win}=bays(l);
            return i ? [{...win(.5,.66,.68,1.95),transom:false,grid:[2,1]}] :
              [{...door(.5,1.24),transom:false,fanlight:true,y1:2.68,colour:'doorRed'}];
          }}};
      },
      holes(s,i,l) {
        return look.holes(s,i,l).map(o=>i ? {...o,y0:.29,y1:1.31,half:.5} : o);
      }};
  }
  if(h.seed===1775165544 && top===90.78)
    return {...look,holes(s,i,l) {
      const row=look.holes(s,i,l);
      return s.edge===2 && i===1 ? row.map(o=>({...o,y0:.36,y1:1.4})) : row;
    }};
  // The return of Travessa 2 has a half-storey above four glazed doors.
  // Keep the sill line under both central iron guards on the upper pavement.
  if(h.seed===546771624 && h.front?.profile?.eaves===97.18 && look.opposite) {
    const side=look.opposite;
    return {...look,holes(s,i,l) {
      const row=look.holes(s,i,l);
      if(s.edge===3 && i>0)return row.map(o=>o.u>0 ?
        {...o,u:.20,...(i===1 ? {y0:2.16,y1:3.34} : {})} : o);
      return row;
    },opposite(s) {
      const elevation=side(s);
      if(s.edge!==1)return elevation;
      const {offset,look:wall}=elevation;
      const available=97.18-h.floor-offset;
      const upper=(available-4.91)/3;
      return {offset,look:{...wall,floors:[3.35,1.56,upper,upper,upper],
        holes(w,i,l) {
          return wall.holes(w,i,l).map(o=>i===0 ?
            {...o,y1:2.99,surveyedEntry:true,fanlight:false,glazed:true,grid:[4,5] as const} : i===1 ?
            {...o,y0:.32,y1:1.26,half:.61} : {...o,y1:upper-.48});
        }}};
    }};
  }
  if(h.seed===302491255 && h.front?.profile?.eaves===92.96)
    return {...look,holes(s,i,l) {
      const row=look.holes(s,i,l);
      return s.edge===0 && i===2 ? row.map(o=>o.u>-.2*l ? {...o,u:-.217*l} : o) : row;
    }};
  if(h.seed===1400877610 && h.front?.profile?.eaves===86.25) {
    const high=86.25-h.floor-3.42;
    return {...look,floors:[3.42,high],holes(s,i,l) {
      return look.holes(s,i,l).map(o=>i ?
        {...o,y0:.25,y1:high-.3,half:.81} : {...o,half:1.22,rise:.29,y1:2.9});
    }};
  }
  const lot=lots.get(h.seed);
  if (!lot || !h.outline || h.front || h.streetWalls || h.courts || h.towers || h.lidar?.parts) return look;
  const [no,base,count,originalRing]=lot;
  const ring=no===1938 && h.outline.length===10 ? [...originalRing,...recess] : originalRing;
  const expected=no===8399 && h.lidar?.eaves===83.7 ? 3 : count;
  if (!onFloor(h,base) || h.floors!==expected || h.outline.length!==ring.length ||
      h.outline.some(([x,z],i)=>x!==ring[i][0] || z!==ring[i][1])) return look;

  if (no===397 && !h.lidar) return {...look,splitVolumes:decks};
  const wall=paint.get(no);
  const result:Look={...look,holes(s,i,l) {
    const k=s.edge;
    if (wall && k!=null) {
      const observed=front(no,k,i,l);
      if (observed) return observed;
    }
    if (no===1938 && k!=null && k>=6 && k<=8) return [];
    const original=look.holes(s,i,l);
    if (no===1938 && k===4 || no===3336 && (k===4 || k===6)) return [];
    if (no===3420) {
      if (h.lidar?.eaves===78.95) {
        if (k===0) return original.map(o=>({...o,u:o.u>3 ? o.u-.84 : o.u,
          y0:Math.min(o.y0,.68),y1:1.93}));
        return k===2 || k===5 || k===6 || k===7 ? [] :
          original.map(o=>({...o,y0:.68,y1:1.93}));
      }
      if (k===0 && i<2) return original.map(o=>o.u>3 ? {...o,u:o.u-.84} : o);
      if (k===2 || k===6 || (k===5 || k===7) && i<2) return [];
    }
    if (k===2) {
      if ([7651,8057,1090,3137,6607].includes(no)) return [];
      if (no===4970 && (i<2 || h.lidar?.eaves===81.1)) return original.filter(o=>o.u>-2);
      // The measured eaves of 7651 are above the whole of this return.
      if (no===5249) return [];
      if (no===5800 && i===1) return original.map(o=>o.u<0 ? {...o,u:o.u+.85} : o);
      // The centre of this short edge lies inside the return of 5143.
      if (no===8399 && h.lidar?.eaves===83.7) return [];
      if (no===3443) return original.filter(o=>o.u<4 && (i>0 || o.u<-2 || o.u>0));
      if (no===5228 && i<3) return [];
    }
    if (k===4 && no===1090) return original.map(o=>i<2 && o.u>6 ? {...o,u:o.u-1.29} :
      i===4 && o.u< -6 ? {...o,y1:1.69} : o);
    if (k===4 && no===3137) return original.filter(o=>Math.abs(o.u)>1);
    if (k===0 && no===1972) return i ? [] : original.filter(o=>o.u<-6);
    if (k===0 && no===5228 && i===1) return original.filter(o=>o.u>-5);
    return original;
  }};
  if (no===3420 && h.lidar?.eaves===78.95) result.floors=[2.19];
  if (no===7651 && h.lidar?.eaves===88.04) result.floors=[3.78,3.35,3.3];
  if (!wall) return result;
  Object.assign(result,{wall,low:undefined,band:'stone',base:['stoneOld',.42],frame:'white',
    wide:.095,seenDoors:'pavement',generatedWindows:false,jetty:0,setback:false});
  if (no===7289 && !h.lidar) {
    result.floors=[2.6,2.46,2.46];
    result.roof={...look.roof,form:'eaves',rise:1.04,tile:'tile'};
    result.dormer=false;
  }
  if (no===4970 && h.lidar?.eaves===81.9) result.floors=[3.09,2.68,2.68];
  if (no===4970 && h.lidar?.eaves===81.1) result.floors=[2.71,2.47,2.47];
  if (no===5825 && h.lidar?.ridge===79.6) result.splitVolumes=corner;
  if (no===5505 && h.lidar?.eaves===80.1) result.floors=[2.92,2.53,2.53,2.53];
  if (no===1090 && h.lidar?.ridge===93.7 && h.lidar.eaves===90.9 && !h.lidar.planes &&
      (!h.lidar.compound || h.lidar.compound.slopes[0][2]===96.8515)) {
    // The street rises through the first two levels. Draw its lower
    // openings in a single wall band, so neither door crosses a slab.
    result.second=s=>s.edge===1;
    result.opposite=()=>({offset:0,look:{...result,second:undefined,opposite:undefined,
      fixedReturnEntries:true, floors:[7.48,2.87,3.1,3.1]}});
    result.floors=[3.86,3.32,3.17,3.1,3.1];
    result.dormer=false;
    result.roof={...look.roof,form:'hip',tile:'tile'};
    result.dormerRows=[
      {edge:0,centres:[-7.4,-3.6,.4],inset:.52,back:3.72,cap:92.68},
      {edge:4,centres:[-8,-4,0],inset:.62,back:3.62,cap:92.68},
      {edge:1,centres:[-2.95,2.92],inset:.63,back:3.43,cap:92.57},
    ];
  }
  return result;
}
