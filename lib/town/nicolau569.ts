import type { House, P, RoofPlane } from './city.ts';
import { plan } from './surveyKit.ts';

// Rua Nicolau Chanterenne, the third part: 30 houses, 2026. Roofs off the laser of 2024 and the aerial photo of 2025, fronts off the Street View of September 2026.
// The north side stands on a slope: the street is at the third or fourth storey from below, short bridges lead to the doors.
// See dossiers/today/rua-nicolau-chanterenne/nicolau-569.md. Metres along a wall from its left end and into the plot, heights over the floor of the map.

type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
type Cap=NonNullable<Compound['caps']>[number];
type Plan=ReturnType<typeof plan>;
const untouched=(h:House)=>!h.front && !h.lidar?.compound && !h.lidar?.parts;
/** A building whose floor the map had put at the street and not at its lowest storey. */
const moved=(h:House,floor:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+h.floor-floor)*100)/100;
  return {...h,floor,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};
const roof=(h:House,eaves:number,ridge:number,compound:Compound):House=>({...h,lidar:{eaves,ridge,compound}});
/** A plane so steep that it stands for a wall between two levels of the roof. */
const STEEP=40;
const flat=(h:House,y:number,finish?:Compound['finish'],caps?:Cap[]):House=>roof(h,y,y,{...(finish && {finish}),slopes:[[0,0,y]],groups:[[0]],...(caps && {caps})});

/** By how much the lowest floor lies under the floor of the map, and how many storeys stand on it. */
export const LOWER569:Readonly<Record<number,number>>={1181230631:6.25,713158503:6.4,386257218:6.4,1019539964:4.95,1313666771:5.05,1744300610:4,1318556681:3.65,1892398386:1.5};
const STOREYS:Readonly<Record<number,number>>={1181230631:7,713158503:7,386257218:7,1282924939:4,1331334191:1,1092425171:2,1773207766:2,1173740035:2};

/** A new plan under the same roof: the slopes are written from the first corner, which may have moved. */
const rebased=(h:House,outline:P[]):House=>{
  const r=h.outline!,[x,z]=[outline[0][0]-r[0][0],outline[0][1]-r[0][1]],c=h.lidar?.compound;
  return {...h,outline,...(c && {lidar:{...h.lidar!,compound:{...c,slopes:c.slopes.map(([a,b,y])=>[a,b,y+a*x+b*z] as RoofPlane)}}})};
};
/** One wall moved in or out: where laser and pictures show it beside the line of the map. */
const shifted=(h:House,e:number,by:number):House=>{
  const r=h.outline!,n=r.length,f=plan(r,e),[a,b]=[f.at(0,by),f.at(f.l,by)];
  return rebased(h,r.map((p,i)=>i===e ? a : i===(e+1)%n ? b : p));
};
/** How far a wall stands behind the line of the map: 7278 and 4213 along the street, the lower front of 1724 under its roof. */
const INSET:Readonly<Record<number,readonly [edge:number,by:number]>>={1892398386:[0,1.3],1138223737:[0,1.05],1938617737:[6,1.2]};
/** 972: to the street and to the yard the corners stand back behind the middle, which the map leaves out. The walls come in the same order, three for each of the two sides. */
const BACK=.7, WIDE=2.5;
export const cutCorners=(h:House):House=>{
  const r=h.outline!;if(r.length!==4) return h;const land=h.land;
  const side=(k:number):P[]=>{ const f=plan(r,k);return [f.at(0,BACK),f.at(WIDE,BACK),f.at(WIDE,0),f.at(f.l-WIDE,0),f.at(f.l-WIDE,BACK),f.at(f.l,BACK)]; };
  const five=<T,>(v:T)=>[v,v,v,v,v];
  return {...rebased(h,[...side(0),...side(2)]),...(land && {land:[...five(land[0]),land[1],...five(land[2]),land[3]]})};
};

export const nicolau569House=(h:House):House=>{
  // 1724 had its slopes from the laser before: only the stack is new.
  const was=h.lidar?.compound;
  if(h.seed===1938617737 && was && !was.caps && h.outline && !h.front) {
    const f=plan(h.outline),y=h.floor;
    return shifted({...h,lidar:{...h.lidar!,compound:{...was,caps:[{ring:f.box(11.55,12.35,4.5,5.4),plane:[0,0,y+12],chimney:true}]}}},...INSET[h.seed]);
  }
  const r=h.outline; if(!r || !untouched(h)) return h;
  const made=roofed(h,r);if(made===h) return h;if(h.seed===254917830) return cutCorners(made);
  const own=INSET[h.seed] ? shifted(made,...INSET[h.seed]) : made;return moved(own,own.floor-(LOWER569[h.seed] ?? 0),STOREYS[h.seed] ?? own.floors);
};
const roofed=(h:House,r:P[]):House=>{
  const f=plan(r), from=(k:number)=>plan(r,k), y=h.floor;
  const stack=(u:number,v:number,top:number,a=.35,b=.35,g:Plan=f):Cap=>({ring:g.box(u-a,u+a,v-b,v+b),plane:[0,0,y+top],chimney:true});
  const deck=(s0:number,s1:number,d0:number,d1:number,top:number,finish:Cap['finish']='slate',g:Plan=f):Cap=>({ring:g.box(s0,s1,d0,d1),plane:[0,0,y+top],finish});
  const light=(u:number,v:number,w=.55,l=.8,g:Plan=f)=>{ const a=g.at(u-w/2,v),b=g.at(u+w/2,v),e=g.at(u-w/2,v+l);return {kind:'skylight' as const,corner:a,across:[b[0]-a[0],b[1]-a[1]] as P,up:[e[0]-a[0],e[1]-a[1]] as P}; };
  /** Four slopes over a long house: front, right end, back, left end, each its height at the wall and its rise. */
  const hipped=(front:[number,number],right:[number,number],back:[number,number],left:[number,number],ridge:number,more:Partial<Compound>={})=>
    roof(h,y+front[0],y+ridge,{slopes:[f.pitch(y+front[0],front[1]),from(1).pitch(y+right[0],right[1]),from(2).pitch(y+back[0],back[1]),from(3).pitch(y+left[0],left[1])],groups:[[0,1,2,3]],...more});
  switch(h.seed) {
    // ---- north side, from the east
    // 1292 and 1388. One long gabled roof over two stairs, white copings at its ends; stacks on the back slope, a glazed light over the stairs of 1292.
    case 1313666771: {
      const back=from(4);
      return roof(h,y+13.22,y+15.7,{slopes:[f.pitch(y+13.22,.41),back.pitch(y+12.65,.4)],groups:[[0,1]],
        caps:[deck(7.1,9.5,3,6,15.35,'white'),deck(7.35,9.25,3.25,5.75,15.45,'glassRoof'),stack(14.5,7,17.6,.8,.35),stack(9.2,8,16.3,1,.35),stack(8,10,16.1,.6,.3)]});
    }
    case 1019539964: {
      const back=from(2);
      return roof(h,y+13.79,y+16.5,{slopes:[f.pitch(y+13.79,.42),back.pitch(y+13.12,.46)],groups:[[0,1]],
        caps:[deck(2.2,8.8,8.6,9.2,16,'slate'),stack(12.5,9.2,16.8,.9,.35),stack(12.2,10.8,16.3,.9,.3)],panels:[light(2.2,3.2,.5,.6),light(4.9,3.2,.5,.6),light(7.6,3.2,.5,.6)]});
    }
    // 1549. The long shed in the yard behind them, one slope up to the north.
    case 1575774675: return roof(h,y+4.5,y+6.05,{slopes:[f.pitch(y+4.5,.202)],groups:[[0]]});
    // 534, 544, 549. Hipped, four stacks on the back slope, small lights on the front one.
    case 1181230631:
      return hipped([14.94,.53],[14.62,.52],[14.5,.54],[15.07,.5],17.9,{caps:[[8.6,8],[12.2,8.1],[27.6,8.1],[31.1,8.2]].map(([u,v])=>stack(u,v,18,.75,.35)),panels:[light(6.3,3.3,.5,.6),light(8.9,3.3,.5,.6)]});
    case 713158503:
      return hipped([15.28,.46],[14.95,.48],[14.99,.48],[15.5,.4],17.93,{caps:[[9.3,8.6],[27.6,8.6]].map(([u,v])=>stack(u,v,18,1.1,.35)),panels:[light(2.3,4,.5,.6),light(9.6,2.9,.5,.6),light(12.7,2.9,.5,.6),light(16,2.9,.5,.6)]});
    case 386257218:
      return hipped([15.12,.45],[14.5,.44],[14.61,.46],[15.04,.41],17.55,{caps:[stack(8,8.7,17.8,1.1,.35),stack(11.2,8.6,17.8,.9,.35),stack(29.9,8.6,17.8,1.1,.35)],
        // Solar panels in two rows at the west end.
        panels:[...[2.3,3.35,4.4,5.45,6.5].map(u=>light(u,1,1,1.6)),...[5.9,6.95].map(u=>light(u,2.8,1,1.6))]});
    // 2156 and 2060. One roof round the bend of the street, hipped at both ends.
    case 1744300610: {
      const back=from(6),end=from(1);
      return roof(h,y+14.8,y+17.3,{slopes:[f.pitch(y+14.8,.45),end.pitch(y+14.6,.4),back.pitch(y+14.26,.458)],groups:[[0,1,2]],caps:[stack(5.5,7.4,18,.6,.35)]});
    }
    case 1389174517: {
      const street=from(2),end=from(1);
      return roof(h,y+19.51,y+22.1,{slopes:[street.pitch(y+19.51,.435),end.pitch(y+19.8,.379),f.pitch(y+19.48,.405)],groups:[[0,1,2]]});
    }
    // 7416. A small flat house between two blocks, one storey under the garden.
    case 1773207766: return flat(h,y+6.1,'gravel');
    // 7278 and 5073. Under one dark sheet down to the yard: flat by the street, behind it one slope, a white coping on the wall to the neighbour.
    case 1892398386: return flat(h,y+2.45,'slate');
    case 1294733719: {
      const west=from(1);
      return roof(h,y+5.19,y+6.25,{finish:'slate',slopes:[west.pitch(y+5.19,.187)],groups:[[0]],caps:[{ring:f.box(.05,5.4,.05,1.6),plane:f.pitch(y+5.95,0,-.187),finish:'tile'}]});
    }
    // 1099. Two slopes of red sheet that fall towards one another; the valley runs along the house.
    case 1318556681:
      return roof(h,y+12.28,y+12.35,{finish:'red',slopes:[f.pitch(y+12.28,-.08),f.pitch(y+10.57,.105)],groups:[[0],[1]],caps:[stack(11.5,8.5,12.9,.4,.8),stack(7.9,3.9,12.5,.25,.25),stack(10.4,3.5,12.5,.25,.25)]});
    // 960. Long flat stores over the yard, lower step by step to the east, pale strips of old sheet across.
    case 1333928201: {
      const strips=([[3.6,6.2,3.27],[13.2,15.2,3.27],[19.6,20.9,2.72],[30.1,32.4,2.72]] as const).map(([a,b,t])=>deck(a,b,.3,6.7,t,'white'));
      return roof(h,y+3.25,y+3.25,{finish:'slate',slopes:[[0,0,y+2.45],[0,0,y+2.7],f.pitch(y+2.7+STEEP*33,0,-STEEP),[0,0,y+3.25],f.pitch(y+3.25+STEEP*19,0,-STEEP)],groups:[[0],[1,2],[3,4]],caps:strips});
    }
    // 3739. Four garages down the drive, each roof a step under the one before.
    case 1924158944: {
      const g=from(1),until=(t:number,u:number)=>g.pitch(y+t+STEEP*u,0,-STEEP);
      return roof(h,y+2.35,y+2.35,{finish:'gravel',slopes:[[0,0,y+.95],[0,0,y+1.5],until(1.5,9),[0,0,y+1.9],until(1.9,6),[0,0,y+2.35],until(2.35,3)],groups:[[0],[1,2],[3,4],[5,6]]});
    }
    // 972. Four slopes to one point; the corners to the street stand back under lower eaves of their own.
    case 254917830:
      return roof(h,y+11.4,y+14.3,{slopes:[f.pitch(y+11.35,.33),from(1).pitch(y+11.1,.37),from(2).pitch(y+10.4,.42),from(3).pitch(y+11.35,.36)],groups:[[0,1,2,3]],caps:[stack(8.3,14.4,14.5,.75,.9)]});
    // 4492. Two slopes with the ridge across the house, a lower lean-to at its left end.
    case 1586802887:
      return roof(h,y+6.5,y+8.5,{slopes:[f.pitch(y+6.47,0,.267),f.pitch(y+10.4,0,-.255),f.pitch(y+5.1,0,.3),f.pitch(y+6.1-STEEP*3.6,0,STEEP)],groups:[[0,1,3],[2,1]],caps:[stack(3.6,7,9.4,.35,.35)]});
    // 6802, 6531. Flat stores.
    case 225976714: return flat(h,y+3.6,'gravel');
    case 126532076: return flat(h,y+3.5,'slate');
    // 5644. Two slopes, the ridge along the lane.
    case 1173740035: return roof(h,y+5.3,y+6.9,{slopes:[f.pitch(y+5.37,.44),from(2).pitch(y+5,.42)],groups:[[0,1]]});
    // 3926. Hipped.
    case 951490756: return hipped([8.95,.55],[8.8,.55],[9.3,.47],[9.35,.5],11.8,{caps:[stack(5,1,12.4,.45,.35)]});

    // ---- south side, from the east
    // 7733. A garden house with six slopes.
    case 1761403562: return roof(h,y+2.2,y+3.6,{slopes:r.map((_,k)=>from(k).pitch(y+2.2,.55)),groups:[r.map((_,k)=>k)]});
    // 5879. One slope.
    case 1662418973: return roof(h,y+2.1,y+2.63,{slopes:[f.pitch(y+2.63,-.17)],groups:[[0]]});
    // 7587. One slow slope along the house.
    case 1092425171: return roof(h,y+6.25,y+7.6,{slopes:[f.pitch(y+6.22,.06,.21)],groups:[[0]]});
    // 1045. Hipped; over the balconies of the back a flat slab.
    case 2048630514: {
      const back=from(4),west=from(1),east=from(7);
      return roof(h,y+11,y+14,{slopes:[f.pitch(y+11,.47),west.pitch(y+11.45,.437),east.pitch(y+10.82,.466),back.pitch(y+10.13,.478),f.pitch(y+11.3+STEEP*13.25,-STEEP),[0,0,y+10.7]],groups:[[0,1,2,3,4],[5]],caps:[stack(4.5,12.9,13.1,.75,.35),stack(17.5,12.9,13,.4,.35)]});
    }
    // 1169. Gabled; three stacks.
    case 1282924939:
      return roof(h,y+12.37,y+14.75,{slopes:[f.pitch(y+12.37,.35),from(2).pitch(y+12.3,.355)],groups:[[0,1]],caps:[stack(4.2,12.6,15.1,1.1,.35),stack(11.5,10.4,15.4,.8,.35),stack(17,12.8,15.2,.5,.35)]});
    // 3450. A row of garages behind them, the west half under a slope.
    case 1807563007: return roof(h,y+1.3,y+2.6,{finish:'gravel',slopes:[[0,0,y+1.3],f.pitch(y+1.44,.207),f.pitch(y+1.4-STEEP*11.7,0,STEEP)],groups:[[0],[1,2]]});
    // 4213. Garages on the street under a terrace laid with orange tiles.
    case 1138223737: return roof(h,y+2.3,y+2.3,{finish:'gravel',slopes:[[0,0,y+2.3]],groups:[[0]]});
    // 1239. A bent house of three pieces under one hipped roof; the middle piece with the stairs goes up into a gable of its own.
    case 767279103: {
      const at=(e:number,up:number,by:number)=>from(e).pitch(y+up,by);
      // `from` counts inwards as towards the middle of the plan: for two returns of the bays that is outwards, hence the minus.
      // Two wings bent round the square: the back slopes go on from one to the other, two bays at the back have hips of their own.
      return roof(h,y+11.25,y+13.6,{slopes:[at(0,11.2,.45),at(1,11.5,.42),at(3,11.5,.436),at(4,11.8,.3),at(5,11.1,.45),at(9,10.3,.47),at(10,10.35,.45),at(14,11.1,.45),at(6,11.2,.5),at(7,11.2,.42),at(8,11.2,-.5),at(11,11.2,-.5),at(12,11.1,.45),at(13,11.1,.5)],
        groups:[[0,1,7,5,6],[2,3,4,5,6,7],[8,9,10,2],[11,12,13,1]],caps:[stack(12.3,4,14.8,.4,.5,from(5)),stack(3.5,8,14.4,.3,.5,from(5))]});
    }
    // 6631. A narrow flat store in the yard.
    case 1331334191: return flat(h,y+2.05,'gravel');
  }
  return h;
};
export const nicolau569Seeds=[1313666771,1019539964,1575774675,1181230631,1092425171,713158503,1662418973,1761403562,1773207766,386257218,2048630514,1744300610,1389174517,1807563007,1282924939,1892398386,1294733719,1318556681,1333928201,1331334191,1138223737,1924158944,1586802887,767279103,225976714,126532076,1173740035,254917830,951490756,1938617737] as const;
