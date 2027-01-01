import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { drum, french, grate, iron, win, type Wall } from './azevedo601.ts';
import { bar } from './henriques621Fences.ts';
import { niche } from './junqueiroFronts533.ts';
import { fence1263, fence2212, fence2217, fence2643, fence3413, fence3539, fence4439, fence1421, fence4839, fence836 } from './monteiro612Fences.ts';

// Fronts of Rua Pedro Monteiro, ticket 612: openings by rays from the Street View of June 2026 (Rua Correia Teles: March 2022).
// Metres along a wall from its left end, seen from outside. All heights are absolute.
/** Openings dealt out to the storeys they start in. A wall left out keeps what the rules give it: nobody has seen it. */
const rows=(base:number,floors:readonly number[],by:Record<number,Hole[]>):Record<number,Hole[][]>=>Object.fromEntries(Object.entries(by).map(([k,list])=>{
  const out:Hole[][]=floors.map(()=>[]); for(const o of list) { let i=0, y=base; while(i+1<floors.length && o.y0>=y+floors[i]-.01) y+=floors[i++]; out[i].push({...o,y0:o.y0-y,y1:o.y1-y}); }
  return [k,out.map(r=>r.sort((a,b)=>a.u-b.u))];
}));
const door=(u:number,half:number,y0:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>boards(u,half,y1,colour,{y0,...more});
const three=(u:number,half:number,y0:number,y1:number):Hole=>win(u,half,y0,y1,{grid:[3,1]});
const look=(wall:string,band:string,wide:number,frame:string,more:Partial<Look>={}):Partial<Look>=>({wall,band,wide,frame,measuredStoreys:true,...more});
/** A light or a leaf laid on a wall where no storey has it: in a gable, or in a low wing that shares its wall with the house. */
const laid=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,frame:string,detail:number,n=2,fill='glass')=>{ kit.material=fill; f.block(u-half,u+half,y0,y1,0,.03); if(detail>1) return; kit.material=frame;
  for(let i=0;i<=n;i++) { const c=u-half+2*half*i/n; f.block(Math.max(u-half,c-.03),Math.min(u+half,c+.03),y0,y1,.03,.06); } for(const y of [y0,y1-.06]) f.block(u-half,u+half,y,y+.06,.03,.06); };
/** A band along a wall, open where the doors are. */
const band=(f:Wall,y0:number,y1:number,out:number,gaps:readonly (readonly [number,number])[]=[],u0=0,u1=f.l)=>{ let at=u0; for(const [u,half] of gaps) { if(u-half>at) f.block(at,u-half,y0,y1,0,out); at=u+half; } if(u1>at) f.block(at,u1,y0,y1,0,out); };
const sills=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[],tall=.12,out=.13)=>{ kit.material=mat; for(const [u,half,y] of list) f.block(u-half-.16,u+half+.16,y-tall,y,0,out); };
/** A slab with a closed rail: slots at its foot let the water out, a thin bar of iron runs over it. */
const tray=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,detail:number,mat:string,tall=.8,slots=true)=>{ const foot=slots ? at+.15 : at; kit.material=mat; f.block(u0,u1,at-.16,at,0,out); f.slab(u0,u1,foot,at+tall,out-.1,out);
  if(slots) { const n=Math.max(2,Math.round((u1-u0)/1.1)); for(let i=0;i<=n;i++) { const u=Math.min(u1-.3,Math.max(u0,u0+(u1-u0)*i/n-.15)); f.slab(u,u+.3,at,foot,out-.1,out); } }
  for(const u of [u0,u1-.1]) f.slab(u,u+.1,at,at+tall,0,out-.1); if(!slots) return;
  kit.material='iron'; for(const y of [.06,.22]) f.slab(u0,u1,at+tall+y,at+tall+y+.03,out-.07,out-.03); if(!detail) for(let u=u0+.05;u<u1;u+=.42) f.slab(u,u+.03,at+tall,at+tall+.22,out-.065,out-.035); };

// The row of five. One drawing, its stone and its colours differ.
type Axes = readonly [number,number,number,number,number];
type Kin = { base:number; l:Axes; half:readonly [number,number,number,number]; low:readonly [number,number]; door:readonly [number,number]; up:readonly [number,number]; bal:readonly [number,number]; wall:string; stone:string; leaf:string; frame:string; /** The stone under the lights; a second, darker frame round them or only its head over the blinds; how far these come down, in the order of the windows. */ foot?:string; rim?:string; head?:string; transom?:true; drops?:readonly number[]; rise?:number; shaped?:boolean; aprons?:boolean };
const kin=(k:Kin):Front=>{ const [a,c,b,c2]=k.l, r=k.rise ?? 0, [hw,hd,uw,ud]=k.half, arch:Partial<Hole>=r ? {rise:r} : {}, roller=(i:number):Partial<Hole>=>k.drops?.[i] ? {rollerDrop:k.drops[i]} : {}, F=[106.25-k.base,5.75];
  return {floors:[],parts:true,rows:rows(k.base,F,{1:[],3:[],0:[win(a,hw,k.low[0],k.low[1]-r,{grid:[2,3],...arch,...roller(0)}),win(b,hw,k.low[0],k.low[1]-r,{grid:[2,3],...arch,...roller(1)}),door(c,hd,k.door[0],k.door[1]-r,k.leaf==='lattice' ? 'mosaicGrey' : k.leaf,arch),
    win(a,uw,k.up[0],k.up[1]-r,{grid:[2,3],...arch,...roller(2)}),win(b,uw,k.up[0],k.up[1]-r,{grid:[2,3],...arch,...roller(3)}),french(c2,ud,106.48,109.95-r,{colour:k.frame,...arch,...roller(4)})]}),look:look(k.wall,k.stone,.16,k.frame),
    draw:({kit,side,detail})=>{ const f=side(0), [p,q]=k.bal; kit.material=k.foot ?? 'limeSmoke'; band(f,101.2,102.5,.05,[[c,hd+.16]]); kit.material=k.stone; band(f,106.15,106.42,.07,[[(p+q)/2,(q-p)/2]]);
      kit.material='white'; for(const [u0,u1] of [[0,.42],[f.l-.42,f.l]]) { f.block(u0,u1,102.5,106.15,0,.06); f.block(u0,u1,106.42,111.35,0,.06); } f.block(0,f.l,111.35,111.6,0,.16); f.block(0,f.l,111.6,111.75,0,.26);
      sills(kit,f,k.stone,[[a,hw,k.low[0]-.16],[b,hw,k.low[0]-.16],[a,uw,k.up[0]-.16],[b,uw,k.up[0]-.16]]);
      if(k.aprons) { kit.material=k.stone; for(const u of [a,b]) { f.block(u-uw-.1,u+uw+.1,k.up[0]-.85,k.up[0]-.28,0,.06); if(!detail) f.block(u-uw*.55,u+uw*.55,k.up[0]-.72,k.up[0]-.4,0,.1); } }
      if(k.shaped && detail<2) { kit.material=k.stone; for(const [u,h,y] of [[a,hw,k.low[1]],[b,hw,k.low[1]],[a,uw,k.up[1]],[b,uw,k.up[1]],[c,hd,k.door[1]],[c2,ud,109.95]] as const) { f.block(u-h-.24,u+h+.24,y+.16,y+.28,0,.12); f.block(u-.2,u+.2,y+.28,y+.44,0,.1); } }
      iron(kit,f,p,q,106.45,detail,.7); if(k.leaf==='lattice' && detail<2) lattice(kit,f,c,hd-.02,k.door[0]+.95,k.door[1]-r-.05,detail);
      // A light over the door behind a lattice of iron.
      if(k.transom && detail<2) { const y0=k.door[1]-r-.6, y1=k.door[1]-r-.06; kit.material='dark'; f.slab(c-hd+.06,c+hd-.06,y0,y1,-.1,-.05); kit.material='mosaicPearl'; if(!detail) { const n=5, w=(2*hd-.12)/n; for(let i=0;i<n;i++) for(const [p,q] of [[y0,y1-.02],[y1-.02,y0]]) bar(kit,f.point(c-hd+.06+w*i,-.04),f.point(c-hd+.06+w*(i+1),-.04),[p,q],[p+.02,q+.02],.01); } }
      if((k.rim || k.head) && detail<2) for(const [u,h,y0,y1] of [[a,hw,...k.low],[b,hw,...k.low],[a,uw,...k.up],[b,uw,...k.up],[c2,ud,106.48,109.95]] as const) { kit.material=k.rim ?? k.head!; if(k.head) { f.slab(u-h,u+h,y1-.2,y1,-.08,.06); continue; } f.slab(u-h,u+h,y1-.07,y1,-.09,-.02); f.slab(u-h,u+h,y0,y0+.05,-.09,-.02); for(const x of [u-h,u+h-.07]) f.slab(x,x+.07,y0,y1,-.09,-.02); }
      kit.material='limeGrey'; f.block(c-hd-.1,c+hd+.1,k.door[0]-.5,k.door[0]-.02,0,.3); }}; };

/** A door of steel: bars in squares and lozenges before dark glass, plain sheet below. */
const lattice=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,detail:number)=>{ const d=-.06; kit.material='dark'; f.slab(u-half,u+half,y0,y1,-.1,-.075); kit.material='mosaicPearl'; const n=detail ? 2 : 4, m=Math.max(1,Math.round((y1-y0)/(detail ? 1.1 : .55))), w=2*half/n, t=(y1-y0)/m;
  for(let i=0;i<=n;i++) { const x=Math.min(u+half-.03,u-half+w*i); f.slab(x,x+.03,y0,y1,-.075,-.045); } for(let j=0;j<=m;j++) { const y=Math.min(y1-.03,y0+t*j); f.slab(u-half,u+half,y,y+.03,-.075,-.045); }
  if(!detail) for(let i=0;i<n;i++) for(let j=0;j<m;j++) { const x=u-half+w*i, y=y0+t*j, up=(i+j)%2===0; bar(kit,f.point(x,d),f.point(x+w,d),up ? [y,y+t-.03] : [y+t-.03,y],up ? [y+.03,y+t] : [y+t,y+.03],.012); } };
/** Roller boxes of plastic over the lights. */
const boxes=(kit:MeshKit,f:Wall,list:readonly (readonly [number,number,number])[])=>{ kit.material='white'; for(const [u,h,y] of list) f.block(u-h-.08,u+h+.08,y,y+.3,0,.14); };

const GREY='limeGrey', BRICK='brickRed', CONC='concrete', SMOKE='limeSmoke';
/** The middles of the eight doors of the garages 1421, from the northern corner: Street View of June 2026 before them, scaled by the length of the front. */
const GARAGES=[2.45,5.43,8.41,11.39,14.37,17.35,20.33,23.31] as const;
const S869U=[6.35,7.71,13.31,14.84] as const;
/** A stairwell behind pierced blocks: a dark slot, posts of blocks and a floor line at every landing. */
const mesh=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,detail:number)=>{ kit.material='dark'; f.block(u0,u1,y0,y1,0,.03); kit.material='white'; f.block(u0-.16,u0,y0,y1,0,.16); f.block(u1,u1+.08,y0,y1,0,.1); for(const y of [106.9,109.7,112.5]) f.block(u0,u1,y,y+.16,0,.1); if(detail>1) return;
  kit.material='stoneBuff'; for(let y=y0;y<y1;y+=detail ? .9 : .3) f.block(u0,u1,y,Math.min(y1,y+.09),.03,.08); if(!detail) for(let u=u0+.14;u<u1-.1;u+=.28) f.block(u,u+.1,y0,y1,.03,.075); };
const bow=(kit:MeshKit,f:Wall,u:number,r:number,out:number,at:number,top:number,detail:number,mat:string)=>{ const c=f.point(u,out-r), n=detail ? 12 : 24; kit.material=mat; drum(kit,c,r*.72,r,at-.25,at,n); drum(kit,c,r,r,at,at+.45,n); kit.material='iron';
  const ring=(y:number,k:number)=>{ for(let i=0;i<k;i++) { const p=(j:number):P=>[c[0]+(r-.06)*Math.cos(j/k*2*Math.PI),c[1]+(r-.06)*Math.sin(j/k*2*Math.PI)], a=p(i), b=p(i+1), d=(q:P)=>(q[0]-c[0])*f.n[0]+(q[1]-c[1])*f.n[1]+out-r; if(d(a)<.02 || d(b)<.02) continue; bar(kit,a,b,[y,y],[y+.05,y+.05],.025); if(!detail && !(i%3)) bar(kit,a,[a[0]+.02,a[1]],[at+.45,at+.45],[top,top],.01); } };
  ring(top-.05,detail ? 12 : 36); };

export const fronts=new Map<number,Front>([
  // 3558, 3619, 3700, 3484, 3552
  [1815501717,kin({base:101.67,l:[2.35,5.2,7.92,5.25,0],half:[.55,.72,.55,.55],low:[103.4,105.5],door:[101.7,105.5],up:[107.7,109.6],bal:[3.95,6.55],wall:'limeSand',stone:'limeCream',leaf:'timber',frame:'white',aprons:true})],
  [1723883588,kin({base:101.51,l:[2.36,5.28,8.1,5.27,0],half:[.48,.75,.52,.55],low:[103.35,105.55],door:[101.55,105.5],up:[107.65,109.85],bal:[4,6.6],wall:'limeHoney',stone:'limeCream',leaf:'lattice',frame:'white',aprons:true})],
  [2039289914,kin({base:101.38,l:[2.25,5.17,7.9,5.04,0],half:[.56,.8,.6,.6],low:[103.4,105.8],door:[101.6,105.65],up:[107.75,109.75],bal:[3.5,6.3],wall:'limePrimrose',stone:'limeCream',leaf:'lattice',frame:'white',rise:.35})],
  [2031946273,kin({base:101.68,l:[2.35,5.23,8.12,5.35,0],half:[.55,.69,.6,.6],low:[103.6,105.85],door:[101.9,105.8],up:[107.85,110.05],bal:[4.15,6.8],wall:'limeDove',stone:'limeSand',foot:'mosaicPearl',transom:true,leaf:'doorGreen',frame:'white',head:'doorGreen',drops:[.55,.97,.5,.45,.97],aprons:true,shaped:true})],
  [1122630027,kin({base:101.99,l:[2.19,5.13,7.9,5.16,0],half:[.6,.8,.65,.65],low:[103.57,105.75],door:[102.2,105.7],up:[107.85,110.05],bal:[3.5,6.15],wall:'limeLemon',stone:'white',leaf:'doorMaroon',transom:true,frame:'white',rim:'doorGreen'})],
  // 2246. Brick between concrete slabs; the ground floor stands back behind four piers.
  [1316127634,{floors:[],parts:true,rows:rows(102.15,[3.3,2.7,2.7,5.05],{0:[{...niche(6.4,5.98,102.2,105.35,2.6),pane:'inner',colour:BRICK,frame:BRICK,walk:CONC},
    ...[105.6,108.3,111].flatMap((y,i)=>[three(1.79,i ? 1.25 : 1.3,y+.8,y+2.05),three(11,1.19,y+.8,y+2.05),french(5.2,.87,y,y+2.05,{colour:'timber'}),french(7.65,.93,y,y+2.05,{colour:'timber'})])]}),look:look(BRICK,CONC,.06,'timber'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=CONC; for(const [u,h] of [[.4,.4],[3.4,.3],[6.4,.16],[9.5,.32],[12.3,.4]]) f.block(u-h,Math.min(f.l,u+h),101.9,105.35,-.35,.02);
      // The shops and the doors at the back of the walk.
      for(const [u,h,fill,n] of [[1.85,1.3,'glass',3],[3.88,.36,'door',1],[5.8,.43,'door',1],[9.64,.38,'door',1],[11.76,.95,'glass',2]] as const) { kit.material=fill; f.block(u-h,u+h,102.2,104.5,-2.58,-2.54); if(detail>1) continue; kit.material='ironWhite'; for(let i=0;i<=n;i++) { const c=u-h+2*h*i/n; f.block(Math.max(u-h,c-.03),Math.min(u+h,c+.03),102.2,104.5,-2.54,-2.5); } f.block(u-h,u+h,104.44,104.5,-2.54,-2.5); }
      kit.material=SMOKE; f.block(0,f.l,105.35,105.55,0,.06); for(const y of [107.68,110.38]) f.block(0,f.l,y,y+.58,0,.06); f.block(0,f.l,115.5,115.75,0,.3); for(const u of [0,f.l-.3]) f.block(u,u+.3,105.55,115.5,0,.1);
      for(const [y,out] of [[105.55,.35],[108.3,1.2],[111,1.2]] as const) { iron(kit,f,3.2,9.8,y,detail,out); kit.material=CONC; f.block(3.2,9.8,y-.2,y,0,out); } }}],
  // 3097. White with a rail of slotted concrete over the whole width, green tiles beside it.
  [883140265,{floors:[],parts:true,// The walls to the yard are out of sight: one plain light to a floor stands for what may be there.
    rows:rows(101.84,[2.56,2.8,2.8,4.4],{5:[],3:[],1:[105.4,108.2].map(y=>win(5.2,.45,y,y+1.3)),2:[105.4,108.2].map(y=>win(2.8,.45,y,y+1.3)),4:[105.4,108.2].map(y=>win(1.75,.45,y,y+1.3)),0:[win(2.97,.98,102.9,104.15),win(6.88,.98,102.9,104.15),door(10.7,.9,101.6,104.2,'iron'),
    ...[104.45,107.25,110.05].flatMap(y=>[2.96,6.75].map(u=>w(u,.85,y,y+2.3,{pane:'shutter',colour:'limeSmoke'}))),...[105.8,109,112.1].map(y=>three(10.9,1.35,y,y+1.5))]}),look:look('white',GREY,.07,'white'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='stoneBuff'; f.block(0,1.9,101.4,104.2,0,.05); f.block(4.05,5.8,101.4,104.2,0,.05); f.block(7.95,9,101.4,104.2,0,.05); for(const u of [2.97,6.88]) f.block(u-1.08,u+1.08,101.4,102.8,0,.05);
      kit.material=GREY; f.block(9,9.7,101.4,104.3,0,.05); f.block(11.7,f.l,101.4,104.3,0,.05);
      // Glazed tiles are laid round the windows of the right hand house.
      kit.material='azulejoTeal'; for(const [y0,y1] of [[104.45,105.7],[107.4,108.9],[110.6,112],[113.7,114.3]]) f.block(9.05,f.l-.05,y0,y1,0,.03); for(const y of [105.7,108.9,112]) { f.block(9.05,9.45,y,y+1.7,0,.03); f.block(12.35,f.l-.05,y,y+1.7,0,.03); }
      sills(kit,f,GREY,[[10.9,1.35,105.72],[10.9,1.35,108.92],[10.9,1.35,112.02]]); kit.material=GREY; f.block(9.05,f.l,104.3,104.45,0,.08);
      for(const y of [104.4,107.2,110]) tray(kit,f,.05,8.95,y,1.2,detail,'white'); kit.material='white'; f.block(8.95,9.05,104.4,114.3,0,.06); }}],
  // 2643. Cream with a stone cornice up the gable.
  [1908634383,{floors:[],parts:true,rows:rows(101.61,[3.5,4.09],{1:[],5:[],0:[win(2.55,.49,102.3,104.15),win(8.82,.6,102.3,104.15),door(5.55,.62,101.45,104.15,'door'),win(2.54,.5,106.1,107.9),win(8.78,.6,106.1,107.95),french(5.58,.6,105.24,107.95,{colour:'white'})]}),look:look('limeButter','stone',.15,'white'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='stone'; band(f,101.2,102,.05,[[5.55,.8]]); f.block(0,f.l,104.95,105.12,0,.07); sills(kit,f,'stone',[[2.55,.49,102.14],[8.82,.6,102.14],[2.54,.5,105.94],[8.78,.6,105.94]]);
      iron(kit,f,4.4,7.05,105.22,detail,.7); laid(kit,f,5.55,.52,109.1,111.3,'white',detail); kit.material='stone'; for(const u of [4.88,6.07]) f.block(u,u+.15,109.1,111.45,0,.06); f.block(4.88,6.22,111.3,111.45,0,.06); iron(kit,f,4.75,6.35,109.08,detail,.45);
      // The cornice turns in a little at the foot of the gable and climbs with the roof.
      const v=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); }, n=new Vector3(f.n[0],0,f.n[1]); kit.material='stone'; f.block(0,1.1,108.95,109.15,0,.14); f.block(f.l-1.1,f.l,108.85,109.05,0,.14);
      for(const [a,b,c,e] of [[0,109.15,5.5,112.65],[5.5,112.65,f.l,109.05]]) { kit.quad(v(a,b-.3,.12),v(c,e-.3,.12),v(c,e-.05,.12),v(a,b-.05,.12),n); kit.quad(v(a,b-.3,.12),v(c,e-.3,.12),v(c,e-.3,0),v(a,b-.3,0),new Vector3(0,-1,0)); kit.quad(v(a,b-.05,.12),v(c,e-.05,.12),v(c,e-.05,0),v(a,b-.05,0),new Vector3(0,1,0)); }
      fence2643(kit,detail); }}],
  // 869. Pilasters, pairs of lights and a round balcony at each end.
  [2050152655,{floors:[],parts:true,rows:rows(101.7,[2.4,2.85,4.25],{0:[door(1.85,1,101.6,103.5,'limeSmoke'),win(1.79,.68,105,106.5),french(1.92,.6,107,109.8,{colour:'timber'}),door(4.45,.44,102,103.9,'timberHoney'),win(4.46,.44,105.05,105.8),
    ...S869U.flatMap(u=>{ const h=u<10 ? .52 : .6; return [win(u,h,102.7,103.55,{}),win(u,h,105,106.65),win(u,h,108.6,110.1)]; }),win(9.69,.45,105.05,105.8),french(9.66,.5,101.55,103.9,{colour:'timber'}),french(11.43,.6,101.55,103.9,{colour:'timber'}),win(11.41,.5,105.05,105.8),win(17.45,.42,105.05,105.8),french(17.4,.45,101.55,103.9,{colour:'timber'}),
    door(20.63,.89,101.6,103.6,'limeSmoke'),win(20.48,.7,105,106.85),french(20.9,.6,107,109.8,{colour:'timber'})]}),look:look('limeTan',GREY,.1,'timber'),
    draw:({kit,side,detail})=>{ const f=side(0);
      // Below the belt the wall is pale yellow, above it bare render.
      kit.material='limeLemon'; { const gaps:[number,number][]=[[1.85,1],[4.45,.44],[9.66,.5],[11.43,.6],[17.4,.45],[20.63,.89]]; band(f,101.2,102.6,.02,gaps.map(([u,h])=>[u,h+.1])); band(f,103.65,104.02,.02,[[9.66,.6],[4.45,.54],[11.43,.7],[17.4,.55]].sort((a,b)=>a[0]-b[0]) as [number,number][]); }
      kit.material=GREY; f.block(0,f.l,104.02,104.2,0,.05); f.block(0,f.l,110.75,111.05,0,.2); for(const u of [3.35,10.33,18.55]) f.block(u-.32,u+.32,104.28,110.75,0,.1);
      for(const [a,b] of [[5.65,8.4],[12.5,15.65]]) { f.block(a,b,104.78,104.9,0,.16); f.block(a,b,108.38,108.5,0,.16); } bow(kit,f,2.2,1.35,1,106.95,107.95,detail,GREY); bow(kit,f,20.9,1.35,1,106.95,107.95,detail,GREY); }}],
  // 4371. A stepped parapet over three bays.
  // 6178. Two walls stand against the next houses; the door is assumed.
  [1458640426,{floors:[],rows:rows(105.05,[3.25],{0:[],1:[door(1.7,.45,105.05,107.1,'timber'),win(4.7,.5,106,107.3)],2:[]}),look:{}}],
  [2139042187,{floors:[],parts:true,rows:rows(101.45,[3.95,4],{0:[win(1.95,.51,103,104.55,{rollerDrop:.97}),win(8.57,.55,103,104.55,{rollerDrop:.93}),door(5.3,.56,101.45,104.75,'door'),win(1.96,.53,106.75,108.3,{rollerDrop:.8}),win(8.56,.53,106.75,108.3,{rollerDrop:.82}),french(5.25,.52,105.68,108.35,{colour:'white',rollerDrop:.85})]}),look:look('teotonioPale','limeCream',.05,'white'),
    draw:({kit,side,detail})=>{ const f=side(0), L='limeCream', bays=[[.9,2.85],[3.9,6.6],[7.4,9.75]] as const; kit.material=GREY; band(f,101.1,102.1,.06,[[5.3,.78]]); sills(kit,f,GREY,[[1.95,.51,102.95],[8.57,.55,102.95],[1.96,.53,106.7],[8.56,.53,106.7]]);
      // Broad pilasters run up into the plain wall over the bays; the heads of the yellow fields step in at their corners.
      kit.material=L; for(const [u0,u1] of [[0,.9],[2.85,3.9],[6.6,7.4],[9.75,f.l]]) f.block(u0,u1,102.1,108.95,0,.06); for(const [a,b,y] of [[0,3.27,110],[3.27,7.24,110.5],[7.24,f.l,110]]) { f.block(a,b,108.95,y,0,.06); f.slab(a,b,y,y+.05,-.3,.09); }
      for(const [a,b] of bays) { f.block(a,a+.32,108.55,108.95,0,.06); f.block(b-.32,b,108.55,108.95,0,.06); } for(const [a,b] of [bays[0],bays[2]]) f.block(a,b,105.5,105.72,0,.05);
      for(const u of [4.52,5.9]) f.block(u,u+.2,101.45,104.95,0,.08); f.block(4.52,6.1,104.77,105,0,.08); boxes(kit,f,[[1.95,.51,104.58],[8.57,.55,104.58],[1.96,.53,108.33],[8.56,.53,108.33],[5.25,.52,108.38]]);
      kit.material='white'; for(const u of [.4,9.95]) { f.block(u-.05,u+.05,101.5,109,0,.16); f.block(u-.14,u+.14,109,109.25,0,.24); } // The balcony: three panels of square iron, a smaller square hung in each.
      kit.material=L; f.slab(4.1,6.45,105.42,105.65,0,.74); kit.material='iron'; for(const y of [105.72,106.55]) f.block(4.15,6.4,y,y+.04,.66,.7); if(detail<2) { for(const u of [4.15,4.89,5.63,6.37]) f.block(u,u+.03,105.65,106.59,.66,.7); for(const u of [4.15,6.37]) for(const y of [105.72,106.05,106.55]) f.block(u,u+.03,y,y+.03,0,.68); for(const u of [4.18,4.92,5.66]) { f.block(u,u+.71,106.28,106.31,.67,.69); for(const x of [.2,.48]) f.block(u+x,u+x+.025,105.75,106.28,.67,.69); f.block(u+.2,u+.505,106.02,106.05,.67,.69); } }
      // The door: a light with iron rays, two long panels of iron scrolls.
      kit.material='dark'; if(detail<2) { f.slab(4.84,5.76,104.2,104.68,-.1,-.05); for(const u of [4.88,5.38]) f.slab(u,u+.34,102.5,104.05,-.1,-.05); } if(!detail) { kit.material='iron'; for(let i=1;i<8;i++) { const t=Math.PI*i/8; bar(kit,f.point(5.3,-.04),f.point(5.3-.44*Math.cos(t),-.04),[104.22,104.22+.44*Math.sin(t)],[104.24,104.24+.44*Math.sin(t)],.01); } } }}],
  // 3413. Pink fields between grey pilasters, round verandas at the corner, a terrace with steps at the east side.
  [1547207120,{floors:[],parts:true,rows:rows(101.1,[5.05,3.95],{
    0:[win(2.29,.6,103.7,105.25),win(7.91,.6,103.7,105.25),door(5.2,.62,101.15,105.2,'timberDark'),win(2.28,.58,107.4,108.75),win(7.96,.58,107.4,108.75),french(5.22,.5,106.4,108.85,{colour:'timber'})],
    1:[],2:[french(1.1,.45,102.55,104.9,{colour:'limeTan'}),french(1.1,.45,106.2,108.4,{colour:'limeTan'})],3:[win(3.04,.6,103.7,105.3,{grille:'bars'}),win(6.6,.62,103.7,105.3,{grille:'bars'}),win(3.04,.6,107.4,108.75),win(6.6,.62,107.4,108.75)],
    4:[door(2.35,.48,103.4,105.5,'timberDark'),french(2.35,.5,106.2,108.5,{colour:'timberDark'})],5:[win(5.02,.36,103.95,105.25,{rollerDrop:.55}),win(7.67,.38,103.95,105.2,{rollerDrop:.6}),win(5.02,.38,106.93,108.15,{rollerDrop:.4}),win(7.65,.39,107,108.25,{rollerDrop:.5})]}),look:look('limeRosa','stone',.12,'timberDark'),
    draw:({kit,side,detail})=>{ const f=side(0), g=side(3), e=side(4), L='limeCream'; kit.material=L; band(f,101,102.5,.05,[[2.1,.82],[5.2,.76],[7.83,.84]]); g.block(0,g.l,101.2,102.5,0,.05); for(const [u,h] of [[2.1,.7],[7.83,.72]]) grate(kit,f,u-h,u+h,101.35,101.95,.02,detail); kit.material=L;
      for(const [s,list] of [[f,[.35,3.59,6.65,9.34]],[g,[1.8,4.3,5.34,7.75]]] as const) for(const u of list) { s.block(u-.36,u+.36,102.5,109.15,0,.07); s.block(u-.42,u+.42,109.05,109.2,0,.1); }
      { const s=side(5); s.block(s.l-.5,s.l,102.5,109.2,0,.05); s.block(0,s.l,103.86,103.94,0,.04); } for(const s of [f,g,e,side(5)]) { s.block(0,s.l,109.25,109.7,0,.1); s.block(0,s.l,109.7,109.95,0,.28); }
      // Sunk panels below and over the lights.
      if(detail<2) { kit.material='limeBlush'; for(const [s,list] of [[f,[2.29,7.93]],[g,[3.04,6.6]]] as const) for(const u of list) for(const [y0,y1] of [[102.75,103.4],[105.9,106.85]]) s.block(u-.68,u+.68,y0,y1,0,.03); kit.material=L; for(const [u0,u1,y0,y1] of [[0,1.7,106.15,109.2],[3,4.45,106.15,109.2],[1.7,3,108.65,109.2]]) e.block(u0,u1,y0,y1,0,.03); e.block(6.35,7.05,103.8,109.2,0,.05); }
      // The light in the dormer that looks out on the corner.
      { const a=f.point(f.l,0), b=g.point(0,0), l=Math.hypot(b[0]-a[0],b[1]-a[1]), e1:P=[(b[0]-a[0])/l,(b[1]-a[1])/l], out:P=[-e1[1],e1[0]], at=(u:number,d:number):P=>[(a[0]+b[0])/2+e1[0]*u+out[0]*d,(a[1]+b[1])/2+e1[1]*u+out[1]*d];
        const pane=(u0:number,u1:number,y0:number,y1:number,d:number)=>bar(kit,at(u0,d),at(u1,d),[y0,y0],[y1,y1],.03); kit.material='glass'; pane(-.75,.75,111.2,111.8,.47); kit.material='timberDark'; for(const u of [-.75,0,.75]) pane(u-.04,u+.04,111.2,111.8,.5); for(const y of [111.17,111.75]) pane(-.79,.79,y,y+.06,.5); }
      // One thin post on each floor carries the slab over it.
      kit.material=L; { const c:P=[837.05,94.95]; drum(kit,c,.12,.12,103.7,105.62,detail ? 6 : 12); drum(kit,c,.12,.12,107.35,109.12,detail ? 6 : 12); }
      sills(kit,f,'stone',[[2.29,.6,103.57],[7.91,.6,103.57],[2.28,.58,107.27],[7.96,.58,107.27]]); sills(kit,g,'stone',[[3.04,.6,103.57],[6.6,.62,103.57],[3.04,.6,107.27],[6.6,.62,107.27]]); iron(kit,f,3.3,7.3,106.15,detail,.6);
      // From the terrace the steps go down along the wall.
      kit.material='limeTan'; for(let i=0;i<9;i++) { const u=3.7+3.2*i/9; e.block(u,u+3.2/9,103.6,106.15-1.7*(i+1)/9,0,1.5); }
      { const at=(u:number):P=>e.point(u,1.5); bar(kit,at(3.7),at(6.9),[103.6,103.6],[107.1,105.2],.08); } fence3413(kit,detail); }}],
  // 4439. Pale blue: a high main floor and a small house in the roof.
  [2054389877,{floors:[],parts:true,rows:rows(101.7,[2.1,5.4],{0:[win(2.2,.48,102.67,103.7),win(6.89,.48,102.67,103.7),win(2.2,.5,105.25,107),win(6.88,.5,105.25,107),door(4.54,.55,103.8,106.95,'doorGreen')],
    1:[2.19,4.83,7.57].map(u=>win(u,.57,104.6,106.4)),3:[]}),look:look('limeIce','limeIce',.03,'white'),
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1); kit.material='oliveGrey'; f.block(0,f.l,101.1,102.5,0,.05); kit.material='limeIce'; f.block(0,f.l,107.98,108.12,0,.14); f.block(0,f.l,108.68,108.9,0,.12); f.block(0,f.l,108.9,109.06,0,.26);
      // The gutter hides the edge of the tiles; under the attic a ledge runs on instead.
      kit.material='white'; for(const [u0,u1] of [[-.1,2.84],[6.2,f.l+.1]]) f.slab(u0,u1,108.74,109.02,.4,.58); kit.material='limeIce'; f.slab(2.84,6.2,108.74,109.06,0,.58);
      // Flat pilasters between the bays, a zigzag under the cornice.
      for(const [u0,u1] of [[0,.3],[.92,1.38],[3.13,3.63],[5.45,5.95],[7.71,8.17],[8.8,f.l]]) f.block(u0,u1,104.2,107.98,0,.06); if(!detail) { kit.material='white'; for(const [u0,u1,n] of [[1.45,3.05,4],[3.75,5.33,4],[6.05,7.63,4]]) for(let i=0;i<n;i++) { const w=(u1-u0)/n, x=u0+w*i; for(const [p,q] of [[107.58,107.87],[107.87,107.58]]) bar(kit,f.point(x,.02),f.point(x+w,.02),[p,q],[p+.045,q+.045],.02); } }
      // Stone heads with ears, sills, ribbed plates under the windows, green frames round the white leaves.
      kit.material='limeSand'; for(const [u,h] of [[2.2,.5],[6.88,.5],[4.54,.55]]) { f.block(u-h-.2,u+h+.2,107.02,107.24,0,.07); for(const s of [-1,1]) f.block(Math.min(u+s*h,u+s*(h+.2)),Math.max(u+s*h,u+s*(h+.2)),106.55,107.02,0,.07); } for(const u of [2.2,6.89]) f.block(u-.7,u+.7,103.74,103.95,0,.07);
      for(const u of [2.2,6.88]) { kit.material='limeIce'; f.block(u-.53,u+.53,104.28,105,0,.03); if(!detail) for(let i=0;i<9;i++) f.block(u-.5+i*.118,u-.44+i*.118,104.28,105,.03,.07); }
      if(detail<2) { kit.material='doorGreen'; for(const [u,h,y0,y1] of [[2.2,.48,102.67,103.7],[6.89,.48,102.67,103.7],[2.2,.5,105.25,107],[6.88,.5,105.25,107]]) { f.slab(u-h,u+h,y1-.07,y1,-.09,-.01); f.slab(u-h,u+h,y0,y0+.05,-.09,-.01); for(const x of [u-h,u+h-.07]) f.slab(x,x+.07,y0,y1,-.09,-.01); } for(const u of [2.2,6.88]) f.slab(u-.5,u+.5,106.42,106.49,-.09,-.01);
        kit.material='glass'; f.slab(4.08,5,106.32,106.86,-.1,-.05); for(const u of [4.16,4.64]) f.slab(u,u+.28,104.85,106.05,-.1,-.05); if(!detail) { kit.material='doorGreen'; for(const u of [4.16,4.64]) for(let j=0;j<5;j++) for(const s of [0,1]) bar(kit,f.point(u,-.04),f.point(u+.28,-.04),s ? [104.85+.24*j,105.07+.24*j] : [105.07+.24*j,104.85+.24*j],s ? [104.87+.24*j,105.09+.24*j] : [105.09+.24*j,104.87+.24*j],.01); } }
      // The attic stands in the plane of the front: two windows under a crest of old stone with sloping ends, no tiles.
      for(const u of [3.84,5.23]) { laid(kit,f,u,.43,109.12,110.42,'doorGreen',detail,1); if(detail<2) { kit.material='white'; for(const [p,q] of [[-.36,-.3],[-.03,.03],[.3,.36]]) f.block(u+p,u+q,109.19,110.35,.03,.05); for(const y of [109.19,110.29]) f.block(u-.36,u+.36,y,y+.06,.03,.05); } }
      kit.material='stoneOld'; for(const [u0,u1,p,q] of [[2.84,3.12,110.95,111.2],[3.12,5.75,111.2,111.2],[5.75,6.2,111.2,110.88]]) bar(kit,f.point(u0,-.18),f.point(u1,-.18),[110.7,110.7],[p,q],.24);
      laid(kit,g,4.84,.6,108.1,109.1,'white',detail); sills(kit,f,'limeSand',[[2.2,.5,105.2],[6.88,.5,105.2]],.15); sills(kit,g,GREY,[2.19,4.83,7.57].map(u=>[u,.57,104.48] as const));
      kit.material=GREY; for(let i=0;i<8;i++) f.block(3.75,5.35,101.2,101.7+2.07*(i+1)/8,0,2.3-2.3*i/8); kit.material='iron'; for(const u of [3.78,5.28]) { f.slab(u,u+.04,104.4,104.45,0,.7); if(!detail) for(const v of [.1,.4,.66]) f.slab(u,u+.03,103.5,104.4,v,v+.03); } fence4439(kit,detail); }}],
  // 836. Balconies round the bend, a stairwell behind a lattice at the corner.
  [1325127164,{floors:[],parts:true,rows:rows(103.55,[2.25,2.75,2.9,4.5],{
    0:[three(1.92,.75,103.85,104.95),three(1.92,.75,107,108.2),three(1.92,.75,110.1,111.4),three(1.92,.75,113.25,114.6),...[105.85,108.6,111.5].map(y=>french(5.25,.63,y,y+2.3,{colour:'ironWhite'}))],
    1:[...[105.85,108.6,111.5].flatMap(y=>[win(.66,.5,y+.9,y+2.25),french(5.46,.56,y,y+2.1,{colour:'ironWhite'}),win(8.4,.76,y+.85,y+2.1)]),door(3.49,.7,102.35,104.6,'iron'),three(8.46,.8,103.86,104.92),three(12.55,.97,103.9,104.95),three(12.55,.97,107,108.25),three(12.55,.97,110.1,111.4),three(12.55,.97,113.2,114.65)],
    2:[],3:[],4:[french(3.3,.55,103.57,105.65,{colour:'ironWhite'})],13:[],14:[]}),look:look('limeCream','limeCream',.06,'ironWhite'),
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1), e=side(4); for(const y of [105.8,108.55,111.45]) { tray(kit,f,4.15,f.l,y,1.1,detail,'limeCream',.35,false); tray(kit,g,0,1.9,y,1.1,detail,'limeCream',.35,false); tray(kit,g,4.95,9.5,y-.05,1.1,detail,'limeCream',.35,false); }
      kit.material='iron'; if(!detail) for(const y of [105.8,108.55,111.45]) for(const [s,a,b] of [[f,4.15,f.l],[g,0,1.9],[g,4.95,9.5]] as const) { s.slab(a,b,y+.95,y+1,1.02,1.07); for(let u=a+.1;u<b;u+=.14) s.slab(u,u+.02,y+.35,y+.95,1.03,1.06); }
      kit.material='stoneBuff'; g.block(1.9,3.04,104.9,115.6,0,.08); g.block(3.54,4.9,104.9,115.6,0,.08); g.block(3.04,3.54,104.9,107.1,0,.08); g.block(3.04,3.54,114.3,115.6,0,.08); kit.material='dark'; g.block(3.04,3.54,107.1,114.3,0,.03); if(!detail) { kit.material='stoneBuff'; for(let y=107.5;y<114.2;y+=.6) g.block(3.04,3.54,y,y+.08,.03,.06); }
      // The porch and the lattice over the door.
      kit.material='white'; g.block(2.7,5.6,104.72,104.9,0,1.3); g.slab(5.4,5.6,101.9,104.72,1.1,1.3); kit.material='iron'; f.block(4.02,4.1,103.6,115.8,0,.08);
      mesh(kit,e,.95,2.05,103.6,115.8,detail);
      // The terrace at the corner stands on a foot faced with stone, with a door to the cellar.
      kit.material='stoneBuff'; e.block(.9,4.55,101,103.3,0,.05); kit.material='timberDark'; e.block(2.5,3.1,101.3,103.1,.05,.08); kit.material='dark'; e.block(3.4,4.2,102.4,103,.05,.08);
      kit.material='iron'; for(const y of [103.65,104.5]) { e.slab(-.5,4.4,y,y+.04,.88,.92); for(const u of [-.5,4.36]) e.slab(u,u+.04,y,y+.04,0,.9); } if(!detail) for(let u=-.45;u<4.4;u+=.14) e.slab(u,u+.02,103.65,104.5,.89,.91);
      { const c=side(2); for(const y of [105.8,108.55,111.45]) { for(const k of [.1,.9]) c.slab(.05,1.5,y+k,y+k+.04,.84,.88); if(!detail) for(let u=.1;u<1.5;u+=.14) c.slab(u,u+.02,y+.1,y+.9,.85,.87); } } fence836(kit,detail); }}],
  // 1263. Seven columns of lights over four floors, panels of dark red between beige bands.
  [311407138,{floors:[],parts:true,rows:rows(104.96,[2.99,2.95,2.95,3.55],{0:[...[[1.44,.47],[4.71,.49],[7.53,.78],[13.46,.82],[16.4,.55],[19.87,.6]].flatMap(([u,h])=>[106.1,108.9,111.85,114.8].map((y,i)=>win(u,h,y,y+(i ? 1.3 : 1.05),{pane:'plain',grid:[2,1]}))),
    ...[109.1,112.15,115.15].map(y=>win(10.45,.67,y,y+1.05,{pane:'plain',grid:[2,1]})),door(11.11,.58,104.4,106.7,'iron')]}),look:look('limeRaspberry','limeSand',.05,'ironWhite'),
    draw:({kit,side,detail})=>{ const f=side(0), cols=[[1.44,.47],[4.71,.49],[7.53,.78],[13.46,.82],[16.4,.55],[19.87,.6]] as const; kit.material='limeSand'; band(f,104,106.02,.04,[[11.11,.66]]);
      // A beige band under every row of sills, a beige field over every light; dark red between them.
      for(const [y0,y1] of [[108.1,108.82],[111.05,111.77],[114,114.72]]) { f.block(0,9.3,y0,y1,0,.04); f.block(11.95,f.l,y0,y1,0,.04); } f.block(0,f.l,117.1,117.35,0,.15);
      for(const [u,h] of cols) for(const [y0,y1] of [[107.23,108.1],[110.28,111.05],[113.23,114],[116.18,117.1]]) f.block(u-h-.05,u+h+.05,y0,y1,0,.04); for(const u of [0,9.05,11.95,f.l-.25]) f.block(u,u+.25,106.02,117.1,0,.06); f.block(9.3,11.95,107,107.5,0,.04);
      kit.material='iron'; for(const [u,h] of cols) for(const y of [108.4,111.35,114.3]) { for(const k of [0,.58]) f.slab(u-h-.12,u+h+.12,y+k,y+k+.03,.1,.13); if(!detail) for(let a=u-h-.1;a<u+h+.12;a+=.13) f.slab(a,a+.02,y-.12,y+.58,.105,.125); }
      fence1263(kit,detail); }}],
  // 3539. Bare concrete, open below.
  [1857050458,{floors:[],parts:true,rows:rows(100.93,[2.67,3.7,3],{0:[{...niche(4.5,4.1,100.95,103.45,3),walk:CONC},win(1.75,1.35,108,109.9,{pane:'plain',grid:[2,1]}),win(4.25,1.5,104,106.3,{pane:'plain',grid:[2,1]})],1:[win(1.89,1.28,108.55,110.1,{pane:'plain',grid:[2,1]})]}),look:look('limeAsh','limeAsh',.03,'slateDark'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=SMOKE; if(!detail) for(const y of [105.4,107.3,109.2]) f.block(0,f.l,y,y+.03,0,.006); f.block(4.4,4.75,100.9,103.45,-.4,-.05); fence3539(kit,detail); }}],
  // 2217. Pink; a balcony over two bays, a terrace grown over with ivy under it, a low wing with a deck at the right.
  [249687527,{floors:[],parts:true,rows:rows(101.15,[4.65,3.5,3.8],{0:[win(2.92,.75,106.55,108.05),door(6.05,.58,105.85,107.9,'white'),win(9.53,.76,106.45,108.05),win(9.57,.67,104.05,104.95,{grille:'diamond'}),door(2.9,1.15,102.2,104.3,'dark'),win(2.9,.76,110.2,111.7),french(5.99,.58,109.4,111.6,{colour:'white'}),win(9.54,.76,110,111.7)]}),look:look('limeRosa','white',.1,'white'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeSand'; f.block(.05,7.5,108.95,109.35,0,1.1); f.slab(.05,7.5,109.35,109.6,1,1.1); for(const u of [.05,7.4]) f.slab(u,u+.1,109.35,109.6,0,1); kit.material='ironWhite'; f.slab(.05,7.5,110.05,110.1,1.03,1.07); for(let u=.1;u<7.5;u+=detail ? 3.6 : 1.2) f.slab(u,u+.04,109.6,110.05,1.03,1.07);
      kit.material='stone'; f.block(0,11.45,113.3,113.6,0,.1); kit.material='white'; f.block(0,11.45,112.95,113.3,0,.05); f.block(11.45,f.l,108.45,108.7,0,.08); laid(kit,f,13.03,.8,106.45,107.95,'white',detail);
      kit.material='ironWhite'; for(const y of [109.05,109.45]) f.slab(11.5,f.l,y,y+.04,-.12,-.08); for(let u=11.5;u<f.l;u+=detail ? 2.6 : .9) f.slab(u,u+.04,108.6,109.45,-.12,-.08);
      // The terrace, its ivy, and the steps that go down from it along the wall.
      kit.material=GREY; f.block(0,7,105.6,105.83,0,1.5); for(const u of [0,6.75]) f.slab(u,u+.25,101,105.6,1.25,1.5); for(let i=0;i<11;i++) { const u=7+2.3*i/11; f.block(u,u+2.3/11,101.5,105.83-2.4*(i+1)/11,0,1.1); }
      kit.material='hedge'; { const ivy=(u0:number,u1:number,low:[number,number],high:[number,number],v=1.57)=>bar(kit,f.point(u0,v),f.point(u1,v),low,high,.16); // one drape: hanging low at both ends, an arch between, then down with the steps
        ivy(-.1,1.1,[102,103.9],[106.35,106.55]); ivy(1.1,2.4,[103.9,105],[106.55,106.5]); ivy(2.4,4.6,[105,105],[106.5,106.6]); ivy(4.6,7,[105,102.6],[106.6,106.45]); ivy(7,9.2,[102.6,101.6],[106.45,104],1.25); } kit.material='ironWhite'; bar(kit,f.point(7,1.1),f.point(9.3,1.1),[106.7,104.3],[106.75,104.35],.025); fence2217(kit,detail); }}],
  // 2212. Warm pink, lights on two floors and a mansard.
  [178962209,{floors:[],parts:true,rows:rows(107.11,[1.9,3.5,4.29],{2:[3.6,7.2,10.8].flatMap(u=>[win(u,.66,109.6,111.3),win(u,.7,113.2,115.5)])}),look:look('limeSalmon','white',.14,'white'),draw:({kit,side,detail})=>{ for(const k of [0,1,2,3]) { const s=side(k); kit.material='white'; s.block(0,s.l,116.35,116.65,0,.15); s.block(0,s.l,116.65,116.8,0,.3); s.block(0,s.l,112.3,112.45,0,.07); } fence2212(kit,detail); }}],
  // 1421. Folding leaves of brown boards between stone piers, a light at the head of every leaf.
  [774721455,{floors:[],parts:true,rows:rows(101.51,[3.4],{0:GARAGES.map(u=>boards(u,1.2,103.85,'timber',{y0:101.6})),1:[],2:[],3:[],4:[]}),look:look('white','limeSand',.1,'timber'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeSand'; let at=0; for(const u of GARAGES) { f.block(at,u-1.24,99,103.9,0,.05); at=u+1.24; } f.block(at,f.l,99,103.9,0,.05); kit.material='white'; f.block(0,f.l,103.9,104.85,0,.07);
      if(detail<2) for(const u of GARAGES) for(const k of [-1,0,1]) { kit.material='dark'; f.block(u+k*.8-.3,u+k*.8+.3,103.2,103.7,-.14,-.1); } fence1421(kit,detail); }}],
  // 4839 and 6821. White with yellow bands.
  [1302040772,{floors:[],parts:true,rows:rows(103.05,[4.55],{0:[win(1.8,.55,105.05,106.35,{grille:'bars'}),win(6.4,.55,105.05,106.35,{grille:'bars'})],3:[]}),look:look('white','limeHoney',.16,'white'),draw:({kit,side,detail})=>{ kit.material='limeHoney'; for(const k of [0,3]) { const s=side(k); s.block(0,s.l,107.1,107.35,0,.05); } fence4839(kit,detail); }}],
  [1911061644,{floors:[],parts:true,rows:rows(98.98,[4.4,3.52],{1:[win(1.2,.53,104.43,105.76,{grille:'bars'})]}),look:look('white','limeHoney',.14,'white')}],
  // The yard garages and sheds: white or bare walls, one leaf where the photographs show one.
  [575493958,{floors:[],parts:true,rows:rows(107.83,[1.27],{0:[],1:[],2:[],3:[],4:[]}),look:look('white','white',.05,'white')}],
  [1882911505,{floors:[],parts:true,rows:rows(108.19,[2.41],{0:[],1:[],2:[],3:[door(2.7,1.1,107.6,109.9,'gateGreen')]}),look:look('white','white',.05,'white')}],
  [1487615929,{floors:[],parts:true,rows:rows(101.9,[1.9],{0:[],1:[],2:[],3:[]}),look:look(CONC,CONC,.05,'white')}],
  ...([[1742455226,108.09,4.31],[2130891726,105.64,3.36],[149879027,106.29,2.81],[1579760149,93.6,2.4],[1392749781,92.27,3.03],[1516740617,97,2.3],[1460535126,103.3,2.1]] as const).map(([seed,y,t]):[number,Front]=>[seed,{floors:[],parts:true,rows:rows(y,[t],{0:[],1:[],2:[],3:[],4:[],5:[]}),look:look('limeAsh','limeAsh',.05,'white')}]),
]);
