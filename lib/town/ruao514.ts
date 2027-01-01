import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';

// Rua João de Ruão between Rua Olímpio Nicolau and Rua Simões de Castro, 2026.
// Fronts off the Street View of June and September 2026, laid on the walls by the corners of the houses; roofs off the laser of 2024.
// See dossiers/today/rua-da-sofia/ruao-514.md. Metres along a wall from its left end, heights over the floor of the house.

/** A plane by its height at the start of the first wall, then the rise per metre along it and into the plot. */
type Tilt = readonly [number,number,number];
const planes=(r:P[],list:readonly Tilt[]):RoofPlane[]=>{ const p=plan(r);return list.map(([y,along,into])=>p.pitch(y,into,along)); };
/** What each roof was before, so that a later survey is never overwritten. */
const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;

export const ruao514House=(h:House):House=>{
  const r=h.outline;if(!r) return h;
  switch(h.seed) {
    // 1399. Not a house of four floors but the low annex behind nº 1872: two sheets falling to a gutter in the middle, a box at the back.
    case 494436970: {
      if(!was(h) || r.length!==6) return h;
      return {...h,floors:2,lidar:{eaves:28.35,ridge:29.05,compound:{finish:'white',slopes:planes(r,[[29.13,-.108,0],[27.6,.107,0]]),groups:[[0],[1]],
        caps:[{ring:plan(r).box(7.7,12.2,14.3,18.5),plane:[0,0,30.4],finish:'white'}]}}};
    }
    // 78. The hall of the market: two long gables side by side, their ends hidden behind the wall of the street.
    case 362089177: {
      if(!was(h,28.1) || r.length!==5) return h;
      return {...h,lidar:{eaves:28.05,ridge:29.65,compound:{slopes:planes(r,[[28.68,.204,0],[30.53,-.213,0],[25.49,.222,0],[33.55,-.206,0]]),groups:[[0,1],[2,3]]}}};
    }
    // 385. The ridge runs askew with the wall it shares; at the corner of the square a second slope climbs back to the blank gable.
    case 785611313: {
      if(!was(h,25.6) || r.length!==8) return h;
      return {...h,lidar:{eaves:25.3,ridge:28,compound:{slopes:planes(r,[[25.25,.576,-.121],[30,-.409,.069],[20.98,.512,-.082],[28+25*8.75,0,-25]]),groups:[[0,1],[2,3]]}}};
    }
    // 711. A gable along the street and two wings behind it that fall to the yard between them.
    case 151424725: {
      if(!was(h,35.8) || r.length!==11) return h;
      return {...h,lidar:{eaves:35.6,ridge:37.6,compound:{slopes:planes(r,[[35.6,0,.399],[39.52,0,-.346],[37.87,-.351,0],[32.24,.311,0],[36-25*8.6,0,25]]),groups:[[0,1],[2,4],[3,4]]}}};
    }
  }
  return h;
};

/** A wall of the plot seen from outside, u from its left end. */
const wallOf=(kit:MeshKit,ring:readonly P[],k:number)=>{
  const [x,z]=ring[k],[a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
  return {l,...facade(kit,x,z,(z-b)/l,(a-x)/l)};
};
type Wall=ReturnType<typeof wallOf>;
/** A block closed at the back too, for what stands free over the roof. */
const free=(f:Wall,a:number,b:number,y0:number,y1:number,back:number,front:number)=>{
  f.block(a,b,y0,y1,back,front);
  f.kit.quad(f.at(b,y0,back),f.at(a,y0,back),f.at(a,y1,back),f.at(b,y1,back),f.out.clone().negate());
};
/** Upright and level bars before a pane, `nx` lights wide and `ny` high. Fewer of them from afar. */
const bars=(f:Wall,a:number,b:number,y0:number,y1:number,nx:number,ny:number,of:string,detail:number,half=.02)=>{
  if(detail===2) return;
  f.kit.material=of;const [n,m]=detail ? [Math.max(1,Math.round(nx/3)),Math.max(1,Math.round(ny/3))] : [nx,ny];
  for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n;f.block(Math.max(a,u-half),Math.min(b,u+half),y0,y1,-.02,.05); }
  for(let j=0;j<=m;j++) { const y=y0+(y1-y0)*j/m;f.block(a,b,Math.max(y0,y-half),Math.min(y1,y+half),-.02,.045); }
};
/** A small square light in a proud frame of stone, drawn by hand: two rows of them stand in one storey. */
const eye=(f:Wall,u:number,y0:number,y1:number,half:number,detail:number)=>{
  const {kit}=f, t=.07;
  if(detail<2) { kit.material='stoneOld';
    for(const [a,b,c,e] of [[u-half-t,u+half+t,y1,y1+t],[u-half-t,u+half+t,y0-t,y0],[u-half-t,u-half,y0,y1],[u+half,u+half+t,y0,y1]]) f.block(a,b,c,e,0,.05); }
  kit.material='glass';f.panel(u-half,u+half,y0,y1,.012);
};
const grid=(u0:number,u1:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w((u0+u1)/2,(u1-u0)/2,y0,y1,{pane:'plain',frame:'slate',...more});

type Sheet={ floors:number[]; rows:Record<number,(Hole[]|undefined)[]>; look:Partial<Look>; draw?:(x:{ kit:MeshKit; wall:(k:number)=>Wall; y:number; detail:number })=>void };
/** Heights of the openings are over the floor of the house here, over the floor of the storey in the look. */
const sheet=(h:House,{floors,rows,look,draw}:Sheet):Front=>{
  const base=floors.map((_,i)=>floors.slice(0,i).reduce((s,v)=>s+v,0));
  // The doors stand level with the pavement on every picture.
  return {floors,look:{seenDoors:'pavement',...look},rows:Object.fromEntries(Object.entries(rows).map(([k,list])=>[k,list.map((row,i)=>row?.map(o=>({...o,y0:Math.max(0,o.y0-base[i]),y1:o.y1-base[i]})).sort((a,b)=>a.u-b.u))])),
    draw:draw && (({kit,y,detail})=>draw({kit,wall:k=>wallOf(kit,h.outline!,k),y,detail}))};
};
const along=(us:readonly number[],half:number,y0:number,y1:number,more:Partial<Hole>={})=>us.map(u=>w(u,half,y0,y1,more));
const none=(floors:number)=>Array.from({length:floors},():Hole[]=>[]);

const sheets:Record<number,Sheet>={
  // 1872, nº 9. Red plaster between white stone frames, five bays, a balcony to each French window, a passage under the last.
  1212308981:(()=>{ const bays=[2.15,4.6,7.05,9.5,11.9];return {floors:[2.95,3.05,3,4],
    rows:{0:[[...[[2.1,.95],[4.55,1.05],[7.12,1],[9.6,1]].map(([u,half],i):Hole=>i ? d(u,half,2.15,{glazed:true,colour:'dark'}) : w(u,half,.15,2.15,{pane:'plain',frame:'dark'})),{u:12.45,half:1.1,y0:0,y1:2.1,pane:'dark',own:true}],
      bays.map(u=>w(u,.5,2.98,5,{balcony:'iron',frame:'dark'})),along(bays,.58,6.87,8.05,{frame:'dark',grid:[2,1]}),along(bays,.55,9.78,10.85,{frame:'dark',grid:[2,1]})],
      // The yard side looks out over the annex from the top floor only.
      1:none(4),2:[[],[],[],undefined]},
    look:{wall:'red',band:'limeCream',wide:.17,balconyBase:'red'}}; })(),
  // 711, nº 21–23. A white front of the forties on both sides of five fins that climb from the door to over the roof.
  151424725:{floors:[5.1,3,3,3.3],
    rows:{0:[[grid(4,7.6,1.15,4),d(9.35,.6,2.75,{colour:'timberDark',glazed:true}),grid(11.05,14.7,1.15,4)],
      ...[[6,7.3],[8.7,10.1],[11.75,13.1]].map(([a,b])=>along([4.3,5.8,7.3,11.4,12.95,14.4],.45,a,b,{frame:'timberDark',grid:[4,2]}))],1:none(4),10:none(4)},
    look:{wall:'limeFaint',band:'limeCream',wide:.06},
    draw:({kit,wall,y,detail})=>{
      const f=wall(0), top=y+15.9;
      kit.material='limeSand';
      for(const [a,b] of [[1.6,3.75],[7.85,8.7],[10,10.8],[14.95,16.73]]) f.block(a,b,y-.6,y+3.1,0,.05);
      for(const [a,b] of [[4,7.6],[11.05,14.7]] as const) {
        kit.material='limeSand';f.block(a-.25,a,y-.6,y+4.25,0,.12);f.block(b,b+.25,y-.6,y+4.25,0,.12);f.block(a-.25,b+.25,y+4,y+4.25,0,.16);
        kit.material='limeGrey';f.block(a,b,y-.45,y+1.15,-.1,.02);
        bars(f,a,b,y+1.15,y+4,4,1,'limeGrey',detail,.05);kit.material='limeGrey';if(detail<2) f.block(a,b,y+3.4,y+3.5,-.02,.05);
      }
      kit.material='limeSand';f.block(7.75,10.55,y+3,y+3.28,0,.85);
      kit.material='glass';for(let i=0;i<4;i++) for(const [a,b] of [[3.7,4.9],[6.2,7.5],[9,10.6],[11.9,13.4]]) f.panel(8.42+i*.52,8.72+i*.52,y+a,y+b,.012);
      kit.material='limeCream';for(let i=0;i<5;i++) { const u=8.3+i*.52;free(f,u-.08,u+.08,y+3.28,top+.05,-.1,.45); }
      for(const [a,b] of [[1.6,8.05],[10.65,16.45]]) for(const at of [8,11.05]) {
        kit.material='limeCream';f.block(a,b,y+at,y+at+.18,0,1);f.block(a,b,y+at+.18,y+at+.95,.88,1);
        for(const u of [a,b-.12]) f.block(u,u+.12,y+at+.18,y+at+.95,0,.88);
      }
      // The blind frieze and the wall before the roof.
      kit.material='limeFaint';free(f,0,f.l,y+14.2,y+15.35,-.25,.02);
      kit.material='limeCream';free(f,1.6,15.3,y+15.35,top,-.25,.1);
      if(detail<2) for(let u=3;u<15.2;u+=detail ? .9 : .45) if(u<8 || u>10.6) f.block(u-.06,u+.06,y+14.05,y+15.1,0,.09);
    }},
  // 892, nº 23–25. An old store: small square lights in pairs close under the tiles, four shop windows cut in below. Every colour as in 2026, no name.
  807208487:{floors:[3.3,2.37],
    rows:{0:[[grid(12.05,14.4,.05,2.2,{frame:'limeGrey'}),d(16.7,1.35,2.2,{glazed:true,colour:'limeGrey'}),grid(19.1,21.8,.05,2.2,{frame:'limeGrey'}),grid(23.05,25.2,.05,2.2,{frame:'limeGrey'})],[]],1:none(2),2:none(2),3:none(2)},
    look:{wall:'limeCream',band:'stoneOld',wide:.1},
    draw:({kit,wall,y,detail})=>{
      const f=wall(0);
      for(let k=0;k<13;k++) { const u=4.5+k*1.512;eye(f,u,y+4.02,y+4.5,.27,detail);eye(f,u,y+4.86,y+5.33,.27,detail); }
      for(const u of [7.4,8.93,10.42]) eye(f,u,y+1.8,y+2.33,.29,detail);
      kit.material='timber';f.block(0,11.6,y-.7,y,0,.03);
      kit.material='orange';f.block(11.7,f.l,y+2.36,y+3.18,0,.04);
      for(const [a,b] of [[14.52,15.18],[18.18,18.98],[21.92,22.93],[25.32,f.l]]) f.block(a,b,y-.7,y+2.36,0,.04);
      kit.material='ironWhite';if(detail<2) f.block(11.38,11.48,y-.4,y+5.5,.02,.12);
    }},
  // 78, the market. Rendered in one warm colour: fields sunk between flat piers, steel windows in small panes, a canopy over each gate.
  362089177:(()=>{ const panes=[[7.9,9.85,.75],[13.8,16,.72],[23.05,25.3,.8]] as const, gates=[[1.45,6.9],[17,22.5]] as const;return {floors:[7],
    rows:{0:[[...gates.map(([a,b])=>grid(a,b,1.1,3.15)),...panes.map(([a,b,y0])=>grid(a,b,y0,3.15))]],1:none(1),2:none(1),3:none(1),4:[[grid(.75,2.85,.75,3.05)]]},
    look:{wall:'dressedPale',band:'dressedPale',wide:0},
    draw:({kit,wall,y,detail})=>{
      const f=wall(0), c=wall(4), wallTop=y+8.15;
      for(const [a,b] of gates) {
        kit.material='slate';f.block(a,b,y-.6,y+1.1,-.08,.02);bars(f,a,b,y+1.1,y+3.15,14,5,'slate',detail);
        if(detail<2) for(const t of [1/3,2/3]) f.block(a+(b-a)*t-.05,a+(b-a)*t+.05,y-.6,y+3.15,-.02,.07);
      }
      for(const [a,b,y0] of panes) bars(f,a,b,y+y0,y+3.15,Math.round((b-a)/.32),6,'slate',detail);
      bars(c,.75,2.85,y+.75,y+3.05,7,6,'slate',detail);
      kit.material='dressedPale';
      // Piers and the bands over and under the sunk fields.
      for(const [a,b] of [[0,1.3],[6.95,7.8],[10.9,12.1],[16.2,16.95],[22.6,23],[25.5,f.l]]) f.block(a,b,y+3.3,y+6.15,0,.1);
      f.block(0,f.l,y+3.25,y+4.95,0,.1);f.block(0,f.l,y+6.15,y+6.4,0,.16);free(f,0,f.l,y+6.4,wallTop,-.3,.1);
      c.block(0,c.l,y+3.25,y+6.15,0,.1);c.block(0,c.l,y+6.15,y+6.4,0,.16);free(c,0,c.l,y+6.4,y+9.2,-.3,.1);
      for(const [a,b] of [[0,1],[7.2,16.9],[25.5,f.l]]) { free(f,a,b,wallTop,y+9.2,-.3,.1);free(f,a,b,y+9.2,y+9.4,-.35,.2); }
      free(c,0,c.l,y+9.2,y+9.4,-.35,.2);
      for(const [a,b] of [[1,7.2],[16.9,25.5]]) { kit.material='dressedPale';free(f,a,b,wallTop-.02,wallTop+.16,-.35,.24);
        kit.material='slate';if(detail<2) { for(const at of [.42,.62]) free(f,a,b,wallTop+at,wallTop+at+.06,-.1,-.04);for(const t of [1/3,2/3]) free(f,a+(b-a)*t-.05,a+(b-a)*t+.05,wallTop+.16,wallTop+.7,-.12,-.02); } }
      kit.material='slate';for(const [a,b] of [[1.1,8.2],[15.75,23]]) { f.block(a+.7,b-.7,y+3.72,y+4.05,0,1.3);f.block(a,b,y+3.72,y+4.05,0,.75); }
    }}; })(),
  // 385, nº 160. The end of a long store on Rua Simões de Castro: a gate and three windows under low arches of rusticated stone, a false eave of tiles.
  785611313:{floors:[7.5],
    rows:{0:[[...[1.5,9.35,12.2].map(u=>boards(u,.57,3.4,'limeWarm',{y0:1.4,rise:.18,surveyedEntry:undefined})),{u:5.6,half:1.35,y0:0,y1:3.2,rise:.35,pane:'shop'}]],
      1:none(1),2:none(1),3:none(1),4:none(1),5:none(1),6:none(1),7:none(1)},
    look:{wall:'limeCream',band:'stoneOld',wide:.32},
    draw:({kit,wall,y,detail})=>{
      const f=wall(0);
      kit.material='limeGrey';for(const [a,b] of [[0,3.9],[7.3,f.l]]) f.block(a,b,y-.7,y+.8,0,.02);
      if(detail<2) { kit.material='stoneOld';
        for(const [u,half,low] of [[1.5,.57,1.4],[5.6,1.35,-.4],[9.35,.57,1.4],[12.2,.57,1.4]]) for(const s of [-1,1]) for(let q=low;q<3.2;q+=.9) { const a=u+s*(half+.16);f.block(a-.19,a+.19,y+q,y+q+.42,0,.13); }
        // The upper half of the gate behind a lattice of laths.
        const [a,b]=[4.25,6.95], n=detail ? 5 : 11, step=(b-a)/n;kit.material='limeSand';f.block(a,b,y+1.75,y+1.87,-.02,.05);f.block(a,b,y+2.95,y+3.05,-.02,.05);
        for(let i=0;i<=n;i++) f.block(a+i*step-.025,Math.min(b,a+i*step+.025),y+1.87,y+3.05,-.02,.03);
        for(let q=1.87+step;q<2.95;q+=step) f.block(a,b,y+q-.025,y+q+.025,-.02,.03);
      }
      kit.material='limeCream';free(f,0,f.l,y+5.4,y+7.35,-.3,.02);
      kit.material='stoneOld';f.block(0,f.l,y+6.55,y+6.75,0,.14);f.block(0,f.l,y+7.05,y+7.3,0,.3);
      kit.material='tile';const up=f.at(0,1,0).sub(f.at(0,0,0));
      kit.quad(f.at(0,y+7.4,.62),f.at(f.l,y+7.4,.62),f.at(f.l,y+7.72,-.32),f.at(0,y+7.72,-.32),up);
      kit.quad(f.at(0,y+7.3,.62),f.at(f.l,y+7.3,.62),f.at(f.l,y+7.4,.62),f.at(0,y+7.4,.62),f.out);
      kit.quad(f.at(0,y+7.3,.62),f.at(f.l,y+7.3,.62),f.at(f.l,y+7.3,0),f.at(0,y+7.3,0),up.clone().negate());
      kit.quad(f.at(f.l,y+7.3,-.32),f.at(0,y+7.3,-.32),f.at(0,y+7.72,-.32),f.at(f.l,y+7.72,-.32),f.out.clone().negate());
      for(const [u,s] of [[0,-1],[f.l,1]]) kit.quad(f.at(u,y+7.3,.62),f.at(u,y+7.4,.62),f.at(u,y+7.72,-.32),f.at(u,y+7.3,-.32),f.at(s,0,0).sub(f.at(0,0,0)));
    }},
  // 1399. No street sees it; three of its walls are the walls of its neighbours.
  494436970:{floors:[3.75,3.7],rows:{0:none(2),1:none(2),2:none(2),3:none(2),4:none(2)},look:{wall:'plaster'}},
};

export const ruao514Seeds=Object.keys(sheets).map(Number);
export const ruao514=(h:House,look:Look):Look=>{
  const own=sheets[h.seed];
  if(!own || h.front || !h.outline || (h.seed!==1212308981 && h.seed!==807208487 && !h.lidar?.compound)) return look;
  return {...dress(h,look,sheet(h,own)),seam:undefined,parapet:undefined};
};

/** 80, Torre Arnado: what stands on its low roof besides the two towers, by the laser of 2024. Behind the wall on the lane the terrace is a metre higher,
 * and the plant rooms rise over the middle of the high tower in two steps. Metres along that wall, inwards from it, and over the sea. */
export function arnadoTerraces(kit:MeshKit,h:House) {
  const r=h.outline;
  if(h.seed!==1004580407 || h.podium!==31.4 || r?.length!==4) return;
  const [x,z]=r[2],[a,b]=r[3],l=Math.hypot(a-x,b-z),f=facade(kit,x,z,(z-b)/l,(a-x)/l);
  for(const [u0,u1,v0,v1,top] of [[0,l,0,7.2,32.55],[9.3,27,36.3,50.8,71.9],[12.3,21.5,39,50,73.3]]) {
    kit.material='limeOld';f.block(u0,u1,top>60 ? 69 : 31.3,top,-v1,-v0);
    kit.material='gravel';kit.quad(f.at(u0+.25,top+.01,-v0-.25),f.at(u1-.25,top+.01,-v0-.25),f.at(u1-.25,top+.01,-v1+.25),f.at(u0+.25,top+.01,-v1+.25),v3(0,1,0));
  }
}
