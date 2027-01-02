import type { House, P, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { along, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { MeshKit, v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, thick, turned, type Facade } from '../../src/world3d/landmarks/parts.ts';

// The north-east corner of Largo da Feira in 1934: the corner house of nos. 33-38, its neighbours in Rua dos Penedos and towards Rua dos Estudos, the gate with the arms and
// the hipped house in its yard. Pulled down in the 1940s (data/gone-houses.json, feira-l-…).
// Off two postcards (delcampe-874484452, delcampe-874487512) and plate CCVIII of the Inventário of 1947, their cameras worked out together: dossiers/1934/largo-da-feira-1203.
// Metres along a wall from its left end, seen from outside. Heights were measured from one datum, 1.2 m under the sea level of the model.
const CORNER=621687595, SIDE=476828140, LANE=1463827445, THREE=2056257623, GATE=2040673868, HALL=1214727002, WING=269236754, TALL=1798724085, LOW=794810259, UP=1.2;
/** The floor and the eaves of each, over that datum. */
const LEVELS:Record<number,{ floor:number; eaves:number; floors:number }>={
  [CORNER]:{floor:97.95,eaves:110.45,floors:4},[SIDE]:{floor:99.6,eaves:110.45,floors:4},[LANE]:{floor:100.6,eaves:107.95,floors:3},[THREE]:{floor:98.55,eaves:107.75,floors:3},
  [GATE]:{floor:99.14,eaves:105.45,floors:2},[HALL]:{floor:103.04,eaves:109.15,floors:2},[WING]:{floor:102.6,eaves:109.15,floors:2},
  [TALL]:{floor:103.6,eaves:119.7,floors:4},[LOW]:{floor:102.2,eaves:117.35,floors:4},
};
const leaves={pane:'casement',grid:[2,3]} as const, tall={pane:'casement',grid:[2,4]} as const, sash={pane:'sash',grid:[3,4]} as const;
/** Doors with lights in their leaves, and a door over a step in the rising lane. */
const shop=(u:number,half:number,y1:number)=>d(u,half,y1,{glazed:true,colour:'timberDark'});
const raised=(u:number,half:number,y0:number,y1:number)=>w(u,half,y0,y1,{pane:'door',colour:'timberDark'});

/** A moulded head over an opening on its frieze. */
const hood=(f:Wall,u:number,y0:number,y1:number,half=.98,bare='limeOld')=>{
  f.kit.material=bare;f.block(u-.72,u+.72,y0,y1-.3,0,.05);f.block(u-half+.16,u+half-.16,y1-.3,y1-.16,0,.14);f.block(u-half+.06,u+half-.06,y1-.16,y1-.07,0,.24);
  f.kit.material='stoneOld';f.block(u-half,u+half,y1-.07,y1,0,.32);
};
/** A raised frame of stone round an opening. */
const frame=(f:Wall,u:number,half:number,y0:number,y1:number,by=.2,sill=true)=>{
  f.kit.material='stoneOld';f.block(u-half-by,u-half,y0,y1,0,.03);f.block(u+half,u+half+by,y0,y1,0,.03);f.block(u-half-by,u+half+by,y1,y1+by,0,.03);if(sill) f.block(u-half-by,u+half+by,y0-by,y0,0,.03);
};
const rail=(f:Wall,a:number,b:number,y:number,out:number,detail:number)=>{
  f.kit.material='iron';const t=.018;
  for(const h of [y+.06,y+.93,y+1.02]) { f.block(a,b,h-t,h+t,out-.04,out);f.block(a,a+.04,h-t,h+t,0,out);f.block(b-.04,b,h-t,h+t,0,out); }
  for(const u of [a,b-.05]) f.block(u,u+.05,y,y+1.08,out-.05,out);
  for(let u=a+.14;u<b-.1;u+=detail ? .45 : .14) f.block(u-.01,u+.01,y,y+1.02,out-.03,out-.01);
};

const FRONT=[2.44,5.08,7.63,10.25,12.85,15.5], NORTH=[1.64,5.1,8.7];
const LIGHTS={pane:'sash',grid:[4,6]} as const;
const sheets:Record<number,(h:House,old?:boolean)=>Sheet>={
  // Six bays to the square, each with a moulded head, balconies on one long slab. Plain frames to the cathedral. A terrace behind a parapet over its north half.
  // `old`: as the photograph of 1873-78 has it (alta-218, ticket 1321): sashes in the two upper floors, one railing the whole length, a step of stone along the wall,
  // a stepped wall between the terrace and the roof, a longer hut. The sides it does not show are those of the 1940s.
  [CORNER]:(h,old)=>({floors:[3.25,2.95,2.8,3.5],
    rows:{0:[FRONT.map(u=>old ? d(u,.53,2.15,{colour:'timberDark'}) : shop(u,.53,2.15)),along(FRONT,.53,3.3,5.56,tall),along(FRONT,.53,7.11,8.39,old ? LIGHTS : leaves),along(FRONT,.54,9.89,11.11,old ? LIGHTS : leaves)],
      1:[[w(1.38,.33,1.07,2.18,{pane:'plain'}),raised(3.47,.42,1.2,3.2)],[w(1.33,.42,3.3,5.4,{...tall,balcony:'iron',rail:[.6,2.1]})],[w(1.33,.42,6.95,8.17,leaves)],[w(1.3,.4,9.69,10.82,leaves)]],
      2:[[],[],[],[]],3:[[],[],[],[]],
      4:[NORTH.map(u=>shop(u,.55,2.58)),along(NORTH,.53,4.22,5.65,leaves),along(NORTH,.53,7.11,8.54,leaves),along(NORTH,.53,9.85,11.37,leaves)]},
    look:{wall:'white',band:'limeOld',wide:.1},
    draw:({kit,wall,y,detail})=>{
      const f=wall(0),s=wall(1),n=wall(4),bare=old ? 'limeGrey' : 'limeOld';
      for(const u of FRONT) { for(const [a,b] of [[5.66,6.22],[8.49,9.08],[11.21,11.7]] as const) hood(f,u,y+a,y+b,.98,bare);
        kit.material=bare;f.block(u-.72,u+.72,y+6.22,y+7.01,0,.03);f.block(u-.72,u+.72,y+9.08,y+9.79,0,.03);f.block(u-.78,u+.78,y+2.2,y+2.32,0,.1);
        kit.material='stoneOld';for(const o of [-.66,.66]) f.block(u+o-.1,u+o+.1,y+2.78,y+3.09,0,.42); }
      for(const [a,b] of [[5.5,6.1],[8.25,8.95],[10.95,11.6]] as const) hood(s,1.33,y+a,y+b,.75,bare);
      kit.material='stoneOld';f.block(1.24,16.5,y+3.09,y+3.27,0,.58);f.block(0,f.l,y+3.2,y+3.27,0,.05);
      if(old) { rail(f,1.3,16.44,y+3.27,.55,detail);kit.material='stoneOld';f.block(.3,17.2,y-.75,y+.06,0,1.5); }
      else for(const u of FRONT) rail(f,u-1.14,u+1.14,y+3.27,.55,detail);
      // the corners: ashlar on a stone foot, a capital under the eaves; at the lane they go round the corner (alta-218 and pl. CCVIII), greyer than the wall
      for(const [g,a,b] of [[f,0,.86],[f,f.l-1.1,f.l],[s,0,.52],[n,n.l-.78,n.l],[n,0,.42]] as const) {
        kit.material='stoneOld';g.block(a,b,y-.6,y+.54,0,.09);kit.material=old ? 'stoneOld' : 'limeGrey';g.block(a,b,y+.54,y+11.38,0,.04);
        if(b-a>.5) { g.block(a,b,y+11.38,y+11.6,0,.1);g.block(a-.04,b+.04,y+11.6,y+11.95,0,.2);g.block(a-.08,b+.08,y+11.95,y+12.3,0,.32); } }
      kit.material='limeOld';f.block(0,f.l,y+12.08,y+12.3,0,.14);f.block(0,f.l,y+12.3,y+12.48,0,.32);s.block(0,s.l,y+12.3,y+12.48,0,.24);
      for(const u of NORTH) { frame(n,u,.55,y,y+2.58,.2,false);n.block(u-.85,u+.85,y+2.78,y+2.86,0,.1);for(const [a,b] of [[4.22,5.65],[7.11,8.54],[9.85,11.37]] as const) frame(n,u,.53,y+a,y+b); }
      // the light over the raised door of the lane
      kit.material='dark';s.panel(3.05,3.89,y+3.2,y+4.02,.012);frame(s,3.47,.42,y+1.2,y+4.02,.14,false);
      const top=h.floor+12.5;
      kit.material='limeOld';
      for(const [a,b] of [[old ? .3 : .9,3.98],[6.03,9.3]] as const) thick(f,a,b,top,top+1.05,-.55,-.3);
      thick(n,.3,n.l-.9,top,top+1.05,-.55,-.3);
      rail({...f,block:(a,b,c,e,i,o)=>f.block(a,b,c,e,i-.42,o-.42)} as Wall,3.98,6.03,top,.04,detail);
      // a course of tiles under the parapet to the north, a grey foot between the doors
      kit.material='tile';n.block(0,n.l,top-.06,top+.05,0,.26);
      kit.material='limeGrey';
      for(const [g,us,half,l] of [[f,FRONT,.56,f.l],[n,NORTH,.76,n.l]] as const) { if(old && g===f) continue; let a=0;for(const u of [...us,l+half]) { if(u-half>a) g.block(a,u-half,y-.6,y+.5,0,.025);a=u+half; } }
      // a stack right behind the terrace; the wall to the yard stands 1.8 m over the eaves and carries a broad slotted one
      if(old) steps(kit,f,top);else stack(kit,f,[9.5,10.6],[-.45,-1.25],top-.1,top+1.35,top+1.6,'limeOld');
      const r=wall(3);kit.material='white';thick(r,0,r.l,top-.05,top+1.8,-.3,0);kit.material='tile';thick(r,0,r.l,top+1.8,top+1.9,-.36,.1);
      stack(kit,r,[2.45,4],[.02,-.8],top+1.9,top+3.3,top+3.65,'limeSmoke',true);
      if(old) { shed(kit,f,top);hatch(kit,f,top,[12.7,13.6],.42); } else hut(kit,f,top);
    }}),
  [SIDE]:()=>({floors:[3.45,2.55,2.35,2.5],
    rows:{0:[[raised(.65,.32,0,2.45),raised(2.24,.32,.37,2.48),raised(3.4,.27,.55,2.48)],along([.58,3.37],.37,3.8,4.93,sash),along([.58,3.37],.37,6.18,7.3,sash),along([.58,3.37],.36,8.53,9.4,sash)]},
    look:{wall:'white',band:'limeOld',wide:.14},
    // the kitchen stack on the edge of the wall to the yard
    draw:({kit,wall,y})=>stack(kit,wall(2),[.15,1.9],[.02,-.8],y+10.8,y+12.6,y+12.9,'limeSmoke',true)}),
  [LANE]:()=>({floors:[2.8,2.5,2.05],
    rows:{0:[[shop(.64,.32,2.28),raised(2.02,.3,.63,2.3),raised(3.25,.3,1.13,2.69)],
      [w(.6,.36,3.78,4.92,sash),w(1.98,.38,2.9,4.95,{...tall,balcony:'iron',rail:[1.3,2.75]}),w(3.2,.3,3.75,4.87,sash),w(4.76,.3,2.9,3.85,sash)],
      [w(.65,.33,5.95,7,sash),w(3.17,.31,5.86,6.9,sash),w(4.76,.28,5.35,6.35,sash)]]},
    look:{wall:'white',band:'limeOld',wide:.14},
    draw:({kit,wall,y})=>{ hood(wall(0),1.98,y+5.05,y+5.4,.62);
      // in the yard a chimney breast up the whole wall, a ledge, and the slotted head over it
      const r=wall(2),[a,b]=[3.2,4.95];kit.material='limeSmoke';thick(r,a,b,y-1.5,y+9.95,-.55,.3);thick(r,a-.05,b+.05,y+9.95,y+10.07,-.6,.35);
      stack(kit,r,[a+.05,b-.05],[.26,-.5],y+10.07,y+11.05,y+11.25,'limeSmoke',true); }}),
  // Three sash windows a floor and a low dark foot; between it and the corner house a wall with a door.
  [THREE]:()=>({floors:[3.25,2.95,3],
    rows:{0:[[w(1.76,.49,1.05,2.45,sash),w(4.56,.48,1.05,2.45,sash),d(7.25,.55,2.44,{colour:'timberDark'})],[w(1.76,.49,4.07,5.43,sash),w(4.56,.48,4.07,5.43,sash),w(7.38,.48,4.07,5.43,sash)],along([1.76,4.56,7.38],.48,7,8.4,sash)],
      1:[[],[],[]],3:[[],[],[]]},
    look:{wall:'white',band:'stoneOld',wide:.16},
    draw:({kit,wall,y})=>{ const f=wall(0);
      kit.material='limeSmoke';f.block(0,6.55,y-1,y+.62,0,.03);
      kit.material='white';thick(f,f.l-.02,f.l+1.28,y-1,y+5.9,-.4,-.05);kit.material='stoneOld';f.block(f.l+.12,f.l+1.12,y-.3,y+2.18,-.05,0);
      kit.material='timberDark';f.block(f.l+.26,f.l+.98,y-.3,y+2.02,-.03,.02);hatch(kit,f,y+9.2); }}),
  // The small house beside the gate: a great chimney on its west wall. The gate, the yard wall and the shed behind it are drawn with it.
  [GATE]:h=>({floors:[3.6,2.75],
    rows:{0:[[d(1.62,.53,2.19,{colour:'timberDark'}),w(3.66,.5,1.51,2.19,{pane:'plain'})],[w(1.65,.48,4.52,5.86,sash),w(3.6,.48,4.52,5.86,sash)]],
      1:[[],[w(1.24,.5,4.75,5.95,sash)]],2:[[],[]],4:[[],along([.74,2.52,4.74],.53,4.62,6,{pane:'plain',blind:true})]},
    look:{wall:'white',band:'stoneOld',wide:.2},
    draw:({kit,wall,y,detail})=>{ const f=wall(0),s=wall(1),e=wall(4);
      kit.material='limeGrey';f.block(0,.57,y-1,y+6.25,0,.03);e.block(e.l-.45,e.l,y-1,y+6.25,0,.03);s.block(0,.35,y-1,y+6.25,0,.03);
      chimney(kit,s,y);gate(kit,h,detail); }}),
  // The hipped house of the printing works: five windows over the yard, four to the street and a door up the slope.
  [HALL]:()=>({floors:[3.3,2.81],
    rows:{0:[along([1.84,4.9,7.98,11.02],.53,.89,2.33,sash),along([1.84,4.9,7.98,11.02,14.02],.54,3.82,5.44,sash)],
      5:[[w(.87,.3,1.73,2.54,{pane:'plain'}),d(4.72,.5,2.5,{colour:'timberDark'}),w(7.58,.43,.89,2.4,sash),w(10.39,.43,.89,2.35,sash)],along([.87,4.47,7.23,10.25],.42,3.82,5.44,sash)]},
    look:{wall:'white',band:'stoneOld',wide:.2},
    draw:({kit,wall,y})=>{ const f=wall(0),s=wall(5);kit.material='limeGrey';
      f.block(0,.63,y-2.5,y+6.1,0,.03);f.block(f.l-.63,f.l,y-2.5,y+6.1,0,.03);s.block(s.l-.5,s.l,y-2.5,y+6.1,0,.03);f.block(0,f.l,y+5.84,y+6.08,0,.16);s.block(0,s.l,y+5.84,y+6.08,0,.16); }}),
  // Behind, the first house of Rua dos Estudos beyond the lane: two windows in a high blank side, a parapet with a sunk panel. Its street front shows only along the wall:
  // a long balcony on the first floor and on the top one; the number of its bays is a guess.
  [TALL]:()=>{ const bays=[1.7,4.75,7.8];return {floors:[4.6,3.8,4.5,3.2],
    rows:{0:[bays.map(u=>shop(u,.55,2.7)),bays.map(u=>w(u,.5,4.65,7.1,{...tall,balcony:'iron',rail:[.7,8.8]})),along(bays,.5,9.05,10.95,leaves),bays.map(u=>w(u,.5,12.95,15.35,{...tall,balcony:'iron',rail:[.7,8.8]}))],
      1:[[],[],along([1.77,5.3],.5,9.05,10.5,leaves),along([1.77,5.3],.51,13.93,15.45,leaves)],2:[[],[],[],[]],3:[[],[],[],[]]},
    look:{wall:'white',band:'limeOld',wide:.14},
    draw:({kit,wall,y})=>{ const top=y+16.1;
      for(const k of [0,1]) { const f=wall(k);kit.material='white';thick(f,0,f.l,top-.05,top+1.1,-.3,0);kit.material='limeOld';f.block(0,f.l,top-.12,top+.02,0,.16);f.block(0,f.l,top+1.02,top+1.14,-.32,.1);
        kit.material='limeGrey';f.panel(.9,f.l-.9,top+.25,top+.82,.012); } }}; },
  [LOW]:()=>({floors:[3.8,3.8,3.8,3.75],rows:{0:[undefined,undefined,undefined,[]],1:[[],[],[],[]]},look:{wall:'white',band:'limeOld',wide:.14},
    draw:({kit,wall,y})=>{ const f=wall(0);kit.material='tile';f.block(0,f.l,y+13.7,y+13.82,0,.22);kit.material='limeOld';thick(f,0,f.l,y+15.1,y+15.4,-.3,.06); }}),
};

/** The way out on the terrace: a little gabled house behind the parapet. */
/** 1873: the wall between the terrace and the roof climbs the slope in steps, highest at the ridge. Measured to the ridge; behind it the same steps down, a guess. */
const steps=(kit:MeshKit,f:Wall,y:number)=>{
  kit.material='limeOld';
  for(const [near,far,up] of [[-.3,-2.3,1.05],[-2.3,-2.8,1.65],[-2.8,-4.5,2.35],[-4.5,-6.2,2.75],[-6.2,-7.4,1.65],[-7.4,-8.6,1.05]] as const) thick(f,9.05,9.3,y-.05,y+up,far,near);
};
/** 1873: the hut over the stairs, long and boarded, its door to the square, a hipped roof of tiles. */
const shed=(kit:MeshKit,f:Wall,y:number)=>{
  const [a,b,near,far]=[4.3,5.6,-1.4,-6],e=y+2.6,r=y+3.4,m=(a+b)/2,at=f.at,o=.28,half=(b-a)/2+o;
  kit.material='timberDark';thick(f,a,b,y,e,far,near);
  kit.material='timber';f.block(a+.18,a+.98,y+.05,y+1.55,near,near+.03);kit.material='dark';f.block(a+.18,a+.98,y+1.62,y+2.35,near,near+.02);
  const c=[at(a-o,e-.06,near+o),at(b+o,e-.06,near+o),at(b+o,e-.06,far-o),at(a-o,e-.06,far-o)],p=at(m,r,near+o-half),q=at(m,r,far-o+half),up=v3(0,1,0);
  kit.material='tile';kit.quad(c[1],c[2],q,p,up);kit.quad(c[3],c[0],p,q,up);kit.tri(c[0],c[1],p,up);kit.tri(c[2],c[3],q,up);
  kit.material='timberDark';kit.quad(c[0],c[1],c[2],c[3],v3(0,-1,0));
};
const hut=(kit:MeshKit,f:Wall,y:number)=>{
  const [a,b,near,far]=[4.35,6.15,-1.7,-4.9],m=(a+b)/2,e=y+1.75,r=y+2.55,at=f.at;
  kit.material='limeOld';thick(f,a,b,y,e,far,near);
  for(const o of [near,far]) kit.tri(at(a,e,o),at(b,e,o),at(m,r,o),at(a,0,o).sub(at(a,0,(near+far)/2)));
  kit.material='tile';for(const s of [-1,1]) { const u=m+s*((b-a)/2+.25),low=e-.22;kit.quad(at(m,r+.05,near+.25),at(m,r+.05,far-.1),at(u,low+.05,far-.1),at(u,low+.05,near+.25),v3(0,1,0)); }
  kit.material='timberDark';f.block(a+.2,a+.95,y+.05,y+1.65,near,near+.03);
};
/** A broad kitchen stack, a little narrower to the top, under a hipped cap; a row of small slots under the cap. */
const stack=(kit:MeshKit,f:Wall,[a,b]:readonly [number,number],[near,far]:readonly [number,number],foot:number,neck:number,top:number,colour:string,slots=false)=>{
  const at=f.at,mid=(near+far)/2,c=(h:number)=>at((a+b)/2,h,mid),box=(i:number,h:number)=>[at(a+i,h,near),at(b-i,h,near),at(b-i,h,far),at(a+i,h,far)],low=box(0,foot),high=box(.07,neck);
  kit.material=colour as typeof kit.material;
  const side=(p:ReturnType<typeof box>,q:ReturnType<typeof box>)=>p.forEach((v,i)=>{ const j=(i+1)%4,out=v.clone().add(p[j]).multiplyScalar(.5).sub(c(v.y));kit.quad(v,p[j],q[j],q[i],out); });
  side(low,high);const e=at(a+.4,top,mid),g=at(b-.4,top,mid);side(high,[e,g,g,e]);
  if(!slots) return;
  kit.material='dark';const n=6,l=b-a-.5;for(let i=0;i<n;i++) { const u=a+.25+l*(i+.5)/n;for(const [p,q] of [[near,near+.012],[far-.012,far]] as const) f.block(u-.05,u+.05,neck-.34,neck-.14,p,q); }
};
/** The roof hatch of the house of three windows, its lid up: hinged at the upper edge, held a little over the level. */
const hatch=(kit:MeshKit,f:Wall,eaves:number,[a,b]:readonly [number,number]=[3.3,4.05],slope=.48)=>{
  const at=f.at,[up,low]=[-3.25,-2.4],y=(o:number)=>eaves-slope*o+.06,lid=y(up)+.04+.18,t=.05;
  kit.material='dark';kit.quad(at(a,y(low),low),at(b,y(low),low),at(b,y(up),up),at(a,y(up),up),v3(0,1,0));
  kit.material='timberDark';for(const s of [0,t]) kit.quad(at(a-.04,y(up)+s,up),at(b+.04,y(up)+s,up),at(b+.04,lid+s,low),at(a-.04,lid+s,low),v3(0,s ? 1 : -1,0));
  for(const u of [a-.04,b+.04]) kit.quad(at(u,y(up),up),at(u,y(up)+t,up),at(u,lid+t,low),at(u,lid,low),at(u+(u>a ? 1 : -1),0,0).sub(at(u,0,0)));
  kit.quad(at(a-.04,lid,low),at(b+.04,lid,low),at(b+.04,lid+t,low),at(a-.04,lid+t,low),f.out);
  f.block(b-.08,b-.04,y(low),lid,low-.04,low);
};
/** The smoked chimney on the west wall, drawn in towards its cap. */
const chimney=(kit:MeshKit,s:Wall,y:number)=>{
  const at=s.at;
  const a=s.l-2.1,b=s.l-.02,ring=(i:number,h:number)=>[at(a+i,h,-.02-i*.3),at(b-i*.35,h,-.02-i*.3),at(b-i*.35,h,-1.25+i*.3),at(a+i,h,-1.25+i*.3)];
  const wrap=(p:ReturnType<typeof ring>,q:ReturnType<typeof ring>)=>{ const c=p.reduce((t,v)=>t.add(v.clone().multiplyScalar(.25)),v3(0,0,0));
    for(let i=0;i<4;i++) { const j=(i+1)%4,out=p[i].clone().add(p[j]).multiplyScalar(.5).sub(c);out.y=0;kit.quad(p[i],p[j],q[j],q[i],out); } };
  kit.material='slate';wrap(ring(0,y+5.9),ring(.2,y+9.55));const lip=ring(.06,y+9.55),rim=ring(.06,y+9.72),cap=ring(.3,y+10.05),top=ring(.5,y+10.18);
  wrap(lip,rim);kit.fan(lip,v3(0,-1,0));wrap(rim,cap);wrap(cap,top);kit.fan(top,v3(0,1,0));
};

/** The corner of the yard at the street and the two ends of its wall. */
const YARD:P=[164.17,-27];
/** From the corner of the yard to the small house (0…13.75): the wall, the gate with the arms, the wall again; from the corner up the street to the hipped house: the other wall. */
const gate=(kit:MeshKit,h:House,detail:number)=>{
  const [j]=h.outline!,y=(a:number)=>a+UP,line=(p:P,q:P):Facade & {l:number}=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l;
    const f=facade(kit,p[0],p[1],-uz,ux);/* u runs from p to q, out to the street */const sign=Math.sign(f.at(1,0,0).x-p[0])===Math.sign(ux) ? 1 : -1;
    if(sign<0) throw new Error('the yard wall runs the wrong way');return {...f,l}; };
  const f=line(YARD,j),low=98.2;
  /** A wall with a sloping top, closed on all sides. */
  const wall=(g:Facade,a:number,b:number,ta:number,tb:number,foot:number)=>{ const q=(u:number,t:number,o:number)=>g.at(u,y(t),o),back=g.out.clone().negate();
    kit.quad(q(a,foot,0),q(b,foot,0),q(b,tb,0),q(a,ta,0),g.out);kit.quad(q(a,foot,-.45),q(b,foot,-.45),q(b,tb,-.45),q(a,ta,-.45),back);
    kit.quad(q(a,ta,0),q(b,tb,0),q(b,tb,-.45),q(a,ta,-.45),v3(0,1,0));
    const along=g.at(1,0,0).sub(g.at(0,0,0));for(const [u,t,s] of [[a,ta,-1],[b,tb,1]] as const) kit.quad(q(u,foot,0),q(u,foot,-.45),q(u,t,-.45),q(u,t,0),along.clone().multiplyScalar(s)); };
  kit.material='white';
  for(const [a,b,ta,tb] of [[0,1.13,103.42,103.33],[1.13,1.9,103.33,103],[1.9,2.6,103,102.86],[2.6,8.72,102.86,102.94],[12.52,f.l,103.02,103.02]] as const) wall(f,a,b,ta,tb,low);
  const up=line(hallCorner,YARD),u2=up.l;
  for(let i=0;i<4;i++) { const t=(k:number)=>105.38+(103.69-105.38)*k/4;wall(up,u2*i/4,u2*(i+1)/4,t(i),t(i+1),99.4); }
  kit.material='limeGrey';
  f.block(0,.7,y(low),y(103.7),0,.07);f.block(6.98,7.57,y(low),y(102.88),0,.025);f.block(.7,6.98,y(low),y(100.35),0,.03);f.block(7.57,8.72,y(low),y(100),0,.03);f.block(12.52,f.l,y(low),y(99.8),0,.03);
  up.block(u2-.5,u2,y(99.4),y(103.7),0,.07);
  kit.quad(up.at(0,y(99.4),.03),up.at(u2-.5,y(99.4),.03),up.at(u2-.5,y(101.2),.03),up.at(0,y(102.45),.03),up.out);kit.quad(up.at(0,y(102.45),.03),up.at(u2-.5,y(101.2),.03),up.at(u2-.5,y(101.2),0),up.at(0,y(102.45),0),v3(0,1,0));
  kit.material='dark';up.panel(u2-10.2,u2-9,y(102.57),y(103.5),.012);
  // the tiled shed behind the wall
  kit.material='tile';kit.quad(f.at(2.6,y(102.84),-.46),f.at(8.4,y(102.84),-.46),f.at(8.4,y(103.75),-3.4),f.at(2.6,y(103.75),-3.4),v3(0,1,0));
  kit.material='limeOld';for(const [u,s] of [[2.6,-1],[8.4,1]] as const) kit.quad(f.at(u,y(99.6),-.46),f.at(u,y(102.83),-.46),f.at(u,y(103.74),-3.4),f.at(u,y(99.6),-3.4),f.at(s,0,0).sub(f.at(0,0,0)));
  kit.quad(f.at(2.6,y(99.6),-3.4),f.at(8.4,y(99.6),-3.4),f.at(8.4,y(103.74),-3.4),f.at(2.6,y(103.74),-3.4),f.out.clone().negate());
  portal(kit,f,y,low,detail);
};
/** The corner of the hipped house where the yard wall meets it (feira-l-hall, its first point). */
const hallCorner:P=[166.67,-14.06];

/** The gate of the eighteenth century: rusticated piers with urns, a flat arch, a broken curved pediment round a coat of arms. The arms themselves cannot be read: a plain oval. */
const portal=(kit:MeshKit,f:Facade,y:(a:number)=>number,low:number,detail:number)=>{
  const mid=10.61, n=detail ? 6 : 14, piers=[[8.72,9.24],[11.98,12.52]] as const;
  kit.material='timberDark';f.fill({u:mid,half:1.16,y0:y(low),spring:y(102.42),rise:.27},-.32,n);
  kit.material='stoneOld';f.surround({u:mid,half:1.14,y0:y(low),spring:y(102.42),rise:.27},.22,.1,n);
  // the wall over the arch, up to the moulding
  const arc=(u:number)=>102.42+.27*Math.sqrt(Math.max(0,1-((u-mid)/1.16)**2));
  for(let i=0;i<n;i++) { const a=mid-1.34+2.68*i/n,b=mid-1.34+2.68*(i+1)/n,g=(u:number)=>Math.abs(u-mid)>=1.14 ? 102.42 : arc(u);
    kit.quad(f.at(a,y(g(a)),.04),f.at(b,y(g(b)),.04),f.at(b,y(103.06),.04),f.at(a,y(103.06),.04),f.out); }
  for(const s of [-1,1]) { const u=mid+s*1.16;kit.quad(f.at(u,y(low),.04),f.at(u,y(102.42),.04),f.at(u,y(102.42),-.33),f.at(u,y(low),-.33),f.at(-s,0,0).sub(f.at(0,0,0))); }
  // its thickness, as seen from the yard
  for(const [a,b,h] of [[piers[0][0],mid-1.16,low],[mid+1.16,piers[1][1],low],[mid-1.16,mid+1.16,102.7]] as const) thick(f,a,b,y(h),y(103.05),-.45,.03);
  kit.material='timberDark';kit.quad(f.at(mid-1.16,y(low),-.34),f.at(mid+1.16,y(low),-.34),f.at(mid+1.16,y(102.7),-.34),f.at(mid-1.16,y(102.7),-.34),f.out.clone().negate());kit.material='stoneOld';
  f.block(mid-.14,mid+.14,y(102.66),y(103.15),0,.2);
  for(const [a,b] of piers) {
    f.block(a-.06,b+.06,y(low),y(99.75),0,.22);for(let c=99.75,i=0;c<102.9;c+=.45,i++) { f.block(a,b,y(c),y(Math.min(102.92,c+.41)),0,.18);f.block(a+.03,b-.03,y(Math.min(102.92,c+.41)),y(Math.min(102.93,c+.45)),0,.14); }
    f.block(a-.06,b+.06,y(102.92),y(103.03),-.3,.24);f.block(a-.14,b+.14,y(103.03),y(103.15),-.36,.32);
    // the urn: a square foot, a round body under a stepped lid
    const o=f.at((a+b)/2,0,0),c=o.add(f.out.clone().multiplyScalar(-.02));f.block((a+b)/2-.24,(a+b)/2+.24,y(103.15),y(103.26),-.26,.22);
    turned(kit,c.x,c.z,[[.2,y(103.26)],[.12,y(103.38)],[.15,y(103.43)],[.3,y(103.58)],[.33,y(103.72)],[.31,y(103.8)],[.33,y(103.82)],[.25,y(103.92)],[.1,y(104)],[0,y(104.06)]],detail ? 8 : 16);
  }
  // the two swept halves of the pediment, rising from the piers to the arms
  const m=detail ? 5 : 12,sweep=(t:number)=>103.18+.72*(1-Math.cos(t*Math.PI/2))**1.1;
  for(const s of [-1,1]) for(let i=0;i<m;i++) {
    const [a,b]=[i/m,(i+1)/m],u=(t:number)=>mid+s*(1.34-1*t),top=(t:number)=>y(sweep(t)),q=(t:number,h:number,o:number)=>f.at(u(t),h,o);
    for(const [dy,th,out] of [[0,.09,.3],[-.09,.12,.2]] as const) {
      kit.quad(q(a,top(a)+dy-th,out),q(b,top(b)+dy-th,out),q(b,top(b)+dy,out),q(a,top(a)+dy,out),f.out);
      kit.quad(q(a,top(a)+dy,-.2),q(b,top(b)+dy,-.2),q(b,top(b)+dy,out),q(a,top(a)+dy,out),v3(0,1,0));
      kit.quad(q(a,top(a)+dy-th,0),q(b,top(b)+dy-th,0),q(b,top(b)+dy-th,out),q(a,top(a)+dy-th,out),v3(0,-1,0)); }
    kit.quad(q(a,y(103.04),.06),q(b,y(103.04),.06),q(b,top(b)-.1,.06),q(a,top(a)-.1,.06),f.out);
    kit.quad(q(a,y(103.04),-.2),q(b,y(103.04),-.2),q(b,top(b),-.2),q(a,top(a),-.2),f.out.clone().negate());
  }
  // the block that carries the arms, an oval in a scrolled frame, a small crest
  f.block(mid-.34,mid+.34,y(103.04),y(104.05),-.2,.14);
  const oval=(rx:number,ry:number,o:number,k:number)=>Array.from({length:k},(_,i)=>{ const t=i/k*Math.PI*2;return f.at(mid+Math.cos(t)*rx,y(103.66)+Math.sin(t)*ry*(Math.sin(t)<0 ? 1.1 : 1),o); });
  const k=detail ? 8 : 18,ring=(a:ReturnType<typeof oval>,b:ReturnType<typeof oval>)=>{ for(let i=0;i<k;i++) { const j=(i+1)%k,out=a[i].clone().add(a[j]).multiplyScalar(.5).sub(f.at(mid,y(103.66),0)).add(f.out.clone().multiplyScalar(.05));kit.quad(a[i],a[j],b[j],b[i],out); } };
  const A=oval(.36,.47,.14,k),B=oval(.33,.44,.25,k),C=oval(.24,.34,.25,k),D=oval(.21,.31,.2,k);ring(A,B);ring(B,C);ring(C,D);kit.material='limeOld';kit.fan(D,f.out);
  kit.material='stoneOld';for(const s of [-1,1]) for(const [du,dy,r] of [[.38,.3,.1],[.4,-.28,.12]] as const) { const e=Array.from({length:detail ? 6 : 10},(_,i)=>{ const t=i/(detail ? 6 : 10)*Math.PI*2;return f.at(mid+s*du+Math.cos(t)*r,y(103.66)+dy+Math.sin(t)*r,.22); });kit.fan(e,f.out);
    for(let i=0;i<e.length;i++) { const p=e[i],q=e[(i+1)%e.length];kit.quad(p,q,q.clone().add(f.out.clone().multiplyScalar(-.1)),p.clone().add(f.out.clone().multiplyScalar(-.1)),p.clone().add(q).multiplyScalar(.5).sub(f.at(mid+s*du,y(103.66)+dy,.22))); } }
  f.block(mid-.24,mid+.24,y(104.05),y(104.14),-.1,.2);f.block(mid-.17,mid+.17,y(104.14),y(104.24),-.06,.16);
  for(const u of [-.17,0,.17]) f.block(mid+u-.05,mid+u+.05,y(104.24),y(104.34),-.02,.12);
};

/** Roofs: their slopes run up from the walls. Seen are those of the hipped house, the small house and the south half of the corner house; the rest follow them. */
const roofs:Record<number,(r:P[],y:number)=>{ rise:number; slopes:RoofPlane[]; groups:number[][] }>={
  [CORNER]:(r,y)=>{ const f=plan(r,0);return {rise:2,slopes:[f.pitch(y,.42),plan(r,1).pitch(y,.42,0,r[0]),plan(r,3).pitch(y,.42,0,r[0]),f.pitch(y-9*9.5,0,9),f.pitch(y+.06,0)],groups:[[0,1,2,3],[4]]}; },
  [SIDE]:(r,y)=>({rise:2,slopes:[plan(r,0).pitch(y,.42),plan(r,2).pitch(y,.42,0,r[0])],groups:[[0,1]]}),
  [LANE]:(r,y)=>({rise:1.9,slopes:[plan(r,0).pitch(y,.42),plan(r,2).pitch(y,.42,0,r[0])],groups:[[0,1]]}),
  [TALL]:(r,y)=>({rise:1,slopes:[0,2].map(k=>plan(r,k).pitch(y,.22,0,r[0])),groups:[[0,1]]}),
  [LOW]:(r,y)=>({rise:1,slopes:[0,2].map(k=>plan(r,k).pitch(y,.22,0,r[0])),groups:[[0,1]]}),
  [THREE]:(r,y)=>({rise:1.9,slopes:[plan(r,0).pitch(y,.48),plan(r,2).pitch(y,.48,0,r[0])],groups:[[0,1]]}),
  [GATE]:(r,y)=>({rise:1.4,slopes:[0,1,3,4].map(k=>plan(r,k).pitch(y,.5,0,r[0])),groups:[[0,1,2,3]]}),
  [HALL]:(r,y)=>({rise:1.5,slopes:[0,1,2,3,4,5].map(k=>upFrom(r,k,y)),groups:[[0,1,2,5],[5,3,4,0]]}),
};
/** A slope up from a wall at the inner corner of an L: into its own bar, which need not be where the middle of the plan lies. */
const upFrom=(r:P[],k:number,y:number):RoofPlane=>{
  const [x,z]=r[k],[p,q]=r[(k+1)%r.length],l=Math.hypot(p-x,q-z),s=r.reduce((t,[a,b],i)=>t+a*r[(i+1)%r.length][1]-r[(i+1)%r.length][0]*b,0)>0 ? 1 : -1,n:P=[-(q-z)/l*s,(p-x)/l*s];
  return [n[0]*.56,n[1]*.56,y+.56*(n[0]*(r[0][0]-x)+n[1]*(r[0][1]-z))];
};

export const feira1203Seeds=Object.keys(LEVELS).map(Number);
const mine=(h:House)=>!!LEVELS[h.seed] && !!h.outline && !h.lidar;
/** The corner house stood in the 1870s already: `year` 1873 gives it as the photograph of then shows it. The others begin in 1900 in the list. */
export const feira1934Plot=(h:House,year=1934):House=>{
  if(!mine(h) || h.front) return h;
  const {floor,eaves,floors}=LEVELS[h.seed],base=floor+UP,rise=roofs[h.seed]?.(h.outline!,eaves+UP).rise ?? 1.6,up=(v:number)=>v+h.floor-base;
  return {...h,...(h.seed===GATE && {joined:[false,false] as [boolean,boolean]}),floor:base,foot:Math.min(h.foot,base),floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))}),
    front:{from:year,whole:true,frame:'white',wall:'white',roof:'eaves',profile:{eaves:eaves+UP,ridge:eaves+UP+rise}}};
};
export const feira1934=(h:House,look:Look,year=1934):Look=>{
  if(!mine(h) || !sheets[h.seed]) return look;
  const {slopes,groups}=roofs[h.seed](h.outline!,LEVELS[h.seed].eaves+UP);
  return {...dress(h,look,sheet(h,sheets[h.seed](h,year<1900))),chimneys:h.seed===HALL ? 1 : h.seed===WING || h.seed===TALL || h.seed===LOW ? 2 : 0,roof:{...look.roof,compound:{slopes,groups}}};
};
