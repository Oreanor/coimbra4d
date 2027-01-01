import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { plan, turned } from './surveyKit.ts';
import { door, each, french, head, pane, sheet as drawn, shop, type Wall } from './vieira523.ts';

// Rua Antero de Quental, the half from Rua Tenente Valadim to Rua António Vasconcelos, 2026 (ticket 555).
// Fronts off the Street View of March 2022 and June 2026, laid on the walls by the corners of the houses; roofs off the laser of 2024. See dossiers/today/rua-antero-de-quental/round-555.md. Heights are over the sea, metres along the street wall from its left end.

/** What each roof was before, so that a later survey is never overwritten. */
const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;
type Tilt=readonly [y:number,along:number,into:number];
const planes=(r:P[],list:readonly Tilt[]):RoofPlane[]=>{ const p=plan(r); return list.map(([y,along,into])=>p.pitch(y,into,along)); };
const flat=(y:number):RoofPlane=>[0,0,y];

/** Houses whose ground floor is recorded two or three metres over the pavement of the pictures: the land is drawn too high there. */
const pavement:Record<number,number>={121120105:74.3,466310839:74,596585701:73.9,571723057:73.45};
export const antero555House=(h:House):House=>{ 
  let to=roofed(h); const y=pavement[h.seed], top=h.seed in fronts ? head(to) : undefined;
  if(y && to.floor>y+1) to={...to,floor:y};
  // The storeys are measured over the sea: keep them from being stretched to an eave recorded a little higher or lower.
  return top && Math.abs(top-to.lidar!.eaves)<1 && Math.abs(top-to.lidar!.eaves)>.02 ? {...to,lidar:{...to.lidar!,eaves:Math.round(top*100)/100}} : to; };
const roofed=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  switch(h.seed) {
    // 2793. A villa with a tower of its own pyramid by the street, a hipped body behind it and a wing to the yard.
    case 2031381051: return was(h) && r.length===8 ? {...h,lidar:{eaves:89.3,ridge:92.8,compound:{
      slopes:planes(r,[[89,.7,0],[94.7,-.5,0],[87.1,0,.6],[96.9,0,-.57],[93.1,-.55,0],[97.6,0,-.5],[90,1.1,0],[95.6,-1.1,0],[89.7,0,1.05],[96,0,-1.1]]),
      groups:[[6,7,8,9],[0,1,2,3],[0,4,5,2]]}}} : h;
    // 2098. Two square towers with battlements, a mansard between them, a low wing at the right end and a well on the left.
    case 1444864299: {
      if(!was(h,84.6) || r.length!==9) return h;
      const p=plan(r), a=p.at(18.35,0), b=p.at(18.35,4.95), main=[r[0],a,b,...r.slice(4)], low=[a,r[1],r[2],r[3],b];
      return {...h,lidar:{eaves:82.3,ridge:88.6,parts:[
        {ring:main,edges:[0,-1,3,4,5,6,7,8],eaves:82.3,ridge:87,planes:planes(main,[[81.7,0,1.5],[83.7,0,.5],[83.7,.42,0],[89.2,0,-.3],[95.3,-.476,-.511]]),
          caps:[{ring:p.box(.05,4.3,.05,5.6),plane:flat(87.7),finish:'tile'},{ring:p.box(1.2,4,7,9.5),plane:flat(81.5),sunken:true},
            {ring:turned([p.at(13,.05),p.at(18.3,.05),p.at(18.3,4.9),p.at(14.7,8.2),p.at(13,6.6)]),plane:flat(88),finish:'tile'}]},
        {ring:low,edges:[0,1,2,-1,-1],eaves:78.5,ridge:78.5,finish:'gravel'}]}};
    }
    // 786. Hipped round the corner; the lift head stands on the back.
    case 1418930131: return was(h,87.5) && r.length===9 ? {...h,lidar:{eaves:87.2,ridge:90.3,compound:{
      slopes:planes(r,[[87.1,0,.42],[87.3,.19,.35],[92.1,-.38,0],[94.8,0,-.42],[93.1,.45,0]]),groups:[[0,1,2,3,4]]}}} : h;
    // 4242. Hipped, with the gabled attic over the door.
    case 973970057: return was(h,82.7) && r.length===6 ? {...h,lidar:{eaves:82,ridge:84.6,compound:{
      slopes:planes(r,[[81.7,0,.42],[87.3,0,-.42]]),groups:[[0,1]],caps:[{ring:plan(r).box(3.7,6.6,.05,5),plane:flat(84),finish:'tile'}]}}} : h;
    // 2898. A ridge along the street; the yard bay is lower.
    case 1194484456: return was(h,88.1) && r.length===8 ? {...h,lidar:{eaves:88.1,ridge:91.5,compound:{
      slopes:planes(r,[[88,0,.62],[94.8,0,-.57]]),groups:[[0,1]]}}} : h;
    // 2751. A ridge along the street, a flatter back.
    case 1307487256: return was(h,89.1) && r.length===4 ? {...h,lidar:{eaves:88.9,ridge:91.8,compound:{
      slopes:planes(r,[[88.7,0,.5],[95.5,0,-.58],[90.6,0,-.09]]),groups:[[0,1],[0,2]]}}} : h;
    // 2957. The middle of the front stands higher, with its own ridge into the house.
    case 370087549: return was(h,86.3) && r.length===4 ? {...h,lidar:{eaves:85.8,ridge:89.5,compound:{
      slopes:planes(r,[[85.5,0,.5],[93.6,0,-.52],[88.2,.5,0],[94,-.5,0]]),groups:[[0,1,2,3]],
      caps:[{ring:plan(r).box(3,8.7,.05,5.5),plane:flat(88.7),finish:'tile'}]}}} : h;
    // 2885. A ridge along the street, a raised attic over the middle of the front.
    case 213268029: return was(h,88) && r.length===4 ? {...h,lidar:{eaves:87.9,ridge:91.2,compound:{
      slopes:planes(r,[[88,0,.43],[95,0,-.5]]),groups:[[0,1]],caps:[{ring:plan(r).box(3.2,7,1.3,6.5),plane:flat(90.8),finish:'tile'}]}}} : h;
    // 3477. Two storeys as high as three beside it.
    case 1865531600: return was(h) && r.length===10 ? {...h,lidar:{eaves:83.5,ridge:85.5,compound:{
      slopes:planes(r,[[83.5,0,.3],[87.4,0,-.31]]),groups:[[0,1]]}}} : h;
    // 2805. The ridge goes into the plot; a flat wing to the yard.
    case 892878234: return was(h,90.5) && r.length===6 ? {...h,lidar:{eaves:90.2,ridge:93.8,compound:{
      slopes:planes(r,[[90.6,.68,0],[97.1,-.67,0],[183.3,0,-6],[89.3,0,0]]),groups:[[0,1,2],[3]]}}} : h;
    // 4122. The row of garages under the high wall: a flat slab, no tiles.
    case 1195559925: return was(h) ? {...h,floor:74.9,lidar:{eaves:77.2,ridge:77.2,compound:{finish:'gravel',slopes:[flat(77.2)],groups:[[0]]}}} : h;
    // 5678. The low hall: its gable faces the street.
    case 2049702119: return was(h) && r.length===6 ? {...h,lidar:{eaves:80,ridge:82.3,compound:{
      slopes:planes(r,[[80.8,.62,0],[83.5,-.42,0]]),groups:[[0,1]]}}} : h;
    // 3975. A round gable in the middle of the front before a ridge along the street.
    case 571723057: return was(h,84.7) && r.length===4 ? {...h,lidar:{eaves:84.3,ridge:86.8,compound:{
      slopes:planes(r,[[85,0,.43],[87.9,0,-.36]]),groups:[[0,1]],caps:[{ring:plan(r).box(3.9,6.6,.05,3.4),plane:flat(86.9),finish:'tile'}]}}} : h;
    // 3850. Hipped over the front, the back wing level.
    case 1906733882: return was(h,91.7) && r.length===6 ? {...h,lidar:{eaves:91.7,ridge:94,compound:{
      slopes:planes(r,[[91.8,.6,0],[96.8,-.47,0],[91.9,0,.75],[95.9,0,-.48]]),groups:[[0,1,2,3]]}}} : h;
  }
  return h;
};

type Draw={kit:MeshKit;f:Wall;v:(sea:number)=>number;detail:number};
/** Bars on a slab, from a to b. */
const rail=(kit:MeshKit,f:Wall,a:number,b:number,y:number,at:number,detail:number,of='ironWhite',high=.9)=>{
  kit.material=of; for(const t of [.04,high-.05]) f.block(a,b,y+t,y+t+.05,at-.03,at+.02);
  const n=Math.max(1,Math.round((b-a)/(detail>1 ? .8 : detail ? .35 : .15)));
  for(let i=0;i<=n;i++) f.block(a+(b-a-.02)*i/n,a+(b-a-.02)*i/n+.02,y+.05,y+high,at-.01,at+.01);
};
/** A slab with a rail round three sides. */
const balcony=(d:Draw,a:number,b:number,y:number,out:number,slab:string,of='ironWhite')=>{
  const {kit,f,v,detail}=d; kit.material=slab; f.block(a,b,v(y)-.2,v(y),0,out); rail(kit,f,a,b,v(y),out-.04,detail,of);
  kit.material=of; for(const u of [a,b-.03]) { f.block(u,u+.03,v(y)+.85,v(y)+.9,0,out); if(detail<2) for(let t=.15;t<out-.1;t+=.15) f.block(u,u+.02,v(y),v(y)+.88,t,t+.02); }
};
/** Stone balusters under a handrail. */
const balusters=({kit,f,v,detail}:Draw,a:number,b:number,y:number,at:number,of='stoneOld',high=.85)=>{
  kit.material=of; f.block(a,b,v(y)+high-.13,v(y)+high,at-.2,at+.04); for(const u of [a,b-.2]) f.block(u,u+.2,v(y),v(y)+high,at-.18,at+.02);
  const n=Math.max(1,Math.round((b-a-.4)/(detail>1 ? .9 : .24))); for(let i=0;i<n;i++) { const u=a+.2+(b-a-.4)*(i+.5)/n; f.block(u-.05,u+.05,v(y),v(y)+high-.13,at-.13,at-.03); }
};
/** A carved head over an opening: a shelf and a low rounded crown. Simple relief, without the ornament itself. */
const crown=({kit,f,v,detail}:Draw,u:number,half:number,y:number,of='stoneOld',high=.35)=>{
  kit.material=of; f.block(u-half,u+half,v(y),v(y)+.1,0,.16); if(detail>1) return;
  for(const [k,t] of [[.72,.35],[.5,.7],[.24,1]]) f.block(u-half*k,u+half*k,v(y)+.1,v(y)+.1+high*t,0,.1);
};
/** Stone round a pair of lights, with a mullion, a sill on brackets and a head. */
const paired=(d:Draw,u:number,half:number,y0:number,y1:number)=>{
  const {kit,f,v}=d; kit.material='stoneOld';
  for(const [a,b] of [[u-half-.25,u-half],[u-.13,u+.13],[u+half,u+half+.25]]) f.block(a,b,v(y0),v(y1)+.3,0,.1);
  f.block(u-half-.35,u+half+.35,v(y0)-.16,v(y0),0,.2); for(const t of [-half,half]) f.block(u+t-.12,u+t+.12,v(y0)-.36,v(y0)-.16,0,.14); crown(d,u,half+.3,y1+.28);
};
/** A dormer standing on the slope behind the eave: two cheeks, a light and a small gable. */
const dormer=({kit,f,v}:Draw,u:number,half:number,y0:number,y1:number,at:number,wall:string,gable=.4)=>{
  kit.material=wall; f.slab(u-half,u+half,v(y0),v(y1),at-1.3,at); pane(kit,f,u,half-.22,v(y0)+.18,v(y1)-.12,at);
  kit.material='tile'; const n=4; for(let i=0;i<n;i++) { const k=1-i/n; f.slab(u-(half+.14)*k,u+(half+.14)*k,v(y1)+gable*i/n,v(y1)+gable*(i+1)/n,at-1.35,at+.1); }
};
/** The wall by the pavement with what stands on it, `out` before the house. */
const before=(f:Wall,out:number):Wall=>({...f,block:(a,b,y0,y1,d0,d1)=>f.slab(a,b,y0,y1,out+d0,out+d1),panel:(a,b,y0,y1,at)=>f.panel(a,b,y0,y1,out+at)});
/** A light that shares its axis with a taller one on the same storey: in the plinth, or over the leaves of a door. Drawn on the wall, not cut. */
type Small=Hole & {small:true;bars:boolean};
const low=(u:number,half:number,y0:number,y1:number,frame='stoneOld',bars=true):Small=>({...w(u,half,y0,y1,{frame,pane:'plain'}),small:true,bars});
const over=(u:number,half:number,y0:number,y1:number,frame='white'):Small=>low(u,half,y0,y1,frame,false);
/** Leaves of boards up to the head, from the pavement. */
const leaf=(u:number,half:number,top:number,colour:string):Hole=>({...boards(u,half,top,colour),y0:-99});
/** A door up its own steps, which are drawn with the front. */
const inner=(u:number,half:number,y0:number,y1:number,colour:string):Hole=>w(u,half,y0,y1,{pane:'shutter',colour});
const isSmall=(o:Hole):o is Small=>'small' in o;
const sheet=(h:House,levels:number[],rows:Record<number,Hole[]>,look:Partial<Look>,draw:NonNullable<Parameters<typeof drawn>[4]>,more:Partial<Front>={}):Front=>{
  const front=drawn(h,levels,Object.fromEntries(Object.entries(rows).map(([k,all])=>[k,all.filter(o=>!isSmall(o))])),look,d=>{
    draw(d); const {kit,f,v,detail}=d;
    for(const o of (rows[0] ?? []).filter(isSmall)) {
      pane(kit,f,o.u,o.half,v(o.y0),v(o.y1),.075,o.frame); if(!o.bars || detail>1) continue;
      kit.material='iron'; const n=detail ? 3 : 7; for(let i=1;i<n;i++) { const u=o.u-o.half+2*o.half*i/n; f.block(u-.012,u+.012,v(o.y0),v(o.y1),.12,.145); }
    }
  },more);
  // Under a gable the roof is met high over the middle of the wall: the last storey still ends where it was measured.
  const top=levels.at(-1)!, from=levels.at(-2) ?? h.floor; if(Math.abs(front.floors.at(-1)!-(top-from))>1) front.floors[front.floors.length-1]=top-from;
  return front;
};
const G={frame:'white',grid:[2,3] as const};
const B={pane:'plain' as const,frame:'white',rollerFinish:'white'};

/** 5373 and 5188: twins with a tall door between two windows, small lights with flower boxes under the eave. */
const twin=(wall:string,colour:string,us:number[],levels:number[],frame:string)=>(h:House):Front=>{
  const [a,m,b]=us;
  return sheet(h,levels,{0:[leaf(m,.5,77.5,colour),over(m,.44,77.6,78.15,'stoneOld'),...each([a,b],u=>low(u,.43,74.5,75.15,'dark')),...each([a,b],u=>w(u,.46,76.57,78.2,{frame,grid:[2,2]})),...each(us,u=>w(u,.46,79.8,80.5,{frame,grid:[2,1]}))]},
    {wall,band:'stone',wide:.14},d=>{ const {kit,f,v,detail}=d;
      kit.material='stoneOld'; for(const [p,q] of [[0,m-.75],[m+.75,f.l]]) f.block(p,q,v(72),v(75.45),0,.05);
      for(const u of us) { f.block(u-.16,u+.16,v(78.3),v(78.68),0,.15); f.block(u-.78,u+.78,v(79.3),v(79.42),0,.3); rail(kit,f,u-.76,u+.76,v(79.42),.28,detail,'iron',.3); }
      if(detail<2) for(const u of [a,b]) { kit.material='iron'; for(let i=0;i<=8;i++) f.block(u-.6+i*.15-.01,u-.6+i*.15+.01,v(74.3),v(75.35),.07,.09); f.block(u-.62,u+.62,v(75.28),v(75.32),.07,.09); f.block(u-.62,u+.62,v(74.35),v(74.39),.07,.09); }
      kit.material='white'; f.block(0,f.l,v(80.72),v(80.9),0,.2);
    });
};
/** 3477 and 4242: paired lights in carved stone, a tall door under its own light, barred lights in the plinth. */
const villa=(wall:string,levels:number[],left:number,at:number,right:number,half:number,colour:string,upper:Hole[],draw:(d:Draw)=>void)=>(h:House):Front=>{
  const pair=(u:number)=>[u-half/2-.07,u+half/2+.07].map(t=>w(t,half/2-.1,76.6,78.75,{frame:'white',grid:[2,3]})), cellar=(u:number)=>[u-.6,u+.6].map(t=>low(t,.42,74.5,75.15));
  return sheet(h,levels,{0:[leaf(at,.58,77.65,colour),over(at,.52,78.05,78.8,colour),...pair(left),...pair(right),...cellar(left),...cellar(right),...upper]},
    {wall,band:'stoneOld',wide:.13},d=>{ const {kit,f,v}=d;
      kit.material='stoneOld'; for(const [a,b] of [[0,at-.85],[at+.85,f.l]]) { f.block(a,b,v(71.5),v(75.8),0,.07); f.block(a,b,v(75.75),v(75.9),0,.12); }
      for(const s of [-1,1]) f.block(at+s*.72-.13,at+s*.72+.13,v(73),v(78.9),0,.12); f.block(at-.95,at+.95,v(77.68),v(77.92),0,.24); crown(d,at,.85,79,'stoneOld',.2);
      for(const u of [left,right]) { paired(d,u,half,76.55,78.78); f.block(u-1.3,u+1.3,v(74.22),v(74.4),0,.16); }
      draw(d);
    });
};

const fronts:Record<number,(h:House)=>Front>={
  // 2793, nº 162–164. Pink between white rusticated piers: the tower with an arched light and a balcony, the gallery of three arches with a terrace on it.
  2031381051:h=>sheet(h,[84.9,89.9],{0:[w(2.5,.8,82.15,83.85,{frame:'white',grid:[3,2],rise:.55}),french(2.5,.52,85.2,87.35,1.2,3.95,{frame:'white',grid:[2,3],rise:.3})],
    2:[w(4,1.1,80.7,82.9,{frame:'white',grid:[2,2],rise:.4}),french(4,.75,85.75,87.5,3,5,{frame:'white',rise:.35,balcony:undefined,rail:undefined})]},
    {wall:'pink',band:'stone',wide:.2},({kit,f,v,side,detail}:Draw & {side:(k:number)=>Wall})=>{
      const g=side(2);
      kit.material='white'; for(const [a,b] of [[0,1.15],[3.9,f.l]]) { f.block(a,b,v(77),v(85.4),0,.14); f.block(a,b,v(86.55),v(86.8),0,.2); f.block(a+.3,b-.3,v(85.4),v(86.55),0,.1); }
      if(detail<2) { kit.material='stone'; for(let y=80;y<85.2;y+=.5) for(const [a,b] of [[0,1.15],[3.9,f.l]]) f.block(a,b,v(y),v(y)+.04,.14,.16); }
      kit.material='white'; f.block(-.1,f.l+.1,v(89.25),v(89.95),0,.32);
      // A wide arch of stone over the balcony.
      kit.material='stone'; const n=detail>1 ? 7 : 15; for(let i=0;i<=n;i++) { const t=Math.PI*i/n, u=2.52-1.5*Math.cos(t), y=86.95+1.6*Math.sin(t); f.block(u-.2,u+.2,v(y)-.2,v(y)+.2,0,.1); }
      for(const u of [1.45,3.5]) f.block(u,u+.16,v(84.5),v(85.1),0,.5);
      // The gallery before the wing.
      const d:Draw={kit,f:g,v,detail}, top=85.4, from=1.3, to=g.l, out=2.1;
      kit.material='stone'; g.slab(from,to,v(top)-.35,v(top),0,out); balusters(d,from,to,top,out);
      const us=[from,from+(to-from)/3,from+(to-from)*2/3,to-.24];
      for(const u of us) g.slab(u,u+.24,v(80.6),v(84),out-.3,out-.06);
      for(let k=0;k<3;k++) { const a=us[k]+.24,b=us[k+1],m=(a+b)/2,r=(b-a)/2; const q=detail>1 ? 4 : 10; for(let i=0;i<q;i++) { const x=a+(b-a)*i/q,x1=a+(b-a)*(i+1)/q,t=Math.min(1,Math.abs((x+x1)/2-m)/r); g.slab(x,x1,v(84)+r*.85*Math.sqrt(1-t*t),v(top)-.3,out-.3,out-.06); } }
      for(const u of us) g.slab(u-.03,u+.27,v(84),v(top)-.3,out-.3,out-.06);
      // The wall by the pavement with its two gates and the iron rail.
      const s=before(f,2.9);
      kit.material='limeAsh'; for(const [a,b,y] of [[-2.1,1.55,70],[1.55,5.7,80.35],[5.7,9.55,70],[9.55,13.3,80.5],[13.3,15.6,70]]) s.block(a,b,y>75 ? v(y) : v(74),v(82),-.35,0);
      kit.material='white'; s.block(-2.1,15.6,v(82),v(82.15),-.4,.08);
      kit.material='doorGreen'; for(const [a,b,y] of [[1.55,5.7,80.4],[9.55,13.3,80.55]]) s.block(a,b,v(74.5),v(y),-.25,-.12);
      kit.material='white'; for(const [a,b,y] of [[1.55,5.7,80.35],[9.55,13.3,80.5]]) { for(const [p,q] of [[a-.22,a],[b,b+.22]]) s.block(p,q,v(74.5),v(y),0,.08); for(const [k,t] of [[1,.18],[.75,.34],[.45,.46]]) s.block((a+b)/2-(b-a+.44)/2*k,(a+b)/2+(b-a+.44)/2*k,v(y),v(y)+t,0,.08); }
      kit.material='stone'; for(const [a,b] of [[-2.1,1.3],[5.95,9.3],[13.55,15.6]]) s.block(a,b,v(74.5),v(79),0,.06);
      for(const u of [-1.9,3.6,9.2,15.3]) { s.block(u-.2,u+.2,v(82.15),v(83.3),-.35,.05); } rail(kit,s,-1.7,15.1,v(82.15),-.15,detail,'iron',.95);
    }),
  // 2098, nº 167. Ochre, two towers with battlements and tile friezes, between them a dark red mansard.
  1444864299:h=>{
    const F={frame:'doorMaroon',grid:[2,2] as const};
    return sheet(h,[82.1],{0:[leaf(6.45,.72,79.95,'wine'),low(6.43,.66,80.3,80.93,'iron'),...each([1.52,3.05,14.8,16.65],u=>w(u,.5,79.05,80.95,F)),...each([9.05,11.58],u=>w(u,.52,79.05,80.97,F)),
      ...each([9.05,11.7],u=>low(u,.5,76.25,77.3)),low(15.75,.46,76.2,77.1)]},
      {wall:'ochre',band:'stoneOld',wide:.19},d=>{ const {kit,f,v,detail}=d;
        kit.material='limeAsh'; for(const [a,b] of [[.35,4.1],[4.75,5.5],[7.35,13.1],[13.7,18.2]]) f.block(a,b,v(71),v(78.05),0,.05);
        kit.material='stoneOld'; for(const [a,b] of [[0,.35],[4.1,4.75],[13.1,13.7],[18.05,18.4]]) f.block(a,b,v(71),v(78.3),0,.12); f.block(0,18.4,v(78),v(78.12),0,.07);
        kit.material='stoneOld'; for(const u of [2.3,15.72]) { kit.material='stoneOld'; f.block(u-1.5,u+1.5,v(78.78),v(78.98),0,.2); for(const s of [-1,1]) f.block(u+s*.6-.1,u+s*.6+.1,v(82.9),v(85.15),0,.1); f.block(u-.7,u+.7,v(84.97),v(85.17),0,.1); f.block(u-.75,u+.75,v(82.75),v(82.95),0,.2); pane(kit,f,u,.5,v(82.97),v(84.95),.02,'doorMaroon'); }
        kit.material='white'; for(const [a,b] of [[0,.4],[4.15,4.65],[13.1,13.6],[18,18.4]]) for(let i=0,y=78.3;y<86;y+=.42,i++) f.block(a,b+(i%2 ? .12 : 0),v(y),v(y)+.38,0,.08);
        kit.material='azulejo'; for(const [a,b] of [[.45,4.15],[13.65,18]]) { f.block(a,b,v(81.72),v(81.98),0,.03); f.block(a,b,v(85.62),v(86.02),0,.03); }
        kit.material='white'; for(const [a,b] of [[-.1,4.7],[13,18.5]]) { f.block(a,b,v(86.15),v(86.9),0,.3); }
        f.block(4.65,13.1,v(81.65),v(82.15),0,.2); f.block(4.65,13.1,v(81.15),v(81.3),0,.08);
        // Battlements; the middle of each tower is stepped up.
        const merlons=(a:number,b:number,y:number,at:number)=>{ const n=Math.round((b-a)/(detail>1 ? 1.2 : .6)); for(let i=0;i<n;i++) f.slab(a+(b-a)*i/n,a+(b-a)*(i+.55)/n,v(y),v(y)+.4,at-.22,at); };
        for(const [a,b] of [[-.1,4.7],[13,18.5]]) { kit.material='white'; f.slab(a,b,v(86.9),v(87.35),.05,.3); merlons(a,b,87.35,.3); const m=(a+b)/2; f.slab(m-1,m+1,v(87.35),v(88.15),.08,.28); merlons(m-1,m+1,88.15,.28); kit.material='ochre'; f.block(m-.8,m+.8,v(87.45),v(88),.28,.3); }
        kit.material='white'; f.slab(4.7,13,v(82.15),v(82.45),-.02,.2); merlons(4.7,13,82.45,.2);
        kit.material='doorMaroon'; f.slab(4.7,13,v(82.3),v(84.3),-1.5,-1.4);
        for(const [u,round] of [[6.5,true],[9.15,false],[11.15,false]] as const) { kit.material='white'; f.slab(u-.65,u+.65,v(82.6),v(84),-1.4,-.95); pane(kit,f,u,.42,v(82.85),v(83.75),-.95); if(round) { kit.material='doorMaroon'; f.slab(u-.8,u+.8,v(84),v(84.15),-1.4,-.8); f.slab(u-.5,u+.5,v(84.15),v(84.35),-1.4,-.8); } }
      },{parts:'front'}); },
  // 2898, nº 170. Yellow over pale stonework, hoods of tiles, a stone balcony, a gable with a rounded light over the middle.
  1194484456:h=>{
    const F={frame:'doorGreen',grid:[4,4] as const,rise:.12};
    return sheet(h,[79.45,83.6,87.6],{0:[w(2.72,.5,77.15,78.8,F),leaf(5.5,.5,78.38,'doorGreen'),over(5.5,.44,78.46,78.8),w(8.5,.5,77.15,78.8,F),w(2.7,.52,81,82.65,F),french(5.55,.54,79.95,82.7,4.4,7.55,{...F,balcony:undefined,rail:undefined}),w(8.45,.52,81,82.65,F),
      ...each([2.72,5.53,8.43],u=>w(u,.5,84.75,86.35,F))],
      1:[w(2,.45,84.8,86.3,F),w(4.8,.4,84.8,86.2,F),w(2,.45,81,82.7,F),w(4.8,.4,81,82.5,F)],7:[...each([3,6.5,9.8],u=>w(u,.42,81.1,82.5,F)),...each([3,6.5,9.8],u=>w(u,.42,84.9,86.2,F))]},
      {wall:'yellow',band:'limeAsh',wide:.2},d=>{ const {kit,f,v,detail}=d;
        kit.material='limeGrey'; for(const [a,b] of [[0,2.1],[3.35,4.9],[6.1,7.9],[9.1,f.l]]) f.block(a,b,v(73),v(79.1),0,.05); for(const u of [2.72,8.5]) { f.block(u-.62,u+.62,v(73),v(77),0,.05); f.block(u-.85,u+.85,v(76.92),v(77.05),0,.14); }
        kit.material='white'; f.block(0,f.l,v(79.12),v(79.5),0,.12); f.block(0,f.l,v(87.3),v(87.75),0,.3);
        kit.material='limeAsh'; for(let i=0,y=79.6;y<87.2;y+=.5,i++) for(const s of [0,1]) { const e=.55+(i%2 ? .12 : 0); f.block(s ? f.l-e : 0,s ? f.l : e,v(y),v(y)+.46,0,.07); }
        kit.material='tile'; for(const [u,y,half] of [[2.72,86.7,.9],[5.55,86.72,.95],[8.45,86.72,.9],[2.7,82.95,.95],[5.6,82.98,.95],[8.45,82.95,.95]]) { f.block(u-half,u+half,v(y),v(y)+.1,0,.26); f.block(u-half*.6,u+half*.6,v(y)+.1,v(y)+.18,0,.22); }
        kit.material='limeAsh'; for(const u of [2.7,8.45]) for(const y of [80.85,84.6]) f.block(u-.85,u+.85,v(y)-.12,v(y),0,.12); f.block(4.65,6.95,v(84.3),v(84.62),0,.32);
        for(const [u,y] of [[2.72,80.1],[8.45,80.1],[2.72,83.9],[8.45,83.9]]) f.block(u-.68,u+.68,v(y),v(y)+.14,0,.04);
        kit.material='stoneOld'; f.block(4.35,7.6,v(79.75),v(79.95),0,.85); for(const u of [4.75,7]) { f.block(u,u+.22,v(79.45),v(79.75),0,.6); } balusters({kit,f,v,detail},4.35,7.6,79.95,.82);
        // The gable over the middle bay, two pillars on the ends of the cornice.
        kit.material='yellow'; f.slab(2.95,8.15,v(87.7),v(90.3),-.4,.05); for(const [k,y] of [[.75,90.3],[.5,90.8],[.25,91.3]]) f.slab(5.55-2.6*k,5.55+2.6*k,v(y),v(y)+.5,-.4,.05);
        kit.material='white'; f.block(2.95,8.15,v(89.1),v(89.35),.05,.12); pane(kit,f,5.55,.5,v(88.45),v(89.9),.06,'doorGreen'); f.block(4.6,6.5,v(88.15),v(88.3),.05,.4);
        kit.material='tile'; f.block(4.6,6.5,v(90.1),v(90.24),.05,.3); for(let i=0;i<6;i++) for(const s of [-1,1]) { const u=5.55+s*(2.75-i*.46), q=5.55+s*(2.75-(i+1)*.46); f.slab(Math.min(u,q),Math.max(u,q),v(90.35)+i*.26,v(90.35)+i*.26+.24,-.45,.25); }
        for(const [a,b] of [[-.25,2.9],[8.2,f.l+.25]]) f.slab(a,b,v(87.9),v(88.15),-.2,.45);
        kit.material='white'; for(const u of [.1,f.l-.6]) f.slab(u,u+.5,v(88.1),v(89.6),-.45,.05);
        // The garages between this house and the next.
        const s=before(f,0); kit.material='limeAsh'; s.block(f.l,f.l+4.6,v(74),v(78.6),-3.2,0); kit.material='white'; s.block(f.l,f.l+4.65,v(78.6),v(78.8),-3.2,.1); s.block(f.l,f.l+4.6,v(78.8),v(80.4),-.3,-.1);
        kit.material='doorGreen'; for(const [a,b] of [[f.l+.35,f.l+3],[f.l+3.45,f.l+4.3]]) s.block(a,b,v(74),v(78),0,.03);
        // The arched gate at the left end.
        kit.material='limeGrey'; f.block(-1.35,-1.12,v(74),v(79.2),-.3,.02); f.block(-1.12,0,v(78.3),v(79.2),-.3,.02); kit.material='doorGreen'; f.block(-1.1,-.02,v(74.6),v(77.4),-.2,-.14);
      }); },
  // 2751, nº 174–178. Coral red between white piers: arched lights in heavy stone, hoods over the first floor, one iron balcony, three dormers.
  1307487256:h=>{
    const F={frame:'white',grid:[2,2] as const};
    return sheet(h,[79,83.9,88.6],{0:[...each([2.3,8.55],u=>w(u,.47,75.5,77.5,{...F,rise:.16})),w(5.2,.8,75.5,77.55,{...F,rise:.22}),w(2.25,.5,80.3,82.4,F),french(5.2,.5,79.1,82.42,3.8,6.75,F),w(8.45,.5,80.3,82.4,F),...each([2.13,5.33,8.3],u=>w(u,.49,85,87,F))],
      1:[w(3.4,.45,80.6,82.4,F),w(7,.45,80.4,82.3,F),w(3.4,.45,85.1,86.7,F),w(7,.45,85.1,86.7,F)],3:[...each([6,7.6],u=>w(u,.42,77.2,79,F)),...each([6,7.6],u=>w(u,.42,81.4,83,F)),w(11.5,.5,80.6,82.4,F),w(11.7,.45,85.1,86.7,F)]},
      {wall:'coral',band:'stone',wide:.2},d=>{ const {kit,f,v,detail}=d;
        kit.material='stone'; f.block(0,f.l,v(72),v(75.15),0,.1);
        kit.material='white'; for(const [a,b] of [[0,.7],[f.l-.7,f.l]]) f.block(a,b,v(75.15),v(88.1),0,.1); f.block(0,f.l,v(78.55),v(79),0,.16); f.block(0,f.l,v(80.02),v(80.18),0,.08); f.block(0,f.l,v(87.45),v(87.65),0,.08); f.block(-.1,f.l+.1,v(88.1),v(88.6),0,.35);
        kit.material='azulejoUmber'; f.block(.7,f.l-.7,v(87.65),v(87.98),0,.03); for(const u of [2.25,8.45]) f.block(u-.55,u+.55,v(79.25),v(79.9),0,.05);
        kit.material='stone'; for(const u of [2.3,8.55]) { for(const s of [-1,1]) for(const y of [75.4,76.1,76.8,77.3]) f.block(u+s*.62-.17,u+s*.62+.17,v(y),v(y)+.36,0,.13); f.block(u-.16,u+.16,v(77.65),v(78.05),0,.16); }
        for(const s of [-1,1]) for(const y of [75.4,76.1,76.8,77.3]) f.block(5.2+s*.98-.19,5.2+s*.98+.19,v(y),v(y)+.36,0,.13); f.block(5,5.4,v(77.8),v(78.2),0,.17);
        for(const u of [2.25,5.3,8.45]) { f.block(u-.85,u+.85,v(83.05),v(83.2),0,.28); f.block(u-.75,u+.75,v(82.55),v(83.05),0,.08); f.block(u-.22,u+.22,v(83.2),v(83.45),0,.1); }
        for(const u of [2.13,5.33,8.3]) { f.block(u-.85,u+.85,v(84.72),v(84.86),0,.22); for(const s of [-1,1]) f.block(u+s*.62-.09,u+s*.62+.09,v(84.5),v(84.72),0,.14); }
        for(const u of [4.1,6.2]) f.block(u,u+.24,v(78.1),v(78.8),0,.5);
        for(const u of [3.3,6.4,9.5]) { kit.material='limeIce'; f.slab(u-1.1,u+1.1,v(88.5),v(89.6),-2.4,-.3); pane(kit,f,u-.25,.42,v(88.75),v(89.45),-.3); }
        // The gates in the red walls at both ends.
        for(const [a,b,g0,g1] of [[-2.2,0,-1.7,-.5],[f.l,f.l+2.6,f.l+1.2,f.l+2.15]]) { kit.material='coral'; f.slab(a,g0,v(72),v(78.3),-.3,0); f.slab(g1,b,v(72),v(78.3),-.3,0); f.slab(g0,g1,v(77.3),v(78.3),-.3,0); kit.material='white'; f.slab(a,b,v(78.3),v(78.75),-.35,.14); f.block(g0-.2,g0,v(72),v(77.5),0,.06); f.block(g1,g1+.2,v(72),v(77.5),0,.06); f.block(g0-.2,g1+.2,v(77.3),v(77.5),0,.06); kit.material='iron'; const n=detail>1 ? 3 : 9; for(let i=0;i<=n;i++) f.slab(g0+(g1-g0-.03)*i/n,g0+(g1-g0-.03)*i/n+.03,v(73),v(77.25),-.17,-.14); }
      }); },
  // 786. Flats of the seventies round the corner: pale brick, green slabs, and on every storey a bevelled balcony with white rails before each bay. Steps climb to the entry at the bend.
  1418930131:h=>{
    const ys=[75.75,78.6,81.45,84.35], far:[number,number][]=[[.05,2.95],[3.2,6.95],[7.15,10.7],[11,13.95]], near:[number,number][]=[[1.2,4.9],[5,8.5],[8.6,12.6]];
    const bays=(all:[number,number][],skip=-1):Hole[]=>all.flatMap(([a,b],k)=>{ const m=(a+b)/2, half=Math.min(.8,(b-a)/4); return [
      ...ys.flatMap((y,i)=>i===0 && k===skip ? [] : [w(m-.45,half,y+.05,y+2.1,{pane:'plain',frame:'white',rollerFinish:'white',rollerDrop:(k*2+i)%4===1 ? .3 : .85}),w(m+half+.15,.38,y+.05,y+2.1,{pane:'plain',frame:'timberDark'})]),
      ...(k===skip ? [] : [w(m-.3,half,74.1,75.1,{pane:'plain',frame:'white',grille:'bars'})])]; });
    return sheet(h,[75.6,78.45,81.3,84.2,87.2],{0:bays(near),8:bays(far,3)},{wall:'limeAsh',band:'white',wide:.03},({kit,side,v,detail}:Draw & {side:(k:number)=>Wall})=>{
      for(const [k,all,skip] of [[0,near,-1],[8,far,3]] as const) { const g=side(k);
        kit.material='green'; for(const y of ys) g.block(0,g.l,v(y)-.35,v(y),0,.16); g.block(0,g.l,v(72),v(73.9),0,.1); g.block(-.1,g.l+.1,v(86.5),v(87.2),0,1);
        all.forEach(([a,b],c)=>ys.forEach((y,i)=>{ if(i===0 && c===skip) return; const out=i ? 1.15 : .6, cut=Math.min(.5,(b-a)/5);
          kit.material='green'; const n=detail>1 ? 1 : 3; for(let t=0;t<n;t++) { const e=cut*(t+.5)/n; g.block(a+e,b-e,v(y)-.3,v(y)+.28,out*t/n,out*(t+1)/n); }
          rail(kit,g,a+cut*.8,b-cut*.8,v(y)+.28,out-.03,detail,'ironWhite',.95);
          if(detail<2) for(const q of [a+cut*.3,b-cut*.3-.03]) for(let t=.1;t<out;t+=.2) g.block(q,q+.03,v(y)+.3,v(y)+1.23,t,t+.03); }));
        // Piers of brick between the bays, standing a little forward.
        kit.material='limeFaint'; for(const [,b] of all.slice(0,-1)) g.block(b-.12,b+.36,v(73.9),v(86.5),0,.34);
      }
      const g=side(8); kit.material='dark'; g.block(12.5,13.9,v(75.5),v(77.6),.02,.05); kit.material='stoneDark'; for(let i=0;i<8;i++) g.block(12.6,13.85,v(71.5),v(73.9+i*.21),.05,2.1-i*.25);
    }); },
  // 2957, nº 180. Cream render gone grey: a round bow with a balcony on it over the steps, the raised middle with a curved head between two urns.
  370087549:h=>{
    const F={frame:'white',grid:[2,2] as const};
    return sheet(h,[80.2,85.5],{0:[inner(5.65,.58,76.7,79.2,'timberDark'),roll(2.35,.52,77.45,79.4,.95,{rollerFinish:'limeFaint'}),w(9.05,.5,77.5,79.1,F),
      w(2.37,.5,81.3,83.1,F),roll(4.3,.37,81.45,83.15,.95,{rollerFinish:'limeFaint'}),w(5.73,.48,80.6,83.5,F),roll(7.17,.37,81.45,83.15,.95,{rollerFinish:'limeFaint'}),roll(9.05,.5,81.25,83.05,.6,{rollerFinish:'limeFaint'})],
      1:[...each([3.2,7.5,11],u=>w(u,.45,81.4,83,F)),...each([3.2,7.5],u=>w(u,.45,77.4,79,F))],3:[...each([4,8],u=>w(u,.45,81.4,83,F)),...each([4,8],u=>w(u,.45,77.4,79,F))]},
      {wall:'limeCream',band:'limeFaint',wide:.15},d=>{ const {kit,f,v,detail}=d;
        kit.material='stoneOld'; f.block(0,f.l,v(72),v(76.1),0,.08); f.block(0,f.l,v(80.1),v(80.3),0,.12); f.block(-.1,f.l+.1,v(85),v(85.5),0,.35);
        kit.material='limeFaint'; for(const u of [0,3.35,7.75,f.l-.4]) f.block(u,u+.4,v(76.1),v(85),0,.1); for(const u of [2.37,9.05]) { crown(d,u,.75,83.3,'limeFaint',.2); crown(d,u,.75,79.55,'limeFaint',.2); f.block(u-.75,u+.75,v(81.1),v(81.22),0,.16); f.block(u-.75,u+.75,v(77.25),v(77.38),0,.16); }
        // The bow, drawn in steps, and the balcony on it.
        kit.material='limeCream'; const n=detail>1 ? 3 : 7, a=3.75, b=7.6; for(let i=0;i<n;i++) { const k=(i+.5)/n*2-1, u=a+(b-a)*i/n, q=a+(b-a)*(i+1)/n, out=.15+.75*Math.sqrt(1-k*k*.96), mid=Math.abs(k)<.32; f.block(u,q,v(mid ? 79.35 : 72),v(80.2),0,out-.1);
          kit.material='stoneOld'; f.block(u,q,v(80.2),v(80.45),0,out+.2); f.block(u,q,v(81.2),v(81.33),out,out+.2); for(let t=.15;detail<2 && t<q-u;t+=.25) f.block(u+t-.05,u+t+.05,v(80.45),v(81.2),out+.05,out+.15); kit.material='limeCream'; }
        // The raised middle: a door to the small balcony, two scrolls, the curved head, urns.
        kit.material='limeCream'; f.slab(3.25,8.35,v(85.4),v(88),-.5,.06); kit.material='limeFaint'; f.slab(3.2,8.4,v(87.75),v(88),-.5,.25); for(const [k,y] of [[.62,88],[.42,88.25]]) f.slab(5.75-2.5*k,5.75+2.5*k,v(y),v(y)+.28,-.4,.15);
        for(const u of [3.5,8.1]) { f.slab(u-.14,u+.14,v(88),v(88.3),-.3,0); f.slab(u-.22,u+.22,v(88.3),v(88.75),-.38,.06); } f.slab(5.55,5.95,v(88.5),v(88.95),-.3,.1);
        pane(kit,f,5.78,.72,v(85.55),v(86.9),.06); kit.material='white'; f.block(5.08,6.5,v(86.1),v(86.9),.1,.12);
        kit.material='stoneOld'; f.block(4.35,7.05,v(84.2),v(84.4),0,.75); for(const u of [4.6,6.6]) f.block(u,u+.2,v(83.75),v(84.2),0,.5); balusters(d,4.35,7.05,84.4,.72);
        // Steps to the door with a balustrade.
        for(let i=0;i<8;i++) f.slab(4.6+i*.35,7+i*.35,v(72),v(76.55)-i*.28,.1,1.5); f.slab(4.3,6.9,v(72),v(76.6),.1,1.6); balusters(d,4.3,6.9,76.6,1.6);
        // The low wall by the pavement.
        const s=before(f,4.6); kit.material='stoneDark'; s.block(.3,f.l-.2,v(72),v(75.3),-.3,0); s.block(.25,f.l-.15,v(75.3),v(75.45),-.35,.05);
      },{}); },
  // 2651, nº 181. Brown glazed brick and white belts, four axes of doors with white rails, the entry in the third.
  907587166:h=>{
    const us=[1.7,3.93,6.4,8.78], levels=[77.4,80.05,82.7,87], R=(u:number,y:number,top:number,drop:number)=>w(u,.68,y,top,{...B,rollerDrop:drop,grid:[2,1]});
    return sheet(h,levels,{0:[door(6.45,.8,75.6,{colour:'sheetGrey',glazed:true}),...each([1.7,3.93,8.78],u=>low(u,.72,73.8,74.5,'white')),
      R(1.7,75.05,77.1,.7),R(3.93,75.05,77.1,1),R(8.78,75.05,77.1,.95),R(1.7,77.75,79.7,.2),R(3.93,77.75,79.7,1),R(6.4,77.75,79.7,0),R(8.78,77.75,79.7,.9),R(1.7,80.5,82.35,1),R(3.93,80.5,82.35,.85),R(6.4,80.5,82.35,0),R(8.78,80.5,82.35,0),...each(us,u=>R(u,83.35,85,.55))]},
      {wall:'brickGlazed',band:'white',wide:.05},d=>{ const {kit,f,v}=d;
        kit.material='limeAsh'; for(const y of [74.72,77.42,80.05,82.7]) f.block(0,f.l,v(y)-.3,v(y)+.05,0,.07); f.block(0,f.l,v(85.35),v(86.3),0,.07); f.block(-.05,f.l+.05,v(86.3),v(86.6),0,.55); for(const [a,b] of [[0,.25],[f.l-.25,f.l]]) f.block(a,b,v(71),v(86.6),0,.08); f.block(5.65,7.2,v(75.62),v(77.2),0,.06);
        kit.material='limeGrey'; f.block(0,5.6,v(71),v(73.65),0,.06); f.block(7.25,f.l,v(71),v(73.65),0,.06);
        for(const [k,y] of [[0,75.05],[1,77.75],[2,80.45],[3,83.1]] as const) for(const u of us) if(k || u!==6.4) balcony(d,u-.95,u+.95,y,k ? .5 : .12,'limeAsh');
      }); },
  // 2885, nº 188. Pale yellow between white pilasters, a double light with a balcony over the arched door; the white wall with gates before it.
  213268029:h=>{
    const F={frame:'white',grid:[2,2] as const};
    return sheet(h,[82.9,87.7],{0:[inner(5.55,.55,79.3,81.3,'white'),over(5.55,.48,81.4,82),...each([1.72,9.55],u=>w(u,.47,79.8,81.6,{...F,rise:.12})),...each([1.65,9.5],u=>w(u,.48,83.7,85.6,F)),
      french(4.97,.42,83.05,85.6,3.7,7.7,F),w(6.2,.42,83.05,85.6,F)],1:[...each([4,9],u=>w(u,.45,83.8,85.5,F)),...each([4,9],u=>w(u,.45,79.8,81.5,F))],3:[...each([6,11],u=>w(u,.45,83.8,85.5,F))]},
      {wall:'limeLemon',band:'limeAsh',wide:.17},d=>{ const {kit,f,v,detail}=d;
        kit.material='white'; for(const u of [0,3.05,7.85,f.l-.35]) f.block(u,u+.35,v(74),v(87.3),0,.1); f.block(0,f.l,v(82.5),v(82.75),0,.14); f.block(-.1,f.l+.1,v(87.25),v(87.65),0,.4);
        for(const u of [1.65,9.5]) { crown(d,u,.72,85.78,'white',.3); f.block(u-.7,u+.7,v(83.45),v(83.6),0,.14); crown(d,u,.7,81.8,'white',.25); } crown(d,5.55,1.5,85.85,'white',.6); crown(d,5.55,.8,82.2,'white',.15); for(const u of [4.3,6.6]) f.block(u,u+.2,v(82.5),v(82.95),0,.55);
        dormer(d,1.6,.72,87.85,88.85,-.7,'white'); dormer(d,9.5,.72,87.85,88.85,-.7,'white'); kit.material='limeLemon'; f.slab(3.75,7.45,v(87.6),v(89.7),-1.4,-.1); pane(kit,f,5.6,.45,v(88.05),v(89.2),-.1); kit.material='white'; for(let i=0;i<5;i++) { const k=1-i/5; f.slab(5.6-2*k,5.6+2*k,v(89.65)+i*.22,v(89.65)+i*.22+.23,-1.5,.05); }
        // The garden wall: an iron gate of two leaves under a flat arch, a narrow one between posts with balls, an iron rail on top.
        const s=before(f,4.1); kit.material='limeAsh'; for(const [a,b,y] of [[-3.3,-1,80.2],[2.9,5.6,80.2],[7.75,16,80.6]]) s.block(a,b,v(71),v(y),-.35,0); s.block(-1,2.9,v(77.2),v(80.2),-.35,0); s.slab(-3.3,5.4,v(79.9),v(80.2),-4,-.3); s.slab(7.9,f.l,v(79.9),v(80.2),-4,-.3);
        kit.material='white'; for(const [a,b] of [[-3.3,5.6],[7.75,16]]) s.block(a,b,v(79.5),v(79.65),0,.08);
        kit.material='stoneOld'; for(const [a,b] of [[-1.35,-1],[2.9,3.25]]) s.block(a,b,v(71),v(76.9),-.1,.12); for(const [k,t] of [[1,.2],[.8,.4],[.5,.55]]) s.block(.95-2.3*k,.95+2.3*k,v(76.9),v(76.9)+t,0,.12); for(const u of [5.75,7.55]) { s.block(u-.17,u+.17,v(71),v(77.8),-.3,.08); s.block(u-.22,u+.22,v(77.8),v(77.95),-.36,.13); s.block(u-.13,u+.13,v(77.95),v(78.3),-.24,.02); }
        kit.material='ironWhite'; const bars=(a:number,b:number,y0:number,y1:number)=>{ const n=detail>1 ? 4 : Math.round((b-a)/.16); for(let i=0;i<=n;i++) s.block(a+(b-a-.04)*i/n,a+(b-a-.04)*i/n+.04,v(y0),v(y1),-.2,-.15); for(const y of [y0,(y0+y1)/2,y1-.06]) s.block(a,b,v(y),v(y)+.06,-.21,-.14); };
        bars(-1,2.9,73.4,76.9); s.block(-1,2.9,v(71),v(73.4),-.22,-.15); bars(5.95,7.35,73.2,76.8); s.block(5.95,7.35,v(71),v(73.2),-.22,-.15);
        rail(kit,s,-2.6,4.8,v(80.2),-.2,detail,'ironWhite',.6); rail(kit,s,8.4,12.4,v(80.6),-.2,detail,'ironWhite',.6);
      }); },
  // 3048, nº 189. Small beige tiles, brown belts, two pairs of axes, the entry between them.
  133942250:h=>{
    const us=[1.4,3.15,6.55,8.3], D=(u:number,y:number,top:number,drop:number)=>w(u,.58,y,top,{pane:'plain',frame:'timberDark',rollerDrop:drop,rollerFinish:'limeFaint',grid:[2,1]});
    return sheet(h,[77.7,80.8,84.45],{0:[door(4.8,.6,75.5,{colour:'timberDark'}),...each([1.43,3.12,6.62,8.35],u=>low(u,.6,73.98,74.6,'timberDark')),D(1.42,75.9,76.95,.15),D(3.13,75.9,76.95,.25),D(6.57,75.9,76.95,.9),D(8.35,75.9,76.95,.75),
      D(1.4,77.97,79.98,.25),D(3.15,77.97,79.98,.9),D(6.55,77.97,79.98,.9),D(8.3,77.97,79.98,0),D(1.4,81,82.8,.95),D(3.15,81,82.8,.95),D(6.55,81,82.8,.1),D(8.3,81,82.8,.1)]},
      {wall:'limeTan',band:'limeWarm',wide:.04},d=>{ const {kit,f,v,detail}=d;
        kit.material='brickPale'; f.block(0,f.l,v(77.55),v(77.8),0,.05); f.block(0,f.l,v(80.6),v(80.92),0,.05); f.block(0,f.l,v(71),v(73.7),0,.05); kit.material='limeGrey'; f.block(-.1,f.l+.1,v(83.75),v(84.05),0,.7);
        for(const y of [78,81]) for(const u of us) rail(kit,f,u-.66,u+.66,v(y),.2,detail,'iron',.85);
      }); },
  // 3477, nº 195. Grey render, blackened: paired lights below, wide lights with parapets above, a plain attic wall over the cornice.
  1865531600:villa('mosaicGrey',[79.6,84.2],2.15,4.97,7.8,1.02,'mosaicRed',[w(2.25,.98,80.8,82.3,{frame:'white',grid:[4,3]}),w(4.95,.5,80.82,82.35,{frame:'white',grid:[2,3]}),w(7.8,1,80.82,82.55,{frame:'white',grid:[4,2],rollerDrop:.55,rollerFinish:'slats'})],d=>{ const {kit,f,v}=d;
    kit.material='stoneOld'; f.block(0,f.l,v(79.42),v(79.72),0,.25); f.block(0,f.l,v(83.3),v(83.5),0,.16); for(const [u,half] of [[2.15,1.3],[4.95,.65],[7.8,1.3]]) { crown(d,u,half,82.85,'stoneOld',.25); for(const s of [-1,1]) f.block(u+s*(half-.15)-.1,u+s*(half-.15)+.1,v(80.75),v(82.85),0,.1); }
    for(const u of [2.15,7.85]) { const a=u-1.6,b=u+1.6; f.block(a,b,v(79.78),v(80),0,.3); f.block(a,b,v(80.5),v(80.66),.1,.34); for(const q of [a,b-.35]) f.block(q,q+.35,v(80),v(80.5),0,.32); } f.block(4.2,5.7,v(79.82),v(80.48),0,.1); f.block(0,f.l,v(84),v(84.25),0,.12);
    kit.material='stoneDark'; f.slab(0,f.l,v(83.5),v(84.3),-.25,.04);
  }),
  // 4242, nº 197. The same house in pink: arched small lights and tiles over the cornice, a gabled attic over the door.
  973970057:villa('pink',[80.05,82],1.85,4.7,7.4,1.05,'white',[...each([2.05,7.4],u=>w(u,.32,80.15,80.8,{frame:'iron',rise:.25}))],d=>{ const {kit,f,v,detail}=d;
    kit.material='stone'; f.block(0,f.l,v(79.7),v(79.88),0,.18); for(const u of [2.9,6.2]) f.block(u-.16,u+.16,v(79.45),v(79.7),0,.28); for(const [a,b] of [[0,.3],[f.l-.45,f.l]]) f.block(a,b,v(75.9),v(81.5),0,.08); f.block(0,f.l,v(81.65),v(81.8),0,.12);
    for(const u of [2.05,7.4]) { crown(d,u,.5,80.98,'stone',.18); f.block(u-.5,u+.5,v(79.95),v(80.08),0,.12); }
    for(const [a,b] of [[.3,2.8],[6.35,f.l-.45]]) { kit.material='azulejo'; f.block(a,b,v(81.3),v(81.62),0,.03); }
    kit.material='pink'; f.slab(2.85,6.3,v(79.9),v(83.1),-.3,.07); const n=detail>1 ? 3 : 6; for(let i=0;i<n;i++) { const k=1-(i+.5)/n; f.slab(4.57-1.72*k,4.57+1.72*k,v(83.1)+1.15*i/n,v(83.1)+1.15*(i+1)/n,-.3,.07); }
    pane(kit,f,4.65,.45,v(80.75),v(82.45),.08); kit.material='stone'; for(const u of [4.02,5.12]) f.block(u,u+.16,v(80.7),v(82.6),.07,.14); f.block(3.85,5.45,v(80.5),v(80.68),.07,.25); f.block(4.05,5.25,v(79.95),v(80.5),.07,.12); crown(d,4.65,.7,82.6,'stone',.18);
    kit.material='white'; for(let i=0;i<n;i++) for(const s of [-1,1]) { const p=4.57+s*(1.95-1.95*i/n), q=4.57+s*(1.95-1.95*(i+1)/n); f.slab(Math.min(p,q),Math.max(p,q),v(83.05)+1.3*i/n,v(83.05)+1.3*(i+1)/n+.12,-.35,.32); } for(const u of [2.7,6.2]) f.block(u,u+.24,v(82.35),v(83.1),0,.22);
  }),
  // 1543, nº 202. Flats of the seventies, grey-green marble dust: boxed balconies at the ends, black panels under and over the lights, an attic storey set back.
  647640788:h=>{
    const levels=[77.05,80.2,83.3,86.35,89.15], ys=[78.5,81.6,84.7], us=[5.1,8.27,11.35];
    return sheet(h,levels,{0:[shop(2,1.15,76.5),shop(5.15,1.45,77),door(8.25,1.15,77,{glazed:true,colour:'sheetGrey'}),roll(11.35,1.35,-99,76.95,1,{rollerFinish:'sheetGrey'}),roll(14.25,1.05,-99,77,1,{rollerFinish:'slateDark'}),
      ...ys.flatMap((y,i)=>[...each(us,u=>w(u,.6,y,y+1.15,{...B,rollerDrop:(Math.round(u)+i)%3 ? .35 : .9,grid:[2,1]})),w(1.85,.55,y-1.2,y+1.15,{...B,rollerDrop:.5}),w(14.55,.55,y-1.2,y+1.15,{...B,rollerDrop:.9})]),
      ...each([2.2,5.5,11,14.2],u=>w(u,.9,86.5,88.6,{...B,grid:[2,1]}))]},{wall:'teotonioPanel',band:'teotonioPanel',wide:0},d=>{ const {kit,f,v,detail}=d;
      kit.material='slateDark'; for(const y of ys) for(const u of us) { f.block(u-.68,u+.68,v(y)-1.15,v(y)-.05,0,.03); f.block(u-.68,u+.68,v(y)+1.18,v(y)+1.5,0,.03); }
      for(const u of [.3,3.5,6.95,9.75,12.9,16.2]) f.block(u-.3,u+.3,v(73),v(76.95),0,.06);
      kit.material='teotonioPanel'; f.block(0,f.l,v(77),v(77.3),0,.5); for(const y of [80.1,83.2]) f.block(0,f.l,v(y),v(y)+.1,0,.12); f.block(-.05,f.l+.05,v(86.2),v(86.5),0,.5);
      for(const y of [77.3,80.3,83.4]) for(const [a,b,inner] of [[-.25,3.1,3.1],[13.3,f.l+.25,13.3]]) { f.block(a,b,v(y)-.25,v(y),0,1.25); f.block(a,b,v(y),v(y)+.35,1.15,1.25); f.block(a,b,v(y)+.47,v(y)+1,1.15,1.25); const out=inner===b ? a : b-.1; f.block(out,out+.1,v(y),v(y)+1,0,1.15);
        kit.material='ironWhite'; const e=inner===b ? b-.05 : a; const n=detail>1 ? 2 : 7; for(let i=0;i<=n;i++) f.block(e,e+.04,v(y),v(y)+1,.05+1.05*i/n,.08+1.05*i/n); kit.material='teotonioPanel'; }
      kit.material='teotonioPanel'; f.block(13,f.l,v(86.5),v(87.4),.35,.45); f.block(0,3.5,v(86.5),v(87.4),.35,.45); rail(kit,f,3.5,13,v(86.5),.4,detail,'iron',.95);
    }); },
  // 3076, nº 199–205. Long and pink: pointed heads over the lights, two doors, a strip of tiles and a low storey behind it.
  1448068671:h=>{
    const us=[1.5,6.05,9.5,14.15], F={frame:'white',grid:[2,2] as const};
    return sheet(h,[79.9,82.3],{0:[...each([3.72,11.75],u=>leaf(u,.55,77.5,'white')),...each([3.72,11.75],u=>over(u,.47,77.65,78.2)),...each(us,u=>w(u,.45,76.6,78.2,F)),...each(us,u=>low(u,.43,74.5,75.15)),
      ...each([1.37,3.65,6.05,8.1,9.5,11.6,14.2],u=>w(u,.38,80.4,81.05,{frame:'white',grid:[2,1]}))]},{wall:'pink',band:'stoneOld',wide:.16},d=>{ const {kit,f,v}=d;
      kit.material='limeAsh'; for(const [a,b] of [[0,2.95],[4.5,11],[12.5,f.l]]) f.block(a,b,v(71),v(75.6),0,.05);
      kit.material='stoneOld'; for(const u of us) { crown(d,u,.7,78.38,'stoneOld',.32); for(const s of [-1,1]) f.block(u+s*.5-.13,u+s*.5+.13,v(76.1),v(76.45),0,.1); } for(const u of [3.72,11.75]) { crown(d,u,.85,78.5,'stoneOld',.4); f.block(u-.85,u+.85,v(77.5),v(77.62),0,.14); }
      for(const u of [0,7.55,f.l-.25]) f.block(u,u+.25,v(75.6),v(79.6),0,.06); f.block(0,f.l,v(79.55),v(79.8),0,.22); kit.material='tile'; f.block(0,f.l,v(79.8),v(79.98),0,.42); kit.material='limeFaint'; f.block(0,f.l,v(81.95),v(82.25),0,.2);
    }); },
  // 2805. Under scaffolding in June 2026, drawn as it stood in January 2023: a white gable to the street, three axes, a balcony, a terrace on posts with a stair; balusters along the steps from the gate.
  892878234:h=>{
    const F={frame:'white',grid:[2,2] as const};
    return sheet(h,[82.3,85.4,90.2],{0:[w(2.77,.42,80.05,81.3,F),inner(5.57,.42,79.3,81.3,'white'),w(2.77,.42,82.9,84.5,F),w(5.45,.5,83.95,84.55,{frame:'white',pane:'plain'}),w(8.15,.42,82.9,84.6,F),
      w(2.76,.42,86.4,88.3,F),french(5.5,.42,85.95,88.35,4.45,6.95,F),w(8.2,.42,86.5,88.4,F)]},{wall:'limeOld',band:'white',wide:.14},d=>{ const {kit,f,v,detail}=d;
      pane(kit,f,5.52,.4,v(90.35),v(91.8),.02); kit.material='white'; f.block(5,6.05,v(91.95),v(92.08),0,.14);
      for(const [u,y] of [[2.76,88.55],[5.5,88.6],[8.2,88.65],[2.77,84.75],[5.45,84.8],[8.15,84.85]]) f.block(u-.68,u+.68,v(y),v(y)+.12,0,.16); for(const u of [2.76,8.2]) { f.block(u-.62,u+.62,v(86.15),v(86.27),0,.12); f.block(u-.62,u+.62,v(82.65),v(82.77),0,.12); }
      f.block(0,f.l,v(89.9),v(90.05),0,.14); f.block(0,f.l,v(85.35),v(85.47),0,.06); kit.material='stone'; for(const u of [4.7,6.5]) f.block(u,u+.2,v(85.45),v(85.75),0,.5);
      // The terrace, its two posts, the stair down to the right.
      kit.material='white'; f.block(-.3,7.5,v(82.05),v(82.3),0,2.3); rail(kit,f,-.3,7.5,v(82.3),2.25,detail,'ironWhite',1); for(const u of [2.86,6.8]) f.block(u-.08,u+.08,v(79.2),v(82.05),2,2.16);
      const n=detail>1 ? 5 : 12; for(let i=0;i<n;i++) { const u=7.5+4.2*i/n, y=82.3-2.9*i/n; kit.material='white'; f.block(u,u+4.2/n,v(y)-.45,v(y),1.2,2.3); rail(kit,f,u,u+4.2/n,v(y),2.25,2,'ironWhite',1); }
      // The wall by the pavement: a high block at the left, the gate, steps behind it under rising balusters.
      const s=before(f,4), b={kit,f:s,v,detail}; kit.material='limeAsh'; s.block(-.8,1.05,v(72),v(78.1),-.9,0); s.slab(1.05,f.l,v(72),v(77.6),-4,-.95); kit.material='white'; s.block(-.85,1.1,v(77.9),v(78.1),-.95,.06); s.block(1.05,f.l,v(77.45),v(77.6),-1,-.85); balusters(b,-.8,1.05,78.1,0,'white'); balusters(b,1.1,f.l,77.6,-.9,'white');
      kit.material='stoneDark'; for(const u of [1.14,2.3]) { s.block(u-.11,u+.11,v(72),v(76.7),-.22,.02); s.block(u-.18,u+.18,v(76.7),v(76.82),-.29,.09); s.block(u-.11,u+.11,v(76.82),v(77.02),-.2,0); }
      kit.material='ironWhite'; for(let i=0;i<=(detail>1 ? 3 : 8);i++) { const u=1.27+.88*i/(detail>1 ? 3 : 8); s.block(u,u+.03,v(72),v(75.6),-.15,-.12); }
      kit.material='limeAsh'; s.block(2.42,5.2,v(72),v(75.85),-.3,0); balusters(b,2.42,5.2,75.85,0,'white'); for(let i=0;i<6;i++) { const u=5.2+i*.95, y=75.95+i*.37; kit.material='limeAsh'; s.block(u,u+.95,v(72),v(y),-.3,0); balusters(b,u,u+.95,y,0,'white'); }
    }); },
  // 3507, nº 254. Pale yellow flats of the forties: two iron balconies at the top, blinds under small hoods, a shop and a carved door.
  1152482913:h=>{
    const D={pane:'plain' as const,frame:'white',rollerFinish:'white'}, us=[1.7,4.35,6.05,9.25];
    return sheet(h,[80.75,84.25,87.35],{0:[w(1.65,.57,78.95,80.3,{...D,rollerDrop:.9}),w(4.27,.45,78.97,80.28,{...D,rollerDrop:.4,grid:[3,1]}),leaf(6.05,.39,79.5,'timberDark'),over(6.08,.38,79.75,80.4),over(4.2,.8,76.3,78.1,'dark'),low(1.72,.36,77.1,77.4,'stone'),
      w(us[0],.56,82.2,83.5,{...D,rollerDrop:.8}),w(us[1],.6,82.1,83.5,{...D,rollerDrop:1}),w(us[2],.38,82.15,83.5,{...D,rollerDrop:.6}),w(us[3],.55,82.15,83.5,{...D,rollerDrop:.7}),
      french(1.65,.6,84.4,86.3,-.05,3.35,{...D,rollerDrop:.7}),w(4.25,.38,84.9,86.2,{...D,rollerDrop:.7}),w(6,.38,84.95,86.3,D),french(9.25,.6,84.4,86.4,7.7,10.75,{...D,rollerDrop:.5})],
      3:[2,5.6].flatMap(u=>[w(u,.42,82.15,83.5,D),w(u,.42,84.95,86.3,D)])},{wall:'limeCream',band:'white',wide:.06},d=>{ const {kit,f,v}=d;
      kit.material='white'; f.block(0,f.l,v(80.7),v(80.82),0,.05); f.block(0,f.l,v(78.1),v(78.2),0,.06); f.block(0,f.l,v(87.1),v(87.3),0,.25); f.block(3.45,3.6,v(75),v(87.1),0,.06);
      for(const u of us) for(const y of [83.62,86.45]) f.block(u-.66,u+.66,v(y),v(y)+.1,0,.3); for(const u of us) f.block(u-.66,u+.66,v(81.95),v(82.05),0,.14); for(const u of [4.25,6]) f.block(u-.55,u+.55,v(84.74),v(84.84),0,.14);
      for(const [u,half] of [[1.65,.78],[4.27,.62]]) { f.block(u-half,u-half+.18,v(78.7),v(80.55),0,.06); f.block(u+half-.18,u+half,v(78.7),v(80.55),0,.06); f.block(u-half,u+half,v(80.38),v(80.55),0,.06); f.block(u-half-.06,u+half+.06,v(78.72),v(78.86),0,.12); }
      for(const s of [-1,1]) f.block(6.05+s*.55-.14,6.05+s*.55+.14,v(75),v(80.5),0,.08); f.block(5.35,6.75,v(79.52),v(79.68),0,.18);
      for(const [a,b] of [[.3,3],[8,10.4]]) { kit.material='stone'; for(const u of [a,b]) f.block(u-.1,u+.1,v(83.9),v(84.2),0,.6); }
    }); },
  // 2959, Rua Guerra Junqueiro 2–4. Peeling pink flats: a tall light over the stair, wide blinds, two garages, a boxed balcony by the corner.
  2037066682:h=>{
    const D={pane:'plain' as const,frame:'white',rollerFinish:'white'}, us:[number,number][]=[[2.65,.35],[4.42,.62],[7.3,.35],[9.1,.68],[11.4,.66],[13.8,.33],[16.45,.6]];
    return sheet(h,[82.15,84.55,86.97],{0:[leaf(1.1,.44,80.65,'wine'),over(1.1,.4,80.78,81.28),leaf(13.8,.84,80,'sheetGrey'),low(9.1,.34,79.25,80),low(11.38,.34,79.25,80),...us.map(([u,half])=>w(u,half,80.78,81.72,{...D,rollerDrop:1})),
      ...us.map(([u,half])=>w(u,half,83.1,84.05,{...D,rollerDrop:u===9.1 ? .9 : 1})),...us.map(([u,half])=>w(u,half,85.42,86.37,{...D,rollerDrop:.45,grid:[half>.5 ? 4 : 2,1]}))]},{wall:'limePeach',band:'limeAsh',wide:.09},d=>{ const {kit,f,v}=d;
      kit.material='limeAsh'; for(const [a,b] of [[.57,.69],[1.59,1.71]]) f.block(a,b,v(82.15),v(86.25),0,.06); f.block(.57,1.71,v(86.2),v(86.32),0,.06); f.block(.57,1.71,v(82),v(82.15),0,.1); kit.material='glass'; f.panel(.69,1.59,v(82.15),v(86.2),.02); kit.material='terracottaBrown'; for(let i=1;i<9;i++) f.block(.69,1.59,v(82.15+i*.45),v(82.15+i*.45)+.05,.02,.05);
      kit.material='limeAsh'; f.block(.35,1.9,v(81.45),v(81.6),0,.4); for(const s of [-1,1]) f.block(1.1+s*.56-.12,1.1+s*.56+.12,v(77),v(81.4),0,.07);
      kit.material='concrete'; f.block(15.3,f.l,v(82),v(82.15),0,.9); f.block(15.3,f.l,v(82.15),v(82.85),.8,.9); f.block(15.3,15.4,v(82.15),v(82.85),0,.8); kit.material='limeWarm'; f.block(1.95,12.85,v(76),v(79.85),0,.03); f.block(14.75,f.l,v(76),v(79.85),0,.03);
    }); },
  // 3850, Rua Guerra Junqueiro. Narrow grey flats: ribbed plates between the lights, two boxed balconies with iron, tiled ground floor with a garage.
  1906733882:h=>{
    const D={pane:'plain' as const,frame:'white',rollerFinish:'white'};
    return sheet(h,[81,84.1,87.8,91.7],{0:[leaf(1.45,.5,80.1,'timberDark'),leaf(5.2,.85,80.05,'sheetGrey'),leaf(8.55,.36,80.1,'limeSky'),...[[1.4,.65],[5.15,.52],[8.5,.4]].map(([u,half])=>w(u,half,81.45,83,{...D,rollerDrop:.6})),
      w(1.45,.65,84.85,86.6,{...D,rollerDrop:.5}),french(5.15,.6,84.25,86.57,3.3,6.3,{...D,rollerDrop:.4}),w(8.5,.41,84.8,86.57,{...D,rollerDrop:1}),w(1.35,.7,88.7,90.8,{...D,rollerDrop:1}),french(5.15,.6,88.3,90.5,3.3,6.3,{...D,rollerDrop:.3}),w(8.47,.41,88.6,90.65,{...D,rollerDrop:1})]},{wall:'limeGrey',band:'limeAsh',wide:.06},d=>{ const {kit,f,v,detail}=d;
      kit.material='limeAsh'; for(const [u,half] of [[1.45,.65],[8.5,.41]]) for(const [a,b] of [[83.15,84.7],[86.75,88.45]]) { f.block(u-half,u+half,v(a),v(b),0,.04); if(detail<2) for(let i=0;i<=5;i++) { const q=u-half+2*half*i/5; f.block(Math.max(u-half,q-.03),Math.min(u+half,q+.03),v(a),v(b),.04,.08); } }
      kit.material='concrete'; for(const y of [84,88.1]) { f.block(3.3,6.3,v(y)-.02,v(y)+.16,0,.95); for(const u of [3.7,5.75]) f.block(u,u+.2,v(y)-.3,v(y)-.02,0,.6); }
      kit.material='white'; for(const [a,b] of [[0,.9],[2,4.3],[6.1,8.1],[9,f.l]]) f.block(a,b,v(76),v(80.75),0,.04); kit.material='limeAsh'; f.block(0,f.l,v(80.8),v(80.95),0,.08); f.block(-.1,f.l+.1,v(91.4),v(91.65),0,.5);
    }); },
  // 5375, nº 207. Pale blue, a carved crown over the tall door and over each light, a low storey behind a strip of tiles.
  419371744:h=>sheet(h,[79.6,81.7],{0:[leaf(3.67,.53,77.45,'slateDark'),low(3.67,.47,77.55,78.4,'slateDark'),...each([1.35,6.1],u=>w(u,.41,76.83,78.47,{frame:'white',grid:[2,3],rise:.14})),...each([1.35,6.15],u=>low(u,.43,74.7,75.43)),...each([1.38,3.65,6],u=>w(u,.42,80.42,81.02,{frame:'timberDark',grid:[2,1]}))]},
    {wall:'limeIce',band:'stoneOld',wide:.2},d=>{ const {kit,f,v}=d;
      kit.material='limeGrey'; for(const [a,b] of [[0,2.95],[4.4,f.l]]) f.block(a,b,v(71),v(75.75),0,.05); kit.material='stoneOld'; for(const u of [2.95,4.2]) f.block(u,u+.2,v(77.25),v(77.5),0,.16);
      crown(d,3.67,.8,78.75,'stone',.75); for(const u of [1.35,6.1]) crown(d,u,.55,78.72,'stone',.45); kit.material='white'; f.block(0,f.l,v(79.45),v(79.75),0,.2); kit.material='tile'; f.block(0,f.l,v(79.75),v(79.9),0,.35); kit.material='limeFaint'; f.block(0,f.l,v(81.4),v(81.65),0,.25);
    }),
  // 4733, nº 210. Grey-green: three axes, a balcony in the middle, tiles under the lights; behind a high wall.
  200463575:h=>sheet(h,[82.85,87.55],{0:[inner(4.05,.48,79.5,82.1,'doorRed'),...each([1.75,6.2],u=>roll(u,.5,80.45,82.1,.75,{rollerFinish:'white',frame:'timberDark'})),...each([1.75,6.25],u=>roll(u,.5,84,85.6,.7,{rollerFinish:'white',frame:'timberDark'})),french(4.1,.52,83.1,85.6,2.65,5.1,{frame:'timberDark',rollerDrop:.75,rollerFinish:'white'})]},
    {wall:'limeSmoke',band:'limeFaint',wide:.16},d=>{ const {kit,f,v,detail}=d;
      kit.material='white'; for(const [a,b] of [[0,.35],[f.l-.35,f.l]]) f.block(a,b,v(75),v(87.2),0,.08); f.block(0,f.l,v(82.6),v(82.82),0,.12); f.block(-.05,f.l+.05,v(87.15),v(87.5),0,.3); for(const u of [1.75,4.1,6.25]) crown(d,u,.68,85.78,'white',.3);
      kit.material='azulejo'; for(const u of [1.75,6.25]) f.block(u-.55,u+.55,v(83.08),v(83.82),0,.05); balcony(d,2.55,5.15,79.5,.9,'limeFaint','iron');
      const s=before(f,4.2); kit.material='brickPale'; s.block(0,4.2,v(72),v(78.2),-.4,0); s.block(4.2,f.l,v(72),v(79.4),-.4,0); s.slab(0,f.l,v(77.6),v(78.2),-4.2,-.3); kit.material='limeWarm'; s.block(0,f.l,v(72),v(75),0,.06); rail(kit,s,0,4.2,v(78.2),-.2,detail,'iron',.9);
    }),
  // 5100, nº 211. Brown mosaic and cream belts, a pair of doors with white rails on each storey and a small light between.
  1547416371:h=>{
    const D=(u:number,y:number,top:number,drop:number)=>w(u,.74,y,top,{...B,rollerDrop:drop,grid:[2,1]});
    return sheet(h,[78.3,81.3,84.9],{0:[door(6.18,.47,76.4,{colour:'sheetGrey',glazed:true}),low(1.87,.88,74.35,74.95,'white'),low(3.95,.52,74.35,74.95,'white'),D(1.95,75.65,77.6,.9),w(3.97,.47,77.15,77.7,{frame:'white',pane:'plain'}),
      D(1.97,78.65,80.6,1),D(5.9,78.65,80.6,.85),w(3.97,.48,80.12,80.62,{frame:'white',pane:'plain'}),D(2,81.8,83.55,0),D(5.9,81.8,83.55,1),w(3.97,.48,83.12,83.52,{frame:'white',pane:'plain'})]},{wall:'oxblood',band:'limeTan',wide:.04},d=>{ const {kit,f,v}=d;
      kit.material='limeTan'; for(const y of [75.3,78.25,81.25]) f.block(0,f.l,v(y),v(y)+.36,0,.06); f.block(0,f.l,v(71),v(74.2),0,.06); f.block(0,f.l,v(83.95),v(84.2),0,.06); for(const [u,half] of [[1.95,.78],[5.9,.78],[3.97,.5]]) for(const y of [77.7,80.65,83.58]) f.block(u-half,u+half,v(y),v(y)+.5,0,.04);
      f.block(-.05,f.l+.05,v(84.15),v(84.5),0,.65); balcony(d,.9,3.1,75.62,.14,'limeTan'); for(const y of [78.6,81.72]) for(const u of [1.97,5.9]) balcony(d,u-1.02,u+1.02,y,.55,'limeTan');
    }); },
  // 4032, nº 212. Orange with a narrow bay at the left, a balcony, blue tiles under the eave, a dormer; behind a high orange wall.
  1579547021:h=>{
    const F={frame:'white',grid:[2,2] as const}, us=[3.98,6.05,8.35];
    return sheet(h,[83.5,88.6],{0:[w(1.05,.5,80.3,81.9,F),inner(6.05,.48,80.1,82.4,'white'),...each([3.98,8.35],u=>w(u,.5,80.5,82.35,{...F,rollerDrop:.6,rollerFinish:'white'})),w(1.1,.58,84.08,85.65,F),w(us[0],.52,84.2,85.75,F),french(us[1],.52,83.7,85.8,5,7.15,{...F,rollerDrop:.8,rollerFinish:'white'}),w(us[2],.55,84.4,85.9,F),w(1.05,.48,87.22,88.25,F)]},
      {wall:'plasterOrange',band:'white',wide:.16},d=>{ const {kit,f,v,detail}=d;
        kit.material='white'; for(const u of [0,2.35,f.l-.35]) f.block(u,u+.35,v(77),v(88.2),0,.08); f.block(2.5,f.l,v(83.2),v(83.42),0,.12); f.block(2.5,f.l+.05,v(88.15),v(88.5),0,.28); kit.material='azulejo'; f.block(2.7,f.l-.35,v(87.55),v(87.9),0,.03); for(const u of [3.98,8.35]) f.block(u-.55,u+.55,v(83.55),v(84.1),0,.04);
        for(const u of us) crown(d,u,.68,85.95,'white',.3); kit.material='plasterOrange'; f.slab(0,2.5,v(88.5),v(90),-5,0); kit.material='tile'; f.slab(-.1,2.6,v(90),v(90.15),-5,.3); dormer(d,6,.65,89,90.2,-1.2,'white');
        const s=before(f,4.2); kit.material='orange'; s.block(-.2,f.l,v(73),v(79.9),-.4,0); s.slab(0,f.l,v(79.1),v(79.9),-4.2,-.3); kit.material='limeAsh'; s.block(-.2,f.l,v(73),v(76),0,.05); rail(kit,s,-.1,f.l,v(79.9),-.2,detail,'iron',.9);
      }); },
  // 5371, nº 213. Cream over a grey plinth, a white door with a light, three low lights under the eave.
  1022721761:h=>sheet(h,[79.15,80.9],{0:[leaf(3.53,.48,77.5,'white'),over(3.53,.42,77.6,78.15),...each([1.27,5.9],u=>w(u,.44,76.53,78.2,{frame:'doorGreen',grid:[2,2],rise:.12})),...each([1.3,6.07],u=>low(u,.46,74.5,75.18)),...each([1.26,3.55,5.93],u=>w(u,.46,79.65,80.45,{frame:'white',grid:[2,1]}))]},
    {wall:'limeApricot',band:'stoneOld',wide:.17},({kit,f,v})=>{ kit.material='limeGrey'; for(const [a,b] of [[0,2.85],[4.2,f.l]]) f.block(a,b,v(71),v(75.5),0,.05); kit.material='white'; f.block(0,f.l,v(79.02),v(79.14),0,.08); f.block(0,f.l,v(80.6),v(80.88),0,.2); }),
  2142026126:twin('teotonioPanel','limeTerra',[1.33,3.62,5.93],[79.3,80.94],'iron'),
  1097463106:twin('limeHotel','wine',[1.4,3.77,6.23],[79.3,80.95],'dark'),
  // 4122, nº 220–226. Four garages with pale doors under a slab, the high retaining wall behind.
  1195559925:h=>sheet(h,[77.2],{0:[]},{wall:'limeWarm',band:'limeWarm',wide:0},({kit,f,v,detail})=>{
    kit.material='limeFaint'; const n=5, s=(f.l-.5)/n; for(let i=0;i<n;i++) { const a=.5+i*s; f.block(a,a+s-.5,v(72),v(76.6),0,.03); if(detail<2) { kit.material='limeGrey'; for(let k=1;k<10;k++) f.block(a+(s-.5)*k/10,a+(s-.5)*k/10+.02,v(74),v(76.55),.03,.04); kit.material='limeFaint'; } }
    kit.material='limeWarm'; for(let i=0;i<=n;i++) f.block(Math.max(0,i*s),i*s+.5,v(72),v(76.6),0,.16); f.block(0,f.l,v(76.6),v(77.25),0,.3);
  }),
  // 5103, nº 221. Cream stone plates, two shop lights, pairs of doors with black rails.
  454712829:h=>{
    const D=(u:number,y:number,top:number,drop:number)=>w(u,.72,y,top,{pane:'plain',frame:'timberDark',rollerDrop:drop,rollerFinish:'limeTan',grid:[2,1]});
    return sheet(h,[78,81,84.2],{0:[shop(1.95,1.05,77.65),shop(5.45,1.25,77.65),D(1.95,78.2,80.1,0),D(5.05,78.2,80.15,0),D(1.95,81.2,83.05,.55),D(5,81.2,82.7,.3)]},{wall:'limeCream',band:'limeCream',wide:0},d=>{ const {kit,f,v}=d;
      kit.material='limeSand'; for(const y of [77.95,80.85,83.75]) f.block(0,f.l,v(y),v(y)+.08,0,.03); for(const u of [1.95,5.1]) f.block(u-1,u+1,v(83.72),v(83.95),0,.3); f.block(0,f.l,v(83.95),v(84.2),0,.25);
      for(const y of [78.2,81.2]) for(const u of [1.95,5.05]) balcony(d,u-.98,u+.98,y,.45,'limeTan','iron');
    }); },
  // 5678, nº 228. The hall: an ochre gable with four tall slits between stone fins, a foot of rough stone blocks, the entry at the right.
  2049702119:h=>sheet(h,[82.2],{0:[door(7.75,.75,76.6,{colour:'timberDark'})],5:[]},{wall:'yellow',band:'stone',wide:.25},({kit,f,v,detail})=>{
    for(const u of [2.4,3.15,3.9,4.55]) { kit.material='glass'; f.panel(u-.24,u+.24,v(77.05),v(80.15),.012); } kit.material='stone'; for(const u of [2.05,2.78,3.53,4.23,4.88]) f.block(u-.13,u+.13,v(76.8),v(80.2),0,.22); f.block(1.9,5,v(76.5),v(76.8),0,.24);
    const top=(u:number)=>u<.9 ? 74.9+u*.5 : u<2 ? 75.4+(u-.9)*1.2 : u<4.8 ? 76.5 : u<6.4 ? 76.5-(u-4.8)*1.5 : 74; const n=detail>1 ? 6 : 14, s=6.5/n;
    for(let i=0;i<n;i++) for(let j=0;j<9;j++) { const y=73.6+j*.34, a=i*s+(j%2 ? s/2 : 0), b=Math.min(6.5,a+s-.03); if(y+.3>top((a+b)/2) || b<=a) continue; kit.material=(i*7+j*5)%3 ? 'dressedPale' : 'stone'; f.block(a,b,v(y),v(y)+.31,0,.1+((i*3+j*5)%4)*.03); }
    kit.material='stone'; f.block(6.75,f.l,v(76.65),v(76.95),0,.4);
  }),
  // 3286, nº 225. Cream, lights in stone frames, small balconies for flowers, the entry at the left.
  1090083065:h=>{
    const us=[4.72,7.58,10.58], S={pane:'plain' as const,frame:'timberDark',rollerFinish:'limeTan'};
    return sheet(h,[78,81,84.1],{0:[door(1.85,.42,76.45,{colour:'timberDark'}),...each([7.55,10.65],u=>low(u,.68,74.15,74.6)),...each(us,u=>roll(u,.63,76.12,77.4,1,S)),...each(us,u=>roll(u,.62,79.4,80.65,.9,S)),...each(us,u=>roll(u,.62,82.5,83.75,.9,S)),w(1.9,.35,79,80.73,{frame:'timberDark',pane:'plain'}),w(1.92,.34,82.02,83.62,{frame:'timberDark',pane:'plain'})]},
      {wall:'limeFaint',band:'stoneOld',wide:.18},({kit,f,v,detail})=>{ kit.material='stoneOld'; for(const [a,b] of [[0,1.25],[2.45,f.l]]) f.block(a,b,v(71),v(75.1),0,.06); f.block(0,f.l,v(81),v(81.06),0,.03); f.block(1.3,2.45,v(76.5),v(77.35),0,.05);
        for(const u of us) { f.block(u-1.1,u+1.1,v(78.98),v(79.12),0,.35); for(const s of [-1,1]) f.block(u+s*.75-.1,u+s*.75+.1,v(78.75),v(78.98),0,.2); rail(kit,f,u-1.08,u+1.08,v(79.12),.32,detail,'iron',.22); kit.material='stoneOld'; }
        kit.material='iron'; for(const y of [78.9,81.95]) if(detail<2) for(let i=0;i<=5;i++) f.block(1.5+i*.16,1.52+i*.16,v(y),v(y)+1.95,.1,.12); kit.material='limeFaint'; f.block(-.05,f.l+.05,v(83.85),v(84.1),0,.45); }); },
  // 4343, nº 230. White: a door in the middle, a balcony over it, lights in pale stone.
  596585701:h=>sheet(h,[79.35,83.8],{0:[leaf(3.77,.56,77.75,'door'),over(3.77,.5,77.85,78.5,'door'),...each([1.42,6.12],u=>w(u,.46,76.56,78.55,G)),...each([1.42,6.1],u=>low(u,.48,74,74.58)),...each([1.42,6.1],u=>w(u,.5,80.67,82.65,G)),french(3.77,.55,79.65,82.68,2.1,4.9,G)]},
    {wall:'limeOld',band:'limeBlush',wide:.22},({kit,f,v})=>{ kit.material='stone'; for(const [a,b] of [[0,3],[4.55,f.l]]) f.block(a,b,v(71.5),v(74.85),0,.06); f.block(2.05,4.95,v(79.35),v(79.62),0,.7); kit.material='white'; f.block(0,f.l,v(79),v(79.2),0,.1); f.block(-.03,f.l+.03,v(83.35),v(83.75),0,.28); for(const [a,b] of [[0,.3],[f.l-.3,f.l]]) f.block(a,b,v(74.85),v(83.35),0,.07); }),
  // 4559, nº 234. Its pale blue twin.
  466310839:h=>sheet(h,[79.35,83.8],{0:[leaf(3.55,.55,77.75,'door'),over(3.55,.5,77.85,78.5,'door'),...each([1.3,5.75],u=>w(u,.46,76.56,78.55,G)),...each([1.3,5.75],u=>low(u,.48,74.1,74.6)),...each([1.3,5.75],u=>w(u,.5,80.7,82.65,G)),french(3.5,.55,79.65,82.65,2.1,4.9,G)]},
    {wall:'blue',band:'limeBlush',wide:.22},({kit,f,v})=>{ kit.material='stone'; for(const [a,b] of [[0,2.8],[4.3,f.l]]) f.block(a,b,v(71.5),v(74.85),0,.06); f.block(2.05,4.95,v(79.35),v(79.62),0,.7); kit.material='white'; f.block(0,f.l,v(79),v(79.2),0,.1); f.block(-.03,f.l+.03,v(83.35),v(83.75),0,.28); for(const [a,b] of [[0,.3],[f.l-.3,f.l]]) f.block(a,b,v(74.85),v(83.35),0,.07); }),
  // 3789, nº 236. Light blue between pale piers, carved heads, an iron balcony, three gabled dormers.
  121120105:h=>{
    const us=[1.2,4.78,8.5];
    return sheet(h,[78,83.2],{0:[leaf(1.2,.55,76.5,'slateDark'),low(1.2,.49,76.6,77.2,'slateDark'),...each([4.76,8.5],u=>w(u,.43,75.36,77.2,G)),...each([us[0],us[2]],u=>w(u,.44,79.1,80.97,G)),french(us[1],.45,78.3,80.95,3.75,6.05,G)]},
      {wall:'limeSky',band:'stone',wide:.2},d=>{ const {kit,f,v}=d;
        kit.material='stone'; for(const [a,b] of [[0,.55],[1.85,f.l]]) f.block(a,b,v(72),v(74.85),0,.06); for(const u of [0,2.35,6.85,f.l-.45]) f.block(u,u+.45,v(74.85),v(83.45),0,.07); f.block(0,f.l,v(77.8),v(77.98),0,.12); f.block(0,f.l,v(82.5),v(82.65),0,.08); f.block(-.05,f.l+.05,v(83.45),v(83.8),0,.32); for(const u of us) crown(d,u,.68,81.25,'stone',.32); for(const u of [3.95,5.65]) f.block(u,u+.2,v(77.75),v(78.1),0,.5);
        for(const u of us) dormer(d,u,.62,83.85,84.85,-.55,'limeSky',.6);
      }); },
  // 3975, nº 246. White: green tiles and small arched lights in the attic, a round gable over the middle bay, an iron balcony.
  571723057:h=>{
    const F={frame:'white',grid:[2,3] as const};
    return sheet(h,[78.75,82.9,84.7],{0:[leaf(5.3,.65,77.05,'doorGreen'),low(5.35,.6,77.2,77.8),...each([2.5,8.1],u=>w(u,.5,75.65,77.85,F)),low(2.5,.55,73.85,74.1),...each([2.5,8.1],u=>w(u,.48,79.95,82.1,F)),french(5.35,.58,79,82.1,4,7.15,F),...each([2.48,8],u=>w(u,.38,83.4,84.1,{frame:'iron',rise:.3}))]},
      {wall:'limeOld',band:'stone',wide:.2},d=>{ const {kit,f,v,detail}=d;
        kit.material='stoneOld'; for(const [a,b] of [[0,4.45],[6.2,f.l]]) { f.block(a,b,v(71),v(74.45),0,.07); f.block(a,b,v(74.35),v(74.5),0,.12); } for(const u of [2.5,8.1]) { f.block(u-.85,u+.85,v(75.35),v(75.5),0,.18); f.block(u-.85,u+.85,v(79.65),v(79.8),0,.18); }
        kit.material='stone'; for(const u of [2.5,5.35,8.1]) { crown(d,u,.78,82.35,'stone',.15); crown(d,u,.8,78.05,'stone',.15); } for(const u of [4.5,6.2]) f.block(u,u+.24,v(78.5),v(78.8),0,.55); f.block(0,f.l,v(78.6),v(78.72),0,.08); f.block(0,f.l,v(82.85),v(83.05),0,.14); f.block(3.8,7.05,v(82.78),v(83.1),0,.35);
        kit.material='ironGreen'; for(const [a,b] of [[.1,1.9],[3.05,3.9],[6.8,7.45],[8.55,f.l-.1]]) f.block(a,b,v(84.1),v(84.62),0,.03);
        kit.material='stone'; for(const [a,b] of [[-.05,3.9],[6.8,f.l+.05]]) f.block(a,b,v(84.62),v(84.85),0,.35);
        // The round gable with its light and the small carved block on top.
        const c=5.35, r=1.45, n=detail>1 ? 4 : 9; kit.material='limeOld'; f.slab(c-r,c+r,v(83),v(86),-.35,.08); for(let i=0;i<n;i++) { const y=i/n, k=Math.sqrt(1-((i+.5)/n)**2); kit.material='limeOld'; f.slab(c-r*k,c+r*k,v(86)+y*1.2,v(86)+(i+1)/n*1.2,-.35,.08); kit.material='stone'; for(const s of [-1,1]) f.slab(Math.min(c+s*r*k,c+s*(r*k+.2)),Math.max(c+s*r*k,c+s*(r*k+.2)),v(86)+y*1.2,v(86)+(i+1)/n*1.2,-.38,.2); }
        f.slab(c-.5,c+.5,v(87.15),v(87.35),-.38,.2); f.slab(c-.2,c+.2,v(87.35),v(87.85),-.2,.2); pane(kit,f,c,.48,v(83.85),v(85.7),.08); kit.material='stone'; for(const s of [-1,1]) f.block(c+s*.66-.1,c+s*.66+.1,v(83.8),v(85.85),.08,.16); crown({...d,f:{...f,block:(a,b,y0,y1,q0,q1)=>f.block(a,b,y0,y1,q0,q1+.08)}},c,.75,85.9,'stone',.12);
        kit.material='ironGreen'; f.block(.1,.2,v(73.5),v(84.6),.03,.13);
      }); },
};
export const antero555Seeds=Object.keys(fronts).map(Number);
const own=new Set([2031381051,1444864299,1194484456,1307487256,370087549,213268029,1865531600,973970057,892878234,1195559925,2049702119,571723057,1906733882,1418930131]);
export const antero555=(h:House,look:Look):Look=>{
  const front=fronts[h.seed];
  // Houses with a roof of this survey must carry it: else a later survey has come first.
  if(!front || h.front || !h.outline || own.has(h.seed) && !h.lidar?.compound && !h.lidar?.parts) return look;
  const all=dress(h,look,front(h));
  return {...all,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{
    // The low wing of nº 167 has nothing of its towers.
    if(h.seed===1444864299 && s.edge===0 && l<5) return [];
    // The wall of nº 195 that runs into nº 197 has no lights.
    if(h.seed===1865531600 && s.edge===2) return [];
    const row=all.holes(s,i,l); return i || s.edge===undefined ? row : row.map(o=>o.pane==='door' || o.y0>=.31 ? o : o.y0<-20 ? {...o,y0:.06} : o.y1>.7 ? {...o,y0:.31} : o); }};
};
