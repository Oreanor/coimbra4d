import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';

// Rua Lourenço de Almeida Azevedo, lower end, 2026: the row from Praça da República up to the villas in their gardens.
// Fronts off the Street View of March 2022 and September 2026, measured by rays from the camera to the wall and tied to the eaves
// of the laser of 2024; roofs off the laser. See dossiers/today/rua-lourenco-de-almeida-azevedo, ticket 601.
// Metres along each wall from its left end, seen from outside. Heights absolute in the drawings, over the floor of the storey in the rows.
export type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
type Plot = ReturnType<typeof plan>;
type Body = { was:number; floor?:number; floors:readonly number[]; lidar:(s:Plot,o:P[])=>NonNullable<House['lidar']> };
type Caps = NonNullable<CompoundRoof['caps']>;

/** Pitches from the front, back, left and right walls of a box, 0 for a gable or a party wall. Written from the corner `o`. */
export const hip=(s:Plot,o:P,[u0,u1,v0,v1]:readonly [number,number,number,number],e:number,[f,b,l,r]:readonly [number,number,number,number]):RoofPlane[]=>[
  ...(f ? [s.pitch(e-f*v0,f,0,o)] : []),...(b ? [s.pitch(e+b*v1,-b,0,o)] : []),...(l ? [s.pitch(e-l*u0,0,l,o)] : []),...(r ? [s.pitch(e+r*u1,0,-r,o)] : [])];
/** Where the line across the plot at `u` or along it at `v` meets a wall. */
export const on=(s:Plot,p:P,q:P,axis:'u'|'n',value:number):P=>{
  const o=s.at(0,0), k=(r:P)=>(r[0]-o[0])*s[axis][0]+(r[1]-o[1])*s[axis][1], t=(value-k(p))/(k(q)-k(p)); return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
};
export const level=(y:number):RoofPlane=>[0,0,y];
export const flue=(s:Plot,u:number,v:number,top:number,a=.45,b=.35)=>({ring:s.box(u-a,u+a,v-b,v+b),plane:level(top),chimney:true});
export const whole=(eaves:number,ridge:number,slopes:RoofPlane[],more:Partial<CompoundRoof>={})=>({eaves,ridge,compound:{slopes,groups:[slopes.map((_,i)=>i)],...more}});

const bodies=new Map<number,Body>([
  // 1782. The white corner of the square: the last two metres stand under a lower flat roof.
  [1501395087,{was:66.34,floors:[4.5,3.9,4.86],lidar:(s,o)=>{ const a=s.at(16.5,0), b=on(s,o[2],o[3],'u',16.5);
    return {eaves:79.6,ridge:83.1,parts:[
      {ring:[o[0],a,b,o[3]],edges:[0,-1,2,3],eaves:79.6,ridge:83.1,planes:hip(s,o[0],[0,16.5,.6,14.2],79.5,[.5,.5,0,0]),storeys:[4.5,3.9,4.86],over:[[1,77.7]]},
      {ring:[a,o[1],o[2],b],edges:[0,1,2,-1],eaves:77.7,ridge:77.7,planes:[level(77.7)],finish:'gravel',storeys:[4.5,3.9,2.96]}]}; }}],
  // 2286. Two fronts under one roof; the left end steps back behind a terrace with the round loggia.
  [1694036318,{was:67.63,floors:[6.2,4.27],lidar:(s,o)=>{ const a=s.at(4.2,0), b=s.at(4.2,1.7), c=on(s,o[3],o[0],'n',1.7), ring=[a,o[1],o[2],o[3],c,b];
    return {eaves:78.1,ridge:81.4,parts:[
      {ring,edges:[0,1,2,3,-1,-1],eaves:78.1,ridge:81.4,planes:hip(s,a,[0,19.3,0,14],78.1,[.47,.47,0,0]),storeys:[6.2,4.27],over:[[4,70.05],[5,70.05]]},
      {ring:[o[0],a,b,c],edges:[0,-1,-1,3],eaves:70.05,ridge:70.05,planes:[level(70.05)],finish:'gravel',storeys:[2.42]}]}; }}],
  // 3439. The carved front; its middle rises over the eaves.
  [1122320910,{was:68.82,floors:[6.1,4.68],lidar:(s,o)=>({...whole(79.6,83.3,hip(s,o[0],[0,11.6,0,14.4],79.6,[.5,.5,0,0]),
    {caps:[{ring:s.dormerBox(3.5,7.9,.05,6.4),plane:level(82.6),dormer:true,tiled:true,gable:.7}] as Caps})})}],
  // 2573
  [766727384,{was:70.17,floors:[5.5,3.8,5.63],lidar:(s,o)=>whole(85.1,88.5,hip(s,o[0],[0,15.7,0,13.2],85,[.48,.48,0,0]),{caps:[flue(s,.7,10.5,90.5)]})}],
  // 2382. A hip over the street half, a flat roof over the wing behind.
  [812151920,{was:71.43,floors:[3.85,3.65,4.5],lidar:(s,o)=>{ const g=on(s,o[1],o[2],'n',12.3), k=o[5];
    return {eaves:83.43,ridge:86.5,parts:[
      {ring:[o[0],o[1],g,k],edges:[0,1,-1,5],eaves:83.43,ridge:86.5,planes:[...hip(s,o[0],[0,13.9,0,12.6],83.43,[.46,.46,0,.5]),s.pitch(84.6,0,.35,o[0])],storeys:[3.85,3.65,4.5],over:[[2,82.6]]},
      {ring:[k,g,o[2],o[3],o[4]],edges:[-1,1,2,3,4],eaves:82.6,ridge:82.6,planes:[level(82.6)],finish:'gravel',storeys:[3.85,3.65,3.67]}]}; }}],
  // 2072. A hipped villa with a dormer over the door, a terrace over its back rooms.
  [1550853251,{was:74.16,floors:[5.3,5.4],lidar:(s,o)=>{
    return {eaves:84.86,ridge:88.5,parts:[
      {ring:[o[0],o[1],o[2],o[7]],edges:[0,1,-1,7],eaves:84.86,ridge:88.5,planes:hip(s,o[0],[0,12.05,0,16.3],84.86,[.56,0,.6,.6]),storeys:[5.3,5.4],over:[[2,82.8]],
        caps:[{ring:s.dormerBox(2.6,8.4,.3,4.6),plane:level(86.7),dormer:true,tiled:true,hipRise:.8},{ring:s.dormerBox(9.5,11.4,15.5,13.7),plane:level(86.9),dormer:true,tiled:true,gable:.3},flue(s,10.5,4.5,87.9)] as Caps},
      {ring:[o[7],o[2],o[3],o[4],o[5],o[6]],edges:[-1,2,3,4,5,6],eaves:82.8,ridge:82.8,planes:[level(82.8)],finish:'gravel',storeys:[5.3,3.34]}]}; }}],
  // 2559. The red villa up in the garden: the ridge runs along the front, wall 1.
  [1396319500,{was:80.14,floors:[3.05,3.11],lidar:(s,o)=>whole(86.3,90.1,hip(s,o[0],[0,15.5,0,10.6],86.3,[0,0,.5,.5]),
    {caps:[{ring:plan(o,1).dormerBox(4,5.9,.4,3.4),plane:level(88.1),dormer:true,tiled:true,gable:.6},flue(s,2.6,9.8,90.9,.9,.5)] as Caps})}],
  // Yard buildings, seen only from above
  [1659439800,{was:72.61,floor:71,floors:[3.5],lidar:()=>whole(74.5,74.5,[level(74.5)],{finish:'gravel'})}],
  [7947047,{was:72.63,floor:70.9,floors:[3.7,3.6],lidar:()=>whole(78.2,80.3,[[.313,.079,78.18]])}],
  [1618185695,{was:76.47,floor:74.2,floors:[2],lidar:()=>whole(75.9,76.6,[[-.023,.202,75.71]],{finish:'gravel'})}],
  [1658923525,{was:80.36,floors:[3.65],lidar:()=>whole(84,86.8,[[-.373,.157,86.74]])}],
  [334731811,{was:83.08,floor:82.2,floors:[1.75],lidar:()=>whole(83.9,85,[[-.184,.132,84.03]])}],
  [1795847272,{was:83.88,floor:82.4,floors:[3.1],lidar:()=>whole(85.4,87,[[-.286,.156,86.68]])}],
]);

const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<1.5 || (b.floor!=null && Math.abs(h.floor-b.floor)<.01);
export const azevedo601Seeds=[...bodies.keys()];
export const azevedo601House=(h:House):House=>{
  const o=h.outline, b=bodies.get(h.seed);
  if(!o || !b || h.front || !near(h,b)) return h;
  // What was measured is absolute: the floor goes back to the height the storeys were counted from.
  const floor=b.floor ?? b.was, up=h.floor-floor;
  return {...h,floor,foot:Math.min(h.foot,floor),floors:b.floors.length,
    ...(h.land && up ? {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']} : {}),lidar:b.lidar(plan(o),o)};
};

export const none:Hole[]=[];
const STONE='limeFaint', CARVED='stone', JOINT='limeSand', RED='doorRed';
/** Two leaves with a light over them, as the whole row has on the photographs. */
export const win=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={})=>w(u,half,y0,y1,more);
export const french=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>d(u,half,y1,{y0,glazed:true,...more});
export const arch=(u:number,half:number,y0:number,spring:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,spring,{rise:half,grid:[2,3],...more});

export const iron=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,detail:number,out=.62,props=true)=>{
  kit.material=STONE; f.block(u0,u1,at-.16,at,0,out); if(!detail&&props) for(const u of [u0+.25,u1-.43]) f.block(u,u+.18,at-.45,at-.16,0,out*.6);
  kit.material='iron'; f.block(u0+.04,u1-.04,at+.92,at+.97,out-.08,out-.03); f.block(u0+.04,u1-.04,at+.06,at+.1,out-.08,out-.03);
  for(const u of [u0+.04,u1-.09]) f.block(u,u+.05,at+.92,at+.97,0,out-.03);
  if(detail) return;
  for(let u=u0+.1;u<u1-.05;u+=.13) f.block(u-.01,u+.01,at+.06,at+.95,out-.065,out-.04);
  for(const u of [u0+.05,u1-.07]) for(let v=.12;v<out-.08;v+=.13) f.block(u,u+.02,at+.06,at+.95,v,v+.02);
};
/** Turned posts between a foot and a rail. */
export const balusters=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,detail:number,d0:number,d1:number,tall=.95,mat=STONE)=>{
  kit.material=mat; f.slab(u0,u1,at,at+.14,d0,d1); f.slab(u0,u1,at+tall-.14,at+tall,d0,d1+.03); const m=(d0+d1)/2;
  for(const u of [u0,u1-.24]) f.slab(u,u+.24,at+.14,at+tall-.14,d0,d1);
  if(detail) { f.slab(u0+.24,u1-.24,at+.14,at+tall-.14,m-.02,m+.02); return; }
  for(let u=u0+.38;u<u1-.3;u+=.24) { f.slab(u-.07,u+.07,at+.14,at+tall*.5,m-.06,m+.06); f.slab(u-.04,u+.04,at+tall*.5,at+tall-.14,m-.04,m+.04); }
};
/** A rail of slabs between posts: cut through crosswise, or a closed slab with a raised lozenge. */
export const slabs=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,detail:number,d0:number,d1:number,tall:number,open:boolean,mat=STONE)=>{
  const n=Math.max(1,Math.round((u1-u0)/1.05)), step=(u1-u0)/n, m=(d0+d1)/2, y0=at+.14, y1=at+tall-.14;
  kit.material=mat; f.slab(u0,u1,at,y0,d0,d1); f.slab(u0,u1,y1,at+tall,d0,d1+.03);
  for(let i=0;i<=n;i++) { const u=Math.min(u1-.18,Math.max(u0,u0+i*step-.09)); f.slab(u,u+.18,y0,y1,d0,d1); }
  if(!open) f.slab(u0+.1,u1-.1,y0,y1,m-.05,m+.05);
  if(detail) { if(open) f.slab(u0+.1,u1-.1,y0,y1,m-.02,m+.02); return; }
  const v=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); }, [nx,nz]=f.n, front=new Vector3(nx,0,nz), back=front.clone().negate();
  for(let i=0;i<n;i++) { const a=u0+i*step+.09, b=a+step-.18, c=(a+b)/2, y=(y0+y1)/2;
    if(!open) { kit.material=CARVED; kit.quad(v(c,y0+.05,m+.065),v(b-.1,y,m+.065),v(c,y1-.05,m+.065),v(a+.1,y,m+.065),front); kit.material=mat; continue; }
    // Two lozenges side by side, as strips crossing each other.
    for(const [l,r] of [[a,c],[c,b]]) for(const [p,q] of [[y0,y1],[y1,y0]]) 
      for(const [d,k] of [[m+.04,front],[m-.04,back]] as const) kit.quad(v(l,p,d),v(l+.07,p,d),v(r,q,d),v(r-.07,q,d),k); }
};
/** A shelf over an opening, raised in the middle. */
export const head=(kit:MeshKit,f:Wall,u:number,half:number,y:number,mat=STONE)=>{ kit.material=mat; f.block(u-half-.22,u+half+.22,y+.16,y+.3,0,.2); f.block(u-half*.45,u+half*.45,y+.3,y+.44,0,.14); };
export const courses=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,out:number,step=.45)=>{ kit.material=JOINT; for(let y=y0+step;y<y1-.05;y+=step) f.block(u0,u1,y,y+.025,0,out); };
/** Grated light of a cellar. */
export const grate=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,at:number,detail:number)=>{ kit.material='dark'; f.panel(u0,u1,y0,y1,at+.01); if(detail) return; kit.material='iron'; for(let u=u0+.1;u<u1;u+=.12) f.block(u-.01,u+.01,y0,y1,at,at+.03); };
export const gablet=(kit:MeshKit,f:Wall,u0:number,u1:number,y:number,rise:number,out:number)=>{
  const at=(u:number,v:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,v,z); }, m=(u0+u1)/2, [nx,nz]=f.n;
  kit.tri(at(u0,y,out),at(u1,y,out),at(m,y+rise,out),new Vector3(nx,0,nz));
  for(const [a,b] of [[u0,m],[u1,m]]) { const p=at(a,y,out), q=at(b,y+rise,out); kit.quad(p,q,at(b,y+rise,0),at(a,y,0),new Vector3(0,1,0)); }
};

const ringAt=([x,z]:P,r:number,y:number,n:number)=>Array.from({length:n},(_,i)=>new Vector3(x+r*Math.cos(i/n*2*Math.PI),y,z+r*Math.sin(i/n*2*Math.PI)));
export const drum=(kit:MeshKit,c:P,r0:number,r1:number,y0:number,y1:number,n:number,caps:[boolean,boolean]=[true,true])=>kit.loft(ringAt(c,r0,y0,n),ringAt(c,r1,y1,n),caps);
/**
 * The round loggia of nº 2: columns on two floors, arches between them, a steep tent of green tiles. It stands in front of
 * the recess and bows over the terrace wall: two photographs put its axis 3.05 m along the front and 0.4 m behind it.
 */
const loggia=(kit:MeshKit,c:P,detail:number)=>{
  const n=detail ? 12 : 24, r=1.05, posts=6, PALE='white';
  kit.material=STONE; drum(kit,c,r+.1,r+.1,66.6,70.05,8); kit.material=PALE;
  drum(kit,c,r+.05,r+.05,70.05,70.95,8); drum(kit,c,r+.03,r+.03,73.15,73.35,n); drum(kit,c,r+.12,r+.15,73.35,73.52,n); drum(kit,c,r-.02,r-.02,73.52,75.3,n); drum(kit,c,r+.06,r+.06,75.3,75.45,n);
  drum(kit,c,r,r,77.55,77.8,n); drum(kit,c,r+.1,r+.12,77.8,77.92,n); drum(kit,c,r,r,77.92,78.5,n); drum(kit,c,r+.15,r+.25,78.5,78.72,n);
  for(const [y0,y1] of [[70.95,73.15],[75.45,77.55]]) for(let i=0;i<posts;i++) {
    const a=i/posts*2*Math.PI, p:P=[c[0]+(r-.15)*Math.cos(a),c[1]+(r-.15)*Math.sin(a)], k=detail ? 5 : 10;
    drum(kit,p,.17,.15,y0,y0+.14,k); drum(kit,p,.11,.095,y0+.14,y1-.8,k); drum(kit,p,.11,.2,y1-.8,y1-.6,k);
    drum(kit,p,.22,.22,y1-.6,y1-.53,4);
  }
  // A curved wall with a head cut out of it between every two columns: a horseshoe below, a low arch above.
  for(const [top,low,deep] of [[73.17,.42,.45],[77.57,0,.3]]) { const steps=detail ? 6 : 14, at=(a:number,q:number,y:number)=>new Vector3(c[0]+q*Math.cos(a),y,c[1]+q*Math.sin(a));
    for(let i=0;i<posts;i++) { const mid=(i+.5)/posts*2*Math.PI, half=Math.PI/posts, head=(j:number)=>{ const t=-low+(Math.PI+2*low)*j/steps; return {t,a:mid-half*Math.cos(t),y:top-.07-deep+deep*Math.sin(t)}; };
      for(let j=0;j<steps;j++) { const p=head(j), s=head(j+1), m=(p.a+s.a)/2, out=new Vector3(Math.cos(m),0,Math.sin(m)), side=(h:typeof p,o:typeof p):[number,number]=>h.t+o.t<0 ? [mid-half,h.y] : h.t+o.t>2*Math.PI ? [mid+half,h.y] : [h.a,top+.02];
        const [pa,py]=side(p,s), [sa,sy]=side(s,p);
        for(const [q,k] of [[r,out],[r-.28,out.clone().negate()]] as const) kit.quad(at(p.a,q,p.y),at(s.a,q,s.y),at(sa,q,sy),at(pa,q,py),k);
        const e=Math.cos((p.t+s.t)/2), v=-Math.sin((p.t+s.t)/2); kit.quad(at(p.a,r,p.y),at(s.a,r,s.y),at(s.a,r-.28,s.y),at(p.a,r-.28,p.y),new Vector3(-Math.sin(mid)*e,v,Math.cos(mid)*e)); } } }
  // Medallions of the parapet and of the frieze.
  if(!detail) { kit.material=STONE; for(let i=0;i<posts;i++) { const a=(i+.5)/posts*2*Math.PI, q=(w:number,y:number)=>new Vector3(c[0]+(r+.02)*Math.cos(a)-w*Math.sin(a),y,c[1]+(r+.02)*Math.sin(a)+w*Math.cos(a)), o=new Vector3(Math.cos(a),0,Math.sin(a));
    for(const [y,h] of [[74.55,.24],[78.2,.17]]) for(let j=0;j<8;j++) { const s=j/8*2*Math.PI, t=(j+1)/8*2*Math.PI; kit.tri(q(0,y),q(h*Math.cos(s),y+h*Math.sin(s)),q(h*Math.cos(t),y+h*Math.sin(t)),o); } } }
  kit.material='ironGreen'; drum(kit,c,r-.1,.16,78.72,80.75,8); drum(kit,c,.16,.13,80.75,80.95,6); drum(kit,c,.1,.02,80.95,81.45,6);
};

const PINK=[2.1,5.7,8.4,11.8], CORAL=[1.95,5,7.55,9.95,13.45], VILLA=[3.45,6.1,9];
const fronts=new Map<number,Front>([
  // 1782. Six bays, the second and the fifth with a balcony on top, three rails side by side on the first floor.
  [1501395087,{floors:[],parts:true,rows:{0:[
      [boards(1.8,.55,3.5,RED,{y0:.03,raisedEntry:true}),...[4.3,6.7,9.05,11.6].map(u=>win(u,.55,1.3,3.5,{frame:RED})),french(14.5,.55,.47,3.5,{colour:RED,raisedEntry:true})],
      [win(1.8,.52,.95,2.75,{frame:RED}),...[4.3,6.7,9.05,11.6].map(u=>french(u,.52,.1,2.75,{colour:RED})),win(14.5,.52,.95,2.75,{frame:RED})],
      [1.8,4.3,6.7,9.05,11.6,14.5].map((u,i)=>i===1||i===4 ? french(u,.5,.1,2.65,{colour:RED}) : win(u,.48,.95,2.65,{frame:RED}))]},
    look:{wall:'limeOld',band:STONE,wide:.17,frame:RED},
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=STONE;
      for(const u of [0,16.05,f.l-.3]) f.block(u,u+(u ? .3 : .45),66.9,u>17 ? 77.4 : 79.1,0,.09);
      f.block(0,f.l,70.55,70.72,0,.14); f.block(0,f.l,74.35,74.5,0,.1); f.slab(0,16.5,79.05,79.35,-.06,.16); f.block(16.5,f.l,77.35,77.75,0,.2);
      for(const [a,b] of [[0,1.1],[2.5,13.8],[15.2,16.5]]) f.block(a,b,66,67.3,0,.05);
      iron(kit,f,3.15,5.3,70.9,detail,.6); iron(kit,f,5.3,10.3,70.9,detail,.72); iron(kit,f,10.3,12.45,70.9,detail,.6); iron(kit,f,3.15,5.45,74.76,detail); iron(kit,f,10.4,12.75,74.76,detail);
      kit.material=STONE; for(const u of [4.3,6.7,9.05,11.6]) f.block(u-.75,u+.75,67.45,67.6,0,.09); }}],
  // 2286, nº 2 and nº 4. Walls of the recess come under -1.
  [1694036318,{floors:[],parts:true,rows:{0:[
      [arch(1.5,.5,3.35,4.95,{frame:'white'}),arch(3.45,.5,3.35,4.95,{frame:'white'}),boards(5.5,.55,3.2,RED,{y0:.2}),win(8.6,.5,3.25,5.2),boards(11.15,.6,4.6,'timberPale',{y0:.65,transom:true,raisedEntry:true}),win(13.65,.5,3.25,5.2)],
      [1.5,3.45,5.5,8.6,11.15,13.65].map(u=>u===11.15 ? french(u,.52,.1,3,{colour:'white'}) : win(u,.5,1.05,3)),
      ]},
    look:{wall:'limeIce',band:STONE,wide:.17},
    draw:({kit,side,detail})=>{ const f=side(0);
      // Foot of ashlar with the grates of the cellars, the terrace rail on it at the left end.
      kit.material=STONE; for(const [a,b] of [[0,9.1],[10.3,14.65],[16,f.l]]) { f.block(a,b,66.8,69.75,0,.07); if(!detail) courses(kit,f,a,b,67.2,69.7,.078); kit.material=STONE; f.block(a,b,69.75,69.92,0,.12); }
      for(const [a,b,y] of [[7.3,8.05,68.05],[12.3,13.3,68.9],[17.35,18.35,69]]) grate(kit,f,a,b,y-.35,y+.5,.085,detail);
      kit.material='timber'; f.block(5.25,6.25,67.2,69.45,.05,.09); kit.material='dark'; f.panel(5.38,6.12,67.95,69.3,.095);
      kit.material=STONE; for(const u of [4.2,10.75,f.l-.3]) f.block(u,u+.3,69.9,77.6,0,.08);
      f.block(4.2,f.l,73.55,73.8,0,.13); f.block(4.2,f.l,77.55,77.9,0,.16);
      // The plans leave a metre open beside the white house; on the photographs the foot of the terrace closes it.
      kit.material=STONE; f.slab(-.95,.02,66.3,70.9,-.6,0);
      slabs(kit,f,0,2,70.05,detail,-.22,0,.9,true);
      for(const u of [5.7,7.65,9.7,12.8,15.35,17.85]) { head(kit,f,u,.5,76.85); if(u>12 && u!==15.35) head(kit,f,u,.5,72.85); }
      head(kit,f,15.35,.6,72.25);
      // The door of nº 2: brackets, a gable and a fan light in a frame over it.
      kit.material=STONE; for(const u of [8.95,10.2]) f.block(u,u+.22,67.7,71.05,0,.14); f.block(8.75,10.62,71.05,71.22,0,.34); gablet(kit,f,8.75,10.62,71.22,.6,.34);
      drumLight(kit,f,9.7,72.25,.5); iron(kit,f,14.2,16.5,73.86,detail);
      if(!detail) { kit.material='dark'; for(const u of [6.7,8.7,11.7,14.1,16.6]) f.panel(u-.2,u+.2,77.25,77.45,.01); }
      // The lower door of the recess: that storey starts under the terrace and has no openings of its own.
      kit.material='white'; f.block(1.75,2.85,70.06,72.6,-1.7,-1.64); kit.material='glass'; for(const u of [1.85,2.34]) for(const v of [70.9,71.75]) f.panel(u,u+.41,v,v+.75,-1.63);
      loggia(kit,f.point(3.05,-.4),detail); }}],
  // 3439. Stone from foot to eaves: pairs of round arches beside one great arch on both floors.
  [1122320910,{floors:[],rows:{0:[
      [...[1.4,2.9].map(u=>arch(u,.45,2.75,4.25)),d(5.65,.8,3.9,{y0:.65,rise:.8,colour:'timber',blind:true,raisedEntry:true}),...[8.45,9.95].map(u=>arch(u,.45,2.75,4.25))],
      [1.4,2.9,5.65,8.45,9.95].map(u=>u===5.65 ? arch(u,.75,.15,2) : arch(u,.38,.3,1.95))]},
    look:{wall:'limeCream',band:CARVED,wide:.16},
    draw:({kit,side,detail})=>{ const f=side(0); if(!detail) { courses(kit,f,0,4.5,69.2,74.2,.008,.5); courses(kit,f,6.8,f.l,69.2,74.2,.008,.5); courses(kit,f,0,f.l,77.7,79.2,.008,.5); for(const [a,b] of [[0,.8],[3.5,4.6],[6.7,7.8],[10.6,f.l]]) courses(kit,f,a,b,74.7,77.7,.008,.5); }
      kit.material=CARVED; for(const u of [0,3.75,7.2,f.l-.35]) f.block(u,u+.35,68.3,79.1,0,.16);
      for(const [a,b] of [[0,4.5],[6.8,f.l]]) f.block(a,b,70.6,70.8,0,.2); f.block(0,f.l,74.25,74.72,0,.26); f.block(0,f.l,78.15,78.35,0,.16); f.block(0,f.l,79.1,79.55,0,.3);
      // Columns between the paired lights and beside the door.
      for(const [list,y0,y1] of [[[2.15,9.2],71.55,73.1],[[2.15,9.2],75.2,76.9],[[4.55,4.75,6.55,6.75],69.5,72.75],[[4.65,6.65],75.1,76.95]] as const) for(const u of list) { f.block(u-.07,u+.07,y0,y1,0,.17); f.block(u-.12,u+.12,y1,y1+.2,0,.22); }
      for(const [u,y,half] of [[5.65,72.72,.8],[5.65,76.92,.75]] as const) archivolt(kit,f,u,y,half+.12,.34,.18,detail);
      for(const [u,v] of [[.75,3.55],[7.8,10.6],[4.3,7]] as const) iron(kit,f,u,v,74.95,detail,.55);
      for(const u of [1.1,2.7,8.15,9.8]) grate(kit,f,u,u+.5,69.3,69.95,.01,detail);
      // Little arcades under the eaves, the raised middle with its pair of lights.
      kit.material='dark'; for(const a of [.85,7.85]) for(let i=0;i<5;i++) f.panel(a+i*.55,a+i*.55+.34,78.45,79,.01);
      kit.material='limeCream'; f.slab(3.6,7.8,79.3,82.1,-.3,.14); kit.material=CARVED; f.slab(3.5,7.9,82.05,82.25,-.3,.3); f.slab(3.6,7.8,79.5,79.65,-.3,.24);
      kit.material='dark'; for(const u of [4.7,5.8]) f.panel(u,u+.85,79.9,81.35,.145); kit.material='white'; for(const u of [4.7,5.1,5.49,5.8,6.2,6.59]) f.block(u,u+.06,79.9,81.35,.145,.17); for(const u of [4.7,5.8]) f.block(u,u+.85,80.85,80.91,.145,.17);
      kit.material=CARVED; f.block(5.58,5.77,79.8,81.5,.14,.24); }}],
  // 2573, nº 5 and 7. A garage at the left, a long stone balcony over the middle.
  [766727384,{floors:[],rows:{0:[[boards(1.95,1.05,2.6,'limeGrey',{y0:-.6,raisedEntry:true}),...CORAL.slice(1,4).map(u=>win(u,.5,2.3,4.3)),boards(13.45,.55,4.3,'timberDark',{y0:.8,raisedEntry:true})],
      [win(1.95,.5,.65,2.55),...CORAL.slice(1,4).map(u=>french(u,.5,.12,2.55,{colour:'white'})),win(13.45,.5,.65,2.55)],
      [win(1.95,.5,.7,2.65),...CORAL.slice(1,4).map(u=>win(u,.5,.7,2.65)),french(13.45,.5,.12,2.8,{colour:'white'})]]},
    look:{wall:'limePeach',band:STONE,wide:.2},
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeAsh'; for(const [a,b] of [[3.2,12.75],[14.15,f.l]]) f.block(a,b,69.2,71.7,0,.06);
      kit.material=STONE; f.block(3.2,12.75,71.7,71.88,0,.1); for(const u of [0,3.3,11.9,f.l-.4]) f.block(u,u+.4,69.2,84.2,0,.1);
      f.block(0,f.l,75.4,75.62,0,.15); f.block(0,f.l,79.2,79.38,0,.12); f.block(0,f.l,84.2,84.9,0,.14); f.block(0,f.l,84.65,84.85,0,.2);
      for(const u of CORAL.slice(1,4)) grate(kit,f,u-.45,u+.45,70.5,70.9,.06,detail);
      // The window over the garage.
      kit.material=STONE; f.block(1.25,2.65,73.05,74.65,0,.06); kit.material='glass'; f.panel(1.45,2.45,73.2,74.45,.065); kit.material='white'; for(const u of [1.45,1.92,2.39]) f.block(u,u+.06,73.2,74.45,.065,.09); for(const v of [73.2,73.8,74.39]) f.block(1.45,2.45,v,v+.06,.065,.09);
      for(const u of CORAL) { head(kit,f,u,.5,78.25); head(kit,f,u,.5,82.3); if(u>3 && u<12) { kit.material=STONE; f.block(u-.5,u+.5,71.95,72.3,0,.07); } }
      kit.material=STONE; f.block(3.3,12,75.5,75.72,0,.8); for(const u of [3.5,6.15,8.65,11.6]) f.block(u,u+.24,75,75.5,0,.55); slabs(kit,f,3.35,11.95,75.72,detail,.56,.78,.92,false);
      f.block(12.5,14.4,79.25,79.47,0,.7); for(const u of [12.65,14.02]) f.block(u,u+.22,78.75,79.25,0,.45); slabs(kit,f,12.5,14.4,79.47,detail,.48,.68,.95,false); }}],
  // 2382, nº 8. Four flat piers, red doors, a low closed parapet over the two middle bays.
  [812151920,{floors:[],parts:true,rows:{0:[PINK.map((u,i)=>i ? french(u,.5,[0,.5,.7,.9][i],3.35,{colour:'red',grid:[2,3],raisedEntry:true}) : boards(u,.55,3.35,'red',{y0:.1,transom:true,raisedEntry:true})),PINK.map((u,i)=>win(u,i===2 ? .62 : .5,.85,2.85)),PINK.map(u=>win(u,.5,1,3))]},
    look:{wall:'limeBlush',band:STONE,wide:.18},
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeGrey'; for(const [a,b] of [[0,1.35],[2.85,5],[6.4,7.7],[9.1,11.1],[12.5,f.l]]) { f.block(a,b,70.9,71.9,0,.05); f.block(a,b,71.9,75,0,.03); }
      kit.material=STONE; for(const u of [0,3.95,9.95,f.l-.35]) f.block(u,u+.38,71.2,82.9,0,.12);
      f.block(0,f.l,74.98,75.22,0,.18); f.block(0,f.l,78.75,78.95,0,.14); f.block(0,f.l,82.85,83.35,0,.34);
      for(const [i,u] of PINK.entries()) { head(kit,f,u,.5,78.13); head(kit,f,u,.5,81.93); kit.material=STONE; if(!(i%3)) { f.block(u-.7,u+.7,75.3,76.05,0,.08); if(!detail) { kit.material=JOINT; for(let v=u-.5;v<u+.55;v+=.2) f.block(v-.04,v+.04,75.42,75.95,.08,.1); } } }
      kit.material=STONE; f.slab(3.9,10.3,83.35,84.1,-.15,.12); f.slab(3.85,10.35,84.1,84.2,-.2,.18); for(const u of [3.85,9.9]) f.slab(u,u+.45,83.35,84.45,-.17,.2);
      // Steps cut along the face of the parapet, one spire at its left end.
      if(!detail) { kit.material=JOINT; for(let u=4.6;u<9.6;u+=.8) { f.block(u,u+.5,83.55,83.65,.12,.14); f.block(u+.12,u+.38,83.65,83.8,.12,.14); } kit.material=STONE; }
      { const c=f.point(4.07,.02), k=detail ? 4 : 8; drum(kit,c,.24,.16,84.45,84.65,k); drum(kit,c,.15,.03,84.65,85.9,k); }
      // The low gate in the gap beside nº 7: a stone frame with a shelf and an iron leaf.
      const [g0,g1]=[-1.12,0], [l,r]=[-.95,-.17]; kit.material=STONE; f.slab(g0,l,70.6,74.35,-.35,0); f.slab(r,g1,70.6,74.35,-.35,0); f.slab(l,r,73.5,74.35,-.35,0); f.slab(g0,g1,74.35,74.55,-.4,.12);
      kit.material='dark'; f.slab(l,r,70.7,73.5,-.32,-.26); kit.material=RED; f.slab(l,r,70.9,71.8,-.26,-.2); for(const u of [l,(l+r)/2-.03,r-.06]) f.slab(u,u+.06,71.8,73.5,-.24,-.18); for(const y of [72.6,73.4]) f.slab(l,r,y,y+.05,-.24,-.19);
      if(!detail) for(let u=l+.14;u<r-.05;u+=.13) f.slab(u,u+.025,71.8,73.5,-.23,-.2); }}],
  // 2072, nº 9. Three bays, the balcony across the whole front.
  [1550853251,{floors:[],parts:true,rows:{0:[[win(3.45,.5,1.9,3.85,{frame:RED}),boards(6.1,.55,3.85,'timber',{y0:-.05,transom:true}),win(9,.5,1.9,3.85,{frame:RED})],VILLA.map(u=>french(u,.52,.12,2.65,{colour:RED}))]},
    look:{wall:'limeButter',band:STONE,wide:.22,frame:RED},
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1), e=side(7); kit.material=STONE; for(const [a,b] of [[0,5.35],[6.85,f.l]]) f.block(a,b,73.4,75.1,0,.07);
      // The iron gate in front of the door.
      kit.material='iron'; for(const y of [74.18,75]) f.block(5.58,6.62,y,y+.05,.01,.04); if(!detail) for(let u=5.6;u<6.62;u+=.11) f.block(u,u+.02,74.18,75.05,.01,.035); kit.material=STONE;
      // Flat stone pilasters at the corners, a second one inside at the right.
      for(const [s,ends] of [[f,[0,1]],[g,[0]],[e,[1]]] as const) for(const end of ends) s.block(end ? s.l-.62 : 0,end ? s.l : .62,73.4,84.3,0,.08); f.block(f.l-1.1,f.l-.62,75.1,84.3,0,.04);
      f.block(0,f.l,79.1,79.34,0,.14); f.block(1.25,10.65,79.25,79.46,0,1); for(const u of [1.5,3.1,4.8,7.1,8.7,10.1]) f.block(u,u+.26,78.65,79.25,0,.7);
      balusters(kit,f,1.25,10.65,79.46,detail,.76,.98); for(const u of [1.25,10.43]) { kit.material=STONE; f.slab(u,u+.22,79.46,80.41,0,.98); }
      for(const u of VILLA) { head(kit,f,u,.52,82.12); head(kit,f,u,.52,78.05); } kit.material=STONE; f.block(0,f.l,84.3,84.5,0,.12);
      kit.material='dark'; for(const u of [4.75,5.65]) f.panel(u,u+.75,85.1,86.3,-.29); kit.material=RED; for(const u of [4.7,5.52,5.65,6.35]) f.block(u,u+.08,85.05,86.35,-.3,-.25); f.block(4.7,6.43,86.3,86.38,-.3,-.25); }}],
  // 2559, nº 13. Only the upper floor shows over the garden wall.
  [1396319500,{floors:[],rows:{1:[undefined,[2.1,4.1,6.4,8.7].map(u=>w(u,.5,.4,1.75,{rise:.22,grid:[2,3]}))],2:[undefined,[win(3.4,.4,.5,1.9),win(8.4,.4,.5,1.9)]]},
    look:{wall:'limeTerra',band:'white',wide:.24},
    draw:({kit,side,detail})=>{ const f=side(1); kit.material='white'; f.block(0,f.l,85.35,85.45,0,.1); f.block(0,f.l,86.05,86.25,0,.3); f.block(0,f.l,85.45,86.05,0,.05);
      kit.material='limeTerra'; if(!detail) for(let u=.45;u<f.l-.2;u+=.55) { f.block(u-.19,u+.19,85.55,85.72,.05,.06); f.block(u-.12,u+.12,85.72,85.88,.05,.06); }
      kit.material=CARVED; for(const u of [0,f.l-.35]) f.block(u,u+.35,80.5,85.35,0,.08); }}],
  ...([1659439800,1618185695,334731811] as const).map((seed):[number,Front]=>[seed,{floors:[],rows:{0:[none],1:[none],2:[none],3:[none]},look:{wall:'limeCream',band:'limeCream',wide:.1}}]),
  ...([7947047,1658923525,1795847272] as const).map((seed):[number,Front]=>[seed,{floors:[],rows:seed===7947047 ? {0:[none,none]} : seed===1795847272 ? {2:[none]} : {},look:{wall:'limeCream',band:STONE,wide:.14}}]),
]);

/** Stones of an arch standing out from the wall. */
export function archivolt(kit:MeshKit,f:Wall,u:number,y:number,r:number,wide:number,out:number,detail:number) {
  kit.material=CARVED; const n=detail ? 6 : 14, [nx,nz]=f.n, p=(a:number,q:number,d:number)=>{ const [x,z]=f.point(u-q*Math.cos(a),d); return new Vector3(x,y+q*Math.sin(a),z); };
  for(let i=0;i<n;i++) { const a=i/n*Math.PI, b=(i+1)/n*Math.PI, m=(a+b)/2, s=f.point(0), t=f.point(1), k=-Math.cos(m), up=new Vector3((t[0]-s[0])*k,Math.sin(m),(t[1]-s[1])*k);
    kit.quad(p(a,r,out),p(b,r,out),p(b,r+wide,out),p(a,r+wide,out),new Vector3(nx,0,nz)); kit.quad(p(a,r+wide,0),p(b,r+wide,0),p(b,r+wide,out),p(a,r+wide,out),up); kit.quad(p(a,r,0),p(b,r,0),p(b,r,out),p(a,r,out),up.clone().negate()); }
}
/** Half a wheel of glass over the door. */
function drumLight(kit:MeshKit,f:Wall,u:number,y:number,r:number) {
  archivolt(kit,f,u,y,r,.14,.12,0); kit.material=STONE; f.block(u-r-.14,u+r+.14,y-.12,y,0,.16);
  const [nx,nz]=f.n, at=(q:number,a:number,d:number)=>{ const [x,z]=f.point(u-q*Math.cos(a),d); return new Vector3(x,y+q*Math.sin(a),z); };
  kit.material='glass'; for(let i=0;i<10;i++) kit.tri(at(0,0,.02),at(r,i/10*Math.PI,.02),at(r,(i+1)/10*Math.PI,.02),new Vector3(nx,0,nz));
  kit.material='white'; f.block(u-.025,u+.025,y,y+r,.02,.05);
}

export const azevedo601=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  const made=dress(h,look,{...front,floors:[...b.floors]}), {holes}=made;
  // The low pieces share wall 0 with the house: each has its own openings.
  if(h.seed===1501395087) return {...made,holes:(s,i,l)=>s.edge===0 && l<3 ? [[d(.95,.62,3.25,{y0:.55,rise:.62,colour:'timber',grille:'bars',blind:true,raisedEntry:true})],[win(.95,.5,.9,2.7,{frame:RED})],[win(.95,.62,.9,2.45,{frame:RED})]][i].map(o=>({...o,u:o.u-l/2})) : s.edge===-1 ? [] : holes(s,i,l)};
  if(h.seed===1694036318) return {...made,holes:(s,i,l)=>s.edge===0 && l<6 ? [] : s.edge===-1 || s.edge==null ? (l>3 && l<6 ? [french(2.3,.55,i ? .35 : 2.45,i ? 2.75 : 4.8,{colour:'white',raisedEntry:true})].map(o=>({...o,u:o.u-l/2})) : []) : holes(s,i,l)};
  return made;
};
