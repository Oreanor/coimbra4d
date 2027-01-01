import type { House, P, CompoundRoof } from './city.ts';

type Caps=NonNullable<CompoundRoof['caps']>;
type Plan=(readonly [number,number,number])[];

// CMC 2021/24, DGT 2024/25. Coordinates along the avenue and into the block.
export function magalhaesNorth(h:House): House {
  if (!h.outline || h.streetWalls) return h;
  const [a,b,c,d]=h.outline;
  // The low hall is enclosed between Pedro Olaio 668 and the two
  // street buildings on the avenue. Neither long wall faces a street.
  if (h.seed===1477226495 && h.lidar?.eaves===25.8 && !h.front && !h.adjoining)
    return {...h,adjoining:[{edge:0,start:0,end:28.15,top:30.6},{edge:2,start:0,end:28.2,top:26.04}],
      lidar:{eaves:25.28,ridge:27.15,compound:{
        slopes:[[-.2553,.108,25.317],[.2562,-.1146,28.567]],groups:[[0,1]],
        panels:[
          {kind:'skylight',corner:[-535.7,-233.8],across:[-.35,-.76],up:[-3.85,1.79]},
          {kind:'skylight',corner:[-544.26,-236.65],across:[1.49,3.21],up:[1.09,-.51]},
        ],
      }}};
  if (h.seed===1612356863 && h.front?.sideGable && !h.front.profile && !h.lidar)
    return {...h,front:{...h.front,profile:{eaves:29.49,ridge:32.84,fullDepth:true,
      measured:{outline:h.outline,roof:{
        slopes:[[.2333,.4946,29.673],[-.098,-.2164,34.122]],groups:[[0,1]],
        panels:[
          {kind:'skylight',corner:[-457.74,6.42],across:[-.72,.29],up:[.45,1.08]},
          {kind:'skylight',corner:[-457.82,10.64],across:[.51,-.21],up:[-.28,-.67]},
        ],
      }}}}};
  if (h.seed===1684543057 && h.outline.length===4 && !h.front &&
      h.lidar?.eaves===26.9 && !h.lidar.parts && !h.lidar.planes && !h.lidar.compound) {
    const p:P=[a[0]+.61*(b[0]-a[0]),a[1]+.61*(b[1]-a[1])];
    // Both wings abut the blind return of 317. The old chord cut through it.
    const bend:P=[-622.4,-299.8];
    const south=d[1]+.61*(c[1]-d[1]);
    const q:P=[bend[0]+(south-bend[1])*14.2/32.3,south];
    return {...h,lidar:{...h.lidar,eaves:29.32,ridge:29.32,parts:[
      {ring:[a,p,q,bend,d],edges:[0,-1,-1,-1,3],eaves:29.32,ridge:29.32,
        finish:'white',planes:[[0,0,29.32]]},
      {ring:[p,b,c,q],edges:[0,1,-1,-1],eaves:26.94,ridge:26.94,
        finish:'gravel',planes:[[0,0,26.94]]},
    ]}};
  }
  if (h.seed!==1919058212 || h.front?.profile?.eaves!==40.26 ||
      h.front.tiers?.length!==3 || h.outline.length!==17) return h;
  const [base,mid,top]=h.front.tiers;
  if (!mid.plan || mid.plan[5]?.[1]!==63.5 || !top.plan || top.measured ||
      top.plan.length!==15 || h.front.roofSteps?.length!==2) return h;
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]), x=(b[0]-a[0])/w, z=(b[1]-a[1])/w;
  const at=(u:number,v:number):P=>[a[0]+x*u+z*v,a[1]+z*u-x*v];
  const front=mid.plan.slice(0,5), yard=mid.plan.slice(8);
  // The strip along the western edge stays a storey lower between the front and the rear hall.
  const wide:Plan=[...front,[28.22,81.35,-1],[21.3,81.35,7],[-32.85,81.8,8],[-33.1,65.6,-1],[-28.6,65.6,-1],[-28.6,24.3,-1],[-33.65,24.3,8],...mid.plan.slice(7)];
  // Only the ground floor reaches the back street at the eastern corner.
  const back:Plan=[...front,[28.22,81.35,-1],[21.3,81.35,7],[-32.85,81.8,8],...mid.plan.slice(7)];
  const lower:Plan=[...front,[28.23,69.1,-1],[-28.4,69.1,-1],[-28.4,24.2,-1],[-33.6,24.2,8],mid.plan[7],...yard];
  const plan:Plan=[...top.plan.slice(0,5),[27.96,68.9,-1],[-27.95,68.9,-1],[-27.95,24,-1],[-33.45,24,8],[-33.65,8.35,9],
    [-26,8.2,-1],[-26,10.75,-1],[8.9,10.75,-1],[8.9,9.5,-1],[13.2,9.5,-1]];
  const box=(l:number,t:number,r:number,s:number)=>[at(l,t),at(r,t),at(r,s),at(l,s)];
  const wells=(y:number,more:object):Caps=>[
    [-15.5,24,-8.9,36.1],[3.3,23.7,8.8,35.5],
    [-15,48.2,-8.4,56],[3.6,48.5,19.4,55.3],
  ].map(([l,t,r,s])=>({ring:box(l,t,r,s),sunken:true,glazed:true,plane:[0,0,y],...more}));
  /** The insulated white sheets lie between grey gutters, a few centimetres above the deck. */
  const sheets=(y:number,rows:number[][]):Caps=>rows.map(([l,t,r,s,h])=>({ring:box(l,t,r,s),plane:[0,0,h ?? y],finish:'white'}));
  const deck=(plan:Plan,y:number,caps:Caps)=>({outline:plan.map(([u,v])=>at(u,v)),
    roof:{slopes:[[0,0,y]],groups:[[0]],finish:'gravel',caps} as CompoundRoof});
  const rear=33.71, middle=36.89, high=40.26;
  return {...h,front:{...h.front,tiers:[base,{...mid,first:1,plan:back},
    {...mid,first:2,plan:wide,measured:deck(wide,rear,sheets(rear+.06,[[-32.3,68.4,26.6,77.6]]))},
    {...mid,plan:lower,measured:deck(lower,middle,wells(rear+.02,{finish:'green'}))},
    {...top,plan,measured:deck(plan,high,[...wells(middle,{through:true}),...sheets(high+.06,[
      [-24,12.4,8.5,21.6],[-26,25.2,-17.8,45.6],[-14.8,37,-9.4,47.7],[-8,23.6,2.4,36.6],[-7.6,37.6,2.6,56],[3.2,36.8,8.8,48],
      [-10.4,57.6,9.6,66.7],[16.9,57,23.9,64.1,41.9],[10.1,64.2,22.7,66.8,42.75],[-33.2,8.9,-26.2,23.7,43.5],
      [-26.5,56.6,-23.7,61.9,45.5],[-23.7,60,-20.3,63.4,42.7],
      [13.6,24.2,26.5,38.8,44.62],[13.6,39.9,26.5,45.9,44.62]]),
      // The plant room is L-shaped. A cap has to be convex, so it is given in two.
      {ring:box(21.5,8.3,27.3,15.7),plane:[0,0,46.4],finish:'white'},
      {ring:box(14,15.7,27.5,22.1),plane:[0,0,46.4],finish:'white'},
      {ring:[[22.1,8.3],[22.1,7.1],[25,4.9],[26.6,4.9],[27.1,8.3]].map(([u,v])=>at(u,v)),plane:[0,0,42.2],finish:'white'}])}],
    // By the laser the storey at 44.5 m reaches the northern wall, and 4 m further south along the avenue than first drawn.
    // The box first drawn on it is the plant room above.
    roofSteps:[{...h.front.roofSteps[0],box:[9,9.7,27.8,48.3],height:4.29}]}};
}
