import type { House, P, CompoundRoof } from './city.ts';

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
  const lower=mid.plan.slice();
  lower[5]=[28.23,67.7,-1];
  lower[6]=[-32.61,67.7,8];
  const plan=top.plan.slice(0,5);
  plan.push([27.96,67.28,-1],[-26.65,67.28,-1],[-26.65,24.8,-1],
    [-29.2,24.8,-1],[-29.2,9.3,-1],[13.2,9.3,-1]);
  // The deck below remains continuous. Keep the four light wells open to it.
  const wells:CompoundRoof['caps']=[
    [-15.5,23.2,-8.4,36.4],[3.1,23.2,9.3,36],
    [-15.4,48.2,-8.1,56.2],[3.6,48.5,19.9,55.8],
  ].map(([l,t,r,s])=>({ring:[at(l,t),at(r,t),at(r,s),at(l,s)],
    sunken:true,plane:[0,0,37.02]}));
  const roof:CompoundRoof={slopes:[[0,0,40.26]],groups:[[0]],finish:'gravel',caps:wells};
  return {...h,front:{...h.front,tiers:[base,{...mid,plan:lower},
    {...top,plan,measured:{outline:plan.map(([u,v])=>at(u,v)),roof}}],
    roofSteps:[{...h.front.roofSteps[0],height:4.29},h.front.roofSteps[1]]}};
}
