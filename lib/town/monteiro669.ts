import type { House } from './city.ts';
import { Vector3 } from 'three';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { w } from './flores483.ts';
import { niche } from './junqueiroFronts533.ts';
import { pane } from './vieira523.ts';
import { paved } from './campos607.ts';
import { chimney, hood, leaf, rail, slab, type Draw } from './queiros596.ts';
import { gate, post, run, sheet, skin } from './trindade609.ts';
import { attic, baluster, before, cornice, deck, from, fronted, gutter, head, lace, panels, past, pier, roofed, shift, stone, veil, type Roof } from './antero617.ts';

// Rua Pedro Monteiro above the row of nº 62-70, 2026 (ticket 669).
// Roofs off the laser of 2024, fronts off the Street View of June 2026. See dossiers/today/rua-pedro-monteiro/round-669.md.
// Heights are over the sea, metres along a wall from its left end as seen from outside, depth into the plot from the line of the map.

const roofs:Record<number,Roof>={
  // 3442, 3701. The two northern houses of the row: one ridge, a flatter tail to the yard.
  1924111040:{n:4,eaves:111.65,ridge:114.7,end:111.65,slopes:[[111.95,0,.558],[117.7,0,-.582],[115.7,0,-.37]],groups:[[0,1],[0,2]],ring:[[.75,-.5,0],[10.5,-.5,1],[10.7,11.4,2],[.7,11.4,3]],
    caps:p=>[attic(p,5.3,1,3.5,113.9),attic(p,5.75,9.6,7.2,113.5),chimney(p,9.95,10.45,7.6,8.6,115.3)]},
  1615524537:{n:4,eaves:111.7,ridge:114.75,end:111.7,slopes:[[111.98,0,.564],[117.56,0,-.563],[115.39,0,-.348]],groups:[[0,1],[0,2]],ring:[[0,-.5,0],[9.65,-.5,1],[9.35,11.4,2],[-.13,11.4,3]],
    caps:p=>[attic(p,5.2,.9,3.1,113.7),attic(p,5.2,9.2,6.9,113.7)]},
  // 1769, 1829. Two double houses with a pair of dormers on each slope and one chimney over the party wall.
  968877374:{n:4,was:111.7,eaves:111.05,ridge:114.9,end:111.05,floors:2,slopes:[[111.07,0,.772],[118.94,0,-.775],[115.12,0,-.374]],groups:[[0,1],[0,2]],ring:[[.95,-.05,0],[21.2,-.05,1],[21.2,11.5,2],[.95,11.5,3]],
    caps:p=>[...[4.8,15.75].map(u=>attic(p,u,1,3.15,113.5,.8)),...[5,15.5].map(u=>attic(p,u,9.3,7,113.5,.8)),chimney(p,10.4,11.5,6.6,7.6,114.9)]},
  584478130:{n:4,was:111.6,eaves:111.05,ridge:113.95,end:111.05,floors:2,slopes:[[111.36,0,.579],[116.55,0,-.567],[113.27,0,-.227]],groups:[[0,1],[0,2]],ring:[[1,-.55,0],[21.6,-.55,1],[21.6,10.4,2],[1,10.4,3]],
    caps:p=>[...[5.75,15.75].map(u=>attic(p,u,.5,2.7,112.9,.75)),...[6.5,16.25].map(u=>attic(p,u,8.7,6.4,112.9,.75)),chimney(p,10.7,11.7,6.6,7.5,114.5)]},
  // 3008. A house of the same kind on its own.
  2053205123:{n:4,eaves:111.1,ridge:114.65,end:111.1,slopes:[[111.21,0,.57],[118.06,0,-.556]],ring:[[.95,-.2,0],[11.5,-.2,1],[11.4,13.3,2],[.95,13.3,3]],
    caps:p=>[attic(p,5,1.5,3.9,113.4),attic(p,5.75,10.6,8.4,113.4),chimney(p,1.05,1.7,6.8,7.8,115.1)]},
  // 2555. Flats: the slopes of the survey fit, the front stands a little deeper than the map has it.
  782348292:{n:4,was:117.62,eaves:117.62,ridge:121.44,end:117.5,floors:5,kept:true,slopes:[],ring:[[0,.65,0],[10.82,.65,1],[10.58,16.07,2],[.09,15.6,3]]},
  // 1100. Flats on pillars: the front bends round to the north sooner than the map has it.
  1189920825:{n:5,was:117.66,eaves:117.66,ridge:121.93,end:117.9,floor:101.95,floors:5,kept:true,slopes:[],ring:[[0,-.5,0],[13.74,-.5,1],[12.94,15.79,2],[-4.52,15.41,3],[-7.6,1.3,4],[-5.25,.3,4],[-3.1,-.3,0]]},
  // 905. Flats of 2014: a flat roof over the block and over the glass link beside it, the front behind balconies of its whole length.
  1523167518:{n:10,was:118.3,eaves:118.6,ridge:118.6,end:118.6,floors:5,finish:'gravel',slopes:[[118.6,0,0]],
    ring:[[3.75,1,0],[17.2,1,0],[17.2,1.7,0],[26.7,1.7,1],[27.11,14.72,2],[18.48,14.46,3],[18.41,13.48,4],[6.29,13.45,5],[6.37,9.12,6],[4.89,9.11,7],[4.99,7.66,8],[.05,7.78,9],[.05,1,0]],
    caps:p=>[head(p,9,11.5,5,8,119.6),head(p,20,22.5,6,9,119.6)]},
  // 4603. The old corner house; its back is cut askew.
  821063883:{n:4,was:117.4,eaves:117,ridge:119.9,end:117,slopes:[[116.5,0,.576],[124.08,-.06,-.637]],ring:[[0,.93,0],[11.96,.93,1],[8.05,9.34,2],[1.2,10.49,3]],caps:p=>[head(p,3,5,7,8.6,119.75)]},
  // 323. A hall of flat decks, the end to the park lower.
  883534023:{n:8,was:106.7,edge:7,eaves:105.4,ridge:108.7,end:108.5,floors:2,finish:'gravel',slopes:[[105.4,0,0],[108.7,0,0],past(105.4,11.75,false),past(105.4,15),before(105.4,26.9)],groups:[[0],[1,2],[1,3,4]]},
  // The yards: decks of garages and sheds of one storey.
  376491431:deck(104.05,6),
  1620016423:deck(105.8,4,{ridge:108.15,slopes:[[105.8,0,0],[108.15,0,0],past(105.8,7.75,false)],groups:[[0],[1,2]]}),
  353021522:deck(105.85,4,{ridge:106.8,slopes:[[105.83,-.009,.156]]}),
  724721094:{n:6,eaves:109.1,ridge:111.2,floors:1,slopes:[[109.21,.303,0]]},
  1386763774:{n:4,eaves:104.7,ridge:107.3,floors:1,slopes:[[104.65,.459,0]]},
  580854680:{n:4,eaves:105,ridge:106.05,floors:1,slopes:[[105,.008,.31]]},
  504631342:{n:4,eaves:104.85,ridge:105.95,floors:1,slopes:[[104.86,.053,.263]]},
  // 8261. The map has this shed five metres off; the laser and the air photo show it here.
  1435714000:deck(104.45,4,{ring:[[-.4,-5.47,0],[6.5,-5.62,0],[6.57,-2.22,0],[-.32,-2.07,0]]}),
};

const v3=(x:number,y:number,z:number)=>new Vector3(x,y,z);
/** A plate laid on a slope between two lines: its left and right ends, near and far. */
const ramp=({kit,f,v}:Draw,of:string,a:number,b:number,d0:number,y0:number,d1:number,y1:number,thick=.5)=>{ kit.material=of; const p=(u:number,d:number,y:number)=>{ const [x,z]=f.point(u,d); return v3(x,v(y),z); }, ring=(u:number)=>[p(u,d0,y0-thick),p(u,d1,y1-thick),p(u,d1,y1),p(u,d0,y0)]; kit.loft(ring(a),ring(b),[true,true]); };

/** The leaf of a door lies so deep in its wall. */
const DOOR=.15;
/** The same wall, the measures before it counted from a plane behind it. */
const sunk=(d:Draw,by:number):Draw=>({...d,f:{...d.f,block:(a,b,y0,y1,p,q)=>d.f.slab(a,b,y0,y1,p-by,q-by)}});
/** A house of the old row: three axes, two storeys, carved lintels, a balcony over the door or all along. */
type Row={ /** its ends on the wall */ a:number; b:number; A:readonly [number,number,number]; /** foot, head and half width */ low:readonly [number,number,number]; door:readonly [number,number,number]; up:readonly [number,number,number]; /** tall lights of the upper storey start here */ tall:number; /** axes with a tall light */ open:readonly number[];
  frame:string; leaf:string; of:string; belt:number; plinth:string; /** lintels without a carving */ flat?:true; /** a rail of straight bars */ upright?:true; foot:number; /** of the plinth */ top:number; arch?:number; bal:{ kind:'iron'|'long'|'stone'; a:number; b:number; out:number; rail:number; iron:string }; face?:string };
const rowHoles=(o:Row):Hole[]=>{ const r=o.arch ?? 0, F={frame:o.frame} as const, L:Partial<Hole>={...F,...(r && {rise:r})}; return [...[o.A[0],o.A[2]].map(u=>w(u,o.low[2],o.low[0],o.low[1]-r,L)),leaf(o.A[1],o.door[2],o.door[1],o.leaf),...o.A.map((u,i)=>w(u,o.up[2],o.open.includes(i) ? o.tall+.04 : o.up[0],o.up[1],F))]; };
/** A rail of iron that bellies out over its slab, a scroll between every pair of bars. */
const belly=(d:Draw,a:number,b:number,y:number,out:number,high:number,of:string,sides=true,upright?:true)=>{ const {kit,f,v,detail}=d, up=new Vector3(0,1,0), P:(readonly [number,number])[]=upright ? [[0,-.05],[high,-.05]] : [[0,-.1],[.16,.03],[.34,.05],[.6,-.06],[high,-.08]], at=(u:number,t:number,o:number)=>{ const [x,z]=f.point(u,o); return v3(x,v(y)+t,z); }; kit.material=of;
  const bar=(q:(t:number,o:number)=>Vector3)=>{ for(let i=1;i<P.length;i++) kit.beam(q(...P[i-1]),q(...P[i]),.018,.018,up,[true,true]); };
  for(const [t,o] of [P[0],P[P.length-1]]) { f.slab(a,b,v(y)+t,v(y)+t+.04,out+o-.03,out+o+.01); if(sides) for(const u of [a,b-.03]) f.slab(u,u+.03,v(y)+t,v(y)+t+.04,0,out+o); }
  const n=Math.max(2,Math.round((b-a)/(detail>1 ? .7 : detail ? .34 : .17))); for(let i=0;i<=n;i++) bar((t,o)=>at(a+.02+(b-a-.04)*i/n,t,out+o)); if(detail>1) return;
  if(sides) for(const [u,s] of [[a,-1],[b,1]]) for(let t=.16;t<out-.1;t+=.18) bar((h,o)=>at(u+s*(o+.02)*.6,h,t));
  if(!detail) for(let i=1;i<n;i+=2) { const u=a+.02+(b-a-.04)*(i+.5)/n; let q=at(u-.07,.52,out-.03); for(let j=1;j<=6;j++) { const w=j/6*Math.PI*1.6, m=at(u-.07*Math.cos(w),.52+.09*Math.sin(w),out-.03); kit.beam(q,m,.014,.014,up,[true,true]); q=m; } } };
/** A carved lintel: a shelf on two small brackets, a low crown and a raised key. */
const lintel=(d:Draw,of:string,u:number,half:number,y:number,flat?:true)=>{ slab(d,of,u-half-.22,u+half+.22,y+.16,y+.26,.16); if(flat) { slab(d,of,u-half-.16,u+half+.16,y+.26,y+.32,.1); return; } slab(d,of,u-half*.55,u+half*.55,y+.26,y+.38,.1); if(d.detail>1) return; slab(d,of,u-.13,u+.13,y-.02,y+.3,.19); for(const s of [-1,1]) slab(d,of,u+s*(half+.1)-.08,u+s*(half+.1)+.08,y-.12,y+.16,.12); };
const rowDraw=(d:Draw,o:Row)=>{ const {kit,f,v,detail}=d, [A,B,C]=o.A;
  if(o.face) skin(d,o.face,o.a,o.b,o.top,110.35,rowHoles(o).map(q=>({...q,half:q.half+.12,y0:q.y0<0 ? o.foot : q.y0-.12,y1:q.y1+(q.rise ?? 0)+.12})),.03);
  const gap=o.door[2]+.17; slab(d,o.plinth,o.a,B-gap,o.foot,o.top,.07); slab(d,o.plinth,B+gap,o.b,o.foot,o.top,.07);
  for(const u of [A,C]) { stone(d,o.of,u,o.low[2],o.low[0],o.low[1],.14); lintel(d,o.of,u,o.low[2],o.low[1],o.flat); }
  stone(d,o.of,B,o.door[2],o.foot,o.door[1],.16,false); lintel(d,o.of,B,o.door[2],o.door[1],o.flat); for(const s of [-1,1]) slab(d,o.of,B+s*(o.door[2]+.08)-.13,B+s*(o.door[2]+.08)+.13,o.door[1]-.28,o.door[1]-.1,.15);
  const leafAt=sunk(d,DOOR); panels(leafAt,o.leaf,B,o.door[2]-.05,o.door[0],o.door[1]-.95); lace(leafAt,B,o.door[2]-.07,o.door[1]-.8,o.door[1]-.08);
  o.A.forEach((u,i)=>{ const tall=o.open.includes(i); stone(d,o.of,u,o.up[2],tall ? o.tall : o.up[0],o.up[1],.14,!tall); lintel(d,o.of,u,o.up[2],o.up[1],o.flat); });
  slab(d,o.of,o.a,o.b,o.belt-.24,o.belt,.08); for(const u of [o.a,o.b-.22]) { slab(d,o.of,u,u+.22,o.top,o.belt-.24,.05); slab(d,o.of,u,u+.22,o.belt,110.35,.05); } slab(d,o.of,o.a,o.b,110.35,110.6,.1); cornice(d,o.of,o.a,o.b,110.72,[.12,.2,.3]); gutter(d,o.a,o.b,111.08,.45);
  const q=o.bal, y=o.tall; if(q.kind==='iron') { kit.material=o.of; f.block(q.a,q.b,v(y)-.12,v(y),0,q.out); f.block(q.a+.08,q.b-.08,v(y)-.24,v(y)-.12,0,q.out-.1); for(const u of [q.a+.3,q.b-.52]) { f.block(u,u+.22,v(y)-.5,v(y)-.24,0,q.out*.6); f.block(u+.02,u+.2,v(y)-.72,v(y)-.5,0,q.out*.3); } belly(d,q.a,q.b,y,q.out,q.rail-y,q.iron,true,o.upright); return; }
  // A slab of stone along the front on a console under every jamb.
  kit.material=o.of; f.block(q.a,q.b,v(y)-.2,v(y),0,q.out); f.block(q.a+.06,q.b-.06,v(y)-.3,v(y)-.2,0,q.out-.1); const n=Math.round((q.b-q.a)/1.9); if(detail<2) for(let i=0;i<=n;i++) { const u=q.a+.15+(q.b-q.a-.5)*i/n; f.block(u,u+.2,v(y)-.52,v(y)-.3,0,q.out*.7); f.block(u+.02,u+.18,v(y)-.72,v(y)-.52,0,q.out*.35); }
  if(q.kind==='long') { belly(d,q.a,q.b,y,q.out,q.rail-y,q.iron,true,o.upright); return; }
  baluster(d,o.of,q.a,q.b,y,q.rail,q.out-.24,q.out-.08); for(const u of [q.a,q.b-.14]) { kit.material=o.of; f.block(u,u+.14,v(y),v(q.rail),0,q.out-.2); } for(const u of [q.a,(q.a+q.b)/2-.12,q.b-.24]) { kit.material=o.of; f.slab(u,u+.24,v(y),v(q.rail)+.05,q.out-.28,q.out-.03); } };

/** Setts from a wall to the pavement: metres along the wall, metres before it, the drawn ground at each of them. */
const PAVED:Record<number,readonly (readonly [wall:number,us:readonly number[],outs:readonly number[],ys:readonly (readonly number[])[]])[]>={/*PAVED*/
  782348292:[[0,[0,3,6,9,10.8],[0,2,4.3],[[102.35,102.26,102.17,102.08,102.02],[102.2,102.11,102.02,101.97,101.94],[102.03,101.98,101.94,101.89,101.86]]]],
  821063883:[[0,[0,3,6,9,11.9],[0,1.2,2.9],[[104.12,103.65,103.34,103.09,102.84],[104.08,103.61,103.36,103.1,102.86],[104.02,103.63,103.38,103.1,102.82]]]],
  883534023:[[0,[0,4,8,12,16.8],[0,2.6,5.6],[[99.95,100.29,100.73,101.17,101.26],[100.59,100.93,101.26,101.64,101.59],[101.33,101.66,101.73,101.73,101.73]]],[2,[-1.9,2,5.5,9,12.9],[-0.3,2,4,7.3],[[100.71,100.77,100.83,100.87,100.41],[101.13,101.19,101.2,101.11,100.97],[101.49,101.39,101.3,101.21,101.15],[101.6,101.55,101.46,101.37,101.29]]],[4,[-2,1.5,3.5,5.8],[0,2.6,5.6],[[101.14,101.09,100.88,100.64],[101.27,101.21,101.2,101.18],[101.42,101.34,101.33,101.31]]]],
  1189920825:[[0,[0,4,8,13.7],[-3,-1.5,0,0.7],[[102.44,102.35,102.26,102.16],[102.35,102.26,102.17,102.04],[102.26,102.17,102.08,102],[102.21,102.12,102.04,101.99]]],[4,[0.1,1.3,2.5],[-3,-1.5,0,0.9],[[102.84,102.74,102.64],[102.83,102.73,102.63],[102.82,102.72,102.62],[102.81,102.71,102.61]]],[5,[0,1.1,2.2],[-3,-1.5,0,0.9],[[102.67,102.57,102.49],[102.64,102.55,102.46],[102.61,102.52,102.43],[102.6,102.5,102.41]]],[6,[0,1.5,3.1],[-3,-1.5,0,0.8],[[102.53,102.47,102.43],[102.48,102.38,102.34],[102.43,102.31,102.25],[102.4,102.28,102.2]]]],
  1523167518:[[0,[-3.7,-1.9,-0.2,2.7],[-2,0,2,4,5.7],[[102.31,102.32,102.35,102.48],[102.13,102.07,102.03,102.15],[102,101.97,101.94,101.87],[101.92,101.89,101.87,101.8],[101.86,101.83,101.81,101.75]]]]};
const forecourt=(d:Draw,seed:number)=>{ for(const [k,us,outs,ys] of PAVED[seed]) paved(on(d,k),us,outs,ys); };
const L1=111.05;
const N94:Row={a:.95,b:11.1,A:[2.9,5.75,8.55],low:[103.1,105.45,.72],door:[101.5,105.4,.7],up:[107.6,110,.55],tall:106.6,open:[0,1,2],frame:'white',leaf:'doorMaroon',of:'limeOld',belt:106.4,plinth:'limeSteel',foot:100.6,top:102.55,bal:{kind:'long',a:1.8,b:10.1,out:.8,rail:107.45,iron:'iron'},face:'limeIce'},
  N92:Row={...N94,a:11.1,b:21.2,A:[13.2,15.85,18.45],low:[103.1,105.45,.56],of:'limeAsh',frame:'timber',leaf:'doorRed',plinth:'stoneBuff',bal:{...N94.bal,a:12,b:20},face:'limeDove'},
  N90n:Row={a:1,b:11.3,A:[2.97,6.05,8.75],low:[103.1,105.3,.52],door:[101.5,105.25,.65],up:[107.3,109.35,.5],tall:106.2,open:[1],frame:'doorMaroon',leaf:'timberWorn',of:'limeCream',belt:106.26,plinth:'limeTan',foot:100.6,top:102.57,arch:.12,bal:{kind:'iron',a:4.6,b:7.4,out:.7,rail:107.1,iron:'iron'}},
  N90:Row={...N90n,a:11.3,b:21.6,A:[13.5,16.25,19.1],frame:'white',leaf:'brickRed',of:'limeCream',plinth:'stoneBuff',arch:undefined,bal:{...N90n.bal,a:15,b:17.85,iron:'doorMaroon'},face:'limeSmoke'},
  N74:Row={a:.75,b:10.5,A:[2.8,5.4,8.05],low:[103.55,105.6,.5],door:[101.8,105.6,.65],up:[107.6,109.8,.52],tall:106.88,open:[0,1,2],frame:'doorMaroon',leaf:'doorMaroon',of:'limeOld',belt:106.68,plinth:'limeSmoke',foot:100.9,top:102.73,bal:{kind:'stone',a:1.75,b:9.24,out:.75,rail:107.6,iron:'iron'}},
  N72:Row={a:0,b:9.65,A:[2,4.85,7.65],low:[103.65,105.8,.5],door:[101.75,105.85,.7],up:[107.8,109.85,.5],tall:106.6,open:[1],frame:'white',leaf:'timber',of:'limeOld',flat:true,upright:true,belt:106.5,plinth:'limeDove',foot:100.9,top:102.8,bal:{kind:'iron',a:3.6,b:6.1,out:.7,rail:107.6,iron:'iron'}},
  N106:Row={a:.95,b:11.5,A:[3.6,6.3,8.9],low:[103.4,105.5,.5],door:[101.55,105.5,.65],up:[107.45,109.55,.49],tall:106.3,open:[1],frame:'doorGreen',leaf:'doorGreen',of:'limeOld',flat:true,belt:106.2,plinth:'panelPale',foot:100.6,top:102.44,bal:{kind:'iron',a:5,b:7.7,out:.7,rail:107.3,iron:'iron'}};
/** The small head carved on the key of a lintel: an oval and no more. */
const mask=({kit,f,v,detail}:Draw,u:number,y:number)=>{ if(detail>1) return; kit.material='limeOld'; const n=detail ? 6 : 10, ring=(t:number,rx:number,out:number)=>Array.from({length:n+1},(_,i)=>{ const q=Math.PI*i/n, [x,z]=f.point(u-rx*Math.cos(q),.17+out*Math.sin(q)); return v3(x,v(y)+t,z); }), P:(readonly [number,number,number])[]=[[0,.03,.03],[.07,.08,.06],[.18,.1,.08],[.28,.1,.07],[.36,.06,.04]]; for(let i=1;i<P.length;i++) kit.loft(ring(...P[i-1]),ring(...P[i]),[i===1,i===P.length-1]); };
/** Wall `k` of a house, for what stands on it beside the front. */
const on=(d:Draw,k:number):Draw=>({...d,f:d.side(k)});
const gable=(d:Draw,of:string,holes:readonly Hole[],y0:number)=>{ for(const o of holes) stone(d,of,o.u,o.half,o.y0,o.y1,.12); slab(d,of,0,d.f.l,y0,y0+.16,.05); };
const light=(d:Draw,u:number,half:number,y0:number,y1:number,frame:string,of:string)=>{ pane(d.kit,d.f,u,half,d.v(y0),d.v(y1),.03,frame); stone(d,of,u,half,y0,y1,.12,true,.07); };
/** The plaster of a gable over the eaves: where the ridge comes out and how high. */
const peak=(d:Draw,of:string,u:number,y:number)=>veil(d,of,[[.02,111],[u,y-.05],[d.f.l-.02,111]],111,0,.02);
/** Two leaves of iron between piers. */
const gates=(d:Draw,of:string,a:number,b:number,y0:number,y1:number,at:number,sheetTo=0)=>{ const m=(a+b)/2; for(const [p,q] of b-a>1.9 ? [[a,m-.02],[m+.02,b]] : [[a,b]]) { run(d,of,[p,at,y0],[q,at,y0],y1-y0,.13); if(sheetTo) { d.kit.material=of; d.f.slab(p,q,d.v(y0+.06),d.v(sheetTo),at-.03,at+.01); } } };

// Flats in white rough plaster with grey belts: 1100 and 2555.
const SH={pane:'plain',frame:'dark',grid:[3,1],own:true} as const;
const roller=(u:number,half:number,y0:number,y1:number,i:number):Hole=>w(u,half,y0,y1,{frame:'white',grid:[2,1],rollerDrop:[.15,.55,.95,.4][i%4],rollerFinish:'limeOld'});
/** Belts under the windows of every storey, a grey field from each window to the next belt, a low guard of iron. */
const belts=(d:Draw,a:number,b:number,axes:readonly number[],half:number,rows:readonly (readonly [number,number])[],band:readonly (readonly [number,number])[],top:number)=>{ const {kit,f,v,detail}=d; band.forEach(([y0,y1])=>{ slab(d,'limeGrey',a,b,y0,y1,.1); slab(d,'limeOld',a,b,y1,y1+.05,.14); });
  rows.forEach(([y0,y1],i)=>{ const up=band[i+1]?.[0] ?? top; for(const u of axes) { slab(d,'limeSmoke',u-half-.1,u+half+.1,y1+.02,up,.05); slab(d,'limeOld',u-half-.06,u+half+.06,y0-.06,y0,.13); if(detail<2) { kit.material='iron'; for(const t of [.14,.3,.46]) f.block(u-half,u+half,v(y0)+t,v(y0)+t+.025,.07,.09); } } }); };

const walk=(a:number,b:number,y0:number,y1:number,deep:number,colour:string,floor:string):Hole=>({...niche((a+b)/2,(b-a)/2,y0,y1,deep),pane:'inner',colour,frame:colour,walk:floor});
/** An opening with nothing in it: what is seen through it is drawn by the front. */
const open=(a:number,b:number,y0:number,y1:number):Hole=>({...walk(a,b,y0,y1,1,'limeOld','limeAsh'),through:true});
/** What closes a walk at its back: glass or a door in a frame. */
const back=({kit,f,v,detail}:Draw,at:number,a:number,b:number,y0:number,y1:number,fill:string,frame:string,n:number)=>{ kit.material=fill; f.block(a,b,v(y0),v(y1),at,at+.04); if(detail>1) return; kit.material=frame; for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n; f.block(Math.max(a,u-.035),Math.min(b,u+.035),v(y0),v(y1),at+.04,at+.08); } f.block(a,b,v(y1)-.07,v(y1),at+.04,at+.08); };

const fronts:Record<number,(h:House)=>Front>={
  // 3442, nº 74. Pink, red-brown frames; a balustrade of stone over the whole front.
  1924111040:h=>sheet(h,[106.68,111.65],{0:shift(rowHoles(N74),N74.a),1:[],3:[3.7,7.9].map(u=>w(u,.55,107.75,109.85,{frame:'doorMaroon'}))},{wall:'limeRosa',band:'limeOld',wide:.01},d0=>{ const d=from(d0,N74.a); rowDraw(d,N74); }),
  // 3701, nº 72. Blue-grey.
  1615524537:h=>sheet(h,[106.5,111.7],{0:rowHoles(N72),1:[],3:[]},{wall:'limeIce',band:'limeOld',wide:.01},d=>rowDraw(d,N72)),
  // 1769, nº 94 and 92. The left half light blue, the right one in bare grey plaster; a gate of the yard at each side.
  968877374:h=>{ const s=.95, N=[w(9.5,.49,107.05,109.15,{frame:'white'}),w(6.1,.5,107.05,109.1,{frame:'white'}),w(2.7,.45,107.05,109,{frame:'white'}),w(6.1,.45,103.3,105.2,{frame:'white'})], S=[2.2,5.5,8.6].flatMap(u=>[w(u,.48,107.05,109.1,{frame:'doorMaroon'}),w(u,.48,103.2,105.2,{frame:'doorMaroon'})]);
    return sheet(h,[106.45,L1],{0:shift([...rowHoles(N94),...rowHoles(N92)],s),1:S,3:N},{wall:'limeCream',band:'limeOld',wide:.01},d0=>{ const d=from(d0,s), {kit,f,v}=d; rowDraw(d,N94); rowDraw(d,N92); kit.material='ironGreen'; f.block(11.05,11.15,v(101.3),v(111),.1,.2); for(const u of [13.2,15.85,18.45,2.9,8.55]) mask(d,u,105.4);
      const n=on(d0,3), e=on(d0,1); gable(n,'limeOld',N,106.3); light(n,9.55,.42,104.75,105.5,'white','limeOld'); for(const u of [7.5,4.7]) light(n,u,.5,110.95,112.5,'white','limeOld'); skin(e,'limeSmoke',0,e.f.l,101,111.05,S,.02); peak(e,'limeSmoke',5.05,114.9); gable(e,'limeAsh',S,106.3); for(const u of [3.6,6.4]) light(e,u,.48,110.95,112.5,'doorMaroon','limeAsh');
      // The yard between it and nº 106: a wide gate and a narrow one.
      for(const u of [-3.6,-.95]) pier(d,'limeFaint',u,.2,100.7,104.9,-.05); pier(d,'limeFaint',.5,.24,100.7,104.9,-.05); gates(d,'azulejoTeal',-3.38,-1.17,101.35,104.5,-.2,102.6); gates(d,'sheetRust',-.73,.24,101.35,104.4,-.2); }); },
  // 1829, nº 90. The left half cream with round-headed lights below, the right one grey with a red door.
  584478130:h=>{ const s=1, N=[2.6,7.6].flatMap(u=>[w(u,.48,107.1,109.1,{frame:'doorMaroon'}),w(u,.48,103.2,105.1,{frame:'doorMaroon'})]), S=[3,7.6].flatMap(u=>[w(u,.48,107.1,109.1,{frame:'white'}),w(u,.48,103.2,105.1,{frame:'white'})]);
    return sheet(h,[106.1,L1],{0:shift([...rowHoles(N90n),...rowHoles(N90)],s),1:S,3:N},{wall:'limeCream',band:'limeCream',wide:.01},d0=>{ const d=from(d0,s); rowDraw(d,N90n); rowDraw(d,N90); d.kit.material='white'; d.f.block(11.14,11.22,d.v(101.3),d.v(111),.1,.18); const n=on(d0,3), e=on(d0,1); gable(n,'limeOld',N,106.1); light(n,5.5,.48,110.95,112.3,'doorMaroon','limeOld'); skin(e,'limeSmoke',0,e.f.l,101,111.05,S,.02); peak(e,'limeSmoke',5,113.95); gable(e,'limeAsh',S,106.1); light(e,5.5,.48,110.95,112.3,'white','limeAsh');
      // The overgrown yard to nº 92, then to the south an iron gate and the hoarding of the empty plot.
      for(const u of [-2.15,-.7,.78]) pier(d,'limeAsh',u,.18,100.7,104.3,0); gates(d,'sheetRust',-1.95,-.9,101.3,104.1,-.15,102.5); gates(d,'sheetRust',-.5,.58,101.3,104.1,-.15,102.5);
      for(const u of [21.95,25.1]) pier(d,'limeAsh',u,.22,100.7,104.2,0); gates(d,'timberDark',22.2,24.85,101.35,104,-.15); hoarding(d,25.35); }); },
  // 3008, nº 106. Pink, green frames and door, a blank gable to the north.
  2053205123:h=>sheet(h,[106.2,111.1],{0:shift(rowHoles(N106),N106.a),3:[]},{wall:'limeBlush',band:'limeOld',wide:.01},d0=>{ const d=from(d0,N106.a); rowDraw(d,N106); for(const u of [.95,11.2]) slab(d,'panelPale',u,u+.3,102.44,110.35,.07); const n=on(d0,3); slab(n,'limeFaint',0,n.f.l,101,111.05,.02); peak(n,'limeFaint',n.f.l-6.1,114.6);
    // To nº 108 a white wall with a green gate, then old rough stone with a small niche.
    post(d,'limeFaint',-1.6,.95,100.7,104.2,-.5,-.2); post(d,'limeOld',-1.65,.95,104.2,104.3,-.55,-.15); for(const u of [-1.7,-3.05]) pier(d,'limeFaint',u,.17,100.7,104.3,-.15); gates(d,'ironGreen',-2.88,-1.87,101.35,103.7,-.35); post(d,'stoneOld',-5.6,-3.2,100.7,104,-.6,-.2); slab({...d,f:{...d.f,block:(a,b,y0,y1,p,q)=>d.f.slab(a,b,y0,y1,p-.2,q-.2)}},'dark',-4.75,-4.15,101.5,103.1,.02); }),
  // 2555. Five storeys of flats; a garage, the door and a shop below, tubs of concrete before them.
  782348292:h=>{ const X=[1.85,5.42,9.05], R=[[106.15,107.7],[109.25,110.8],[112.27,113.8],[115.26,116.95]] as const, B=[[105.06,106.1],[108.9,109.2],[111.95,112.22],[115,115.21]] as const, all=[...R.flatMap(([a,b],k)=>X.map((u,i)=>roller(u,.78,a,b,i+k*2))),leaf(1.86,1.1,104.7,'limeSmoke'),leaf(3.5,.46,104.3,'dark',{pane:'plain',grid:[1,2],frame:'dark'}),w(7.5,2.95,102.35,104.3,{...SH,grid:[4,1]})];
    return sheet(h,[105.06,108.9,111.95,115,117.5],{0:all,1:[],3:[]},{wall:'white',band:'limeGrey',wide:.01},d=>{ const {kit,f,v}=d, l=f.l; belts(d,0,l,X,.78,R,B,117.1); forecourt(d,782348292); slab(d,'white',0,l,117.2,117.4,.35); slab(d,'limeGrey',0,l,104.55,105.06,.05); gate(d,'limeGrey',.78,2.94,102,104.7,.01); kit.material='graniteDark'; for(const [a,b] of [[0,.72],[4.02,4.5],[10.5,l]]) f.block(a,b,v(101.2),v(104.55),0,.04);
      for(const u of [4.9,7.4,9.9]) { post(d,'concrete',u-.6,u+.6,101.5,102.55,3.6,4.3); post(d,'lawn',u-.5,u+.5,102.55,102.7,3.7,4.2); } }); },
  // 1100. The same hand: seven windows to a storey round a bend, shops and doors deep behind pillars of dark mosaic.
  1189920825:h=>{ const X=[2.05,5.4,8.75,12.1], R=[[106.45,107.95],[109.45,110.95],[112.4,113.95],[115.35,116.9]] as const, B=[[105.5,106.4],[108.85,109.4],[111.8,112.35],[115.2,115.3]] as const, row=(u:number,q:number)=>R.map(([a,b],k)=>roller(u,.8,a,b,q+k*3)), bay=(a:number,b:number):Hole=>({...walk(a,b,-99,105.45,2.8,'limeTan','limeGrey'),through:true}), P=[[.35,3.25],[3.95,6.7],[7.4,10.25],[10.95,13.35]] as const, N=[[4,1.15,[.45,2.53]],[5,1.15,[.02,1.95]],[6,1.8,[.4,2.75]]] as const;
    return sheet(h,[105.5,108.85,111.8,115.2,117.9],{0:[...X.flatMap(row),...P.map(([a,b])=>bay(a,b))],1:[],
      // The yard: the high half of the extension 6456 covers the first floor from the third light on.
      2:[105.5,108.85,111.8,115.2].flatMap((y,k)=>[1.94,5.34,8.73,12.12,15.52].flatMap((u,i)=>k===0 && i>1 ? [] : [w(u,1.05,y+.95,y+2.2,{frame:'white',grid:[2,1]})])),...Object.fromEntries(N.map(([k,u,[a,b]],i)=>[k,[...row(u,i+5),bay(a,b)]]))},{wall:'white',band:'limeGrey',wide:.01},d=>{ const far=N.map(([k])=>on(d,k)), all=[d,...far];
      belts(d,0,13.74,X,.8,R,B,117.5); far.forEach((e,i)=>belts(e,0,e.f.l,[N[i][1]],.8,R,B,117.5)); forecourt(d,1189920825); for(const q of all) { slab(q,'white',0,q.f.l,117.55,117.75,.4); slab(q,'limeGrey',0,q.f.l,105.38,105.5,.06); }
      // The walk behind the pillars: its floor, ceiling and back wall, shops and doors in it.
      for(const q of all) { post(q,'limeOld',0,q.f.l,105.4,105.6,-3.05,-.02); post(q,'limeTan',0,q.f.l,101.9,105.45,-3.2,-3); } post(d,'white',13.5,13.74,101,105.45,-3.1,-.05); post(far[0],'white',0,.2,101,105.45,-3.1,-.05);
      const Q='graniteDark'; for(const u of [3.6,7.05,10.6]) post(d,Q,u-.35,u+.35,101,105.4,-.5,.04); post(d,Q,0,.35,101,105.4,-.5,.04); post(d,Q,13.35,13.76,101,105.4,-.5,.04); post(far[0],Q,-.02,.45,101,105.4,-.5,.04); post(far[1],Q,1.95,far[1].f.l,101,105.4,-.5,.04); post(far[2],Q,0,.4,101,105.4,-.5,.04); post(far[2],Q,2.75,far[2].f.l,101,105.4,-.5,.04);
      for(const [a,b,n] of [[.2,1.9,2],[3.4,6.6,4],[7.1,9,2],[10.3,13.3,4]] as const) back(d,-3,a,b,102.15,104.75,'glass','dark',n); for(const [a,b] of [[2.1,3.1],[9.2,10.1]]) back(d,-3,a,b,102.15,104.6,'timberDark','dark',1); back(far[0],-3,.9,1.7,102.15,104.6,'timberDark','dark',1); back(far[1],-3,.9,1.7,102.15,104.75,'glass','white',1); back(far[2],-3,1,2.6,102.15,104.75,'glass','dark',2);
      d.kit.material='iron'; d.f.block(3.28,3.37,d.v(105.5),d.v(117.5),.1,.18); }); },
  // 905, nº 108. Flats behind balconies of glass between two cheeks; open ground floor over a terrace, a lawn and a fence of slats.
  1523167518:h=>{ const s=3.75, F=[106.83,109.65,112.5,115.35], H=[108.95,111.8,114.65,117.95], G={pane:'plain',frame:'dark',own:true} as const;
    const left=F.flatMap((y,k)=>[w(5.1,.85,y+.03,H[k],{...G,grid:[2,1]}),w(9.35,2.45,y+.03,H[k],{...G,grid:[4,1],rollerDrop:k===1 || k===2 ? .6 : k===3 ? .95 : 0,rollerFinish:'dark'}),w(15.05,1.72,y+.03,H[k],{...G,grid:[3,1],rollerDrop:k===1 || k===2 ? .6 : k===3 ? .95 : 0,rollerFinish:'dark'})]), right=F.flatMap((y,k)=>[w(18.65,.17,y+.03,H[k],{...G,grid:[1,1]}),w(20.45,1,y+.03,H[k],{...G,grid:[2,1]}),w(23.75,.47,y+.03,H[k],{...G,grid:[1,1]}),w(25.55,.45,y+.03,H[k],{...G,grid:[1,1]})]);
    return sheet(h,[106.2,109.1,111.95,114.8,118.6],{0:shift([...left,open(4.1,17.18,104.1,106.12)],s),2:shift([...right,open(17.22,26.35,104.1,106.12)],17.2),1:[],3:[2,5.5].flatMap(u=>F.map(y=>w(u,.5,y+.9,y+2.1,{frame:'dark',grid:[1,1]}))),12:F.map((y,k)=>w(1.85,1.7,y+.03,H[k],{...G,grid:[2,1]}))},{wall:'limeTan',band:'limeTan',wide:.01},d0=>{ const d=from(d0,s), {kit,f,v,detail}=d;
      // Slabs, cheeks and the rim of the roof.
      forecourt(d0,1523167518);
      const out=1.5, a=3.75, b=26.7; for(const [y0,y1,of] of [[106.15,106.83,'limeGreen'],[109.03,109.65,'white'],[111.87,112.5,'white'],[114.68,115.35,'white']] as const) { kit.material=of; f.slab(a,b,v(y0),v(y1),-.68,out); } kit.material='limeGreen'; f.slab(a,b,v(118.1),v(118.68),-.68,out); for(const [p,q] of [[a,a+.3],[b-.3,b]]) f.slab(p,q,v(106.15),v(118.68),-.68,out);
      for(const y of F) { kit.material='glassClear'; f.slab(a+.3,b-.3,v(y)+.03,v(y)+.9,out-.09,out-.06); kit.material='limeSmoke'; f.slab(a+.3,b-.3,v(y)+.9,v(y)+.93,out-.1,out-.05); }
      F.forEach((y,k)=>{ const t=[109.03,111.87,114.68,118.1][k]; kit.material='white'; for(const [p,q] of [[6.45,6.85],[16.82,17.2]]) f.slab(p,q,v(y),v(t),-.05,.75); kit.material='timberPale'; f.block(11.85,13.28,v(y),v(t),0,.04); if(k===3) { kit.material='white'; f.slab(6.45,17.2,v(117.9),v(118.1),0,out-.15); } });
      // The open ground floor: a broad pier, thin posts, narrow doors at the back.
      post(d,'limeAsh',3.8,26.6,103.9,104.1,-4.4,.05); post(d,'limeOld',3.8,26.6,106.12,106.3,-4.4,.05); post(d,'limeTan',3.8,26.6,104,106.2,-4.6,-4.4); for(const u of [3.78,26.35]) post(d,'limeTan',u,u+.3,104,106.2,-4.5,u>9 ? -.7 : 0); post(d,'limeOld',11.85,13.25,101.4,106.15,-.45,.55); post(d,'limeTan',17.1,17.26,104,106.2,-.76,.02); const e=from(on(d0,2),17.2); for(const u of [19.15,22.45,26]) post(d,'limeSmoke',u-.16,u+.16,104,106.15,-1.6,-1.2); for(const [p,q] of [[6.6,7.3],[8.6,9.3],[14.1,14.8]]) back(d,-4.4,p,q,104.1,105.85,'dark','dark',1); for(const [p,q] of [[18.3,18.95],[20.7,21.35],[23.3,23.95]]) back(e,-3.7,p,q,104.1,105.85,'dark','dark',1);
      // The terrace behind a wall of yellow stone, the lawn down to the fence.
      post(d,'limeAsh',6.65,26.7,101,104.05,0,1.35); post(d,'stoneBuff',6.65,26.7,101,104,1.35,1.55); post(d,'limeOld',6.6,26.75,104,104.1,1.3,1.6); ramp(d,'lawn',6.7,26.6,1.55,103,5.35,101.85,1.2); ramp(d,'limeOld',17.5,26.6,3.9,102.38,5.38,101.9,1.2);
      for(const u of [3.5,6.5]) { const p=(t:number,y:number,x:number)=>{ const [X,Z]=f.point(u+x,t); return v3(X,v(y),Z); }, ring=(t:number,y:number)=>[p(t,100.9,-.1),p(t,100.9,.1),p(t,y,.1),p(t,y,-.1)]; kit.material='white'; kit.loft(ring(1,105.25),ring(5.4,103.95),[true,true]); }
      // The link: a white frame round brown doors, a stair of glass over it.
      const L=on(d0,12); slab(L,'white',0,3.7,105.6,106.5,.9); slab(L,'white',0,.35,101.2,105.6,.9); gate(L,'timberDark',.4,2,101.7,105.5,.02); gate(L,'timberDark',2.05,3.65,101.7,105.5,.02); for(const y of [109.03,111.87,114.68,118.1]) slab(L,'limeOld',0,3.7,y,y+.55,.06);
      kit.material='slateDark'; const step=detail>1 ? .9 : detail ? .36 : .18; for(let u=.1;u<26.6;u+=step) f.slab(u,u+(detail ? step*.55 : .07),v(101),v(103.9),5.5,5.6); for(const y of [101.9,103.6]) f.slab(.1,26.6,v(y),v(y)+.06,5.45,5.5); }); },
  // 4603. The old corner house: buff strips at the ends, a yellow middle with two balconies.
  821063883:h=>{ const F={frame:'white',grid:[2,2]} as const, all=[w(.85,.68,104.15,106.2,{pane:'plain',frame:'ironGreen',grid:[2,1],own:true}),w(3.95,.66,104.25,106.35,SH),leaf(5.4,.66,106.05,'timberHoney'),w(6.8,.56,104.25,106.35,SH),leaf(10.5,.55,106.1,'timberHoney'),w(.85,.6,108.6,110.3,F),w(3.65,.66,107.5,110.45,F),w(7.45,.6,109.1,110.47,F),w(10.5,.6,108.6,110.3,F),w(.85,.6,112.1,113.9,F),w(3.65,.66,111.35,114.2,F),w(7.3,.6,112.9,114.2,F),w(10.5,.6,112.1,113.9,F),...[.85,3.65,7.3,10.5].map(u=>w(u,.6,115.5,116.75,F))];
    return sheet(h,[107.2,111.1,114.7,117],{0:all},{wall:'limeButter',band:'limeOld',wide:.01},d=>{ const {kit,f,v,detail}=d, l=f.l, out=1; forecourt(d,821063883); for(const [a,b] of [[0,1.62],[9.62,l]]) skin(d,'limeSand',a,b,104.4,116.6,all.map(q=>q.y0<0 ? {...q,y0:101} : q),.05); for(const u of [1.6,9.5]) slab(d,'limeSand',u,u+.14,104.4,116.6,.08); slab(d,'limeTan',1.62,4.7,102.2,104.2,.03); slab(d,'limeTan',6.1,9.62,102.2,104.2,.03); slab(d,'limeOld',1.7,9.5,106.62,106.74,.06);
      for(const y of [107.45,111.3]) { kit.material='concrete'; f.block(1.75,9.5,v(y)-.2,v(y),0,out); f.block(2.1,9.15,v(y)-.38,v(y)-.2,0,out*.6); for(const [a,b] of [[1.75,2.9],[4.75,7.65],[9,9.5]]) { kit.material='concrete'; f.block(a,b,v(y),v(y)+.95,out-.12,out); } for(const u of [1.75,9.38]) f.block(u,u+.12,v(y),v(y)+.95,0,out-.1); kit.material='iron'; for(const [a,b] of [[2.9,4.75],[7.65,9]]) for(const t of [.2,.5,.85]) f.block(a,b,v(y)+t,v(y)+t+.05,out-.08,out-.04); }
      if(detail<2) for(const y of [109.1,113]) { slab(d,'limeCream',5.1,6.1,y-.05,y+1.4,.03); slab(d,'limeButter',5.2,6,y+.05,y+1.3,.04); } cornice(d,'limeSand',0,l,116.62,[.1,.2,.32]); gutter(d,0,l,116.98,.45); }); },
  // 323. The hall by the park: white walls, tall lights in frames of red brick, a panel of brick beside the glass of the entrance.
  883534023:h=>{ const T={pane:'plain',frame:'dark',grid:[3,4],own:true} as const, X=[4.75,9.27,13.8];
    return sheet(h,[107.7,108.5],{0:X.map(u=>w(u,.78,102.9,107.3,T)),1:[],2:[w(6,.62,101.4,107.6,{...T,grid:[2,5],y0:-99}),w(8.65,1.3,101.4,107.6,{...T,grid:[4,4],y0:-99})],3:[],4:[w(1.3,.28,103.4,104.26,{frame:'dark',grid:[1,1]})],6:[3,8,13,20,26].map(u=>w(u,.9,103.4,104.7,{frame:'white',grid:[3,1]})),5:[4,9,14].map(u=>w(u,.9,103.4,104.7,{frame:'white',grid:[3,1]})),7:[4,8,15].map(u=>w(u,.9,103.2,104.6,{frame:'white',grid:[3,1]}))},{wall:'white',band:'white',wide:.01},d=>{
      forecourt(d,883534023); for(const u of X) { slab(d,'brickOrange',u-1.05,u-.78,102.3,107.55,.08); slab(d,'brickOrange',u+.78,u+1.05,102.3,107.55,.08); slab(d,'brickOrange',u-1.05,u+1.05,107.3,107.6,.08); slab(d,'brickOrange',u-1.05,u+1.05,102.3,102.9,.08); }
      const e=on(d,2); slab(e,'brickOrange',0,5.3,100.6,108.3,.12); slab(e,'limeSmoke',7.3,10,104.75,105.15,.6); for(const k of [0,1,2,3,4]) { const q=on(d,k); slab(q,'limeGrey',0,q.f.l,108.35,108.55,.08); slab(q,'limeOld',0,q.f.l,100,101.75,.03); } }); },
  // The yards, seen from above only.
  ...Object.fromEntries(([[376491431,'limeAsh',104.05],[1620016423,'limeAsh',105.8],[353021522,'limeAsh',105.85],[724721094,'limeCream',109.1],[1386763774,'limeAsh',104.7],[580854680,'limeAsh',105],[504631342,'limeAsh',104.85],[1435714000,'limeAsh',104.45]] as const).map(([seed,wall,y])=>[seed,plain(wall,y)])),
};
/** Blue corrugated sheets along the plot where houses are gone, the mouth of a path to the steps of the park, a rough wall up to nº 74. */
function hoarding(d:Draw,a:number) { const {kit,f,v,detail}=d, b=47.5; for(const [p,q,of] of [[a,29.9,'limeUltra'],[29.9,b,'frameNavy']] as const) { kit.material=of; f.slab(p,q,v(101),v(103.6),-.12,-.06); if(detail<2) for(let y=101.2;y<103.5;y+=detail ? .6 : .24) f.slab(p,q,v(y),v(y)+.1,-.06,-.02); }
  kit.material='timberWorn'; for(let u=a+4.5;u<b;u+=4.5) f.slab(u,u+.12,v(101),v(103.65),-.2,-.01);
  for(const [p,q] of [[b+.1,49.9],[54.3,56.5]]) { post(d,'concrete',p,q,100.9,101.75,-.15,.05); post(d,'concrete',p===54.3 ? p : q-.15,p===54.3 ? p+.15 : q,100.9,101.75,-6,-.15); } post(d,'stoneOld',56.5,71.3,100.9,103.15,-.25,0); post(d,'limeDark',56.5,71.3,103.15,103.23,-.3,.05); }
function plain(wall:string,y:number) { return (h:House):Front=>{ const r=h.outline!, rows:Record<number,Hole[]>=Object.fromEntries(r.map((_,i)=>[i,[] as Hole[]])), l=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]); rows[0]=[leaf(l/2,.5,Math.min(y-.25,h.floor+2.05),'timber')]; return sheet(h,[y],rows,{wall,band:wall,wide:.01},()=>{}); }; }

export const monteiro669Seeds=Object.keys(fronts).map(Number), monteiro669Roofs=Object.keys(roofs).map(Number);
export const monteiro669House=roofed(roofs), monteiro669=fronted(fronts,roofs);
