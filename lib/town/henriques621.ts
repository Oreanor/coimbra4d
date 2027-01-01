import { Vector3 } from 'three';
import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { around, plan, turned } from './surveyKit.ts';
import { arch, drum, flue, french, hip, iron, level, on, win, type Wall } from './azevedo601.ts';
import { bar, box, cover, fence1341, pave, fence2075, fence2177, fence2580, fence2635, fence518, ramp, spot } from './henriques621Fences.ts';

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
  // The ground floor is open at the north east corner: there the upper floor stands on columns over a terrace.
  [1951102029,{was:113.36,floors:S2177,from:[0,0,1,1,2,3,4,5],open:[1,2],
    ring:o=>{ const s=plan(o); return [o[0],s.at(5,0),o[1],on(s,o[1],o[2],'n',5.7),o[2],o[3],o[4],o[5]]; },
    lidar:(s,o)=>{ const inner=s.at(5,5.7), plot:P[]=[o[1],o[2],o[3],inner], tile=(...q:[number,number][])=>({finish:'tile' as const,corners:q.map(([u,v])=>corner(s.at(u,v),122.12+Math.min(.4*v,.33*(10.3-u))))});
      return single([o[0],o[1],inner,o[3],o[4],o[5],o[6],o[7]],122.1,124.35,hip(s,o[0],[-1.9,10.3,0,16.7],122.1,[.4,.4,.42,.33]),S2177,{edges:[0,-1,-1,3,4,5,6,7],
        // The slopes over the upper floor of the corner, which stands on the columns.
        covers:[{finish:'tile',corners:[corner(spot(60.75,.25),122),corner(spot(62.6,.25),122.05),corner(spot(62.4,-4.7),122.75),corner(spot(60.8,-4.7),122.1)]},tile([4.95,-.35],[10.72,-.35],[7.85,1.99],[4.95,4.38]),tile([10.72,-.35],[10.65,5.75],[4.95,5.75],[4.95,4.38])],
        masonry:[{ring:turned([...plot]),bottom:109.5,top:114.95},{ring:turned([...plot]),bottom:117.58,top:122.08}]}); }}],
  // 2635. Its slopes were laid off the laser before; new are the terrace at the south side and the glazed porch at the north.
  [1892391931,{was:113.21,floors:S2635,lidar:(_,o,h)=>{ const c=h.lidar?.compound;
    return single(o,121.55,125.72,c?.slopes ?? h.lidar?.parts?.[0]?.planes ?? [level(121.55)],S2635,{groups:c?.groups ?? h.lidar?.parts?.[0]?.groups,
      masonry:[mass(43.15,45.75,-12.8,-3.3,110,118.5),mass(43.15,43.35,-12.8,-3.3,118.5,119.3),mass(43.15,45.66,-3.5,-3.3,118.5,119.3),mass(43.15,45.66,-12.8,-12.6,118.5,119.3),mass(56.8,58.5,-8.5,-4.8,110,115.5),mass(56.8,58.6,-8.6,-4.7,117.7,118.1)]}); }}],
  // 2580. Hips of the body, of the front projection and of the north wing behind.
  [1093550459,{was:110.18,floors:S2580,lidar:(s,o)=>single(o,122.7,125.9,[
    ...hip(s,o[0],[2.2,13.6,0,12.6],122.7,[.55,.5,.6,.6]),...hip(s,o[0],[2.2,9,0,14.3],122.7,[.55,.5,.6,.6]),...hip(s,o[0],[0,13.6,0,6.45],122.7,[.55,.5,.6,.6])],S2580,
    {groups:[[0,1,2,3],[4,5,6,7],[8,9,10,11]],
      masonry:[mass(32.4,33,-11.8,-10.6,118,125.75),mass(20.6,22.55,-2.45,-.6,110,118),mass(23.75,24.06,-2.45,-.6,110,118),mass(22.55,23.75,-2.45,-.6,115.7,118),mass(20.6,24.06,-.8,-.6,118,119.1),mass(20.6,20.8,-2.3,-.6,118,119.1),mass(17.35,20.6,-7.5,-.5,110,113.4),mass(31,32.1,-8.5,-7,117.5,117.85)]})}],
  // 1341. The middle of the front stands 0.9 m before its two ends, which carry balconies.
  [749173394,{was:112.48,floors:S1341,from:[0,0,0,0,0,1,2,3],open:[2,4],
    ring:o=>{ const s=plan(o); return [s.at(0,.9),s.at(3.6,.9),s.at(3.6,0),s.at(10.7,0),s.at(10.7,.9),s.at(s.l,.9),o[2],o[3]]; },
    // Both ends have a roof of their own, half a metre below that of the middle.
    lidar:(s,o)=>single(o,120.9,125.5,[...hip(s,o[0],[3.6,10.7,0,0],118,[0,0,20,20]),s.pitch(120.9,.5,0,o[0]),s.pitch(121.2+.45*17.9,-.45,0,o[0]),s.pitch(120.3,.5,0,o[0]),s.pitch(120.6+.45*17.9,-.45,0,o[0])],S1341,
      {groups:[[0,1,2,3],[4,5]],caps:[{ring:s.box(2.5,10.5,14.1,17.5),plane:level(120.7),sunken:true},flue(s,13.7,9,127.3,.42,.55),flue(s,.4,14.2,125.35,.35,1.1)] as Caps})}],
  // 518. The long house, its wing into the garden and the tiled porch that ends in the line of the garden wall.
  [148799478,{was:112.64,floors:S518,ring:o=>o.map((p,i)=>i===0 ? spot(-18.63,4.25) : i===1 ? spot(-16.03,4.25) : i===2 ? spot(-16.03,.3) : i===11 ? spot(-18.63,.1) : p),
    lidar:(_,o)=>{ const ring=[2,3,4,5,6,7,8,9,10,11].map(i=>o[i]), p=plan(o), start=ring[0], long=plan([spot(-15.43,.3),...ring.slice(1)]);
    const panel=(s0:number,s1:number,t0:number,t1:number)=>{ const a=spot(s1,t0), b=spot(s1,t1), c=spot(s0,t0); return {kind:'solar' as const,corner:a,across:[b[0]-a[0],b[1]-a[1]] as P,up:[c[0]-a[0],c[1]-a[1]] as P,count:6}; };
    return {eaves:120.5,ridge:125.2,parts:[
      {ring,edges:[2,3,4,5,6,7,8,9,10,-1],eaves:120.5,ridge:125.2,storeys:[...S518],
        planes:[long.pitch(120.4,.6,0,start),long.pitch(121.05+.6*15,-.6,0,start),...hip(long,start,[-5.8,4.1,0,26.6],122.3,[0,0,.47,.47]),long.pitch(120.4,.6,0,start)],groups:[[0,1],[2,3,4]],
        caps:[...[3.3,5.2,7.05,8.9,10.8].map(u=>({ring:long.dormerBox(u-.7,u+.7,14,10.6),plane:level(122.9),dormer:true,tiled:true,gable:.4})),flue(long,-1.6,13.4,128.3,.6,.55)] as Caps,
        panels:[...[[-2.8,1.6],[.3,1.6],[4.5,2.9],[6.9,2.9],[9.3,3],[12.3,2.9]].map(([u,v])=>light(long,u,v)),light(long,1.6,11.6),light(long,-4.2,11.6),panel(-18.6,-17.6,-21.8,-15.2),panel(-20.7,-19.7,-21.6,-15.4)],
        masonry:[mass(-11.2,-.3,-18.4,-15,108,114.2)]},
      {ring:[o[0],o[1],o[2],o[11]],edges:[0,1,-1,11],eaves:115.2,ridge:115.9,planes:hip(p,o[0],[0,p.l,0,0],115.2,[0,0,.54,.54]),storeys:[2.56]}]}; }}],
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
/** A flat figure on a wall, its points about its own middle. */
const shape=(kit:MeshKit,at:(u:number,y:number)=>readonly [number,number],n:readonly [number,number],pts:readonly (readonly [number,number])[],mat:string)=>{
  const v=([u,y]:readonly [number,number])=>{ const [x,z]=at(u,y); return new Vector3(x,y,z); }, c=pts.reduce(([a,b],[u,y])=>[a+u/pts.length,b+y/pts.length],[0,0]) as [number,number], out=new Vector3(n[0],0,n[1]);
  kit.material=mat; pts.forEach((q,i)=>kit.tri(v(c),v(q),v(pts[(i+1)%pts.length]),out)); };
const figure=(kit:MeshKit,f:Wall,d:number,pts:readonly (readonly [number,number])[],mat:string)=>shape(kit,u=>f.point(u,d),f.n,pts,mat);
const round=(u:number,y:number,a:number,b=a,n=14)=>Array.from({length:n},(_,i):[number,number]=>[u+a*Math.cos(i/n*2*Math.PI),y+b*Math.sin(i/n*2*Math.PI)]);
/** White leaves with their bars in a darker box: `n` leaves of `m` panes. */
const sashes=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,n:number,m:number,detail:number,mat='white',d=-.07)=>{ if(detail>1) return; kit.material=mat; const a=u-half+.07, w=(2*half-.14)/n;
  for(let i=0;i<n;i++) { const l=a+i*w+.02, q=a+(i+1)*w-.02; for(const x of [l,q-.06]) f.slab(x,x+.06,y0+.07,y1-.07,d,d+.03); for(const y of [y0+.07,y1-.13]) f.slab(l,q,y,y+.06,d,d+.03); if(!detail) for(let j=1;j<m;j++) { const y=y0+.07+(y1-y0-.14)*j/m; f.slab(l,q,y-.015,y+.015,d,d+.02); } } };
/** A stone frame round an opening, in front of the wall. */
const surround=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,wide:number,mat:string,out=.05,foot=true)=>{ kit.material=mat; for(const [a,b] of [[u0-wide,u0],[u1,u1+wide]]) f.block(a,b,foot ? y0-wide : y0,y1+wide,0,out); f.block(u0,u1,y1,y1+wide,0,out); if(foot) f.block(u0,u1,y0-wide,y0,0,out); };
/** Three small triangles cut in a parapet, two on their points and one between them. */
const notches=(kit:MeshKit,at:(u:number,y:number)=>readonly [number,number],n:readonly [number,number],u:number,y:number,mat='dark')=>{ for(const [k,up] of [[-.24,0],[0,1],[.24,0]] as const) shape(kit,at,n,up ? [[u+k-.13,y-.15],[u+k+.13,y-.15],[u+k,y+.14]] : [[u+k-.13,y+.14],[u+k+.13,y+.14],[u+k,y-.15]],mat); };
const sills=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[])=>{ kit.material=mat; for(const [u,half,y] of list) f.block(u-half-.12,u+half+.12,y-.13,y,0,.14); };

const PINK='limeBlush', GREEN='doorGreen', NAVY='frameNavy';
const fronts=new Map<number,Front>([
  // 2177. A band of windows round the corner, a loggia below on round columns.
  [1951102029,{floors:[],parts:true,rows:rows(113.36,S2177,8,{
    0:[win(2.9,.35,114.1,114.6,{grille:'bars'}),roll(2.8,.62,115.95,117.3,.93,{grid:[2,1]}),roll(4.2,.6,115.95,117.3,.93,{grid:[2,1]}),win(2.6,1,119.15,120.2,{grid:[3,1]})],6:[door(.74,.42,117.9,119.95,'doorMaroon')]}),
    look:{wall:'teotonioCream',band:'white',wide:.06,frame:'white',measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(0), q=side(1), g=side(2), b=side(3); kit.material='white';
      // Yellow walls; white are the floor that stands on the columns, the foot under it and the strip under the windows.
      for(const [k,us] of [[q,[1.45,3.85]],[g,[1.3]]] as const) { around(k,0,k.l,117.58,122.06,.02,us.map(u=>[u,us.length>1 ? 1.08 : 1,119.12,120.23] as const)); k.block(0,k.l,111,114.9,0,.02); } around(f,0,f.l,111,115.78,.02,[[2.9,.41,114.04,114.66]]);
      q.block(.1,q.l,118.95,119.12,0,.14); g.block(0,2.6,118.95,119.12,0,.14); f.block(1.45,3.75,118.98,119.12,0,.12); for(const k of [f,q,g,b]) k.block(0,k.l,118.05,118.22,0,.1); f.block(2.05,4.9,115.78,115.92,0,.12);
      // The lights of the upper floor over the terrace: two threes to the avenue, one to the north.
      for(const [k,u,n] of [[q,1.45,1.08],[q,3.85,1.08],[g,1.3,1]] as const) { kit.material='glass'; k.block(u-n,u+n,119.15,120.2,0,.02); kit.material='white'; for(let i=0;i<4;i++) { const x=u-n+(2*n-.07)*i/3; k.block(x,x+.07,119.15,120.2,.02,.06); } for(const y of [119.12,120.17]) k.block(u-n,u+n,y,y+.06,.02,.06); }
      // The terrace: a parapet that steps down to the corner, round columns, two walls inside.
      kit.material='white'; for(const [u0,u1,y] of [[0,2.5,115.82],[2.5,3.25,115.45],[3.25,4,115.08]] as const) { q.slab(u0,u1,114.9,y-.07,-.2,.02); } kit.material='limeGrey'; for(const [u0,u1,y] of [[0,2.5,115.82],[2.5,3.25,115.45],[3.25,4,115.08]] as const) q.slab(u0,u1,y-.07,y,-.24,.06);
      for(const [w0,u,y] of [[q,2.55,115.82],[q,5.02,114.95],[g,2.3,114.95],[g,4.2,114.95]] as const) { kit.material='white'; drum(kit,w0.point(u,-.2),.18,.15,y,117.4,detail ? 8 : 14); w0.slab(u-.24,u+.24,117.4,117.6,-.44,.02); }
      if(detail<2) { const at=(u:number,v:number):P=>q.point(u,-v), flat=(a:P,c:P,y0:number,y1:number,mat:string,half=.03)=>{ kit.material=mat; bar(kit,a,c,[y0,y0],[y1,y1],half); };
        flat(at(.03,.25),at(.03,1.1),115.75,117.2,'limeAsh'); flat(at(.03,1.85),at(.03,2.65),115.95,117.05,'limeDark'); flat(at(.03,3.35),at(.03,4.25),114.95,117.1,'white',.02); flat(at(.03,3.45),at(.03,4.15),114.95,117,'azulejoTeal',.05);
        flat(at(.85,5.67),at(1.55,5.67),115.85,117.2,'white',.02); flat(at(.95,5.67),at(1.45,5.67),115.95,117.1,'limeAsh',.05); flat(at(.75,5.6),at(1.65,5.6),115.75,115.85,'limeGrey',.1);
        const back=(d:number)=>(u:number)=>at(u,5.7-d); shape(kit,back(.03),q.n,round(2.9,116.72,.46),'limeGrey'); shape(kit,back(.045),q.n,round(2.9,116.72,.36),'glass'); for(const y of [116.48,116.7,116.92]) flat(at(2.35,5.63),at(3.45,5.63),y,y+.06,'limeCrimson',.025); }
      // A barred light of the cellar in the wall under the terrace.
      kit.material='dark'; q.block(1.2,1.95,113.9,114.35,0,.02); kit.material='iron'; if(!detail) for(let u=1.3;u<1.95;u+=.13) q.block(u,u+.02,113.9,114.35,.02,.05);
      // The stairs to the upper floor, under the corner of the roof.
      kit.material='limeGrey'; for(let i=0;i<24;i++) { const t=1.3-4.9*i/24; box(kit,61,62.3,t-4.9/24,t,111.5,113.65+4.2*(i+1)/24); } box(kit,61,62.3,-4.7,-3.6,111,117.85);
      kit.material='white'; ramp(kit,[60.93,1.4],[60.93,-3.6],[111.5,111.5],[114.6,118.75],.1); box(kit,60.83,61.03,-4.7,-3.6,111.5,118.8);
      cover(kit,[[61,-4.7,120.3],[62.35,-4.7,120.3],[62.35,-3.3,120],[61,-3.3,120]],'mosaicGrey'); fence2177(kit,detail); pave(kit,55,79,detail); }}],
  // 2635. White, pink stone and green frames.
  [1892391931,{floors:[],parts:true,rows:rows(113.21,S2635,8,{
    0:[win(2.55,.6,114.2,114.7,{grille:'bars'}),win(8.5,.6,114.2,114.7,{grille:'bars'}),win(2.55,1.05,116.13,117.56,{grid:[4,1]}),french(5.73,.54,115.05,117.56,{colour:GREEN}),win(8.5,1.1,116.13,117.56,{grid:[4,1]}),
      win(2.6,1.05,119.44,120.93,{grid:[4,1]}),french(5.73,.52,118.5,120.93,{colour:GREEN}),win(8.5,1.1,119.44,120.93,{grid:[4,1]})],
    1:[win(7.65,.5,118.4,119.6)],6:[win(.55,.3,116.1,117.5)]}),look:{wall:'white',band:PINK,wide:.1,frame:GREEN,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1); sills(kit,f,PINK,[[2.6,1.1,119.42],[8.5,1.25,119.42]]);
      for(const [u,h,y0,y1] of [[2.55,1.05,116.13,117.56],[8.5,1.1,116.13,117.56],[2.6,1.05,119.44,120.93],[8.5,1.1,119.44,120.93]] as const) sashes(kit,f,u,h,y0,y1,4,5,detail); sashes(kit,f,5.73,.54,115.75,117.56,2,5,detail); sashes(kit,f,5.73,.52,119.2,120.93,2,4,detail); kit.material='white'; f.slab(5.27,6.19,115.08,115.75,-.08,-.03); f.slab(5.29,6.17,118.55,119.2,-.08,-.03);
      // Shelves of stone, half a metre high, under the lights of the ground floor.
      kit.material=PINK; for(const u of [2.55,8.5]) { f.block(u-1.3,u+1.3,115.62,115.94,0,.2); f.block(u-1.4,u+1.4,115.94,116.06,0,.3); }
      kit.material=PINK; f.block(0,f.l,121.2,121.5,0,.08); g.block(0,g.l,121.2,121.5,0,.08); f.block(0,5.1,115.5,115.66,0,.06); f.block(6.45,f.l,115.5,115.66,0,.06);
      // The balcony over the door, its stand below and the post at its right.
      kit.material='white'; f.block(3.9,7.1,118.3,118.5,0,1.1); f.slab(3.9,4.05,118.5,119.5,0,1.1); f.slab(6.95,7.1,118.5,119.5,0,1.1); f.slab(3.9,7.1,118.5,119.5,.98,1.1); kit.material=PINK; f.slab(3.85,7.15,119.5,119.6,.93,1.16);
      kit.material='white'; f.block(3.9,7.1,113,115,0,1.1); f.slab(6.85,7.1,115,118.3,.85,1.1); f.slab(3.9,4.15,115,118.3,.85,1.1); 
      // Its wall is cut by one long light with wrought iron in it.
      for(const [a,b,y0,y1] of [[4.15,4.85,115,115.78],[6.55,6.85,115,115.78],[4.85,6.55,115,115.22],[4.85,6.55,115.67,115.78]]) f.slab(a,b,y0,y1,.98,1.1); kit.material=PINK; f.slab(4.1,6.9,115.78,115.86,.94,1.14);
      if(detail<2) { kit.material='iron'; for(const y of [115.24,115.62]) f.slab(4.85,6.55,y,y+.03,1.02,1.05); for(let i=0;i<5;i++) { const u=4.85+.34*i, a=f.point(u+.02,1.035), b=f.point(u+.32,1.035); if(!detail) { bar(kit,a,b,[115.26,115.58],[115.29,115.61],.01); bar(kit,a,b,[115.58,115.26],[115.61,115.29],.01); } f.slab(u,u+.03,115.24,115.65,1.02,1.05); } }
      // The terrace wing: windows, a belt and a garage door down in the garden.
      pane(kit,[44.35,-3.3],[45.4,-3.3],116.15,117.6,GREEN); pane(kit,[43.15,-8],[43.15,-5.85],116.1,117.65,GREEN,4); pane(kit,[43.15,-4.2],[43.15,-3.6],116.1,117.65,GREEN,1); pane(kit,[44.1,-3.3],[45.6,-3.3],111.8,114.4,GREEN,4,GREEN);
      kit.material=PINK; box(kit,43.1,45.66,-3.3,-3.22,115.6,115.85); box(kit,43.07,43.15,-12.8,-3.22,115.6,115.85); box(kit,43.05,45.66,-3.55,-3.2,119.28,119.38); box(kit,43.05,43.4,-12.85,-3.2,119.28,119.38);
      // The glazed porch at the north side.
      pane(kit,[58.45,-8.45],[58.45,-4.85],115.5,117.7,'white',5); pane(kit,[56.9,-4.85],[58.45,-4.85],115.5,117.7,'white',2); pane(kit,[56.9,-8.45],[58.45,-8.45],115.5,117.7,'white',2); fence2635(kit,detail); pave(kit,35,55,detail); }}],
  // 2580. The "Portuguese house" of the row: tiled hoods, a picture of glazed tiles, a small loggia and a porch on columns.
  [1093550459,{floors:[],parts:true,rows:rows(110.18,S2580,10,{
    4:[french(1.7,.75,117.95,120.2,{colour:'white'})],6:[win(3.15,.47,115.45,116.95,{grid:[2,1]}),win(4.41,.47,115.45,116.95,{grid:[2,1]}),arch(.9,.27,115.5,116.85),win(3.15,.46,118.87,120.47,{grid:[2,1]}),win(4.41,.46,118.87,120.47,{grid:[2,1]})],
    7:[win(4.5,.48,120.75,121.5),win(6.8,.4,118.85,120.5),win(4.75,.4,114.75,115.55),win(6.65,.35,115.5,116.35)],8:[french(.75,.42,117.9,120.4,{colour:'white'})],9:[win(.52,.36,115.45,116.95),win(.52,.36,118.8,120.25)]}),look:{wall:'limeButter',band:'white',wide:.09,frame:GREEN,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(6); kit.material='white'; f.block(0,f.l,121.95,122.5,0,.1);
      // A field of warmer plaster round the upper lights, both pairs in one stone frame.
      kit.material='limeFaded'; for(const [a,b,y0,y1] of [[2,2.46,117.9,121.95],[5.1,5.8,117.9,121.95],[2.46,5.1,117.9,118.7],[2.46,5.1,120.62,121.95]]) f.block(a,b,y0,y1,0,.012); hood(kit,f,2.15,5.6,120.95,121.6,.6,detail,3); hood(kit,f,.05,2,117.3,117.85,.55,detail,2);
      for(const [y0,y1] of [[115.45,116.95],[118.87,120.47]]) { surround(kit,f,2.62,4.94,y0,y1,.16,'stone'); kit.material='stone'; f.block(3.66,3.9,y0,y1,0,.05); for(const u of [3.15,4.41]) { sashes(kit,f,u,.46,y0,y1-.45,2,3,detail); sashes(kit,f,u,.46,y1-.52,y1,4,1,detail); } }
      kit.material='stone'; f.block(2.45,5.15,115.2,115.3,0,.3); f.block(2.45,5.15,118.66,118.74,0,.12); for(const u of [2.6,4.75]) f.block(u,u+.24,115,115.2,0,.22); for(const u of [2.1,5.28]) { f.block(u,u+.3,119,119.08,0,.35); f.block(u+.05,u+.25,118.75,119,0,.25); }
      // The picture of glazed tiles: a saint with a child, blue on white, in a frame with a shaped head and foot.
      { const at=(k:number,y0=119.68)=>([[-.6,-.62],[-.5,-.74],[-.3,-.78],[-.2,-.92],[0,-.98],[.2,-.92],[.3,-.78],[.5,-.74],[.6,-.62],[.6,.62],[.5,.76],[.3,.8],[.2,.94],[0,1],[-.2,.94],[-.3,.8],[-.5,.76],[-.6,.62]] as const).map(([a,b]):[number,number]=>[.9+a*k,y0+b*k]);
        figure(kit,f,.012,at(1),'limeCobalt'); figure(kit,f,.018,at(.8),'azulejoWhite'); if(detail<2) { figure(kit,f,.022,[[.45,119.1],[1.35,119.1],[1.35,119.4],[1.1,119.5],[.8,119.35],[.45,119.55]],'azulejoSky'); figure(kit,f,.026,[[.78,119.12],[1.22,119.12],[1.16,119.6],[1.12,119.95],[.98,120.02],[.86,119.9],[.84,119.5]],'limeCobalt'); figure(kit,f,.03,round(1,120.1,.075),'azulejoSky'); figure(kit,f,.03,[[.68,119.72],[.9,119.68],[.88,119.95],[.74,119.98]],'azulejoSky'); figure(kit,f,.032,round(.79,120.05,.055),'limeCobalt'); } }
      if(!detail) { kit.material='iron'; f.block(f.l-.35,f.l-.3,118.35,118.4,0,.5); f.slab(f.l-.45,f.l-.2,117.85,118.3,.35,.6); }
      // The loggia: corner piers, a parapet cut by three notches, an arch below.
      kit.material='limeButter'; for(const s of [20.6,23.72]) box(kit,s,s+.34,-.94,-.6,119.1,121.05); box(kit,20.6,24.06,-.94,-.6,120.75,121.05); box(kit,20.6,20.94,-2.3,-.6,120.75,121.05);
      cover(kit,[[20.35,-.3,120.95],[24.06,-.3,120.95],[24.06,-2.35,121.85],[20.35,-2.35,121.85]]); if(!detail) notches(kit,(u)=>spot(u,-.57),[.9396,.3424],22.8,118.35);
      // The passage under it: a round arch through a thin front.
      kit.material='dark'; side(4).block(.35,1.85,113.4,115.65,0,.04);
      kit.material='limeButter'; { const v=(k:number,t:number,top=false)=>{ const [x,z]=spot(23.15-.6*Math.cos(k*Math.PI/10),t); return new Vector3(x,top ? 115.7 : 115.05+.6*Math.sin(k*Math.PI/10),z); }, n=new Vector3(.9396,0,.3424), down=new Vector3(0,-1,0);
        for(let k=0;k<10;k++) { kit.quad(v(k,-.6),v(k+1,-.6),v(k+1,-.6,true),v(k,-.6,true),n); kit.quad(v(k,-.85),v(k+1,-.85),v(k+1,-.85,true),v(k,-.85,true),n.clone().negate()); kit.quad(v(k,-.6),v(k+1,-.6),v(k+1,-.85),v(k,-.85),down); } }
      // The porch towards 1341.
      cover(kit,[[17.1,-.2,116.95],[20.6,-.2,117.6],[20.6,-7.7,117.6],[17.1,-7.7,116.95]]); kit.material='timberDark'; box(kit,17.3,20.6,-.75,-.55,116.7,116.9); box(kit,17.3,17.5,-7.5,-.55,116.7,116.9);
      kit.material='stone'; for(const [s,t] of [[17.5,-.68],[18.6,-.68],[19.65,-.68],[17.5,-4],[17.5,-7.3]] as const) { drum(kit,spot(s,t),.14,.12,113.6,116.5,detail ? 6 : 10); box(kit,s-.2,s+.2,t-.2,t+.2,113.35,113.6); box(kit,s-.2,s+.2,t-.2,t+.2,116.5,116.7); }
      // Steps along the north side: one door half way, one at their head. The flight and the landing are open below.
      kit.material='limeGrey'; for(let i=0;i<26;i++) { const t=-.7-6.3*i/26, y=113.45+4.4*(i+1)/26; box(kit,31,31.95,t-6.3/26,t,t>-2.4 ? 110 : y-.45,y); }
      kit.material='limeButter'; ramp(kit,[32.03,-.7],[32.03,-2.3],[110,110],[115.1,115.95],.08); ramp(kit,[32.03,-2.3],[32.03,-7],[114.95,116.7],[115.95,118.65],.08); box(kit,31.95,32.11,-8.6,-7,117.3,118.7); box(kit,31,31.95,-2.5,-2.3,110,114.95);
      for(const d of [31.93,32.13]) { const n=[.3424*(d>32 ? 1 : -1),-.9396*(d>32 ? 1 : -1)] as const, e=(t:number)=>spot(d,t); shape(kit,e,n,[[-7,117.3],[-7,116.7],[-7.25,117.05],[-7.6,117.3]],'limeButter'); shape(kit,e,n,[[-8.6,117.3],[-8.6,116.5],[-8.5,116.9],[-8.3,117.15],[-8,117.3]],'limeButter'); if(!detail && d>32) { for(const [t,y] of [[-3.5,116.15],[-4.95,116.95],[-7.9,118.1]]) notches(kit,u=>spot(32.14,u),n,t,y); } }
      pane(kit,[30.92,-5.55],[30.92,-4.6],116.9,119.05,'doorRed',1,'doorRed');
      // The hood over the door: tiles on a white board, a curved bracket at its free end.
      cover(kit,[[30.9,-8.4,121.45],[32.85,-8.4,121.45],[32.85,-6.75,120.8],[30.9,-6.75,120.8]]); kit.material='white'; box(kit,30.9,32.8,-8.4,-6.85,120.62,120.72); for(const d of [32.62,32.8]) shape(kit,t=>spot(d,t),[.3424*(d>32.7 ? 1 : -1),-.9396*(d>32.7 ? 1 : -1)],[[-8.4,120.62],[-8.4,119.5],[-8.15,120],[-7.7,120.35],[-6.9,120.5],[-6.9,120.62]],'white');
      // The stack goes up the north wall from the ground: white, with a row of holes under a cap of tiles.
      kit.material='white'; box(kit,32.65,33.05,-12.3,-10.1,109.5,123); box(kit,32.35,33.05,-11.85,-10.55,122.6,125.45); pane(kit,[32.78,-9.95],[32.78,-9.25],121.45,122.15,GREEN);
      if(!detail) { kit.material='dark'; for(let i=0;i<4;i++) { const t=-11.62+i*.3; shape(kit,u=>spot(33.06,u),[.3424,-.9396],[[t,125.05],[t+.1,124.85],[t+.2,125.05],[t+.1,125.3]],'dark'); } for(let i=0;i<2;i++) { const u=32.48+i*.26; shape(kit,k=>spot(k,-10.54),[.9396,.3424],[[u,125.05],[u+.09,124.85],[u+.18,125.05],[u+.09,125.3]],'dark'); } }
      { const q=[[32.25,-11.98],[33.15,-11.98],[33.15,-10.42],[32.25,-10.42]].map(([a,b])=>{ const [x,z]=spot(a,b); return new Vector3(x,125.45,z); }), t=[[32.65,-11.5],[32.75,-11.5],[32.75,-10.9],[32.65,-10.9]].map(([a,b])=>{ const [x,z]=spot(a,b); return new Vector3(x,126,z); }); kit.material='tile'; kit.loft(q,t,[true,true]); }
      fence2580(kit,detail); pave(kit,16,35,detail); }}],
  // 1341. White, balconies in both recessed ends.
  [749173394,{floors:[],parts:true,rows:rows(112.48,S1341,8,{
    0:[french(2.2,.58,114.8,116.5,{colour:GREEN}),french(2.2,.58,117.45,119.15,{colour:GREEN})],2:[1.1,3.67,5.45].flatMap(u=>[win(u,.5,115.3,116.5,{grid:[2,1]}),win(u,.5,118.15,119.3,{grid:[2,1]})]),
    4:[win(1.35,.5,113,114.1,{grille:'bars'}),french(1.45,.58,114.75,116.5,{colour:GREEN}),french(1.45,.58,117.45,119.15,{colour:GREEN})],5:[win(8.85,1.4,116.4,117.2,{grille:'bars',grid:[4,1]}),win(9.15,1.75,118.9,120.4,{grille:'bars',grid:[4,1]})]}),look:{wall:'white',band:'limeSand',wide:.13,frame:GREEN,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const a=side(0), b=side(4), m=side(2); for(const u of [1.1,3.67,5.45]) for(const [y0,y1] of [[115.3,116.5],[118.15,119.3]]) sashes(kit,m,u,.5,y0,y1,2,3,detail);
      iron(kit,a,0,a.l,117.35,detail,.95); iron(kit,b,0,b.l,117.45,detail,.95); iron(kit,b,0,b.l,114.65,detail,.95); iron(kit,a,0,a.l,114.7,detail,.95); for(const [k,u,y] of [[a,2.2,114.8],[a,2.2,117.45],[b,1.45,114.75],[b,1.45,117.45]] as const) { const top=y<116 ? 116.5 : 119.15; surround(kit,k,u-.58,u+.58,y,top,.19,'limeSand',.06,false); sashes(kit,k,u,.58,y+.55,top,2,4,detail); kit.material='white'; k.slab(u-.52,u+.52,y+.04,y+.55,-.07,-.03); }
      kit.material='white'; box(kit,13.2,14.2,-9.63,-8.37,126.75,126.9); box(kit,13.15,14.25,-9.68,-8.32,127.2,127.35);
      // The sun collector on its frame before the chimney.
      { const c=[[12.5,-5.6,123.35],[14.35,-5.6,123.35],[14.35,-8.2,126.3],[12.5,-8.2,126.3]].map(([p,t,y])=>{ const [x,z]=spot(p,t); return new Vector3(x,y,z); }); kit.material='frameNavy'; for(const k of [1,-1]) kit.quad(c[0],c[1],c[2],c[3],new Vector3(.75*.9396*k,.66*k,.75*.3424*k)); kit.material='iron'; for(const p of [12.5,14.3]) { ramp(kit,[p,-5.6],[p,-8.2],[123.2,126.15],[123.3,126.25],.03); box(kit,p-.03,p+.03,-8.23,-8.17,124.3,126.2); } }
      // A cornice of three shelves, and a lower one over each end.
      kit.material='white'; for(const [k,y] of [[a,119.72],[b,119.72],[m,120.3]] as const) { k.block(0,k.l,y-.35,y-.28,0,.04); for(const [i,d] of [.08,.18,.3].entries()) k.block(k===m ? -d : 0,k===m ? k.l+d : k.l,y+i*.19,y+i*.19+.19,0,d); }
      sills(kit,m,'limeGrey',[1.1,3.67,5.45].flatMap(u=>[[u,.46,115.28],[u,.46,118.13]] as const));
      for(const [t0,t1,y0,y1] of [[-3.7,-2.5,120.5,120.8],[-4.7,-4.1,120.5,120.8],[-16.1,-14.85,120.5,120.8]] as const) pane(kit,[14.62,t0],[14.62,t1],y0,y1,'white',2);
      fence1341(kit,detail); pave(kit,0,16,detail); }}],
  // 518. Pale yellow, brown shutters at the left, a slab over the passage and the small porch on the pavement.
  [148799478,{floors:[],parts:true,rows:rows(112.64,S518,12,{
    2:[w(1.69,.56,116.65,118.2,{pane:'shutter',colour:'timber'}),...[4.79,7.35,8.8,11.65,13.15].flatMap(u=>[roll(u,.5,117.84,119.02,u<5 || u>13 ? 1 : .5,{grid:[2,1]}),roll(u,.5,115.02,116.18,u>7 && u<12 ? 1 : .6,{grid:[2,1]}),win(u,.48,112.95,113.95,{grille:'bars'})])],
    7:[win(4.2,.7,117.4,118.9),win(6.8,.6,117.4,118.9)],9:[win(5.95,.33,118.15,119.4)],10:[w(2.95,.56,116.65,118.2,{pane:'shutter',colour:'timber'})]}),look:{wall:'limeFaint',band:'limeSand',wide:.1,frame:'white',measuredStoreys:true},
    draw:({kit,side,detail})=>{ const f=side(2), g=side(10); kit.material='limeSand'; f.block(4.1,f.l,116.48,116.58,0,.05); box(kit,-22.9,-18.6,.1,.95,114.79,115.01); box(kit,-16.05,-12.2,.1,.95,114.79,115.01);
      kit.material='white'; f.block(3.35,3.47,112.6,120.3,0,.1); f.block(f.l-.25,f.l-.13,112.6,120.3,0,.1); for(const k of [f,g]) { k.block(0,k.l,119.85,120,0,.05); k.block(0,k.l,120.15,120.4,0,.22); } box(kit,-18.64,-16.02,.05,.3,119.85,120); box(kit,-18.64,-16.02,.05,.46,120.15,120.4);
      // Broad stone frames: one light by itself, then two pairs.
      for(const [a,b] of [[4.29,5.29],[6.85,9.3],[11.15,13.65]]) for(const [y0,y1] of [[117.84,119.02],[115.02,116.18]]) surround(kit,f,a,b,y0,y1,.2,'limeSand'); kit.material='limeSand'; for(const [a,b] of [[7.85,8.3],[12.15,12.65]]) for(const [y0,y1] of [[117.84,119.02],[115.02,116.18]]) f.block(a,b,y0,y1,0,.05);
      // Louvred shutters: long leaves, a short pair over them with its corners cut, a stone head with ears and a sill on two brackets.
      for(const [s,t] of [[-20.3,.11],[-17.33,.3],[-14.34,.28]]) { kit.material='timber'; box(kit,s-.56,s+.56,t-.02,t+.03,116.65,118.23); kit.material='timberDark'; for(const y of [117.68]) box(kit,s-.56,s+.56,t+.03,t+.04,y,y+.04); box(kit,s-.012,s+.012,t+.03,t+.045,116.65,118.23);
        if(detail<2) { kit.material='timber'; for(const a of [-.56,-.07,.03,.5]) box(kit,s+a,s+a+.06,t+.03,t+.06,116.65,118.23); for(const y of [116.65,117.05,117.6,117.74,118.15]) box(kit,s-.56,s+.56,t+.03,t+.055,y,y+.08); } if(!detail) { kit.material='timberDark'; for(let y=117.18;y<117.58;y+=.08) box(kit,s-.48,s+.48,t+.028,t+.036,y,y+.03); for(let y=117.86;y<118.13;y+=.08) box(kit,s-.48,s+.48,t+.028,t+.036,y,y+.03); }
        kit.material='limeSand'; box(kit,s-.75,s+.75,t-.02,t+.09,118.23,118.42); box(kit,s-.8,s+.8,t-.02,t+.16,118.42,118.49); for(const a of [-.72,.56]) box(kit,s+a,s+a+.16,t-.02,t+.07,117.8,118.23); box(kit,s-.75,s+.75,t-.02,t+.18,116.53,116.65); for(const a of [-.66,.46]) box(kit,s+a,s+a+.2,t-.02,t+.12,116.38,116.53);
        for(const k of [-1,1]) shape(kit,(u)=>spot(s+k*u,t+.065),[.9396,.3424],[[.56,118.24],[.56,118.02],[.48,118.16],[.34,118.24]],'limeSand'); }
      // Two lights under one arch at each side of the porch, a low stone arch with a flower over them.
      for(const c of [-14.03,-20.6]) { for(const s of [c-.5,c+.5]) { kit.material='glass'; box(kit,s-.45,s+.45,.28,.34,113.4,114.4); if(!detail) { kit.material='white'; for(const q of [s-.45,s-.02,s+.41]) box(kit,q,q+.04,.3,.38,113.4,114.45); } }
        const t=c<-17 ? .2 : .36, arc=(k:number,w:number,h:number):[number,number]=>[c+w*Math.cos(Math.PI*k/10),115.01+h*Math.sin(Math.PI*k/10)]; for(let k=0;k<10;k++) shape(kit,u=>spot(u,t),[.9396,.3424],[arc(k,1.05,.44),arc(k+1,1.05,.44),arc(k+1,.9,.32),arc(k,.9,.32)],'limeSand');
        if(!detail) { for(let k=0;k<6;k++) shape(kit,u=>spot(u,t),[.9396,.3424],round(c+.13*Math.cos(k*Math.PI/3),115.15+.07*Math.sin(k*Math.PI/3),.07,.045,7),'limeGrey'); shape(kit,u=>spot(u,t+.01),[.9396,.3424],round(c,115.15,.05,.04,8),'limeSand'); } }
      pane(kit,[-23.2,-7.95],[-23.2,-7.35],121.2,122.3,'white',1); pane(kit,[-21.3,-22.7],[-21.3,-21.3],120.5,121.9,'white'); pane(kit,[-21.3,-19.8],[-21.3,-18.6],120.5,121.9,'white');
      // The porch in the line of the wall: stone piers, a white lintel, a glazed gable under boards, a brown door beside a wrought grille.
      kit.material='limeGrey'; for(const [a,b] of [[-18.3,-17.92],[-16.76,-16.3]]) box(kit,a,b,4.2,4.34,112.2,114.85); kit.material='white'; box(kit,-18.63,-16.03,4.2,4.36,114.83,115.13);
      kit.material='timberDark'; box(kit,-17.92,-16.76,4.2,4.28,112.4,114.83); kit.material='timber'; box(kit,-17.58,-16.8,4.28,4.32,112.55,114.76); if(detail<2) { kit.material='timberDark'; for(const [y0,y1] of [[112.75,113.2],[113.3,113.5]]) box(kit,-17.45,-16.93,4.32,4.33,y0,y1); kit.material='glass'; box(kit,-17.38,-17,4.32,4.335,113.62,114.5); box(kit,-17.88,-17.64,4.28,4.29,112.6,114.7);
        kit.material='iron'; if(!detail) { for(const [a,b,t] of [[-17.38,-17,4.345],[-17.88,-17.64,4.3]] as const) for(let y=a<-17.5 ? 112.65 : 113.65;y<(a<-17.5 ? 114.6 : 114.4);y+=.24) { ramp(kit,[a,t],[b,t],[y,y+.22],[y+.02,y+.24],.006); ramp(kit,[a,t],[b,t],[y+.22,y],[y+.24,y+.02],.006); } } }
      shape(kit,u=>spot(u,4.3),[.9396,.3424],[[-18.3,115.16],[-16.36,115.16],[-17.33,115.72]],'glass'); kit.material='white'; for(const k of [-1,1]) ramp(kit,[-17.33,4.3],[-17.33+k*1.62,4.3],[115.66,114.98],[115.9,115.2],.28); if(!detail) { kit.material='timberDark'; box(kit,-17.35,-17.31,4.3,4.34,115.16,115.7); }
      kit.material='tile'; for(const k of [-1,1]) ramp(kit,[-17.33,2.45],[-17.33+k*1.66,2.45],[115.9,115.19],[115.97,115.26],2.2);
      // A paved terrace behind, over the garden.
      if(!detail) { kit.material='ironWhite'; for(const y of [114.7,115.15]) box(kit,-11.2,-.3,-18.4,-18.36,y,y+.04); for(let s=-11.2;s<-.2;s+=1.2) box(kit,s,s+.04,-18.4,-18.36,114.2,115.15); }
      fence518(kit,detail); pave(kit,-43,0,detail); }}],
  // 2075. White and plain: blue frames, balconies with closed ends, rails round the roof.
  [1911584835,{floors:[],parts:true,rows:rows(110.95,S2075,6,{
    0:[1.6,4.85,7.9,11.5].flatMap(u=>[win(u,.7,116.1,117.75),win(u,.7,119.4,120.9)]),
    3:[win(2.28,1,116.3,117.9,{grid:[3,1]}),door(5.38,.43,115.45,117.85,NAVY),french(1.6,.6,119,121.2,{colour:NAVY}),french(3.08,.6,119,121.2,{colour:NAVY}),win(5.38,.47,119.6,121.15)],
    5:[door(2.3,1.1,112.5,114.9,NAVY),french(2.15,1.28,115.5,118,{colour:NAVY}),french(2.15,1.28,119.2,121.7,{colour:NAVY})]}),look:{wall:'white',band:'white',wide:.05,frame:NAVY,measuredStoreys:true},
    draw:({kit,side,detail})=>{ const a=side(3), b=side(5);
      
      // Blank white ends with their corners cut, a quarter of the width each; five dark strips between them.
      for(const [f,u0,u1,y] of [[a,.1,4.2,118.85],[b,.1,4.1,119.1],[b,.1,4.1,115.45]] as const) { const q=(u1-u0)/4, rim:[number,number][]=[[u0,0],[u0,.55],[u0+.4,.95],[u1-.4,.95],[u1,.55],[u1,0]], at=(h:number)=>rim.map(([u,d])=>{ const [x,z]=f.point(u,d); return new Vector3(x,h,z); });
        kit.material='white'; kit.loft(at(y-.26),at(y),[true,true]); for(const line of [[[u0+.05,0],[u0+.05,.55],[u0+.42,.9],[u0+q,.9]],[[u1-.05,0],[u1-.05,.55],[u1-.42,.9],[u1-q,.9]]] as [number,number][][]) for(let i=0;i<3;i++) bar(kit,f.point(...line[i]),f.point(...line[i+1]),[y-.02,y-.02],[y+.98,y+.98],.05);
        kit.material='iron'; for(let i=0;i<5;i++) f.slab(u0+q,u1-q,y+.12+i*.18,y+.17+i*.18,.87,.92); }
      kit.material='white'; b.block(.1,4.1,121.8,122.05,0,.95); a.block(4.6,a.l,118.1,118.3,0,.95);
      // Steps along the wall to the door in the corner.
      kit.material='limeGrey'; for(let i=0;i<16;i++) { const s=-59.7+3.1*i/16; box(kit,s,s+3.1/16,-1.86,-.95,111.5,112.6+2.8*(i+1)/16); } box(kit,-56.6,-55.06,-1.86,-.95,111.5,115.4); kit.material='white'; ramp(kit,[-59.7,-.92],[-56.6,-.92],[111.5,111.5],[113.5,116.3],.06); box(kit,-56.6,-55.06,-.98,-.86,111.5,116.3);
      
      // The edge of the roof: white pedestals at the corners and along the sides, three strips between each two.
      for(const k of [0,1,2,3,5]) { const f=side(k), n=Math.max(2,Math.round(f.l/2.9)+1), at=Array.from({length:n},(_,i)=>i ? i===n-1 ? f.l-.75 : (f.l-.6)*i/(n-1) : 0); kit.material='white'; at.forEach((u,i)=>f.slab(u,u+(i && i<n-1 ? .6 : .75),122.75,123.65,-.2,0)); kit.material='iron'; if(detail<2) for(let i=0;i+1<n;i++) for(const y of [122.98,123.24,123.5]) f.slab(at[i]+.6,at[i+1],y,y+.05,-.13,-.08); }
      fence2075(kit,detail); pave(kit,-62,-43,detail); }}],
  [739916774,{floors:[],parts:true,rows:rows(111.56,[3.14],4,{3:[door(2.52,1.06,112.42,114.1,'ironWhite')]}),look:{wall:'white',band:'white',wide:.08,measuredStoreys:true}}],
  [1089947187,{floors:[],parts:true,rows:rows(108.43,[4.22],4,{1:[door(2.85,2.3,110.25,112.2,'dark')]}),look:{wall:'limeGrey',band:'limeGrey',wide:.08,measuredStoreys:true}}],
]);

export const henriques621=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if(!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  return dress(h,look,{...front,floors:[...b.floors]});
};
