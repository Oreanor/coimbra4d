import type { CompoundRoof, House, P, RoofPart } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { bars } from './manuel512.ts';

// Rua Doutor Dias Ferreira and Azinhaga do Carmo, 2026. The west side stands on the pavement. The villas of the east side stand
// back over terraces with garages under them, so one plot of the map holds two bodies.
// Fronts off the Street View of June 2026, roofs and terraces off the laser of 2024, their covering off the CMC orthophoto of 2024.
// See dossiers/today/rua-dias-ferreira, ticket 517. Metres along the street wall from its left end and into the depth, heights absolute.
type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
/** A hipped roof over a rectangle [left, right, front, back]: eaves, then the rise per metre from front, back, left, right (0: no slope there). */
type Hip = readonly [readonly [number,number,number,number], number, readonly [number,number,number,number]];
type Flat = { at:number; box?:readonly [number,number,number,number] };
type Body = { was:number; floor?:number; floors:readonly number[]; ridge?:number; hips?:readonly Hip[]; flat?:number; finish?:CompoundRoof['finish'];
  /** The street terrace ends at this depth and lies at this height. */ terrace?:readonly [number,number];
  /** Blocks and chimneys over the roof. */ caps?:readonly (Flat & {chimney?:true; finish?:NonNullable<CompoundRoof['caps']>[number]['finish']})[];
  /** Lower or higher flat pieces cut off the plot by a line, [axis, metres, side kept, height]. */ wing?:readonly ['u'|'v',number,1|-1,number] };

const bodies=new Map<number,Body>([
  [1980017872,{was:53.51,floors:[3.9,3.4,3.05],hips:[[[0,12.4,0,13],63.86,[.49,.35,.73,.72]]],ridge:66.6,caps:[{at:67.2,box:[4.2,7.2,9.3,11.6],finish:'slate'}]}],
  [615944607,{was:53.85,floors:[3.45,3.1,3],hips:[[[0,13.9,0,12.3],63.29,[.5,.91,.65,.61]],[[7,15.8,7.2,12.2],63.58,[.31,1.21,0,.51]]],ridge:67.1}],
  [212708882,{was:54.85,floors:[4.4,4.35],hips:[[[0,17.6,0,9],63.52,[.52,.63,.49,.57]],[[-1,18.4,11,18.8],63.89,[.39,.55,.2,.26]],[[-.5,7,0,18.8],63.6,[.48,.66,.36,.81]],[[11,17.8,0,18.8],63.7,[.35,.67,.96,.41]]],ridge:66}],
  [395872951,{was:56.18,floors:[4.07,3.5,3.5],hips:[[[-.3,11.3,0,13.4],67.25,[.43,.36,.56,.61]]],ridge:70}],
  [1678052711,{was:58.46,floors:[4.8,3.7,3.7],hips:[[[0,15.2,0,12.3],70.76,[.36,.61,.46,.49]]],ridge:73.6}],
  [1866028720,{was:60.96,floors:[3.5,3.4,3.44],hips:[[[0,14.2,0,7.5],71.3,[.44,.84,.52,.61]],[[-1.6,10.4,0,12.7],71.51,[.31,.69,1.68,.51]],[[3,8.3,7,14.6],71.2,[0,.4,.5,.4]]],ridge:74.1}],
  [1597134558,{was:62.04,floors:[4.2,3.6],hips:[[[0,11.7,0,10.7],69.9,[.6,.61,.5,.6]],[[0,4.1,3,12.7],69.9,[0,.76,.56,.6]],[[4,13.1,6.4,10.7],69.1,[.5,.5,0,.49]]],ridge:72.5}],
  [206827313,{was:61.84,floors:[3.6,3.3,3.2,3.17],hips:[[[0,12.5,0,13.9],75.11,[.4,.48,.28,.45]]],ridge:77.3,caps:[{at:78.1,box:[5.3,6.8,4.6,7],chimney:true}]}],
  [1587359053,{was:62.87,floors:[4.4,4.1,4.1],hips:[[[.2,11.4,0,15],75.53,[.48,.78,.56,.59]],[[5,13.1,0,5.6],75.2,[.3,.4,0,.28]]],ridge:78.5,caps:[{at:80,box:[4.4,5.5,6.1,7],chimney:true}]}],
  [869187740,{was:64.24,floors:[4.9,4.46],flat:73.6,finish:'white',wing:['u',13.6,1,75.9]}],
  [1999225653,{was:54.44,floor:53.9,floors:[2.4,3.35,3.38],terrace:[2.9,56.3],hips:[[[-.1,8.6,2.9,15.3],63.03,[.42,.45,.36,.54]]],ridge:64.9,wing:['v',13.7,1,65.6]}],
  [1141650410,{was:54.3,floor:54.1,floors:[2.8,3.1,3.05],terrace:[2.8,56.9],hips:[[[-2.4,7.2,2.8,16.6],63.05,[.47,.44,.49,2.73]]],ridge:66.2}],
  [2068451009,{was:56.31,floors:[4.6,4.08],hips:[[[0,7.7,0,10.2],64.99,[.74,.41,.51,.62]]],ridge:67.1}],
  [234710434,{was:56.51,floor:55.9,floors:[2.9,3.45,3.45,3.4],terrace:[2.7,58.8],hips:[[[0,12.2,2.7,14],69.1,[.6,.42,1.26,.6]],[[7,14.3,7.3,14.3],68.96,[.89,.56,0,.45]]],ridge:71.7,caps:[{at:72.7,box:[.3,1.1,12,13],chimney:true}]}],
  [660266707,{was:57.24,floors:[4.4,3.5,3.46],hips:[[[-.3,12,0,10.9],68.6,[.82,.44,.54,2.73]],[[-2,7,4.3,11],68.67,[.82,.31,.62,0]]],ridge:71.7}],
  [1270591029,{was:59.21,floor:58.6,floors:[3.1,3.6,3.5,3.48],terrace:[3.4,61.7],hips:[[[0,8,3.4,18.7],72.28,[1.13,.55,.63,.53]],[[0,9.3,7.4,18.7],72.31,[.86,.52,.69,.74]]],ridge:75.1}],
  [333394208,{was:59.88,floor:59.6,floors:[4.4,4.1,4.05],terrace:[3.4,64],flat:72.15,finish:'white',wing:['v',17.25,1,71.3]}],
  [703368354,{was:60.84,floors:[3.76,3.5,3.5,3.5,3.56],terrace:[3.5,64.6],hips:[[[0,10,3.5,22],78.66,[.3,.49,.54,.7]]],ridge:81.5}],
  [349907003,{was:62.18,floor:61.8,floors:[4.35],flat:66.15,finish:'gravel'}],
  [1807950498,{was:62.67,floors:[3.5,2.95,2.95,2.89],hips:[[[-3.6,6.1,4.2,16.5],74.96,[1.79,.53,.62,.51]]],ridge:77.3,terrace:[4.2,74.96]}],
  [1168534113,{was:63.08,floor:62.6,floors:[3.4,3.2],flat:69.2,finish:'gravel'}],
  [1867098260,{was:63.64,floors:[3.3,3.2,3.2,3.26],flat:76.6,finish:'white',caps:[{at:79.55,box:[.1,3.2,2.2,7.9],finish:'white'}]}],
  [1775257712,{was:63.47,floor:63.1,floors:[3.6],flat:66.7,finish:'gravel'}],
  [1313760833,{was:65.6,floors:[3.7,3.75,3.75,3.34],terrace:[2.3,76.8],hips:[[[0,10.4,2.3,12.9],80.14,[.51,.47,.84,.6]]],ridge:82.8}],
  [857856814,{was:65.49,floors:[3.25,3.35,3.3,3.19],hips:[[[0,9,0,11],78.58,[0,0,.54,.5]]],ridge:80.8}],
  [739730380,{was:68.47,floor:67.2,floors:[3.5],flat:70.7,finish:'gravel'}],
  [1250252304,{was:69.01,floors:[2.7],flat:71.7,finish:'gravel'}],
  [1299595420,{was:52.35,floors:[4.15],flat:56.5,finish:'slate'}],
  [932144393,{was:60.05,floors:[4],flat:64.05,finish:'slate'}],
  [936032032,{was:54.68,floors:[3,3,3.02],flat:63.7,finish:'slate'}],
  [76863757,{was:60.05,floors:[3.05],hips:[[[0,7.5,0,5.4],63.1,[0,.14,0,0]]],ridge:63.8,finish:'slate'}],
  [127549848,{was:58.16,floors:[3.05,3,2.9],hips:[[[0,12.6,0,16.2],67.11,[.58,.42,.4,.43]]],ridge:69.7,wing:['u',12.8,1,63]}],
  [1119207289,{was:57.07,floors:[2.92,2.85,2.85,2.85,2.85]}],
]);

/** The street wall is the first of the plot: `at` takes metres along it and into the depth. */
const frame=(o:readonly P[])=>{
  const l=Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1]), a:P=[(o[1][0]-o[0][0])/l,(o[1][1]-o[0][1])/l], m=[0,1].map(k=>o.reduce((s,p)=>s+p[k],0)/o.length);
  let n:P=[a[1],-a[0]]; if((m[0]-o[0][0])*n[0]+(m[1]-o[0][1])*n[1]<0) n=[-n[0],-n[1]];
  return { a, n, at:(u:number,v:number):P=>[o[0][0]+a[0]*u+n[0]*v,o[0][1]+a[1]*u+n[1]*v],
    of:(p:P):P=>[(p[0]-o[0][0])*a[0]+(p[1]-o[0][1])*a[1],(p[0]-o[0][0])*n[0]+(p[1]-o[0][1])*n[1]] };
};
type Piece = { ring:P[]; edges:number[] };
/** The side of a piece beyond a line. A wall keeps its number, the cut gets -1. */
const cut=(piece:Piece, reach:(p:P)=>number):Piece=>{
  const ring:P[]=[], edges:number[]=[];
  piece.ring.forEach((p,i)=>{
    const q=piece.ring[(i+1)%piece.ring.length], s=reach(p), t=reach(q);
    if(s>=0) { ring.push(p); edges.push(piece.edges[i]); }
    if((s>=0)!==(t>=0)) { const k=s/(s-t); ring.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]); edges.push(s>=0 ? -1 : piece.edges[i]); }
  });
  return {ring,edges};
};
type Planes = NonNullable<RoofPart['planes']>;
const pitched=(f:ReturnType<typeof frame>, hips:readonly Hip[], from:P)=>{
  const [u,v]=f.of(from), planes:Planes=[], groups:number[][]=[];
  const add=(s:number,t:number,y:number)=>planes.push([f.a[0]*s+f.n[0]*t,f.a[1]*s+f.n[1]*t,y+s*u+t*v])-1;
  for(const [[u0,u1,v0,v1],e,[front,back,left,right]] of hips) groups.push([
    ...(front ? [add(0,front,e-front*v0)] : []), ...(back ? [add(0,-back,e+back*v1)] : []),
    ...(left ? [add(left,0,e-left*u0)] : []), ...(right ? [add(-right,0,e+right*u1)] : [])]);
  return {planes,groups};
};

/** The survey gives absolute heights, the ground under a front is laid anew with every bake: here it went up by as much as a metre.
 * So the plot is known by its outline, the storeys above keep their heights, and the lowest one takes up the difference. */
const REACH=1.5, LOWEST=2.4;
const near=(h:House,b:Body)=>Math.abs(h.floor-(b.floor ?? b.was))<REACH;
const settled=(floors:readonly number[],by:number)=>floors.map((v,i)=>i ? v : v-by);
export const dias517House=(h:House):House=>{
  const o=h.outline, b=bodies.get(h.seed);
  if (!o || !b || h.front || !near(h,b)) return h;
  const f=frame(o), floor=b.floor ?? Math.min(h.floor,b.was+Math.max(0,b.floors[0]-LOWEST)), storeys=settled(b.floors,floor-(b.floor ?? b.was)), eaves=b.flat ?? b.hips?.[0][1], floors=b.floors.length;
  // Only the bank above the floor is counted anew. Where the pavement lay below the old floor, the door settles on the new one.
  const shift=(v:number)=>v>.02 ? v+h.floor-floor : v;
  const base={...h,floor,foot:Math.min(h.foot,floor),floors,
    // Garages under a terrace open straight on the pavement: the bank at one end of that wall does not lift their doors.
    ...(h.land ? {land:h.land.map((v,i)=>{ const at=!i && b.terrace ? (y:number)=>Math.min(.05,shift(y)) : shift; return typeof v==='number' ? at(v) : v.map(at); }) as House['land']} : {})};
  if (eaves==null) return base;
  const ridge=b.ridge ?? eaves;
  const caps=(b.caps ?? []).map(({at,box,chimney,finish}):NonNullable<CompoundRoof['caps']>[number]=>{
    const [u0,u1,v0,v1]=box!; return {plane:[0,0,at],...(chimney ? {chimney} : {}),...(finish ? {finish} : {}),ring:[f.at(u0,v0),f.at(u1,v0),f.at(u1,v1),f.at(u0,v1)]};
  });
  const all:Piece={ring:o,edges:o.map((_,i)=>i)}, flat=(y:number):Planes=>[[0,0,y]];
  if (!b.terrace && !b.wing && h.seed!==869187740) {
    const {planes,groups}=b.hips ? pitched(f,b.hips,o[0]) : {planes:flat(eaves),groups:[[0]]};
    return {...base,lidar:{eaves,ridge,compound:{slopes:planes,groups,finish:b.finish,...(caps.length ? {caps} : {})}}};
  }
  const parts:RoofPart[]=[], finish=b.finish as RoofPart['finish'];
  /** Heights of the storeys of a body that ends lower: those above its deck are pressed to nothing. A higher one gets a taller top storey. */
  const short=(top:number)=>{ let left=top-floor-.02*floors; const list=storeys.map(v=>{ const q=Math.max(0,Math.min(v,left)); left-=q; return q+.02; }); list[floors-1]+=left; return list; };
  const low=(piece:Piece,y:number,laid:RoofPart['finish'])=>parts.push({...piece,eaves:y,ridge:y,planes:flat(y),finish:laid,storeys:short(y)});
  let body=all;
  const over:[number,number][]=[];
  if (b.terrace) { const [depth,y]=b.terrace; low(cut(all,p=>depth-f.of(p)[1]),y,'gravel'); body=cut(all,p=>f.of(p)[1]-depth); }
  if (b.wing) {
    const [axis,edge,side,y]=b.wing, reach=(p:P)=>(f.of(p)[axis==='u' ? 0 : 1]-edge)*side;
    low(cut(body,reach),y,b.finish==='white' ? 'white' : 'gravel'); body=cut(body,p=>-reach(p));
  }
  if (h.seed===869187740) {
    // The garage stands before the villa, at the corner of the plot (2688).
    const inner=f.at(4.7,5.05), mid=f.at(4.7,0);
    low({ring:[o[0],mid,inner,o[13]],edges:[0,-1,-1,13]},67.4,'gravel');
    body={ring:[mid,...body.ring.slice(1,-1),inner],edges:[0,...body.edges.slice(1,-1).map((e,i,list)=>i===list.length-1 ? 12 : e),-1]};
  }
  if (b.terrace) { const [depth,y]=b.terrace, {ring,edges}=body, i=edges.findIndex((e,k)=>e===-1 && Math.abs(f.of(ring[k])[1]-depth)<.1 && Math.abs(f.of(ring[(k+1)%ring.length])[1]-depth)<.1); if(i>=0) over.push([i,y]); }
  const {planes,groups}=b.hips ? pitched(f,b.hips,body.ring[0]) : {planes:flat(eaves),groups:undefined};
  parts.push({...body,eaves,ridge,planes,...(groups ? {groups} : {}),...(b.hips ? {} : {finish}),storeys,...(over.length ? {over} : {}),...(caps.length ? {caps} : {})});
  return {...base,lidar:{eaves,ridge,parts}};
};

const none:Hole[]=[];
const garage=(u:number,half:number,y1:number,colour:string)=>boards(u,half,y1,colour);
const times=<T>(n:number,row:(i:number)=>T)=>Array.from({length:n},(_,i)=>row(i));
const pair=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{pane:'plain',grid:[2,1],...more});
/** A slab with iron bars. */
const balcony=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,slab:string,rail:string,detail:number,back=0)=>{
  kit.material=slab; f.block(u0,u1,at-.17,at+.03,-back,out-back);
  if(!detail) for(const u of [u0+.35,u1-.35]) f.block(u-.12,u+.12,at-.42,at-.17,-back,out*.7-back);
  kit.material=rail; f.block(u0,u1,at+.9,at+.95,out-.06-back,out-back); f.block(u0,u1,at+.06,at+.1,out-.06-back,out-back);
  for(const u of [u0,u1-.05]) { f.block(u,u+.05,at+.03,at+.95,out-.06-back,out-back); f.block(u,u+.05,at+.9,at+.95,-back,out-back); }
  if(!detail) for(let u=u0+.12;u<u1;u+=.14) f.block(u-.011,u+.011,at+.05,at+.92,out-.045-back,out-.02-back);
};
/** A slab with a solid front. */
const tray=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,wall:string,back=0,high=.95)=>{
  kit.material=wall; f.block(u0,u1,at-.2,at+.02,-back,out-back); f.block(u0,u1,at+.02,at+high,out-.12-back,out-back);
  for(const u of [u0,u1-.1]) f.block(u,u+.1,at+.02,at+high,-back,out-back);
};
/** The same with a rounded front, in steps. */
const bow=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,wall:string,back:number,detail:number,rail?:string)=>{
  const n=detail ? 5 : 16, m=(u0+u1)/2, r=(u1-u0)/2, deep=(u:number)=>out*Math.sqrt(Math.max(.04,1-((u-m)/r)**2));
  for(let i=0;i<n;i++) {
    const a=u0+(u1-u0)*i/n, b=u0+(u1-u0)*(i+1)/n, q=deep((a+b)/2);
    kit.material=wall; f.block(a,b,at-.2,at+.02,-back,q-back); f.block(a,b,at+.02,at+(rail ? .35 : .9),q-.22-back,q-back);
    if(rail) { kit.material=rail; f.block(a,b,at+.86,at+.92,q-.12-back,q-.06-back); f.block(a,b,at+.6,at+.63,q-.11-back,q-.07-back); }
  }
};
/** Stone balusters between two posts. */
const stone=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,near:number,detail:number,colour='white')=>{
  kit.material=colour; f.slab(u0,u1,at,at+.12,near-.18,near); f.slab(u0,u1,at+.74,at+.9,near-.2,near+.02);
  for(const u of [u0,u1-.22]) f.slab(u,u+.22,at,at+.95,near-.22,near+.02);
  if(detail) { f.slab(u0,u1,at+.12,at+.74,near-.12,near-.07); return; }
  for(let u=u0+.42;u<u1-.3;u+=.28) f.slab(u-.06,u+.06,at+.12,at+.74,near-.15,near-.03);
};
/** Bars along the edge of a terrace. */
const railing=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,near:number,rail:string,detail:number,step=.16)=>{
  kit.material=rail; for(const v of [.08,.86]) f.slab(u0,u1,at+v,at+v+.05,near-.05,near);
  for(const u of [u0,u1-.05]) f.slab(u,u+.05,at,at+.95,near-.055,near+.005);
  if(!detail) for(let u=u0+step;u<u1-.05;u+=step) f.slab(u-.012,u+.012,at+.1,at+.88,near-.04,near-.012);
};
/** Beams on posts over a terrace, from one depth to another. */
const pergola=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,top:number,near:number,far:number,colour:string,detail:number)=>{
  kit.material=colour;
  for(const u of [u0,u1-.18]) for(const v of [near,far+.18]) f.slab(u,u+.18,at,top-.15,v-.18,v);
  for(const v of [near,far+.14]) f.slab(u0-.2,u1+.2,top-.15,top,v-.14,v);
  const n=detail ? 3 : Math.round((u1-u0)/.55); for(let i=0;i<=n;i++) { const u=u0+(u1-u0-.1)*i/n; f.slab(u,u+.1,top,top+.12,far-.3,near+.4); }
};
const cornice=(kit:MeshKit,f:Wall,y:number,out:number,colour:string,back=0,end=f.l)=>{ kit.material=colour; f.block(0,end,y-.28,y,-back,out-back); };
/** A garden wall in front of the plot. */
const garden=(kit:MeshKit,f:Wall,gaps:readonly (readonly [number,number])[],near:number,y0:number,y1:number,colour:string)=>{
  kit.material=colour; let u=0; for(const [a,b] of [...gaps,[f.l,f.l]] as const) { if(a>u) f.slab(u,a,y0,y1,near-.25,near); u=b; }
};

const fronts=new Map<number,Front>([
  // 2587. Cream: twin windows in white stone, the door between two parts of the front, a balcony of balusters over it.
  [1980017872,{floors:[3.9,3.4,3.05],rows:{0:[[pair(2.2,.95,1.15,2.95),boards(5.5,.6,2.75,'timberDark'),pair(8.6,.95,1.15,2.95)],[pair(2.2,.95,.75,2.4),d(5.5,.55,2.4,{y0:.05,glazed:true,colour:'white'}),pair(9.4,.95,.75,2.4)],[pair(2.2,.95,.7,2.2),pair(5.5,.5,.7,2.2),pair(9.4,.95,.7,2.2)]]},
    look:{wall:'limeCream',band:'white',wide:.14},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='limeGrey'; f.block(0,f.l,y-.6,y+.75,0,.06); kit.material='white'; f.block(4.6,6.4,y+3.1,y+3.25,0,.35);
      kit.material='white'; f.block(4.3,6.7,levels[1]-.16,levels[1]+.04,0,.85); stone(kit,f,4.3,6.7,levels[1]+.04,.85,detail); cornice(kit,f,levels[2]+3.05,.3,'white'); }}],
  // 2383. Sandy with a rough foot: round balconies over both ends of the front, blue tiles between the middle windows.
  [615944607,{floors:[3.45,3.1,3],rows:{0:[[w(2.2,.65,.9,2.7,{frame:'azulejoBlue',grid:[3,3]}),w(5.5,.62,.9,2.7,{frame:'azulejoBlue',grid:[3,3]}),w(8,.62,.9,2.7,{frame:'azulejoBlue',grid:[3,3]}),boards(11.6,.62,2.7,'azulejoBlue')],
      [w(2.2,.55,.75,2.25,{frame:'azulejoBlue',grid:[2,3]}),w(5.7,.6,.75,2.25,{grid:[2,3]}),w(7.9,.6,.75,2.25,{grid:[2,3]}),w(11.6,.6,.75,2.25,{frame:'azulejoBlue',grid:[2,3]})],
      [d(2.2,.5,2.3,{glazed:true,colour:'white'}),w(5.7,.55,.9,2.2,{grid:[2,3]}),w(7.9,.55,.9,2.2,{grid:[2,3]}),d(11.6,.5,2.3,{glazed:true,colour:'white'})]]},
    look:{wall:'limeSand',band:'white',wide:.13},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='limeWarm'; for(const [a,b] of [[0,1.35],[3.05,4.7],[6.3,7.2],[8.8,10.8],[12.4,f.l]]) f.block(a,b,y-.5,y+2.2,0,.04); kit.material='white'; f.block(0,f.l,y+3.2,y+3.32,0,.09);
      for(const i of [1,2]) { kit.material='azulejoBlue'; f.block(6.4,7.2,levels[i]+(i>1 ? .9 : .75),levels[i]+2.22,0,.03); kit.material='white'; f.block(4.85,8.75,levels[i]+(i>1 ? .68 : .53),levels[i]+(i>1 ? .84 : .69),0,.22); if(!detail) for(let k=0;k<4;k++) f.block(6.65,6.95,levels[i]+1.05+k*.3,levels[i]+1.13+k*.3,.03,.045); }
      for(const u of [2.2,11.6]) { bow(kit,f,u-1.15,u+1.15,levels[2],.8,'limeWarm',0,detail,'iron'); if(!detail) { kit.material='limeWarm'; f.block(u-.75,u+.75,levels[2]-.42,levels[2]-.2,0,.5); f.block(u-.4,u+.4,levels[2]-.62,levels[2]-.42,0,.28); } }
      kit.material='limeGrey'; for(const u of [3.8,9.9]) f.block(u-.09,u+.09,y+3.3,levels[2]+2.8,0,.05); cornice(kit,f,levels[2]+2.9,.4,'limeCream'); }}],
  // 883. Pale blue, two houses under one roof: dark red doors, a balcony of balusters over each, lights to a cellar.
  [212708882,{floors:[4.4,4.35],rows:{0:[[w(2.3,.75,1.35,3.1,{frame:'wine',grid:[2,2]}),boards(5.4,.7,3.15,'wine'),w(7.6,.6,1.35,3.1,{frame:'wine',grid:[2,2]}),w(10,.6,1.35,3.1,{frame:'wine',grid:[2,2]}),boards(12.2,.7,3.15,'wine'),w(15.3,.75,1.35,3.1,{frame:'wine',grid:[2,2]})],
      [w(2.3,.7,.95,2.75,{frame:'wine',grid:[2,2]}),d(5.4,.7,2.85,{y0:.05,glazed:true,colour:'wine'}),w(7.6,.55,.95,2.75,{frame:'wine',grid:[2,2]}),w(10,.55,.95,2.75,{frame:'wine',grid:[2,2]}),d(12.2,.7,2.85,{y0:.05,glazed:true,colour:'wine'}),w(15.3,.7,.95,2.75,{frame:'wine',grid:[2,2]})]]},
    look:{wall:'blue',band:'white',wide:.16},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='limeAsh'; f.block(0,f.l,y-.7,y+.3,0,.05); kit.material='iron'; for(const u of [2.3,7.6,10,15.3]) f.panel(u-.45,u+.45,y+.4,y+.85,.02);
      for(const u of [5.4,12.2]) { kit.material='white'; f.block(u-1,u+1,y+3.45,y+3.62,0,.3); f.block(u-1.55,u+1.55,levels[1]-.18,levels[1]+.02,0,1); for(const s of [-1.2,1.2]) f.block(u+s-.14,u+s+.14,levels[1]-.6,levels[1]-.18,0,.6); stone(kit,f,u-1.55,u+1.55,levels[1]+.02,1,detail); }
      kit.material='white'; for(const u of [.08,8.8,f.l-.2]) f.block(u-.08,u+.14,y+.3,levels[1]+4,0,.06); cornice(kit,f,levels[1]+4.35,.45,'white'); }}],
  // 2775. Yellow green over a stone foot: a broad window and two narrow ones, balconies over the broad one, the door at the upper end.
  [395872951,{floors:[4.07,3.5,3.5],rows:{0:[[pair(2.5,1.2,1.1,3,{grid:[4,1]}),pair(5.7,.6,1.1,3),pair(7.9,.6,1.1,3),d(10.2,.5,3,{glazed:true,colour:'white'})],
      ...times(2,()=>[d(1.85,.55,2.5,{y0:.05,glazed:true,colour:'white'}),d(3.15,.55,2.5,{y0:.05,glazed:true,colour:'white'}),pair(5.7,.55,.85,2.45),pair(7.9,.55,.85,2.45),pair(10.2,.4,.3,2.3)])]},
    look:{wall:'limeMoss',band:'stoneAnca',wide:.17},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='rubbleGrey'; f.block(0,9.5,y-.7,y+.7,0,.07); kit.material='stoneAnca'; for(const at of levels.slice(1)) { f.block(1.05,3.95,at+2.5,at+2.72,0,.08); balcony(kit,f,.7,4.4,at,.85,'limeGrey','iron',detail); } cornice(kit,f,levels[2]+3.45,.5,'stoneAnca'); }}],
  // 2302. White block of the 1970s: dark loggias with solid fronts stand out over the street, a stair and a garage below.
  [1119207289,{floors:[2.92,2.85,2.85,2.85,2.85],rows:{0:[[garage(2,1.3,2.35,'dark'),w(5.2,1,.9,2.1,{pane:'plain',grid:[2,1]}),d(8.9,.9,2.3,{glazed:true,colour:'iron'})],[pair(2,.6,.95,2.05),pair(4.6,.6,.95,2.05),pair(9,1.2,.05,2.2,{grid:[3,1]})],...times(3,()=>[pair(3,1.7,.05,2.25,{grid:[4,1]}),pair(9,1.7,.05,2.25,{grid:[4,1]})])]},
    look:{wall:'white',band:'white',wide:.03},
    draw:({kit,side,y,levels})=>{ const f=side(0); kit.material='brickPale'; f.block(3.9,7.7,y-.5,y+.7,0,.05); levels.slice(1).forEach((at,i)=>{ for(const [a,b] of i ? [[.6,5.6],[6.6,11.8]] : [[6.6,11.8]]) tray(kit,f,a,b,at,1.15,'plasterDark'); });
      kit.material='white'; for(const [a,b] of [[.45,.6],[5.6,5.75],[6.45,6.6],[11.8,11.95]]) f.block(a,b,levels[a<6 ? 2 : 1]-.2,levels[4]+2.6,0,.7); cornice(kit,f,levels[4]+2.85,.6,'white'); }}],
  // 2225, nº 52. Cream roughcast, smooth bands, twin casements in five bays, a slab over the door, lights to a cellar.
  [1678052711,{floors:[4.8,3.7,3.7],rows:{0:[[pair(1.7,.6,1.7,3.35),pair(4.3,.6,1.7,3.35),pair(6.9,.6,1.7,3.35),boards(9.7,.7,3.1,'timberDark'),pair(13,.6,1.7,3.35)],...times(2,()=>[1.7,4.3,6.9,9.7,13].map(u=>pair(u,.6,.95,2.6)))]},
    look:{wall:'limeSand',band:'limeCream',wide:.18},
    draw:({kit,side,y,levels})=>{ const f=side(0); kit.material='limeCream'; for(const at of [levels[1]-.1,levels[2]-.1]) f.block(0,f.l,at,at+.24,0,.07); for(const [a,b] of [[0,8.8],[10.6,f.l]]) f.block(a,b,y+1.35,y+1.59,0,.07); for(const u of [.1,f.l-.45]) f.block(u,u+.35,y,levels[2]+3.5,0,.06); kit.material='white'; f.block(8.6,10.8,y+3.35,y+3.5,0,.85); kit.material='iron'; for(const u of [1.7,4.3,6.9,13]) f.panel(u-.4,u+.4,y+.55,y+1.05,.02); cornice(kit,f,levels[2]+3.7,.45,'limeCream'); }}],
  // 2484, nº 60. White villa: two balconies one over another at the upper corner, red brown joinery.
  [1866028720,{floors:[3.5,3.4,3.44],rows:{0:[[pair(2.4,.75,1,2.5,{frame:'doorRed'}),pair(6.2,.75,1,2.5,{frame:'doorRed'}),boards(10.6,.6,2.5,'doorRed')],...times(2,()=>[pair(2.4,.75,.9,2.35,{frame:'doorRed'}),pair(6.2,.75,.9,2.35,{frame:'doorRed'}),d(12,.8,2.4,{y0:.05,glazed:true,colour:'doorRed'})])]},
    look:{wall:'limeOld',band:'limeGrey',wide:.1},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='limeGrey'; f.block(0,9.6,y-.6,y+.55,0,.05); for(const at of levels.slice(1)) balcony(kit,f,9.9,14.4,at,1,'white','iron',detail); kit.material='white'; f.block(14.2,14.4,y,levels[2]+3.1,.85,1); cornice(kit,f,levels[2]+3.4,.4,'white'); }}],
  // 3128, nº 62. Cream, white pilasters: three bays with patterned tiles between the two rows of windows.
  [1597134558,{floors:[4.2,3.6],rows:{0:[[1.95,5.9,9.85].map(u=>w(u,1.05,1.45,3.15,{grid:[4,3]})),[1.95,5.9,9.85].map(u=>w(u,1.05,.75,2.45,{grid:[4,3]}))]},
    look:{wall:'limeCream',band:'white',wide:.12},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), a=y+3.3, b=levels[1]+.62;
      kit.material='white'; for(const u of [.2,3.92,7.88,11.6]) f.block(u-.16,u+.16,y+1,levels[1]+3.1,0,.09); f.block(0,f.l,y+1,y+1.15,0,.09); kit.material='iron'; for(const u of [1.95,5.9,9.85]) f.panel(u-.5,u+.5,y+.35,y+.8,.02);
      for(const u of [1.95,5.9,9.85]) { kit.material='panelBrown'; f.block(u-1.05,u+1.05,a,b,0,.03); if(!detail) for(let i=0;i<7;i++) for(let j=0;j<4;j++) if((i+j)%2) { kit.material=j%2 ? 'white' : 'orange'; f.block(u-1.05+i*.3,u-.75+i*.3,a+j*(b-a)/4,a+(j+1)*(b-a)/4,.03,.036); } }
      cornice(kit,f,levels[1]+3.55,.5,'white'); }}],
  // 2610, nº 64-66. Green bands on brownish rose: open loggias up the left end, three green balconies over the red door.
  [206827313,{floors:[3.6,3.3,3.2,3.17],rows:{0:[[{u:1.5,half:1,y0:.1,y1:2.7,pane:'loggia',own:true,colour:'limeCream'},pair(4.5,.75,1.1,2.6),boards(7.3,.6,2.6,'red'),pair(10.4,.85,1.1,2.6)],...times(3,()=>[{u:1.5,half:1.1,y0:.05,y1:2.6,pane:'loggia' as const,own:true,colour:'limeCream'},pair(4.5,.75,.9,2.35),d(7.3,.65,2.35,{y0:.05,glazed:true,colour:'white'}),pair(10.4,.85,.9,2.35)])]},
    look:{wall:'pink',band:'limeCream',wide:.1},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='green'; f.block(0,3,y-.6,y+.1,0,.05); f.block(3.2,6.6,y-.6,y+.95,0,.05); f.block(8,f.l,y-.6,y+.95,0,.05);
      for(const at of levels.slice(1)) { kit.material='green'; f.block(2.75,f.l,at-.55,at+.75,0,.05); tray(kit,f,6,8.6,at,.95,'green'); kit.material='iron'; bars(kit,f,.4,2.6,at+.05,at+.95,.03,.14,detail); }
      kit.material='limeCream'; for(const u of [2.75,f.l-.3]) f.block(u,u+.25,y,levels[3]+2.9,0,.08); cornice(kit,f,levels[3]+3.1,.55,'limeCream'); }}],
  // 2465, nº 72. Ochre: broad windows either side of a narrow stair, grey panels under them, loggias at the upper end.
  [1587359053,{floors:[4.4,4.1,4.1],rows:{0:[[pair(2.4,1.15,1.6,3.3,{grid:[4,2]}),boards(5.2,.55,3,'timberDark'),pair(8.1,1.15,1.6,3.3,{grid:[4,2]}),{u:11.5,half:1.1,y0:.6,y1:3.4,pane:'loggia',own:true,colour:'limeCream'}],...times(2,()=>[pair(2.4,1.15,1,2.8,{grid:[4,2]}),pair(5.2,.45,1.2,2.6),pair(8.1,1.15,1,2.8,{grid:[4,2]}),{u:11.5,half:1.15,y0:.05,y1:3,pane:'loggia' as const,own:true,colour:'limeCream'}])]},
    look:{wall:'slabHoney',band:'limeGrey',wide:.12},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='limeSmoke'; for(const [at,h] of [[y+.75,.72],[levels[1]+.1,.78],[levels[2]+.1,.78]]) for(const u of [2.4,8.1]) f.block(u-1.27,u+1.27,at,at+h,0,.05); kit.material='iron'; for(const u of [2.4,8.1]) f.panel(u-.45,u+.45,y+.2,y+.6,.02);
      kit.material='slabHoney'; for(const u of [4.1,6.3,9.85]) f.block(u-.12,u+.12,y,levels[2]+3.8,0,.09); for(const at of levels.slice(1)) { kit.material='iron'; bars(kit,f,10.4,12.6,at+.05,at+.95,.03,.14,detail); } cornice(kit,f,levels[2]+4.05,.6,'limeCream'); }}],
  // 2688, nº 78. Pale green villa with a stepped parapet; the garage at its left carries a terrace with a white pergola.
  [869187740,{parts:true,floors:[4.9,4.46],rows:{0:[[garage(2.3,1.25,2.35,'panelBrown'),pair(7.4,.65,1.6,3.5,{grid:[2,3]}),pair(11.3,.65,1.6,3.5,{grid:[2,3]})],[pair(7.4,.65,1,2.9,{grid:[2,3]}),pair(11.3,.65,1,2.9,{grid:[2,3]})]],[-1]:[none,[pair(2.4,.7,1,2.8,{grid:[2,3]})]]},
    look:{wall:'limeGreen',band:'white',wide:.15},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), top=73.6; kit.material='limeAsh'; f.block(4.7,f.l,y-.8,y+.6,0,.05); kit.material='limeGreen'; f.slab(4.7,f.l,top,top+1,-.22,0); f.slab(8.1,10.6,top+1,top+1.5,-.24,.02); kit.material='white'; f.slab(4.7,8.1,top+1,top+1.1,-.26,.06); f.slab(10.6,f.l,top+1,top+1.1,-.26,.06); f.slab(8.05,10.65,top+1.5,top+1.6,-.28,.06); f.block(4.7,f.l,levels[1]-.12,levels[1]+.05,0,.06); f.block(4.7,f.l,top-.25,top-.08,0,.12);
      kit.material='white'; f.block(0,4.7,67.2,67.42,0,.14); railing(kit,f,.05,4.6,67.42,-.02,'white',detail,.3); pergola(kit,f,.2,4.5,67.4,69.5,-.15,-4.4,'white',detail); }}],
  // 3460. Two garages under a terrace; a house of three bays behind it, a balcony in the middle.
  [1999225653,{parts:true,floors:[2.4,3.35,3.38],rows:{0:[[garage(2.2,1.45,2.15,'white'),garage(6.2,1.45,2.15,'white')],none,none],6:[none,none,none],7:[none,none,none],[-1]:[none,[pair(1.5,.6,.9,2.35),d(4.2,.5,2.35,{glazed:true,colour:'timber'}),pair(6.9,.6,.9,2.35)],[pair(1.5,.6,.9,2.3),d(4.2,.55,2.35,{y0:.05,glazed:true,colour:'white'}),pair(6.9,.6,.9,2.3)]]},
    look:{wall:'limeSand',low:'limeGrey',band:'white',wide:.12},
    draw:({kit,side,levels,detail})=>{ const f=side(0), t=2.9; kit.material='limeGrey'; f.block(0,f.l,56.05,56.35,0,.1); railing(kit,f,.05,f.l-.05,56.35,.05,'iron',detail); kit.material='white'; f.block(2.9,5.5,levels[2]-.18,levels[2]+.02,-t,.9-t); stone(kit,f,2.9,5.5,levels[2]+.02,.9-t,detail); cornice(kit,f,levels[2]+3.35,.4,'white',t); }}],
  // 2876, nº 27. A garage in squared stone under a terrace; behind it a long balcony over brick.
  [1141650410,{parts:true,floors:[2.8,3.1,3.05],rows:{0:[[boards(.7,.45,2,'white'),garage(5.4,1.5,2.3,'white')],none,none],[-1]:[none,[boards(1.3,.5,2.2,'timberDark'),roll(4.2,.6,.9,2.1,.2),roll(5.9,.6,.9,2.1,.2)],[d(1.7,.5,2.2,{y0:.05,glazed:true,colour:'white'}),pair(3.2,.5,.9,2.1),pair(5.8,.6,.9,2.1)]]},
    look:{wall:'limeCream',low:'limeWarm',band:'white',wide:.08},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), t=2.8; if(!detail) { kit.material='limeAsh'; for(let v=y+.35;v<y+2.2;v+=.46) f.block(1.3,3.8,v,v+.025,0,.012); } kit.material='limeSmoke'; f.block(0,f.l,56.45,56.95,0,.1); railing(kit,f,.05,f.l-.05,56.95,.05,'ironWhite',detail);
      kit.material='brickRed'; f.block(1.95,3.5,levels[1]+.02,levels[1]+2.7,-t,.03-t); balcony(kit,f,0,f.l,levels[2],1,'limeAsh','ironWhite',detail,t); cornice(kit,f,levels[2]+3.05,.6,'limeCream',t); }}],
  // 4759, nº 33. Blue house of three bays behind a dark wall with a railing.
  [2068451009,{floors:[4.6,4.08],rows:{0:[[w(1.5,.6,1.7,3.25,{grid:[3,2]}),boards(3.85,.5,3.4,'white',{y0:.95}),w(6.2,.6,1.7,3.25,{grid:[3,2]})],[roll(1.5,.6,1,2.75,1),roll(3.85,.4,1,2.75,1),roll(6.2,.6,1,2.75,1)]]},
    look:{wall:'limeSky',band:'white',wide:.14},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='white'; f.block(0,f.l,y-.5,y+.95,0,.06); f.block(3.2,4.5,y-.4,y+.9,.06,.9); f.block(3.2,4.5,y-.4,y+.45,.9,1.4); kit.material='limeSky'; for(const u of [.12,2.65,5.05,f.l-.12]) f.block(u-.12,u+.12,y+.95,levels[1]+3.7,0,.07); cornice(kit,f,levels[1]+4.05,.45,'white');
      garden(kit,f,[[5.9,6.9]],3.4,53.6,57.2,'plasterDark'); railing(kit,f,.1,5.8,57.2,3.35,'iron',detail); railing(kit,f,5.95,6.85,55.2,3.3,'iron',detail); }}],
  // 2109. A garage and a barred light under the terrace; three storeys with balconies over two doors each.
  [234710434,{parts:true,floors:[2.9,3.45,3.45,3.4],rows:{0:[[w(4.1,.65,1.2,2.2,{guard:true,fullGuard:true}),garage(8.9,1.65,2.3,'limeSmoke')],none,none,none],[-1]:[none,[pair(1.6,.6,.3,2.4),roll(4.6,1.1,.3,2.4,.95),roll(7.6,1.1,.3,2.4,.8),pair(10.6,.6,.9,2.4)],...times(2,()=>[roll(1.6,.6,.9,2.35,.3),d(4.7,.7,2.45,{y0:.05,glazed:true,colour:'white'}),d(7.2,.7,2.45,{y0:.05,glazed:true,colour:'white'}),roll(10.6,.6,.9,2.35,.4)])]},
    look:{wall:'ochre',low:'limeAsh',band:'limeCream',wide:.16},
    draw:({kit,side,levels,detail})=>{ const f=side(0), t=2.7; kit.material='limeSmoke'; f.block(0,f.l,58.45,58.85,0,.1); railing(kit,f,.05,f.l-.05,58.85,.05,'iron',detail); for(const at of levels.slice(2)) balcony(kit,f,3.4,8.5,at,.95,'limeWarm','iron',detail,t); cornice(kit,f,levels[3]+3.4,.5,'limeCream',t); }}],
  // 2933. Yellow, two pairs of round-headed windows below, a balcony over two doors on both floors above.
  [660266707,{floors:[4.4,3.5,3.46],rows:{0:[[pair(1.4,.55,1.7,3.2),...[4,5.15,7.3,8.45].map(u=>w(u,.42,1.7,3.3,{rise:.42,grid:[1,2]})),pair(10.9,.6,1.7,3.2)],...times(2,()=>[pair(1.4,.55,.9,2.3),d(4.9,.65,2.4,{y0:.05,glazed:true,colour:'doorGreen'}),d(7.5,.65,2.4,{y0:.05,glazed:true,colour:'doorGreen'}),pair(10.9,.6,.9,2.3)])]},
    look:{wall:'yellow',band:'white',wide:.15},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); kit.material='white'; f.block(0,f.l,y+1.1,y+1.22,0,.06); for(const at of levels.slice(1)) balcony(kit,f,3.3,9.1,at,.95,'white','iron',detail); for(const at of levels.slice(1)) { kit.material='tile'; f.block(3.9,8.4,at+2.68,at+2.76,0,.22); } cornice(kit,f,levels[2]+3.4,.5,'white');
      garden(kit,f,[[2.6,3.4]],2.65,55.4,57.3,'limeWarm'); railing(kit,f,3.5,f.l-.1,57.3,2.6,'iron',detail); railing(kit,f,.1,2.5,57.3,2.6,'iron',detail); kit.material='white'; for(const u of [2.4,3.4]) f.slab(u,u+.35,55.4,58.2,2.38,2.72); }}],
  // 2501, nº 37. Grey: an old wall with a barred door and three garage doors, a plain house of two bays above.
  [1270591029,{parts:true,floors:[3.1,3.6,3.5,3.48],rows:{0:[[{u:1.4,half:.7,y0:0,y1:2.4,pane:'plain',guard:true,fullGuard:true},garage(5.1,.95,2.2,'limeSmoke'),garage(7.6,.7,2.2,'limeSmoke'),garage(9.4,.6,2.2,'limeSmoke')],none,none,none],[-1]:[none,...times(3,i=>[roll(2.2,.7,.9,2.35,i ? .95 : .4),roll(5.6,.7,.9,2.35,i===2 ? .4 : .7)])]},
    look:{wall:'limeAsh',low:'limeFaint',band:'limeGrey',wide:.07},
    draw:({kit,side,levels,detail})=>{ const f=side(0), t=3.4; kit.material='limeDark'; f.block(0,f.l,61.45,61.75,0,.1); kit.material='limeFaint'; f.slab(0,3,61.75,62.5,-.2,.06); railing(kit,f,3,f.l-.05,61.75,.12,'iron',detail); cornice(kit,f,levels[3]+3.45,.35,'limeSand',t,7.9); }}],
  // 2531, nº 43. Red and white: rusticated garage with three small lights under a balustrade, a loggia with columns and a pergola on the villa.
  [333394208,{parts:true,floors:[4.4,4.1,4.05],rows:{0:[[3.2,4.05,4.9].map(u=>w(u,.2,2.85,3.75,{pane:'plain'})),none,none],[-1]:[none,[pair(1.4,.6,.9,2.7),d(4.05,.8,2.7,{glazed:true,colour:'white'}),pair(6.7,.6,.9,2.7)],[pair(1.4,.6,.9,2.7),d(4.05,.8,2.8,{y0:.05,glazed:true,colour:'white'}),pair(6.7,.6,.9,2.7)]]},
    look:{wall:'pink',low:'pink',band:'white',wide:.17},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), g=side(1), e=side(8), t=3.4, base=63.75;
      // Two white blocks with grooves, the red bay with the doors of nº 43 between them; the blocks turn both corners.
      kit.material='white'; for(const [q,a,b] of [[f,0,2.75],[f,5.35,f.l],[g,0,t],[e,e.l-t,e.l]] as const) { q.block(a,b,y-1.2,base,0,.05); q.block(a,b,base-.12,base+.06,0,.14); if(!detail) { kit.material='limeGrey'; for(let v=base-.5;v>y-.6;v-=.5) q.block(a,b,v,v+.025,.05,.056); kit.material='white'; } }
      f.block(2.75,2.95,y-.4,y+2.6,0,.07); f.block(5.15,5.35,y-.4,y+2.6,0,.07); f.block(2.75,5.35,y+2.5,y+2.66,0,.1);
      // The doors lie flush under the three lights: a narrow light, two leaves with a pane each, a transom over all.
      kit.material='limeAsh'; f.block(2.95,5.15,y-.4,y+2.5,0,.03); if(detail<2) { kit.material='glass'; for(const [a,b,low,top] of [[3.02,3.22,.1,1.9],[3.45,3.95,1,1.8],[4.4,4.9,1,1.8],[3.02,3.95,2.05,2.42],[4.15,5.08,2.05,2.42]]) f.block(a,b,y+low,y+top,.03,.036); }
      kit.material='white';
      f.block(0,f.l,63.88,64.05,0,.16);
      // Over the doors an open balustrade; over the blocks a red parapet with a short one in its middle.
      stone(kit,f,2.65,5.45,64.05,.05,detail); for(const a of [.05,5.45]) { const b=a+2.6; stone(kit,f,a+.7,b-.7,64.05,.05,detail); kit.material='pink'; for(const [q,w] of [[a+.22,a+.7],[b-.7,b-.22]]) f.slab(q,w,64.05,64.79,-.13,.03); kit.material='white'; f.slab(a,b,64.79,64.95,-.15,.07); for(const q of [a,b-.22]) f.slab(q,q+.22,64.05,65,-.17,.07); }
      f.block(2.6,5.5,levels[2]-.2,levels[2]+.02,-t,1-t); stone(kit,f,2.6,5.5,levels[2]+.02,1-t,detail); kit.material='white'; for(const u of [2.8,5.15]) f.block(u,u+.2,levels[2]+.02,levels[2]+3,.7-t,.9-t); f.block(2.6,5.5,levels[2]+3,levels[2]+3.25,-t,1-t);
      f.block(0,f.l,72.05,72.25,-t,.25-t); kit.material='pink'; f.slab(0,2.4,72.25,73,-t-.2,-t); f.slab(5.7,f.l,72.25,73,-t-.2,-t); stone(kit,f,2.4,5.7,72.25,-t,detail); pergola(kit,f,2,6.2,72.15,74.55,-t-1.2,-t-3.4,'white',detail); }}],
  // 1942, nº 45. Two red garage doors in a worn wall; four storeys behind, round balconies one over another at the right corner.
  [703368354,{parts:true,floors:[3.76,3.5,3.5,3.5,3.56],rows:{0:[[garage(2.2,1.35,2.75,'wine'),garage(6.4,1.35,2.75,'wine')],none,none,none,none],[-1]:[none,...times(4,i=>[i ? pair(1.6,.7,.9,2.25,{grid:[3,1]}) : roll(1.6,.75,.9,2.3,1),i ? pair(4.6,.6,.9,2.25) : roll(4.6,.65,.9,2.3,1)])]},
    look:{wall:'limeOld',low:'limeRose',band:'limeCream',wide:.08},
    draw:({kit,side,levels,detail})=>{ const f=side(0), t=3.5; kit.material='limeSmoke'; f.block(0,f.l,64.4,64.65,0,.08); railing(kit,f,.05,f.l-.05,64.65,.02,'wine',detail,.2); for(const at of levels.slice(2)) { bow(kit,f,5.7,9.2,at,1.35,'limeCream',t,detail,'wine'); kit.material='limeCream'; f.block(7.3,9.2,at-.2,at+.02,-7.8,-t); f.block(9.08,9.2,at+.02,at+.35,-7.8,-t); kit.material='wine'; f.block(9.12,9.17,at+.86,at+.92,-7.8,-t); } kit.material='limeTan'; f.block(0,7.2,levels[1]+3.35,levels[1]+3.5,-t,.06-t); cornice(kit,f,levels[4]+3.5,.4,'limeCream',t,7.3); }}],
  // 5942, nº 47. A blue wall with two ribbed garage doors, its parapet stepped round two short railings.
  [349907003,{floors:[4.35],rows:{0:[[garage(2.9,1.35,2.45,'iron'),garage(6.8,1.35,2.45,'iron')]]},look:{wall:'limeSky',band:'limeSky',wide:.04},
    draw:({kit,side,detail})=>{ const f=side(0), top=66.15; kit.material='limeSky'; for(const [a,b] of [[0,1.7],[3.6,5.6],[7.6,f.l]]) f.slab(a,b,top,top+.85,-.2,0); for(const [a,b] of [[1.7,3.6],[5.6,7.6]]) { kit.material='limeSky'; f.slab(a,b,top,top+.3,-.2,0); kit.material='iron'; for(const v of [.5,.75]) f.slab(a,b,top+v,top+v+.05,-.12,-.07); } kit.material='limeGrey'; f.block(.5,1.2,61.8,64.2,0,.03); if(!detail) { kit.material='dark'; for(const c of [2.9,6.8]) for(let u=c-1.25;u<c+1.3;u+=.18) f.block(u,u+.03,61.85,64.2,-.02,.005); } }}],
  // 3118. White villa: round balconies one over another in the middle, a round pergola on top.
  [1807950498,{parts:true,floors:[3.5,2.95,2.95,2.89],rows:{0:[none,...times(3,()=>[d(1.45,.8,2.25,{y0:.05,glazed:true,colour:'timberDark'})])],[-1]:[none,none,none,none]},look:{wall:'white',band:'white',wide:.05},
    draw:({kit,side,levels,detail})=>{ const f=side(0), top=74.96; for(const at of levels.slice(2)) bow(kit,f,-.6,3.5,at,1.5,'white',0,detail); bow(kit,f,-.6,3.5,top,1.5,'white',0,detail,'iron'); pergola(kit,f,-.2,2.9,top,77.2,.7,-3,'timberPale',detail); }}],
  // 5348, nº 49. A cream block with pilasters: one garage door, twin windows over it.
  [1168534113,{floors:[3.4,3.2],rows:{0:[[garage(7.6,1.35,2.35,'white'),boards(13.6,.5,2.1,'white')],[pair(6.7,.7,.7,2.15,{grid:[2,2]}),pair(8.5,.7,.7,2.15,{grid:[2,2]})]],2:[none,none],3:[none,none],4:[none,none],5:[none,none]},look:{wall:'limeCream',band:'white',wide:.1},
    draw:({kit,side,y,detail})=>{ const f=side(0), top=69.2; kit.material='white'; for(const u of [.1,4.4,10,14]) f.block(u,u+.55,y-.4,top-.3,0,.08); f.block(0,f.l,top-.3,top+.05,0,.22); kit.material='limeCream'; f.slab(0,f.l,top,top+.75,-.2,0); kit.material='limeSmoke'; f.slab(0,f.l,top+.75,top+.85,-.24,.05); if(!detail) { kit.material='limeGrey'; f.block(6.2,9,y+2.6,y+2.7,0,.04); } }}],
  // 3117. Cream villa with a flat roof and a tower room carrying a pergola.
  [1867098260,{floors:[3.3,3.2,3.2,3.26],rows:{0:[none,none,[pair(1.9,.8,.8,2.4,{grid:[3,1]})],[pair(1.9,.8,.8,2.4,{grid:[3,1]})]],1:[none,none,[pair(1.2,.7,.8,2.4)],[pair(1.2,.7,.8,2.4)]],2:[none,none,[pair(1.1,.65,.8,2.4)],[pair(1.1,.65,.8,2.4)]]},look:{wall:'limeCream',band:'white',wide:.1},
    draw:({kit,side,levels,detail})=>{ const top=76.6; for(let k=0;k<13;k++) { const s=side(k); kit.material='limeCream'; s.slab(0,s.l,top,top+.85,-.18,0); } const f=side(0); kit.material='white'; for(const k of [0,1,2]) { const s=side(k); s.block(0,s.l,levels[3]-.1,levels[3]+.08,0,.1); s.block(0,s.l,top-.2,top,0,.2); } pergola(kit,f,.3,3,79.55,81.1,-2.4,-5.4,'white',detail); }}],
  // 6367, nº 51-53. Cream wall with a pair of dark red garage doors, a terrace with rails between posts and bowls on them.
  [1775257712,{floors:[3.6],rows:{0:[[garage(6.6,1.6,2.45,'oxblood')]]},look:{wall:'limeCream',band:'limeCream',wide:.06},
    draw:({kit,side,detail})=>{ const f=side(0), top=66.7; kit.material='white'; f.block(0,f.l,top-.15,top+.08,0,.14); for(const u of [.15,3.5,6.8,10.05]) f.slab(u,u+.35,top,top+1,-.32,.03); for(const v of [.25,.5,.78]) f.slab(.2,10.3,top+v,top+v+.08,-.2,-.1);
      kit.material='clayPale'; for(const u of [.32,3.67,6.97,10.22]) { f.slab(u-.12,u+.12,top+1,top+1.12,-.27,-.03); if(!detail) f.slab(u-.24,u+.24,top+1.12,top+1.35,-.39,.09); } }}],
  // 3227. Cream villa: a glazed bay at the terrace, two round balconies between thin columns over it, a deck with a pergola before the top storey.
  [1313760833,{parts:true,floors:[3.7,3.75,3.75,3.34],rows:{0:[[d(5.15,1.2,3.2,{y0:1.2,glazed:true,colour:'white'}),pair(8.3,.7,1.6,3.1)],...times(2,()=>[roll(1.8,.95,.9,2.45,.55),d(5.15,.6,2.5,{y0:.05,glazed:true,colour:'white'}),roll(8.5,.95,.9,2.45,.55)]),none],[-1]:[none,none,none,[pair(2.4,.8,.9,2.4),d(5.2,.7,2.4,{y0:.05,glazed:true,colour:'white'}),pair(8,.8,.9,2.4)]]},look:{wall:'limeCream',band:'white',wide:.09},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), top=76.8; for(const at of levels.slice(1,3)) { bow(kit,f,3.5,6.8,at,1.25,'limeCream',0,detail,'iron'); kit.material='white'; for(const u of [1.8,8.5]) { f.block(u-1.15,u+1.15,at+2.65,at+2.8,0,.4); f.block(u-1.15,u+1.15,at+.62,at+.82,0,.3); } } kit.material='white'; for(const u of [3.85,6.3]) f.block(u,u+.16,y+1,levels[2]+.1,.9,1.06); f.block(0,f.l,top-.2,top+.05,0,.3);
      for(const u of [.05,3.3,6.7,10]) f.slab(u,u+.25,top,top+.85,-.25,0); kit.material='azulejoBlue'; for(const v of [.35,.75]) f.slab(.1,10.2,top+v,top+v+.05,-.14,-.09); pergola(kit,f,3.4,6.9,top,79.1,-.1,-1.9,'timberPale',detail); }}],
  // 4091, nº 55. White villa behind a white wall: three bays between pilasters, two faceted balconies under a stepped parapet.
  [857856814,{floors:[3.25,3.35,3.3,3.19],rows:{0:[none,[pair(1.7,.6,.5,2.3),d(4.35,.6,2.35,{glazed:true,colour:'white'}),pair(7,.6,.5,2.3)],[w(1.7,.7,.8,2.3,{grid:[3,3]}),w(4.35,.5,1.1,2.2,{grid:[2,2]}),w(7,.7,.8,2.3,{grid:[3,3]})],[w(1.7,.7,.8,2.3,{grid:[3,3]}),d(4.35,.5,2.3,{y0:.05,glazed:true,colour:'white'}),w(7,.7,.8,2.3,{grid:[3,3]})]]},look:{wall:'white',band:'limeGrey',wide:.07},
    draw:({kit,side,levels,detail})=>{ const f=side(0), top=78.58; kit.material='white'; for(const u of [0,2.95,5.35,8.1]) f.block(u,u+.55,levels[1],top+.6,0,.14); f.slab(0,f.l,top-.1,top+1.5,-.2,.05); f.slab(2.6,6.1,top+1.5,top+2.3,-.25,.08); kit.material='limeGrey'; f.slab(0,2.6,top+1.5,top+1.6,-.24,.08); f.slab(6.1,f.l,top+1.5,top+1.6,-.24,.08); f.slab(2.55,6.15,top+2.3,top+2.42,-.3,.14); f.block(0,f.l,levels[2]-.2,levels[2]-.05,0,.1);
      kit.material='dark'; f.panel(3.95,4.75,top+.7,top+1.75,.09); for(const [at,a,b] of [[levels[3],2.9,5.8],[top+.35,3.5,5.2]]) { kit.material='limeRose'; f.block(a,b,at-.18,at+.02,0,.7); f.block(a+.4,b-.4,at-.18,at+.02,.7,1); f.block(a+.4,b-.4,at+.02,at+.85,.88,1); for(const [p,q] of [[a,a+.4],[b-.4,b]]) f.block(p,q,at+.02,at+.85,.58,.76); }
      garden(kit,f,[[6.4,7.4]],3.7,62.8,67.6,'white'); kit.material='limeGrey'; f.slab(6.4,7.4,63.2,65.4,3.5,3.6); f.slab(6.2,7.6,66.9,67.1,3.4,3.85); f.slab(0,6.3,67.6,67.72,3.4,3.76); kit.material='white'; for(const u of [0,3,8]) f.slab(u,u+.4,67.6,68.7,3.42,3.74); railing(kit,f,.4,8.1,67.7,3.6,'ironWhite',detail,.4); }}],
  // 4542. A row of garages: white piers, dark green doors, a flat deck.
  [739730380,{floors:[3.5],rows:{0:[times(6,i=>garage(1.75+i*3.4,1.35,2.6,i%2 ? 'doorGreen' : 'iron'))]},look:{wall:'white',band:'white',wide:.05},
    draw:({kit,side,y})=>{ const f=side(0); kit.material='white'; f.slab(0,f.l,70.6,71.2,-.2,.05); for(let i=0;i<7;i++) f.block(Math.max(0,i*3.4-.12),Math.min(f.l,i*3.4+.2),y-1.4,70.6,0,.12); }}],
  // 8236. The grey back of nº 64: nothing opens towards 4010.
  [936032032,{floors:[3,3,3.02],rows:{2:[none,none,none]},look:{wall:'limeGrey',band:'limeGrey',wide:.06}}],
  // 7990. A low outhouse with a wide door between nº 2587 and the next house.
  [1299595420,{floors:[4.15],rows:{0:[[garage(1.5,1.1,2.4,'timberDark')]]},look:{wall:'limeCream',band:'limeCream',wide:.06}}],
]);

export const dias517Seeds=[...bodies.keys()];
export const dias517=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed), ring=h.outline;
  if (!front || !b || h.front || !ring || h.floors!==b.floors.length || !near(h,b)) return look;
  const by=h.floor-(b.floor ?? b.was);
  // Doors stand on the ground, the windows beside them stay where they were measured.
  const rows=Object.fromEntries(Object.entries(front.rows).map(([k,list])=>[k,list.map((row,i)=>i || !row ? row : row.map(o=>o.pane==='door' || o.y0<.5 ? {...o,y1:Math.min(o.y1,front.floors[0]-by-.15)} : {...o,y0:Math.max(.3,o.y0-by),y1:Math.max(.9,o.y1-by)}))])) as Front['rows'];
  // The bands and panels of a garage go with its windows.
  const {draw}=front, drawn:Front['draw']=draw && b.terrace ? x=>draw({...x,y:x.y-by}) : draw;
  const own=dress(h,look,{...front,floors:settled(front.floors,by),rows,draw:drawn});
  // The tiles of nº 55 end behind its parapet.
  if (h.seed===857856814) return {...own,roof:{...own.roof,over:0}};
  if (h.seed!==869187740) return own;
  // The garage and the villa of nº 78 share the street wall: count from the corner of the plot, not of the body.
  return {...own,holes:(s,i,l)=>{
    const row=s.edge===0 ? rows[0][i] : undefined;
    if(!row) return own.holes(s,i,l);
    const [a,c]=ring, full=Math.hypot(c[0]-a[0],c[1]-a[1]), p=s.f.at(-l/2,0,0), start=((p.x-a[0])*(c[0]-a[0])+(p.z-a[1])*(c[1]-a[1]))/full;
    return row.filter(o=>o.u-o.half>start+.1 && o.u+o.half<start+l-.1).map(o=>({...o,u:o.u-start-l/2}));
  }};
};
