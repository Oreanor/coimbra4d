import { frontMoved, roofMoved } from './sameHouse.ts';
import * as THREE from 'three';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { glazed, line, out, type Wall } from './saragoca510.ts';
import { arched, bow, crest, dormer, front, G21, G23, hood, poly, rails, shop } from './bandeira540.ts';
import { caps, railed, solid } from './figueiraFoz538.ts';
import { almeida566Roofs } from './almeida566Roofs.ts';

// Rua Doutor António José de Almeida, nº 81–123 and nº 82–116, 2026: part two of four.
// Fronts off the Street View of June and September 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-antonio-jose-de-almeida/facades-566.md. Metres along the front from its left end, heights over the floor of the house.

const street=(plot:Parameters<typeof front>[0]):Front=>({...front(plot),parts:'front'});
/** Lights in a wall that stands back behind the terrace: [left, right, foot, head], the wall so far behind the front. */
const attic=(kit:MeshKit,f:Wall,y:number,back:number,lights:readonly (readonly [number,number,number,number])[])=>{
  for(const [a,b,lo,hi] of lights) { kit.material='white'; f.slab(a-.08,b+.08,y+lo-.06,y+hi+.08,-back-.05,-back+.04); kit.material='glass'; f.panel(a,b,y+lo,y+hi,-back+.05); kit.material='white'; f.slab((a+b)/2-.03,(a+b)/2+.03,y+lo,y+hi,-back,-back+.07); }
};
const grey=([u,k,a,b]:number[])=>roll(u,k,a,b,.97,{rollerFinish:'slate'});
/** A cove under the eaves: a hollow quarter that grows out of the wall, in the material set. */
export const cove=(kit:MeshKit,f:Wall,l:number,y0:number,y1:number,out:number)=>{
  const n=7, at=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new THREE.Vector3(x,y,z); }, [a,b]=[at(0,0,0),at(0,0,1)], away=b.sub(a).setY(-1), left=a.clone().sub(at(1,0,0)), right=left.clone().negate();
  const curve=Array.from({length:n+1},(_,i)=>{ const t=Math.PI/2*i/n; return [Math.max(.012,out*(1-Math.cos(t))),y0+(y1-y0)*Math.sin(t)] as const; });
  for(let i=0;i<n;i++) { const [d,y]=curve[i], [e,v]=curve[i+1];
    kit.quad(at(0,y,d),at(l,y,d),at(l,v,e),at(0,v,e),away);
    for(const [u,side] of [[0,left],[l,right]] as const) kit.quad(at(u,y,-.02),at(u,y,d),at(u,v,e),at(u,v,-.02),side); }
};
/** A thin canopy over a door. */
export const canopy=(kit:MeshKit,f:Wall,a:number,b:number,y:number,deep:number,colour:string)=>{ kit.material=colour; f.slab(a,b,y,y+.13,-.02,deep); };
/** A cornice that swells over the middle in one soft wave, with the tiles following it. */
export const swell=(kit:MeshKit,f:Wall,l:number,a:number,b:number,y:number,rise:number,colour:string,detail:number)=>{
  const n=detail ? 8 : 16, top=(u:number)=>u<=a || u>=b ? 0 : rise*(.5-.5*Math.cos(2*Math.PI*(u-a)/(b-a)))**.8;
  const us=[0,...Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),l];
  for(let i=0;i+1<us.length;i++) { const p=us[i], q=us[i+1], r=top(p), s=top(q); if(q-p<.01) continue;
    kit.material=colour; if(r+s>0) poly(kit,f,[[p,y-.05],[q,y-.05],[q,y+s+.02],[p,y+r+.02]],-.6,.03);
    poly(kit,f,[[p,y+r-.42],[q,y+s-.42],[q,y+s-.18],[p,y+r-.18]],0,.14); poly(kit,f,[[p,y+r-.18],[q,y+s-.18],[q,y+s+.02],[p,y+r+.02]],0,.3);
    kit.material='tile'; poly(kit,f,[[p,y+r+.02],[q,y+s+.02],[q,y+s+.16],[p,y+r+.16]],r+s>0 ? -1.6 : -.3,.42); }
};
/** A balcony whose front bows out, iron on a slab of stone with two brackets. */
export const bowedRail=(kit:MeshKit,f:Wall,a:number,b:number,foot:number,deep:number,detail:number,{slab='limeTan',iron='iron',tall=.95,step=.13}:{slab?:string;iron?:string;tall?:number;step?:number}={})=>{
  const n=detail ? 4 : 20, at=(t:number)=>deep*(.55+.45*Math.sin(Math.PI*t)), u=(t:number)=>a+(b-a)*t;
  for(let i=0;i<n;i++) { const s=i/n, t=(i+1)/n, k=(at(s)+at(t))/2;
    kit.material=slab; f.slab(u(s),u(t),foot-.16,foot,-.02,k); if(detail<2) f.slab(Math.max(u(s),a+.15),Math.min(u(t),b-.15),foot-.3,foot-.16,-.02,k*.7);
    kit.material=iron; f.slab(u(s),u(t),foot+tall-.05,foot+tall,k-.06,k-.02); f.slab(u(s),u(t),foot+.05,foot+.09,k-.06,k-.03);
    if(detail<2) for(let v=u(s);v<u(t)-.02;v+=detail ? .5 : step) f.slab(v,v+.025,foot,foot+tall,k-.055,k-.03); }
  kit.material=iron; for(const e of [a,b-.03]) { f.slab(e,e+.03,foot+tall-.05,foot+tall,0,at(0)); if(detail<2) for(let v=.1;v<at(0);v+=.14) f.slab(e,e+.025,foot,foot+tall,v-.012,v+.012); }
};
const WINE={grid:[2,3] as const,frame:'wine'};
/** The blue blocks nº 82–86: white strips from the band to the eaves with a light on each floor, balconies with white rails in some of them, shops between piers of dark mosaic. */
type Block={length:number;floors:number[];tiers:readonly (readonly [number,number])[];lights:readonly number[];doors:readonly (readonly [number,number,number])[];half:number;shops:readonly (readonly [number,number])[];entry?:readonly [number,number];piers:readonly (readonly [number,number])[];foot:number;head:number;drops:readonly number[];side?:readonly [number,number]};
const block=({length,floors,tiers,lights,doors,half,shops,entry,piers,foot,head,drops,side:end}:Block):Front=>{
  const top=floors.reduce((s,v)=>s+v,0), strips=[...lights,...doors.map(q=>q[0])].sort((a,b)=>a-b);
  return front({length,floors,
    rows:[[...shops.map(([u,k])=>w(u,k,foot-.3,head,{grid:[k>1.2 ? 3 : 2,1],frame:'limeAsh'})),...(entry ? [glazed(entry[0],entry[1],head-.1,'ironWhite',{y0:foot-.75,recess:.9})] : [])].sort((a,b)=>a.u-b.u),
      ...tiers.map(([a,b],t)=>strips.map((u,i)=>{ const door=doors.some(q=>q[0]===u); return roll(u,half,door ? a-.1 : a,b,drops[(t*5+i*3)%drops.length]); }))],
    // The shop at the corner has a light in the end wall too.
    ...(end ? {more:{1:[[w(end[0],end[1],foot-.3,head,{grid:[3,1],frame:'limeAsh'})],...tiers.map(()=>[])]}} : {}),
    look:{wall:'azulejoSky',low:'limeGrey',band:'white',wide:.03,frame:'timber'},
    draw:({kit,f,side,y,detail})=>{
      if(end) { const g=side(1); kit.material='mosaicGrey'; g.block(0,end[0]+end[1]+.3,y-.6,y+foot-.36,0,.05); g.block(0,end[0]-end[1]-.06,y-.6,y+head+.05,0,.07); kit.material='limeAsh'; g.slab(0,end[0]+end[1]+.3,y+head+.05,y+head+.5,-.02,.12); }
      kit.material='white'; for(const u of strips) { let from=head+.55; for(const [a,b] of tiers) { f.block(u-half,u+half,y+from,y+a-.12,0,.03); from=b+.03; } f.block(u-half,u+half,y+from,y+top-.05,0,.03); }
      kit.material='mosaicGrey'; for(const [a,b] of piers) f.block(a,b,y-.6,y+head+.05,0,.07); for(const [u,k] of shops) f.block(u-k,u+k,y-.6,y+foot-.36,0,.05);
      // The sill is .3 m over the pavement: one slab lies before the door.
      if(entry) { kit.material='limeGrey'; f.block(entry[0]-entry[1]-.1,entry[0]+entry[1]+.1,y-.6,y+foot-1.05,0,.4); }
      kit.material='limeAsh'; f.slab(0,length,y+head+.05,y+head+.5,-.02,.16);
      for(const [a] of tiers) { for(const [,l,r] of doors) railed(kit,f,l,r,y+a-.12,1.05,detail,{slab:'limeCream',iron:'ironWhite',tall:1}); kit.material='ironWhite'; for(const u of lights) rails(f,u-half,u+half,y+a,y+a+.85,.08,detail,.12); }
      kit.material='limeCream'; f.slab(-.05,length+.05,y+top-.1,y+top+.22,-.1,1);
    }});
};
/** Loggias of the brick block nº 103–109. */
const LOW=[2.05,4.9,7.75,10.6], LOGGIAS:readonly (readonly [number,number,number])[]=[[6.75,.94,0],[10.45,.94,0],[14.3,.9,0],[18.4,.9,.85],[22.75,.94,.85]], SLITS:readonly (readonly [number,number])[]=[[5,0],[8.7,0],[12.5,0],[16.5,.85],[20.6,.85]];

/** A bowed rail over a gate: `half` wide each way, rising by `rise` in the middle. */
const rim=(kit:MeshKit,f:Wall,u:number,half:number,y:number,rise:number,d0:number,d1:number)=>{
  const at=(k:number,low:number):[number,number]=>[u+half*k,y-low+rise*(1-k*k)], n=8; for(let i=0;i<n;i++) { const a=-1+2*i/n, b=a+2/n; poly(kit,f,[at(a,.045),at(b,.045),at(b,0),at(a,0)],d0,d1); }
};
/** 2916, west side. The stair of stone climbs along the wall (`g`) from the gate to a landing on the next stretch (`p`), under a roof of its own on two thin columns. */
const porch=(kit:MeshKit,g:Wall,p:Wall,y:number,detail:number)=>{
  const top=4.65, foot=.6, a=.12, b=4.27, n=detail ? 7 : 21, at=(u:number)=>top-(top-foot)*(u-a)/(b-a), step=(b-a)/n, L=p.l;
  kit.material='limeGrey'; for(let i=0;i<n;i++) { const u=a+i*step, v=at(u+(detail ? step/2 : 0)); g.slab(u,u+step,y+at(u+step)-.3,y+v,0,.92); }
  // The string: a slanting beam, and below its lower half a solid foot.
  kit.material='limeTan'; poly(kit,g,[[0,y+top+.06],[0,y+top-.5],[b,y+foot-.5],[b,y+foot+.06]],.9,1.02); poly(kit,g,[[2.1,y-.45],[2.1,y+at(2.1)-.4],[b,y+foot-.3],[b,y-.45]],.1,1); g.slab(b,b+.3,y-.45,y+foot,0,1.02);
  kit.material='limeTan'; p.slab(-.28,L+.12,y+top-.24,y+top,-.02,1.05); p.slab(.2,L+.12,y+top-.55,y+top-.24,.8,1.02);
  kit.material='limeSmoke'; p.slab(-.28,.18,y-.45,y+7.75,.6,1.05);
  // The door, its light and its frame of stone.
  kit.material='limeCream'; for(const [u0,u1,t0,t1] of [[2.06,2.24,top,7.42],[3.04,3.22,top,7.42],[2.24,3.04,7.26,7.42]]) p.slab(u0,u1,y+t0,y+t1,-.02,.09); kit.material='doorMaroon'; p.slab(2.24,3.04,y+top,y+6.72,-.02,.03); p.slab(2.24,3.04,y+6.72,y+6.8,-.02,.05); kit.material='glass'; p.panel(2.28,3,y+6.8,y+7.26,.03);
  if(!detail) { kit.material='timberDark'; p.slab(2.63,2.65,y+top,y+6.72,.03,.035); for(const u of [2.32,2.72]) for(const [a,b] of [[.25,.9],[1.05,1.9]]) for(const t of [a,b]) p.slab(u,u+.24,y+top+t,y+top+t+.025,.03,.04); }
  // Pedestals, the two columns, the ceiling and its hipped roof of tiles.
  const posts=[.34,L-.05]; for(const u of posts) { kit.material='limeTan'; p.slab(u-.15,u+.15,y+top,y+5.55,.74,1.04); p.slab(u-.2,u+.2,y+5.55,y+5.65,.69,1.09);
    const ring=(t:number,r:number)=>Array.from({length:detail ? 6 : 10},(_,i)=>{ const w=2*Math.PI*i/(detail ? 6 : 10), [x,z]=p.point(u+r*Math.cos(w),.89+r*Math.sin(w)); return new THREE.Vector3(x,y+t,z); }); kit.material='limeCream'; kit.loft(ring(5.65,.11),ring(7.6,.09),[true,true]); p.slab(u-.14,u+.14,y+7.6,y+7.75,.75,1.03); }
  kit.material='limeCream'; p.slab(-.3,L+.2,y+7.75,y+7.98,-.02,1.12);
  const tiles=(u0:number,u1:number,far:number,t:number)=>[[u0,-.02],[u0,far],[u1,far],[u1,-.02]].map(([u,d])=>{ const [x,z]=p.point(u,d); return new THREE.Vector3(x,y+t,z); });
  kit.material='tile'; p.slab(-.5,L+.42,y+7.98,y+8.07,-.02,1.4); kit.loft(tiles(-.5,L+.42,1.4,8.07),tiles(.35,L-.45,.04,8.62),[true,true]);
  // Wrought iron: the landing and the outer side of the stair.
  kit.material='iron'; rails(p,.49,L-.2,y+top+.04,y+5.5,.92,detail,.12);
  poly(kit,g,[[.05,y+top+.84],[b,y+foot+.84],[b,y+foot+.89],[.05,y+top+.89]],.93,.98); if(detail<2) poly(kit,g,[[.05,y+top+.12],[b,y+foot+.12],[b,y+foot+.16],[.05,y+top+.16]],.94,.97);
  const bars=detail ? 6 : 34; for(let i=0;i<=bars;i++) { const u=.06+(b-.08)*i/bars, v=at(u); g.slab(u-.013,u+.013,y+v+.04,y+v+.86,.942,.968); }
};
/** Between 2204 and 2916: white gates to the drive, posts of stone, a rusty gate at the corner of 2916, and the white wall that parts the drive from its stair. */
const passage=(kit:MeshKit,y:number,detail:number)=>{
  const g=wallOf(kit,[[333.98,-444.66],[339.35,-444.5],[341,-450]],0), m=wallOf(kit,[[338.95,-455.5],[337.94,-444.55],[345,-450]],0), e=g.l-3.65;
  kit.material='white'; m.slab(0,m.l,y-.9,y+1.3,-.2,0); m.slab(0,m.l,y+1.3,y+1.36,-.23,.03);
  kit.material='limeGrey'; g.slab(e+2.08,e+2.66,y-.8,y+2.65,-.35,.05); g.slab(e+2,e+2.66,y-.8,y+.8,-.3,.3); kit.material='limeTan'; for(const [a,b,t] of [[e+2.66,e+2.9,2.85],[e+3.37,e+3.62,2.75]]) { g.slab(a,b,y-.8,y+t,-.25,.05); g.slab(a-.04,b+.04,y+t,y+t+.1,-.29,.09); g.slab(a+.04,b-.04,y+t+.1,y+t+.2,-.2,0); }
  g.slab(e+2.66,e+3.62,y-.8,y+.2,-.5,.3); g.slab(e+2.6,e+3.66,y-.8,y+.02,.3,.6);
  kit.material='rust'; g.slab(e+2.93,e+3.34,y+.24,y+.8,-.12,-.08); rails(g,e+2.92,e+3.35,y+.8,y+2.45,-.1,detail,.085); if(detail<2) for(const t of [1.3,1.85]) g.slab(e+2.92,e+3.35,y+t,y+t+.04,-.12,-.08);
  kit.material='ironWhite'; for(const [a,b] of [[.08,(e+2)/2-.02],[(e+2)/2+.02,e+1.96]]) { rails(g,a,b,y-.42,y+.72,-.1,detail,.14); for(const u of [a,b-.05]) g.slab(u,u+.05,y-.42,y+.74,-.13,-.07); }
};
/** 7136: the wall on the lane, u from the block of flats (1469) to the orange house; the yard behind it stands as high as the laser has it. Heights here are over the sea. The land as drawn is a metre above the laser, so the gate and the garage keep their size and stand on it. */
const garden=(kit:MeshKit,n:Wall,detail:number)=>{
  const f=wallOf(kit,[[273.75,-429.45],[273.75,-421.2],[285,-425]],0), top=105.95;
  kit.material='limeButter'; for(const [a,b,lo] of [[0,1.1,101.5],[1.1,1.85,105.55],[1.85,4.8,101.5],[4.8,7.3,104.9],[7.3,f.l,101.5]]) f.slab(a,b,lo,top,-.3,0); kit.material='limeTan'; f.slab(0,f.l,top,top+.07,-.34,.05);
  kit.material='limeAsh'; poly(kit,f,[[1.85,101.5],[4.8,101.5],[4.8,103.6],[1.85,104.1]],-.1,.04); f.slab(7.3,f.l,101.5,103.3,-.1,.04);
  // (the end of the annex stands 5 cm behind the wall, so the door is not set back)
  kit.material='doorGreen'; f.slab(4.8,7.3,102.3,104.9,-.045,-.02); if(!detail) for(let u=4.92;u<7.25;u+=.14) f.slab(u,u+.04,102.5,104.88,-.02,-.005);
  kit.material='limeSand'; f.slab(1.05,1.9,101.5,105.5,-1.3,-1.2); kit.material='iron'; rails(f,1.1,1.85,103.6,105.5,-.12,detail,.12); f.slab(1.1,1.85,104.5,104.55,-.14,-.1);
  kit.material='paving'; f.slab(1.9,6.9,102,105.4,-8.2,-.3); f.slab(.05,1.9,102,105.4,-8.2,-1.3);
  // The pergola by the flats: a screen of slats on the lane, one long beam and rafters across.
  kit.material='timberWorn'; for(const [u,d] of [[.05,-.2],[1.22,-.2],[1.22,-4.9]]) f.slab(u,u+.12,105.4,107.75,d-.12,d); f.slab(1.2,1.36,107.72,107.88,-5.1,-.1); f.slab(.02,1.36,107.75,107.86,-.34,-.22); for(let d=-1.1;d>-5;d-=.9) f.slab(.02,1.75,107.88,107.98,d-.08,d);
  if(!detail) for(let i=-4;i<6;i++) for(const s of [1,-1]) { const u=(v:number)=>.17+i*.22+(s>0 ? v : 1.7-v)*.58, lo=Math.max(0,s>0 ? -(i*.22)/.58 : 1.7+(i*.22-1.05)/.58), hi=Math.min(1.7,s>0 ? (1.05-i*.22)/.58 : 1.7+i*.22/.58); if(hi-lo>.1) poly(kit,f,[[u(lo)-.012,105.98+lo],[u(lo)+.012,105.98+lo],[u(hi)+.012,105.98+hi],[u(hi)-.012,105.98+hi]],-.29,-.27); }
  // The open bay: a brick oven and its chimney, a post of timber at the corner.
  kit.material='brick'; n.slab(6.15,7.2,105.42,106.45,-1.1,-.45); kit.material='timberWorn'; n.slab(7.37,7.5,105.4,107.35,-.14,0); kit.material='limeCream'; n.slab(6.5,6.92,107.6,108.95,-1.5,-1.1); kit.material='tile'; n.slab(6.42,7,108.95,109.05,-1.58,-1.02);
};

const fronts=new Map<number,Front>([
  // ---- north side, from the west ----------------------------------------------------------------------------------
  // 4586, nº 81. Cream with low arched heads, green doors, one balcony, a deep curved cornice and a mansard of tiles behind it.
  [1053475974,front({length:10.6,floors:[2.65,4.7],
    rows:[[w(1.15,.44,.8,2.1,G23),d(3.6,.46,2.1,{colour:'shutter',glazed:true}),w(5.9,.44,.8,2.1,G23),boards(8.95,.48,2.1,'shutter')],
      [arched(1.15,.44,3.7,5.15,.12,G23),arched(3.6,.46,2.85,5.15,.12,{...G23,balcony:'iron',rail:[2.85,4.5]}),arched(5.9,.44,3.7,5.15,.12,G23),arched(8.95,.46,3.7,5.15,.12,G23)]],
    look:{wall:'limeFaint',band:'limeCream',wide:.15,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeCream',y+2.5,y+2.62,.05); kit.material='limeCream'; cove(kit,f,10.6,y+6,y+7.1,.5); f.slab(0,10.6,y+5.92,y+6.02,-.02,.07); f.slab(0,10.6,y+7.1,y+7.38,-.02,.55);
      kit.material='shutter'; f.slab(-.02,10.62,y+7.36,y+7.5,.44,.6); f.slab(7.05,7.15,y-1.1,y+6.2,.02,.12);
      // The raised attic at the east end, faced with red tiles: by the laser 3 m behind the front and 10.5 m high.
      dormer(kit,f,8.9,1.25,y+7.9,y+10,-3.2,detail,{wall:'mosaicRed',peak:.55,deep:4.6});
    }})],
  // 5270, nº 83. Glazed green tiles between orange edges, a dark belt, white blinds, an orange canopy.
  [115999256,street({length:6.4,floors:[3.4,4.3],
    rows:[[w(.65,.48,1.6,2.05,{grid:[2,1]}),glazed(2.2,.45,2.2,'ironWhite'),w(4.8,.78,1,2.05,{grid:[3,1]})],[roll(2.2,.46,4.4,5.45,.4,G21),roll(4.8,.78,4.4,5.45,.85,G21)]],
    look:{wall:'azulejoRib',low:'azulejoRib',band:'white',wide:.07,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='white'; around(0,6.4,-1.6,.55,.03); for(const [u,t] of [[.65,1.5],[4.8,.88],[2.2,4.28],[4.8,4.28]]) f.slab(u-(u===2.2 || u===.65 ? .58 : .88),u+(u===2.2 || u===.65 ? .58 : .88),y+t-.06,y+t+.04,0,.12);
      if(!detail) { kit.material='limeMoss'; for(let t=.75;t<7.6;t+=.2) around(0,6.4,t,t+.012,.004); for(let r=0;r<36;r++) for(let c=(r*7)%11;c<31;c+=11) { const u=.25+c*.2, t=.6+r*.2; if([[.65,.6,1.4,2.2],[2.2,.55,0,2.6],[4.8,.9,.8,2.2],[2.2,.55,4.2,5.6],[4.8,.9,4.2,5.6]].every(([m,k,a,b])=>Math.abs(u+.1-m)>k+.1 || t+.2<a || t>b)) f.block(u+.01,u+.19,y+t+.01,y+t+.19,0,.006); } }
      kit.material='limeTerra'; for(const [a,b] of [[0,.14],[6.26,6.4]]) f.block(a,b,y+.55,y+7.7,0,.05); f.slab(0,6.4,y+7.62,y+7.76,-.1,.08); kit.material='mosaicGrey'; f.block(0,6.4,y+6.58,y+6.74,0,.07);
      canopy(kit,f,1.4,3.5,y+2.35,.8,'limeTerra'); kit.material='white'; f.slab(0,6.4,y+7.7,y+9,-.9,-.76); kit.material='shutter'; f.slab(0,6.4,y+8.98,y+9.12,-.9,-.5);
    }})],
  // 5340, nº 85. Mint with white bands, a wide and a narrow light, a glass canopy; the attic stands back behind a terrace.
  [982855059,street({length:6.5,floors:[3.95,2.9],
    rows:[[boards(1.4,.45,1.95,'slate'),...[[4.25,.48,.95,1.95],[5.75,.46,1.35,1.95]].map(grey)],[[1.65,.75,4.3,5.6],[4.2,.5,4.3,5.6]].map(grey)],
    look:{wall:'limeMint',low:'limeMint',band:'white',wide:.13,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='white'; around(0,6.5,-1.6,.45,.03); line(kit,f,'white',y+3.85,y+4,.05); line(kit,f,'white',y+6.6,y+6.9,.14); f.block(6.38,6.5,y+.45,y+6.6,0,.03);
      canopy(kit,f,.35,2.25,y+2.2,.75,'glassClear'); attic(kit,f,y,.8,[[1.3,2.5,7.6,8.5],[4,5.2,7.6,8.5]]);
      kit.material='glassClear'; f.slab(.1,6.4,y+6.95,y+7.5,-.04,-.02); kit.material='white'; for(let u=.05;u<6.5;u+=1.28) f.slab(u,u+.05,y+6.9,y+7.55,-.05,0);
    }})],
  // 5327, nº 87. The same mint house turned round: a small light, the door, a wide light; a rail of glass round the terrace.
  [1943256914,street({length:6.5,floors:[4.3,3.1],
    rows:[[w(.85,.48,1.8,2.42,G21),boards(2.3,.42,2.4,'slate'),grey([4.9,.78,1.4,2.42])],[[2.25,.47,4.9,6.15],[4.9,.76,4.9,6.15]].map(grey)],
    look:{wall:'limeMint',low:'limeMint',band:'white',wide:.13,frame:'white'},
    draw:({kit,f,y,around})=>{
      kit.material='white'; around(0,6.5,-1.6,.9,.03); line(kit,f,'white',y+4.2,y+4.38,.05); line(kit,f,'white',y+7.15,y+7.45,.14); for(let u=.05;u<5;u+=.98) f.slab(u,u+.05,y+7.45,y+8.1,-.05,0);
      kit.material='glassClear'; f.slab(.1,5,y+7.52,y+8.05,-.04,-.02); attic(kit,f,y,.9,[[.7,1.9,8.1,8.95],[3.1,4.4,8.1,8.95]]);
      kit.material='limeMint'; poly(kit,f,[[5.1,y+7.4],[6.45,y+7.4],[6.45,y+8.9],[5.1,y+8.2]],-.18,-.06);
    }})],
  // 5429, nº 89. Strips of pale brown brick, white round the lights, a red foot, a rail of rusty slats.
  [651142827,street({length:6,floors:[3.5,3.5],
    rows:[[roll(1.45,.72,1.1,2.25,.97),boards(3.35,.43,2.3,'timberDark'),w(5,.48,1.6,2.25,{grille:'grid'})],[roll(1.5,.75,4.5,5.7,.97),roll(3.75,.42,4.5,5.7,.97)]],
    look:{wall:'brickPale',low:'brickPale',band:'white',wide:.14,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='mosaicRed'; around(0,6,-1.6,.6,.03); if(!detail) { kit.material='limeWarm'; for(let t=.75;t<6.8;t+=.3) around(0,6,t,t+.02,.006); }
      line(kit,f,'white',y+6.95,y+7.08,.1); kit.material='limeTerra'; for(const t of [7.2,7.42,7.64]) f.slab(.05,5.95,y+t,y+t+.13,-.05,0); for(let u=.05;u<6;u+=1.47) f.slab(u,u+.06,y+7.05,y+7.8,-.1,-.05);
      canopy(kit,f,2.6,4.2,y+2.42,.7,'limeTan'); attic(kit,f,y,1,[[.8,2.4,7.4,8.55],[3.6,5,7.4,8.55]]);
    }})],
  // 5069, nº 91. White, brown blinds below; above the coping a veranda of glass under the tiles.
  [1845519577,front({length:7,floors:[3.4,5.2],
    rows:[[w(.8,.47,1.8,2.48,{grille:'grid'}),boards(2.5,.4,2.4,'timber'),roll(5.05,.77,1.1,2.48,.97,{rollerFinish:'timberPale'})],[roll(2.45,.47,4.6,5.95,.97),roll(5.05,.79,4.6,5.95,.97)]],
    look:{wall:'limeOld',band:'limeTan',wide:.05,frame:'limeCream'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeTan'; caps(f,[2.45],.56,y+4.45,.12); caps(f,[5.05],.88,y+4.45,.12); caps(f,[.8],.55,y+1.68,.1); caps(f,[5.05],.88,y+.98,.1);
      kit.material='white'; f.block(.15,6.85,y+7.1,y+8.45,0,.03); kit.material='glass'; for(let i=0;i<7;i++) f.panel(.22+i*.95,1.08+i*.95,y+7.2,y+8.37,.04);
      line(kit,f,'limeCream',y+6.85,y+7.02,.14); canopy(kit,f,1.3,3.65,y+2.58,.75,'limeTan'); kit.material='iron'; rails(f,.1,6.9,y+7.02,y+7.65,.1,detail,.14);
    }})],
  // 5065, nº 93. Cream over a tan foot; above the coping an open loggia with three bays under a sloping roof.
  [804685473,street({length:6.5,floors:[3.55,3.5],
    rows:[[w(1.5,.77,1.4,2.62,{grille:'grid'}),boards(4,.4,2.6,'timberDark'),w(5.65,.46,1.85,2.6,{grille:'grid'})],[roll(1.5,.77,4.7,5.95,.97),roll(4.05,.45,4.7,5.95,.97)]],
    look:{wall:'limeFaint',low:'limeFaint',band:'limeTan',wide:.05,frame:'timber'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limePeach'; around(0,6.5,-1.6,.7,.03); kit.material='limeTan'; caps(f,[1.5],.86,y+4.45,.12,.22); caps(f,[4.05],.55,y+4.45,.12,.22); line(kit,f,'limeCream',y+6.88,y+7.1,.12); canopy(kit,f,3,5.2,y+2.66,.75,'limePeach');
      kit.material='limeFaint'; for(const u of [.02,2.05,4.1,6.2]) f.slab(u,u+.28,y+7.05,y+8.75,-.3,0); f.slab(0,6.5,y+8.35,y+8.75,-.3,0); kit.material='iron'; rails(f,.3,6.2,y+7.1,y+7.75,-.1,detail,.14);
      kit.material='tile'; poly(kit,f,[[-.02,y+8.75],[6.52,y+8.75],[6.52,y+8.88],[-.02,y+8.88]],-2.5,.3); kit.material='glass'; for(const [a,b] of [[.6,1.8],[2.6,3.8],[4.6,5.9]]) f.panel(a,b,y+7.1,y+8.4,-2.33);
    }})],
  // 5020, nº 95. Pink between white bands on a foot of grey stone, a white door under a thin canopy, a white rail on the terrace.
  [1811062062,street({length:6.9,floors:[4.05,3.55],
    rows:[[w(.7,.42,2.5,3.05,G21),boards(2.1,.42,3.05,'white',{y0:.8}),roll(4.65,.77,1.7,3.1,.97)],[roll(2.1,.48,5.15,6.4,.97),roll(4.65,.77,5.15,6.4,.65,G21)]],
    look:{wall:'limeSalmon',low:'limeSalmon',band:'white',wide:.15,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeGrey'; around(0,6.9,-1.6,1.3,.06); line(kit,f,'white',y+3.95,y+4.12,.05); line(kit,f,'white',y+7.3,y+7.62,.14); for(const [a,b] of [[0,.14],[6.76,6.9]]) f.block(a,b,y+1.3,y+7.3,0,.03);
      canopy(kit,f,1.25,3.15,y+3.2,.7,'white'); kit.material='ironWhite'; rails(f,.15,6.75,y+7.62,y+8.45,-.1,detail,.9); for(const t of [7.85,8.05,8.22]) f.slab(.15,6.75,y+t,y+t+.03,-.11,-.09);
    }})],
  // 4878, nº 97. Yellow with white edges, green louvred shutters, a white door, a green rail.
  [618373826,street({length:6.9,floors:[4,3.6],
    rows:[[w(1.3,.43,1.45,2.6,G23),boards(3.75,.45,2.85,'white',{y0:.9}),w(5.25,.46,2,2.85,{grille:'bars'})],[w(1.3,.45,5,6.35,G23),w(3.7,.46,5,6.35,{pane:'shutter'})]],
    look:{wall:'limePrimrose',low:'limePrimrose',band:'white',wide:.12,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='white'; around(0,6.9,-1.6,.9,.04); line(kit,f,'white',y+3.9,y+4.05,.05); line(kit,f,'white',y+7.3,y+7.62,.14); for(const [a,b] of [[0,.14],[6.66,6.9]]) f.block(a,b,y+.9,y+7.3,0,.03);
      kit.material='ironGreen'; for(const [a,b] of [[1.45,2.6],[5,6.35]]) for(const u of [.52,2.08]) f.block(u-.33,u+.33,y+a,y+b,.03,.08); if(!detail) { kit.material='doorGreen'; for(const [a,b] of [[1.45,2.6],[5,6.35]]) for(const u of [.52,2.08]) for(let t=a+.1;t<b-.05;t+=.1) f.block(u-.26,u+.26,y+t,y+t+.03,.08,.09); }
      canopy(kit,f,2.6,4.6,y+2.95,.7,'white'); kit.material='ironGreen'; rails(f,.15,6.75,y+7.62,y+8.3,-.1,detail,.9); for(const t of [7.8,8,8.15]) f.slab(.15,6.75,y+t,y+t+.03,-.11,-.09);
    }})],
  // 942, nº 99–101. A long old house of worn grey plaster: five axes in flat frames of stone, two belts, a round-headed light and a round-headed door of pale timber.
  [220769942,street({length:24.2,floors:[4.4,4.4],
    rows:[[arched(3.2,.56,1.25,2.65,.5,{pane:'plain',rollerDrop:.9}),roll(7.8,.48,1.3,3.35,.75,G21),roll(12.4,.48,1.45,3.3,.6,G21),roll(15.9,.48,1.6,3.3,.85,G21),arched(20.2,.58,.65,2.95,.55,{pane:'door',colour:'timberHoney',blind:true,surveyedEntry:true})],
      [roll(3.2,.46,5.35,7.25,.85),roll(7.8,.46,5.35,7.25,.6),roll(12.4,.46,5.35,7.25,.5,G21),w(15.9,.46,5.35,7.25,G23),roll(20.2,.46,5.35,7.25,.5,G21)]],
    look:{wall:'limeGrey',low:'limeGrey',band:'limeSand',wide:.22,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      // Between this house and 4878: two rusty gates with a post between them, then a stretch of wall.
      const q=wallOf(kit,[[240.95,-453],[244.6,-452.25],[243,-460]],0); kit.material='limeGrey'; q.slab(2.45,q.l,y-.7,y+1.45,-.25,0); q.slab(1.13,1.5,y-.7,y+1.5,-.3,.05); kit.material='limeSand'; q.slab(2.4,q.l,y+1.45,y+1.53,-.28,.03); q.slab(1.1,1.53,y+1.5,y+1.6,-.33,.08); q.slab(.05,2.45,y-.7,y-.1,-.3,.1);
      for(const [a,b] of [[.08,1.12],[1.52,2.43]]) { kit.material='rust'; q.slab(a,b,y-.06,y+.5,-.12,-.08); rails(q,a,b,y+.5,y+1.5,-.1,detail,.13); if(detail<2) { for(const t of [.5,1.02]) q.slab(a,b,y+t,y+t+.05,-.12,-.08); rim(kit,q,(a+b)/2,(b-a)/2,y+1.48,.3,-.115,-.085); } }
      kit.material='limeSmoke'; around(0,24.2,-.6,.95,.04); line(kit,f,'limeSand',y+4.3,y+4.5,.07); kit.material='limeSand'; around(0,24.2,6.85,6.98,.05);
      line(kit,f,'limeTan',y+7.95,y+8.12,.1); kit.material='limeTan'; cove(kit,f,24.2,y+8.12,y+8.55,.4); line(kit,f,'limeTan',y+8.55,y+8.8,.52);
      kit.material='limeCream'; f.slab(2.68,3.72,y+1.28,y+2.66,-.16,-.06); // the blind of the round-headed light is down
      if(detail<2) { kit.material='limeSand'; for(const u of [3.2,7.8,12.4,15.9,20.2]) { f.slab(u-.78,u+.78,y+7.5,y+7.62,0,.14); f.slab(u-.76,u+.76,y+5.03,y+5.15,0,.16); } hood(kit,f,3.2,.56,y+2.65,.5,.22,.07); hood(kit,f,20.2,.58,y+2.95,.55,.22,.07); }
    }})],
  // 596, nº 103–109. Red brick in two steps: columns of loggias with white slabs, slits between them, white eaves that stand far out.
  [995445037,front({length:28.8,floors:[2,2.85,2.85,2.85,3.2],
    rows:[[glazed(10.45,.9,1.75,'ironWhite',{y0:.1}),boards(14.3,.85,1.75,'timberPale',{y0:.15}),w(16.5,.17,1,1.9),w(18.4,.88,.95,2.5,{grid:[3,1]}),w(22.75,.9,.9,2.3,{grid:[3,1]})],
      ...LOW.map((_,t)=>[roll(2.3,.7,[3.1,5.85,8.75,11.6][t],[4,6.8,9.65,12.55][t],[.97,.3,.5,.4][t],G21),...SLITS.map(([u,up])=>w(u,.17,[3.1,5.95,8.8,11.7][t]+up,[4,6.9,9.75,12.5][t]+up*.9)),
        ...LOGGIAS.map(([u,k,up])=>({u,half:k,y0:LOW[t]+up,y1:[4.5,7.35,10.1,12.95][t]+up*(t===3 ? .7 : 1),pane:'loggia' as const,own:true,colour:'limeFaint'})),roll(26,.7,[3.55,6.5,9.4,12.35][t],[4.6,7.5,10.45,13.3][t],.97)].sort((a,b)=>a.u-b.u))],
    // The west end: small lights and one column of balconies.
    more:{9:[[],...[0,1,2,3].map(()=>[w(2.2,.3,1,2),roll(6,.5,.1,2.15,.5),w(9.2,.3,1,2)])]},
    look:{wall:'mosaicRed',low:'mosaicRed',band:'limeCream',wide:.03,frame:'white',loggiaOpen:true},
    draw:({kit,f,side,y,detail})=>{
      kit.material='white'; for(const t of [0,1,2,3]) for(const [u,k,up] of LOGGIAS) f.slab(u-k,u+k,y+LOW[t]+up-.32,y+LOW[t]+up,-.5,.05);
      for(const t of [0,1,2,3]) for(const [i,[u,k,up]] of LOGGIAS.entries()) { kit.material='iron'; rails(f,u-k,u+k,y+LOW[t]+up,y+LOW[t]+up+.95,-.02,detail,.13); if((i*3+t*2)%5===0) { kit.material=i===0 ? 'ironGreen' : 'limeCream'; f.slab(u-k+.02,u+k-.02,y+LOW[t]+up+.1,y+LOW[t]+up+.88,-.08,-.05); } }
      kit.material='brick'; for(const u of [5.65,7.8,11.45,13.25,15.3,17.35,19.4,21.65,23.8]) f.block(u-.07,u+.07,y,y+13.5,0,.06); kit.material='timberDark'; f.slab(15.72,15.84,y,y+13.9,.02,.14);
      kit.material='limeCream'; f.slab(-.9,15.75,y+13.6,y+13.85,-.1,.85); f.slab(15.75,29.7,y+14.5,y+14.75,-.1,.85); kit.material='mosaicRed'; f.slab(15.8,28.8,y+13.7,y+14.5,-.2,0);
      const g=side(9); for(const t of LOW) railed(kit,g,5,7,y+t-.1,.8,detail,{slab:'white'});
      // The ramp to the door, a wall of roughcast with a coping of brick and a rail.
      // It climbs with the street, four metres out: the pavement rises by two metres along this house.
      const ramp=[[9.3,.35],[15.6,1.05],[27.72,1.72]] as const; for(const i of [0,1]) { const [a,p]=ramp[i], [b,q]=ramp[i+1], strip=(v0:number,v1:number,d0:number,d1:number)=>poly(kit,f,[[a,y+p+v0],[b,y+q+v0],[b,y+q+v1],[a,y+p+v1]],d0,d1);
        kit.material='limeGrey'; poly(kit,f,[[a,y-1.6],[b,y-1.6],[b,y+q-.13],[a,y+p-.13]],3.88,4.12); kit.material='mosaicRed'; strip(-.13,0,3.84,4.16); kit.material='iron'; for(const t of [.2,.42]) strip(t-.05,t,3.98,4.03); if(detail<2) for(let u=a+.05;u<b-.1;u+=1.5) { const v=y+p+(q-p)*(u-a)/(b-a); f.slab(u,u+.05,v-.02,v+.4,3.98,4.03); } }
      // The gate to the drive at the right end: two leaves of iron under a bowed rail, between posts of brick, then the end of a white wall on the lane.
      kit.material='mosaicRed'; for(const [a,b] of [[27.72,28.12],[30.9,31.2]]) { f.slab(a,b,y-.9,y+2.24,3.8,4.2); f.slab(a-.05,b+.05,y+2.24,y+2.32,3.75,4.25); }
      kit.material='white'; f.slab(31.2,31.57,y-.9,y+2.28,1.6,4.16); kit.material='iron'; for(const [a,b] of [[28.15,29.5],[29.53,30.87]]) { f.slab(a,b,y+1.24,y+1.87,3.98,4.02); for(const u of [a,b-.06]) f.slab(u,u+.06,y+1.22,y+2.19,3.96,4.04); if(detail<2) f.slab(a,b,y+2.02,y+2.06,3.98,4.02); } rim(kit,f,29.51,1.35,y+2.18,.27,3.97,4.03);
    }})],
  // 7136. Behind Travessa do Marco Preto: a yellow wall with a green garage and a barred gate, a yard on top of it, and along the yard a low white annex with an open bay for the oven.
  [1888601974,front({length:4.6,floors:[3.35],
    rows:[[]],more:{1:[[w(4.05,.32,2.05,2.6),{u:6.42,half:.95,y0:.81,y1:2.72,pane:'loggia',own:true,colour:'white'}]],2:[[]]},
    look:{wall:'white',low:'white',band:'white',wide:.06,frame:'white',loggiaOpen:true},
    draw:({kit,side,detail})=>garden(kit,side(1),detail)})],
  // 5789. The garage by nº 111: a white terrace with balusters of iron over brown gates.
  [1476336641,front({length:7.3,floors:[2.3],
    rows:[[boards(5,1.05,1.95,'doorMaroon')]],look:{wall:'white',band:'white',wide:.05,frame:'white',roof:{form:'flat',tile:'gravel',pitch:0,over:0}},
    draw:({kit,f,y,detail})=>{ line(kit,f,'limeCream',y+2.15,y+2.35,.12); kit.material='white'; for(const [a,b] of [[0,.5],[2.9,3.8],[6.5,7.3]]) f.slab(a,b,y+2.3,y+3.35,-.2,0); f.slab(0,7.3,y+2.3,y+2.5,-.2,0); f.slab(0,7.3,y+3.28,y+3.38,-.22,.03); kit.material='ironWhite'; for(const [a,b] of [[.5,2.9],[3.8,6.5]]) rails(f,a,b,y+2.5,y+3.3,-.1,detail,.16);
      // On the street: a broad white post at the lane, the white gate of the garage, a stretch of wall, a narrower gate up to the fence of nº 111.
      kit.material='white'; for(const [a,b,t] of [[-1.1,0,1.95],[2.2,3.55,1.94],[5.75,6.2,1.9]]) f.slab(a,b,y-.8,y+t,3.85,4.1); kit.material='ironWhite';
      for(const [a,b,lo] of [[.03,1.09,.15],[1.11,2.17,.15],[3.58,5.72,.42]]) { rails(f,a,b,y+lo,y+1.59,3.97,detail,.14); for(const u of [a,b-.05]) f.slab(u,u+.05,y+lo,y+1.61,3.94,4); if(detail<2) f.slab(a,b,y+lo+.4,y+lo+.44,3.95,3.99); }
      // The wall up the lane: low as far as the terrace, then a step up, going down towards the yards.
      const q=wallOf(kit,[[317.3,-469],[316.3,-447.8],[330,-458]],0), L=q.l, back=3.6; kit.material='white'; q.slab(L-back,L,y-.8,y+1.93,-.2,0); const end=wallOf(kit,[[316.3,-447.85],[315.5,-446],[330,-458]],0); end.slab(0,end.l,y-.8,y+1.93,-.2,0); poly(kit,q,[[0,y-.8],[L-back,y-.8],[L-back,y+3.82],[L-back-7.2,y+3.72],[0,y+2.85]],-.2,0);
    }})],
  // 2204, nº 111. Three storeys in pale pink with pilasters in white: two balconies over the middle pair, low arches, a door at each end, lights in red frames.
  [186414531,street({length:12.4,floors:[4.15,3.95,4.45],
    rows:[[arched(1.7,.48,.45,3.15,.15,{pane:'door',colour:'doorRed',blind:true,surveyedEntry:true}),arched(4.75,.5,1.35,3.35,.15,WINE),arched(6.7,.5,1.35,3.35,.15,WINE),boards(9.75,.5,3.05,'timberDark',{y0:.45})],
      [w(1.7,.46,5.3,7.15,WINE),w(4.75,.5,4.45,7.2,WINE),w(6.7,.5,4.45,7.2,WINE),w(9.75,.48,5.35,7.25,WINE)],[w(1.7,.46,9.2,11,WINE),arched(4.75,.5,8.45,10.95,.18,WINE),arched(6.7,.5,8.45,10.95,.18,WINE),w(9.75,.48,9.25,11.1,WINE)]],
    more:{5:[[w(15.9,.48,1.9,3.1,WINE)],...[1.15,1.05].map(t=>[2.1,6,9.65,12.6,15.9].map(u=>w(u,.5,t,t+1.95,WINE)))],1:[[],[w(2,.48,1.1,2.9,WINE)],[w(2,.48,1,2.85,WINE)]]},
    look:{wall:'limeBlush',low:'limeBlush',band:'white',wide:.16,frame:'wine'},
    draw:({kit,f,side,y,around,detail})=>{
      kit.material='white'; around(0,12.4,-.5,.6,.05); for(const [a,b] of [[0,.45],[2.55,3.1],[8.2,8.75],[11.75,12.4]]) f.block(a,b,y+.6,y+12,0,.07); for(const t of [4.05,8]) line(kit,f,'white',y+t,y+t+.18,.09); line(kit,f,'white',y+11.95,y+12.15,.16); line(kit,f,'limeCream',y+12.15,y+12.4,.34);
      for(const t of [4.45,8.45]) { railed(kit,f,2.9,8.5,y+t,.85,detail,{slab:'limeTan',iron:'ironWhite',lattice:true}); if(detail<2) { kit.material='limeTan'; for(const u of [3.4,5.7,8]) f.slab(u-.12,u+.12,y+t-.62,y+t-.28,0,.55); } }
      if(detail<2) { kit.material='white'; for(const [u,t] of [[1.7,7.4],[9.75,7.5],[1.7,11.25],[9.75,11.35]]) f.slab(u-.72,u+.72,y+t,y+t+.12,0,.16); for(const [u,t] of [[1.7,5.02],[9.75,5.07],[1.7,8.92],[9.75,8.97]]) f.slab(u-.68,u+.68,y+t,y+t+.12,0,.16); hood(kit,f,1.7,.62,y+3.35,.25,.14,.16); hood(kit,f,5.72,1.6,y+11.15,.5,.14,.14,12); }
      // The canvas over the right-hand door, a quarter of a ball on ribs.
      kit.material='limeSand'; { const m=detail>1 ? 3 : 6, n=detail>1 ? 6 : 14, at=(i:number,k:number,s:number)=>{ const p=Math.PI/2*i/m, q=Math.PI*k/n, [x,z]=f.point(9.75-1.15*s*Math.cos(p)*Math.cos(q),1.05*s*Math.cos(p)*Math.sin(q)); return new THREE.Vector3(x,f.level(y+2.95+.85*s*Math.sin(p)),z); };
        const [cx,cz]=f.point(9.75), core=new THREE.Vector3(cx,f.level(y+2.95),cz); for(const s of [1,.97]) for(let i=0;i<m;i++) for(let k=0;k<n;k++) { const c=at(i,k,s), away=c.clone().add(at(i+1,k+1,s)).multiplyScalar(.5).sub(core).multiplyScalar(s===1 ? 1 : -1); kit.quad(c,at(i,k+1,s),at(i+1,k+1,s),at(i+1,k,s),away); } }
      for(const k of [5,1]) { const g=side(k); kit.material='white'; for(const t of [4.05,8]) g.block(0,g.l,y+t,y+t+.16,0,.06); g.block(0,g.l,y+11.9,y+12.3,0,.1); for(const u of k===5 ? [0,7.6,g.l-.45] : [0]) g.block(u,u+.45,y,y+11.9,0,.06); }
      // The front garden: a white wall on the pavement, four metres out, stone posts and a rail on it. It begins before the garage and ends at the gates of the drive.
      const posts=[[-1.1,-.5],[3.25,3.6],[6.93,7.28],[10.05,10.35]] as const, top=(u:number)=>y+.57+.022*u; kit.material='white'; poly(kit,f,[[-1.1,y-1.9],[10.35,y-1.9],[10.35,top(10.35)-.1],[-1.1,top(-1.1)-.1]],3.88,4.1); kit.material='limeGrey'; poly(kit,f,[[-1.1,top(-1.1)-.1],[10.35,top(10.35)-.1],[10.35,top(10.35)],[-1.1,top(-1.1)]],3.84,4.14);
      for(const [a,b] of posts) f.slab(a,b,y-.3,top(a)+.85,3.82,4.16); kit.material='ironWhite'; for(const i of [0,1,2]) { const [a,b]=[posts[i][1],posts[i+1][0]]; rails(f,a,b,top(b),top(b)+.52,3.99,detail,.16); }
    }})],
  // 2916, nº 113. Grey and worn: joints below, smooth above, a heavy balcony on carved brackets, a cornice that swells over the round-headed middle light. Claude: the carving is left plain.
  [1655100017,street({length:10.6,floors:[5.35,4.4],
    rows:[[roll(2.65,.55,2.65,4.7,.97,{rollerFinish:'timberWorn'}),boards(5.5,.55,4.6,'doorMaroon',{y0:.75,fanlight:true}),roll(8.7,.55,2.65,4.7,.97,{rollerFinish:'timberWorn'})],[w(2.65,.53,6.4,8.5,WINE),arched(5.5,.5,5.6,8.05,.5,WINE),w(8.7,.53,6.4,8.5,WINE)]],
    // The west side, heights from each storey: a light near the street, one over the landing and one below it. The door stands across the line of the storeys and is drawn by the porch.
    more:{7:[[],[w(3.12,.42,1,2.85,WINE)]],6:[[w(2.55,.38,2.8,3.9,WINE)],[w(.78,.38,.85,2.3,WINE)]],5:[[],[]]},
    look:{wall:'limeSmoke',low:'limeSmoke',band:'limeCream',wide:.2,frame:'wine'},
    draw:({kit,f,side,y,around,detail})=>{
      porch(kit,side(7),side(6),y,detail); passage(kit,y,detail); for(const k of [5,6,7]) { const g=side(k); kit.material='limeCream'; g.block(0,g.l,y+8.95,y+9.35,0,.06); if(k===7) { kit.material='limeGrey'; g.block(0,g.l,y+5.2,y+5.38,0,.05); } }
      kit.material='limeGrey'; around(0,10.6,-1.6,1.45,.05); if(!detail) { kit.material='limeDark'; for(const t of [1.95,2.45,2.95,3.45,3.95,4.45]) around(0,10.6,t,t+.03,.012); } kit.material='limeGrey'; around(0,10.6,5.2,5.38,.08);
      kit.material='iron'; for(const u of [2.65,8.7]) f.block(u-.55,u+.55,y+.85,y+1.22,.05,.07); railedFront(kit,f,5.5,1.55,y+5.58,detail);
      if(detail<2) { kit.material='limeCream'; for(const u of [2.65,8.7]) { for(const t of [8.72,4.92]) { f.slab(u-.72,u+.72,y+t,y+t+.13,0,.16); crest(f,u,y+t+.1,.26,.14); } f.slab(u-.76,u+.76,y+6.05,y+6.2,0,.18); f.slab(u-.76,u+.76,y+2.3,y+2.45,0,.18); } hood(kit,f,5.5,.5,y+8.05,.5,.24,.12,10); crest(f,5.5,y+8.72,.24,.16); }
      kit.material='limeCream'; f.block(0,10.6,y+8.95,y+9.35,0,.04); swell(kit,f,10.6,3.9,7.3,y+9.72,1.05,'limeCream',detail);
    }})],
  // 2709, nº 117–119. Its better kept twin: white over cream joints, green frames, the same balcony and wave in the cornice.
  [68919229,street({length:10.5,floors:[4.4,3.9],
    rows:[[w(1.9,.53,1.75,3.75,{...G23,frame:'doorGreen'}),boards(5,.55,3.75,'doorGreen',{y0:.15,fanlight:true}),w(8.05,.53,1.75,3.75,{...G23,frame:'doorGreen'})],[w(1.9,.53,5.5,7.4,{...G23,frame:'doorGreen'}),arched(5,.55,4.8,6.95,.55,{...G23,frame:'doorGreen'}),w(8.05,.53,5.5,7.4,{...G23,frame:'doorGreen'})]],
    look:{wall:'white',low:'limeFaint',band:'limeCream',wide:.18,frame:'doorGreen'},
    draw:({kit,f,y,around,detail})=>{
      if(!detail) { kit.material='limeTan'; for(const t of [1,1.45,1.9,2.35,2.8,3.25,3.7]) around(0,10.5,t,t+.025,.01); } line(kit,f,'limeCream',y+4.3,y+4.45,.06); kit.material='iron'; for(const u of [1.9,8.05]) f.block(u-.6,u+.6,y+.05,y+.38,0,.03);
      railedFront(kit,f,5,1.55,y+4.78,detail);
      if(detail<2) { kit.material='limeCream'; for(const u of [1.9,8.05]) { for(const t of [7.6,3.95]) { f.slab(u-.72,u+.72,y+t,y+t+.13,0,.15); crest(f,u,y+t+.1,.26,.14); } f.slab(u-.76,u+.76,y+5.15,y+5.3,0,.16); f.slab(u-.76,u+.76,y+1.42,y+1.55,0,.16); } hood(kit,f,5,.55,y+6.95,.55,.24,.12,10); crest(f,5,y+7.68,.24,.16); }
      swell(kit,f,10.5,3.5,6.8,y+8.72,.95,'limeCream',detail);
    }})],
  // 3718, nº 121. White, set back behind a garden on a wall of stone: three axes of unlike width, a frieze of tiles, three dormers in dark metal.
  [1033416718,street({length:7.8,floors:[5.5,5.6],
    rows:[[boards(1.2,.43,5.4,'white',{y0:1.9,fanlight:true}),w(3.3,.47,3.75,5.45,G23),arched(5.95,.62,3.75,5.3,.16,{grid:[3,3]})],[w(1.2,.45,6.75,8.8,G23),w(3.3,.47,7.25,8.9,G23),arched(5.95,.64,7.25,8.75,.16,{grid:[3,3]})]],
    look:{wall:'white',low:'white',band:'limeCream',wide:.22,frame:'white'},
    draw:({kit,f,y,detail})=>{
      bowedRail(kit,f,.1,2.35,y+6.72,.75,detail); if(detail<2) { kit.material='limeTan'; for(const u of [.5,1.9]) f.slab(u-.1,u+.1,y+6.15,y+6.45,0,.5); }
      if(detail<2) { kit.material='limeCream'; for(const [u,k] of [[1.2,.75],[3.3,.78],[5.95,.95]]) f.slab(u-k,u+k,y+9.15,y+9.28,0,.16); for(const [u,k] of [[3.3,.78],[5.95,.95]]) { f.slab(u-k,u+k,y+6.88,y+7.02,0,.16); f.slab(u-k,u+k,y+3.38,y+3.52,0,.16); f.slab(u-k,u+k,y+5.72,y+5.85,0,.16); } }
      kit.material='azulejoUmber'; f.block(0,7.8,y+9.95,y+10.15,0,.03); for(const [t,o] of [[10.15,.08],[10.45,.18],[10.75,.34]]) line(kit,f,'white',y+t,y+t+.32,o);
      kit.material='iron'; for(const u of [3.3,6.1]) f.block(u-.45,u+.45,y+2,y+2.5,0,.03);
      for(const u of [1.35,3.35,5.9]) dormer(kit,f,u,.58,y+11.35,y+13.1,-.25,detail,{wall:'slateDark',frame:'slate',peak:0,deep:2});
      // Six steps down from the door, the wall of the garden and its fence, garage doors faced with the same stone.
      kit.material='limeTan'; for(let i=0;i<6;i++) f.slab(.4,2.1,y+.4,y+1.9-i*.25,0,.9+i*.28);
      kit.material='limeTan'; f.slab(-3.2,7.62,y-1,y+1.68,3.6,3.85); f.slab(9.45,10.42,y-1,y+1.68,3.6,3.85); kit.material='limeCream'; for(const [a,b] of [[-3.2,7.62],[9.45,10.42]]) f.slab(a,b,y+1.68,y+1.8,3.55,3.9); for(const u of [-3.2,2.55]) f.slab(u,u+.32,y+1.8,y+2.85,3.55,3.9);
      kit.material='doorGreen'; f.slab(-4.25,-3.2,y-1,y+1.65,3.68,3.74); kit.material='iron'; for(const [a,b] of [[-2.88,2.55],[2.87,7.62],[9.45,10.42]]) rails(f,a,b,y+1.82,y+2.68,3.72,detail,.13);
      // The wrought gate between two posts, next to the corner of 4003.
      kit.material='limeTan'; for(const u of [7.62,9.05]) { f.slab(u,u+.4,y-1,y+3,3.5,3.92); f.slab(u-.05,u+.45,y+3,y+3.14,3.45,3.97); f.slab(u+.06,u+.34,y+3.14,y+3.26,3.56,3.86); } f.slab(8.02,9.05,y-1,y+.5,3.45,3.95);
      kit.material='iron'; rails(f,8.05,9.02,y+.55,y+2.7,3.72,detail,.12); f.slab(8.05,9.02,y+1.35,y+1.4,3.7,3.74); if(!detail) rim(kit,f,8.535,.47,y+2.7,.28,3.705,3.735);
      if(detail<2) { kit.material='limeDark'; for(const u of [-.1,1.15,2.35]) f.slab(u,u+.03,y-.9,y+1.38,3.85,3.87); f.slab(-.1,2.38,y+1.38,y+1.41,3.85,3.87); }
    }})],
  // 4003, nº 123: the left half of a double house. Cream, dark frames, a bellied balcony, a band of plaster ornament under the eaves.
  [665488295,front({length:8.4,floors:[3.8,4.07],
    rows:[[w(1.6,.45,1.5,3.45,G23),w(4.35,.45,1.5,3.45,G23),boards(7.2,.5,3.45,'mosaicRed',{y0:1.15,fanlight:true})],[w(1.6,.45,5.15,6.95,G23),w(4.35,.45,4.25,6.95,G23),w(7.2,.45,5.1,6.9,G23)]],
    look:{wall:'limeButter',low:'limeButter',band:'limeButter',wide:.12,frame:'timberDark'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,8.4,-1.6,1,.04); line(kit,f,'limeSand',y+3.7,y+3.82,.05); bowedRail(kit,f,3.05,5.65,y+4.22,.85,detail); if(detail<2) { kit.material='limeTan'; for(const u of [1.6,7.2]) f.slab(u-.58,u+.58,y+4.9,y+5,0,.1); f.slab(1.02,2.18,y+1.25,y+1.36,0,.1); f.slab(3.77,4.93,y+1.25,y+1.36,0,.1); }
      kit.material='limeTan'; f.block(0,8.4,y+7.15,y+7.45,0,.05); if(!detail) { kit.material='limeSand'; for(let u=.15;u<8.3;u+=.24) f.block(u,u+.13,y+7.2,y+7.4,.05,.08); } line(kit,f,'limeSand',y+7.45,y+7.65,.16); line(kit,f,'limeSand',y+7.65,y+7.86,.32);
    }})],
  // ---- south side, left end to the east -----------------------------------------------------------------------------
  [120220934,block({length:22.6,floors:[4.2,2.7,2.6,2.7],tiers:[[4.55,6.4],[7.2,9.05],[9.8,11.6]],lights:[1.25,5.95,15.5,21.6],doors:[[3.35,2.9,5.6],[10.4,8.6,11],[13.1,11.35,13.95],[18.9,18.2,20]],half:.44,
    shops:[[1.5,1.35],[5.4,1.6],[9,1.1],[14.9,1.9],[19.7,2.1]],entry:[11.7,.85],piers:[[2.95,3.7],[7.1,7.8],[10.15,10.75],[12.6,12.95],[16.95,17.5],[21.95,22.6]],foot:1.8,head:3.9,side:[1.9,1.5],drops:[.97,.5,.97,.3,.97,.97,.15,.97]})],
  [1478714514,block({length:22.1,floors:[3.5,2.85,2.65,3.56],tiers:[[3.9,5.8],[6.5,8.35],[9.1,10.85]],lights:[1,5.74,14.1,20.7],doors:[[3.25,2.75,4.2],[8.95,8.25,9.95],[11.5,10.95,13.3],[17.5,16.7,18.95]],half:.44,
    shops:[[1.85,1.5],[6.1,1.7],[13.9,1.35],[17.8,2],[21,.8]],entry:[10.1,.9],piers:[[3.45,4.25],[7.95,9.05],[11.15,12.4],[15.4,15.7],[19.85,20.15]],foot:1.55,head:3.25,drops:[.97,.97,.45,.97,.2,.97,.7,.97]})],
  [2139030638,block({length:11,floors:[3.75,2.65,2.6,2.96],tiers:[[4,5.9],[6.6,8.4],[9.15,10.8]],lights:[.65,10.25],doors:[[3.15,2.6,4.35],[4.95,4.6,6.7]],half:.38,
    shops:[[1.35,1.15],[7.6,1.5],[10.1,.8]],entry:[4.4,.75],piers:[[2.6,3.6],[5.2,6],[9.15,9.25]],foot:1.7,head:3.5,drops:[.97,.5,.97,.97,.3]})],
  // 1469, nº 90–92. Two yellow bodies with balconies faced in brick tile, between them a strip of blue mosaic with the door in orange tiles.
  [1672836561,front({length:19.7,floors:[2.3,2.45,2.75,3.23],
    rows:[[...[2.65,5.15,7.6].map(u=>w(u,.8,1.22,1.62,{grille:'diamond'})),glazed(10.9,.5,2.1,'timber',{y0:.05,recess:.8}),...[13.75,16.3,18.7].map(u=>roll(u,.85,1,1.85,.97))],
      [...[2.65,5.15,7.6].map(u=>w(u,.85,2.95,4.3,G21)),w(10.9,.3,3.7,4.5),...[13.75,16.3,18.7].map(u=>roll(u,.85,3,4.35,.9))],
      ...[4.8,7.55].map(t=>[...[2.65,5.15,7.6].map((u,i)=>roll(u,.75,t,t+2.05,[.9,.5,.97][i])),w(10.9,.3,t+1,t+1.9),...[13.75,16.3,18.7].map((u,i)=>roll(u,.75,t,t+2.05,[.5,.97,.7][i]))])],
    more:{1:[[2,6,8.9].map(u=>roll(u,.58,.55,1.75,.97)),...[.85,1.05,.8].map((t,i)=>[roll(2,.56,t,t+1.1,.85),roll(6,.6,i===0 ? .3 : .25,t+1.1,.6),roll(8.9,.5,t,t+1.1,.9)])]},
    look:{wall:'limeButter',low:'limeButter',band:'limeCream',wide:.07,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      kit.material='limeSand'; around(0,9.3,-1.6,1.95,.03); kit.material='azulejo'; around(9.5,12.1,2.75,10.5,.05); kit.material='limeFaint'; for(const u of [9.3,12.1]) f.block(u,u+.2,y,y+10.5,0,.12);
      kit.material='timberHoney'; for(const [a,b] of [[9.55,10.15],[11.65,12.1]]) f.block(a,b,y,y+2.55,0,.1); kit.material='limeGrey'; f.slab(9.1,12.5,y+2.55,y+2.75,-.02,1.1);
      for(const t of [4.75,7.5]) for(const [a,b] of [[1.45,3.75],[4,6.3],[6.5,8.85],[12.6,14.9],[15.2,17.4],[17.6,19.65]]) {
        kit.material='limeCream'; f.slab(a,b,y+t-.2,y+t,-.02,1.1); kit.material='limeTerra'; f.slab(a,b,y+t,y+t+1,1,1.1);
        kit.material='iron'; for(const e of [a,b-.03]) { f.slab(e,e+.03,y+t+.95,y+t+1,0,1); if(detail<2) for(let v=.12;v<1;v+=.14) f.slab(e,e+.025,y+t,y+t+.95,v-.012,v+.012); } }
      kit.material='limeCream'; f.slab(-.05,19.75,y+10.5,y+10.76,-.1,.95);
      const g=side(1); for(const t of [2.55,5.25,7.95]) { railed(kit,g,3.1,8.5,y+t,.95,detail,{slab:'limeCream'}); kit.material='limeButter'; for(const u of [4.2,4.75,7.5]) g.slab(u,u+.22,y+t-.85,y+t-.16,0,.55); }
    }})],
  // 2942, nº 96–98. Flat pink wall to a straight coping: low arches, heavy frames of stone, one short balcony with a closed front.
  [1579647357,street({length:9.6,floors:[4.6,3.8,3.7],
    rows:[[arched(1.05,.48,1.25,3.7,.2,{pane:'door',glazed:true,colour:'white',surveyedEntry:true}),w(3.1,.44,2.25,3.88,G21),w(5.05,.48,2.25,3.88,G21),w(7.05,.46,2.25,3.88,G21)],[roll(1.05,.48,5.8,7.4,.85,G21),roll(3.1,.47,5.8,7.4,.95,G21),roll(5.05,.48,5.1,7.4,.97),roll(7.05,.47,5.8,7.4,.55,G21)],[1.05,3.1,5.05,7.05].map(u=>arched(u,.43,9.15,10,.12,G21))],
    look:{wall:'rose',low:'rose',band:'limeSand',wide:.2,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,9.6,-1.6,1.78,.05); solid(kit,f,4.05,6.45,y+4.95,y+5.95,.9,'rose',.04); kit.material='limeTan'; f.slab(3.95,6.55,y+4.78,y+4.96,-.02,1); for(const u of [4.45,5.9]) f.slab(u,u+.22,y+4.4,y+4.78,0,.5); kit.material='iron'; rails(f,4.1,6.4,y+5.95,y+6.15,.85,detail,.14);
      if(detail<2) { kit.material='limeTan'; for(const [u,t] of [[3.1,4.1],[5.05,4.1],[7.05,4.1],[1.05,7.62],[3.1,7.62],[5.05,7.62],[7.05,7.62],[1.05,10.32],[3.1,10.32],[5.05,10.32],[7.05,10.32]]) f.slab(u-.72,u+.72,y+t,y+t+.13,0,.16); for(const [u,t] of [[3.1,1.95],[5.05,1.95],[7.05,1.95],[1.05,5.5],[3.1,5.5],[7.05,5.5]]) f.slab(u-.74,u+.74,y+t,y+t+.13,0,.18); hood(kit,f,1.05,.68,y+3.95,.22,.14,.16); for(const u of [3.1,5.05,7.05]) crest(f,u,y+4,.14,.12); }
      kit.material='limeGrey'; f.slab(-.02,9.62,y+12.02,y+12.16,-.2,.08);
    }})],
  // 3726. Old ochre house: a gable over the middle with one tall light, a round-headed dormer on each side, a light of three parts over the balcony, a pair below it.
  [1944232389,front({length:9.1,floors:[4.1,4.65],
    rows:[[arched(1.1,.48,1.65,3.2,.1,{grid:[2,2]}),arched(3.85,.4,1.65,3.2,.1,{grid:[2,2]}),arched(5.05,.4,1.65,3.2,.1,{grid:[2,2]}),boards(7.7,.5,3.3,'timberDark',{y0:.9,fanlight:true})],[w(1.1,.48,5.2,6.7,G23),w(3.48,.26,4.45,6.45,{grid:[1,3]}),arched(4.45,.38,4.45,6.45,.36,G23),w(5.42,.26,4.45,6.45,{grid:[1,3]}),w(7.6,.48,5.2,6.7,G23)]],
    look:{wall:'limeTan',low:'limeTan',band:'limeCream',wide:.14,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,9.1,-1.6,1.05,.06); line(kit,f,'limeTan',y+3.98,y+4.12,.07); railed(kit,f,2.95,6.05,y+4.42,.85,detail,{lattice:true}); if(detail<2) { kit.material='limeTan'; for(const u of [3.3,5.7]) f.slab(u-.1,u+.1,y+3.85,y+4.15,0,.5); hood(kit,f,4.45,.5,y+6.5,.45,.16,.12); for(const u of [1.1,7.6]) { f.slab(u-.68,u+.68,y+6.92,y+7.05,0,.14); crest(f,u,y+7,.2,.12); f.slab(u-.64,u+.64,y+4.92,y+5.04,0,.15); } f.slab(.5,1.7,y+1.38,y+1.5,0,.14); f.slab(3.4,5.5,y+1.38,y+1.5,0,.14); }
      kit.material='limeTan'; for(const [a,b] of [[0,2.7],[6.2,9.1]]) { f.slab(a,b,y+8.3,y+8.5,-.02,.18); f.slab(a,b,y+8.5,y+8.72,-.02,.36); } kit.material='ironGreen'; for(const [a,b] of [[0,2.7],[6.2,9.1]]) f.slab(a,b,y+8.72,y+8.84,.28,.44);
      // The gable stands on the front and runs back into the slope.
      kit.material='limeTan'; poly(kit,f,[[2.75,y+8.3],[6.15,y+8.3],[6.15,y+10.55],[4.45,y+11.35],[2.75,y+10.55]],-4.2,.08); kit.material='limeTan'; for(const u of [2.75,5.93]) f.slab(u,u+.22,y+4.2,y+10.5,0,.13);
      kit.material='tile'; for(const s of [-1,1]) { const e=4.45+s*1.95; poly(kit,f,[[e,y+10.4],[4.45,y+11.33],[4.45,y+11.48],[e,y+10.55]],-4.3,.2); }
      kit.material='limeTan'; f.slab(3.72,5.18,y+8.25,y+10.15,.07,.13); kit.material='white'; f.slab(3.92,4.98,y+8.45,y+9.95,.12,.16); kit.material='glass'; for(const u of [4.2,4.7]) f.panel(u-.2,u+.2,y+8.55,y+9.45,.17); f.panel(4,4.9,y+9.52,y+9.88,.17);
      for(const u of [1.15,7.6]) { kit.material='limeTan'; f.slab(u-.62,u+.62,y+8.5,y+9.5,-1.6,-.05); poly(kit,f,bow(u,.62,y+9.5,.5,8),-1.6,-.05); kit.material='white'; f.slab(u-.38,u+.38,y+8.65,y+9.4,-.06,-.01); poly(kit,f,bow(u,.38,y+9.4,.3,8),-.06,-.01); kit.material='glass'; f.panel(u-.3,u+.3,y+8.72,y+9.5,0); kit.material='tile'; hood(kit,f,u,.64,y+9.5,.52,.08,.06); }
    }})],
  // 2779, nº 100–102. Pale pink of the nineties: bellied balconies with wine-red rails, pink tiles below, a wide shop light and a roller gate.
  [723254871,front({length:11.4,floors:[3.5,2.9,3.75],
    rows:[[shop(2.05,1.35,1.7,3.3,{colour:'white'}),glazed(4,.48,3.3,'ironWhite',{y0:1.5}),glazed(6.15,.48,3.3,'ironWhite',{y0:1.3}),roll(9.75,1.4,.75,2.85,.97)],...[[4.4,6],[7.2,8.75]].map(([a,b],t)=>[roll(2.6,.92,a,b,t ? .9 : .15,G21),roll(6.15,.46,a,b,t ? .35 : .5,G21),roll(9,.5,a,b,t ? .97 : .4,G21)])],
    look:{wall:'limeBlush',low:'limeSalmon',band:'limeBlush',wide:.06,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      if(!detail) { kit.material='limeBlush'; for(let t=.3;t<3.4;t+=.3) around(0,11.4,t,t+.02,.006); } kit.material='limeSalmon'; for(const [u,k] of [[2.6,.95],[6.15,.5],[9,.53]]) for(const [a,b] of [[9.2,9.8]]) f.block(u-k,u+k,y+a,y+b,0,.03);
      for(const t of [4.36,7.16]) for(const [a,b] of [[1.35,3.85],[5.4,6.95],[8.15,9.85]]) bowedRail(kit,f,a,b,y+t,.75,detail,{slab:'limeBlush',iron:'wine',tall:1,step:.16});
      kit.material='limeBlush'; f.slab(0,11.4,y+10.1,y+10.55,-.25,0); kit.material='limeGrey'; f.slab(-.02,11.42,y+10.55,y+10.66,-.28,.06);
    }})],
  // 3448, nº 108. Orange with flat white lintels, behind a garden: a stair up to a white door, a light balcony over it, two dormers in white.
  [259522297,street({length:10.5,floors:[6,4.7],
    rows:[[w(2.7,.46,3.65,5.15,{grid:[2,1]}),boards(5.2,.48,5.1,'white',{y0:2.7}),w(8.1,.47,3.65,5.15,{grid:[2,1]})],[w(2.7,.62,7.1,8.65,G21),w(5.2,.48,6.3,8.65,G21),w(8.1,.78,7.1,8.65,G21)]],
    look:{wall:'plasterOrange',low:'plasterOrange',band:'plasterOrange',wide:.02,frame:'slateDark'},
    draw:({kit,f,y,detail})=>{
      kit.material='white'; for(const [u,k,lo,hi] of [[2.7,.5,3.65,5.15],[8.1,.5,3.65,5.15],[2.7,.66,7.1,8.65],[8.1,.82,7.1,8.65]]) { f.slab(u-k-.2,u+k+.2,y+hi+.02,y+hi+.18,-.02,.08); f.slab(u-k-.2,u+k+.2,y+lo-.16,y+lo-.02,-.02,.12); } for(const t of [5.12,8.67]) f.slab(4.5,5.9,y+t,y+t+.16,-.02,.08); for(const u of [2.9,8.4]) f.slab(u-.6,u+.6,y+1.95,y+2.08,-.02,.08);
      kit.material='glass'; for(const u of [2.9,8.4]) f.block(u-.45,u+.45,y+1.35,y+1.92,0,.03); railed(kit,f,4.05,6.45,y+6.28,.75,detail,{slab:'white',iron:'iron',tall:.9});
      line(kit,f,'white',y+10.2,y+10.42,.12); line(kit,f,'white',y+10.42,y+10.7,.35); for(const u of [4,6.8]) dormer(kit,f,u,.62,y+11.1,y+12.65,-.5,detail,{wall:'white',peak:0,deep:2.4});
      kit.material='limeAsh'; f.slab(4.3,6.1,y-.2,y+2.68,0,.8); for(let i=0;i<9;i++) f.slab(4.3-.06*i,6.1+.06*i,y-.2,y+2.68-(i+1)*.235,.8+i*.3,1.1+i*.3);
      // The fence on the street: tall dark uprights on a low white kerb, two posts and the gate between them.
      // It stands on the edge of the raised garden, where the laser has the step down to the street.
      kit.material='white'; f.slab(-.2,5,y-1.2,y+.7,6.6,6.8); f.slab(7.65,10.4,y-1.2,y+1.6,6.6,6.8); for(const [a,b] of [[-.75,-.2],[5,5.72],[7.05,7.65]]) { f.slab(a,b,y-1.2,y+2.13,6.45,6.95); f.slab(a-.06,b+.06,y+2.13,y+2.23,6.39,7.01); }
      kit.material='slateDark'; rails(f,-.2,5,y+.7,y+2.04,6.7,detail,.16); rails(f,5.72,7.05,y-.05,y+2.04,6.7,detail,.11); f.slab(7.65,10.4,y+1.6,y+2.1,6.67,6.73);
    }})],
  // 3096, nº 110, and 3464, nº 112–116: two houses under one round gable, its middle on the wall between them. Blue-grey below, grey above, a tile frieze, doors side by side. Claude: the carving is left plain.
  [159500172,front({length:9.9,floors:[4.3,4.4],
    rows:[[boards(.75,.42,3.45,'slateDark',{y0:1.3,fanlight:true}),w(4.65,.43,2.1,3.62,{...G23,frame:'slateDark'}),w(6.75,.42,2.1,3.62,{...G23,frame:'slateDark'}),boards(8.65,.44,3.55,'slateDark',{y0:1.15,fanlight:true})],[arched(.72,.43,4.95,6.45,.14,G23),arched(4.65,.44,4.95,6.4,.14,G23),arched(6.75,.44,4.68,6.4,.14,G23),arched(8.6,.44,4.95,6.4,.14,G23)]],
    look:{wall:'white',low:'white',band:'white',wide:.2,frame:'limeDark'},
    draw:({kit,f,y,around,detail})=>{ kit.material='azulejo'; around(0,9.9,-1.6,4.2,.02); kit.material='limeGrey'; around(0,9.9,4.3,7.3,.02);
      for(const u of [4.65,6.75]) { kit.material='white'; f.block(u-.62,u+.62,y+.3,y+1.12,0,.05); kit.material='iron'; f.block(u-.5,u+.5,y+.4,y+1,.05,.07); }
      twin(kit,f,y,9.9,0,2.3,[[4.65,8.65],[.72,4.65,8.6],[4.65,6.75]],[5.65,7.8],[4.9,8.65],detail,'limeGrey'); }})],
  [557053689,front({length:9.6,floors:[4.2,4.75],
    rows:[[shop(1.9,1,1,3.1,{colour:'limeDark'}),w(4.35,.42,1.45,3.2,{...G21,frame:'timberDark'}),w(6.45,.44,1.1,3.2,{...G21,frame:'timberDark'}),boards(8.85,.44,3.4,'doorMaroon',{y0:1.35,fanlight:true})],[arched(1.9,.8,4.95,6.4,.16,{grid:[3,3]}),arched(4.35,.44,4.5,6.45,.14,G23),arched(6.45,.44,4.95,6.45,.14,G23),arched(8.85,.43,4.95,6.45,.14,G23)]],
    look:{wall:'limeOld',low:'limeOld',band:'limeCream',wide:.2,frame:'timberPale'},
    draw:({kit,f,y,around,detail})=>{ kit.material='limeSmoke'; around(0,9.6,-1.6,4.2,.02); twin(kit,f,y,9.6,9.6,7.3,[[8.85],[1.9,6.45,8.85],[4.35,6.45]],[3.2,5.5],[6.45],detail,'limeOld'); }})],
]);
/** A heavy balcony with splayed iron on two brackets, for the twins nº 113 and 117. */
function railedFront(kit:MeshKit,f:Wall,u:number,half:number,foot:number,detail:number) {
  bowedRail(kit,f,u-half,u+half,foot,.95,detail,{slab:'limeTan',tall:1,step:.11}); if(detail<2) { kit.material='limeTan'; for(const s of [-1,1]) { const k=u+s*(half-.35); f.slab(k-.13,k+.13,foot-.62,foot-.28,0,.68); f.slab(k-.1,k+.1,foot-.9,foot-.62,0,.38); } }
}
/** What the two houses under the round gable have in common: from the party wall at `seam` the half gable reaches to `edge`. */
function twin(kit:MeshKit,f:Wall,y:number,l:number,seam:number,edge:number,[doors,uppers,lowers]:readonly (readonly number[])[],rail:readonly [number,number],dormers:readonly number[],detail:number,wall:string) {
  const s=Math.sign(edge-seam), a=Math.min(seam,edge), b=Math.max(seam,edge), [p,q]=s>0 ? [edge,l] : [0,edge];
  kit.material='white'; f.block(0,l,y+4.15,y+4.35,0,.07); for(const [m,n] of [[edge-.17,edge+.17],s>0 ? [l-.3,l] : [0,.3]]) f.block(m,n,y,y+8.3,0,.08);
  kit.material='limeTerra'; f.block(p+.17,q,y+7.4,y+7.68,0,.03); kit.material='limeCream'; for(const [t,h,o] of [[7.25,.13,.06],[7.7,.35,.12],[8.25,.3,.3]] as const) f.slab(p,q,y+t,y+t+h,-.02,o);
  bowedRail(kit,f,rail[0],rail[1],y+4.66,.85,detail); if(detail<2) { kit.material='limeTan'; for(const u of [rail[0]+.35,rail[1]-.35]) f.slab(u-.11,u+.11,y+4.05,y+4.38,0,.55); }
  if(detail<2) { kit.material='limeCream'; for(const u of uppers) { f.slab(u-.68,u+.68,y+6.72,y+6.84,0,.14); crest(f,u,y+6.8,.2,.12); f.slab(u-.68,u+.68,y+4.66,y+4.79,0,.16); } for(const u of [...doors,...lowers]) { f.slab(u-.66,u+.66,y+3.75,y+3.87,0,.15); crest(f,u,y+3.82,.22,.12); } }
  for(const u of dormers) { dormer(kit,f,u,.48,y+8.6,y+10.1,-.15,detail,{wall:'limeCream',peak:.3,deep:1.9}); }
  // Half of the round gable: an upright face with one light and a thick moulding bent over it.
  const n=detail ? 6 : 14, r=Math.abs(edge-seam), arc=Array.from({length:n+1},(_,i)=>{ const t=Math.PI/2*i/n; return [seam+s*r*Math.sin(t),y+10.3+1.75*Math.cos(t)] as const; });
  kit.material=wall; poly(kit,f,[[seam,y+8.6],[edge,y+8.6],...[...arc].reverse()],-.5,.06); kit.material='limeCream'; for(const t of [7.6,8.6]) f.slab(a,b,y+t,y+t+.14,-.02,.16);
  for(let i=0;i<n;i++) poly(kit,f,[arc[i],arc[i+1],[arc[i+1][0],arc[i+1][1]+.3],[arc[i][0],arc[i][1]+.3]],-.5,.2);
  const u=seam+s*.72; kit.material='white'; f.slab(u-.5,u+.5,y+8.75,y+9.75,.05,.1); kit.material='limeDark'; f.slab(u-.37,u+.37,y+8.85,y+9.65,.1,.12); kit.material='glass'; for(const k of [-.18,.18]) f.panel(u+k-.15,u+k+.15,y+8.9,y+9.6,.125);
}

export const almeida566Seeds=[...fronts.keys()];
/** Storeys as they stand, where the snapshot has another count. */
const storeys:Record<number,number>={1704315651:1,923448430:1,951349033:1,2088375074:1,904407921:1,1888601974:1,1476336641:1};
/** Corners of the plan that belong to an open porch: the body goes without them, the front draws the porch. */
const porches:Record<number,readonly number[]>={1655100017:[7,8]};
/** The eaves go by the number of the side: those of the sides that are gone go too, the side between what is left gets its own. */
const eavesOf=(all:NonNullable<House['eaves']>,cut:readonly number[],ring:readonly (readonly [number,number])[]):NonNullable<House['eaves']>=>{
  const now=(k:number)=>k-cut.filter(c=>c<k).length, side=cut[0]-1, [a,b]=[ring[side],ring[(side+1)%ring.length]], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  // A newer snapshot has them by the sides that are left already.
  if(all.some(([k,,end])=>k===side && Math.abs(end-l)<.02)) return all;
  return [...all.filter(([k])=>!cut.includes(k) && k!==side).map(([k,...span])=>[now(k),...span] as const),[side,0,+l.toFixed(2)] as const].sort((p,q)=>p[0]-q[0]);
};
export const almeida566House=(h:House):House=>{
  const own=almeida566Roofs[h.seed], o=h.outline;
  const fit=own && o && !h.front && frontMoved(o,own.at);
  if(!fit) return h;
  const cut=porches[h.seed], keep=<T,>(list:readonly T[])=>list.filter((_,i)=>!cut?.includes(i));
  return {...h,...(storeys[h.seed] ? {floors:storeys[h.seed]} : {}),...(cut && {outline:keep(o),...(h.land && {land:keep(h.land)}),...(h.eaves && {eaves:eavesOf(h.eaves,cut,keep(o))})}),lidar:roofMoved(own.lidar,fit)};
};
/** Fronts that go up past the eaves, or have a slab of their own for eaves. */
const browed=new Set([1053475974,115999256,982855059,1943256914,651142827,804685473,1811062062,618373826,995445037,1476336641,186414531,1655100017,68919229,120220934,1478714514,2139030638,1672836561,1579647357,1944232389,723254871,159500172,557053689,259522297,1033416718]);
export const almeida566=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  const own={...dress(h,look,fronts.get(h.seed)),seam:undefined,parapet:undefined,measuredStoreys:true};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
