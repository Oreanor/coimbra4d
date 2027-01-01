import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { arch, archivolt, balusters, courses, drum, flue, french, gablet, grate, head, hip, iron, level, none, on, whole, win, type Wall } from './azevedo601.ts';
import { boards } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { fence1977, gate3520, gate3905, gates4187, porch2242 } from './herculano560Fences.ts';

// Rua Alexandre Herculano between Praça João Paulo II and Rua Venâncio Rodrigues, 2026.
// Fronts off the Street View of June 2026, measured by rays from the camera to the wall; the cameras stand within half a metre of their
// addresses, checked on the corners of the plans and the eaves of the laser of 2024. See dossiers/today/alexandre-herculano, ticket 560.
// Metres along each wall from its left end, seen from outside. All heights are absolute.
type Caps = NonNullable<CompoundRoof['caps']>;
type Body = { was:number; storeys:readonly number[]; lidar:(s:ReturnType<typeof plan>,o:P[],/** How far the floor has moved down since the survey. */ d:number)=>NonNullable<House['lidar']> };
type Sheet = { /** Floors of the storeys over the first. */ over?:readonly number[]; rows:Record<number,readonly (readonly Hole[])[]>; look:Partial<Look>; draw?:Front['draw']; parts?:true };

const STONE='limeFaint', CARVED='stone', OLD='limeTan';

/** The corners of a dormer so that its last side is the one over the street: the window goes there. */
const facing=(b:P[]):P[]=>[...b.slice(1),b[0]];

// Roofs laid anew. The other houses keep the roof fitted to the laser before.
const bodies=new Map<number,Body>([
  // 3039 and 2850, the two fronts of the hotel: a steep skirt of tiles over the cornice, the low pitches behind it.
  [568880714,{was:76.82,storeys:[3.72,3.68,4.98],lidar:(s,o)=>whole(89.2,92.5,[s.pitch(89.2,2.2,0,o[0]),...hip(s,o[0],[0,10.04,0,14.3],90.45,[.31,.28,0,0])],
    {caps:[...[3.55,5.95].map(u=>({ring:facing(s.box(u-.72,u+.72,.25,3.4)),plane:level(90.9),dormer:true,tiled:true,gable:.45,cheeks:'slate'})),flue(s,1,8.5,94.1,.5,.4),flue(s,7.8,9.9,94.5,.35,.5)] as Caps})}],
  [208506515,{was:77.36,storeys:[3.95,3.6,4.59],lidar:(s,o)=>whole(89.5,93.1,[s.pitch(89.5,2.2,0,o[0]),...hip(s,o[0],[0,10.11,0,14.5],90.85,[.33,.27,0,0])],
    {caps:[{ring:facing(s.box(.95,2.5,.15,2.6)),plane:level(91.5),dormer:true,tiled:true,gable:.2},{ring:facing(s.box(5.6,6.9,.25,1.7)),plane:level(90.7),dormer:true,tiled:true},flue(s,2.3,7.8,94.4,.35,.35)] as Caps})}],
  // 476: a garage under the terrace of the corner house, a glazed pavilion behind a garden wall, the halls of the restaurant at the back.
  [1998511575,{was:79.98,storeys:[2.97],lidar:(s,o,d)=>{
    // Open ground for the laser of 2024: a strip behind the garden wall and the western corner of the yard.
    const between2=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], fa=s.at(3.9,1.6), fb=on(s,o[1],o[2],'n',1.6), w1=between2(o[2],o[3],.876), w2=between2(o[3],o[4],.621);
    const a=s.at(3.9,0), q=on(s,o[5],o[0],'n',4), m=s.at(3.9,4), q2=on(s,o[5],o[0],'n',10), m2=s.at(3.9,10), p=on(s,o[1],o[2],'n',10), p2=on(s,o[1],o[2],'n',21.8), e=s.at(9.25,10), e2=s.at(9.25,21.8), f1=on(s,o[4],o[5],'u',-6.8), f2=on(s,o[4],o[5],'u',-1.3), g1=s.at(-6.8,17), g2=s.at(-1.3,17);
    const part=(ring:P[],edges:number[],y:number)=>({ring,edges,eaves:y,ridge:y,planes:[level(y)],storeys:[y-79.98+d],finish:'gravel' as const});
    return {eaves:85.75,ridge:88.1,parts:[part([o[0],a,m,q],[0,-1,-1,5],82.95),part([fa,fb,p,e,m2],[0,1,-1,-1,-1],83.3),part([q,m,m2,q2],[-1,-1,-1,5],85.5),part([e,p,p2,e2],[-1,1,-1,-1],83),
      part([q2,m2,e,e2,p2,o[2],w1,w2,o[4],f1,g1,g2,f2,o[5]],[-1,-1,-1,-1,1,2,-1,3,4,-1,-1,-1,4,5],85.75),part([f1,f2,g2,g1],[4,-1,-1,-1],88)]}; }}],
  // 2185: four slopes square to the four walls and a stone dormer on each.
  [1550382415,{was:81.36,storeys:[5.74,4.05],lidar:(s,o)=>whole(91.15,95.3,[slope(o,0,91.2,.66),slope(o,1,91.2,.62),slope(o,2,91.3,.72),slope(o,3,91.3,.78)],
    {caps:([[484.9,212.1,0],[480.6,207.3,1],[474.1,211.7,2],[477.4,217.1,3]] as const).map(([x,z,k])=>{ const a=o[k], b=o[(k+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), t=[(b[0]-a[0])/l,(b[1]-a[1])/l], u=(x-a[0])*t[0]+(z-a[1])*t[1], n=[-t[1],t[0]], g=(x-a[0])*n[0]+(z-a[1])*n[1]>0 ? 1 : -1;
      const at=(p:number,v:number):P=>[a[0]+t[0]*p+n[0]*g*v,a[1]+t[1]*p+n[1]*g*v]; return {ring:[at(u+.95,.35),at(u+.95,4.2),at(u-.95,4.2),at(u-.95,.35)],plane:level(93.75),dormer:true,tiled:true,gable:.75}; }) as Caps})}],
  // 1977: two wings meeting behind the cut corner, their roofs running into each other; the wall to the neighbours on the north goes up to the ridge.
  [503827751,{was:81.34,storeys:[6.24,5.17],lidar:(s,o)=>({eaves:92.75,ridge:96,compound:{slopes:[slope(o,0,92.9,.5),slope(o,1,92.9,.5),slope(o,8,92.9,.5),slope(o,2,92.9,.5),slope(o,3,92.9,.38),slope(o,4,92.9,.38),slope(o,6,92.9,.42)],groups:[[0,1,2],[4,5,6]]}})}],
  // 5542: a ridge along the yard, a third of the way from the back.
  [767582810,{was:75.86,storeys:[2.89],lidar:(s,o)=>whole(78.75,82.1,[s.pitch(78.75,.62,0,o[0]),s.pitch(80.9+7.6*.5,-.5,0,o[0])])}],
  // Yard buildings, seen only from above.
  [2043779817,{was:80.13,storeys:[3.2,2.8,2.4],lidar:()=>whole(88.53,89.2,[[-.232,-.225,89.3]])}],
  [1158886649,{was:80.33,storeys:[2.2],lidar:()=>whole(82.53,83.6,[[.202,.018,82.53]])}],
  [209167403,{was:81.87,storeys:[2.69],lidar:()=>whole(84.56,85.3,[[.242,.02,84.563]])}],
  [570886593,{was:82.6,storeys:[2.35],lidar:()=>whole(84.95,84.95,[level(84.95)],{finish:'gravel'})}],
  [1057171661,{was:82.74,storeys:[1.1],lidar:()=>whole(83.84,85.2,[[.088,.2,85]])}],
]);
/** A roof plane rising square from a wall of the outline: its height at the wall and its rise per metre. */
function slope(o:P[],k:number,e:number,rise:number):[number,number,number] {
  const a=o[k], b=o[(k+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  // Which side is the inside follows from the way the outline runs: an L has walls its middle does not see.
  const way=Math.sign(o.reduce((m,p,i)=>{ const q=o[(i+1)%o.length]; return m+p[0]*q[1]-q[0]*p[1]; },0)), n=[-(b[1]-a[1])/l*way,(b[0]-a[0])/l*way];
  return [n[0]*rise,n[1]*rise,e+rise*((o[0][0]-a[0])*n[0]+(o[0][1]-a[1])*n[1])];
}
const sum=(a:readonly number[])=>a.reduce((p,q)=>p+q,0);

export const herculano560House=(h:House):House=>{
  const o=h.outline, b=bodies.get(h.seed);
  // 657: its round tower is drawn whole below, from the pavement to the cone; from afar the drum over the roof does.
  if(h.seed===893016702 && h.front) return {...h,front:{...h.front,roundBay:h.front.roundBay && {...h.front.roundBay,centre:[.09,2.81],radius:2.85,finish:'limeSmoke',far:true}}};
  if(!o || !b || Math.abs(h.floor-b.was)>1) return h;
  return {...h,front:undefined,...(h.seed===503827751 && h.front?.roundBay ? {farBay:{...h.front.roundBay,centre:[10.84,8.89],radius:1.95,top:94.45,peak:96.25,far:true}} : {}),floors:b.storeys.length,lidar:b.lidar(plan(o),o,b.was-h.floor)};
};

const door=(u:number,half:number,y0:number,y1:number,colour:string,more:Partial<Hole>={})=>boards(u,half,y1,colour,{y0,raisedEntry:true,...more});
const glass=(u:number,half:number,y0:number,y1:number,colour='white',more:Partial<Hole>={})=>french(u,half,y0,y1,{colour,...more});
const rows=(at:readonly number[],y0:number,y1:number,half:number,more:Partial<Hole>={})=>at.map(u=>win(u,half,y0,y1,more));
const band=(kit:MeshKit,f:Wall,y0:number,y1:number,out:number,mat=STONE,u0=0,u1=f.l)=>{ kit.material=mat; f.block(u0,u1,y0,y1,0,out); };
const piers=(kit:MeshKit,f:Wall,at:readonly number[],wide:number,y0:number,y1:number,out=.1,mat=STONE)=>{ kit.material=mat; for(const u of at) f.block(u,u+wide,y0,y1,0,out); };
/** Face of a storey between its openings, a little before the wall. */
const between=(kit:MeshKit,f:Wall,gaps:readonly (readonly [number,number])[],y0:number,y1:number,out:number,mat:string)=>{ kit.material=mat; for(const [a,b] of gaps) f.block(a,b,y0,y1,0,out); };
/** Balcony of stone: a slab on two brackets, turned posts on three sides. */
const stoneBalcony=(kit:MeshKit,f:Wall,u0:number,u1:number,y:number,detail:number,out=.78)=>{
  kit.material=CARVED; f.block(u0-.08,u1+.08,y-.2,y,0,out+.06); f.block(u0+.1,u1-.1,y-.34,y-.2,0,out-.12); for(const u of [u0+.3,u1-.55]) f.block(u,u+.25,y-.72,y-.34,0,out*.55);
  balusters(kit,f,u0,u1,y,detail,out-.2,out,.92,CARVED); for(const u of [u0,u1-.2]) f.slab(u,u+.2,y+.78,y+.92,0,out-.2);
  if(!detail) for(const u of [u0+.1,u1-.1]) for(const v of [.16,.38]) f.slab(u-.05,u+.05,y,y+.78,v-.05,v+.05);
};
/** The cornice swinging up over the middle bay, tiles on its lip and a tile picture under it. */
const wave=(kit:MeshKit,f:Wall,u:number,half:number,y:number,rise:number,wall:string,detail:number)=>{
  const n=detail ? 8 : 20, [nx,nz]=f.n, front=new Vector3(nx,0,nz), v=(a:number,q:number,out:number)=>{ const [x,z]=f.point(a,out); return new Vector3(x,q,z); }, at=(i:number)=>{ const t=i/n*2-1; return [u+half*t,y+rise*(.5+.5*Math.cos(Math.PI*t))] as const; };
  for(let i=0;i<n;i++) { const [a,p]=at(i), [b,q]=at(i+1);
    kit.material=wall; kit.quad(v(a,y-.6,.08),v(b,y-.6,.08),v(b,q,.08),v(a,p,.08),front); kit.quad(v(a,y-.25,-.3),v(b,y-.25,-.3),v(b,q,-.3),v(a,p,-.3),front.clone().negate());
    kit.material=CARVED; kit.quad(v(a,p-.22,.42),v(b,q-.22,.42),v(b,q,.42),v(a,p,.42),front); kit.quad(v(a,p-.22,.08),v(b,q-.22,.08),v(b,q-.22,.42),v(a,p-.22,.42),new Vector3(0,-1,0));
    kit.material='tile'; kit.quad(v(a,p+.02,.5),v(b,q+.02,.5),v(b,q+.16,-.4-(q-y)*2),v(a,p+.16,-.4-(p-y)*2),new Vector3(0,1,0)); kit.quad(v(a,p-.05,.5),v(b,q-.05,.5),v(b,q+.02,.5),v(a,p+.02,.5),front); }
  // Blue on white, a low arch of tiles.
  const r=half*.52, low=y-1.6, tall=1.1; for(let i=0;i<n;i++) { const a=i/n*Math.PI, b=(i+1)/n*Math.PI, p=(t:number,k:number,out:number)=>v(u-r*k*Math.cos(t),low+tall*k*Math.sin(t),out);
    kit.material='azulejoWhite'; kit.tri(p(a,0,.1),p(a,1,.1),p(b,1,.1),front); kit.material='azulejoBlue'; if(i%2) kit.tri(p(a,.35,.11),p(a,.85,.11),p(b,.85,.11),front); }
};
/** Sides of a turned stone at this level of detail. */
const n=(detail:number)=>detail ? 8 : 16;
const ringed=(kit:MeshKit,f:Wall,u:number,y:number,r:number,out:number,detail:number)=>{ archivolt(kit,f,u,y,r,.14,out,detail); const n=detail ? 8 : 20, [nx,nz]=f.n, v=(a:number,q:number,o:number)=>{ const [x,z]=f.point(u-q*Math.cos(a),o); return new Vector3(x,y+q*Math.sin(a),z); };
  for(let i=0;i<n;i++) { const a=i/n*2*Math.PI, b=(i+1)/n*2*Math.PI, k=new Vector3(nx,0,nz); kit.material='glass'; kit.tri(v(a,0,out-.05),v(a,r,out-.05),v(b,r,out-.05),k); if(a>=Math.PI-.01) { kit.material=CARVED; kit.quad(v(a,r,out),v(b,r,out),v(b,r+.14,out),v(a,r+.14,out),k); } } };

/** The round tower at the corner of 657: three windows to a floor behind running balconies, a door between two round lights, a steep cone of tiles.
 * The circle comes from the edges of the tower on two photographs, 2.85 m with an error of 0.15 m; eaves and top from the laser. */
const tower=(kit:MeshKit,c:P,detail:number)=>{
  const R=2.85, k=detail ? 16 : 32, axis=-45, rad=Math.PI/180;
  const face=(deg:number,half:number):Wall=>{ const t=deg*rad, m:P=[Math.sin(t),-Math.cos(t)], u:P=[-Math.cos(t),-Math.sin(t)], at=(a:number,d:number):P=>[c[0]+m[0]*(R-d)+u[0]*a,c[1]+m[1]*(R-d)+u[1]*a]; return wallOf(kit,[at(-half,0),at(half,0),at(half,1),at(-half,1)],0); };
  const body=(r0:number,r1:number,y0:number,y1:number,mat:string,caps:[boolean,boolean]=[true,true])=>{ kit.material=mat; drum(kit,c,r0,r1,y0,y1,k,caps); };
  body(R+.1,R+.1,73.6,77.08,'limeFaint'); body(R+.16,R+.16,77.08,77.24,CARVED); body(R,R,77.2,91.5,'limeSmoke'); body(R+.22,R+.22,79.5,79.82,CARVED); body(R+.1,R+.1,90.9,91.1,CARVED); body(R+.12,R+.34,91.5,91.95,CARVED); body(R+.34,R+.34,91.95,92.1,CARVED);
  for(const [r0,r1,y0,y1] of [[R+.42,2.35,92.1,93.1],[2.35,1.65,93.1,94.3],[1.65,.85,94.3,95.75],[.85,.22,95.75,96.85]] as const) body(r0,r1,y0,y1,'tile',[y0<92.2,false]); body(.22,.03,96.85,97.35,CARVED,[false,true]);
  const window=(f:Wall,half:number,y0:number,y1:number)=>{ const m=f.l/2; kit.material=CARVED; for(const g of [-1,1]) f.block(m+g*(half+.09)-.09,m+g*(half+.09)+.09,y0,y1,-.1,.12); f.block(m-half-.18,m+half+.18,y1,y1+.2,-.1,.14); kit.material='glass'; f.panel(m-half,m+half,y0,y1,.05);
    kit.material='limeButter'; for(const a of [-half,-.03,half-.06]) f.block(m+a,m+a+.06,y0,y1,.05,.09); for(const y of [y0+.55,y1-.5]) f.block(m-half,m+half,y,y+.05,.05,.085); if(!detail) for(const a of [-half/2,half/2]) f.block(m+a-.012,m+a+.012,y0+.6,y1,.05,.075); };
  for(const y of [79.85,82.98,86.12]) {
    for(const a of [-29,0,29]) window(face(axis+a,.9),.5,y,y+2.1);
    kit.material=CARVED; const n=detail ? 6 : 12, step=150/n;
    for(let i=0;i<n;i++) { const f=face(axis-75+(i+.5)*step,(R+.7)*Math.tan(step/2*rad)); kit.material=CARVED; f.block(0,f.l,y-.2,y,-.1,.75); f.block(.06,f.l-.06,y-.38,y-.2,-.1,.5); f.block(0,f.l,y,y+.13,.5,.66); f.block(0,f.l,y+.78,y+.92,.48,.69);
      if(detail) f.block(0,f.l,y+.13,y+.78,.56,.6); else for(const t of [.17,.5,.83]) drum(kit,f.point(f.l*t,.58),.07,.05,y+.13,y+.78,6,[false,false]); } }
  // A little pediment over the middle window of the top floor.
  { const f=face(axis,1); kit.material=CARVED; f.block(.1,1.9,88.5,88.68,-.1,.3); gablet(kit,f,.2,1.8,88.68,.45,.26); }
  const d=face(axis,1.1); kit.material=CARVED; d.block(.25,.5,74.6,77.6,-.1,.2); d.block(1.7,1.95,74.6,77.6,-.1,.2); d.block(.25,1.95,78.3,78.5,-.1,.26); archivolt(kit,d,1.1,77.6,.6,.25,.2,detail);
  kit.material='timber'; d.block(.5,1.7,75,77.6,-.1,.12); kit.material='dark'; d.block(1.085,1.115,75,77.6,.12,.125); for(const u of [.62,1.22]) d.panel(u,u+.36,76.2,77.5,.13);
  { const m=detail ? 8 : 16, [nx,nz]=d.n, v=(t:number,q:number)=>{ const [x,z]=d.point(1.1-q*Math.cos(t),.125); return new Vector3(x,77.6+q*Math.sin(t),z); }; kit.material='glass'; for(let i=0;i<m;i++) kit.tri(v(0,0),v(i/m*Math.PI,.6),v((i+1)/m*Math.PI,.6),new Vector3(nx,0,nz)); }
  kit.material=CARVED; d.block(.2,2,74.2,75,-.1,.4); for(const a of [-42,42]) { const f=face(axis+a,.7); ringed(kit,f,.7,78.1,.36,.14,detail); }
};
/** Stone finial on the roof edge over a pier. */
const finial=(kit:MeshKit,f:Wall,u:number,y:number,detail:number)=>{ kit.material=CARVED; f.slab(u-.24,u+.24,y,y+.45,-.3,.18); const c=f.point(u,-.06), n=detail ? 6 : 12; drum(kit,c,.2,.12,y+.45,y+.7,n); drum(kit,c,.24,.03,y+.7,y+1.5,n); };

const HOTEL=[1.15,3.45,5.7,8], STONEHOTEL=[1.95,4.25,6.4,8.6], LONG=[1.1,3.45,5.72,8], TALL=[1.6,3.9,6.2,8.45];
const grey:Partial<Look>={wall:'limeSmoke',band:CARVED,wide:.1,frame:'limeButter'};
// 657: one bay of its two fronts, the middle of the bay at `u`.
const side657=(at:{small:readonly number[];wide:number;ends:readonly (readonly [number,boolean])[];ground:readonly Hole[]})=>[
  at.ground,
  [...at.small.map(u=>win(u,.58,80.6,82,{rise:.2,grid:[4,4]})),glass(at.wide,.75,79.85,81.95,'limeButter',{rise:.3}),...at.ends.map(([u,rail])=>rail ? glass(u,.9,79.85,81.95,'limeButter',{rise:.3}) : win(u,.9,80.6,82,{rise:.25,grid:[5,4]}))],
  [...at.small.map(u=>win(u,.5,83.75,85.15,{grid:[4,3]})),glass(at.wide,.72,82.98,85,'limeButter'),...at.ends.map(([u])=>glass(u,.88,82.98,85.1,'limeButter'))],
  [...at.small.map(u=>win(u,.5,87,88.3,{rise:.25,grid:[4,3]})),glass(at.wide,.7,86.12,88,'limeButter'),...at.ends.map(([u])=>glass(u,.88,86.12,88.15,'limeButter',{rise:.3}))]].map(r=>[...r].sort((a,b)=>a.u-b.u));
const draw657=(kit:MeshKit,f:Wall,detail:number,x:{small:readonly number[];wide:number;balconies:readonly (readonly [number,number])[];piers:readonly number[]})=>{
  piers(kit,f,x.piers,.55,79.9,90.5,.16,CARVED);
  band(kit,f,79.5,79.82,.24,CARVED); band(kit,f,85.75,85.9,.1,CARVED); band(kit,f,90.25,90.75,.36,CARVED,0,x.wide-1.9); band(kit,f,90.25,90.75,.36,CARVED,x.wide+1.9);
  // Foot of pale ashlar.
  band(kit,f,77.08,77.24,.16,CARVED); band(kit,f,73.6,77.08,.1,'limeFaint'); if(!detail) courses(kit,f,0,f.l,75.2,77.05,.108,.6);
  for(const [u,storey] of x.balconies) stoneBalcony(kit,f,u-1.5,u+1.5,[79.85,82.98,86.12][storey],detail);
  for(const u of x.small) { head(kit,f,u,.5,82.3,CARVED); kit.material=CARVED; f.block(u-.75,u+.75,80.15,80.42,0,.12); f.block(u-.4,u+.4,79.98,80.15,0,.12); }
  // The middle bay lies back under an arch; its stone frame stands before the wall.
  for(const [y,r] of [[82.05,.25],[85.15,.25]] as const) { kit.material=CARVED; for(const k of [-1,1]) f.block(x.wide+k*1.12-.13,x.wide+k*1.12+.13,y-2.1,y,0,.14); f.block(x.wide-1.25,x.wide+1.25,y+r,y+r+.24,0,.16); }
  wave(kit,f,x.wide,1.9,90.75,.85,'limeSmoke',detail);
};
const pair=(at:readonly number[])=>at.map(u=>arch(u,.34,77.34,78.85,{frame:'doorMaroon'}));

const sheets=new Map<number,Sheet>([
  // 657. The corner with the round bay: stone balconies one over another, pairs of round-headed lights on the ground floor.
  [893016702,{over:[79.7,82.9,86.05],rows:{
    0:side657({small:[9.35,15.95],wide:12.75,ends:[[5.5,true],[19.75,true]],ground:[win(5.35,.78,77.35,78.55,{grid:[6,3]}),...pair([8.75,9.75,12.25,13.15,15.35,16.3]),door(19.8,.65,76.24,78.56,'timber')]}),
    5:side657({small:[5.4,10.9],wide:8.05,ends:[[1.95,false],[14.1,true]],ground:[door(.62,.38,77,79.2,'doorMaroon'),win(1.95,.72,77.4,78.66,{grid:[6,3],frame:'doorMaroon'}),win(3.5,.3,77.37,79.2,{frame:'doorMaroon'}),...pair([4.9,5.9,7.65,8.65,10.4,11.35]),win(14.1,.78,77.35,78.6,{grid:[6,3]})]}),
    6:[none,none,none,none],7:[none,none,none,none]},
    look:{...grey,scrolls:undefined,tileMedallions:undefined,balustrade:false},
    draw:({kit,side,detail})=>{ const f=side(0), g=side(5);
      draw657(kit,f,detail,{small:[9.35,15.95],wide:12.75,balconies:[5.5,12.75,19.75].flatMap(u=>[0,1,2].map(i=>[u,i] as const)),piers:[3.3,7.1,17.75,22.25]});
      draw657(kit,g,detail,{small:[5.4,10.9],wide:8.05,balconies:[[1.95,1],[1.95,2],...[8.05,14.1].flatMap(u=>[0,1,2].map(i=>[u,i] as const))],piers:[.02,3.2,12.35,15.8]});
      grate(kit,f,4.7,5.9,75.55,76.2,.11,detail); for(const u of [8.6,10.4,12.9,14.7,16.5]) grate(kit,f,u,u+.4,76.1,76.35,.11,1); for(const u of [5,7.4,9.6,11.6]) grate(kit,g,u,u+.45,76.35,76.62,.11,1);
      tower(kit,[514.6,121.35],detail); for(const u of [3.57,7.37,18.02,22.5]) finial(kit,f,u,90.75,detail); for(const u of [.3,3.47,12.62,15.9]) finial(kit,g,u,90.75,detail);
      kit.material=CARVED; f.block(18.85,20.75,78.7,78.95,0,.3); g.block(1.05,2.9,78.85,79,0,.24); }}],
  // 3039. The yellow half of the hotel: a wide way down to the garage, carved heads on the first floor, brackets under the cornice.
  [568880714,{over:[80.54,84.22],rows:{0:[
      [boards(2.45,1.35,79.85,'dark',{y0:76.55,raisedEntry:true}),win(5.75,.5,77.95,79.85),glass(7.95,.58,77.2,79.85,'white',{raisedEntry:true})],
      HOTEL.map(u=>win(u,.5,81.66,83.2,{rise:.2})),HOTEL.map(u=>win(u,.48,85.2,86.8))]},
    look:{wall:'limeHoney',band:STONE,wide:.26},
    draw:({kit,side,detail})=>{ const f=side(0); between(kit,f,[[0,.9],[5.05,7.3],[8.6,f.l]],76,77.85,.08,STONE); band(kit,f,80.4,80.7,.16); band(kit,f,84.1,84.32,.12);
      kit.material=STONE; for(const u of HOTEL) { f.block(u-.78,u+.78,80.72,81.5,0,.07); f.block(u-.5,u+.5,80.9,81.3,.07,.11); f.block(u-.62,u+.62,83.62,83.85,0,.13); f.block(u-.3,u+.3,83.85,84.02,0,.13); f.block(u-.78,u+.78,86.98,87.14,0,.16); }
      for(const u of [5.75,7.95]) head(kit,f,u,.5,79.95); f.block(.95,3.95,80,80.2,0,.14);
      kit.material='doorMaroon'; f.block(0,f.l,87.95,88.15,0,.05); kit.material=STONE; for(let u=.12;u<f.l-.1;u+=detail ? 1.3 : .42) f.block(u,u+.16,87.95,88.3,.05,.28);
      band(kit,f,88.3,88.5,.34); band(kit,f,88.5,89.05,.12); band(kit,f,89.05,89.22,.3);
      kit.material='glass'; for(const u of [3.55,5.95]) f.panel(u-.42,u+.42,89.95,90.85,-.24); kit.material='white'; for(const u of [3.55,5.95]) for(const k of [-.46,-.03,.4]) f.block(u+k,u+k+.06,89.9,90.9,-.25,-.2); }}],
  // 2850. The stone half: maroon panels between the piers, three arched lights over little balustrades, a tall attic window at the left.
  [208506515,{over:[81.31,84.91],rows:{0:[
      [door(1.95,.58,77.75,80.75,'timber'),...STONEHOTEL.slice(1).map(u=>win(u,.52,78.75,80.8))],
      [win(1.95,.5,82.2,84.15),...STONEHOTEL.slice(1).map(u=>arch(u,.48,82.2,83.65))],STONEHOTEL.map(u=>win(u,.47,85.8,87.5))]},
    look:{wall:'limeFaint',band:CARVED,wide:.2},
    draw:({kit,side,detail})=>{ const f=side(0); between(kit,f,[[0,1.15],[2.75,f.l]],76.4,78.5,.12,STONE); band(kit,f,81.1,81.5,.2,CARVED); band(kit,f,84.7,85.05,.2,CARVED); band(kit,f,88.45,88.9,.2,CARVED); band(kit,f,88.9,89.5,.4,CARVED);
      if(!detail) for(const [a,b] of [[0,1.2],[2.7,f.l]]) courses(kit,f,a,b,78.5,81.1,.01,.42);
      for(const [i,u] of [.55,2.95,5.05,7.25,9.35].entries()) { kit.material='doorMaroon'; f.block(u,u+.5,82,84.5,0,.03); f.block(u,u+.5,85.3,88.3,0,.03); kit.material=CARVED; f.block(u+.12,u+.38,81.5,84.7,0,.16); f.block(u+.12,u+.38,85.05,88.45,0,.16); if(i) { kit.material='doorMaroon'; for(const y of [78.9,79.7,80.5]) f.block(u+.05,u+.45,y,y+.35,0,.03); } }
      for(const u of STONEHOTEL.slice(1)) { balusters(kit,f,u-.65,u+.65,81.5,detail,.02,.16,.66,CARVED); head(kit,f,u,.5,80.9,CARVED); }
      kit.material=CARVED; f.block(1.05,2.85,80.85,81.05,0,.3); gablet(kit,f,1.25,2.65,81.05,.55,.26); for(const u of [1.15,2.55]) f.block(u,u+.2,77.7,80.85,0,.2);
      // The attic window and the bull's eye.
      f.slab(.9,2.55,89.5,91.5,-.1,.16); f.slab(.75,2.7,91.5,91.7,-.1,.26); gablet(kit,f,.95,2.5,91.7,.4,.2); kit.material='glass'; f.panel(1.3,2.15,89.85,91.2,.17); kit.material='white'; for(const u of [1.3,1.7,2.09]) f.block(u,u+.06,89.85,91.2,.17,.2); f.block(1.3,2.15,90.75,90.81,.17,.2);
      ringed(kit,f,6.25,90.1,.34,-.14,detail); }}],
  // 2106. Four bays on four floors, the iron balconies changing places from floor to floor.
  [1718422634,{over:[81.82,85.2,88.55],rows:{0:[
      [...TALL.slice(0,3).map(u=>win(u,.47,79.38,80.95)),door(8.45,.52,78.3,80.97,'doorGreen')],
      TALL.map((u,i)=>i%3 ? win(u,.45,82.87,84.4) : glass(u,.45,82.05,84.4)),TALL.map((u,i)=>i%3 ? glass(u,.45,85.72,87.9) : win(u,.42,86.45,87.9)),TALL.map((u,i)=>i%3 ? win(u,.43,89.7,91.15) : glass(u,.45,89,91.15))]},
    look:{wall:'limeButter',band:STONE,wide:.2},
    draw:({kit,side,detail})=>{ const f=side(0); between(kit,f,[[0,7.7],[9.2,f.l]],76.9,78.9,.07,STONE); piers(kit,f,[0,f.l-.4],.4,78.9,92.4,.08); band(kit,f,81.5,81.75,.13); band(kit,f,88.3,88.5,.13); band(kit,f,91.9,92.05,.1); f.slab(0,f.l,92.25,92.9,-.3,.34);
      for(const [i,u] of TALL.entries()) { for(const y of [84.42,91.17]) head(kit,f,u,.45,y); if(i%3) for(const y of [82.55,89.38]) { kit.material=STONE; f.block(u-.62,u+.62,y,y+.13,0,.14); } else { iron(kit,f,u-.95,u+.95,82.05,detail); iron(kit,f,u-.95,u+.95,89,detail); head(kit,f,u,.45,87.95); } }
      iron(kit,f,2.95,7.15,85.7,detail,.75); kit.material=STONE; f.block(3.1,7,88.05,88.2,0,.15); head(kit,f,8.45,.52,81); }}],
  // 3520. Green shutters behind a row of iron balconies, new rafters under wide eaves.
  [1713292558,{over:[82.7,86.7],rows:{0:[
      [door(1.05,.55,78.7,81.83,'doorGreen'),win(3.45,.5,79.93,81.9,{frame:'doorGreen'}),win(5.72,.5,79.93,81.9,{frame:'doorGreen'}),door(8,.5,79.05,81.85,'white')],
      LONG.map(u=>boards(u,.5,85.75,'doorGreen',{y0:82.97})),LONG.map(u=>win(u,.46,87.58,89.35))]},
    look:{wall:'limeLemon',band:STONE,wide:.2},
    draw:({kit,side,detail})=>{ const f=side(0); gate3520(kit,f,detail); between(kit,f,[[0,.4],[1.7,7.4],[8.6,f.l]],77.8,79.5,.08,'limeFaint'); band(kit,f,82.55,82.75,.12); for(const u of LONG) { iron(kit,f,u-1.03,u+1.03,82.95,detail); head(kit,f,u,.5,85.85); }
      kit.material='timberPale'; f.slab(-.1,f.l+.1,91.02,91.1,0,1.02); for(let u=.1;u<f.l;u+=detail ? 1.5 : .48) f.slab(u,u+.1,90.86,91.02,0,.98); f.slab(-.1,f.l+.1,90.9,91.14,.98,1.04); kit.material='tile'; f.slab(-.12,f.l+.12,91.14,91.24,0,1.1); }}],
  // 4365. Green joinery, a wide garage door with a stone frame.
  [1653062795,{over:[82.97,86.5],rows:{0:[
      [boards(3.2,1.55,82.1,'doorGreen',{y0:79.55,rise:.15,raisedEntry:true}),door(6.62,.52,79.72,82.1,'doorGreen',{rise:.2})],
      [win(2,.47,84.08,85.55,{rise:.15,frame:'doorGreen'}),glass(4.33,.5,83.15,85.55,'doorGreen',{rise:.15}),win(6.66,.47,84.08,85.55,{rise:.15,frame:'doorGreen'})],[2,4.33,6.66].map(u=>win(u,.46,87.35,88.85,{rise:.14,frame:'doorGreen'}))]},
    look:{wall:'limeCream',band:STONE,wide:.2,frame:'doorGreen'},
    draw:({kit,side,detail})=>{ const f=side(0); between(kit,f,[[0,1.45],[4.95,5.9],[7.3,f.l]],78.9,79.75,.06,STONE); band(kit,f,82.86,83.02,.08); band(kit,f,89.9,90.12,.3,'doorGreen');
      kit.material='iron'; for(const y of [83.22,84.1]) f.block(3.8,4.86,y,y+.05,.04,.1); if(!detail) for(let u=3.85;u<4.85;u+=.12) f.block(u,u+.02,83.22,84.1,.05,.08); }}],
  // 3703. Three bays with the door at the right, iron brackets under the eaves.
  [83902234,{over:[83.9],rows:{0:[
      [win(2.15,.46,82.05,83.7,{rise:.15,frame:'doorMaroon'}),win(5.35,.46,82.05,83.7,{rise:.15,frame:'doorMaroon'}),door(8.1,.58,80.4,83.5,'timber',{rise:.15})],
      [win(2.05,.45,85.45,86.95,{rise:.2,frame:'doorMaroon'}),glass(5.4,.52,84.8,86.95,'doorMaroon',{rise:.2}),win(8.05,.46,85.45,86.95,{rise:.2,frame:'doorMaroon'})]]},
    look:{wall:'limeCream',band:STONE,wide:.2,frame:'doorMaroon'},
    draw:({kit,side,detail})=>{ const f=side(0); between(kit,f,[[0,7.3],[8.9,f.l]],79,81.4,.05,'limeTan'); iron(kit,f,4.4,6.4,84.78,detail);
      for(const u of [2.15,5.35]) grate(kit,f,u-.5,u+.5,80.35,80.78,.055,detail); kit.material=STONE; for(const u of [2.15,5.35]) { f.block(u-.68,u+.68,80.18,80.35,0,.08); f.block(u-.68,u+.68,80.78,80.95,0,.08); }
      kit.material='iron'; for(const u of [1.8,3.9,5.9,7.9,9.4]) { f.block(u-.02,u+.02,88.9,89.95,0,.06); f.block(u-.02,u+.02,89.85,89.95,0,.5); kit.beam(new Vector3(f.point(u,.05)[0],88.95,f.point(u,.05)[1]),new Vector3(f.point(u,.48)[0],89.88,f.point(u,.48)[1]),.04,.04,new Vector3(0,1,0)); } }}],
  // 3658. The front of the 1930s: flat piers, trough balconies, a boxed balcony over the shop door, a stepped parapet.
  [1260149717,{over:[84.1,87.7],rows:{0:[
      [door(2.4,.6,80.8,83.35,'doorRed',{transom:true}),win(5.2,.72,81.85,83.13,{grid:[4,2]}),glass(8.3,.92,80.95,82.75,'white',{raisedEntry:true})],
      [win(2.33,.42,85.25,86.6),win(5.15,.42,85.25,86.6),win(8.45,.7,85.25,86.62,{grid:[4,2]})],[win(2.33,.42,88.8,89.85),win(5.15,.42,88.8,89.85),glass(8.5,.75,87.95,90.1)]],
    // The back is not seen from a street: two conditional bays clear of the yard house.
    2:[none,rows([1.84,5.02],84.95,86.3,.5),rows([1.84,5.02],88.55,89.9,.5)]},
    look:{wall:'limeWarm',band:'limeWarm',wide:.12},
    draw:({kit,side,detail})=>{ const f=side(0), W='limeWarm', T='limeTan'; piers(kit,f,[0,3.3,6.55,f.l-.3],.3,79.3,90.9,.12,W); kit.material=T; for(const u of [1.35,4.2]) f.block(u,u+.16,84,90.9,0,.06); for(const u of [3.05,6.2]) f.block(u,u+.16,84,90.9,0,.06);
      // Parapet in three steps.
      band(kit,f,90.55,90.7,.2,T); kit.material=W; f.slab(0,f.l,90.7,91.3,-.25,.02); kit.material=T; for(const [a,b,y] of [[0,1.2,91.42],[1.2,3.6,91.3],[3.6,6.7,91.42],[6.7,f.l,91.34]]) f.slab(a,b,y-.14,y,-.3,.1);
      for(const u of [2.33,5.15]) { kit.material=W; f.block(u-.95,u+.95,84.35,84.98,0,.52); kit.material=T; f.block(u-1.02,u+1.02,84.98,85.1,0,.6); f.block(u-.7,u+.7,84.18,84.35,0,.4); f.block(u-.9,u+.9,88.3,88.66,0,.34); f.block(u-.98,u+.98,88.5,88.68,0,.42); for(const y of [86.75,90]) f.block(u-.62,u+.62,y,y+.12,0,.18); kit.material='iron'; f.block(u-.75,u+.75,85.34,85.38,.5,.54); for(const k of [-.72,-.36,0,.36,.7]) f.block(u+k,u+k+.03,85.1,85.36,.5,.54); }
      kit.material=W; f.block(7.25,9.95,84.45,85,0,.62); f.block(7.15,10.1,87.1,88.75,0,.92); kit.material=T; f.block(7.15,10.05,85,85.12,0,.7); f.block(7,10.25,88.75,88.98,0,1.05); f.block(7.35,9.9,86.95,87.1,0,.75);
      kit.material='iron'; f.block(7.2,10,89.2,89.24,.9,.94); for(let u=7.2;u<10;u+=detail ? .9 : .3) f.block(u,u+.03,88.98,89.2,.9,.94);
      grate(kit,f,4.75,5.68,80.72,80.95,.01,detail); }}],
  // 2379. The yellow house with a tower at its left end: twin doors, twin arched lights over a stone balcony.
  [382033828,{over:[84.35],rows:{0:[
      [door(1.5,.5,79.75,83.3,'doorMaroon',{transom:true}),door(2.72,.5,79.75,83.3,'doorMaroon',{transom:true}),...[5.35,6.45,8.8,11.35].map(u=>win(u,.42,81.7,83.5))],
      [...[1.58,2.62].map(u=>arch(u,.38,84.5,86.68,{pane:'casement'})),...[5.35,6.45,8.8,11.35].map(u=>win(u,.42,85.42,87.15))]]},
    look:{roofLightFinish:'doorMaroon',wall:'yellow',band:CARVED,wide:.1,balustrade:false},
    draw:({kit,side,detail})=>{ const f=side(0), e=side(3), v=(u:number,y:number)=>{ const [x,z]=e.point(u,.02); return new Vector3(x,y,z); }, out=new Vector3(e.n[0],0,e.n[1]);
      // The bare end over the garden of the restaurant is white.
      kit.material='limeOld'; kit.quad(v(.04,76.4),v(6.25,76.4),v(6.25,92.05),v(.04,89.2),out); kit.quad(v(6.25,76.4),v(e.l,76.4),v(e.l,92.2),v(6.25,92.2),out);
      band(kit,f,77.4,80.55,.1,CARVED,4.1); band(kit,f,80.55,80.7,.16,CARVED,4.1); piers(kit,f,[.05,3.62,f.l-.42],.38,79,89,.12); band(kit,f,84.25,84.45,.12,STONE,4); band(kit,f,87.85,88.05,.12,STONE,4); band(kit,f,88.45,89.15,.3,STONE,4);
      for(const u of [5.35,6.45,8.8,11.35]) grate(kit,f,u-.4,u+.4,79.75,80.4,.105,detail); if(!detail) { kit.material='dark'; for(let u=4.3;u<f.l-.5;u+=.5) f.panel(u,u+.22,88.14,88.36,.01); }
      kit.material=CARVED; for(const [u,half] of [[5.9,1.15],[8.8,.62],[11.35,.62]]) { f.block(u-half,u+half,87.22,87.36,0,.14); f.block(u-half,u+half,83.58,83.72,0,.14); f.block(u-half,u+half,85.1,85.24,0,.14); }
      for(const u of [.92,2.02,3.24]) f.block(u,u+.18,79.5,83.4,0,.16); f.block(.75,3.6,83.4,83.72,0,.22); stoneBalcony(kit,f,.5,3.7,84.4,detail,.8);
      for(const u of [1.58,2.62]) archivolt(kit,f,u,86.68,.4,.14,.1,detail); for(const u of [1.05,2.03,3]) f.block(u,u+.16,84.5,86.7,0,.16); f.block(.85,3.4,87.3,87.5,0,.24); drum(kit,f.point(2.1,.1),.28,.2,87.75,88.2,detail ? 6 : 12); }}],
  // 4187
  [1136546501,{over:[82.5],rows:{0:[
      [win(1.9,.48,80.15,81.95,{frame:'doorGreen'}),door(4.4,.58,78.55,81.95,'doorGreen',{transom:true}),win(7.1,.48,80.15,81.95,{frame:'doorGreen'})],
      [win(1.9,.48,83.8,85.5,{rise:.2,frame:'doorGreen'}),glass(4.4,.48,83.1,85.5,'doorGreen',{rise:.2}),win(7.1,.48,83.8,85.5,{rise:.2,frame:'doorGreen'})]]},
    look:{wall:'limeCream',band:STONE,wide:.22,frame:'doorGreen'},
    draw:({kit,side,detail})=>{ const f=side(0); gates4187(kit,f,detail); between(kit,f,[[0,3.6],[5.2,f.l]],76.8,79.3,.05,'limeAsh'); band(kit,f,82.32,82.5,.12); band(kit,f,86.9,87.15,.26); piers(kit,f,[0,f.l-.25],.25,79.3,86.9,.06);
      for(const u of [1.9,7.1]) { grate(kit,f,u-.5,u+.5,78.55,78.95,.055,detail); kit.material=STONE; f.block(u-.65,u+.65,78.95,79.08,0,.08); f.block(u-.65,u+.65,78.42,78.55,0,.08); }
      iron(kit,f,3.25,5.55,83.1,detail); kit.material=STONE; for(const u of [3.95,4.65]) f.block(u,u+.2,82.55,82.95,0,.42); }}],
  // 3905
  [638107191,{over:[82.4],rows:{0:[
      [win(2.3,.46,79.8,81.68),door(5.15,.56,77.85,81.7,'doorGreen',{transom:true}),win(8,.46,79.8,81.68)],
      [glass(2.3,.48,82.98,85.55),win(5.15,.46,83.68,85.55),glass(8,.48,82.98,85.55)]]},
    look:{roofLightFinish:'doorMaroon',wall:'limeGreen',band:STONE,wide:.22},
    draw:({kit,side,detail})=>{ const f=side(0); gate3905(kit,f,detail); between(kit,f,[[0,4.4],[5.9,f.l]],76,78.6,.05,'limeAsh'); band(kit,f,86.95,87.2,.24);
      for(const u of [2.3,8]) { grate(kit,f,u-.5,u+.5,77.95,78.42,.055,detail); kit.material=STONE; f.block(u-.66,u+.66,78.42,78.56,0,.08); f.block(u-.66,u+.66,77.8,77.95,0,.08); iron(kit,f,u-1.2,u+1.2,82.95,detail); for(const k of [-.75,.5]) f.block(u+k,u+k+.25,82.35,82.8,0,.45); head(kit,f,u,.48,85.6); kit.material=STONE; f.block(u-.62,u+.62,79.4,79.55,0,.13); } head(kit,f,5.15,.46,85.6); head(kit,f,5.15,.56,81.75); kit.material=STONE; f.block(4.55,5.75,83.3,83.45,0,.13); }}],
  // 2899. Three balconies over a high door with its light apart.
  [195989733,{over:[81.95],rows:{0:[
      [win(2.42,.5,79.7,81.52,{frame:'doorGreen'}),door(5.3,.52,77.3,80.4,'doorGreen'),win(8.15,.5,79.7,81.52,{frame:'doorGreen'})],[2.42,5.3,8.15].map(u=>glass(u,.52,82.42,85,'doorGreen'))]},
    look:{wall:'rose',band:STONE,wide:.22,frame:'doorGreen'},
    draw:({kit,side,detail})=>{ const f=side(0); between(kit,f,[[0,4.6],[6,f.l]],75.2,78,.06,STONE); piers(kit,f,[0,f.l-.3],.3,78,86.2,.05,'limeCream'); kit.material='limeCream'; f.slab(0,f.l,86.2,86.72,-.3,.28);
      for(const u of [2.42,5.3,8.15]) { iron(kit,f,u-1.22,u+1.22,82.4,detail); head(kit,f,u,.52,85.05); } for(const u of [2.42,8.15]) { grate(kit,f,u-.5,u+.5,77.3,77.88,.065,detail); kit.material=STONE; f.block(u-.64,u+.64,79.35,79.5,0,.13); }
      kit.material=STONE; f.block(4.55,6.05,80.62,81.72,0,.07); kit.material='dark'; f.panel(4.8,5.8,80.78,81.55,.075); kit.material='iron'; for(let u=4.9;u<5.8;u+=.18) f.block(u,u+.02,80.78,81.55,.075,.1); }}],
  // 2185. The long side of the corner house: carved aprons and heads.
  [1550382415,{over:[87.1],rows:{...Object.fromEntries(([[0,[2.5,5.75,9]],[3,[3.65,6.9,10.15]]] as const).map(([k,at])=>[k,[at.map(u=>win(u,.5,83.8,85.65)),at.map(u=>win(u,.5,87.6,89.5))]])),
    4:[[arch(1.42,.58,82.3,85.5,{pane:'door',colour:'glass',raisedEntry:true,surveyedEntry:true})],[arch(1.42,.48,87.3,89.1)]],5:[none,none],1:[none,none],2:[none,none]},
    look:{balustrade:false,wide:.24,band:STONE,wall:'limeIce',corners:undefined},
    draw:({kit,side,detail})=>{ for(const [f,at] of [[side(0),[2.5,5.75,9]],[side(3),[3.65,6.9,10.15]]] as const) {
        band(kit,f,79.5,82.95,.08,'limeTan'); band(kit,f,82.95,83.12,.15,OLD); band(kit,f,83.12,83.6,.06,'limeTan'); band(kit,f,86.6,86.8,.16,STONE); band(kit,f,87.35,87.46,.1,STONE); band(kit,f,89.95,90.1,.08); band(kit,f,90.6,91.15,.3);
        for(const u of at) { grate(kit,f,u-.45,u+.45,82.2,82.6,.085,detail); kit.material=STONE; f.block(u-.7,u+.7,86.84,87.32,0,.1); f.block(u-.5,u+.5,86.95,87.2,.1,.15); head(kit,f,u,.5,89.55); f.block(u-.78,u+.78,86,86.14,0,.2); f.block(u-.4,u+.4,86.14,86.34,0,.16); f.block(u-.2,u+.2,86.34,86.5,0,.14); f.block(u-.5,u+.5,83.22,83.5,.06,.1); } }
      piers(kit,side(0),[side(0).l-.5],.5,83.1,90.6,.08);
      // Stone faces of the dormers on both street sides: pilasters with scrolls, two lights, a broken head.
      for(const [f,u] of [[side(0),6.13],[side(3),6.9]] as const) { kit.material=CARVED; for(const [x0,x1] of [[-1.05,-.72],[-.06,.06],[.72,1.05]]) f.slab(u+x0,u+x1,91.2,93.55,-.36,-.24); f.slab(u-1.05,u+1.05,91.2,92,-.36,-.26); f.slab(u-1.2,u+1.2,93.55,93.8,-.36,-.08); f.slab(u-.5,u+.5,93.8,94.25,-.36,-.2); f.slab(u-.25,u+.25,94.25,94.65,-.36,-.18); kit.material='glass'; f.panel(u-.72,u+.72,92,93.55,-.3); kit.material='white'; for(const k of [-.72,-.13,.06,.65]) f.slab(u+k,u+k+.07,92,93.55,-.3,-.27); for(const k of [1.25]) f.slab(u-.72,u+.72,92-.0+k,92.07+k,-.3,-.27);
        kit.material=CARVED; for(const k of [-1.18,1.18]) drum(kit,f.point(u+k,-.3),.16,.1,91.2,92.1,n(detail)); }
      // The corner is all stone: the arched door, a carved panel beside it, a balcony round both and a short balustrade over the cornice.
      const a=side(4), b=side(5), m=n(detail);
      for(const [f,panels] of [[a,[[.28,.6]]],[b,[[.45,2.25]]]] as const) { band(kit,f,79.5,82.3,.16,CARVED,0,f===a ? .7 : f.l); if(f===a) band(kit,f,79.5,82.3,.16,CARVED,2.14); band(kit,f,86.1,86.3,.16,CARVED); band(kit,f,86.3,86.72,.34,CARVED); band(kit,f,89.95,90.1,.16,CARVED); band(kit,f,90.5,91.2,.38,CARVED);
        between(kit,f,f===a ? [[0,.72],[2.12,f.l]] : [[0,f.l]],82.3,86.1,.03,STONE); between(kit,f,f===a ? [[0,.8],[2.04,f.l]] : [[0,f.l]],86.7,89.95,.03,STONE);
        kit.material=CARVED; for(const [u0,u1] of panels) for(const [y0,y1] of [[82.5,84.75],[84.95,85.9],[87.7,89.7]]) { f.block(u0,u1,y0,y0+.07,0,.09); f.block(u0,u1,y1-.07,y1,0,.09); for(const u of [u0,u1-.07]) f.block(u,u+.07,y0,y1,0,.09); }
        balusters(kit,f,.1,f.l-.1,86.72,detail,.2,.34,1,CARVED); balusters(kit,f,.1,f.l-.1,91.2,detail,-.1,.06,.85,CARVED); }
      for(const y of [85.5,89.1]) { archivolt(kit,a,1.42,y,y<86 ? .58 : .48,.17,.14,detail); kit.material=CARVED; a.block(1.32,1.52,y+.6,y+.9,0,.2); }
      // Carved shafts at the ends and where the two faces meet.
      const c=(f:Wall,u:number,out:number)=>f.point(u,out); kit.material=CARVED;
      for(const q of [c(a,.05,.02),c(b,.02,.05),c(b,b.l-.05,.02)]) { drum(kit,q,.24,.24,79.5,82.4,m); drum(kit,q,.17,.17,82.4,86,m); drum(kit,q,.3,.3,86,86.72,m); drum(kit,q,.16,.16,86.72,90.1,m); drum(kit,q,.34,.34,90.1,91.2,m); drum(kit,q,.2,.2,91.2,92.2,m); } }}],
  // 476
  [1998511575,{parts:true,rows:{0:[[]],2:[none],1:[none],3:[none],4:[none],5:[none]},look:{wall:'limeFaint',band:STONE,wide:.06,frame:'timberDark'},
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeTan'; f.block(0,.35,79.2,82.75,0,.07); f.block(3,3.9,79.2,82.75,0,.07); f.block(.35,3,82.3,82.75,0,.07); kit.material=OLD; f.block(0,3.95,82.75,82.95,0,.2);
      balusters(kit,f,0,3.95,82.95,detail,-.16,.06,.95,OLD);
      // The pavilion behind its garden wall: timber fascia, black glazing; the wall with its piers stands in the line of the street.
      kit.material='timberPale'; f.slab(3.95,f.l,82.55,83.1,-1.64,-1.55); kit.material='lead'; f.slab(3.95,f.l,83.1,83.32,-1.65,-1.3);
      kit.material='limeFaint'; f.slab(3.95,5.5,79.2,81.15,.05,.3); f.slab(7.1,f.l,79.2,81.15,.05,.3); kit.material=OLD; f.slab(3.95,5.5,81.15,81.27,.02,.34); f.slab(7.1,f.l,81.15,81.27,.02,.34);
      for(const u of [4,5.25,6.75,11]) { kit.material=OLD; f.slab(u,u+.4,79.2,82.5,.05,.42); f.slab(u-.07,u+.47,82.5,82.68,.02,.48); drum(kit,f.point(u+.2,.25),.2,.04,82.68,82.95,detail ? 4 : 8); }
      kit.material='iron'; for(const [a,b,y0] of [[4.4,5.25,81.27],[7.15,11,81.27],[5.65,6.75,79.9]]) { for(const y of [y0+.1,82.2]) f.block(a,b,y,y+.04,.16,.2); if(!detail) for(let u=a+.06;u<b;u+=.13) f.block(u,u+.02,y0,82.4,.17,.19); }
      // Four glazed lanterns on the roof.
      for(const u of [4.5,6.1,7.9,9.5]) for(const v of [-2.9]) { kit.material='glass'; f.slab(u,u+1.3,83.3,84.05,v-1.2,v); kit.material='lead'; f.slab(u-.1,u+1.4,84.05,84.15,v-1.3,v+.1); f.slab(u+.3,u+1,84.15,84.4,v-.95,v-.25); for(const k of [0,.62,1.24]) f.slab(u+k,u+k+.06,83.3,84.05,v,v+.03); } }}],
  // 2242. Four bays: the door in the second, a garage under the last with a French window over it, tiles in the frieze.
  [1020801593,{over:[78.1],rows:{0:[
      [win(2.65,.45,75.6,77.4),door(5.4,.5,73.95,76.95,'doorMaroon'),win(8.05,.45,75.6,77.5),boards(12.05,1.35,75.05,'doorMaroon',{y0:73.15,raisedEntry:true})],[2.7,5.4,8.05,12.05].map(u=>win(u,.45,79.25,81.03))]},
    look:{wall:'limeCream',band:OLD,wide:.2},
    draw:({kit,side,detail})=>{ const f=side(0); porch2242(kit,f,detail); between(kit,f,[[0,4.8],[6,10.6],[13.5,f.l]],71.8,74.55,.05,'limeFaint'); band(kit,f,78,78.17,.12,STONE); band(kit,f,82.32,82.5,.24,STONE); piers(kit,f,[9.9,f.l-.35],.28,74.6,81.9,.05,'limeFaint');
      // Tiled frieze: amber rings on green.
      kit.material='azulejoTeal'; f.block(0,f.l,81.92,82.32,0,.03); if(!detail) for(let u=.25;u<f.l-.2;u+=.42) { kit.material='limeHoney'; f.block(u-.13,u+.13,81.99,82.25,.03,.035); kit.material='azulejoUmber'; f.block(u-.06,u+.06,82.06,82.18,.035,.04); }
      for(const u of [2.7,5.4,8.05,12.05]) { head(kit,f,u,.45,81.05,OLD); kit.material='iron'; for(const y of [79.3,79.55]) f.block(u-.45,u+.45,y,y+.04,.04,.1); } for(const u of [2.65,8.05]) { head(kit,f,u,.45,77.5,OLD); grate(kit,f,u-.5,u+.5,73.95,74.28,.055,detail); }
      // The French window over the garage belongs to the half floor: it is drawn on the wall.
      kit.material=OLD; f.block(11.15,12.95,75.55,77.75,0,.05); head(kit,f,12.05,.6,77.55,OLD); kit.material='glass'; f.panel(11.4,12.7,75.6,77.5,.055); kit.material='white'; for(const u of [11.4,12.02,12.64]) f.block(u,u+.07,75.6,77.5,.055,.09); f.block(11.4,12.7,77.43,77.5,.055,.09);
      kit.material=OLD; f.block(10.35,13.75,75.32,75.5,0,.55); f.slab(10.4,13.7,75.5,75.66,.42,.52); f.slab(10.4,13.7,75.98,76.12,.4,.54); for(const u of [10.4,11.4,12.55,13.45]) f.slab(u,u+.25,75.66,75.98,.42,.52); for(const u of [10.4,13.58]) f.slab(u,u+.12,75.5,76.12,0,.42); }}],
  ...([767582810,1158886649,209167403,570886593,1057171661] as const).map((seed):[number,Sheet]=>[seed,{rows:{},look:{wall:'limeCream',band:'limeCream',wide:.1}}]),
  [2043779817,{rows:{},look:{wall:'limeOld',band:STONE,wide:.14}}],
]);

// 1977. The two fronts on the square meet at a cut corner with the door under the dome; those on the streets stay as they were.
sheets.set(503827751,{rows:{
    0:[[win(1.9,.52,84.9,86.6,{rise:.3}),door(4.6,.6,83.35,86.6,'timberDark',{rise:.3,transom:true}),win(7.25,.52,84.9,86.6,{rise:.3}),win(9.85,.52,84.9,86.6,{rise:.3})],[1.9,4.6,7.25,9.85].map(u=>win(u,.52,88.42,90.5))],
    1:[[win(2.16,.52,84.9,86.6,{rise:.3}),win(4.6,.52,84.9,86.6,{rise:.3})],[win(2.16,.52,88.42,90.67),win(4.6,.52,88.42,90.67)]],
    2:[[door(1.74,.62,83.35,86.7,'timberDark',{rise:.3,transom:true})],[win(1.93,.55,88.42,90.67)]],
    3:[[win(1.95,.52,84.9,86.6,{rise:.3}),win(4.35,.52,84.9,86.6,{rise:.3})],[win(1.95,.52,88.42,90.67),win(4.35,.52,88.42,90.67)]],
    4:[[1.25,3.7,6.15,8.75].map(u=>win(u,.52,84.9,86.6,{rise:.3})),[1.25,3.7,6.15,8.75].map(u=>win(u,.52,88.42,90.5))],5:[[win(6.64,.49,84.6,86.3)],[win(6.64,.49,88.5,90.3)]],9:[none,none]},
    look:{wall:'yellow',band:STONE,wide:.2,frame:'timberDark'},
    draw:({kit,side,detail})=>{ const m=side(2); fence1977(kit,detail);
      // The steps from the garden to the door on the street side, between two stone cheeks.
      const w=side(0); kit.material=STONE; for(let i=0;i<11;i++) w.block(3.95,5.25,79.5,83.33-i*.17,0,.9+i*.28); for(const u of [3.7,5.25]) for(let i=0;i<4;i++) w.block(u,u+.25,79.5,83.75-i*.5,0,1+i*.8);
      // The dome of scale tiles over the door, 4.2 m across on the photograph from Rua de Tomar, its top at 96 for the laser; a round light in front.
      const c=m.point(1.93,-2), n=detail ? 8 : 16; kit.material='yellow'; drum(kit,c,1.95,1.95,92.6,94.3,n); kit.material=STONE; drum(kit,c,2.12,2.12,94.3,94.45,n); kit.material='tile';
      for(let i=0;i<8;i++) { const t=(a:number)=>a*Math.PI/16; drum(kit,c,2.08*Math.cos(t(i)),Math.max(.02,2.08*Math.cos(t(i+1))),94.45+1.8*Math.sin(t(i)),94.45+1.8*Math.sin(t(i+1)),n,[false,i===7]); }
      kit.material=STONE; m.block(1.43,2.43,93.6,94.6,-.3,.05); ringed(kit,m,1.93,94.85,.36,.12,detail); kit.material=STONE; for(let i=0;i<6;i++) m.block(.6-i*.12,2.88+i*.12,79.5,83.3-i*.3,0,1+i*.3);
      for(const k of [0,1,2,3,4]) { const f=side(k); band(kit,f,79.5,83.3,.06,'limeTan'); band(kit,f,83.3,83.42,.1); band(kit,f,87.42,87.75,.14); band(kit,f,91.1,91.35,.1); band(kit,f,92.1,92.3,.12); band(kit,f,92.3,92.75,.3); for(const u of !k ? [1.9,4.6,7.25,9.85] : k===4 ? [1.25,3.7,6.15,8.75] : k===1 ? [2.16,4.6] : k===3 ? [1.95,4.35] : [1.93]) { kit.material='iron'; for(const y of [88.5,88.95]) f.block(u-.5,u+.5,y,y+.035,.03,.07); if(!detail) for(let a=u-.48;a<u+.5;a+=.12) f.block(a,a+.018,88.5,88.95,.04,.06); kit.material=STONE; f.block(u-.16,u+.16,90.72,90.98,0,.14); } } }});

export const herculano560Seeds=[...sheets.keys()];
export const herculano560=(h:House,look:Look):Look=>{
  const sheet=sheets.get(h.seed), b=bodies.get(h.seed);
  if(!sheet || !h.outline || (b && !h.lidar)) return look;
  // The storeys end where the eaves of the surveyed roof are.
  const all=sum(look.floors), ups=(sheet.over ?? []).map(y=>y-h.floor), from=[0,...ups], floors=b ? b.storeys.map((y,i)=>i ? y : y+b.was-h.floor) : !sheet.over ? [...look.floors] : from.map((y,i)=>(from[i+1] ?? all)-y);
  const over=floors.map((_,i)=>h.floor+sum(floors.slice(0,i)));
  const rows=Object.fromEntries(Object.entries(sheet.rows).map(([k,storeys])=>[k,storeys.map((r,i)=>r.map(o=>({...o,y0:o.y0-over[i],y1:o.y1-over[i]})))]));
  const made=dress(h,look,{floors,rows,look:sheet.look,draw:sheet.draw,parts:sheet.parts});
  if(h.seed!==1998511575) return made;
  const {holes}=made;
  return {...made,holes:(s,i,l)=>s.edge!==0 ? (s.edge==null || s.edge<0 ? [] : holes(s,i,l)) : i ? [] : (l<5 ? [boards(1.68,1.3,82.3-h.floor,'white',{y0:-.05+80.35-h.floor,raisedEntry:true})]
    : [.85,2.05,3.9,5.1,6.3].map(u=>win(u,.5,80.6-h.floor,82.5-h.floor))).map(o=>({...o,u:o.u-l/2}))};
};
