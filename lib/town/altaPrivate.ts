import type {House, P} from './city.ts';
import type {GroundCut} from './groundCut.ts';
import {ilhaAnnex} from './ilhaRoofs.ts';

// 2026 only. Measured outlines, approximate low returns in the DGT grid.
// The turns and internal runs are conjectural. No public right of way.
// Coordinates along the first wall, then inward from the modelled door.
type Box = readonly [number,number,number,number];
type Cell = {box:Box; y:number; axis:'x'|'z'; before:number};
function model(seed:number,a:P,b:P,court:P[],door:number,turn:number,exit:number,
               end:number,entry:number,level:number,n:number,half=.77) {
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const c=(b[0]-a[0])/w,s=(b[1]-a[1])/w;
  const point=(u:number,v:number):P=>[x+c*u+s*v,z+s*u-c*v];
  const local=(X:number,Z:number):P=>[(X-x)*c+(Z-z)*s,(X-x)*s-(Z-z)*c];
  const ring=([l,t,r,b]:Box)=>[point(l,t),point(r,t),point(r,b),point(l,b)];
  const dir=Math.sign(exit-door), start=door+dir*half, finish=exit-dir*half;
  const cells:Cell[]=[];
  const front:Box=[door-half,-.42,door+half,turn+half];
  const back:Box=[exit-half,turn-half,exit+half,end];
  cells.push({box:front,y:entry,before:entry,axis:'z'});
  const mid=(i:number)=>start+(finish-start)*i/n;
  for(let i=0;i<n;i++){
    const u=mid(i),v=mid(i+1);
    cells.push({box:[Math.min(u,v),turn-half,Math.max(u,v),turn+half],
      axis:'x',before:entry+(level-entry)*i/n,y:entry+(level-entry)*(i+1)/n});
  }
  cells.push({box:back,y:level,before:level,axis:'z'});
  const boxes:Box[]=[front,[Math.min(start,finish),turn-half,Math.max(start,finish),turn+half],back];
  const open=(X:number,Z:number,margin=0)=>{
    const [u,v]=local(X,Z);
    return boxes.some(([l,t,r,b],i)=>u>l+(i===1?-margin-.01:margin)&&u<r+(i===1?margin+.01: -margin)
      &&v>t+(i===0?-.3:margin)&&v<b+(i===2?.35:-margin));
  };
  return {seed,point,local,ring,cells,boxes,court,door,turn,exit,entry,level,end,half,dir,open,x,z,c,s};
}
export const privatePlans=[
  model(1584936231,[-176.5,-49.9],[-173.8,-21.2],[[-164.7,-45],[-165.9,-51.4],[-163,-51.9],[-161.8,-45.6]],0,4,-11.5,11.55,64.45,66.25,10),
  model(1833170678,[-172.7,159.9],[-161.8,133.4],[[-170.7,135.2],[-168.8,129.1],[-165.6,130.1],[-167.5,136.2]],1.173,2.1,12.4,4.92,75.91,70.51,30),
  model(215731754,[-142.6,-0.2],[-133,5.3],[[-138.5,-10],[-133.1,-6.4],[-135.4,-3.1],[-140.7,-6.7]],1.32,1.8,-3.28,6.7,60.8,62.4,9,.48), // (within the frame of no 11, whose leaves are 1.16 m wide together)
];
export type PrivatePlan=typeof privatePlans[number];
const bySeed=new Map(privatePlans.map(p=>[p.seed,p]));
export function privatePlan(h:House){
  if(!h.courts||!h.outline)return;
  const p=bySeed.get(h.seed);
  if(p&&h.courts.rings.length===1&&p.court.every(([x,z])=>h.courts!.rings[0].some(q=>q[0]===x&&q[1]===z))
    && Math.hypot(h.at[0]-p.x,h.at[1]-p.z)<.2)return p;
}

// Terrain under the measured voids and stairs must not emerge through
// their floors. Derive the cuts in the same frame as the walk.
export const privateCuts:GroundCut[]=[
  ...privatePlans.flatMap(({point,boxes,court})=>[
    ...boxes.map(([l,t,r,b]):GroundCut['ring']=>{
      const [w,n,e,s]=[l-.055,Math.max(0,t-.055),r+.055,b+.055];
      return [point(w,n),point(e,n),point(e,s),point(w,s)];
    }),court as unknown as GroundCut['ring'],
  ].map(ring=>({from:2026,to:9999,above:-1e4,ring}))),
  // Rua da Ilha: DEM interpolation through the narrow lean-to behind the stair.
  {from:2026,to:9999,above:72.7,ring:ilhaAnnex as unknown as GroundCut['ring']},
];
