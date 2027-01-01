import type { House, P, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { along, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { thick } from '../../src/world3d/landmarks/parts.ts';

// The south-west end of Largo da Feira in 1934: the tiled house on the corner of Rua dos Lóios and the low public building with a gable and steps. Pulled down in the 1940s
// (data/gone-houses.json, feira-h-… and feira-k-…).
// Off postcard delcampe-422566183, its camera worked out on the plan of 1942-43 and the college; the arch and the tall windows of the low building off card alta-115 (about 1905-15),
// the side of the tiled house off alta-256. Dossier: dossiers/1934/largo-da-feira-1297. Metres along a wall from its left end, seen from outside; levels over the sea.
const NORTH=1033680564, MIDDLE=1170447959, SOUTH=2110969820, TILED=1150694120, WEST=578158113, LANE=1703597861;
const LEVELS:Record<number,{ floor:number; eaves:number; floors:number; rise:number }>={
  [NORTH]:{floor:96.85,eaves:103.1,floors:1,rise:1.3},[MIDDLE]:{floor:96.85,eaves:105.8,floors:2,rise:1.7},[SOUTH]:{floor:96.85,eaves:103.1,floors:1,rise:1.3},
  [TILED]:{floor:96.1,eaves:109.95,floors:4,rise:3.3},
};
const tall={pane:'casement',grid:[2,4],transom:true} as const, leaves={pane:'casement',grid:[2,4]} as const;

/** A wall of the wings: a stone foot with two strings, a sill band, the heavy band under the parapet that runs on round the middle. */
const wing=(f:Wall,y:number,pier:readonly [number,number]|undefined,slit?:readonly [number,number])=>{
  // (the wall to the square goes round the outer corner, where its pier stands)
  const lo=pier && pier[1]>.5 && pier[0]===0 ? 1 : 0, hi=pier && pier[0]>.5 && pier[1]-pier[0]>.5 ? 1 : 0;
  f.kit.material='limeGrey';for(const [a,b] of slit ? [[0,slit[0]],[slit[1],f.l]] : [[0,f.l]]) f.block(a,b,y-1.2,y+1.2,0,.05);if(slit) f.block(...slit,y+.9,y+1.2,0,.05);
  f.kit.material='stoneOld';for(const [a,b,o] of [[1.17,1.25,.08],[1.42,1.5,.06],[1.96,2.05,.09]] as const) f.block(-lo*o,f.l+hi*o,y+a,y+b,0,o);
  if(pier) { const p=(o:number)=>[pier[0]-lo*o,pier[1]+hi*o] as const;f.block(...p(.12),y-1.2,y+1.25,0,.12);f.kit.material='limeOld';f.block(...p(.08),y+1.25,y+5.55,0,.08); }
  band(f,y,lo,hi);
  f.kit.material='white';thick(f,0,f.l,y+5.95,y+6.4,-.25,0);f.kit.material='stoneOld';thick(f,-lo*.06,f.l+hi*.06,y+6.4,y+6.48,-.3,.06);
};
const band=(f:Wall,y:number,lo=0,hi=0)=>{ f.kit.material='stoneOld';f.block(-lo*.14,f.l+hi*.14,y+5.55,y+5.8,0,.14);f.block(-lo*.26,f.l+hi*.26,y+5.8,y+5.95,0,.26); };
/** A raised frame of stone round an opening. */
const frame=(f:Wall,u:number,half:number,y0:number,y1:number,by:number,matter='limeOld')=>{
  f.kit.material=matter;f.block(u-half-by,u-half,y0,y1,0,.04);f.block(u+half,u+half+by,y0,y1,0,.04);f.block(u-half-by,u+half+by,y1,y1+by,0,.04);
};
const rail=(f:Wall,a:number,b:number,y:number,out:number,detail:number)=>{
  f.kit.material='iron';const t=.018;
  for(const h of [y+.06,y+.96]) f.block(a,b,h-t,h+t,out-.04,out);
  for(let u=a;u<=b+.001;u+=detail ? .45 : .13) f.block(u-.01,u+.01,y,y+.98,out-.03,out-.01);
};

/** Bays of the tiled house: two, one and two between white piers, the middle one over a wide shop window. */
const BAYS=[2.15,4.8,9.1,13.4,16.05], SIDE=[1,3.2,7,11], PIERS=[[0,.36],[6.6,7.2],[11.0,11.6],[17.84,18.2]] as const;

const sheets:Record<number,(h:House)=>Sheet>={
  // The north wing: two tall windows to the square, a slit low in the side by the gutter pipe.
  [NORTH]:()=>({floors:[6.25],
    rows:{0:[along([1.65,4.2],.45,2.05,4.75,leaves)],1:[[w(1.45,.13,.05,.85,{pane:'plain',surveyedEntry:true})]],2:[undefined],3:[[]]},
    look:{wall:'white',band:'limeOld',wide:.14},
    draw:({kit,wall,y})=>{ const f=wall(0),n=wall(1);
      wing(f,y,[f.l-1.1,f.l]);wing(n,y,[0,.45],[1.3,1.6]);
      landing(f,y);
      kit.material='iron';n.block(.6,.7,y-.3,y+5.9,.06,.16);
      kit.material='white';thick(f,f.l-1.4,f.l-1.05,y+6.3,y+7.1,-2.1,-1.75); }}),
  // The middle: a gable of three windows over the door with its steps; in the short side to the north a second door under an arch, with a flight of its own.
  [MIDDLE]:()=>({floors:[5.95,3],
    rows:{0:[[w(1.2,.4,2.05,4.6,leaves),w(3.65,.95,1.05,3.55,{pane:'door',colour:'timberDark',rise:.6,raisedEntry:true,surveyedEntry:true}),w(6.1,.4,2.05,4.6,leaves)],along([1.65,3.65,5.65],.44,6.31,8.15,leaves)],
      1:[[w(.92,.55,1.05,3.55,{pane:'door',colour:'red',rise:.55,raisedEntry:true,surveyedEntry:true})],[]],2:[[],[]],3:[[],[]]},
    look:{wall:'white',band:'limeOld',wide:.12},
    draw:({kit,wall,y,detail})=>{ const f=wall(0),n=wall(1),s=wall(3);
      for(const g of [f,n,s]) { const l=g===f ? f.l : 1.7,a=g===s ? s.l-1.7 : 0;
        kit.material='limeGrey';for(const [p,q] of g===f ? [[0,2.7],[4.6,f.l]] as const : g===n ? [[0,.37],[1.47,l]] as const : [[a,a+l]] as const) g.block(p,q,y-1.2,y+1.2,0,.05);
        band(g===f ? f : {...g,block:(p,q,y0,y1,i,o)=>g.block(a+p,Math.min(a+q,a+l),y0,y1,i,o)},y);
        // pilasters at the corners, the moulding under the eaves
        kit.material='limeOld';const ends=g===f ? [[0,.62],[f.l-.62,f.l]] : g===n ? [[0,.62]] : [[s.l-.62,s.l]];
        for(const [p,q] of ends) { if(g!==n) g.block(p,q,y+1.2,y+5.55,0,.1);g.block(p,q,y+5.95,y+8.4,0,.1); } }
      for(const g of [f,n,s]) { kit.material='limeOld';g.block(0,g.l,y+8.4,y+8.55,0,.12);g.block(0,g.l,y+8.55,y+8.8,0,.06);kit.material='stoneOld';g.block(0,g.l,y+8.8,y+8.95,0,.24); }
      pediment(kit,f,y+8.95);
      steps(f,3.65,y,detail);flight(n,y); }}),
  // The south wing, hidden on the card behind the middle: drawn after the north one.
  [SOUTH]:()=>({floors:[6.25],rows:{0:[along([2.2,4.75],.45,2.05,4.75,leaves)],1:[[]],2:[undefined],3:[along([3,7,11],.45,2.05,4.75,leaves)]},
    look:{wall:'white',band:'limeOld',wide:.14},draw:({wall,y})=>{ const f=wall(0),s=wall(3);wing(f,y,[0,1.1]);wing(s,y,[s.l-.45,s.l]); }}),
  // Four storeys faced with dark tiles between white piers and strings, a balcony the whole length of the top floor, a fringe of cut boards under the eaves.
  // Under the wide windows of the ground floor a cellar light behind bars. To the lane four bays; their ground floor is a guess. The colour of the tiles is not known.
  [TILED]:()=>{ const row=(us:readonly number[],y0:number,y1:number,more={})=>along(us,.55,y0,y1,{...tall,...more}), low={pane:'casement',grid:[2,2],rise:.22,cellarLight:{half:.72,y0:.15,y1:.92}} as const;
    return {floors:[3.35,3.5,3.4,3.6],
    rows:{0:[along(BAYS,.73,1.12,2.5,low),row(BAYS,3.48,6.17),row(BAYS,6.95,9.78),row(BAYS,10.42,13.1)],
      3:[[w(1,.5,2.15,2.95,{grid:[2,1]}),w(3.2,.5,1.9,2.95,{grid:[2,2]}),w(7,.55,1.1,2.95,{pane:'door',colour:'timberDark',raisedEntry:true,surveyedEntry:true}),w(11,.55,1.12,2.75,{pane:'casement',grid:[2,2]})],
        row(SIDE,3.48,6.17,{surveyedEntry:true}),row(SIDE,6.95,9.78),row(SIDE,10.42,13.1)],
      1:[[],[],[],[]],2:[[],[],[],[]]},
    look:{wall:'tileGlazed',band:'limeOld',wide:.21},
    draw:({kit,wall,y,detail})=>{ const f=wall(0),e=wall(3);
      for(const g of [f,e]) {
        kit.material='white';
        for(const [a,b] of g===f ? PIERS : [[0,.36],[e.l-.36,e.l]] as const) { g.block(a,b,y-.2,y+13.55,0,.04); }
        for(const h of [3.2,6.66,10.13]) g.block(0,g.l,y+h,y+h+.2,0,.07);
        kit.material='stoneOld';g.block(0,g.l,y-.6,y+.08,0,.07);
        // the fringe of the eaves
        kit.material='limeSmoke';thick(g,-.45,g.l+.45,y+13.72,y+13.8,.4,.47);
        if(detail===0) for(let u=-.42;u<g.l+.3;u+=.26) thick(g,u,u+.17,y+13.5,y+13.72,.42,.45); else thick(g,-.42,g.l+.42,y+13.58,y+13.72,.42,.45);
        for(const u of g===f ? BAYS : SIDE) rail(g,u-.52,u+.52,y+3.52,.05,detail);
      }
      // upright bars before the cellar lights, close together
      if(detail<2) { kit.material='ironPale';for(const u of BAYS) for(let i=0,n=detail ? 6 : 12;i<n;i++) { const at=u-.72+1.44*(i+.5)/n;f.block(at-.013,at+.013,y+.15,y+.92,-.03,-.004); } }
      // between the wide windows and the cellar lights a slab of stone
      kit.material='limeOld';for(const u of BAYS) f.block(u-.95,u+.95,y+.91,y+1.13,0,.09);
      // the long balcony, turning the corner for a step
      kit.material='stoneOld';f.block(-.5,f.l,y+10.24,y+10.38,0,.55);e.block(e.l-.9,e.l,y+10.24,y+10.38,0,.5);rail(f,-.48,f.l-.05,y+10.38,.52,detail);rail(e,e.l-.88,e.l+.48,y+10.38,.48,detail);
      // the two blank walls towards the neighbours: lime, nothing shows tiles there
      kit.material='white';for(const k of [1,2]) { const g=wall(k);g.panel(0,g.l,y-1,y+13.84,.03);if(k===1) kit.tri(g.at(0,y+13.84,.03),g.at(g.l,y+13.84,.03),g.at(g.l/2,y+13.84+.47*g.l/2,.03),g.out); }
      roofHouses(kit,f,y,detail); }}; },
};

/** Two houses behind the low building, known by their plots and three storeys only: plain bays to the open sides, nothing in the walls they share. */
const plainly=(us:readonly number[],door:number|undefined):Sheet=>({floors:[3.2,3,2.9],
  rows:{0:[us.map(u=>u===door ? d(u,.5,2.35,{colour:'timberDark'}) : w(u,.48,1.05,2.4,leaves)),along(us,.48,4.1,5.65,leaves),along(us,.48,7.1,8.6,leaves)],1:[[],[],[]],2:[[],[],[]],3:[[],[],[]]},
  look:{wall:'white',band:'limeOld',wide:.14}});
const backs:Record<number,Sheet>={[WEST]:plainly([1.5,3.95,6.45,8.9],3.95),[LANE]:plainly([1.6,4.1,6.65,9.2,11.7],4.1)};

/** The raised edge of the gable, white, and the block at its point. */
const pediment=(kit:MeshKit,f:Wall,y:number)=>{
  const m=f.l/2,top=y+1.85,at=f.at;
  for(const s of [-1,1]) {
    const e=m+s*(m+.2),q=(u:number,h:number,o:number)=>at(u,h,o);kit.material='white';
    kit.quad(q(m,top,.1),q(e,y+.12,.1),q(e,y+.12,-.45),q(m,top,-.45),v3(0,1,0));kit.quad(q(m,top-.42,.1),q(e,y-.2,.1),q(e,y+.12,.1),q(m,top,.1),f.out);
    kit.quad(q(m,top-.42,-.45),q(e,y-.2,-.45),q(e,y+.12,-.45),q(m,top,-.45),f.out.clone().negate());kit.quad(q(e,y-.2,.1),q(e,y-.2,-.45),q(e,y+.12,-.45),q(e,y+.12,.1),f.at(s,0,0).sub(f.at(0,0,0)));
  }
  kit.material='stoneOld';thick(f,m-.22,m+.22,top-.1,top+.4,-.4,.06);
  kit.material='dark';f.panel(m-.16,m+.16,y+.28,y+1.05,.012);frame(f,m,.16,y+.28,y+1.05,.1,'limeOld');
};
/** Five steps on three sides before the door. */
const steps=(f:Wall,u:number,y:number,detail:number)=>{ f.kit.material='stoneOld';const n=detail===2 ? 1 : 5;
  for(let i=0;i<n;i++) { const h=1.03-.206*i*(5/n),half=1+.24*i+(n===1 ? .5 : 0),out=1+.3*i+(n===1 ? .6 : 0);f.block(u-half,u+half,y-.5,y+h,0,out); } };
/** Before the arch a landing, and three long steps from it down to the corner of the wing; each ends farther from the wall the higher it lies, where the square rises to it. */
const landing=(f:Wall,y:number)=>{ f.kit.material='stoneOld';
  for(const [k,out] of [4.2,3.2,1.95].entries()) f.block(k ? f.l-.9+.3*k : 0,f.l-.6+.3*k,y-1.1,y-.15*k,0,out); };
/** Six steps up to the arch between the front of the wing and a sloping cheek. */
const flight=(n:Wall,y:number)=>{ n.kit.material='stoneOld';
  for(let i=0;i<6;i++) n.block(0,1.6,y-.5,y+1.03-.172*i,0,.5+.3*i);
  const q=(u:number,h:number,o:number)=>n.at(u,y+h,o);n.kit.material='limeOld';
  for(const [u,s] of [[-.22,-1],[0,1]] as const) n.kit.quad(q(u,-.5,0),q(u,-.5,2.1),q(u,.25,2.1),q(u,1.35,0),n.at(s,0,0).sub(n.at(0,0,0)));
  n.kit.quad(q(-.22,1.35,0),q(0,1.35,0),q(0,.25,2.1),q(-.22,.25,2.1),v3(0,1,0));n.kit.quad(q(-.22,-.5,2.1),q(0,-.5,2.1),q(0,.25,2.1),q(-.22,.25,2.1),n.out);
};
/** On the slope to the square: two dormers with boarded shutters, a slender white stack and a glazed lantern over the stairs. */
const roofHouses=(kit:MeshKit,f:Wall,y:number,detail:number)=>{
  const top=(o:number)=>y+13.85+.477*o;
  for(const u of [5.3,12.35]) {
    const a=u-.57,b=u+.57,near=-1.5,e=top(1.5)+1.8,r=e+.62,far=-1.5-1.8/.477,ridge=-(r-y-13.85)/.477,at=f.at;
    kit.material='slate';f.panel(a,b,top(1.45),e,near);kit.tri(at(a,e,near),at(b,e,near),at(u,r,near),f.out);
    for(const [p,s] of [[a,-1],[b,1]] as const) kit.tri(at(p,top(1.5),near),at(p,e,near),at(p,e,far),f.at(s,0,0).sub(f.at(0,0,0)));
    kit.material='timberDark';for(const s of [-1,1]) f.block(u+Math.min(s*.04,s*.42),u+Math.max(s*.04,s*.42),top(1.5)+.12,e-.08,near,near+.04);
    kit.material='tile';for(const s of [-1,1]) { const g=u+s*.72,h=e-.14;kit.quad(at(u,r+.04,near+.2),at(g,h,near+.2),at(g,h,far),at(u,r+.04,ridge),v3(s*.3,1,0)); }
  }
  kit.material='white';thick(f,7,7.42,top(2.1),top(2.1)+2.4,-2.5,-2.1);kit.material='stoneOld';thick(f,6.94,7.48,top(2.1)+2.4,top(2.1)+2.5,-2.56,-2.04);kit.material='dark';thick(f,7.08,7.34,top(2.1)+2.5,top(2.1)+2.62,-2.42,-2.18);
  // the lantern: a dark box through the slope, glass to a point
  const u=8.1,o=-5,k=.62,foot=top(4.3),base=top(5)+.75,apex=base+1.55,at=f.at;
  kit.material='slate';thick(f,u-k,u+k,foot-.3,base,o-k,o+k);
  const ring=[[-k,k],[k,k],[k,-k],[-k,-k]].map(([p,q])=>at(u+p,base,o+q)),mid=ring.map((v)=>v.clone().lerp(at(u,base,o),.12).setY(base+.72)),peak=at(u,apex,o);
  for(let i=0;i<4;i++) { const j=(i+1)%4,out=ring[i].clone().add(ring[j]).multiplyScalar(.5).sub(at(u,base,o));
    kit.material='glassRoof';kit.quad(ring[i],ring[j],mid[j],mid[i],out);kit.tri(mid[i],mid[j],peak,out.clone().setY(.6)); }
  if(detail<2) { kit.material='iron';thick(f,u-.02,u+.02,apex-.1,apex+.55,o-.02,o+.02);thick(f,u-.07,u+.07,apex+.5,apex+.64,o-.07,o+.07);
    for(const s of [-1,1]) { f.block(u+s*k-.02,u+s*k+.02,base,base+.72,o+k-.1,o+k+.02); } f.block(u-k,u+k,base-.02,base+.04,o+k,o+k+.02); }
};

/** The hipped roofs of the wings behind their parapets, the long roof of the middle, that of the tiled house: a hip to the lane, a gable at the other end. */
const roofs:Record<number,(r:P[],y:number)=>{ slopes:RoofPlane[]; groups:number[][] }>={
  [NORTH]:(r,y)=>({slopes:[plan(r,0).pitch(y-.35,.42),plan(r,1).pitch(y,.38,0,r[0]),plan(r,3).pitch(y,.38,0,r[0]),[0,0,y-.05]],groups:[[0,1,2],[3]]}),
  [MIDDLE]:(r,y)=>({slopes:[1,3].map(k=>plan(r,k).pitch(y,.466,0,r[0])),groups:[[0,1]]}),
  [SOUTH]:(r,y)=>({slopes:[plan(r,0).pitch(y-.35,.42),plan(r,1).pitch(y,.38,0,r[0]),plan(r,3).pitch(y,.38,0,r[0]),[0,0,y-.05]],groups:[[0,1,2],[3]]}),
  [TILED]:(r,y)=>({slopes:[0,2,3].map(k=>plan(r,k).pitch(y,.477,0,r[0])),groups:[[0,1,2]]}),
};

export const feira1297Seeds=Object.keys(LEVELS).map(Number);
const mine=(h:House)=>!!LEVELS[h.seed] && !!h.outline && !h.lidar;
export const feiraSouth1934Plot=(h:House):House=>{
  if(!mine(h) || h.front) return h;
  const {floor,eaves,floors,rise}=LEVELS[h.seed],up=(v:number)=>v+h.floor-floor;
  return {...h,...(h.seed!==TILED && {joined:[false,false] as [boolean,boolean]}),floor,foot:Math.min(h.foot,floor),floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))}),
    front:{from:1934,whole:true,frame:'white',wall:'white',roof:'eaves',profile:{eaves,ridge:eaves+rise}}};
};
export const feiraSouth1934=(h:House,look:Look):Look=>{
  if(backs[h.seed] && h.outline && !h.lidar) return dress(h,look,sheet(h,backs[h.seed]));
  if(!mine(h)) return look;
  const {slopes,groups}=roofs[h.seed](h.outline!,LEVELS[h.seed].eaves);
  return {...dress(h,look,sheet(h,sheets[h.seed](h))),chimneys:0,roof:{...look.roof,compound:{slopes,groups}}};
};
