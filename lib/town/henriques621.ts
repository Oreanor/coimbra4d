import { Vector3 } from 'three';
import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { plan, turned } from './surveyKit.ts';
import { arch, drum, flue, french, hip, iron, level, win, type Wall } from './azevedo601.ts';
import { box, cover, fence1341, fence2075, fence2177, fence2580, fence2635, fence518, ramp, spot } from './henriques621Fences.ts';

// Avenida Dom Afonso Henriques, west side, 2026: eight houses from the corner of Rua Dom Afonso Castelo Branco northwards.
// Fronts off the Street View of January 2023 and September 2026, measured by rays and tied to the laser of 2024; roofs off the laser
// and the aerial photo of 2025. See dossiers/today/avenida-afonso-henriques, ticket 621.
// Metres along each wall from its left end, seen from outside; `spot(s,t)` runs along the row. All heights are absolute.
type Plot = ReturnType<typeof plan>;
type Body = { was:number; floors:readonly number[]; ring?:(o:P[])=>P[]; /** edge of the map each wall of the new ring comes from */ from?:readonly number[]; open?:readonly number[]; lidar:(s:Plot,o:P[],h:House)=>NonNullable<House['lidar']> };
type Caps = NonNullable<RoofPart['caps']>;

const mass=(s0:number,s1:number,t0:number,t1:number,bottom:number,top:number)=>({ring:turned([spot(s0,t0),spot(s1,t0),spot(s1,t1),spot(s0,t1)]),bottom,top});
const single=(o:P[],eaves:number,ridge:number,planes:RoofPlane[],storeys:readonly number[],more:Partial<RoofPart>={}):NonNullable<House['lidar']>=>({eaves,ridge,parts:[{ring:o,edges:o.map((_,i)=>i),eaves,ridge,planes,storeys:[...storeys],...more}]});
const S2177=[1.74,2.75,4.25] as const, S2635=[1.79,3.36,3.19] as const, S2580=[3.95,3.7,4.87] as const, S1341=[1.97,2.9,3.55] as const, S518=[1.71,2,4.15] as const, S2075=[4.45,3.45,3.15] as const;
const corner=([x,z]:P,y:number):[number,number,number]=>[x,z,y];
const light=(s:Plot,u:number,v:number,a=.3,b=.4)=>{ const p=s.at(u-a,v), q=s.at(u+a,v), r=s.at(u-a,v+b*2); return {kind:'skylight' as const,corner:p,across:[q[0]-p[0],q[1]-p[1]] as P,up:[r[0]-p[0],r[1]-p[1]] as P}; };

const bodies=new Map<number,Body>([
  // 2177. The roof goes on over the open stairs at the south corner.
  [1951102029,{was:113.36,floors:S2177,lidar:(s,o)=>single(o,122.1,124.35,hip(s,o[0],[-1.9,10.3,0,16.7],122.1,[.4,.4,.42,.33]),S2177,
    {covers:[{finish:'tile',corners:[corner(spot(60.75,.25),122),corner(spot(62.6,.25),122.05),corner(spot(62.4,-4.7),122.75),corner(spot(60.8,-4.7),122.1)]}]})}],
  // 2635. Its slopes were laid off the laser before; new are the terrace at the south side and the glazed porch at the north.
  [1892391931,{was:113.21,floors:S2635,lidar:(_,o,h)=>{ const c=h.lidar?.compound;
    return single(o,121.55,125.72,c?.slopes ?? h.lidar?.parts?.[0]?.planes ?? [level(121.55)],S2635,{groups:c?.groups ?? h.lidar?.parts?.[0]?.groups,
      masonry:[mass(43.15,45.75,-12.8,-3.3,110,118.5),mass(43.15,43.35,-12.8,-3.3,118.5,119.3),mass(43.15,45.66,-3.5,-3.3,118.5,119.3),mass(43.15,45.66,-12.8,-12.6,118.5,119.3),mass(56.8,58.5,-8.5,-4.8,110,115.5),mass(56.8,58.6,-8.6,-4.7,117.7,118.1)]}); }}],
  // 2580. Hips of the body, of the front projection and of the north wing behind.
  [1093550459,{was:110.18,floors:S2580,lidar:(s,o)=>single(o,122.7,125.9,[
    ...hip(s,o[0],[2.2,13.6,0,12.6],122.5,[.55,.5,.6,.6]),...hip(s,o[0],[2.2,9,0,14.3],122.7,[.55,.45,.6,.6]),...hip(s,o[0],[0,13.6,0,6.45],122.8,[.5,.5,.5,.5])],S2580,
    {groups:[[0,1,2,3],[4,5,6,7],[8,9,10,11]],caps:[{ring:s.box(.02,.75,2.4,4.7),plane:level(126.1),chimney:true}] as Caps,
      masonry:[mass(20.6,22.55,-2.45,-.6,110,118),mass(23.75,24.06,-2.45,-.6,110,118),mass(22.55,23.75,-2.45,-.6,115.7,118),mass(20.6,24.06,-.8,-.6,118,119.1),mass(20.6,20.8,-2.3,-.6,118,119.1),mass(17.35,20.6,-7.5,-.5,110,113.4),mass(31,32.1,-8.5,-7,110,117.85)]})}],
  // 1341. The middle of the front stands 0.9 m before its two ends, which carry balconies.
  [749173394,{was:112.48,floors:S1341,from:[0,0,0,0,0,1,2,3],open:[2,4],
    ring:o=>{ const s=plan(o); return [s.at(0,.9),s.at(3.6,.9),s.at(3.6,0),s.at(10.7,0),s.at(10.7,.9),s.at(s.l,.9),o[2],o[3]]; },
    lidar:(s,o)=>single(o,120.9,125.3,[s.pitch(120.9,.5,0,o[0]),s.pitch(121.2+.45*17.9,-.45,0,o[0])],S1341,
      {caps:[{ring:s.box(2.5,10.5,14.1,17.5),plane:level(120.7),sunken:true},flue(s,13.7,9,127.3,.42,.55),flue(s,.4,14.2,125.35,.35,1.1)] as Caps})}],
  // 518. The long house, its wing into the garden and the tiled porch on the pavement.
  [148799478,{was:112.64,floors:S518,lidar:(_,o)=>{ const ring=[2,3,4,5,6,7,8,9,10,11].map(i=>o[i]), s=plan(ring), p=plan(o), start=ring[0];
    const panel=(s0:number,s1:number,t0:number,t1:number)=>{ const a=spot(s1,t0), b=spot(s1,t1), c=spot(s0,t0); return {kind:'solar' as const,corner:a,across:[b[0]-a[0],b[1]-a[1]] as P,up:[c[0]-a[0],c[1]-a[1]] as P,count:6}; };
    return {eaves:120.5,ridge:125.2,parts:[
      {ring,edges:[2,3,4,5,6,7,8,9,10,-1],eaves:120.5,ridge:125.2,storeys:[...S518],
        planes:[s.pitch(120.4,.6,0,start),s.pitch(121.05+.6*15,-.6,0,start),...hip(s,start,[-5.8,4.1,0,26.6],122.3,[0,0,.47,.47]),s.pitch(120.4,.6,0,start)],groups:[[0,1],[2,3,4]],
        caps:[...[3.3,5.2,7.05,8.9,10.8].map(u=>({ring:s.box(u-.7,u+.7,10.6,14),plane:level(122.9),dormer:true,tiled:true,gable:.4})),flue(s,-1.6,13.4,128.3,.6,.55)] as Caps,
        panels:[...[[-2.8,1.6],[.3,1.6],[4.5,2.9],[6.9,2.9],[9.3,3],[12.3,2.9]].map(([u,v])=>light(s,u,v)),light(s,1.6,11.6),light(s,-4.2,11.6),panel(-18.6,-17.6,-21.8,-15.2),panel(-20.7,-19.7,-21.6,-15.4)],
        masonry:[mass(-11.2,-.3,-18.4,-15,108,114.2)]},
      {ring:[o[0],o[1],o[2],o[11]],edges:[0,1,-1,11],eaves:115.2,ridge:115.9,planes:hip(p,o[0],[0,p.l,0,0],115.2,[0,0,.42,.42]),storeys:[2.56]}]}; }}],
  // 2075. Flat, with a parapet and one room on the roof.
  [1911584835,{was:110.95,floors:S2075,lidar:(s,o)=>single(o,122,124.7,[level(122)],S2075,{finish:'gravel',
    masonry:[...o.map((a,i)=>{ const b=o[(i+1)%o.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l], area=o.reduce((t,[x,z],j)=>t+x*o[(j+1)%o.length][1]-o[(j+1)%o.length][0]*z,0), n:P=area<0 ? [e[1],-e[0]] : [-e[1],e[0]];
      return {ring:turned([a,b,[b[0]+n[0]*.2,b[1]+n[1]*.2],[a[0]+n[0]*.2,a[1]+n[1]*.2]]),bottom:121.8,top:122.8}; }),{ring:s.box(12,17.1,4.7,11),bottom:121.9,top:124.7}]})}],
  // 7087. A garage under a small tiled roof, its ridge along the street.
  [739916774,{was:111.56,floors:[3.14],lidar:(s,o)=>single(o,114.7,115.5,hip(s,o[0],[0,s.l,0,0],114.7,[0,0,.23,.23]),[3.14])}],
  // 6707. A flat garage behind the gardens.
  [1089947187,{was:108.43,floors:[4.22],lidar:(_,o)=>single(o,112.65,112.65,[level(112.65)],[4.22],{finish:'gravel'})}],
]);

const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<1.5;
export const henriques621Seeds=[...bodies.keys()];
export const henriques621House=(h:House):House=>{
  const b=bodies.get(h.seed);
  if(!h.outline || !b || h.front || !near(h,b) || h.outline.length===b.from?.length) return h;
  // What was measured is absolute: the floor goes back to the height the storeys were counted from.
  const up=h.floor-b.was, outline=b.ring?.(h.outline) ?? h.outline, land=h.land && up ? h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) : h.land;
  const first=(v:number|number[])=>typeof v==='number' ? v : v[0];
  return {...h,floor:b.was,foot:Math.min(h.foot,b.was),floors:b.floors.length,outline,...(b.open && {open:[...b.open]}),
    ...(land && {land:(b.from ? b.from.map((k,i)=>b.from!.filter(v=>v===k).length>1 ? first(land[k]) : land[k]) : land) as House['land']}),lidar:b.lidar(plan(h.outline),outline,h)};
};

/** Openings written by their heights over the sea, dealt out to the storeys they start in. */
const rows=(base:number,floors:readonly number[],walls:number,by:Record<number,Hole[]>):Record<number,Hole[][]>=>Object.fromEntries(Array.from({length:walls},(_,k)=>{
  const out:Hole[][]=floors.map(()=>[]); for(const o of by[k] ?? []) { let i=0, y=base; while(i+1<floors.length && o.y0>=y+floors[i]-.01) y+=floors[i++]; out[i].push({...o,y0:o.y0-y,y1:o.y1-y}); }
  return [k,out.map(r=>r.sort((a,b)=>a.u-b.u))];
}));
const door=(u:number,half:number,y0:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>boards(u,half,y1,colour,{y0,...more});
/** A window laid on a wall: where two rows fall into one storey, or the wall is no wall of the plan. `a` and `b` are corners of its foot. */
const pane=(kit:MeshKit,a:readonly [number,number],b:readonly [number,number],y0:number,y1:number,frame:string,n=2,fill='glass')=>{
  const at=(k:number):[number,number]=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k], l=Math.hypot(b[0]-a[0],b[1]-a[1]), e=.05/l;
  kit.material=fill; ramp(kit,a,b,[y0,y0],[y1,y1],.03); kit.material=frame;
  for(let i=0;i<=n;i++) { const k=Math.min(1-e,Math.max(0,i/n-e/2)); ramp(kit,at(k),at(k+e),[y0,y0],[y1,y1],.055); } for(const y of [y0,y1-.05]) ramp(kit,a,b,[y,y],[y+.05,y+.05],.055);
};
/** A lean-to of tiles over an opening, on a row of corbels. */
const hood=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,out:number,detail:number,n=0)=>{
  const v=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); }; kit.material='tile';
  for(const k of [1,-1]) kit.quad(v(u0,y0,out),v(u1,y0,out),v(u1,y1,0),v(u0,y1,0),new Vector3(0,k,0)); f.slab(u0,u1,y0-.07,y0,out-.05,out);
  for(const u of [u0,u1]) for(const k of [1,-1]) kit.tri(v(u,y0,0),v(u,y0,out),v(u,y1,0),new Vector3(f.n[1]*k,0,-f.n[0]*k));
  kit.material='stone'; if(!detail) for(let i=0;i<n;i++) { const u=u0+.2+(u1-u0-.55)*i/Math.max(1,n-1); f.block(u,u+.15,y0-.35,y0-.05,0,out*.6); }
};
const sills=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[])=>{ kit.material=mat; for(const [u,half,y] of list) f.block(u-half-.12,u+half+.12,y-.13,y,0,.14); };

const PINK='limeBlush', GREEN='gateGreen', NAVY='frameNavy';
const fronts=new Map<number,Front>([
  // 2177. A band of windows round the corner, a loggia below on round columns.
  [1951102029,{floors:[],parts:true,rows:rows(113.36,S2177,6,{
    0:[win(2.9,.35,114.1,114.6,{grille:'bars'}),win(6.6,.35,114.1,114.6,{grille:'bars'}),w(2.8,.62,115.95,117.3,{pane:'shutter'}),w(4.28,.62,115.95,117.3,{pane:'shutter'}),w(7.6,2.2,115.2,117.55,{pane:'loggia'}),
      win(2.6,1,119.15,120.2,{grid:[3,1]}),win(6.1,1.08,119.15,120.2,{grid:[3,1]}),win(8.66,1.08,119.15,120.2,{grid:[3,1]})],
    1:[win(1.3,1,119.15,120.2,{grid:[3,1]})],4:[door(.74,.42,117.9,119.95,'doorMaroon')]}),
    look:{wall:'limeCream',band:'limeCream',wide:.06,frame:'white',loggiaOpen:true,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1); kit.material='white';
      f.block(4.9,f.l,118.95,119.12,0,.14); g.block(0,2.6,118.95,119.12,0,.14); f.block(1.45,3.75,118.98,119.12,0,.12); f.block(0,f.l,118.05,118.22,0,.1); g.block(0,g.l,118.05,118.22,0,.08); f.block(2.05,5,115.78,115.92,0,.12); f.block(5.35,f.l,115.05,115.2,0,.1);
      for(const u of [7.5,9.7]) { const c=f.point(u,-.2); drum(kit,c,.17,.15,115.2,117.35,detail ? 8 : 14); f.block(u-.22,u+.22,117.35,117.55,-.42,.02); }
      // The stairs to the upper floor, under the corner of the roof.
      kit.material='limeGrey'; for(let i=0;i<24;i++) { const t=1.3-4.9*i/24; box(kit,61,62.3,t-4.9/24,t,111.5,113.65+4.2*(i+1)/24); } box(kit,61,62.3,-4.7,-3.6,111,117.85);
      kit.material='limeCream'; ramp(kit,[60.93,1.4],[60.93,-3.6],[111.5,111.5],[114.6,118.75],.1); box(kit,60.83,61.03,-4.7,-3.6,111.5,118.8);
      cover(kit,[[61,-4.7,120.3],[62.35,-4.7,120.3],[62.35,-3.3,120],[61,-3.3,120]],'mosaicGrey'); fence2177(kit,detail); }}],
  // 2635. White, pink stone and green frames.
  [1892391931,{floors:[],parts:true,rows:rows(113.21,S2635,8,{
    0:[win(2.55,.6,114.2,114.7,{grille:'bars'}),win(8.5,.6,114.2,114.7,{grille:'bars'}),win(2.55,.95,116.1,117.5,{grid:[3,2]}),door(5.77,.5,115.05,117.5,GREEN),win(8.5,1.1,116.1,117.5,{grid:[3,2]}),
      win(2.6,1,119.4,120.8,{grid:[3,2]}),french(5.72,.5,118.5,120.8,{colour:GREEN}),win(8.5,1.1,119.4,120.8,{grid:[3,2]})],
    1:[win(7.65,.5,118.4,119.6)],6:[win(.55,.3,116.1,117.5)]}),look:{wall:'white',band:PINK,wide:.1,frame:GREEN,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1); sills(kit,f,PINK,[[2.55,.95,116.08],[8.5,1.1,116.08],[2.6,1,119.38],[8.5,1.1,119.38]]);
      kit.material=PINK; f.block(0,f.l,121.2,121.5,0,.08); g.block(0,g.l,121.2,121.5,0,.08); f.block(0,5.1,115.5,115.66,0,.06); f.block(6.45,f.l,115.5,115.66,0,.06);
      // The balcony over the door, its stand below and the post at its right.
      kit.material='white'; f.block(3.9,7.1,118.3,118.5,0,1.1); f.slab(3.9,4.05,118.5,119.5,0,1.1); f.slab(6.95,7.1,118.5,119.5,0,1.1); f.slab(3.9,7.1,118.5,119.5,.98,1.1); kit.material=PINK; f.slab(3.85,7.15,119.5,119.6,.93,1.16);
      kit.material='white'; f.block(3.9,7.1,113,115,0,1.1); f.slab(6.85,7.1,115,118.3,.85,1.1); f.slab(3.9,4.15,115,118.3,.85,1.1); f.slab(4.15,6.85,115,115.75,.98,1.1); kit.material='iron'; if(!detail) for(let u=4.9;u<6.2;u+=.14) f.slab(u,u+.03,115.1,115.7,1.1,1.13);
      // The terrace wing: windows, a belt and a garage door down in the garden.
      pane(kit,[44.35,-3.3],[45.4,-3.3],116.15,117.6,GREEN); pane(kit,[43.15,-8],[43.15,-5.85],116.1,117.65,GREEN,4); pane(kit,[43.15,-4.2],[43.15,-3.6],116.1,117.65,GREEN,1); pane(kit,[44.1,-3.3],[45.6,-3.3],111.8,114.4,GREEN,4,GREEN);
      kit.material=PINK; box(kit,43.1,45.66,-3.3,-3.22,115.6,115.85); box(kit,43.07,43.15,-12.8,-3.22,115.6,115.85); box(kit,43.05,45.66,-3.55,-3.2,119.28,119.38); box(kit,43.05,43.4,-12.85,-3.2,119.28,119.38);
      // The glazed porch at the north side.
      pane(kit,[58.45,-8.45],[58.45,-4.85],115.5,117.7,'white',5); pane(kit,[56.9,-4.85],[58.45,-4.85],115.5,117.7,'white',2); pane(kit,[56.9,-8.45],[58.45,-8.45],115.5,117.7,'white',2); fence2635(kit,detail); }}],
  // 2580. The "Portuguese house" of the row: tiled hoods, a picture of glazed tiles, a small loggia and a porch on columns.
  [1093550459,{floors:[],parts:true,rows:rows(110.18,S2580,10,{
    4:[french(1.7,.75,117.95,120.2,{colour:GREEN})],6:[win(3.8,1.06,115.45,117,{grid:[4,3]}),arch(.9,.27,115.5,116.85),win(3.8,1.06,118.85,120.55,{grid:[4,3]})],
    7:[win(4.5,.48,120.75,121.5),win(6.8,.48,118.85,120.3)],8:[door(.62,.42,117.9,120.3,GREEN)],9:[win(.52,.36,115.45,116.95),win(.52,.36,118.8,120.25)]}),look:{wall:'limeButter',band:'white',wide:.09,frame:GREEN,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(6); kit.material='white'; f.block(0,f.l,121.95,122.5,0,.1);
      kit.material='limeOchre'; f.block(1.9,2.66,117.8,120.9,0,.04); f.block(4.94,5.5,117.8,120.9,0,.04); f.block(2.66,4.94,117.8,118.75,0,.04); hood(kit,f,2.1,5.55,120.9,121.6,.75,detail,3); hood(kit,f,.05,2,117.3,117.85,.55,detail,2);
      kit.material='stone'; f.block(2.55,5.05,118.68,118.83,0,.2); f.block(2.55,5.05,115.2,115.42,0,.2); for(const u of [2.15,5.25]) f.block(u,u+.3,118.7,119.05,0,.35);
      kit.material='azulejoTeal'; f.block(.2,1.55,118.65,120.7,0,.05); kit.material='azulejo'; f.block(.3,1.45,118.75,120.6,0,.06); if(!detail) { kit.material='white'; f.block(.62,1.13,119,120.3,0,.066); kit.material='azulejo'; f.block(.76,.99,119.1,120.05,0,.072); }
      if(!detail) { kit.material='iron'; f.block(f.l-.35,f.l-.3,118.35,118.4,0,.5); f.slab(f.l-.45,f.l-.2,117.85,118.3,.35,.6); }
      // The loggia: corner piers, a parapet cut by three notches, an arch below.
      kit.material='limeButter'; for(const s of [20.6,23.72]) box(kit,s,s+.34,-.94,-.6,119.1,121.05); box(kit,20.6,24.06,-.94,-.6,120.75,121.05); box(kit,20.6,20.94,-2.3,-.6,120.75,121.05);
      cover(kit,[[20.35,-.3,120.95],[24.06,-.3,120.95],[24.06,-2.35,121.85],[20.35,-2.35,121.85]]); kit.material='dark'; if(!detail) for(const s of [21.35,22.3,23.25]) box(kit,s-.14,s+.14,-.62,-.58,118.4,118.75);
      // The passage under it: a round arch through a thin front.
      kit.material='dark'; side(4).block(.35,1.85,113.4,115.65,0,.04);
      kit.material='limeButter'; { const v=(k:number,t:number,top=false)=>{ const [x,z]=spot(23.15-.6*Math.cos(k*Math.PI/10),t); return new Vector3(x,top ? 115.7 : 115.05+.6*Math.sin(k*Math.PI/10),z); }, n=new Vector3(.9396,0,.3424), down=new Vector3(0,-1,0);
        for(let k=0;k<10;k++) { kit.quad(v(k,-.6),v(k+1,-.6),v(k+1,-.6,true),v(k,-.6,true),n); kit.quad(v(k,-.85),v(k+1,-.85),v(k+1,-.85,true),v(k,-.85,true),n.clone().negate()); kit.quad(v(k,-.6),v(k+1,-.6),v(k+1,-.85),v(k,-.85),down); } }
      // The porch towards 1341.
      cover(kit,[[17.1,-.2,116.95],[20.6,-.2,117.6],[20.6,-7.7,117.6],[17.1,-7.7,116.95]]); kit.material='timberDark'; box(kit,17.3,20.6,-.75,-.55,116.7,116.9); box(kit,17.3,17.5,-7.5,-.55,116.7,116.9);
      kit.material='stone'; for(const [s,t] of [[17.5,-.68],[18.6,-.68],[19.65,-.68],[17.5,-4],[17.5,-7.3]] as const) { drum(kit,spot(s,t),.14,.12,113.6,116.5,detail ? 6 : 10); box(kit,s-.2,s+.2,t-.2,t+.2,113.35,113.6); box(kit,s-.2,s+.2,t-.2,t+.2,116.5,116.7); }
      // Steps along the north side: one door half way, one at their head under a lean-to.
      kit.material='limeGrey'; for(let i=0;i<26;i++) { const t=-.7-6.3*i/26; box(kit,31,31.95,t-6.3/26,t,110,113.45+4.4*(i+1)/26); }
      kit.material='limeButter'; ramp(kit,[32.03,-.7],[32.03,-7],[110,110],[114.35,118.7],.08); box(kit,31.95,32.11,-8.5,-7,110,118.7); pane(kit,[32.12,-6],[32.12,-4.85],114.75,115.55,GREEN); pane(kit,[32.12,-7.9],[32.12,-7.05],115.45,116.35,GREEN);
      pane(kit,[30.92,-5.55],[30.92,-4.6],116.9,119.05,'doorRed',1,'doorRed'); cover(kit,[[30.9,-6.3,121.35],[30.9,-8.4,121.35],[32.45,-8.4,120.8],[32.45,-6.3,120.8]]);
      // The stack goes up the north wall from the ground.
      kit.material='limeButter'; box(kit,32.7,33.05,-12.55,-10.25,109.5,122.9); pane(kit,[32.78,-9.95],[32.78,-9.25],121.45,122.15,GREEN); fence2580(kit,detail); }}],
  // 1341. White, balconies in both recessed ends.
  [749173394,{floors:[],parts:true,rows:rows(112.48,S1341,8,{
    0:[french(.97,.6,114.8,116.2,{colour:'ironWhite'}),french(.95,.6,117.45,118.9,{colour:'ironWhite'})],2:[1.1,3.67,5.45].flatMap(u=>[win(u,.46,115.3,116.5,{grid:[2,2]}),win(u,.46,118.15,119.3,{grid:[2,2]})]),
    4:[win(1.35,.5,113,114.1,{grille:'bars'}),french(1.35,.56,114.75,116.3,{colour:'ironWhite'}),french(1.35,.56,117.45,118.95,{colour:'ironWhite'})],5:[win(8.85,1.4,116.4,117.2,{grille:'bars',grid:[4,1]}),win(9.15,1.75,118.9,120.4,{grille:'bars',grid:[4,1]})]}),look:{wall:'white',band:'white',wide:.07,frame:'white',measuredStoreys:true},
    draw:({kit,side,detail})=>{ const a=side(0), b=side(4), m=side(2);
      iron(kit,a,0,a.l,117.35,detail,.95); iron(kit,b,0,b.l,117.45,detail,.95); iron(kit,b,0,b.l,114.65,detail,.95); iron(kit,a,0,a.l,114.7,detail,.95); sills(kit,m,'limeGrey',[1.1,3.67,5.45].flatMap(u=>[[u,.46,115.28],[u,.46,118.13]] as const));
      for(const [t0,t1,y0,y1] of [[-3.7,-2.5,120.5,120.8],[-4.7,-4.1,120.5,120.8],[-16.1,-14.85,120.5,120.8]] as const) pane(kit,[14.62,t0],[14.62,t1],y0,y1,'white',2);
      fence1341(kit,detail); }}],
  // 518. Pale yellow, brown shutters at the left, a slab over the passage and the small porch on the pavement.
  [148799478,{floors:[],parts:true,rows:rows(112.64,S518,12,{
    2:[w(1.4,.6,116.5,118.2,{pane:'shutter',colour:'timber'}),...[4.35,6.9,8.4,11.2,12.7].flatMap(u=>[win(u,.47,117.75,119,{grid:[2,2]}),win(u,.47,115,116.15,{grid:[2,2]}),win(u,.4,112.85,113.65,{grille:'bars'})])],
    7:[win(4.2,.7,117.4,118.9),win(6.8,.6,117.4,118.9)],9:[win(5.95,.33,118.15,119.4)],10:[w(3.5,.6,116.5,118.2,{pane:'shutter',colour:'timber'})]}),look:{wall:'teotonioCream',band:'limeFaint',wide:.1,frame:'white',measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(2); kit.material='limeFaint'; f.block(3.7,f.l,116.22,116.35,0,.06); box(kit,-22.9,-18.95,.1,1.1,114.65,115); box(kit,-15.35,-12.2,.1,1.1,114.65,115);
      kit.material='white'; for(const u of [3.55,f.l-.25]) f.block(u,u+.1,112.6,120.3,0,.1);
      pane(kit,[-17.5,.28],[-16.3,.28],116.5,118.2,'timber',2,'timber');
      // Two lights under one arch, at each side of the porch.
      for(const c of [-13.45,-20.7]) for(const s of [c-.5,c+.5]) { kit.material='glass'; box(kit,s-.45,s+.45,.3,.36,113.4,114.4); if(!detail) { kit.material='white'; for(const q of [s-.45,s,s+.41]) box(kit,q,q+.04,.3,.39,113.4,114.45); } }
      pane(kit,[-23.2,-7.95],[-23.2,-7.35],121.2,122.3,'white',1); pane(kit,[-21.3,-22.7],[-21.3,-21.3],120.5,121.9,'white'); pane(kit,[-21.3,-19.8],[-21.3,-18.6],120.5,121.9,'white');
      // The porch: stone piers, a brown door to the pavement.
      pane(kit,[-17.95,5.44],[-16.75,5.33],112.55,114.85,'timberDark',2,'timberDark'); kit.material='stone'; for(const s of [-18.55,-16.1]) box(kit,s-.3,s+.3,5,5.55,112.2,115.05);
      // A paved terrace behind, over the garden.
      if(!detail) { kit.material='ironWhite'; for(const y of [114.7,115.15]) box(kit,-11.2,-.3,-18.4,-18.36,y,y+.04); for(let s=-11.2;s<-.2;s+=1.2) box(kit,s,s+.04,-18.4,-18.36,114.2,115.15); }
      fence518(kit,detail); }}],
  // 2075. White and plain: blue frames, balconies with closed ends, rails round the roof.
  [1911584835,{floors:[],parts:true,rows:rows(110.95,S2075,6,{
    0:[1.6,4.85,7.9,11.5].flatMap(u=>[win(u,.7,116.1,117.75),win(u,.7,119.4,120.9)]),
    3:[win(2.28,1,116.3,117.9,{grid:[3,1]}),door(5.38,.43,115.45,117.85,NAVY),french(1.6,.6,119,121.2,{colour:NAVY}),french(3.08,.6,119,121.2,{colour:NAVY}),win(5.38,.47,119.6,121.15)],
    5:[door(2.3,1.1,112.5,114.9,NAVY),french(2.15,1.28,115.5,118,{colour:NAVY}),french(2.15,1.28,119.2,121.7,{colour:NAVY})]}),look:{wall:'white',band:'white',wide:.05,frame:NAVY,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const a=side(3), b=side(5);
      for(const [f,u0,u1,y] of [[a,.1,4.2,118.85],[b,.1,4.1,119.1],[b,.1,4.1,115.45]] as const) { iron(kit,f,u0,u1,y,detail,.95); kit.material='white'; for(const u of [u0,u1-.15]) f.slab(u,u+.15,y,y+1.02,0,.95); f.block(u0,u1,y-.22,y,0,.95); }
      kit.material='white'; b.block(.1,4.1,121.8,122.05,0,.95); a.block(4.6,a.l,118.1,118.3,0,.95);
      // Steps along the wall to the door in the corner.
      kit.material='limeGrey'; for(let i=0;i<16;i++) { const s=-59.7+3.1*i/16; box(kit,s,s+3.1/16,-1.86,-.95,111.5,112.6+2.8*(i+1)/16); } box(kit,-56.6,-55.06,-1.86,-.95,111.5,115.4); kit.material='white'; ramp(kit,[-59.7,-.92],[-56.6,-.92],[111.5,111.5],[113.5,116.3],.06); box(kit,-56.6,-55.06,-.98,-.86,111.5,116.3);
      kit.material='iron'; for(const k of [0,1,2,3,5]) { const f=side(k); for(const y of [123.2,123.65]) f.slab(0,f.l,y,y+.04,-.12,-.08); if(!detail) for(let u=.1;u<f.l;u+=1.5) f.slab(u,u+.04,122.8,123.65,-.12,-.08); }
      fence2075(kit,detail); }}],
  [739916774,{floors:[],parts:true,rows:rows(111.56,[3.14],4,{3:[door(2.52,1.06,112.42,114.1,'ironWhite')]}),look:{wall:'white',band:'white',wide:.08,measuredStoreys:true}}],
  [1089947187,{floors:[],parts:true,rows:rows(108.43,[4.22],4,{1:[door(2.85,2.3,110.25,112.2,'dark')]}),look:{wall:'limeGrey',band:'limeGrey',wide:.08,measuredStoreys:true}}],
]);

export const henriques621=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  return dress(h,look,{...front,floors:[...b.floors]});
};
