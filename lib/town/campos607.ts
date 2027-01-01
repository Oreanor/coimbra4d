import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { pane } from './vieira523.ts';
import { arched, chimney, hood, leaf, low, rail, slab, type Cap, type Draw } from './queiros596.ts';
import { gate, post, raised, run, sheet, skin, walls } from './trindade609.ts';

// Rua Tenente Campos Rego and Rua João Porto, 2026 (ticket 607).
// Roofs off the laser of 2024, fronts off the Street View of June 2026. See dossiers/today/tenente-campos-rego/round-607.md.
// Heights are over the sea, metres along a wall from its left end as seen from outside.

type Plan=ReturnType<typeof plan>;
type Tilt=readonly [y:number,along:number,into:number];
type Roof={ /** corners of the plan */ n:number; /** eave recorded before, so that a later survey is never overwritten */ was?:number;
  eaves:number; ridge:number; floor?:number; floors?:number; finish?:CompoundRoof['finish']; slopes:readonly Tilt[]; groups?:number[][];
  /** Corners of the recorded plan that the house really stands on: the rest of it is a yard in front. */ keep?:number[];
  /** The slopes of the survey are right and stay. */ kept?:boolean;
  /** The front wall stands this far behind the recorded line, which follows the balconies. */ back?:number;
  /** A plan of its own, with the wall of the old one that each new wall takes its land from. */ ring?:(p:Plan)=>{ring:P[];from:number[]};
  caps?:(p:Plan)=>Cap[]; };
const deck=(y:number,n:number,more:Partial<Roof>={}):Roof=>({n,eaves:y,ridge:y,finish:'gravel',slopes:[[y,0,0]],...more});

const roofs:Record<number,Roof>={
  // 2424. A low ridge along the street, the yard side a storey step lower.
  1910074629:{n:4,was:116,eaves:117,ridge:118,slopes:[[117,0,.125],[118.9,0,-.13],[220.4,0,-8],[118.93,0,-.23],[16,0,8]],groups:[[0,1,2],[3,4]]},
  // 7675. A shed in the yard, its back higher.
  1927251901:{n:4,eaves:108.7,ridge:110.2,slopes:[[108.7,0,.15],[110.2,0,0],[89.4,0,8]],groups:[[0],[1,2]]},
  // 1205. The pair of grey houses under flat roofs, a court over the stair between them, the terraces behind. The two garages before them and the long one on the west are drawn on the front.
  252962189:{n:15,was:110.8,eaves:109.45,ridge:112.85,finish:'gravel',slopes:[[109.45,0,0],[112.85,0,0],[-192,-40,0],[332,40,0],[-128,0,40],[620.5,0,-40]],groups:[[0],[1,2,5],[1,3,5],[1,4,5]],
    ring:p=>({ring:p.box(-12.5,.4,3.4,15.5),from:[10,3,4,5]})},
  // 3790. The eave recorded is the one of the low wing behind: the front ends higher, under the same slopes.
  310143005:{n:6,was:108.52,eaves:111.35,ridge:113.41,kept:true,slopes:[]},
  // 3363. Two closed bodies of one height, flat.
  2038264038:{n:8,was:107.8,eaves:107.85,ridge:107.85,finish:'gravel',slopes:[[107.85,0,0]]},
  // 5936. The low buildings in the yard of 3548.
  91629551:{n:4,eaves:108.2,ridge:112.2,floor:105.6,floors:1,slopes:[[110.35,-.46,0],[112.3,-.35,0],[41.5,0,8]],groups:[[0],[1,2]]},
  // 8193. A garage with a flat roof.
  1596658768:deck(105,4),
  // 1522. A hipped roof behind the balconies, a flat strip over the yard side.
  1467320704:{n:10,was:116.2,back:2.2,eaves:116.45,ridge:119.7,slopes:[[114.95,0,.52],[124.2,0,-.5],[116.3,.45,0],[124.6,-.43,0],[116.45,0,0]],groups:[[0,1,2,3],[4]]},
  // 6659. The covered passage beside the yard.
  1930647430:deck(111.5,4,{floor:108.4,floors:1}),
  // 2988, 2200. A pair of houses under one ridge, the carport on the west lower; the recorded plan takes in the yards before them.
  678656490:{n:10,was:118.7,eaves:118.6,ridge:121.6,keep:[8,3,4,5,6,7],slopes:[[116.84,0,.44],[125.7,0,-.37]]},
  262501925:{n:8,was:118.6,eaves:115,ridge:121.6,keep:[6,3,4,5],slopes:[[116.84,0,.44],[125.7,0,-.37],[477.5,-40,0],[113.1,0,.42],[123.75,0,-.45],[393.5,-40,0],[-130.5,0,40]],groups:[[0,1,5],[0,1,2,6],[3,4]],caps:p=>[chimney(p,7.5,9.2,13.6,15.4,122.25),chimney(p,-1.2,.3,14.4,15.5,122.15)]},
  // 1948. Four flat storeys, the top one set back from the east, terraces to the yard.
  1759540163:{n:4,back:1.6,eaves:119.7,ridge:122.7,finish:'gravel',slopes:[[119.7,0,0],[707.7,0,-40],[122.7,0,0],[-17.3,40,0],[634.7,0,-40],[116.85,0,0]],groups:[[0,1],[2,3,4],[5]]},
};

/** Fronts measured to the edge of the roof over them: the eave recorded for these houses is the one of the yard side. */
const ends:Record<number,number>={672513512:114.4,1910074629:117.05,2134637981:112,310143005:111.08,77157852:115.9,960032403:116.1,252962189:112.85,1467320704:116.3,678656490:118.5,262501925:118.5,329394913:118.05,1759540163:122.7,2038264038:107.85};
const street:Record<number,number>={2038264038:4};

export const campos607House=(h:House):House=>{
  const o=roofs[h.seed], r=h.outline, end=ends[h.seed];
  if(!r || h.front || h.lidar?.parts) return h;
  // 3136. Its slopes fit: only the height of the front was told from the yard side.
  if(h.seed===2134637981 && h.lidar?.eaves===111.38 && h.lidar.compound && h.lidar.openingEaves===undefined) return {...h,lidar:{...h.lidar,openingEaves:end}};
  if(h.lidar?.compound) return h;
  if(!o) return end && h.lidar?.planes ? {...h,lidar:{...h.lidar,openingEaves:end,planes:undefined,compound:{slopes:h.lidar.planes,groups:[h.lidar.planes.map((_,i)=>i)]}}} : h;
  if(r.length!==o.n || h.lidar?.eaves!==o.was) return h;
  if(o.kept) return {...h,lidar:{...h.lidar,eaves:o.eaves,ridge:o.ridge,...(end && {openingEaves:end}),planes:undefined,compound:{slopes:h.lidar!.planes!,groups:[h.lidar!.planes!.map((_,i)=>i)]}}};
  const p=plan(r,0), own=o.ring?.(p), n=r.length;
  const moved=(i:number):P=>{ const a=r[i], b=r[i ? 2 : n-1], d:P=[b[0]-a[0],b[1]-a[1]], t=o.back!/(d[0]*p.n[0]+d[1]*p.n[1]); return [a[0]+d[0]*t,a[1]+d[1]*t]; };
  const ring:P[]=own ? own.ring : o.keep ? o.keep.map(i=>r[i]) : o.back ? r.map((q,i)=>i<2 ? moved(i) : q) : r, from=own?.from ?? o.keep;
  const slopes=o.slopes.map(([y,along,into])=>p.pitch(y,into,along,ring[0]));
  return {...h,...(o.floor && {floor:o.floor}),...(o.floors && {floors:o.floors}),outline:ring,
    ...(from && {beside:undefined,open:undefined,eaves:undefined,land:from.map(k=>h.land?.[k] ?? 0)}),
    lidar:{eaves:o.eaves,ridge:o.ridge,...(end && {openingEaves:end}),compound:{slopes,groups:o.groups ?? [slopes.map((_,i)=>i)],...(o.caps && {caps:o.caps(p)}),...(o.finish && {finish:o.finish})}}};
};

const W={frame:'white'} as const, G={pane:'plain',frame:'white',grid:[2,1]} as const, S={pane:'plain',frame:'limeSlate',rollerDrop:.97,rollerFinish:'limeSlate'} as const, R={pane:'plain',frame:'white',rollerDrop:.95,rollerFinish:'white'} as const;
const LOGGIA={pane:'loggia',frame:'white',own:true} as const, WAY={pane:'dark',recess:3.2,own:true} as const;
/** Dressed stone round an opening or a pair of them: jambs, a shelf on top, a sill; a boss in the middle. */
const stone=(d:Draw,u:number,half:number,y0:number,y1:number,o:{boss?:boolean;sill?:boolean;mid?:number}={})=>{
  for(const s of [-1,1]) slab(d,'limeOld',u+s*(half+.1)-.1,u+s*(half+.1)+.1,y0,y1,.09); slab(d,'limeOld',u-half-.2,u+half+.2,y1,y1+.22,.09); slab(d,'limeOld',u-half-.38,u+half+.38,y1+.22,y1+.36,.2); for(const s of [-1,1]) slab(d,'limeOld',u+s*(half+.25)-.12,u+s*(half+.25)+.12,y1-.28,y1+.22,.14);
  if(o.mid) slab(d,'limeOld',u-o.mid,u+o.mid,y0,y1,.07); if(o.boss && d.detail<2) { slab(d,'limeOld',u-.22,u+.22,y1+.02,y1+.42,.2); slab(d,'limeOld',u-.12,u+.12,y1+.1,y1+.5,.25); } if(o.sill!==false) slab(d,'limeOld',u-half-.3,u+half+.3,y0-.24,y0,.18);
};
/** A slab with a rail of five pipes, its ends turned back to the wall. */
const piped=(d:Draw,a:number,b:number,y:number,out:number,under:string)=>{ const {kit,f,v,detail}=d; for(const [s,t,e] of [[a,b,out-.35],[a+.18,b-.18,out-.12],[a+.45,b-.45,out]]) { kit.material='white'; f.block(s,t,v(y)-.22,v(y),0,e); kit.material=under; f.block(s+.03,t-.03,v(y)-.25,v(y)-.22,0,e-.03); }
  kit.material='ironWhite'; for(let i=0;i<(detail>1 ? 2 : 5);i++) { const q=v(y)+.95-i*(detail>1 ? .5 : .19); f.block(a+.4,b-.4,q,q+.04,out-.1,out-.06); for(const u of [a+.06,b-.1]) f.block(u,u+.04,q,q+.04,0,out-.4); for(const [u,t] of [[a+.1,a+.4],[b-.4,b-.1]]) f.block(u,t,q,q+.04,out-.34,out-.3); } for(let u=a+.5;u<b-.4;u+=1.5) f.block(u,u+.04,v(y),v(y)+.99,out-.1,out-.06); };
/** A box of a balcony: a slab and a closed front of one colour, a low rail over it. */
const tub=(d:Draw,of:string,a:number,b:number,y:number,high:number,out:number,over=0)=>{ const {kit,f,v}=d; kit.material=of; f.block(a,b,v(y)-.16,v(y)+.02,0,out); f.block(a,b,v(y),v(y)+high,out-.1,out); for(const u of [a,b-.1]) f.block(u,u+.1,v(y),v(y)+high,0,out-.08); if(over) { rail(d,a+.03,b-.03,y+high,out-.05,'iron',over); kit.material='iron'; for(const u of [a+.02,b-.05]) f.block(u,u+.03,v(y)+high+over-.05,v(y)+high+over,0,out); } };
/** The same wall with the distances along it measured in another length. */
const wide=(f:Draw['f'],k:number):Draw['f']=>({...f,block:(a,b,...m)=>f.block(a*k,b*k,...m),slab:(a,b,...m)=>f.slab(a*k,b*k,...m),panel:(a,b,...m)=>f.panel(a*k,b*k,...m),point:(u,at)=>f.point(u*k,at)});
/** A sheet of glass on a slab. */
const glass=({kit,f,v}:Draw,a:number,b:number,y:number,high:number,at:number,of='glass')=>{ kit.material=of; f.slab(a,b,v(y)+.06,v(y)+high,at-.02,at); kit.material='ironWhite'; f.block(a,b,v(y)+high,v(y)+high+.035,at-.03,at+.01); };
/** The old garden wall of the street: plaster over stone, piers and a low iron fence between them. */
const fenced=(q:Draw,y:number)=>{ const {f}=q; post(q,'stoneOld',0,f.l,y-3,y+1.05,-.3,0); post(q,'limeTan',0,f.l,y+1.05,y+1.15,-.34,.04); if(y<102) post(q,'limeTan',0,.55,y-1,y+1.75,-.36,.06); if(y<102) post(q,'stoneOld',-.04,.59,y+1.75,y+1.85,-.4,.1); run(q,'iron',[y<102 ? .58 : .03,-.15,y+1.15],[f.l-.03,-.15,y+1.15],.58); };

const fronts:Record<number,(h:House)=>Front>={
  // 677, nº 11–17. Two houses of one design, white and pink: in each two doors in the middle under stone balconies, a pair of lights on either side; a round corner to the next street.
  672513512:h=>{ const C=[9.9,25.9], pairs=C.flatMap(c=>[c-5.4,c+5.4]), B:Partial<Hole>={frame:'white',own:true}, lights=(u:number)=>[[103.3,105.43],[107.19,109.05],[110.83,112.69]].flatMap(([a,b])=>[w(u-.7,.55,a,b,B),w(u+.7,.55,a,b,B)]);
    const all=[...pairs.flatMap(lights),...C.flatMap((c,i)=>[c-1.1,c+1.1].flatMap(u=>[leaf(u,.53,105.43,i ? 'slateDark' : 'doorCrimson',{own:true}),w(u,.5,107.24,109.05,B),w(u,.5,109.72,112.69,B)]))];
    const turn=[[103.07,105.11],[106.55,108.85],[109.67,112.35]].flatMap(([a,b])=>[w(1.42,.4,a,b,B),w(.56,.27,a,b-.25,B),w(2.28,.27,a,b-.25,B)]);
    return sheet(h,[106.31,109.61,114.4],{0:all,4:[],5:turn,6:[]},{wall:'white',band:'limeOld',wide:.1},d=>{ const {f,kit,v,side}=d;
      skin(d,'limeRosa',17.65,f.l,102.83,113.5,all); skin(d,'limeSmoke',17.65,f.l,98,102.83,all,.06); skin(d,'limeOld',0,17.65,98,102.64,all,.05);
      for(const u of pairs) for(const [a,b] of [[103.3,105.43],[107.19,109.05],[110.83,112.69]]) stone(d,u,1.25,a,b,{boss:b<111.68,mid:.15});
      for(const c of C) for(const u of [c-1.1,c+1.1]) { stone(d,u,.53,102.22,105.43,{sill:false}); stone(d,u,.5,107.24,109.05); stone(d,u,.5,109.72,112.46,{sill:false}); kit.material='limeOld'; f.block(u-.88,u+.88,v(109.51),v(109.74),0,.75); for(const s of [-1,1]) f.block(u+s*.6-.12,u+s*.6+.12,v(109.15),v(109.51),0,.5);
        kit.material='stoneOld'; f.block(u-.85,u+.85,v(110.51),v(110.64),.6,.75); for(let i=0;i<(d.detail>1 ? 2 : 6);i++) { const q=(d.detail>1 ? 1.6 : .32)*i; f.block(u-.85+q,u-.75+q,v(109.74),v(110.51),.63,.72); } for(const s of [-1,1]) f.block(u+s*.8-.06,u+s*.8+.06,v(109.74),v(110.64),0,.7); }
      // A frieze of painted tiles under the cornice, stone blocks between its fields.
      for(const e of [side(0),side(4),side(5),side(6)]) { kit.material='azulejoTeal'; e.slab(0,e.l,v(113.53),v(113.91),-.3,.04); kit.material='limeOld'; e.block(0,e.l,v(113.39),v(113.53),0,.12); e.slab(0,e.l,v(113.91),v(114.4),-.3,.32); }
      for(const c of C) for(const u of [c-7.5,c-2.6,c+2.6,c+7.5]) post(d,'limeOld',u-.17,u+.17,113.03,114.08,-.3,.22);
      // The round corner: three lights to a floor under one arch, a balcony, a curved gable over the eave.
      const c=side(5), t:Draw={...d,f:c}; for(const [a,b] of [[103.07,105.11],[106.55,108.85]]) { hood(t,'limeOld',1.42,1.35,b-.35,.75,.24,.16); for(const u of [.15,.92,1.92,2.69]) slab(t,'limeOld',u-.11,u+.11,a,b-.1,.1); slab(t,'limeOld',0,c.l,a-.25,a,.2); }
      kit.material='limeOld'; c.block(-.2,c.l+.2,v(109.46),v(109.67),0,.95); kit.material='stoneOld'; for(let i=0;i<7;i++) c.block(-.18+i*.52,-.05+i*.52,v(109.67),v(110.46),.8,.92); c.block(-.2,c.l+.2,v(110.46),v(110.6),.78,.95); for(const u of [-.2,c.l+.06]) c.block(u,u+.14,v(109.67),v(110.6),0,.8);
      kit.material='white'; c.slab(-.3,c.l+.3,v(114.29),v(116),-.5,.05); arched(t,'white',-.3,c.l+.3,116,.95,-.5,.05); hood(t,'limeOld',1.42,.75,115.7,.6,.22,.16); pane(kit,c,1.42,.5,v(114.75),v(116),.06); arched(t,'glass',.92,1.92,116,.35,.05,.1);
    }); },
  // 2424, nº 19–21. Tiled and brick below, an open porch on the left; the three upper floors stand out over the pavement.
  1910074629:h=>{ const L=[106.53,109.74,113.3], out=.9; return sheet(h,[...L,117.05],{0:[w(1.45,1.3,-99,106.33,WAY),w(5.75,.92,104.73,105.98,W),w(8.15,.72,104.73,105.98,W),low(6.5,.2,102.87,103.28)]},{wall:'azulejoUmber',band:'limeOld',wide:.05,/** the yard side is lower: no strip of glass over it from afar */ stripTop:114.75},d=>{ const {f,kit,v,detail}=d;
    slab(d,'brickGlazed',2.95,f.l,99,103.61,.05); kit.material='azulejoUmber'; f.block(0,f.l,v(106.53),v(117),0,out-.03); if(!detail) { kit.material='azulejoBlue'; for(let y=103.75,i=0;y<106.43;y+=.36,i++) for(let u=3.05+(i%2)*.18;u<f.l-.12;u+=.36) if(!(y<106.08 && y>104.44 && ((u>4.6 && u<6.8) || (u>7.2 && u<9)))) f.block(u,u+.13,v(y),v(y)+.13,0,.015); }
    L.forEach((y,i)=>{ const next=[...L,117.05][i+1]; kit.material='white'; f.block(0,f.l,v(y)-.02,v(y)+1,0,out); f.block(0,f.l,v(next)-.3,v(next)-.02,0,out);
      for(const [a,b] of [[.2,2.4],[3.2,4.6],[4.75,6.2],[7.2,9.75]]) { kit.material='white'; f.block(a,b,v(y)+1,v(next)-.3,0,out-.01); }
      if(!detail) { kit.material='azulejoBlue'; for(const [a,b] of [[2.5,3.1],[6.3,7.1],[9.8,f.l]]) for(let q=y+1.1,i=0;q<next-.45;q+=.36,i++) for(let u=a+.05+(i%2)*.18;u<b-.12;u+=.36) f.block(u,u+.13,v(q),v(q)+.13,out-.03,out-.012); }
      for(const [u,half] of [[1.3,.85],[5.45,.5],[8.5,1]]) { pane(kit,f,u,half,v(y)+1.08,v(y)+1.85,out); kit.material='limeAsh'; f.block(u-half,u+half,v(y)+1.9,v(next)-.45,out,out+.04); } kit.material='limeAsh'; f.block(3.4,4.5,v(y)+1.1,v(next)-.45,out,out+.03);
      for(const [a,b] of [[.25,2.35],[7.3,9.7]]) { const q:Draw=d; kit.material='timberPale'; for(const t of [.75,1.95]) f.block(a,b,v(y)+t,v(y)+t+.05,out+.2,out+.24); if(detail<2) for(let u=a;u<b;u+=.16) q.f.block(u,u+.02,v(y)+.75,v(y)+2,out+.21,out+.235); for(const u of [a,b-.04]) for(const t of [.75,1.95]) f.block(u,u+.04,v(y)+t,v(y)+t+.04,out-.02,out+.22); } });
    kit.material='limeOld'; f.block(-.1,f.l+.1,v(116.95),v(117.08),0,out+.5); kit.material='tile'; f.block(-.1,f.l+.1,v(117.08),v(117.2),0,out+.45);
  }); },
  // 3136, nº 23–25. White with green edges: a narrow bay with a way to the yard and loggias behind glass, the wide one with round-ended balconies over a base of pale slabs.
  2134637981:h=>{ const base=[w(4.6,.72,102.97,104.46,S),w(7.45,.8,103.53,104.46,S),w(10.6,.72,102.83,104.32,S)], us=[4.5,7.4,10.6];
    return sheet(h,[104.89,107.95,112],{0:[w(1.27,1.1,-99,104.79,{...WAY,recess:4.5}),w(1.27,1.12,105.13,107.64,LOGGIA),w(1.27,1.12,108.36,111.12,LOGGIA),...base,...us.flatMap(u=>[w(u,.7,104.89,107.12,S),w(u,.7,107.95,109.91,S)])]},{wall:'white',band:'white',wide:.06},d=>{ const {f,kit,v}=d;
      skin(d,'limeSand',2.6,f.l,99,104.69,base,.05); for(const y of [105.13,108.36]) { kit.material='white'; f.block(0,2.6,v(y)-.3,v(y),0,.25); kit.material='doorGreen'; f.block(.1,2.5,v(y)-.34,v(y)-.3,-.9,.22); glass(d,.12,2.45,y,.95,.18,'glassFrost'); }
      for(const y of [104.89,107.95]) { for(const [a,b] of [[3.62,3.8],[5.22,6.68],[8.12,9.88],[11.32,11.85]]) slab(d,'limeSlate',a,b,y,y+2.2,.04); piped(d,3.55,11.95,y,1.2,'doorGreen'); }
      for(const [a,b,t] of [[3.6,11.9,.7],[3.85,11.65,1.05]]) { kit.material='white'; f.block(a,b,v(110.24),v(110.59),0,t); kit.material='doorGreen'; f.block(a,b,v(110.2),v(110.24),0,t-.03); } slab(d,'doorGreen',2.65,f.l,111.4,111.83,.1); kit.material='tile'; f.block(2.65,f.l,v(111.83),v(112),0,.4);
      for(const u of [2.55,f.l-.2]) slab(d,'doorGreen',u,u+.12,101.83,111.45,.12);
    }); },
  // 3790, nº 25. Two floors, white: the door under a balcony on brackets, a plain parapet higher over that axis.
  310143005:h=>sheet(h,[107.22,111.08],{0:[leaf(2.02,.56,106.1,'white'),w(5.72,.65,104.55,106.15,R),w(8.2,.55,104.55,106.15,R),low(3.65,.6,102.7,103.04,'limeSmoke'),low(6.05,.45,102.7,103.04,'limeSmoke'),low(8.2,.36,102.85,103.19,'limeSmoke'),w(2.05,.62,107.32,109.83,R),w(5.72,.62,108.22,109.94,G),w(8.2,.55,108.22,109.94,G)]},{wall:'white',band:'limeOld',wide:.16},d=>{ const {f,kit,v}=d;
    for(const [a,b] of [[0,1.35],[2.7,f.l]]) for(const [s,t] of a ? [[2.7,3.02],[4.28,5.57],[6.53,7.82],[8.58,f.l]] : [[a,b]]) slab(d,'limeSand',s,t,98,103.43,.05); slab(d,'limeSand',2.7,f.l,103.22,103.43,.05); slab(d,'limeSand',2.7,f.l,98,102.65,.05);
    kit.material='limeOld'; f.block(.3,4.1,v(107.01),v(107.24),0,.95); for(const u of [.55,3.5]) { f.block(u,u+.3,v(106.6),v(107.01),0,.6); f.block(u,u+.3,v(106.35),v(106.6),0,.35); } for(const [a,b] of [[.35,1.25],[3.25,4.05]]) f.block(a,b,v(107.24),v(108.27),.78,.92); for(const u of [.35,3.93]) f.block(u,u+.12,v(107.24),v(108.27),0,.8); rail(d,1.25,3.25,107.24,.87,'iron',.95);
    for(const [a,b] of [[2.9,4.9],[6.55,7.5],[8.95,f.l]]) slab(d,'limeOld',a,b,109.23,109.45,.08); slab(d,'limeOld',0,f.l,107.01,107.14,.05); post(d,'limeOld',0,f.l,110.83,111.05,-.3,.12); post(d,'limeOld',0,f.l,111.05,111.35,-.3,.35); post(d,'tile',0,f.l,111.35,111.42,-.3,.38); post(d,'white',.25,3.5,111.4,112.05,-.2,.02); post(d,'limeOld',.2,3.55,112.05,112.15,-.24,.06); post(d,'white',3.5,f.l,111.4,111.75,-.2,.02);
    // The gate of the yard, nº 27.
    for(const u of [f.l+.02,f.l+1.98]) post(d,'white',u,u+.22,101.5,105.2,-.25,0); post(d,'limeSmoke',f.l+.24,f.l+1.98,102.9,103.75,-.14,-.09); rail(d,f.l+.24,f.l+1.98,103.75,-.11,'iron',1.2);
  }),
  // 2030, nº 29–31. Pale tiles between bands of green, tapering balconies of ochre concrete; an open way and the steps of the entry between piers.
  77157852:h=>{ const L=[106.45,109.64,112.67], us:[number,number][]=[[1.95,.8],[5.5,1],[8.1,.82],[11.85,1]], tubs:[number,number][]=[[.5,3.5],[3.9,6.9],[7.05,9.3],[10.3,13.05]];
    return sheet(h,[...L,115.9],{0:[w(1.7,1.42,-99,106.12,WAY),w(4.38,.55,-99,106.12,{...WAY,recess:2.4}),w(8.1,.9,104.45,105.69,R),w(12.1,1.12,104.45,105.69,R),...L.flatMap((y,i)=>us.map(([u,half])=>w(u,half,y,y+[2.2,2.2,2.1][i],R)))]},{wall:'limeSand',band:'limeAsh',wide:.08},d=>{ const {f,kit,v,detail}=d;
      for(const [a,b] of [[106.14,106.43],[108.82,109.56],[111.92,112.61]]) slab(d,'gateGreen',0,f.l,a,b,.04); slab(d,'gateGreen',5,f.l,105.74,106.43,.04); slab(d,'gateGreen',5,f.l,99,104.04,.05); for(const [a,b] of [[0,.26],[3.14,3.8],[4.95,5.1]]) slab(d,'gateGreen',a,b,99,104.04,.05);
      for(const y of L) for(const [a,b] of tubs) { kit.material='limePeach'; f.block(a+.3,b-.3,v(y)-.16,v(y)+.75,.9,1); for(const [p,q] of [[a,a+.3],[b,b-.3]]) { const A=f.point(p), B=f.point(q), at=(c:P,o:number):P=>[c[0]+f.n[0]*o,c[1]+f.n[1]*o], e=wallOf(kit,[at(A,0),at(B,1),f.point((a+b)/2)],0); e.block(0,e.l,v(y)-.16,v(y)+.75,-.1,0); kit.material='iron'; e.block(0,e.l,v(y)+1.2,v(y)+1.25,-.06,-.02); kit.material='limePeach'; } f.block(a+.25,b-.25,v(y)-.16,v(y),0,.9); rail(d,a+.3,b-.3,y+.75,.95,'iron',.5); }
      if(detail<2) { kit.material='iron'; for(const [u,half] of [[8.1,.9],[12.1,1.12]]) { for(const y of [104.35,105.07,105.74]) f.block(u-half-.05,u+half+.05,v(y),v(y)+.03,.1,.22); for(let i=0;i<=14;i++) f.block(u-half+i*half/7,u-half+i*half/7+.02,v(104.31),v(105.83),.2,.22); } }
      kit.material='stoneOld'; for(let i=0;i<7;i++) f.slab(3.85,4.93,v(102.2),v(103.27)+i*.17,-.35-i*.28,-.07-i*.28); kit.material='timberPale'; f.slab(-.3,f.l+.3,v(115.75),v(115.98),-.3,1.15); kit.material='tile'; f.slab(-.3,f.l+.3,v(115.98),v(116.1),-.3,1.2);
    }); },
  // 3548, nº 33–35. White: one axis of windows on the left that comes a little forward, blue-grey balconies on the right over the entry.
  960032403:h=>{ const left=[[105.08,106.28],[108.08,109.37],[111.14,112.43],[114.12,115.37]].map(([a,b])=>w(2.2,.72,a,b,S)), L=[107.03,109.98,113.08];
    return sheet(h,[...L,116.1],{0:[...left,w(5.95,.75,105.03,106.23,S),raised(w(7.6,.52,104.29,106.19,{pane:'plain',frame:'slateDark',grid:[2,1]}),104.29),...L.map((y,i)=>w(5.95,.78,y,y+[2.15,1.95,1.85][i],S))]},{wall:'white',band:'limeGrey',wide:.08},d=>{ const {f,kit,v}=d;
      skin(d,'white',0,4.2,104.71,116,left.map(o=>({...o,half:o.half+.08,y0:o.y0-.08,y1:o.y1+.08})),.3); slab(d,'limeSand',0,4.2,99,104.38,.32); slab(d,'limeSand',4.2,7,99,104.38,.04); slab(d,'limeSand',8.2,f.l,99,104.38,.04);
      for(const y of L) tub(d,'limeSlate',4.22,f.l-.02,y,.98,1.05); post(d,'white',f.l-.35,f.l,104.8,116,-.3,.3); kit.material='slateDark'; f.slab(-.2,f.l+.3,v(115.9),v(116.1),-.3,.95);
      // East of the house: a low wall of sandstone and plaster, the open way to the yard, then the stepped terrace of the next garden.
      post(d,'stoneBuff',f.l+.02,f.l+2.9,101,104.95,-.32,0); post(d,'white',f.l+.02,f.l+2.9,104.95,105.6,-.28,-.02); post(d,'white',f.l+.02,f.l+.3,105.6,106.5,-9,-.28); post(d,'white',f.l+.3,f.l+2.9,104,105.95,-9,-8.75); rail(d,f.l+1.5,f.l+2.85,105.6,-.15,'iron',.4);
      for(const [a,b,y0,y1] of [[7.1,10,104.85,105.45],[10,13.2,105.05,106.2],[13.2,17,105.25,106.1],[17,21,105.5,106.45]]) { post(d,'stoneBuff',f.l+a,f.l+b,101,y0,-.34,0); post(d,'limeSmoke',f.l+a,f.l+b,y0,y1,-.3,-.03); } post(d,'doorGreen',f.l+7,f.l+7.1,102.5,105.5,-.3,-.05); for(const [u,y] of [[10.1,106.9],[17.1,106.9]]) post(d,'limeSmoke',f.l+u,f.l+u+1.5,104,y,-1.4,-1.1); post(d,'limeSmoke',f.l+11.6,f.l+21,104,106.5,-1.4,-1.15);
    }); },
  // 1205, nº 38–42. Two grey houses like mirrored boxes, a tall light in a green frame between them over the common entry; a garage of stone before either.
  252962189:h=>{ const L=[106.3,109.45], K=12.9/12.1; return sheet(h,[...L,112.85],{0:[...[1.77,2.97,9.03,10.18].map(u=>w(u*K,.42,107.65,108.6,R)),w(2.48*K,.45,110,111.42,R),w(9.62*K,.45,110,111.42,R)]},{wall:'limeAsh',band:'limeAsh',wide:.04},d=>{ const {kit,v,detail}=d, f=wide(d.f,K); d={...d,f};
    slab(d,'stoneAnca',0,12.1,99,106.2,.06); for(const [a,b,s,t] of [[.2,4.1,.55,3.55],[8.45,12.15,8.85,11.8]]) { post(d,'stoneAnca',a,b,99,107.35,0,1.6); post(d,'limeOld',a-.03,b+.03,107.35,107.45,0,1.64); gate(d,'white',s,t,103.45,105.9,1.6); }
    for(const u of [2.48,9.62]) rail(d,u-.5,u+.5,110,.08,'ironWhite',.45);
    // The stair: a surround, nine rows of glass in green bars, the door at the foot.
    slab(d,'limeOld',5.05,6.95,102.5,109.35,.3); kit.material='doorGreen'; f.block(5.25,6.75,v(103.5),v(109.1),.3,.33); kit.material='glass'; const n=detail>1 ? 3 : 10; for(let i=0;i<n;i++) for(const [a,b] of [[5.3,5.6],[5.68,6.32],[6.4,6.7]]) { const q=5.5/n; f.panel(a,b,v(103.55)+i*q+.05,v(103.55)+(i+1)*q-.03,.345); }
    kit.material='white'; f.block(5.62,6.38,v(103.5),v(103.6),.34,.38); f.block(5.62,6.38,v(105.6),v(105.7),.34,.38); for(const u of [5.62,6.32]) f.block(u,u+.06,v(103.5),v(105.7),.34,.38); slab(d,'limeOld',4.55,6.9,109.3,109.6,.36);
    // The court over the stair.
    for(const [a,b] of [[4.47,4.6],[6.56,6.69]]) post(d,'limeAsh',a,b,109.4,112.87,-2.7,-.02); post(d,'limeAsh',4.55,6.65,109.4,112.87,-2.72,-2.58); for(const u of [5.28,5.92]) for(const y of [110.6,111.3]) pane(kit,f,u,.2,v(y),v(y)+.45,-2.58,'limeAsh');
    // The garage on the west and the wall of its yard with a dark gate.
    post(d,'limeButter',12.25,18.7,99,105.5,-6.6,2.9); post(d,'limeOld',12.2,18.75,105.5,105.62,-6.65,2.95); gate(d,'white',14.9,18.1,103,105.1,2.9); post(d,'limeButter',18.7,20.6,99,104.75,2.9,3.15); post(d,'limeButter',24.4,25.1,99,104.95,2.85,3.2); post(d,'panelBrown',20.6,24.4,102.6,104.8,2.98,3.06);
  }); },
  // 1522, nº 44–46. Cream, symmetrical: the door over a few steps, iron balconies between flat pillars on both sides, a garden behind a low wall.
  1467320704:h=>{ const L=[106.11,109.4,112.75], side=[[2.05,.75],[4.6,.78],[14.2,.78],[16.75,.75]] as [number,number][], mid=[[7.9,.63],[11.35,.63]] as [number,number][];
    return sheet(h,[109.35,112.7,116.3],{0:[...side.flatMap(([u,half])=>[w(u,half,106.11,108.54,R),w(u,half,109.4,111.59,R),w(u,half,112.75,114.79,R)]),...mid.flatMap(([u,half])=>[w(u,half,107.27,108.44,R),w(u,half,110.39,111.59,R),w(u,half,113.61,114.79,R)]),raised(leaf(9.62,.72,108.44,'slateDark'),105.8)]},{wall:'limeButter',band:'limeTan',wide:.12},d=>{ const {f,kit,v,detail}=d;
      for(const [u,half] of [...side,...mid]) { pane(kit,f,u,half,v(104.79),v(105.6),.07); if(detail<2) { kit.material='ironWhite'; for(let i=0;i<8;i++) f.block(u-half+i*half/4,u-half+i*half/4+.025,v(104.79),v(105.6),.12,.14); } }
      for(const y of L) for(const [a,b] of [[.05,6.75],[12.55,f.l-.05]]) { kit.material='limeOld'; f.block(a,b,v(y)-.2,v(y),0,1.3); rail(d,a,b,y,1.26,'iron',.98); kit.material='iron'; for(const u of [a,b-.03]) f.block(u,u+.03,v(y)+.93,v(y)+.98,0,1.25); kit.material='white'; for(const [u] of side) if(u>a && u<b) f.block(u-.85,u+.85,v(y)+.03,v(y)+.72,1.18,1.23); }
      for(const u of [.02,6.75,12.25,f.l-.32]) slab(d,'limeDove',u,u+.3,103.7,116.15,.38); slab(d,'limeTan',8.2,11.05,108.64,108.84,1); kit.material='limeOld'; for(let i=0;i<5;i++) f.block(8.7,10.6,v(103.22),v(105.75)-i*.17,.02+i*.28,.3+i*.28); kit.material='limeOld'; f.slab(-.1,f.l+.1,v(116.1),v(116.3),-.3,.4); kit.material='tile'; f.slab(-.1,f.l+.1,v(116.3),v(116.38),-.3,.42);
      for(const [a,b,y] of [[0,4.5,107.3],[4.5,8.9,106.95],[10.5,14.5,106.5],[14.5,18.9,106.1]]) { post(d,'stoneOld',a,b,y-3,y-.12,1.95,2.2); post(d,'limeSmoke',a-.02,b+.02,y-.12,y,1.9,2.25); } for(const u of [8.5,10.45]) post(d,'stoneOld',u,u+.45,103,107.15,1.88,2.28); rail(d,8.95,10.45,105.95,2.1,'ironWhite',1.2);
      rail(d,18.95,21.9,105.2,2.1,'ironWhite',1.25); for(const [a,b,t] of [[1.75,2.3,106.15],[-1.5,1.75,106.05],[-5.5,-1.5,105.7],[-9.5,-5.5,105.35]]) { post(d,'limeSmoke',21.9,22.2,101,t,a,b); post(d,'stoneOld',21.86,22.24,t,t+.1,a,b); }
      // The same wall goes on up the street.
      for(const [a,b,y] of [[-5,0,107.65],[-10,-5,108]]) { post(d,'stoneOld',a,b,y-3.2,y-.12,1.95,2.2); post(d,'limeSmoke',a-.02,b+.02,y-.12,y,1.9,2.25); }
    }); },
  // 3363, nº 18. Two closed bodies faced with long slabs of stone, a deep slit with the door between them, a low white wall along the pavement.
  2038264038:h=>sheet(h,[105.3,107.85],{4:[],6:[raised(leaf(.5,.36,104.6,'timberHoney'),102.9),w(.5,.36,105.35,106.8,{pane:'plain',frame:'dark'})]},{wall:'limeFaint',band:'limeFaint',wide:.04},d=>{ const {kit,v,side,detail}=d;
    for(const k of [4,5,7,0,1,3]) { const e=side(k), y0=k===0 ? 103.4 : 105.35; kit.material='stoneAnca'; e.block(0,e.l,v(y0),v(107.6),0,.08); e.slab(0,e.l,v(107.6),v(107.95),-.15,.08); if(detail<2) { kit.material='stoneAncaOld'; for(let y=y0+.42;y<107.8;y+=.42) e.block(0,e.l,v(y),v(y)+.025,.08,.09); } }
    const a=side(4), q:Draw={...d,f:a}; post(q,'limeFaint',0,a.l+1.9,98.5,103.6,1,1.2); post(q,'white',a.l+.3,a.l+1.5,101.3,103.3,1.2,1.24); post(q,'white',.6,3.2,101.2,103.3,1.2,1.24); post(q,'limeFaint',a.l+1.9,a.l+2.9,98.5,103.5,1.02,1.16);
    walls(d,[[[478,-298.3],102.2],[[473.5,-299.8],102.1],[[469,-301.3],102],[[464.5,-302.8],101.9],[[460,-304.3],101.8],[[455.5,-305.8],101.75],[[451,-307.3],101.7],[[446,-308.9],101.65]],[458,-292],fenced);
    // West of the house the same wall runs on to the corner.
    walls(d,[[[434,-313],101.55],[[430.4,-314.2],101.55],[[426.8,-315.35],101.55],[[423.2,-316.5],101.6],[[419.6,-317.7],101.6],[[416,-318.9],101.6],[[412.4,-320.05],101.6],[[408.8,-321.2],101.6]],[424,-300],fenced);
  },4),
  // 2988, nº 60. The left house of the pair: cream with dark green frames, an open corner on posts, the yard behind a wall of bare concrete.
  678656490:h=>{ const D={pane:'plain',frame:'doorGreen',grid:[2,1]} as const; return sheet(h,[114.85,118.5],{0:[w(1.5,1.35,-99,114.5,{...LOGGIA}),w(1.5,1.35,115,117.7,LOGGIA),w(4.3,.8,112.35,114.4,D),w(7.15,.7,113.15,114.35,D),w(4.3,.8,116.05,117.35,{...D,rollerDrop:.75,rollerFinish:'doorGreen'}),w(7.15,.68,116,117.1,{...D,rollerDrop:.7,rollerFinish:'doorGreen'})]},{wall:'limeCream',band:'limeCream',wide:.05},d=>{ const {f,kit,v}=d;
    for(const u of [.12,2.7]) for(const [a,b] of [[111,114.45],[115,118.2]]) post(d,'doorGreen',u,u+.2,a,b,.02,.24); tub(d,'limeCream',0,3,114.85,.55,.9,.4); kit.material='tile'; for(let i=0;i<4;i++) f.block(6.2,f.l,v(114.75)+i*.11,v(114.86)+i*.11,0,.85-i*.2); slab(d,'white',6.2,f.l,114.6,114.75,.9); kit.material='white'; f.slab(-.4,f.l,v(118.25),v(118.52),-.3,.95);
    for(const [a,b] of [[3.1,9]]) { post(d,'concrete',a,b,109,112.4,3.65,3.9); rail(d,a,b,112.4,3.78,'doorGreen',.35); } for(const u of [-.1,2.6]) post(d,'concrete',u,u+.5,109,112.75,3.6,3.95); rail(d,.4,2.6,111.25,3.78,'doorGreen',1.15); // The side of the plot over the ramp of the next yard, and the gate of that ramp.
    post(d,'concrete',-.1,.1,108,112.3,-7,3.6); rail({...d,f:wallOf(kit,[f.point(0,3.6),f.point(0,-7),f.point(5,-2)],0)},0,10.6,112.3,-.1,'doorGreen',.55); for(const u of [-3.2,-5.6]) post(d,'limeSmoke',u,u+.45,109,112.9,3.5,3.95); rail(d,-5.15,-3.2,111.5,3.75,'doorGreen',1.2); post(d,'stoneOld',-12,-5.6,109,112.75,3.6,3.9);
  }); },
  // 2200, nº 58. The right house: a grey foot, the wide part comes forward; an open shelter for the car under a roof of its own.
  262501925:h=>{ const rows=[w(1.35,.78,113.15,114.3,G),w(1.35,.78,116,117.1,G),w(5.85,.92,113.2,114.4,G),w(5.85,.92,116.1,117.25,G)], wide=rows.map(o=>({...o,half:o.half+.12,y0:o.y0-.12,y1:o.y1+.12}));
    return sheet(h,[114.85,118.5],{0:[...rows,w(10.25,1.5,-99,114.3,{...WAY,recess:4.5})]},{wall:'limeFaint',band:'limeOld',wide:.12},d=>{ const {f,kit,v}=d;
      skin(d,'limeFaint',2.85,8.35,114.9,118.3,wide,.35); skin(d,'limeSmoke',2.85,8.35,109,114.9,wide,.35); kit.material='tile'; for(let i=0;i<4;i++) f.block(0,2.85,v(114.75)+i*.11,v(114.86)+i*.11,0,.85-i*.2); slab(d,'white',0,2.85,114.6,114.75,.9); kit.material='white'; f.slab(0,8.5,v(118.25),v(118.52),-.3,.95); f.block(8.35,f.l+.1,v(114.65),v(114.95),0,.8); kit.material='tile'; f.block(8.35,f.l+.1,v(114.95),v(115.05),0,.85);
      for(const [a,b] of [[0,4.2],[6.3,8.3]]) { post(d,'limeFaint',a,b,109,111.75,3.68,3.9); if(d.detail<2) { kit.material='slateDark'; for(let u=a+.08;u<b-.05;u+=.14) f.slab(u,u+.07,v(111.75),v(112.95),3.76,3.8); } } for(const u of [4.2,5.95,8.3]) post(d,'limeFaint',u,u+.35,109,113.05,3.62,3.96); kit.material='slateDark'; f.slab(4.55,5.95,v(111),v(112.95),3.76,3.82);
      // The wall between this house and the brick one, with slats over the way for the car.
      for(const [a,b,y] of [[-5,.4,112.75],[.4,3.9,112.45]]) post(d,'limeFaint',f.l+.05,f.l+.27,109,y,a,b); kit.material='slateDark'; for(let t=.5;t<3.5;t+=d.detail>1 ? .6 : .16) f.slab(f.l+.12,f.l+.2,v(112.45),v(113.35),t,t+.1); post(d,'limeFaint',f.l,f.l+.4,109,113.45,3.6,4);
    }); },
  // 3684, nº 56. Brick, two floors: a loggia with a white rail on the left, a conservatory under a curved roof on the right.
  329394913:h=>sheet(h,[115.15,118.05],{0:[w(2.3,1.55,113.35,114.85,{...R,rollerDrop:.97}),w(6.5,1.7,112.3,114.95,G),w(2.3,1.65,115.65,117.65,LOGGIA),w(6.5,1.72,115.45,117.5,{...R,rollerDrop:.97})]},{wall:'brick',band:'brick',wide:.04},d=>{ const {f,kit,v,detail}=d;
    slab(d,'brickPale',.1,4,114.95,115.62,.5); kit.material='white'; for(const t of [115.75,116.1,116.45]) f.block(.15,3.95,v(t),v(t)+.06,.42,.48); for(let u=.15;u<4;u+=.75) f.block(u,u+.06,v(115.62),v(116.5),.42,.48); post(d,'white',.35,.6,113,117.65,.2,.45); slab(d,'concrete',.55,3.95,112.55,113.3,.45);
    for(const u of [4.12,8.45]) slab(d,'brick',u,u+.55,109.5,117.65,.3); post(d,'brick',0,f.l,117.68,118.35,-.3,.75); post(d,'terracottaBrown',0,f.l,118.35,118.42,-.3,.8);
    // The conservatory.
    const out=1.35; kit.material='glass'; f.block(4.75,8.4,v(112.4),v(114.5),.05,out-.05); kit.material='white'; const n=detail>1 ? 2 : 8; for(let i=0;i<=n;i++) { const u=4.75+i*3.59/n; f.block(u,u+.06,v(112.3),v(114.5),out-.05,out); } for(const y of [112.3,113.05,113.8,114.45]) f.block(4.75,8.4,v(y),v(y)+.06,out-.05,out+.01); for(const u of [4.72,8.36]) for(const t of [.1,.65,1.25]) f.block(u,u+.06,v(112.3),v(114.5),t,t+.06); kit.material='slateDark'; for(let i=0;i<6;i++) f.block(4.7,8.45,v(114.5)+i*.1,v(114.6)+i*.1,0,out*Math.cos(i*.25)+.03); slab(d,'brick',4.7,8.45,109.5,112.3,out);
    post(d,'brick',-.2,f.l,109,112.05,3.2,3.4); post(d,'terracottaBrown',-.22,f.l+.02,112.05,112.13,3.16,3.44); for(const u of [-.55,-4.2]) post(d,'brick',u,u+.4,109,112.3,3.1,3.5); kit.material='white'; f.slab(-3.8,-.55,v(110.9),v(112),3.26,3.32);
    // The low garage that joins it to nº 58.
    post(d,'limeFaint',-3.4,0,109,114.95,-8,-5.5); post(d,'limeOld',-3.5,0,114.95,115.3,-8.1,-4.7); gate(d,'white',-3.1,-.3,111.9,114.5,-5.48);
  }),
  // 1948, nº 54. Black, four floors behind balconies of glass over the whole width; the top one is narrower.
  1759540163:h=>{ const L=[114.45,117.15,119.8], K={pane:'plain',frame:'dark'} as const, K0={...K,rollerDrop:.97,rollerFinish:'slateDark'} as const;
    return sheet(h,[...L,122.7],{0:[w(2.75,.7,111.85,113.5,K0),w(5.7,.68,111.85,113.5,K0),leaf(7.85,.6,113.7,'dark'),leaf(10.7,1.5,113.7,'slateDark'),...L.slice(0,2).flatMap((y,i)=>[w(1.15,.75,y,y+2.15,K),w(4.2,.75,y,y+2.15,i ? K : K0),w(8.3,.8,y,y+2.15,K),w(11.2,.85,y,y+2.15,i ? K : K0)]),w(5.2,1,L[2],L[2]+2.25,K),w(10,1.3,L[2],L[2]+2.25,K)]},{wall:'dark',band:'dark',wide:.04,/** one end is lower than the rest: no strip of glass in the air over it from afar */ stripTop:116.75},d=>{ const {f,kit,v,detail}=d;
      if(detail<2) { kit.material='iron'; for(const y of [111.4,...L]) for(let u=.15;u<f.l;u+=.3) if(![[2.05,3.45],[5,6.4],[7.2,8.5],[9.1,12.3],[.35,1.95],[3.4,5],[7.4,9.15],[10.3,12.1]].some(([a,b])=>u>a-.1 && u<b+.06) && (y<119 || u>3.2)) f.block(u,u+.04,v(y),v(y)+2.2,0,.03); }
      for(const y of L) { kit.material='plasterDark'; f.block(-.05,f.l,v(y)-.38,v(y),0,1.6); glass(d,.05,f.l-.05,y,1,1.55); for(const u of [.05,f.l-.07]) { kit.material='glass'; f.block(u,u+.02,v(y)+.06,v(y)+1,0,1.5); } kit.material='dark'; if(y<119) f.block(6.3,6.5,v(y),v(y)+2.3,0,1.5); }
      kit.material='plasterDark'; f.slab(3.2,f.l,v(122.4),v(122.75),-.3,1.6); kit.material='dark'; f.slab(-.1,8.6,v(109.5),v(112.25),1.8,2.6); f.slab(f.l-.7,f.l+.5,v(109.5),v(112.6),1.9,2.9); f.slab(f.l-.6,f.l+.4,v(109.5),v(111.9),2.9,3.7); kit.material='green'; for(const u of [1.9,5.6]) for(const [k,y0,y1] of [[.28,112.25,112.65],[.2,112.65,113],[.1,113,113.3]]) f.slab(u-k,u+k,v(y0),v(y1),2.2-k,2.2+k);
    }); },
};
export const campos607Roofs=Object.keys(roofs).map(Number), campos607Seeds=Object.keys(fronts).map(Number);

export const campos607=(h:House,look:Look):Look=>{
  const front=fronts[h.seed];
  // The fronts are measured to the roofs of this survey: without them a later survey has come first.
  if(!front || h.front || !h.outline || !h.lidar?.compound) return look;
  const all=dress(h,look,front(h)), k=street[h.seed] ?? 0;
  return {...all,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{
    const row=all.holes(s,i,l); return i || s.edge===undefined || (k && s.edge!==k) ? row : row.map(o=>o.pane==='door' || o.y0>=.31 ? o : o.y0<-20 ? {...o,y0:.06} : o.y1>.7 ? {...o,y0:.31} : o); }};
};
