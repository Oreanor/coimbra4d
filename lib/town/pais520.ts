import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { box, planes } from './manuel512.ts';
import { onFloor } from './sameFloor.ts';

// Rua Mário Pais and Rua Simões de Castro, 2026: the three fronts ticket 479 left, and the roofs of the block off the laser of 2024.
// Fronts off the Street View of June and September 2026, each frame laid flat on its wall.
// See dossiers/today/rua-mario-pais, ticket 520. Metres along a wall from its left end, heights over the floor of the storey.
type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const glass=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{pane:'plain',...more});
const door=(u:number,half:number,y1:number,more:Partial<Hole>={}):Hole=>d(u,half,y1,{glazed:true,colour:'white',...more});
const pane=(u:number,half:number,y0:number,y1:number,grid:[number,number]):Hole=>w(u,half,y0,y1,{grid});

/** A point of a wall: so far along it, so high, so far out. */
const spot=(f:Wall,u:number,y:number,out:number)=>{ const [ax,az]=f.point(0), [bx,bz]=f.point(1), [ox,oz]=f.point(0,1); return new Vector3(ax+(bx-ax)*u+(ox-ax)*out,y,az+(bz-az)*u+(oz-az)*out); };
/** A bay of 1508: a flat box over the shop, its window between two slits, a stepped parapet over it. */
const bay=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,top:number,win:readonly [number,number,number,number],slits:readonly number[])=>{
  const [a,b,y0,y1]=win, out=.32;
  kit.material='white';
  const cuts=[...slits.map(u=>[u-.14,u+.14] as const),[a,b] as const].sort((p,q)=>p[0]-q[0]);
  f.block(u0,u1,at-1.35,at+y0,0,out); f.block(u0,u1,at+y1,at+3.4,0,out); f.slab(u0,u1,at+3.4,top-.12,-.25,out);
  let u=u0; for(const [p,q] of cuts) { f.block(u,p,at+y0,at+y1,0,out); u=q; } f.block(u,u1,at+y0,at+y1,0,out);
  f.slab(u0-.12,u1+.12,top-.3,top-.12,-.25,out+.14); f.slab(u0,u1,top-.12,top+.5,-.25,out); f.slab(u0+.45,u1-.45,top+.5,top+.62,-.25,out);
};
/** A slab of the 1940s on corbels, its front bevelled at both ends, an iron rail over a low wall. */
const tray=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,detail:number)=>{
  const at3=(u:number,y:number,o:number)=>spot(f,u,y,o), out=.95, c=.55;
  kit.material='limeSmoke';
  const line:[number,number][]=[[u0,.02],[u0+.02,.35],[u0+c,out],[u1-c,out],[u1-.02,.35],[u1,.02]];
  for(let i=1;i<line.length;i++) { const [a,p]=line[i-1],[b,q]=line[i]; kit.quad(at3(a,at-.25,p),at3(b,at-.25,q),at3(b,at+.6,q),at3(a,at+.6,p)); kit.quad(at3(b,at-.25,q*.88),at3(a,at-.25,p*.88),at3(a,at+.6,p*.88),at3(b,at+.6,q*.88)); }
  f.block(u0+c,u1-c,at-.25,at,0,out-.06); f.block(u0+.05,u0+c,at-.25,at,0,.4); f.block(u1-c,u1-.05,at-.25,at,0,.4);
  const n=4; for(let i=0;i<n;i++) { const u=u0+c+.1+(u1-u0-2*c-.2)*i/(n-1); f.block(u-.15,u+.15,at-.5,at-.25,0,.75); f.block(u-.15,u+.15,at-.7,at-.5,0,.4); }
  kit.material='doorGreen'; f.block(u0+c,u1-c,at+.92,at+.97,out-.1,out-.05);
  if(!detail) for(let i=0;i<=4;i++) { const u=u0+c+(u1-u0-2*c)*i/4; f.block(u-.02,u+.02,at+.6,at+.95,out-.1,out-.06); }
};

const fronts=new Map<number,Front>([
  // 1508, nº 6-8. White, of the 1940s: two boxes over the shops, a balcony with an upright blade between them, a rounded corner.
  [1027827263,{floors:[5.05,3.9],
    rows:{
      0:[[glass(3.35,1.55,.35,3.45,{grid:[2,1]}),door(7,.9,3.1,{colour:'iron'}),door(9.05,.85,3.1,{colour:'iron'}),glass(12.75,1.5,.05,3.2,{grid:[4,1]}),door(16.5,.55,3.1,{colour:'white'})],
        [pane(2.2,.14,.95,2.65,[1,4]),pane(3.3,.68,.95,2.65,[3,5]),pane(4.38,.14,.95,2.65,[1,4]),pane(6.8,.6,.05,2.25,[3,5]),pane(8.9,.65,.05,2.25,[3,5]),
          pane(11.75,.14,.95,2.65,[1,4]),pane(12.83,.62,.95,2.65,[3,5]),pane(13.9,.14,.95,2.65,[1,4]),pane(16.5,.48,.65,2.15,[3,4])]],
      3:[[boards(.7,.5,3.1,'limeSmoke'),door(3,.85,3.2,{colour:'iron'}),glass(7,1.8,.05,3.55,{grid:[2,1]})],
        [pane(3.02,.85,.95,2.7,[4,5]),pane(5.82,.14,.95,2.7,[1,4]),pane(7.1,.68,.95,2.7,[3,5]),pane(8.5,.14,.95,2.7,[1,4])]],
      4:[[],[]]},
    look:{wall:'white',band:'white',wide:.03},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), g=side(3), c=side(4), at=levels[1], top=at+4.3;
      bay(kit,f,1.5,5.15,at,top,[2.6,4,.93,2.67],[2.2,4.38]); bay(kit,f,11,14.95,at,top,[12.19,13.47,.93,2.67],[11.75,13.9]);
      bay(kit,g,5,g.l,at,top,[6.4,7.8,.93,2.72],[5.82,8.5]);
      kit.material='white';
      for(const [q,a,b] of [[f,5.15,11],[f,14.95,f.l],[g,0,5]] as const) { q.slab(a,b,at+3.6,at+4,-.25,.03); q.block(a,b,at+3.75,at+3.9,0,.14); }
      // the balcony between the boxes, the blade over it
      f.block(5.4,10.75,at-.3,at+.18,0,.85); f.slab(7.72,8.02,at+.2,at+5,-.25,.3);
      f.block(5.9,9.95,y+3.2,y+3.6,0,.35); f.block(11,14.95,y+3.3,y+3.65,0,.3); f.block(15.8,17.2,y+3.3,y+3.65,0,.3); f.block(.1,1.3,y+3.2,y+3.5,0,.05);
      kit.material='limeSmoke'; for(const h of [.42,.78]) f.block(5.45,10.7,at+h,at+h+.04,.76,.8);
      if(!detail) for(let u=5.45;u<10.75;u+=1.3) f.block(u,u+.04,at+.18,at+.8,.76,.8);
      // the corner bulges between the two walls: a quarter of a drum on the chord of the plot
      const n=detail===2 ? 4 : 8, r=c.l/2/Math.sin(Math.PI/4), q=(k:number,more=0):[number,number]=>{ const t=-Math.PI/4+Math.PI/2*k/n; return [c.l/2+(r+more)*Math.sin(t),(r+more)*Math.cos(t)-r*Math.cos(Math.PI/4)]; };
      const skin=(a:number,b:number,y0:number,y1:number,more=0)=>{ for(let k=a;k<b;k++) { const [u,o]=q(k,more),[v,p]=q(k+1,more); kit.quad(spot(c,u,y0,o),spot(c,v,y0,p),spot(c,v,y1,p),spot(c,u,y1,o)); } };
      const lid=(y0:number,more:number,up:boolean)=>{ const mid=spot(c,c.l/2,y0,-.1); for(let k=0;k<n;k++) { const [u,o]=q(k,more),[v,p]=q(k+1,more); if(up) kit.tri(spot(c,u,y0,o),spot(c,v,y0,p),mid); else kit.tri(spot(c,v,y0,p),spot(c,u,y0,o),mid); } };
      const e=n/8, foot=Math.min(y,y-.6);
      kit.material='white';
      skin(0,2*e,foot,at+4.4); skin(6*e,n,foot,at+4.4); skin(2*e,6*e,foot,y+.15); skin(2*e,6*e,y+3.2,at+.05); skin(2*e,3*e || 1,at+.05,at+2.4); skin(5*e,6*e,at+.05,at+2.4); skin(2*e,6*e,at+2.4,at+4.4);
      lid(at+4.4,0,true); skin(0,n,at+3.75,at+3.9,.12); lid(at+3.9,.12,true); lid(at+3.75,.12,false);
      skin(0,n,at-.25,at+.18,.75); lid(at+.18,.75,true); lid(at-.25,.75,false);
      kit.material='glass'; skin(2*e,6*e,y+.15,y+3.2,-.06); skin(3*e,5*e,at+.05,at+2.4,-.06);
      kit.material='limeSmoke'; skin(0,n,at+.8,at+.85,.7); skin(0,n,at+.46,at+.5,.7);
    }}],
  // 3389, nº 4. Grey, on a rusticated white foot: a bay of balconies, an axis with blue tiles between the windows, brackets under the rest.
  [436582825,{floors:[1.65,3.2,3.5,3.7],
    rows:{0:[[1.4,4.9,8.7].map(u=>glass(u,.42,.35,.95,{grid:[2,1]})),
      [roll(2.1,.45,.4,2.2,0,{grid:[2,2]}),pane(5.9,.76,.4,2.3,[3,2]),pane(8.75,.53,.4,2.2,[2,2]),pane(10.6,.38,.4,2.2,[2,2])],
      [pane(2.1,.4,.45,2.05,[2,2]),pane(5.9,.8,.05,2.2,[3,2]),pane(8.75,.53,.4,2.05,[2,2]),pane(10.6,.38,.45,2.05,[2,2])],
      [pane(2.1,.4,.6,2.15,[2,2]),pane(5.9,.8,.05,2.25,[3,2]),pane(8.75,.53,.6,2.2,[2,2]),pane(10.6,.38,.6,2.15,[2,2])]]},
    look:{wall:'limeSmoke',band:'limeGrey',wide:.05},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='white'; f.block(0,f.l,y+1.15,y+1.32,0,.14); f.block(0,f.l,y+1.75,y+1.95,0,.16);
      if(!detail) for(let u=.12;u<f.l-.3;u+=.56) f.block(u,u+.38,y+1.42,y+1.66,0,.07);
      for(const i of [2,3]) tray(kit,f,4.3,7.5,levels[i],detail);
      // tiles between the windows of one axis, a sill over and under them
      for(const [a,b] of [[levels[2]-.35,levels[2]+.15],[levels[2]+2.35,levels[3]+.4]]) {
        kit.material='azulejo'; f.block(8.32,9.18,a,b,0,.03);
        kit.material='wine'; for(const v of [a,b-.04]) f.block(8.3,9.2,v,v+.04,.02,.04); for(const u of [8.3,9.16]) f.block(u,u+.04,a,b,.02,.04);
      }
      kit.material='limeAsh'; for(const i of [2,3]) for(const [u,half] of [[2.1,.55],[8.75,.68],[10.6,.52]]) f.block(u-half,u+half,levels[i]+(i===2 ? .3 : .45),levels[i]+(i===2 ? .4 : .55),0,.1);
      if(!detail) for(const i of [2,3]) for(const u of [2.1,10.6]) for(const k of [-.28,0,.28]) f.block(u+k-.07,u+k+.07,levels[i]-.02,levels[i]+.16,0,.06);
      kit.material='limeDark'; for(const [u,half] of [[2.1,.75],[8.75,.85],[10.6,.7]]) f.block(u-half,u+half,levels[2]-.62,levels[2]-.45,0,.2);
      kit.material='limeSmoke'; f.block(7.75,9.75,levels[3]+2.75,levels[3]+3.1,0,.5); f.block(4.1,7.6,levels[3]+2.75,levels[3]+3.1,0,.75);
      kit.material='limeGrey'; f.block(f.l-.2,f.l-.08,levels[1]+.3,levels[3]+3.4,0,.12);
    }}],
  // 1810, nº 9-13. Rose over a stone foot, quoins at the ends and between the last two axes, a skirt of tiles under the top storey.
  [1052815772,{floors:[4.2,3.3,3.6,3.5],
    rows:{
      0:[[d(2.45,.62,2.7,{colour:'iron'}),glass(5.4,1.02,.05,3.15,{grid:[1,2]}),glass(8.6,1,.2,3.15,{grid:[2,2]}),glass(12.05,1.22,.7,3.15,{grid:[2,2]})],
        [[2.2,0],[5.45,.45],[8.6,.4]].map(([u,k])=>roll(u,.57,.78,2.2,k)).concat([roll(12,.55,.05,2.2,.9)]),
        [[2.2,.5],[5.45,0],[8.6,0],[12,.95]].map(([u,k])=>roll(u,.57,.78,2.12,k)),
        [[2.2,0],[5.45,0],[8.6,.5],[12,.95]].map(([u,k])=>roll(u,.57,.4,1.72,k))],
      1:[[2.4,6.6,10.8,14.6].map(u=>glass(u,1,.7,3.15,{grid:[2,2]})),
        [2.4,6.6,10.8,14.6].map((u,i)=>roll(u,.57,i<2 ? .05 : .78,2.2,i%2 ? .5 : 0)),
        [2.4,6.6,10.8,14.6].map((u,i)=>roll(u,.57,.78,2.12,i%2 ? .3 : .95)),[2.4,6.6,10.8,14.6].map((u,i)=>roll(u,.57,.4,1.72,i%2 ? .5 : .2))]},
    look:{wall:'rose',low:'stone',band:'stone',wide:.16},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), g=side(1);
      kit.material='stone';
      for(const q of [f,g]) { q.block(0,q.l,levels[1]-.18,levels[1]+.05,0,.2); q.block(0,q.l,levels[1]-.95,levels[1]-.85,0,.08); q.block(0,q.l,levels[3]-.62,levels[3]-.42,0,.22); q.block(0,q.l,levels[3]+2.75,levels[3]+3.1,0,.25); }
      for(const [q,at] of [[f,[.05,10.05,f.l-.8]],[g,[.05,4.1]]] as const) for(const u of at) for(const [a,b] of [[levels[1]+.05,levels[3]-.62],[levels[3]+.1,levels[3]+2.75]])
        if(detail) q.block(u,u+.75,a,b,0,.06); else { const n=Math.round((b-a)/.48), h=(b-a)/n; for(let i=0;i<n;i++) q.block(u,u+.75,a+i*h+.015,a+(i+1)*h-.015,0,.07); }
      // scrolls over the windows of the first floor
      if(!detail) for(const [q,us] of [[f,[2.2,5.45,8.6,12]],[g,[2.4,6.6,10.8,14.6]]] as const) for(const u of us) { q.block(u-.5,u+.5,levels[1]+2.36,levels[1]+2.44,0,.12); q.block(u-.3,u+.3,levels[1]+2.44,levels[1]+2.54,0,.1); q.block(u-.12,u+.12,levels[1]+2.54,levels[1]+2.68,0,.14); }
      // balconies of turned stone at the corner
      for(const [q,a,b] of [[f,10.75,13.55],[g,1.05,3.75],[g,5.25,7.95]] as const) {
        const at=levels[1]; kit.material='stoneOld'; q.block(a,b,at-.12,at+.05,0,.8); for(const u of [a+.3,b-.6]) q.block(u,u+.3,at-.5,at-.12,0,.55);
        q.block(a,b,at+.05,at+.16,.62,.8); q.block(a,b,at+.72,at+.86,.6,.82); for(const u of [a,b-.22]) { q.block(u,u+.22,at+.05,at+.86,.58,.82); q.block(u,u+.18,at+.72,at+.86,0,.6); q.block(u+.03,u+.15,at+.05,at+.72,0,.6); }
        if(!detail) for(let u=a+.42;u<b-.3;u+=.27) { q.block(u-.05,u+.05,at+.16,at+.72,.66,.76); q.block(u-.08,u+.08,at+.28,at+.46,.63,.79); }
      }
      // the skirt of tiles at the foot of the top storey
      kit.material='tile';
      for(const q of [f,g]) { const lo=levels[3]-.42, hi=levels[3]-.02; kit.quad(spot(q,-.45,lo,.6),spot(q,q.l+.45,lo,.6),spot(q,q.l,hi,.01),spot(q,0,hi,.01)); q.block(-.4,q.l+.4,lo-.07,lo,0,.6); }
    }}],
]);

type Roof={ was:number; floors?:number; eaves:number; ridge:number; slopes:readonly (readonly [number,number,number])[]; groups:number[][]; finish?:CompoundRoof['finish'];
  chimneys?:readonly (readonly [number,number,number])[] };
// Planes over the plots, metres along the first wall and in from it: rise along, rise inwards, height at the first corner.
const roofs=new Map<number,Roof>([
  [1027827263,{was:20.87,eaves:29.75,ridge:32.6,slopes:[[0,.45,29.75],[0,-.45,35.2],[.35,0,30.5],[-.45,0,37.5]],groups:[[0,1,2,3]],chimneys:[[8.5,7.6,33.4]]}],
  [436582825,{was:20.95,floors:4,eaves:32.45,ridge:34.8,slopes:[[0,.44,32.45],[0,-.52,37.85],[.9,0,32.5]],groups:[[0,1,2]],chimneys:[[4.3,1.6,35.6],[11,3.5,35.7]]}],
  [1052815772,{was:20.86,eaves:35.3,ridge:37.9,slopes:[[0,.55,35.35],[0,-.55,40.35],[-.52,0,42.35],[.52,0,33.15],[0,-.5,43.35]],groups:[[0,1,2],[0,2,3,4]],chimneys:[[5,15.4,37.9],[8.5,16.3,39.6]]}],
  [1347095996,{was:20.2,eaves:24,ridge:26.95,slopes:[[0,0,26.95],[30,0,-60],[0,0,24]],groups:[[0,1],[2]],finish:'gravel'}],
  [1571571573,{was:20.96,eaves:28.7,ridge:28.8,slopes:[[0,0,28.68]],groups:[[0]],finish:'white'}],
  [987838854,{was:20.82,floors:2,eaves:27.8,ridge:28.2,slopes:[[0,0,28]],groups:[[0]],finish:'gravel'}],
  [1982755016,{was:20.93,eaves:36.65,ridge:37.9,slopes:[[0,.3,36.7],[0,-.32,39.15],[0,-30,315],[0,0,34]],groups:[[0,1,2],[3]]}],
  [1973644977,{was:20.89,eaves:34.2,ridge:35.95,slopes:[[0,.4,34.2],[0,-.42,37.55],[.45,0,35.4],[.5,0,25.65],[0,0,35.5],[0,30,-140]],groups:[[0,1,2],[3,4,5]]}],
  [512175131,{was:20.69,eaves:26.95,ridge:31.85,slopes:[[0,.61,27],[0,-.7,37.7]],groups:[[0,1]]}],
  [1039920787,{was:20.68,eaves:32.4,ridge:36.9,slopes:[[0,.5,32.4],[0,-.42,39.2],[.45,0,33.6],[-.45,0,40.3],[0,1,31.1]],groups:[[0,1],[2,3,4,1]]}],
  [956700821,{was:20.76,eaves:36.2,ridge:38.8,slopes:[[0,.36,36],[0,-.38,41.2]],groups:[[0,1]]}],
]);

export const pais520House=(h:House):House=>{
  const o=h.outline, r=roofs.get(h.seed);
  if (!o || h.front || !r || !onFloor(h,r.was)) return h;
  const caps:NonNullable<CompoundRoof['caps']>=(r.chimneys ?? []).map(([u,v,top])=>({plane:[0,0,top],chimney:true,ring:box(o,u-.45,u+.45,v-.4,v+.4)}));
  return {...h,...(r.floors ? {floors:r.floors} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes:planes(o,r.slopes),groups:r.groups,finish:r.finish,...(caps.length ? {caps} : {})}}};
};
export const pais520Seeds=[...fronts.keys()];

// Yard walls that lean on a neighbour higher than their windows: edge, storeys from and below, stretch from the middle of the wall.
const shut=new Map<number,readonly (readonly [number,number,number,number,number])[]>([
  [1027827263,[[2,0,1,-99,99],[2,1,2,-6,-2]]],[1052815772,[[2,0,9,-99,99]]],[1347095996,[[0,0,9,-99,99],[2,0,9,-99,99]]],
  [987838854,[[2,0,9,-99,99]]],[1982755016,[[2,0,2,-99,99],[4,0,2,-9,0]]],[512175131,[[2,0,1,-99,99]]],[1673775888,[[2,2,3,-99,99]]],
]);
export const pais520=(h:House,look:Look):Look=>{
  const own=fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : look, walls=h.outline && shut.get(h.seed);
  return walls ? {...own,holes:(s,i,l)=>own.holes(s,i,l).filter(o=>!walls.some(([k,from,to,a,b])=>k===s.edge && i>=from && i<to && o.u>=a && o.u<=b))} : own;
};
