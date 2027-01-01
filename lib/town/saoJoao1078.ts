import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { along, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';

// Rua de São João, east side, 1934: the tall corner house and its long neighbour before the arch of the bishop. Pulled down after 1943 (data/gone-houses.json, sao-joao-g-…).
// Off the photograph of 1933-37 (alta-46, and a clearer print of it, alta-153), its camera worked out in ticket 1048: eye at (73.5, 47.8), 93.1 m, 2414 px to a print 2231 wide.
// Metres along a wall from its left end; heights here are over the sea and are taken down to the floor of the house.
const CORNER=1836204457, LONG=973148210, BASE=90.75;
const sash={pane:'sash',grid:[2,4]} as const, tall={pane:'casement',grid:[2,4]} as const;

const sheets:Record<number,(h:House)=>Sheet>={
  // Five storeys, two bays to the street. A balcony to each window of the first floor, one along the whole front on the third, one more on the cornice under the top storey.
  [CORNER]:h=>{ const k=h.floor,bays=[3.6,9.65],side=[2.3,6.6,10.9,15.2],y=(a:number)=>a-k;
    return {floors:[3,4.1,4.3,4.6,2.9],
      rows:{0:[bays.map(u=>d(u,.65,y(93.1),{colour:'timberDark'})),
          bays.map(u=>w(u,.58,y(93.86),y(96.95),{...tall,balcony:'iron',rail:[u-1.3,u+1.3]})),
          along(bays,.58,y(98.65),y(100.75),sash),
          along(bays,.58,y(102.16),y(105.2),tall),
          bays.map((u,i)=>w(u,.58,y(106.76),y(108.95),{...tall,...(!i && {balcony:'iron' as const,rail:[.12,12.75] as const})}))],
        1:[[],along(side,.36,y(95.25),y(97),sash),along(side,.36,y(99.15),y(100.95),sash),along(side,.36,y(103),y(104.8),sash),along(side,.36,y(107.35),y(108.85),sash)],3:[[],[],[],[],[]]},
      look:{wall:'limeCream',band:'limeOld',wide:.13},
      draw:({wall,y:o,detail})=>{ gallery(wall(0),o+102.15-k,detail);for(const i of [0,1]) { const f=wall(i),at=o+106.75-k;f.kit.material='limeOld';
        // the mouldings under the balcony on the cornice: three steps, the top one widest
        if(!i) for(const [a,b,out] of [[-.95,-.62,.12],[-.62,-.3,.26],[-.3,-.03,.42]] as const) f.block(0,f.l,at+a,at+b,0,out);
        eaves(f,o+109.65-k); } }}; },
  // Four storeys: doors to the street, a low row over them, tall windows with one balcony before two of them, a row under the eaves.
  [LONG]:h=>{ const k=h.floor,bays=[1.6,4.3,7,9.7,12.4,15.1],y=(a:number)=>a-k;
    return {floors:[3.9,2.05,3.1,3.2],
      rows:{0:[bays.map(u=>d(u,.45,y(94.2),{colour:'timberDark'})),along(bays,.42,y(94.95),y(96.05),{pane:'sash',grid:[2,2]}),
          bays.map((u,i)=>w(u,.42,y(96.72),y(99.15),{...tall,...(i===4 && {balcony:'iron' as const,rail:[11.4,16.1] as const})})),
          along(bays,.42,y(99.95),y(101.5),sash)],1:[[],[],[],[]]},
      look:{wall:'white',band:'stoneOld',wide:.13},
      draw:({wall,y:o})=>eaves(wall(0),o+103-k)}; },
};
/** The long balcony: along the whole front, on past the corner and back to the side wall. */
const gallery=(f:Wall,y:number,detail:number)=>{
  const a=.1,b=f.l+.55,out=.7,back=-.43,top=y+1,t=.02,step=detail ? .6 : .13;
  f.kit.material='limeOld';f.block(a,b,y-.2,y,0,out);f.block(f.l,b,y-.2,y,back,0);f.block(a+.1,b-.12,y-.38,y-.2,0,out-.18);
  f.kit.material='iron';
  for(const h of [y+.08,top-.16,top] as const) { f.block(a,b,h-t,h+t,out-.05,out-.01);f.block(b-.05,b-.01,h-t,h+t,back,out);f.block(a+.01,a+.05,h-t,h+t,0,out);f.block(f.l,b,h-t,h+t,back+.01,back+.05); }
  const bar=(u:number,o:number)=>f.block(u-.01,u+.01,y,top,o-.01,o+.01);
  for(let u=a+.03;u<b;u+=step) bar(u,out-.03);
  for(let o=out-.03;o>back;o-=step) { bar(b-.03,o);if(o>0) bar(a+.03,o); }
  for(let u=f.l+.05;u<b;u+=step) bar(u,back+.03);
};
/** A plain cornice under the tiles. */
const eaves=(f:Wall,y:number)=>{ f.kit.material='limeOld';f.block(0,f.l,y-.4,y-.16,0,.1);f.block(0,f.l,y-.16,y,0,.24); };

/** The roofs are not in the photograph: low slopes from the walls, the corner house with its ridge along the lane. */
const roofs:Record<number,(h:House)=>{ eaves:number; ridge:number; slopes:[number,number,number][]; groups:number[][] }>={
  [CORNER]:h=>{ const r=h.outline!,y=109.65,p=(e:number)=>[...plan(r,e).pitch(y,.4,0,r[0])] as [number,number,number];return {eaves:y,ridge:y+1.5,slopes:[p(0),p(1),p(3)],groups:[[0,1,2]]}; },
  [LONG]:h=>{ const f=plan(h.outline!),y=103,k=.42,deep=13;return {eaves:y,ridge:y+k*deep/2,slopes:[[...f.pitch(y,k)],[...f.pitch(y+k*deep,-k)]] as [number,number,number][],groups:[[0,1]]}; },
};

export const saoJoao1078Seeds=Object.keys(sheets).map(Number);
const mine=(h:House)=>!!sheets[h.seed] && !!h.outline && !h.lidar;
export const saoJoao1934Plot=(h:House):House=>{
  if(!mine(h) || h.front) return h;
  const {eaves:y,ridge}=roofs[h.seed](h);
  return {...h,floor:BASE,floors:h.seed===CORNER ? 5 : 4,front:{from:1934,whole:true,frame:'white',wall:'white',roof:'eaves',profile:{eaves:y,ridge}}};
};
export const saoJoao1934=(h:House,look:Look):Look=>{
  if(!mine(h)) return look;
  const {slopes,groups}=roofs[h.seed](h);
  return {...dress(h,look,sheet(h,sheets[h.seed](h))),chimneys:1,roof:{...look.roof,compound:{slopes,groups}}};
};
