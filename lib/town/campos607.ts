import type { CompoundRoof, House, P } from './city.ts';
import { Vector3 } from 'three';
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
const street:Record<number,number>={2038264038:4,1596658768:3};
/** The pale setts of the pavements. */
const SETTS='marble';

/** The corner of 677 is round: a curve that leaves one street along its wall and meets the other, cut where the lights stand. */
const ROUND=672513512;
const turned=(r:readonly P[]):{ring:P[];mid:number}=>{ const a=r[4], b=r[0], dir=(p:P,q:P):P=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]); return [(q[0]-p[0])/l,(q[1]-p[1])/l]; }, u=dir(r[3],a), w=dir(b,r[1]), k=2.5, C:P[]=[a,[a[0]+u[0]*k,a[1]+u[1]*k],[b[0]-w[0]*k,b[1]-w[1]*k],b], n=200,
  along=(t:number,j:0|1)=>C[0][j]*(1-t)**3+3*C[1][j]*t*(1-t)**2+3*C[2][j]*t*t*(1-t)+C[3][j]*t**3, at=(t:number):P=>[along(t,0),along(t,1)], Q=steps(0,1,n).map(at), S=[0]; for(let i=1;i<=n;i++) S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));
  const to=(s:number):P=>Q[S.findIndex(x=>x>=s-1e-9)], c=S[Q.reduce((m,p,i)=>Math.abs(p[1]-(r[5][1]+r[6][1])/2)<Math.abs(Q[m][1]-(r[5][1]+r[6][1])/2) ? i : m,0)], cuts=[...steps(0,c-1.27,4),c-.49,c+.49,...steps(c+1.27,S[n],4)];
  return {ring:[...r.slice(0,4),a,...cuts.slice(1,-1).map(to)],mid:4+5}; };
/** Where the middle light of that corner stands: its wall, and the way to it along the curve. */
const turnOf=(r:readonly P[])=>{ const mid=9; let s=0; for(let k=4;k<mid;k++) s+=Math.hypot(r[k+1][0]-r[k][0],r[k+1][1]-r[k][1]); return {mid,s:s+Math.hypot(r[mid+1][0]-r[mid][0],r[mid+1][1]-r[mid][1])/2}; };
const rounded=(h:House):House=>{ const r=h.outline!; if(r.length!==7) return h; const {ring}=turned(r), n=ring.length, L=h.land; return {...h,outline:ring,...(L && {land:[...L.slice(0,4),...steps(1.3,0,n-5)]}),...(h.open && {open:[3,...ring.map((_,i)=>i).slice(4)]}),...(h.eaves && {eaves:h.eaves.filter(e=>e[0]<4)})}; };

export const campos607House=(h:House):House=>{ const o=settled(h); return h.seed===ROUND && o!==h ? rounded(o) : o; };
const settled=(h:House):House=>{
  const o=roofs[h.seed], r=h.outline, end=ends[h.seed];
  if(!r || h.front || h.lidar?.parts) return h;
  // 3136. Its slopes fit: only the height of the front was told from the yard side.
  if(h.seed===2134637981 && h.lidar?.eaves===111.38 && h.lidar.compound && h.lidar.openingEaves===undefined) return {...h,lidar:{...h.lidar,openingEaves:end}};
  if(h.lidar?.compound) return h;
  if(!o) return end && h.lidar?.planes ? {...h,lidar:{...h.lidar,openingEaves:end,planes:undefined,compound:{slopes:h.lidar.planes,groups:[h.lidar.planes.map((_,i)=>i)]}}} : h;
  if(r.length!==o.n || h.lidar?.eaves!==o.was) return h;
  if(o.kept) return h.lidar?.planes ? {...h,lidar:{...h.lidar,eaves:o.eaves,ridge:o.ridge,...(end && {openingEaves:end}),planes:undefined,compound:{slopes:h.lidar.planes,groups:[h.lidar.planes.map((_,i)=>i)]}}} : h;
  const p=plan(r,0), own=o.ring?.(p), n=r.length;
  const moved=(i:number):P=>{ const a=r[i], b=r[i ? 2 : n-1], d:P=[b[0]-a[0],b[1]-a[1]], t=o.back!/(d[0]*p.n[0]+d[1]*p.n[1]); return [a[0]+d[0]*t,a[1]+d[1]*t]; };
  const ring:P[]=own ? own.ring : o.keep ? o.keep.map(i=>r[i]) : o.back ? r.map((q,i)=>i<2 ? moved(i) : q) : r, from=own?.from ?? o.keep;
  const slopes=o.slopes.map(([y,along,into])=>p.pitch(y,into,along,ring[0]));
  return {...h,...(o.floor && {floor:o.floor}),...(o.floors && {floors:o.floors}),outline:ring,
    ...(from && {beside:undefined,open:undefined,eaves:undefined,land:from.map(k=>h.land?.[k] ?? 0)}),
    lidar:{eaves:o.eaves,ridge:o.ridge,...(end && {openingEaves:end}),compound:{slopes,groups:o.groups ?? [slopes.map((_,i)=>i)],...(o.caps && {caps:o.caps(p)}),...(o.finish && {finish:o.finish})}}};
};

const W={frame:'white'} as const, G={pane:'plain',frame:'white',grid:[2,1]} as const, S={pane:'plain',frame:'slateDark',rollerDrop:.97,rollerFinish:'slateDark',rollerSlit:'dark'} as const, R={pane:'plain',frame:'white',rollerDrop:.95,rollerFinish:'white'} as const;
const LOGGIA={pane:'loggia',frame:'white',own:true} as const, WAY={pane:'dark',recess:3.2,own:true} as const;
/** A wall that turns: the same calls as on a straight one, laid along the points of its plan. */
const bow=(kit:Draw['kit'],P:readonly P[],back:P):Draw['f']=>{
  const S=[0]; for(let i=1;i<P.length;i++) S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const last=P.length-2;
  const N=P.slice(1).map((b,i):P=>{ const a=P[i], l=S[i+1]-S[i], n:P=[(b[1]-a[1])/l,(a[0]-b[0])/l]; return (back[0]-a[0])*n[0]+(back[1]-a[1])*n[1]>0 ? [-n[0],-n[1]] : n; });
  const M=P.map((_,i):P=>{ const a=N[Math.max(0,i-1)], b=N[Math.min(last,i)], x=a[0]+b[0], z=a[1]+b[1], k=2/(x*x+z*z); return [x*k,z*k]; });
  const at=(u:number,d=0):P=>{ let i=0; while(i<last && u>S[i+1]) i++; const t=(u-S[i])/(S[i+1]-S[i]), q=(j:0|1)=>(P[i][j]+M[i][j]*d)*(1-t)+(P[i+1][j]+M[i+1][j]*d)*t; return [q(0),q(1)]; };
  const cuts=(a:number,b:number)=>[a,...S.filter(s=>s>a+.005 && s<b-.005),b], v3=(u:number,d:number,y:number)=>{ const [x,z]=at(u,d); return new Vector3(x,y,z); };
  const block=(a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>{ const c=cuts(a,b), ring=(u:number)=>[v3(u,d0,y0),v3(u,d1,y0),v3(u,d1,y1),v3(u,d0,y1)]; for(let i=1;i<c.length;i++) kit.loft(ring(c[i-1]),ring(c[i]),[i===1,i===c.length-1]); };
  return { ...wallOf(kit,[P[0],P[last+1],back],0), l:S[last+1], block, slab:block, point:at, panel:(a,b,y0,y1,d)=>{ const c=cuts(a,b); for(let i=1;i<c.length;i++) { const [x,z]=at((c[i-1]+c[i])/2,1), [p,q]=at((c[i-1]+c[i])/2); kit.quad(v3(c[i-1],d,y0),v3(c[i],d,y0),v3(c[i],d,y1),v3(c[i-1],d,y1),new Vector3(x-p,0,z-q)); } } };
};
/** What stands on a wall under a line that rises and falls: both edges are given along it. */
const veil=({kit,f,v}:Draw,of:string,us:readonly number[],low:(u:number)=>number,high:(u:number)=>number,d0:number,d1:number)=>{ kit.material=of; const p=(u:number,d:number,y:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,v(y),z); }, ring=(u:number)=>[p(u,d0,low(u)),p(u,d1,low(u)),p(u,d1,high(u)),p(u,d0,high(u))]; for(let i=1;i<us.length;i++) kit.loft(ring(us[i-1]),ring(us[i]),[i===1,i===us.length-1]); };
const steps=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
/** A stone balcony: a slab and plates with a cross in relief between posts. */
const carved=(d:Draw,a:number,b:number,y:number,high:number,out:number)=>{ const {kit,f,v,detail}=d, n=Math.max(2,Math.round((b-a)/.8)), q=(b-a-.1)/n;
  kit.material='limeOld'; f.block(a-.05,b+.05,v(y)-.22,v(y),0,out+.03); f.block(a,b,v(y)+high-.13,v(y)+high,out-.14,out+.02); for(const u of [a,b-.1]) f.block(u,u+.1,v(y),v(y)+high,0,out-.1); for(let i=0;i<=n;i++) f.block(a+i*q,a+i*q+.1,v(y),v(y)+high-.13,out-.13,out);
  kit.material='limeSmoke'; f.block(a+.05,b-.05,v(y),v(y)+high-.13,out-.11,out-.07); if(detail>1) return;
  kit.material='limeOld'; for(let i=0;i<n;i++) { const s=a+i*q+.1, t=a+(i+1)*q, P=(u:number,h:number)=>{ const [x,z]=f.point(u,out-.06); return new Vector3(x,v(y)+h,z); }, [x,z]=f.point((s+t)/2,1), [x0,z0]=f.point((s+t)/2), N=new Vector3(x-x0,0,z-z0); kit.beam(P(s,.02),P(t,high-.15),.08,.07,N); kit.beam(P(s,high-.15),P(t,.02),.08,.07,N); } };
/** The plan of a balcony whose right end is round. */
const nose=(a:number,b:number,out:number,n=7):P[]=>[[a,0],[a+.12,out],...steps(0,1,n).map((t):P=>[b-out+out*Math.sin(t*Math.PI/2),out*Math.cos(t*Math.PI/2)])];
const plate=({kit,f,v}:Draw,of:string,ring:readonly P[],y0:number,y1:number)=>{ kit.material=of; const r=(y:number)=>ring.map(([u,d])=>{ const [x,z]=f.point(u,d); return new Vector3(x,v(y),z); }); kit.loft(r(y0),r(y1),[true,true]); };
/** Setts of a forecourt, laid over the ground from the wall to the pavement: heights over the sea by depth, then along the wall.. The ground is the one the viewer draws, in cells of 14.5 m: it stands up to 0.9 m over the laser. */
export const paved=({kit,f,v}:Draw,us:readonly number[],ds:readonly number[],ys:readonly (readonly number[])[],of=SETTS)=>{ kit.material=of; const up=new Vector3(0,1,0), p=(i:number,j:number)=>{ const [x,z]=f.point(us[j],ds[i]); return new Vector3(x,v(ys[i][j])+.07,z); }; for(let i=1;i<ds.length;i++) for(let j=1;j<us.length;j++) kit.quad(p(i-1,j-1),p(i-1,j),p(i,j),p(i,j-1),up); };
/** Dressed stone round an opening or a pair of them: jambs, a shelf on top, a sill; a boss in the middle. */
const stone=(d:Draw,u:number,half:number,y0:number,y1:number,o:{boss?:boolean;sill?:boolean;mid?:number}={})=>{
  for(const s of [-1,1]) slab(d,'limeOld',u+s*(half+.1)-.1,u+s*(half+.1)+.1,y0,y1,.09); slab(d,'limeOld',u-half-.2,u+half+.2,y1,y1+.22,.09); slab(d,'limeOld',u-half-.38,u+half+.38,y1+.22,y1+.36,.2); for(const s of [-1,1]) slab(d,'limeOld',u+s*(half+.25)-.12,u+s*(half+.25)+.12,y1-.28,y1+.22,.14);
  if(o.mid) slab(d,'limeOld',u-o.mid,u+o.mid,y0,y1,.07); if(o.boss && d.detail<2) { slab(d,'limeOld',u-.22,u+.22,y1+.02,y1+.42,.2); slab(d,'limeOld',u-.12,u+.12,y1+.1,y1+.5,.25); } if(o.sill!==false) slab(d,'limeOld',u-half-.3,u+half+.3,y0-.24,y0,.18);
};
/** A slab with a rail of five pipes, round at its right end. */
const piped=(d:Draw,a:number,b:number,y:number,out:number,under:string)=>{ const {kit,f,v,detail}=d, n=detail>1 ? 3 : 7, line=nose(a+.06,b-.06,out-.08,n); plate(d,'white',nose(a,b,out,n),y-.22,y); plate(d,under,nose(a+.03,b-.03,out-.03,n),y-.26,y-.22);
  kit.material='ironWhite'; const up=new Vector3(0,1,0), P=([u,at]:P,h:number)=>{ const [x,z]=f.point(u,at); return new Vector3(x,v(y)+h,z); }; for(let i=0;i<(detail>1 ? 2 : 5);i++) { const q=.97-i*(detail>1 ? .5 : .19); for(let k=1;k<line.length;k++) kit.beam(P(line[k-1],q),P(line[k],q),.04,.04,up,[true,true]); }
  for(let u=a+.25;u<b-out;u+=1.45) f.block(u,u+.04,v(y),v(y)+.99,out-.1,out-.06); for(const q of [line[line.length-4],line[line.length-1]]) kit.beam(P(q,0),P(q,.99),.04,.04,new Vector3(1,0,0)); };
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
    const all=[...pairs.flatMap(lights),...C.flatMap((c,i)=>[c-1.1,c+1.1].flatMap(u=>[leaf(u,.53,105.43,i ? 'slateDark' : u<c ? 'terracottaBrown' : 'doorMaroon',{own:true}),w(u,.5,107.24,109.05,B),w(u,.5,109.72,112.69,B)]))];
    const mid=turnOf(h.outline!).mid, e=(k:number)=>Math.hypot(h.outline![k+1][0]-h.outline![k][0],h.outline![k+1][1]-h.outline![k][1]), turn=(k:number)=>[[103.07,105.11],[106.55,108.85],[109.67,112.35]].map(([a,b],i)=>k ? w(k<0 ? e(mid-1)-.37 : .37,.27,a,b-(i<2 ? .12 : .25),B) : w(e(mid)/2,.4,a,b,B));
    return sheet(h,[106.31,109.61,114.4],{0:all,...Object.fromEntries(h.outline!.map((_,k)=>[k,[]] as const).filter(([k])=>k>3)),[mid-1]:turn(-1),[mid]:turn(0),[mid+1]:turn(1)},{wall:'white',band:'limeOld',wide:.1},d=>{ const {f,kit,v,side}=d;
      skin(d,'limeRosa',17.65,f.l,102.83,113.5,all); skin(d,'limeSmoke',17.65,f.l,98,102.83,all,.06); skin(d,'limeOld',0,17.65,98,102.64,all,.05);
      for(const u of pairs) for(const [a,b] of [[103.3,105.43],[107.19,109.05],[110.83,112.69]]) stone(d,u,1.25,a,b,{boss:b<111.68,mid:.15});
      for(const c of C) for(const u of [c-1.1,c+1.1]) { stone(d,u,.53,102.22,105.43,{sill:false}); stone(d,u,.5,107.24,109.05); stone(d,u,.5,109.72,112.46,{sill:false}); kit.material='limeOld'; for(const s of [-1,1]) f.block(u+s*.6-.12,u+s*.6+.12,v(109.15),v(109.51),0,.5);
        carved(d,u-.85,u+.85,109.74,.9,.75); }
      // A frieze of painted tiles under the cornice, stone blocks between its fields.
      const at=turnOf(h.outline!), c=bow(kit,[...h.outline!.slice(4),h.outline![0]],h.outline![2]); for(const e of [side(0),c]) { kit.material='azulejoTeal'; e.slab(0,e.l,v(113.53),v(113.91),-.3,.04); kit.material='limeOld'; e.block(0,e.l,v(113.39),v(113.53),0,.12); e.slab(0,e.l,v(113.91),v(114.4),-.3,.32); }
      for(const c of C) for(const u of [c-7.5,c-2.6,c+2.6,c+7.5]) post(d,'limeOld',u-.17,u+.17,113.03,114.08,-.3,.22);
      // The round corner: three lights to a floor under one arch, two balconies, a curved gable over the whole turn.
      const q=at.s, t:Draw={...d,f:c}; for(const [a,b,y] of [[103.07,105.11,104.03],[106.55,108.85,107.77]]) { hood(t,'limeOld',q,1.27,y,1.27,.32,.16); slab(t,'limeOld',q-.17,q+.17,b+.1,b+.72,.26); for(const u of [-1.27,-.5,.5,1.27]) slab(t,'limeOld',q+u-.11,q+u+.11,a,Math.abs(u)>1 ? y+.1 : b-.05,.1); for(const u of [-1.5,1.5]) slab(t,'limeOld',q+u-.3,q+u+.3,y-.14,y+.06,.24); slab(t,'limeOld',q-1.5,q+1.5,a-.25,a,.2); }
      for(const u of [-1.27,-.5,.5,1.27]) slab(t,'limeOld',q+u-.1,q+u+.1,109.67,112.2,.08); carved(t,q-1.65,q+1.65,109.67,.93,.95); carved(t,q-1.3,q+1.3,112.66,.93,.9); for(const u of [-1.05,1.05]) slab(t,'limeOld',q+u-.12,q+u+.12,112.05,112.45,.5);
      const crest=(u:number)=>114.3+3.05*Math.sqrt(Math.max(0,1-((u-q)/(u<q ? q+.25 : c.l-q+.25))**2)), us=steps(0,1,d.detail>1 ? 8 : 24).map(k=>c.l*k); veil(t,'white',us,()=>113.85,crest,-.3,.05); veil(t,'tile',us,crest,u=>crest(u)+.09,-.36,.14);
      pane(kit,c,q,.5,v(114.55),v(115.85),.06); arched(t,'glass',q-.5,q+.5,115.85,.35,.05,.1); hood(t,'limeOld',q,.62,115.75,.55,.24,.18); for(const u of [-.68,.68]) slab(t,'limeOld',q+u-.12,q+u+.12,114.5,115.85,.12);
    }); },
  // 2424, nº 19–21. Tiled and brick below, an open porch on the left; the three upper floors stand out over the pavement.
  1910074629:h=>{ const L=[106.53,109.74,113.3], out=.9; return sheet(h,[...L,117.05],{0:[w(1.45,1.3,-99,106.33,WAY),w(5.75,.92,104.73,105.98,W),w(8.15,.72,104.73,105.98,W),low(6.5,.2,102.87,103.28)]},{wall:'mosaicStraw',band:'limeOld',wide:.05,/** the yard side is lower: no strip of glass over it from afar */ stripTop:114.75},d=>{ const {f,kit,v,detail}=d;
    // Sand-coloured tiles with a small grey-blue figure; from afar the two run into one colour.
    const near=detail===0, tile=near ? 'mosaicStraw' : 'foot', figure=(a:number,b:number,y0:number,y1:number,at:number,free:(u:number,y:number)=>boolean=()=>true)=>{ if(!near) return; kit.material='blueSteel'; const nu=Math.max(1,Math.round((b-a)/.24)), ny=Math.max(1,Math.round((y1-y0)/.24)), p=(u:number,y:number)=>{ const [x,z]=f.point(u,at); return new Vector3(x,v(y),z); }, [x1,z1]=f.point(0,1), [x0,z0]=f.point(0), N=new Vector3(x1-x0,0,z1-z0); for(let i=0;i<nu;i++) for(let j=0;j<ny;j++) { const u=a+(b-a)*(i+.5)/nu, y=y0+(y1-y0)*(j+.5)/ny, k=.095; if(free(u,y)) kit.quad(p(u-k,y),p(u,y-k),p(u+k,y),p(u,y+k),N); } };
    slab(d,'tileLimed',2.95,f.l,99,103.61,.05); kit.material=tile; f.block(0,f.l,v(106.53),v(117),0,out-.03); if(!near) skin(d,tile,2.95,f.l,103.61,106.5,[w(5.75,.92,104.73,105.98,W),w(8.15,.72,104.73,105.98,W)],.02); figure(3,f.l,103.63,106.5,.012,(u,y)=>!(y<106.16 && y>104.56 && (Math.abs(u-5.75)<1.1 || Math.abs(u-8.15)<.9)));
    L.forEach((y,i)=>{ const next=[...L,117.05][i+1]; kit.material='white'; f.block(0,f.l,v(y)-.02,v(y)+1,0,out); f.block(0,f.l,v(next)-.3,v(next)-.02,0,out);
      for(const [a,b] of [[.2,2.4],[3.2,4.6],[4.75,6.2],[7.2,9.75]]) { kit.material='white'; f.block(a,b,v(y)+1,v(next)-.3,0,out-.01); }
      for(const [a,b] of [[2.42,3.18],[6.22,7.18],[9.77,f.l]]) figure(a,b,y+1.02,next-.32,out-.018);
      for(const [u,half] of [[1.3,.85],[5.45,.5],[8.5,1]]) { pane(kit,f,u,half,v(y)+1.08,v(y)+1.85,out); kit.material='limeAsh'; f.block(u-half,u+half,v(y)+1.9,v(next)-.45,out,out+.04); } kit.material='limeAsh'; f.block(3.4,4.5,v(y)+1.1,v(next)-.45,out,out+.03);
      for(const [a,b] of [[.25,2.35],[7.3,9.7]]) { const q:Draw=d; kit.material='timberPale'; for(const t of [.75,1.95]) f.block(a,b,v(y)+t,v(y)+t+.05,out+.2,out+.24); if(detail<2) for(let u=a;u<b;u+=.16) q.f.block(u,u+.02,v(y)+.75,v(y)+2,out+.21,out+.235); for(const u of [a,b-.04]) for(const t of [.75,1.95]) f.block(u,u+.04,v(y)+t,v(y)+t+.04,out-.02,out+.22); } });
    kit.material='limeOld'; f.block(-.1,f.l+.1,v(116.95),v(117.08),0,out+.5); kit.material='tile'; f.block(-.1,f.l+.1,v(117.08),v(117.2),0,out+.45);
  }); },
  // 3136, nº 23–25. White with green edges: a narrow bay with a way to the yard and loggias behind glass, the wide one with round-ended balconies over a base of pale slabs.
  2134637981:h=>{ const base=[w(4.6,.72,102.97,104.46,S),w(7.45,.8,103.53,104.46,S),w(10.6,.72,102.83,104.32,S)], us=[4.5,7.4,10.6];
    return sheet(h,[104.89,107.95,112],{0:[w(1.27,1.1,-99,104.79,{...WAY,recess:4.5}),w(1.27,1.12,105.13,107.64,LOGGIA),w(1.27,1.12,108.36,111.12,LOGGIA),...base,...us.flatMap(u=>[w(u,.7,104.89,107.12,S),w(u,.7,107.95,109.91,S)])]},{wall:'white',band:'white',wide:.06},d=>{ const {f,kit,v}=d;
      skin(d,'limeSand',2.6,f.l,99,104.69,base,.05); for(const y of [105.13,108.36]) { kit.material='white'; f.block(0,2.6,v(y)-.3,v(y),0,.25); kit.material='doorGreen'; f.block(.1,2.5,v(y)-.34,v(y)-.3,-.9,.22); glass(d,.12,2.45,y,.95,.18,'glassFrost'); }
      for(const y of [104.89,107.95]) { for(const [a,b] of [[3.62,3.8],[5.22,6.68],[8.12,9.88],[11.32,11.85]]) slab(d,'mosaicGrey',a,b,y,y+2.2,.04); piped(d,3.55,11.95,y,1.2,'doorGreen'); }
      plate(d,'white',nose(3.6,11.9,1.05,d.detail>1 ? 3 : 7),110.24,110.59); plate(d,'doorGreen',nose(3.63,11.87,1.02,d.detail>1 ? 3 : 7),110.2,110.24); slab(d,'doorGreen',2.65,f.l,111.4,111.83,.1); kit.material='tile'; f.block(2.65,f.l,v(111.83),v(112),0,.4);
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
      for(const [a,b] of [[106.14,106.43],[108.82,109.56],[111.92,112.61]]) slab(d,'limeOlive',0,f.l,a,b,.04); slab(d,'limeOlive',5,f.l,105.74,106.43,.04); slab(d,'limeOlive',5,f.l,99,104.04,.05); for(const [a,b] of [[0,.26],[3.14,3.8],[4.95,5.1]]) slab(d,'limeOlive',a,b,99,104.04,.05);
      for(const y of L) for(const [a,b] of tubs) { kit.material='limeWarm'; f.block(a+.3,b-.3,v(y)-.16,v(y)+.75,.9,1); for(const [p,q,t] of [[a,a+.3,1],[b,b-.3,-1]]) { const ring=(u:number,o:number)=>[[y-.16,0],[y-.16,t*.1],[y+.75,t*.1],[y+.75,0]].map(([h,k])=>{ const [x,z]=f.point(u+k,o); return new Vector3(x,v(h),z); }); kit.material='limeWarm'; kit.loft(ring(p,0),ring(q,1),[true,true]); kit.material='iron'; const end=(u:number,o:number)=>{ const [x,z]=f.point(u+t*.05,o); return new Vector3(x,v(y+1.22),z); }; kit.beam(end(p,0),end(q,.97),.04,.05,new Vector3(0,1,0)); } kit.material='limeWarm'; f.block(a+.25,b-.25,v(y)-.16,v(y),0,.9); rail(d,a+.3,b-.3,y+.75,.95,'iron',.5); }
      if(detail<2) { kit.material='iron'; for(const [u,half] of [[8.1,.9],[12.1,1.12]]) { for(const y of [104.35,105.07,105.74]) f.block(u-half-.05,u+half+.05,v(y),v(y)+.03,.1,.22); for(let i=0;i<=14;i++) f.block(u-half+i*half/7,u-half+i*half/7+.02,v(104.31),v(105.83),.2,.22); } }
      kit.material='stoneOld'; for(let i=0;i<7;i++) f.slab(3.85,4.93,v(102.2),v(103.27)+i*.17,-.35-i*.28,-.07-i*.28); kit.material='timberPale'; f.slab(-.3,f.l+.3,v(115.75),v(115.98),-.3,1.15); kit.material='tile'; f.slab(-.3,f.l+.3,v(115.98),v(116.1),-.3,1.2);
    }); },
  // 3548, nº 33–35. White: one axis of windows on the left that comes a little forward, blue-grey balconies on the right over the entry.
  960032403:h=>{ const left=[[105.08,106.28],[108.08,109.37],[111.14,112.43],[114.12,115.37]].map(([a,b])=>w(2.2,.72,a,b,S)), L=[107.03,109.98,113.08];
    return sheet(h,[...L,116.1],{0:[...left,w(5.95,.75,105.03,106.23,S),raised(w(7.6,.52,104.29,106.19,{pane:'plain',frame:'slateDark',grid:[2,1]}),104.29),...L.map((y,i)=>w(5.95,.78,y,y+[2.15,1.95,1.85][i],S))]},{wall:'white',band:'limeGrey',wide:.08},d=>{ const {f,kit,v}=d;
      skin(d,'white',0,4.2,104.71,116,left.map(o=>({...o,half:o.half+.08,y0:o.y0-.08,y1:o.y1+.08})),.3); slab(d,'limeSand',0,4.2,99,104.38,.32); slab(d,'limeSand',4.2,7,99,104.38,.04); slab(d,'limeSand',8.2,f.l,99,104.38,.04);
      for(const y of L) tub(d,'limeSteel',4.22,f.l-.02,y,.98,1.05); post(d,'white',f.l-.35,f.l,104.8,116,-.3,.3); kit.material='slateDark'; f.slab(-.2,f.l+.3,v(115.9),v(116.1),-.3,.95);
      // East of the house: a low wall of sandstone and plaster, the open way to the yard, then the garden of the next house, planted in two steps behind walls. Heights go by the ground the viewer draws.
      post(d,'stoneBuff',f.l+.02,f.l+2.9,101,105.9,-.32,0); post(d,'white',f.l+.02,f.l+2.9,105.9,106.55,-.28,-.02); { const g:Draw={...d,f:wallOf(kit,[f.point(f.l+.3,0),f.point(f.l+.3,-9.6),f.point(f.l-3,-4)],0)}; veil(g,'white',[0,2.2,9.6],()=>104,u=>u<2.2 ? 106.55+u*.35 : 107.32+(u-2.2)*.06,-.26,0); } rail(d,f.l+1.1,f.l+2.85,106.55,-.15,'iron',.4);
      // The yard is paved up to the wall at its back and the side of the garden.
      paved(d,[f.l,f.l+2.8,f.l+4.8,f.l+7,f.l+10.1],[1,-1,-3,-5,-7,-8.7,-10.4],[[104.81,104.96,105.11,105.43,105.97],[105.02,105.17,105.28,105.61,106.09],[105.23,105.38,105.57,105.96,106.37],[105.44,105.59,105.87,106.27,106.72],[105.65,105.81,106.17,106.57,107.07],[105.83,106.07,106.43,106.83,107.37],[106.01,106.32,106.69,107.09,107.65]]); post(d,'limeDove',f.l,f.l+6.6,104.5,109.1,-10.75,-10.4); post(d,'limeSmoke',f.l,f.l+6.6,109.1,109.2,-10.8,-10.35);
      for(const [a,b,y0,y1] of [[7.1,10.05,106.1,106.6],[10.05,13.35,106.7,107.5],[13.35,16.75,107.3,108.05],[16.75,21,107.85,108.5]]) { post(d,'stoneBuff',f.l+a,f.l+b,101,y0,-.34,0); post(d,'limeSmoke',f.l+a,f.l+b,y0,y1,-.3,-.03); if(a>10) post(d,'lawn',f.l+a,f.l+b,104,y1-.12,-1.1,-.3); }
      for(const [a,b,y] of [[10.05,11.5,108.35],[11.5,13.35,107.95],[13.35,16.75,108.6],[16.75,21,109.05]]) { post(d,'limeSmoke',f.l+a,f.l+b,104,y,-1.4,-1.1); post(d,'lawn',f.l+a+.2,f.l+b,104,Math.min(y,108.6)-.12,-6.5,-1.4); } post(d,'limeSmoke',f.l+10.05,f.l+10.25,104,108.1,-6.7,-1.4); post(d,'limeSmoke',f.l+10.25,f.l+21,104,108.55,-6.7,-6.5);
      post(d,'doorGreen',f.l+7,f.l+7.1,105.3,106.55,-.3,-.05); post(d,'limeSmoke',f.l+7.1,f.l+8.1,106.6,106.8,-.3,-.03);
    }); },
  // 1205, nº 38–42. Two grey houses like mirrored boxes, a tall light in a green frame between them over the common entry; a garage of stone before either.
  252962189:h=>{ const L=[106.3,109.45], K=12.9/12.1; return sheet(h,[...L,112.85],{0:[...[1.77,2.97,9.03,10.18].map(u=>w(u*K,.42,107.65,108.6,R)),w(2.48*K,.45,110,111.42,R),w(9.62*K,.45,110,111.42,R)]},{wall:'limeAsh',band:'limeAsh',wide:.04},d=>{ const {kit,v,detail}=d, f=wide(d.f,K); d={...d,f};
    slab(d,'stoneAnca',0,12.1,99,106.2,.06); for(const [a,b,s,t] of [[.2,4.1,.55,3.55],[8.45,12.15,8.85,11.8]]) { post(d,'stoneAnca',a,b,99,107.35,0,1.6); post(d,'limeOld',a-.03,b+.03,107.35,107.45,0,1.64); gate(d,'white',s,t,a<5 ? 103.3 : 102.6,105.9,1.6); }
    for(const u of [2.48,9.62]) rail(d,u-.5,u+.5,110,.08,'ironWhite',.45);
    // The stair: a surround, nine rows of glass in green bars, the door at the foot.
    slab(d,'limeOld',5.05,6.95,102,109.35,.3); kit.material='glass'; f.panel(5.3,6.7,v(102.7),v(109.1),.32); const n=detail>1 ? 4 : 13; kit.material='white'; for(let i=0;i<=n;i++) { const y=103.2+5.85*i/n; if(i*6>n*2.5 || detail>1) f.block(5.3,6.7,v(y),v(y)+.05,.3,.345); else for(const [a,b] of [[5.3,5.62],[6.38,6.7]]) f.block(a,b,v(y),v(y)+.05,.3,.345); }
    kit.material='doorGreen'; for(const u of [5.25,5.6,6.34,6.69]) f.block(u,u+.06,v(102.7),v(109.1),.3,.37); kit.material='white'; for(const y of [103.2,104.1,105.6]) f.block(5.66,6.34,v(y),v(y)+.08,.33,.39); for(const u of [5.66,6.28]) f.block(u,u+.06,v(102.7),v(105.68),.33,.39); slab(d,'limeOld',4.55,6.9,109.3,109.6,.36);
    paved(d,[-.9,2,4,6,8,10,12,15,18.7],[0,2.8,5,6.2],[[104.05,103.97,103.89,103.71,103.52,103.36,103.2,103.05,103.05],[104.16,103.97,103.82,103.65,103.49,103.35,103.22,103.14,103.17],[104.16,103.94,103.77,103.6,103.45,103.32,103.23,103.17,103.17],[104.16,103.93,103.76,103.58,103.44,103.36,103.28,103.18,103.16]].map(r=>r.map(y=>y+.02)));
    // The court over the stair.
    for(const [a,b] of [[4.47,4.6],[6.56,6.69]]) post(d,'limeAsh',a,b,109.4,112.87,-2.7,-.02); post(d,'limeAsh',4.55,6.65,109.4,112.87,-2.72,-2.58); for(const u of [5.28,5.92]) for(const y of [110.6,111.3]) pane(kit,f,u,.2,v(y),v(y)+.45,-2.58,'limeAsh');
    // The garage on the west and the wall of its yard with a dark gate.
    post(d,'limeButter',12.25,18.7,99,105.5,-6.6,2.9); post(d,'limeOld',12.2,18.75,105.5,105.62,-6.65,2.95); gate(d,'white',14.9,18.1,103,105.1,2.9); post(d,'limeButter',18.7,20.6,99,104.75,2.9,3.15); post(d,'limeButter',24.4,25.1,99,104.95,2.85,3.2); post(d,'panelBrown',20.6,24.4,102.6,104.8,2.98,3.06);
  }); },
  // 1522, nº 44–46. Cream, symmetrical: the door over a few steps, iron balconies between flat pillars on both sides, a garden behind a low wall.
  1467320704:h=>{ const L=[107.05,109.7,112.55], side=[[2.05,.75],[4.6,.78],[14.2,.78],[16.75,.75]] as [number,number][], mid=[[7.9,.63],[11.35,.63]] as [number,number][];
    return sheet(h,[109.6,112.45,116.3],{0:[...side.flatMap(([u,half])=>[w(u,half,107.05,109.25,R),w(u,half,109.7,111.89,R),w(u,half,112.55,114.59,R)]),...mid.flatMap(([u,half])=>[w(u,half,108.05,109.2,R),w(u,half,110.69,111.89,R),w(u,half,113.41,114.59,R)]),raised(leaf(9.62,.72,109.15,'slateDark'),106.6)]},{wall:'limeButter',band:'limeTan',wide:.12},d=>{ const {f,kit,v,detail}=d;
      for(const [u,half] of [...side,...mid]) { pane(kit,f,u,half,v(105.2),v(106.08),.07); if(detail<2) { kit.material='ironWhite'; for(let i=0;i<8;i++) f.block(u-half+i*half/4,u-half+i*half/4+.025,v(105.2),v(106.08),.12,.14); } }
      for(const y of L) for(const [a,b] of [[.05,6.75],[12.55,f.l-.05]]) { kit.material='limeOld'; f.block(a,b,v(y)-.2,v(y),0,1.3); rail(d,a,b,y,1.26,'iron',.98); kit.material='iron'; for(const u of [a,b-.03]) f.block(u,u+.03,v(y)+.93,v(y)+.98,0,1.25); kit.material='white'; for(const [u] of side) if(u>a && u<b) f.block(u-.85,u+.85,v(y)+.03,v(y)+.72,1.18,1.23); }
      for(const u of [.02,6.75,12.25,f.l-.32]) slab(d,'limeDove',u,u+.3,103.7,116.15,.38); slab(d,'limeTan',8.2,11.05,109.35,109.55,1); kit.material='limeOld'; for(let i=0;i<7;i++) f.block(8.7,10.6,v(103.22),v(106.55)-i*.17,.02+i*.26,.28+i*.26); kit.material='limeOld'; f.slab(-.1,f.l+.1,v(116.1),v(116.3),-.3,.4); kit.material='tile'; f.slab(-.1,f.l+.1,v(116.3),v(116.38),-.3,.42);
      for(const [a,b,y] of [[0,4.5,107.3],[4.5,8.9,106.95],[10.5,14.5,106.5],[14.5,18.9,106.1]]) { post(d,'stoneOld',a,b,y-3,y-.12,1.95,2.2); post(d,'limeSmoke',a-.02,b+.02,y-.12,y,1.9,2.25); } for(const u of [8.5,10.45]) post(d,'stoneOld',u,u+.45,103,107.15,1.88,2.28); rail(d,8.95,10.45,105.95,2.1,'ironWhite',1.2);
      rail(d,18.95,21.9,105.2,2.1,'ironWhite',1.25); for(const [a,b,t] of [[1.75,2.3,106.15],[-1.5,1.75,106.05],[-5.5,-1.5,105.7],[-9.5,-5.5,105.35]]) { post(d,'limeSmoke',21.9,22.2,101,t,a,b); post(d,'stoneOld',21.86,22.24,t,t+.1,a,b); }
      // The yard falls to the garage at its back; the setts lie on the ground the map draws.
      paved(d,[18.1,19.3,20.6,21.88],[3.2,1.6,0,-1.5,-3,-4.5,-6,-7.5,-9,-10.5],[[104.61,104.49,104.35,104.21],[104.56,104.44,104.3,104.16],[104.51,104.39,104.25,104.11],[104.1,104.08,104.05,104.02],[103.67,103.65,103.62,103.59],[103.24,103.22,103.19,103.16],[102.81,102.79,102.76,102.73],[102.38,102.36,102.33,102.3],[101.95,101.93,101.9,101.87],[101.52,101.5,101.47,101.44]]); paved(d,[22.2,23.8,25.5],[6.5,4.5,2,0.3,-2,-4.5,-7,-9.5],[[104.4,104.28,104.15],[104.3,104.18,104.05],[104.21,104.07,103.94],[104.16,103.99,103.86],[103.94,103.91,103.74],[103.22,103.19,102.9],[102.51,102.46,101.95],[101.79,101.51,101.01]]);
      // The same wall goes on up the street.
      for(const [a,b,y] of [[-5,0,107.65],[-10,-5,108]]) { post(d,'stoneOld',a,b,y-3.2,y-.12,1.95,2.2); post(d,'limeSmoke',a-.02,b+.02,y-.12,y,1.9,2.25); }
    }); },
  // 3363, nº 18. Two closed bodies faced with long slabs of stone, a deep slit with the door between them, a low white wall along the pavement.
  2038264038:h=>sheet(h,[105.3,107.85],{0:[],1:[],3:[],4:[],5:[],7:[],6:[raised(leaf(.5,.36,104.6,'timberHoney'),102.9),w(.5,.36,105.35,106.8,{pane:'plain',frame:'dark'})]},{wall:'limeFaint',band:'limeFaint',wide:.04},d=>{ const {kit,v,side,detail}=d;
    for(const k of [4,5,7,0,1,3]) { const e=side(k), y0=k===0 ? 103.4 : 105.35; kit.material='stoneAnca'; e.block(0,e.l,v(y0),v(107.6),0,.08); e.slab(0,e.l,v(107.6),v(107.95),-.15,.08); if(detail<2) { kit.material='stoneAncaOld'; for(let y=y0+.42;y<107.8;y+=.42) e.block(0,e.l,v(y),v(y)+.025,.08,.09); } }
    const a=side(4), q:Draw={...d,f:a}; post(q,'limeFaint',-1.2,a.l+.25,98.5,103.6,1,1.2); post(q,'limeFaint',a.l+.28,a.l+1.5,101.25,103.55,1.02,1.18); for(let i=0;i<6;i++) post(q,'limeFaint',a.l+1.53+i*.72,a.l+2.22+i*.72,98.5+(i ? 0 : 2.5),103.55,1.02,1.18); kit.material='slateDark'; if(detail<2) for(const u of [1.515,2.955,4.395]) a.slab(a.l+u-.012,a.l+u+.012,v(101),v(103.55),1.03,1.185);
    walls(d,[[[478,-298.3],102.2],[[473.5,-299.8],102.1],[[469,-301.3],102],[[464.5,-302.8],101.9],[[460,-304.3],101.8],[[455.5,-305.8],101.75],[[451,-307.3],101.7],[[446,-308.9],101.65]],[458,-292],fenced);
    // West of the house the same wall runs on to the corner.
    walls(d,[[[434,-313],101.55],[[430.4,-314.2],101.55],[[426.8,-315.35],101.55],[[423.2,-316.5],101.6],[[419.6,-317.7],101.6],[[416,-318.9],101.6],[[412.4,-320.05],101.6],[[408.8,-321.2],101.6]],[424,-300],fenced);
  },4),
  // 2988, nº 60. The left house of the pair: cream with dark green frames, an open corner on posts, the yard behind a wall of bare concrete.
  678656490:h=>{ const D={pane:'plain',frame:'doorGreen',grid:[2,1]} as const; return sheet(h,[114.85,118.5],{0:[w(1.5,1.35,-99,114.5,{...LOGGIA}),w(1.5,1.35,115,117.7,LOGGIA),w(4.3,.8,112.35,114.4,D),w(7.15,.7,113.15,114.35,D),w(4.3,.8,116.05,117.35,{...D,rollerDrop:.75,rollerFinish:'doorGreen'}),w(7.15,.68,116,117.1,{...D,rollerDrop:.7,rollerFinish:'doorGreen'})]},{wall:'limeCream',band:'limeCream',wide:.05},d=>{ const {f,kit,v}=d;
    for(const u of [.12,2.7]) for(const [a,b] of [[111,114.45],[115,118.2]]) post(d,'doorGreen',u,u+.2,a,b,.02,.24); tub(d,'limeCream',0,3,114.85,.55,.9,.4); kit.material='tile'; for(let i=0;i<4;i++) f.block(6.2,f.l,v(114.75)+i*.11,v(114.86)+i*.11,0,.85-i*.2); slab(d,'white',6.2,f.l,114.6,114.75,.9); kit.material='white'; f.slab(-.4,f.l,v(118.25),v(118.52),-.3,.95);
    for(const [a,b] of [[3.1,9]]) { post(d,'concrete',a,b,109,112.4,3.65,3.9); rail(d,a,b,112.4,3.78,'doorGreen',.35); } for(const u of [-.1,2.6]) post(d,'concrete',u,u+.5,109,112.75,3.6,3.95); rail(d,.4,2.6,111.25,3.78,'doorGreen',1.15); // The side of the plot over the ramp of the next yard, and the gate of that ramp.
    post(d,'concrete',-.1,.1,108,112.3,-7,3.6); rail({...d,f:wallOf(kit,[f.point(0,3.6),f.point(0,-7),f.point(5,-2)],0)},0,10.6,112.3,-.1,'doorGreen',.55); paved(d,[-5.5,-1,2,5,9],[.02,2,4.4],[[111.45,111.56,111.52,111.38,111.22],[111.62,111.66,111.6,111.48,111.36],[111.74,111.74,111.68,111.61,111.51]]); post(d,'dark',6.15,6.5,118.8,120.1,-2.4,-2.05); post(d,'dark',6.05,6.6,120.1,120.22,-2.5,-1.95); for(const u of [-3.2,-5.6]) post(d,'limeSmoke',u,u+.45,109,112.9,3.5,3.95); rail(d,-5.15,-3.2,111.5,3.75,'doorGreen',1.2); post(d,'stoneOld',-12,-5.6,109,112.75,3.6,3.9);
  }); },
  // 2200, nº 58. The right house: a grey foot, the wide part comes forward; an open shelter for the car under a roof of its own.
  262501925:h=>{ const rows=[w(1.35,.78,113.15,114.3,G),w(1.35,.78,116,117.1,G),w(5.85,.92,113.2,114.4,G),w(5.85,.92,116.1,117.25,G)], wide=rows.map(o=>({...o,half:o.half+.12,y0:o.y0-.12,y1:o.y1+.12}));
    return sheet(h,[114.85,118.5],{0:[...rows,w(10.25,1.5,-99,114.3,{...WAY,recess:4.5})]},{wall:'limeFaint',band:'limeOld',wide:.12},d=>{ const {f,kit,v}=d;
      skin(d,'limeFaint',2.85,8.35,114.9,118.3,wide,.35); skin(d,'limeSmoke',2.85,8.35,109,114.9,wide,.35); kit.material='tile'; for(let i=0;i<4;i++) f.block(0,2.85,v(114.75)+i*.11,v(114.86)+i*.11,0,.85-i*.2); slab(d,'white',0,2.85,114.6,114.75,.9); kit.material='white'; f.slab(0,8.5,v(118.25),v(118.52),-.3,.95); { const k=(d0:number,y0:number,d1:number,y1:number,t:number)=>(u:number)=>([[d0,y0],[d1,y1],[d1,y1+t],[d0,y0+t]] as const).map(([at,y])=>{ const [x,z]=f.point(u,at); return new Vector3(x,v(y),z); }), A=k(-.3,114.82,1,114.26,.14), B=k(-.3,114.96,1.05,114.38,.1); kit.loft(A(8.35),A(f.l+.1),[true,true]); kit.material='tile'; kit.loft(B(8.33),B(f.l+.14),[true,true]); kit.material='white'; f.block(8.33,f.l+.14,v(114.22),v(114.4),1,1.09); }
      // The gable of the high part over the shelter: plaster, a small light, a white board along the slope.
      { const top=(at:number)=>Math.min(118.49+.44*at,121.65-.37*(at-7.19)), face=(A:P,B:P,foot:(at:number)=>number)=>{ const g:Draw={...d,f:wallOf(kit,[f.point(A[0],-A[1]),f.point(B[0],-B[1]),f.point(0,-8)],0)}, at=(u:number)=>A[1]+(B[1]-A[1])*u/g.f.l, us=steps(0,g.f.l,d.detail>1 ? 2 : Math.max(2,Math.round(g.f.l))); veil(g,'limeCream',us,u=>foot(at(u)),u=>top(at(u))-.02,-.14,.1); veil(g,'white',us,u=>top(at(u))-.24,u=>top(at(u))+.05,.1,.22); return g; };
        const low=(at:number)=>Math.min(114.4+.42*at,117.9-.45*(at-8.3)); face([9.1,-.5],[9.1,0],()=>118.05); const g=face([9.1,0],[9.1,2.5],low); pane(kit,g.f,1.15,.27,v(116.35),v(117.15),.12); face([9.2,2.42],[11,2.42],low); face([11,2.42],[10.8,14.7],low); }
      // The chimney where the two houses meet.
      post(d,'limeCream',.5,1.25,117.5,120.75,-2.45,-1.7); post(d,'limeOld',.42,1.33,120.75,120.87,-2.53,-1.62); for(const u of [.5,1.13]) post(d,'limeCream',u,u+.12,120.87,121.02,-2.45,-1.7); post(d,'limeOld',.42,1.33,121.02,121.1,-2.53,-1.62);
      paved(d,[0,2,4,6,8,10,12.3],[.02,2,4.4],[[111.23,111.16,111.13,111.13,111.1,111.15,111.21],[111.38,111.34,111.29,111.29,111.32,111.39,111.4],[111.53,111.49,111.48,111.48,111.47,111.46,111.44]]);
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
    // The broad chimney behind the parapet stands on the line of the next house; the drive is paved.
    post(d,'concrete',f.l+.35,f.l+1.05,118.4,121.05,-4.1,-1.2); post(d,'limeSmoke',f.l+.3,f.l+1.1,121.05,121.15,-4.15,-1.15); paved(d,[-3.8,-2,0],[3.15,0,-3,-5.45],[[111.39,111.38,111.35],[111.18,111.23,111.29],[110.76,110.79,110.79],[110.45,110.45,110.43]]);
    // The low garage that joins it to nº 58.
    post(d,'limeFaint',-3.4,0,109,114.95,-8,-5.5); post(d,'limeOld',-3.5,0,114.95,115.3,-8.1,-4.7); gate(d,'white',-3.1,-.3,111.9,114.5,-5.48);
  }),
  // 1948, nº 54. Black, four floors behind balconies of glass over the whole width; the top one is narrower.
  1759540163:h=>{ const L=[114.45,117.15,119.8], K={pane:'plain',frame:'dark'} as const, K0={...K,rollerDrop:.97,rollerFinish:'slateDark',rollerSlit:'dark'} as const;
    return sheet(h,[...L,122.7],{0:[w(2.75,.7,111.85,113.5,K0),w(5.7,.68,111.85,113.5,K0),leaf(7.85,.6,113.7,'dark'),leaf(10.7,1.5,113.7,'dark'),...L.slice(0,2).flatMap((y,i)=>[w(1.15,.75,y,y+2.15,K),w(4.2,.75,y,y+2.15,i ? K : K0),w(8.3,.8,y,y+2.15,K),w(11.2,.85,y,y+2.15,i ? K : K0)]),w(5.2,1,L[2],L[2]+2.25,K),w(10,1.3,L[2],L[2]+2.25,K)]},{wall:'dark',band:'dark',wide:.04,/** one end is lower than the rest: no strip of glass in the air over it from afar */ stripTop:116.75},d=>{ const {f,kit,v,detail}=d;
      if(detail<2) { kit.material='iron'; for(const y of [111.4,...L]) for(let u=.15;u<f.l;u+=.3) if(![[2.05,3.45],[5,6.4],[7.2,8.5],[9.1,12.3],[.35,1.95],[3.4,5],[7.4,9.15],[10.3,12.1]].some(([a,b])=>u>a-.1 && u<b+.06) && (y<119 || u>3.2)) f.block(u,u+.04,v(y),v(y)+2.2,0,.03); }
      for(const y of L) { kit.material='plasterDark'; f.block(-.05,f.l,v(y)-.38,v(y),0,1.6); glass(d,.05,f.l-.05,y,1,1.55); for(const u of [.05,f.l-.07]) { kit.material='glass'; f.block(u,u+.02,v(y)+.06,v(y)+1,0,1.5); } kit.material='dark'; if(y<119) f.block(6.3,6.5,v(y),v(y)+2.3,0,1.5); }
      kit.material='plasterDark'; f.slab(3.2,f.l,v(122.4),v(122.75),-.3,1.6); kit.material='dark'; f.slab(-.1,8.6,v(109.5),v(112.25),1.8,2.6); f.slab(f.l-.7,f.l+.5,v(109.5),v(112.6),1.9,2.9); f.slab(f.l-.6,f.l+.4,v(109.5),v(111.9),2.9,3.7); gate(d,'dark',9.2,12.2,109.3,113.7,.01); post(d,'dark',7.25,8.45,109.3,111.3,-.05,.02);
      paved(d,[-.3,2,4,6,8,10,13.2],[.02,2,4.6],[[111,110.84,110.68,110.48,110.29,110.12,109.9],[111.01,110.85,110.7,110.54,110.38,110.23,110.04],[111.01,110.87,110.75,110.64,110.52,110.41,110.24]]);
    }); },
  // 8193. The garage at the end of the yard of 1522: plain walls, a white door to the street.
  1596658768:h=>sheet(h,[105],{0:[],1:[],2:[],3:[]},{wall:'limeDove',band:'limeDove',wide:.04},d=>{ const q:Draw={...d,f:d.side(3)}; gate(q,'white',.3,q.f.l-.3,101.4,103.9,.01); for(const k of [0,1,2,3]) { const e=d.side(k); d.kit.material='limeSmoke'; e.slab(-.06,e.l+.06,d.v(104.85),d.v(105.02),-.2,.08); } },3),
};
export const campos607Roofs=Object.keys(roofs).map(Number), campos607Seeds=Object.keys(fronts).map(Number);

export const campos607=(h:House,look:Look):Look=>{
  const front=fronts[h.seed];
  // The fronts are measured to the roofs of this survey: without them a later survey has come first.
  if(!front || h.front || !h.outline || !h.lidar?.compound) return look;
  const all=dress(h,look,front(h)), k=street[h.seed] ?? 0;
  return {...all,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{
    let row=all.holes(s,i,l);
    // 2200: the low garage of the brick house stands against its side, no guessed window there.
    if(h.seed===262501925 && s.edge===1 && !i) row=row.filter(o=>Math.abs(o.u+1.8)>.5);
    return i || s.edge===undefined || (k && s.edge!==k) ? row : row.map(o=>o.pane==='door' || o.y0>=.31 ? o : o.y0<-20 ? {...o,y0:.06} : o.y1>.7 ? {...o,y0:.31} : o); }};
};
