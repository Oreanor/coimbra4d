import type { House, P, RoofPlane } from './city.ts';
import { plan } from './surveyKit.ts';

// Rua Diogo Castilho and the houses of Rua Marcos Pires beside it: 30 houses, 2026. Roofs off the laser of 2024 and the aerial photo of 2025, fronts off the Street View of January 2022, June and September 2026.
// See dossiers/today/rua-diogo-castilho/castilho-606.md. Metres along a wall from its left end and into the plot, heights over the floor of the map.

type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
type Cap=NonNullable<Compound['caps']>[number];
type Plan=ReturnType<typeof plan>;
/** Height at the wall and rise into the plot, for a wall of the plan. */
type Edge=readonly [edge:number,height:number,rise:number];
/** A plane so steep that it stands for a wall between two levels of the roof. */
const STEEP=40;

/** By how much the lowest floor lies under the floor of the map: the north side of the street falls to its yards, 1333 and 5561 stand below the road. */
export const LOWER606:Readonly<Record<number,number>>={2053739965:3.2,1359023813:3.1,800002080:2.9,70589713:1.7,1001274217:2.8,1933892539:2.7,1312176894:4.65};
/** Storeys from the lowest floor, where the map has other numbers. */
const STOREYS:Readonly<Record<number,number>>={1288778456:1,1088984141:1,953256628:1,1312176894:1};

/** The same house with its lowest floor where it stands. */
const moved=(h:House,by:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+by)*100)/100;
  return {...h,floor:h.floor-by,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};
/** 2031: by the laser its front lies this much behind the line of the map, the part with the stairs beside it is right. */
const BACK2031=1.2;
/** 2233: its east wall is straight, the map counts the landing before the side door as a part of the house. */
const straight=(h:House):House=>{
  const r=h.outline!;if(h.seed===724181927) { const f=plan(r);return {...h,outline:[f.at(0,BACK2031),f.at(f.l,BACK2031),...r.slice(2)]}; }return h.seed!==1722649674 || r.length!==10 ? h : {...h,outline:r.slice(0,6),...(h.land && {land:h.land.slice(0,6)})};
};

const roofed=(h:House):House=>{
  const r=h.outline!,y=h.floor,f=plan(r),from=(e:number)=>plan(r,e);
  const turn=Math.sign(r.reduce((s,p,i)=>{ const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]; },0));
  /** The slope over one wall, also where the wall turns back beside a bay. */
  const over=([e,height,rise]:Edge):RoofPlane=>{
    const p=r[e],q=r[(e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*turn,(q[0]-p[0])/l*turn],[a,b]=[n[0]*rise,n[1]*rise];
    return [a,b,y+height+a*(r[0][0]-p[0])+b*(r[0][1]-p[1])];
  };
  const roof=(eaves:number,ridge:number,compound:Compound):House=>({...h,lidar:{eaves:y+eaves,ridge:y+ridge,compound}});
  const flat=(top:number,finish?:Compound['finish'],more:Partial<Compound>={})=>roof(top,top,{...(finish && {finish}),slopes:[[0,0,y+top]],groups:[[0]],...more});
  const hips=(ridge:number,edges:readonly Edge[],groups:number[][],caps:Cap[]=[])=>
    roof(edges[0][1],ridge,{slopes:edges.map(over),groups:groups.map(g=>g.map(e=>edges.findIndex(q=>q[0]===e))),...(caps.length && {caps})});
  const stack=(u:number,v:number,top:number,a=.35,b=.35,g:Plan=f):Cap=>({ring:g.box(u-a,u+a,v-b,v+b),plane:[0,0,y+top],chimney:true});
  const deck=(s0:number,s1:number,d0:number,d1:number,top:number,finish:Cap['finish']='slate',g:Plan=f):Cap=>({ring:g.box(s0,s1,d0,d1),plane:[0,0,y+top],finish});
  switch(h.seed) {
    // ---- north side
    // 912 and 773. Two blocks of one design, hipped, a bay with the stairs at the back. 912 has two raised rooms in its front slope, 773 a terrace cut into the back one.
    case 1359023813: {
      const room=(a:number,b:number):Cap=>({ring:f.box(a,b,1,5.6),plane:f.pitch(y+13.7,.3),finish:'tile'});
      return hips(15.7,[[0,12.4,.58],[1,12.3,.59],[2,12.37,.59],[3,12.25,.55],[4,12.4,.57],[5,12.4,.59],[7,12.3,.61]],[[0,1,2,7],[4,3,5,0]],[room(5.5,13.5),room(15.5,22.5),stack(12,7.5,17.5,.9,.4),stack(14.5,10.5,16.2,.5,.4)]);
    }
    case 2053739965:
      return hips(15.1,[[0,12.05,.445],[1,12.45,.75],[2,12.5,.48],[3,12.21,.45],[4,12.3,.4],[5,12.03,.44],[7,12.2,.49]],[[0,1,2,7],[4,3,5,0]],[deck(12.3,19.7,10.3,14.2,13.6,'gravel'),stack(15,12,15.6,.6,.4)]);
    // 2366. Hipped over white slabs.
    case 1001274217: return hips(12.6,[[0,9.72,.44],[1,9.71,.51],[2,9.97,.39],[3,9.78,.54],[4,9.72,.42]],[[0,1,2,3,4]],[{...stack(3.2,11.5,13.2,.45,.35)}]);
    // 2192. Flat behind a pierced parapet, in the middle a low tiled roof with a flat top, at the west end an open terrace laid with tiles.
    case 70589713:
      return roof(17.45,19.7,{slopes:[[0,0,y+17.45],over([0,17.5,.48]),over([11,17.5,.48]),over([10,17.4,.43]),f.pitch(y+17.5+.43*13,0,-.43),[0,0,y+19.65]],groups:[[0],[1,2,3,4,5]],caps:[deck(3,7.4,4.2,8,19.72,'gravel'),stack(1.5,6.5,20.8,.45,.6)]});

    // ---- south side, from the west
    case 2106530732:
      return hips(13.2,[[0,10.25,.42],[1,10.57,.44],[8,10.17,.51],[9,9.97,.45],[2,10.58,.44],[3,10.42,.56],[4,10.09,.46]],[[0,1,8,9],[2,3,4,9]],[stack(13.7,9.4,13.6,.4,.35),stack(7.5,6.3,14,.7,.35)]);
    case 580099763:
      return hips(13.7,[[0,10.58,.47],[1,10.53,.46],[4,10.48,.39],[7,10.55,.45],[2,10.59,.42],[3,10.75,.44]],[[0,1,4,7],[2,3,4,7]],[stack(8.6,5.1,16.2,.45,.35),stack(4.6,8.1,16.3,.45,.35),stack(3.5,6.7,14.3,.35,.35)]);
    case 2120835548:
      return hips(13.7,[[0,10.31,.5],[1,10.49,.53],[5,10.48,.49],[4,10.48,.49],[3,10.55,.44],[2,10.61,.33]],[[0,1,5,4],[3,2,4,5]],[stack(1.4,2,14.2,.35,.35),stack(11.2,10.3,13.9,.4,.35)]);
    case 724181927:
      return hips(13.4,[[0,9.69+.5*BACK2031,.5],[1,10.3,.56],[2,10.08,.53],[7,9.67,.53],[6,10.27,.55],[5,10.14,.55],[3,10.18,.42],[4,10.08,.44]],[[0,1,2,7],[6,5,2,1],[3,4,5,6]],[stack(11.6,11.7-BACK2031,13.9,.45,.35)]);
    case 1722649674:
      return hips(13.5,[[0,10.17,.5],[1,10.31,.6],[4,10.16,.58],[5,10.31,.58],[2,10.2,.63],[3,10.17,.47]],[[0,1,4,5],[1,2,3,5]],[stack(9.3,10.8,14,.45,.35)]);
    // 1974 and 2025. One house with a common wall, the ridge runs over it; the backs step out to the middle.
    case 28351789:
      return hips(13.3,[[0,10.41,.44],[1,10.8,.46],[2,10.37,.39],[3,10.18,.37],[4,10.18,.21],[5,10.18,.12],[6,10.18,.45]],[[0,1,2],[0,1,3,4],[0,1,5,6]],[stack(.75,13,14.5,.5,.4),stack(12.9,12.5,13.8,.35,.35)]);
    case 533853595:
      return hips(13.3,[[0,10.4,.41],[7,10.58,.43],[6,10.41,.4],[5,10.1,.4],[4,10.1,.2],[3,10.1,.34],[2,10.25,.42]],[[0,7,6],[0,7,5,4],[0,7,3,2]],[stack(13.3,12.8,16.2,.45,.4)]);
    // 1333. The roof goes round the corner of the yard, both its ends nearly gables.
    case 800002080:
      return hips(12.4,[[0,9.48,.48],[1,11.79,.1],[2,11.56,.22],[6,10.48,.47],[7,10.33,.32],[4,11.2,.22],[5,11.82,.21],[3,11.11,.16]],[[0,1,2,6,7],[4,5,6,7,0],[3,7,6,0]],[stack(7.5,15.2,13.6,.4,.35),stack(9.3,17.8,15.2,.4,.35)]);

    // ---- yards and garages
    case 1288778456: return roof(2.15,2.15,{finish:'gravel',slopes:[[0,0,y+2.15],[0,.27,y+2.15+.27*5.5]],groups:[[0,1]]});
    case 1088984141: { const west=from(6);return roof(1.3,1.7,{finish:'gravel',slopes:[[0,0,y+1.25],west.pitch(y+1,.3),west.pitch(y+1.55,0),f.pitch(y+1.6-STEEP*6.6,STEEP)],groups:[[0],[1,2,3]]}); }
    case 1011616344: { const far=from(4);return roof(2.05,2.05,{finish:'gravel',slopes:[[0,0,y+1.6],[0,0,y+2.05],far.pitch(y+2.05+STEEP*9,0,-STEEP)],groups:[[0],[1,2]]}); }
    // 5561. A terrace for cars on the level of the street, garages under it to the yard.
    case 1933892539: return flat(.07,'gravel');
    case 1379961783: return flat(1.6,'gravel');
    case 746033661: return flat(1.2,'gravel');
    // 6807. One slope down to the north.
    case 953256628: return roof(1.85,1.95,{slopes:[f.pitch(y+1.95,-.18)],groups:[[0]]});
    case 460682435: return flat(.35,'white');
    case 1567082626: return flat(2.4,'gravel');
    // 7099. A paved deck beside 773, a store under it to the yard.
    case 1312176894: return flat(-1.3,'gravel');
    case 2112327111: return flat(1.2,'gravel');
    // 7390. A flat slab over the way in of the house behind it.
    case 1644633850: return flat(4.5,'white');
    case 1665853509: return flat(1.15,'gravel');
    // 7873. Sheds in the pit under the road: the ground of the map lies over their roof, which is drawn just above it.
    case 141613676: return flat(.3,'slate');
    case 41820563: return roof(3.2,3.2,{finish:'gravel',slopes:[[0,0,y+2.5],[0,0,y+3.2],f.pitch(y+3.2+STEEP*4.6,0,-STEEP)],groups:[[0],[1,2]]});
    case 856779248: return flat(1.65,'gravel');
    case 1903282570: return flat(2,'gravel');
    case 950543456: return flat(1.9,'gravel');
  }
  return h;
};
export const castilho606Seeds=[2053739965,1359023813,800002080,2120835548,580099763,2106530732,28351789,533853595,724181927,70589713,1722649674,1001274217,1288778456,1088984141,1011616344,1933892539,1379961783,746033661,953256628,460682435,1567082626,1312176894,2112327111,1644633850,1665853509,141613676,41820563,856779248,1903282570,950543456] as const;
const own=new Set<number>(castilho606Seeds);

export const castilho606House=(h:House):House=>{
  // 1435 comes with slopes of its own from an earlier measurement; what this street gives every house with caps is the mark that it is done.
  if(!own.has(h.seed) || !h.outline || h.front || h.lidar?.parts || h.lidar?.compound && !(h.seed===2120835548 && !h.lidar.compound.caps)) return h;
  const made=roofed(straight(h));
  return moved(made,LOWER606[h.seed] ?? 0,STOREYS[h.seed] ?? h.floors);
};
