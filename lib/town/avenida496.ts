import type { House, P, RoofPart } from './city.ts';
import type { Hole, Look, Side } from './houses.ts';
import { facade, strip } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { boards, d, plain, w } from './flores483.ts';

// Three large buildings of the 1980s and 1990s on several levels, 2026: Galerias Avenida (64), the hotel block of
// Rua Abel Dias Urbano (69), the tower and offices on the Estrada da Beira (79). Axes and storeys laid on their walls
// off the Street View of June and September 2026, roof levels by the laser of 2024.
// See dossiers/today/levels-229/facades-496.md. Metres along a wall from its left end, heights over the floor of the storey.
type Rows = readonly (readonly Hole[])[];
type Ctx = { kit: MeshKit; side: (k: number) => Wall; y: number; detail: number };
/** One level: where its lowest floor lies, its storeys, the openings of the walls that are seen, by the side of its own ring. */
type Level = { base: number; floors: number[]; rows: Record<number, Rows>; look?: Partial<Look>; draw?: (x: Ctx) => void };

const wallOf=(kit:MeshKit,ring:readonly P[],k:number)=>{
  const a=ring[k], b=ring[(k+1)%ring.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const turn=Math.sign(ring.reduce((s,p,i)=>{ const q=ring[(i+1)%ring.length]; return s+p[0]*q[1]-q[0]*p[1]; },0));
  const f=facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,(b[1]-a[1])/l*turn,(a[0]-b[0])/l*turn);
  const at=(u:number,out:number):[number,number]=>{ const v=f.at(u-l/2,0,out); return [v.x,v.z]; };
  return { l, at,
    block:(u0:number,u1:number,y0:number,y1:number,d0:number,d1:number)=>f.block(u0-l/2,u1-l/2,y0,y1,d0,d1),
    /** The same box closed at the back, for what stands free. */
    slab:(u0:number,u1:number,y0:number,y1:number,d0:number,d1:number)=>strip(kit,[at(u0,d0),at(u1,d0)],[at(u0,d1),at(u1,d1)],y0,y1) };
};
type Wall = ReturnType<typeof wallOf>;
type Line = [number,number][];

const glass=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{pane:'plain',...more});
/** The same without the middle bar, where the bars are drawn one by one. */
const sheet=(u:number,half:number,y0:number,y1:number):Hole=>w(u,half,y0,y1,{pane:'bare'});
const open=(u:number,half:number,y1:number):Hole=>({u,half,y0:.04,y1,pane:'loggia',own:true,colour:'dark'});
/** Bars over a pane: so many lights across, cross bars at these heights. */
const bars=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,across:number,at:readonly number[],colour='ironWhite',out=.03)=>{
  kit.material=colour;
  for(let i=1;i<across;i++) { const m=u-half+2*half*i/across; f.block(m-.03,m+.03,y0,y1,-.12,out); }
  for(const y of at) f.block(u-half,u+half,y-.03,y+.03,-.12,out);
};
/** A light railing along a line, its two rails and thin uprights. */
const rail=(kit:MeshKit,line:Line,y:number,colour:string,detail:number,height=.95,step=.14)=>{
  kit.material=colour;
  for(let i=0;i+1<line.length;i++) {
    const [a,b]=[line[i],line[i+1]], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(l<.05) continue;
    const n:[number,number]=[(b[1]-a[1])/l*.025,(a[0]-b[0])/l*.025];
    const run=(s:number,t:number,y0:number,y1:number)=>{
      const p=(k:number,m:number):[number,number]=>[a[0]+(b[0]-a[0])*k+n[0]*m,a[1]+(b[1]-a[1])*k+n[1]*m];
      strip(kit,[p(s,-1),p(t,-1)],[p(s,1),p(t,1)],y0,y1);
    };
    run(0,1,y+height-.05,y+height); run(0,1,y+.08,y+.12);
    const gap=detail ? 1.6 : step, count=Math.max(1,Math.round(l/gap));
    for(let j=0;j<=count;j++) { const t=j/count; run(Math.max(0,t-.02/l),Math.min(1,t+.02/l),y,y+height-.05); }
  }
};

/** Windows on walls no street shows: plain pairs at an even pace. */
const unseen=(l:number,height:number):Hole[]=>{
  if (l<3.2) return [];
  const n=Math.max(1,Math.floor(l/4.4));
  return Array.from({length:n},(_,k)=>glass(l*(k+.5)/n,.85,.95,Math.min(2.3,height-.5)));
};

// ---- 64, Galerias Avenida -------------------------------------------------------------------------------------
const BAYS=[4.4,10.2,16.1,21.75,27.4], LOW_BAYS=[1.8,7.5];
const tall=(us:readonly number[]):Hole[]=>us.map(u=>sheet(u,1.48,.03,3.57));
/** Glass from ledge to ledge between stone piers, a belt of raw concrete round the piers at every floor. */
const piers=(kit:MeshKit,f:Wall,us:readonly number[],from:number,storeys:number,detail:number)=>{
  for(let i=0;i<=storeys;i++) {
    const y=from+3.6*i; kit.material='limeDark';
    let left=0; for(const u of [...us,f.l+1.5]) { f.block(Math.max(0,left),Math.min(f.l,u-1.5),y-.35,y+.35,0,.07); left=u+1.5; }
    if (i===storeys) continue;
    kit.material='ironWhite'; for(const u of us) { f.block(u-1.5,u+1.5,y-.12,y+.06,0,.16); if(!detail) bars(kit,f,u,1.48,y+.05,y+3.55,3,[y+.95,y+2.75]); }
  }
};
const RECESS=[10,16,22,28];
const HALL=[235.8,-318.33] as P, HALL_END=[212.6,-353.03] as P;
const along=(u:number,out:number):P=>{ const l=Math.hypot(HALL_END[0]-HALL[0],HALL_END[1]-HALL[1]), t=u/l; return [HALL[0]+(HALL_END[0]-HALL[0])*t+.832*out,HALL[1]+(HALL_END[1]-HALL[1])*t-.556*out]; };
/** The deep corner with the balconies near the lower end of the upper building. */
const NOOK:[P,P,P]=[along(32.8,0),along(36.6,-2.7),along(40.4,0)];
const UPPER:[number,number][]=[[4.2+.9,.7],[8.15,1.72],[11.75,1.72],[15.9,.75],[18.6,.8],[23.75,1.72],[27.35,1.72],[30.4,.7]];

const avenida:Level[]=[
  // Upper building on Rua António Vasconcelos: a glazed ground floor behind posts, two storeys, a heavy slab for a roof.
  {base:73.4,floors:[4.7,3.4,4.9],
    rows:{0:[[sheet(5.6,2.9,.7,3.3),sheet(12,2.9,.7,3.3),sheet(18.4,2.9,.7,3.3),d(25.6,2.4,3.3,{colour:'iron',glazed:true}),d(31.6,.5,2.3,{colour:'white',blind:true})],
        UPPER.map(([u,h],i)=>(h>1.7 ? sheet : glass)(u,h,i===3||i===4 ? .05 : .6,2.95)),UPPER.map(([u,h],i)=>(h>1.7 ? sheet : glass)(u,h,i===3||i===4 ? .05 : .5,3.1))],
      1:[[d(2.6,1.7,2.9,{colour:'iron',glazed:true})],[glass(2.5,.8,.05,2.6)],[glass(2.5,.8,.05,2.6)]],2:[[glass(2.4,.9,1,2.5)],[],[]],3:[[],[],[]],4:[[],[],[]],5:[[],[],[]]},
    look:{wall:'limeSand',band:'limeSand',wide:.04},
    draw:({kit,side,y,detail})=>{
      const f=side(0), wall:P[]=[HALL,...NOOK,HALL_END], edge:P[]=[[236.8,-319],along(32.8,1.2),along(36.6,1.2),along(40.4,1.2),[213.6,-353.7]];
      kit.material='limeDark'; strip(kit,wall.map(p=>[...p] as [number,number]),edge.map(p=>[...p] as [number,number]),y+11.8,y+13);
      for(const at of [4.45,7.95]) { f.block(0,14.7,y+at,y+at+.42,0,.1); f.block(20.6,f.l,y+at,y+at+.42,0,.1); }
      kit.material='timberPale'; for(const [at,low] of [[4.7,.6],[8.1,.5]]) for(const u of [8.15,11.75,23.75,27.35]) f.block(u-1.7,u+1.7,y+at+low+.04,y+at+low+.7,-.1,-.02);
      if(!detail) for(const [at,low,top] of [[4.7,.6,2.95],[8.1,.5,3.1]]) for(const u of [8.15,11.75,23.75,27.35]) bars(kit,f,u,1.7,y+at+low,y+at+top,3,[y+at+low+.74,y+at+top-.6]);
      // Two balconies over each other in the middle, raw concrete at their ends.
      for(const at of [4.7,8.1]) {
        kit.material='limeDark'; f.slab(14.8,20.5,y+at-.38,y+at,0,1.45);
        f.slab(14.8,15,y+at,y+at+.95,0,1.45); f.slab(17.55,17.75,y+at,y+at+.95,0,1.45);
        rail(kit,[f.at(15,1.38),f.at(20.42,1.38),f.at(20.42,.05)],y+at,'ironWhite',detail);
        const face:Line=[along(33,.02),along(36.6,.7),along(40.2,.02)].map(p=>[...p] as [number,number]);
        kit.material='limeDark'; strip(kit,[along(33.05,-.12),along(36.6,-2.5),along(40.15,-.12)].map(p=>[...p] as [number,number]),face,y+at-.38,y+at);
        rail(kit,face,y+at,'ironWhite',detail);
      }
      kit.material='limeAsh'; for(const u of [2,8.8,15.2,22.4]) f.slab(u-.27,u+.27,y-1,y+4.45,.02,.56);
      kit.material='ironWhite'; f.slab(2.4,29.8,y+3.5,y+3.95,.02,.85);
      rail(kit,[f.at(2.3,.75),f.at(21.8,.75)],y+.05,'ironWhite',detail);
      if(!detail) for(const u of [5.6,12,18.4]) bars(kit,f,u,2.9,y+.7,y+3.3,5,[],'bronze');
    }},
  {base:73.4,floors:[3.33,3.32],rows:{0:[[],[]]},look:{wall:'limeOld',band:'limeOld',wide:.05}},
  // The terrace beside it, over the slope.
  {base:59.4,floors:[3.5,3.5,3.5,3.5,3.6],rows:{},look:{wall:'limeSand',band:'limeSand',wide:.05}},
  // Avenida Sá da Bandeira: a glazed ground floor under a long canopy, three storeys between piers, two set back between posts,
  // the top one behind a parapet of raw concrete.
  {base:45.4,floors:[4.4,3.6,3.6,3.6,3.25,3.25,5],
    rows:{0:[[boards(3.4,2.5,3.3,'iron'),sheet(9.9,3,1.25,3.4),sheet(16,2.35,1.25,3.4),sheet(21.9,2.35,1.25,3.4),d(24.95,.42,3.3,{colour:'white',blind:true}),glass(27.6,1.4,3.5,4.2)],
        tall(BAYS),tall(BAYS),tall(BAYS),
        RECESS.map(u=>sheet(u,2.75,.95,2.75)),RECESS.map(u=>sheet(u,2.75,.95,2.75)),RECESS.map(u=>glass(u,2.7,1,2.6))],
      1:[[boards(1.15,.38,2.3,'white'),boards(2.45,.38,2.3,'white')],...[3.6,3.6,3.6,3.25,3.25,5].map(h=>[glass(1.8,.42,.75,h-.75)])],
      2:[[],[],[],[],[],[],[]]},
    look:{wall:'limeAsh',band:'limeAsh',wide:.05},
    draw:({kit,side,y,detail})=>{
      const f=side(0), g=side(1);
      piers(kit,f,BAYS,y+4.4,3,detail);
      kit.material='limeDark'; for(const at of [8,11.6,15.2,18.45,21.7,4.4]) g.block(0,g.l,y+at-.3,y+at+.3,0,.06);
      if(!detail) for(const [at,h] of [[4.4,3.6],[8,3.6],[11.6,3.6],[15.2,3.25],[18.45,3.25],[21.7,5]]) bars(kit,g,1.8,.42,y+at+.75,y+at+h-.75,1,[y+at+h/2]);
      kit.material='limeDark'; for(const u of [7,13,19,25,31]) f.block(u-.22,u+.22,y+15.2,y+21.7,0,.5);
      for(const at of [15.2,18.45]) { kit.material='limeDark'; f.block(6.8,31.2,y+at-.2,y+at+.18,0,.42); kit.material='timberPale'; f.block(7.2,30.8,y+at+.2,y+at+.9,0,.05);
        if(!detail) for(const u of RECESS) bars(kit,f,u,2.75,y+at+.95,y+at+2.75,6,[y+at+1.75]); }
      const balcony=(a:number,b:number,right=false)=>strip(kit,[f.at(a,.95),f.at(b-(right ? .55 : 0),.95),...(right ? [f.at(b-.15,.5)] : [])],[f.at(a,1.15),f.at(b-(right ? .5 : 0),1.15),...(right ? [f.at(b,.5)] : [])],y+21.15,y+22.75);
      kit.material='limeDark'; for(const [a,b] of [[7,12.85],[13.15,18.85],[19.15,24.85]]) balcony(a,b); balcony(25.15,31.2,true);
      kit.material='timberPale'; f.slab(7,30.6,y+21.35,y+21.6,0,.96);
      f.block(6.8,31.2,y+21.75,y+22.65,0,.05);
      kit.material='timberPale'; f.slab(0,31.6,y+25.35,y+25.5,0,1.35);
      kit.material='limeDark'; f.slab(0,31.6,y+25.5,y+26.8,0,1.5);
      // The canopy, with the traces of its boards in the concrete, and the steps up to the doors.
      kit.material='limeDark'; f.slab(-1,27.7,y+3.5,y+4.3,0,2.2);
      kit.material='stone'; for(let i=0;i<4;i++) f.slab(6.7,25.5,y-1,y+.3*(i+1),0,2-.42*i);
      if(!detail) for(const [u,h,n] of [[9.9,3,4],[16,2.35,4],[21.9,2.35,5]] as const) bars(kit,f,u,h,y+1.25,y+3.4,n,[y+2.1]);
    }},
  // Its lower half towards the next house.
  {base:45,floors:[4.8,3.6,3.6,3.6,2.8],
    rows:{0:[[],[],[],[],[]],1:[[],[],[],[],[]],2:[[],[],[],[],[]],3:[[],[],[],[],[]],
      4:[[boards(2.2,1.6,3,'iron'),glass(6.5,1.7,2.1,3)],tall(LOW_BAYS),tall(LOW_BAYS),tall(LOW_BAYS),[]]},
    look:{wall:'limeAsh',band:'limeAsh',wide:.05},
    draw:({kit,side,y,detail})=>{ const f=side(4); piers(kit,f,LOW_BAYS,y+4.8,3,detail);
      kit.material='limeDark'; f.slab(3.4,f.l,y+3.9,y+4.7,0,2.2);
      rail(kit,[f.at(.1,-.15),f.at(f.l,-.15)],y+18.4,'ironWhite',detail,.95,.5); }},
  {base:45,floors:[4.8,3.6,3.7],rows:{}}, {base:45,floors:[4.8,4.2,4.2],rows:{}},
];

// ---- 69, Rua Abel Dias Urbano -------------------------------------------------------------------------------------
const STRIPS=Array.from({length:7},(_,k)=>2.1+3.6*k), LOW_STRIPS=[3.8,8.9,14,19.05];
const FLIGHT=10.45;
const urbano:Level[]=[
  // The block on the corner of Rua O Modesto: one sheet of blue glass in a grey frame, an open stair of steel at the side.
  {base:21.1,floors:[6.1,3.4,3.4,3.4,4.9],
    rows:{0:[[sheet(6.3,6,1.5,3.6),d(13.3,.5,3.1,{colour:'iron',blind:true})],...[3.38,3.38,3.38,3.3].map(y1=>[sheet(6.75,5.25,.02,y1)])],
      3:[[boards(FLIGHT,2.7,3.05,'limeSmoke'),{...open(FLIGHT,2.7,6.05),y0:3.1}],...[3.36,3.36,3.36,3.3].map(y1=>[open(FLIGHT,2.7,y1)])]},
    look:{wall:'limeSmoke',band:'limeSmoke',wide:.05,loggiaRails:true,railFinish:'iron'},
    draw:({kit,side,y,detail})=>{
      const f=side(0), g=side(3), levels=[6.1,9.5,12.9,16.3];
      kit.material='bronze'; f.block(.2,12.5,y+3.6,y+3.75,0,.35);
      if(!detail) { for(const at of levels) bars(kit,f,6.75,5.25,y+at,y+at+3.4,8,[y+at,y+at+1.7],'iron'); bars(kit,f,6.3,6,y+1.5,y+3.6,8,[],'iron'); }
      kit.material='lead'; g.block(0,g.l,y+3,y+3.06,0,.02);
      for(const [a,b] of [[2.6,6.6],[14.2,18.2]]) { kit.material='dark'; g.block(a,b,y+1.6,y+2.1,0,.02); if(!detail) { kit.material='limeSmoke'; for(let j=0;j<5;j++) g.block(a,b,y+1.64+j*.1,y+1.68+j*.1,.02,.05); } }
      // Landings and flights in the shaft.
      kit.material='iron';
      for(const at of [3.1,...levels]) {
        g.slab(FLIGHT-2.65,FLIGHT-1.5,y+at-.06,y+at+.06,-1,-.12); g.slab(FLIGHT+1.5,FLIGHT+2.65,y+at+1.6,y+at+1.72,-1,-.12);
        for(let j=0;j<8;j++) { const u=FLIGHT-1.5+j*.375; g.slab(u,u+.375,y+at+j*.2-.02,y+at+j*.2+.18,-1,-.6); g.slab(u,u+.375,y+at+1.6+(7-j)*.2-.02,y+at+1.6+(7-j)*.2+.18,-.55,-.15); }
        if(!detail) { rail(kit,[g.at(FLIGHT-2.65,-.14),g.at(FLIGHT-1.5,-.14)],y+at,'iron',0,.95,.4); rail(kit,[g.at(FLIGHT+1.5,-.14),g.at(FLIGHT+2.65,-.14)],y+at+1.7,'iron',0,.95,.4); }
      }
    }},
  // The hotel: upright strips of blue glass, a dark joint between each two, black posts below.
  {base:21.1,floors:[4.6,2.77,2.77,2.77,2.77,2.77,2.77,2.78],
    rows:{0:[[],...Array(7).fill([])],1:[STRIPS.map(u=>glass(u,1.35,.15,3.6)),...Array.from({length:7},(_,i)=>STRIPS.map(u=>glass(u,.62,i ? .01 : .3,i===6 ? 2.4 : 2.76)))],
      2:[[],...Array(7).fill([])],3:[[],...Array.from({length:7},()=>[glass(8,.95,.01,2.76)])]},
    look:{wall:'limeSmoke',band:'limeSmoke',wide:.03},
    draw:({kit,side,y,detail})=>{
      const f=side(1);
      kit.material='dark'; for(let k=1;k<7;k++) { const u=.3+3.6*k; f.block(u-.16,u+.16,y+4.2,y+23.6,0,.03); }
      kit.material='iron'; for(let k=0;k<=7;k++) { const u=Math.min(f.l-.25,.3+3.6*k); f.block(u-.22,u+.22,y,y+4.2,0,.2); }
      kit.material='lead'; f.block(0,f.l,y+3.75,y+4.2,0,.1);
      kit.material='iron'; f.slab(13,20.5,y+3.2,y+3.55,.1,2);
      if(!detail) { kit.material='iron'; for(const u of STRIPS) for(let i=1;i<7;i++) f.block(u-.62,u+.62,y+4.6+i*2.77-.05,y+4.6+i*2.77+.05,-.1,.02); }
    }},
  {base:21.1,floors:[4.6,3.8,3.8,3.8,3.8,3.8,3.6],rows:{},look:{wall:'limeSmoke',band:'limeSmoke',wide:.05}},
  // The low row: shops under a red band, grey panels over them with tall lights between.
  {base:21.1,floors:[4.9,4.9],
    rows:{0:[[...LOW_STRIPS.map((u,i)=>glass(u,1.75,.1,3,{frame:i ? 'ironWhite' : 'iron'}))],LOW_STRIPS.map(u=>sheet(u,.95,.25,4.75))],2:[[],[]]},
    look:{wall:'limeSmoke',band:'limeSmoke',wide:.04},
    draw:({kit,side,y,detail})=>{
      const f=side(0);
      kit.material='doorRed';
      for(const u of LOW_STRIPS) { f.block(u-2.3,u+2.3,y+3.05,y+3.75,0,.05); for(const s of [-1,1]) f.block(u+s*2.05-.27,u+s*2.05+.27,y,y+3.05,0,.05); f.block(u-1,u+1,y+3.75,y+5.1,0,.03); }
      kit.material='limeSmoke'; for(const u of LOW_STRIPS) for(const s of [-1,1]) f.block(u+s*1.65-.63,u+s*1.65+.63,y+3.8,y+9.7,0,.16);
      kit.material='dark'; for(const u of [.6,6.35,11.45,16.55,21.5]) f.block(u-.2,u+.2,y,y+9.6,0,.12);
      kit.material='lead'; f.block(0,f.l,y+9.65,y+9.82,0,.2);
      if(!detail) for(const u of LOW_STRIPS) bars(kit,f,u,.95,y+5.15,y+9.65,2,[y+6.4,y+7.6,y+8.7],'iron');
    }},
  {base:21.1,floors:[4.1],rows:{}},
];

// ---- 79, Estrada da Beira -----------------------------------------------------------------------------------------
const LIFT=1.85, HOME=2.63;
/** Seven storeys of flats over a raised ground floor: a row for each. */
const homes=(row:readonly Hole[]):Rows=>Array.from({length:7},(_,i)=>row.map(o=>i ? o : {...o,y0:o.y0+LIFT,y1:o.y1+LIFT}));
const blind=(u:number,half=.75):Hole=>glass(u,half,.75,2.05), doors=(u:number,half=1.05):Hole=>glass(u,half,.05,2.1);
const NORTH=[17,20,23.4], SOUTH=[14.8,17.6,24.8,27.6];
const towerFloor=(i:number)=>i ? LIFT+HOME*i : LIFT;
const beira:Level[]=[
  {base:27.05,floors:[LIFT+HOME,HOME,HOME,HOME,HOME,HOME,3.92],
    rows:{0:homes([doors(3.2)]),1:homes([doors(2.4)]),2:homes([glass(1.65,.5,1,2.05),glass(4.15,.5,1,2.05),doors(9.6)]),
      3:homes([5.1,9.9,32.5,37.3].map(u=>doors(u,.85)).concat(SOUTH.map(u=>blind(u)),[blind(3),blind(39.7,.6)])),
      4:homes([doors(3),glass(8,.5,1,2.05),glass(10.5,.5,1,2.05),doors(15.5)]),
      5:homes([glass(4.1,.6,1,2.05),...NORTH.map(u=>blind(u))])},
    look:{wall:'limeOld',band:'limeOld',wide:.04},
    draw:({kit,side,y,detail})=>{
      const s=[0,1,2,3,4,5].map(side), pt=(k:number,u:number,out:number)=>s[k].at(u,out);
      const levels=[...Array.from({length:7},(_,i)=>towerFloor(i)),LIFT+HOME*7];
      /** A tray of ribbed concrete with cut corners: its plan at the wall and at the parapet. */
      const tray=(inner:Line,outer:Line,face:Line,at:number,roof:boolean)=>{
        kit.material='limeSmoke'; strip(kit,inner,outer,y+at-.28,y+at);
        strip(kit,face,outer,y+at-.02,y+at+.88);
        rail(kit,face,y+at+.88,roof ? 'lead' : 'ochre',1,.24);
      };
      for(const at of levels) {
        const roof=at===levels[7];
        for(const u of [5.1,9.9,32.5,37.3]) { const h=u===5.1||u===37.3 ? 1.6 : 2;
          const ring=(o:number,a:number,b:number):Line=>[pt(3,u-h+a,o ? .1 : 0),pt(3,u-h+.7,o),pt(3,u+h-.7,o),pt(3,u+h-b,o ? .1 : 0)];
          tray([pt(3,u-h,0),pt(3,u-h+.7,0),pt(3,u+h-.7,0),pt(3,u+h,0)],ring(1.35,0,0),ring(1.23,.1,.1),at,roof); }
        // Round the four corners: so far back along the first wall, so far on along the second.
        for(const [k,a,m,b] of [[3,1.9,4,6],[4,5.7,5,1.9],[0,1.9,1,6],[2,5.7,3,1.9]]) {
          const l=s[k].l, line=(o:number,e:number):Line=>[pt(k,l-a+e,.1),pt(k,l-a+.7,o),pt(k,l+o*.42,o),pt(m,-o*.42,o),pt(m,b-.7,o),pt(m,b-e,.1)];
          tray([pt(k,l-a,0),pt(k,l-a+.7,0),pt(k,l-.06,0),pt(m,.06,0),pt(m,b-.7,0),pt(m,b,0)],line(1.45,0),line(1.33,.1),at,roof);
        }
      }
      // Closed galleries to the north, a belt of dark glass over each parapet.
      for(const [a,b] of [[6,14.5],[27.4,35.8]]) levels.forEach((at,i)=>{
        const plan=(o:number):Line=>[pt(5,a,o ? .1 : 0),pt(5,a+.8,o),pt(5,b-.8,o),pt(5,b,o ? .1 : 0)];
        kit.material='limeSmoke'; strip(kit,plan(0),plan(1.3),y+at-.35,y+at+.85);
        if (i===7) return;
        kit.material='glass'; strip(kit,plan(0),plan(1.22),y+at+.85,y+at+HOME-.35);
        if(!detail) { kit.material='iron'; for(let u=a+.8;u<=b-.79;u+=(b-a-1.6)/7) s[5].block(u-.03,u+.03,y+at+.85,y+at+HOME-.35,1.2,1.27); s[5].block(a+.8,b-.8,y+at+.88,y+at+.95,1.2,1.27); }
      });
      // Upright bands of colour that tie the windows together, a white rib between them.
      kit.material='dressedPale';
      const band=(k:number,u:number,half:number,y0:number,y1:number)=>{ let low=0; for(let i=0;i<=7;i++) { const at=i<7 ? towerFloor(i) : 0, end=i<7 ? at+y0-.06 : 21.4; if(end-low>.05) s[k].block(u-half,u+half,y+low,y+end,0,.03); low=at+y1+.06; } };
      for(const [k,u] of [[4,8],[4,10.5],[2,1.65],[2,4.15]]) band(k,u,.56,1,2.05); band(5,4.1,.68,1,2.05);
      kit.material='limeOld'; for(const [k,u] of [[4,9.25],[2,2.9]]) s[k].block(u-.35,u+.35,y,y+21.5,0,.18);
      // Steps from the terrace up to the raised floor.
      kit.material='limeAsh'; for(const u of [31.8,10.6]) for(let i=0;i<8;i++) s[3].slab(u-2.6+i*.32,u+.9,y,y+LIFT*(i+1)/8,.05,1.3);
    }},
  // The offices: white piers of tile, windows between them on bands of colour.
  {base:24,floors:[3.6,3.1,3.1,3.5],
    rows:{0:[[glass(1.2,.95,.3,2.7)],...[2.35,2.35,2.45].map(y1=>[sheet(1.2,1,1,y1)])],
      1:[[5.3,11,16.8,22.4,28].map(u=>glass(u,1.6,.35,2.75)),...[2.35,2.35,2.45].map(y1=>[5.3,11,16.8,22.4,28].map(u=>sheet(u,1.28,1,y1)))]},
    look:{wall:'limeOld',band:'limeOld',wide:.03},
    draw:({kit,side,y,detail})=>{
      for(const [k,us,h] of [[0,[1.2],1.04],[1,[5.3,11,16.8,22.4,28],1.32]] as const) { const f=side(k);
        for(const u of us) { kit.material='dressedPale'; for(const [a,b] of [[3.2,4.55],[6.0,7.65],[9.1,10.75],[12.3,13.25]]) f.block(u-h,u+h,y+a,y+b,0,.03);
          if(!detail) for(const [a,b] of [[4.6,5.95],[7.7,9.05],[10.8,12.25]]) bars(kit,f,u,h-.04,y+a,y+b,3,[],'iron'); } }
      kit.material='limeOld'; const f=side(1); f.block(0,3.6,y+3,y+13.3,0,.12); for(const u of [8.15,13.9,19.6,25.2]) f.block(u-1.35,u+1.35,y+3,y+13.3,0,.12);
    }},
  {base:24,floors:[3.6,3.1,2.9],
    rows:{3:[[],[glass(3.8,.95,1,2.35)],[glass(3.8,.95,1,2.35)]],2:[[],...[0,1].map(()=>[glass(3,1.2,1,2.35),glass(8.7,1.2,1,2.35),glass(14.4,1.2,1,2.35)])]},
    look:{wall:'limeOld',band:'limeOld',wide:.03},
    draw:({kit,side,y})=>{ const f=side(3); kit.material='dressedPale'; for(const [a,b] of [[3.2,4.55],[6,7.65],[9.1,9.55]]) f.block(2.8,4.8,y+a,y+b,0,.03); }},
  // The podium under both: a white wall on the road with long lights behind white bars, a yellow rail round the terrace.
  {base:23,floors:[4.05],
    rows:{16:[[4.5,11.6,18.7,25.8,32.9].map(u=>sheet(u+1.6,3,2.05,3.1))],12:[[2.2,5.8,9.4,13].map(u=>glass(u,1.2,2.2,3.4))]},
    look:{wall:'limeOld',band:'limeOld',wide:.05},
    draw:({kit,side,y,detail})=>{
      const f=side(16), terrace=[16,15,14,13,12,6].map(side);
      if(!detail) { kit.material='ironWhite'; for(const u of [4.5,11.6,18.7,25.8,32.9]) { for(let m=u-1.4;m<u+4.61;m+=.24) f.block(m-.02,m+.02,y+2.02,y+3.13,.02,.06); for(const at of [2.1,2.6,3.05]) f.block(u-1.4,u+4.6,y+at-.02,y+at+.02,.02,.06); } }
      kit.material='limeOld'; for(const s of terrace) s.slab(0,s.l,y+4.05,y+4.3,-.2,.02);
      for(const s of terrace) rail(kit,[s.at(0,-.1),s.at(s.l,-.1)],y+4.3,'ochre',detail,.8,1.5);
    }},
];

const levels=new Map<number,Level[]>([[821101818,avenida],[1107044073,urbano],[100671775,beira]]);
const EAVES=new Map<number,number>([[821101818,86.4],[1107044073,42.3],[100671775,48.6]]);
const partsOf=(h:House)=>{ const parts=h.front?.profile?.parts; return parts?.[0]?.eaves===EAVES.get(h.seed) ? parts : undefined; };

/** The surveyed levels with the floors they really stand on. The roof of the upper Avenida building runs out over its walls. */
export function avenida496House(h:House):House {
  const own=levels.get(h.seed), parts=own && partsOf(h);
  if (!own || !parts || parts[0].base!=null) return h;
  const next=parts.map((p,i):RoofPart=>{
    const part={...p,base:own[i].base};
    if (h.seed!==821101818 || i>1) return part;
    if (i===1) return {...part,finish:'slate'};
    return {...part,finish:'slate',ring:[HALL,...NOOK,HALL_END,...p.ring.slice(2)],edges:[0,-1,-1,-1,...p.edges.slice(1)],
      over:[[1,73],[2,73],[3,73],...(p.over ?? []).map(([k,low]):[number,number]=>[k+3,low])]};
  });
  return {...h,front:{...h.front!,profile:{...h.front!.profile!,parts:next}}};
}

export function avenida496Wing(h:House,look:Look,wing:RoofPart):Look|undefined {
  const i=levels.has(h.seed) ? partsOf(h)?.indexOf(wing) ?? -1 : -1, own=levels.get(h.seed)?.[i];
  if (!own) return;
  const {ring}=wing, floors=own.floors, tops=floors.map((_,j)=>own.base+floors.slice(0,j).reduce((a,b)=>a+b,0));
  /** Which side of the level this is: the one whose middle it stands on. */
  const sideOf=(s:Side)=>{ const m=s.f.at(0,0,0); let best=0, near=Infinity;
    ring.forEach((a,k)=>{ const b=ring[(k+1)%ring.length], r=Math.hypot((a[0]+b[0])/2-m.x,(a[1]+b[1])/2-m.z); if(r<near) { near=r; best=k; } }); return best; };
  return {...look,...plain,low:undefined,base:undefined,wall:'limeAsh',band:'limeAsh',wide:.05,...own.look,roof:look.roof,floors:[...floors],lowerStoreys:0,lower:undefined,
    holes:(s,j,l)=>{
      const row=own.rows[sideOf(s)]?.[j] ?? (own.rows[sideOf(s)] || (!j && own.base<look.floors[0]+h.floor && s.above==null) ? [] : unseen(l,floors[j]));
      return row.filter(o=>s.above==null || tops[j]+o.y0>=s.above+.3).sort((a,b)=>a.u-b.u).map(o=>({...o,u:o.u-l/2}));
    },
    wingFront:own.draw && ((f,at,_top,detail)=>own.draw!({kit:f.kit,side:k=>wallOf(f.kit,ring,k),y:at[0],detail}))};
}
