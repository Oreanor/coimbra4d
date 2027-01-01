import type { House } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { glazed, line, out, within, type Wall } from './saragoca510.ts';
import { arched, bow, crest, dormer, front, G21, G23, gravel, hood, oval, poly, rails, shop } from './bandeira540.ts';
import { caps, railed } from './figueiraFoz538.ts';

// Rua Doutor António José de Almeida, nº 42–78 by the Rua de Saragoça, 2026: part one of four.
// Fronts off the Street View of September 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-antonio-jose-de-almeida/facades-549.md. Metres along the front from its left end, heights over the floor of the house.

const street=(plot:Parameters<typeof front>[0]):Front=>({...front(plot),parts:'front'});
/** A plain surround of stone on the face of the wall, for an opening drawn by hand. */
/** Chips of mosaic scattered evenly over a wall, kept off its openings [middle, half width, foot, top]. */
const chips=(f:Wall,l:number,y:number,y0:number,y1:number,n:number,size:number,holes:readonly (readonly [number,number,number,number])[])=>{
  for(let k=1;k<=n;k++) {
    const u=size+(k*.7548776662%1)*(l-2*size), t=y0+size+(k*.5698402910%1)*(y1-y0-2*size);
    if(holes.every(([m,half,a,b])=>Math.abs(u-m)>half+.1+size || t<a-.1-size || t>b+.1+size)) f.panel(u-size,u+size,y+t-size*.8,y+t+size*.8,.012);
  }
};
const frame=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,colour:string,wide=.12)=>{ kit.material=colour; f.block(u-half-wide,u+half+wide,y0,y1+wide,0,.05); };
/** A gable with a low pitch standing on the front, its roof running back into the slope behind. */
const gable=(kit:MeshKit,f:Wall,a:number,b:number,y:number,rise:number,back:number,wall:string,verge:string)=>{
  const m=(a+b)/2; kit.material=wall; poly(kit,f,[[a,y],[b,y],[m,y+rise]],-back,.05);
  kit.material='tile'; for(const s of [-1,1]) { const e=s<0 ? a-.15 : b+.15; poly(kit,f,[[e,y-.1],[m,y+rise],[m,y+rise+.14],[e,y+.04]],-back,.1); }
  kit.material=verge; for(const s of [-1,1]) { const e=s<0 ? a-.18 : b+.18; poly(kit,f,[[e,y-.16],[m,y+rise-.04],[m,y+rise+.16],[e,y+.04]],.06,.24); }
};
/** Lattice of a balcony: two crossed bars in each field. */
const lattice=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number)=>{
  if(detail) return; kit.material='shutter'; const n=Math.round((b-a)/.22), s=(b-a)/n;
  for(let i=0;i<n;i++) for(const [p,q] of [[0,1],[1,0]]) poly(kit,f,[[a+(i+p)*s-.01,y0],[a+(i+p)*s+.01,y0],[a+(i+q)*s+.01,y1],[a+(i+q)*s-.01,y1]],at-.01,at+.01);
};
const WINE={grid:[2,3] as const,frame:'wine'};
const A1118=[17.9,20.7,23.6], A2227=[1.5,5.1,7.55,11.2];

const fronts=new Map<number,Front>([
  // ---- north side -----------------------------------------------------------------------------------------------
  // 3872. Five garages under a terrace with an iron rail. The white house over them stands further back and is another house, 1239; its end wall falls inside this outline. The paint and the eaves of that piece are drawn with 1239 (nicolauFronts569.ts).
  [1783175971,street({length:17.1,floors:[2.75],
    rows:[[3.3,5.55,7.85,10.25,12.9].map((u,i)=>boards(u,i>2 ? .9 : .78,2.3,'slate'))],more:{2:[[]]},
    look:{wall:'limeSand',band:'limeCream',wide:.1,frame:'white',roof:gravel},
    draw:({kit,f,y,detail})=>{
      // The end wall of the white house, turned a little from the garages: three lights on each floor over flat ledges.
      const at=(u:number,o:number)=>-(5.1+u*.1514)+o; for(const t of [3.15,5.85,8.6]) { for(const u of [6.3,7.7,8.95]) { kit.material='white'; f.slab(u-.46,u+.46,y+t-.08,y+t+1.4,at(u,-.2),at(u,.05)); kit.material='glass'; f.panel(u-.36,u+.36,y+t,y+t+1.32,at(u,.07)); } kit.material='limeTan'; for(const u of [6.3,7.7,8.95]) f.slab(u-.68,u+.68,y+t-.3,y+t-.12,at(u,-.25),at(u,.18)); }
      kit.material='limeAsh'; f.slab(.02,17.08,y+2.74,y+2.8,-5,0); f.slab(10.95,16.05,y+2.74,y+2.8,-8.2,-5);
      kit.material='limeCream'; f.slab(-.05,17.1,y+2.6,y+2.85,-.3,.22); kit.material='iron'; rails(f,.2,16.9,y+2.85,y+3.5,.02,detail,.16); if(!detail) { kit.material='limeDark'; for(const u of [3.3,5.55,7.85,10.25,12.9]) for(let k=-3;k<=3;k++) f.block(u+k*.2-.008,u+k*.2+.008,y+.05,y+2.2,-.06,-.03); } }})],
  // 2182, nº 45–47. Four storeys of about 1956 in brown mosaic with blue panels: two long balconies on the left, short ones on the right, deep flat eaves.
  [18735325,front({length:15.1,floors:[2.3,3.3,3.3,3.5],
    rows:[[2.25,6,9.3,12.6].map((u,i)=>w(u,i<2 ? .9 : .68,.6,1.4,{grid:[2,1],grille:'diamond'})),
      ...[[3.3,4.65],[5.95,7.9],[9.25,11.2]].map(([a,b],t)=>[2.25,6,9.3,12.6].map((u,i)=>roll(u,i<2 ? .93 : .68,a,b,t===2 && i===3 ? .45 : .97)))],
    // The wall of the entrance, nº 43: a door between piers of brick, three columns of lights, blue panels between them.
    more:{7:[[],[w(2.5,.34,.9,2.35,G21),glazed(5.5,.5,2.35,'timberPale'),roll(8.85,.52,1,2.35,.97)],[w(2.5,.34,.35,2.3,G21),roll(5.5,.55,.35,2.3,.5),roll(8.85,.52,.35,2.3,.97)],[w(2.5,.34,.35,2.3,G21),roll(5.5,.55,.35,2.3,.5),roll(8.85,.52,.35,2.3,.97)]]},
    look:{wall:'limeWarm',low:'white',band:'limeCream',wide:.06,frame:'white'},
    draw:({kit,f,side,y,detail})=>{
      kit.material='azulejo'; for(const [u,k] of [[2.25,.93],[6,.93],[9.3,.68],[12.6,.68]] as const) for(const [a,b] of [[2.35,3.24],[4.72,5.2],[7.97,8.5],[11.27,11.85]]) f.block(u-k,u+k,y+a,y+b,0,.03);
      const g=side(7);
      if(!detail) for(const [colour,shift] of [['limeCream',0],['ochreOlive',1]] as const) { kit.material=colour;
        chips(f,15.1,y,2.35+shift*.02,11.9,1500+shift*90,.05,[[2.25,.93,2,12],[6,.93,2,12],[9.3,.68,2,12],[12.6,.68,2,12]]);
        chips(g,g.l,y,2.5+shift*.02,11.9,1100+shift*90,.05,[[2.5,.34,2,12],[5.5,.95,2,5.3],[5.5,.55,2,12],[8.85,.52,2,12]]); }
      kit.material='azulejo'; for(const [u,k] of [[5.5,.55],[8.85,.52]] as const) for(const [a,b] of [[4.92,5.9],[8.1,9.2],[11.32,11.85]]) if(u>6 || a>5) g.block(u-k,u+k,y+a,y+b,0,.03); g.block(8.33,9.37,y+2.35,y+3.24,0,.03); g.block(2.16,2.84,y+4.92,y+5.9,0,.03); g.block(2.16,2.84,y+8.1,y+9.2,0,.03);
      for(const t of [5.9,9.2]) for(const [u,k] of [[5.5,.66],[8.85,.63]] as const) railed(kit,g,u-k,u+k,y+t,.35,detail,{slab:'limeCream'});
      kit.material='brick'; for(const u of [4.7,6.1]) g.slab(u-.05,u+.25,y+2.3,y+4.95,-.02,.16); kit.material='limeCream'; g.slab(4,7.1,y+4.95,y+5.13,-.02,1.75); kit.material='iron'; for(const u of [4.1,7]) g.slab(u-.02,u+.02,y+2.3,y+4.95,1.64,1.68);
      kit.material='limeAsh'; g.slab(4.2,7.6,y-.4,y+2.3,0,1.3); for(let k=0;k<12;k++) g.slab(7.6+k*.32,7.92+k*.32,y-.5,y+2.3-(k+1)*.18,0,1.3);
      kit.material='white'; poly(kit,g,[[4.2,y-.4],[11.5,y-.4],[11.5,y+.55],[7.6,y+2.75],[4.2,y+2.75]],1.3,1.48); g.slab(11.95,12.35,y-.3,y+1.3,0,.28); kit.material='limeAsh'; g.slab(12.05,12.3,y-.3,y+1.25,1.42,3);
      kit.material='iron'; poly(kit,g,[[7.6,y+3.1],[11.2,y+1.08],[11.2,y+1.13],[7.6,y+3.15]],.1,.14); g.slab(12.16,12.2,y+1.12,y+1.17,.28,1.42); g.slab(12.16,12.2,y+.08,y+.13,.28,1.42); if(detail<2) for(let d=.3;d<1.42;d+=detail ? .37 : .14) g.slab(12.165,12.195,y+.1,y+1.15,d-.012,d+.012);
      for(const t of [5.9,9.2]) { railed(kit,f,.35,7.9,y+t,1.15,detail,{slab:'limeCream'}); for(const u of [9.3,12.6]) railed(kit,f,u-.78,u+.78,y+t,.35,detail,{slab:'limeCream'}); }
      kit.material='limeCream'; f.slab(-.2,15.3,y+12,y+12.4,-.1,1.05);
    }})],
  // 1833, nº 49. White, three storeys, flat stone surrounds under straight hoods, quoins, a rail to the middle window.
  [1113858292,front({length:12.8,floors:[4.35,4.05,4.4],
    rows:[[2.9,6.1,9.55].map(u=>w(u,.5,1.4,3.5,G21)),[w(2.9,.5,5.55,7.55,G21),within(6.1,.5,4.7,7.6,G21),w(9.55,.5,5.55,7.55,G21)],[2.9,6.1,9.55].map(u=>w(u,.5,9.6,11.35,G21))],
    look:{wall:'white',band:'limeCream',wide:.2,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeCream',y+4.3,y+4.5,.07); line(kit,f,'limeCream',y+8.2,y+8.38,.07); line(kit,f,'limeCream',y+12.3,y+12.55,.18); line(kit,f,'limeCream',y+12.55,y+12.8,.4); kit.material='tile'; f.slab(-.02,12.82,y+12.8,y+12.93,-.35,0.52);
      kit.material='limeButter'; for(const u of [0,12.3]) f.block(u,u+.5,y,y+12.3,0,.06);
      if(detail<2) { kit.material='limeTan'; for(const t of [3.72,7.8,11.57]) caps(f,[2.9,6.1,9.55],.82,y+t,.14); caps(f,[2.9,9.55],.78,y+5.22,.14); caps(f,[2.9,6.1,9.55],.78,y+9.28,.14); caps(f,[2.9,6.1,9.55],.78,y+1.08,.14); }
    }})],
  // 3866, nº 51–53. Beige over rough stone: a gateway, three narrow barred lights, a wide loggia and a wide light over a ledge for flowers.
  [2071938637,front({length:8.6,floors:[3.85,3.55,3],
    rows:[[shop(1.9,1.65,.05,2.65,{frame:'white'}),...[5.55,6.25,6.95].map(u=>w(u,.14,1.55,2.65,{grille:'bars'}))],
      [w(1.9,1.68,4,5.9,{grid:[3,1]}),roll(6.3,.52,4.7,5.95,.45,G21)],[w(1.9,1.15,7.95,9.25,{grid:[4,1]}),roll(6.3,.52,8,9.3,.3,G21)]],
    look:{wall:'limeWarm',low:'limeCream',band:'white',wide:.16,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeWarm'; f.block(0,8.6,y+2.75,y+3.85,0,.02); kit.material='limeCream'; f.slab(-.02,8.62,y+3.78,y+3.95,-.02,.16);
      kit.material='shutter'; f.block(.27,3.53,y+.05,y+1.45,.01,.06); f.block(.27,3.53,y+1.72,y+1.78,.01,.06); rails(f,.3,3.5,y+1.4,y+1.78,.03,detail,.12); rails(f,.3,3.5,y+4,y+4.85,.05,detail,.12);
      kit.material='limeTan'; f.slab(-.02,3.85,y+7.5,y+7.78,-.02,.45); if(detail<2) for(const u of [.3,.65,3.2,3.55]) f.slab(u-.1,u+.1,y+7.05,y+7.5,0,.35);
      if(!detail) { kit.material='limeOld'; for(let r=0;r<9;r++) for(let u=(r%2)*.3+3.75;u<8.4;u+=.62) if(u>7.15 || u+.5<5.35 || r<4) f.block(u,u+.5,y+.1+r*.3,y+.34+r*.3,0,.03); }
      line(kit,f,'limeCream',y+10.15,y+10.4,.3);
    }})],
  // 3865, nº 55. A frame of white concrete round blue-grey mosaic; balconies with pebbled panels, a tall light to the stairs, a door set in patterned tiles.
  [325218193,front({length:8.6,floors:[3.45,3.55,3.95],
    rows:[[roll(1.3,.85,1.2,2.5,.97),roll(4,.85,1.2,2.5,.97),glazed(7.35,.42,2.1,'timberPale')],
      [roll(1.3,.85,3.65,5.85,.5),roll(4,.8,3.5,5.85,.2)],[roll(1.3,.85,7.2,9.35,.5),roll(4,.8,7.05,9.35,.6)]],
    look:{wall:'limeGrey',band:'white',wide:.08,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='white'; for(const [a,b] of [[0,.16],[5.55,5.8],[8.35,8.6]]) f.block(a,b,y+3.3,y+10.6,0,.12); kit.material='limeAsh'; f.block(5.8,8.35,y+3.65,y+10.4,0,.04);
      kit.material='azulejo'; for(const [a,b] of [[6.35,6.88],[7.82,8.35]]) f.block(a,b,y+.05,y+3.4,0,.05); f.block(6.88,7.82,y+2.2,y+3.4,0,.05); if(!detail) { kit.material='limeTan'; for(let t=.25;t<3.3;t+=.3) for(const u of [6.5,6.75,7.1,7.4,7.7,7.98,8.22]) if(t>2.3 || u<6.9 || u>7.8) f.block(u-.07,u+.07,y+t-.07,y+t+.07,.05,.065); }
      kit.material='glass'; f.block(7.05,7.5,y+4.2,y+9.4,.04,.07); if(detail<2) { kit.material='white'; for(let t=4.2;t<9.4;t+=.52) f.block(7.05,7.5,y+t-.02,y+t+.02,.07,.1); f.block(7.26,7.29,y+4.2,y+9.4,.07,.1); }
      for(const t of [3.5,7.05]) { kit.material='white'; f.slab(.05,5.75,y+t-.2,y+t,-.02,1); kit.material='limeIce'; f.slab(.05,2.95,y+t,y+t+1.02,.9,1); f.slab(.05,.13,y+t,y+t+1.02,0,.95); kit.material='iron'; rails(f,2.95,5.7,y+t,y+t+.95,.94,detail,.13); f.slab(5.67,5.7,y+t+.9,y+t+.95,0,.94); if(!detail) for(let s=.12;s<.9;s+=.14) f.slab(5.67,5.7,y+t,y+t+.9,s-.012,s+.012); }
      kit.material='white'; f.slab(0,8.6,y+10.55,y+10.9,-.1,.95); kit.material='tile'; f.slab(-.02,8.62,y+10.9,y+11.03,-.35,1.04);
    }})],
  // 4812, nº 57. Worn white, three axes, a bowed iron balcony, a red door, a stone dormer with a gable and a band of tiles under the eaves.
  [1351172924,front({length:6,floors:[4.1,5.2],
    rows:[[roll(.95,.45,1.65,3.3,.97),roll(2.95,.48,1.65,3.3,.97),boards(5,.5,3.5,'brickRed',{fanlight:true})],[w(.95,.45,5.35,7.2,G23),out(2.95,.48,4.45,7.25,1.5,4.4,G23),w(5,.45,5.35,7.2,G23)]],
    look:{wall:'limeOld',band:'limeTan',wide:.17,frame:'white'},
    draw:({kit,f,y,detail})=>{
      if(detail<2) { kit.material='limeTan'; caps(f,[.95,2.95,5],.66,y+7.4,.1); caps(f,[.95,2.95],.66,y+3.5,.1); caps(f,[.95,5],.62,y+5.08,.12); for(const u of [1.9,4]) f.slab(u-.1,u+.1,y+3.95,y+4.28,0,.45); }
      kit.material='azulejo'; f.block(0,6,y+8.3,y+8.62,0,.03); line(kit,f,'limeTan',y+8.15,y+8.28,.06); line(kit,f,'limeTan',y+8.7,y+8.95,.16); line(kit,f,'limeTan',y+8.95,y+9.25,.34);
      kit.material='limeTan'; f.slab(1.75,4.15,y+8.1,y+10.55,-2.2,.1); gable(kit,f,1.7,4.2,y+10.5,.75,2.3,'limeTan','limeCream'); f.slab(2.1,3.8,y+7.9,y+8.05,0,.3);
      kit.material='white'; f.block(2.45,3.45,y+8.1,y+10.1,.1,.13); kit.material='glass'; for(const u of [2.72,3.18]) f.block(u-.19,u+.19,y+8.25,y+9.55,.13,.15); f.block(2.53,3.37,y+9.66,y+10.02,.13,.15); kit.material='iron'; rails(f,2.35,3.55,y+8.06,y+8.9,.26,detail,.11);
    }})],
  // 4124, nº 59. Mosaic in cream and black; two balconies faced with blue and white tiles, a grey door, boxed eaves.
  [291847896,front({length:6.4,floors:[3.25,3.6,4.05],
    rows:[[glazed(.85,.45,2.55,'slate'),roll(3.2,.94,1.25,2.6,.97),roll(5.1,.7,1.25,2.6,.8)],[roll(1.3,.68,4.45,5.75,.5,G21),roll(2.55,.36,3.55,5.7,.15),roll(4.65,1.13,4.45,5.75,.92,{grid:[3,1]})],[roll(1.6,1.1,7.2,8.95,.95,{grid:[3,1]}),roll(4.65,1.13,7.2,8.95,.95,{grid:[3,1]})]],
    look:{wall:'limeCream',band:'limeCream',wide:.08,frame:'white'},
    draw:({kit,f,y,detail})=>{
      for(const t of [3.45,7.05]) { kit.material='limeCream'; f.slab(.05,6.35,y+t-.2,y+t,-.02,1); kit.material='white'; f.slab(1.1,5.5,y+t,y+t+1,.9,1); if(detail<2) { kit.material='azulejo'; for(let r=0;r<7;r++) for(let k=0;k<22;k++) if((r+k)%2) f.block(1.1+k*.2,1.3+k*.2,y+t+r*.143,y+t+(r+1)*.143,1,1.012); }
        kit.material='ironWhite'; for(const [a,b] of [[.1,1.1],[5.5,6.3]]) rails(f,a,b,y+t,y+t+1,.95,detail,.13); for(const u of [.1,6.27]) { f.slab(u,u+.03,y+t+.95,y+t+1,0,.95); if(!detail) for(let s=.1;s<.9;s+=.14) f.slab(u,u+.03,y+t,y+t+.95,s-.012,s+.012); } }
      if(!detail) { kit.material='dark'; chips(f,6.4,y,.05,9.7,1500,.042,[[.85,.45,0,2.55],[3.2,.94,1.25,2.6],[5.1,.7,1.25,2.6],[3.2,3.2,3.2,3.5],[3,2.9,3.55,5.8],[3.2,3.2,6.8,7.1],[3.2,2.75,7.15,9]]); }
      kit.material='limeCream'; f.slab(0,6.4,y+9.75,y+10.05,-.1,1.05); f.slab(0,6.4,y+10.05,y+10.75,-.1,.5); kit.material='tile'; f.slab(-.02,6.42,y+10.75,y+10.88,-.35,0.6);
    }})],
  // 3472, nº 61. Pale grey tiles, three axes, two balconies of stone on brackets in the middle, a blue door.
  [1432058410,street({length:9.5,floors:[3.6,4.1,4],
    rows:[[glazed(1.1,.48,2.7,'azulejo'),w(3.8,.46,1.35,2.75,G21),roll(6.55,.5,1.35,2.75,.97)],[roll(1.1,.5,4.7,6.15,.97),roll(3.8,.52,4,6.25,.7,G21),roll(6.55,.5,4.7,6.2,.8,G21)],[roll(1.1,.5,8.35,9.8,.75,G21),roll(3.8,.52,8,9.9,.5,G21),roll(6.55,.5,8.4,9.85,.75,G21)]],
    look:{wall:'limeAsh',band:'limeCream',wide:.13,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,9.5,0,.95,.05); kit.material='limeTan'; for(let k=0;k<20;k++) f.block(k%2 ? 8.7 : 8.55,9.5,y+.95+k*.51,y+1.42+k*.51,0,.06);
      for(const [t,iron] of [[3.95,'shutter'],[7.95,'iron']] as const) { railed(kit,f,2.45,5.15,y+t,.75,detail,{slab:'limeTan',iron}); if(detail<2) { kit.material='limeTan'; for(const u of [3.05,4.5]) { f.slab(u-.13,u+.13,y+t-.5,y+t-.16,0,.55); f.slab(u-.13,u+.13,y+t-.75,y+t-.5,0,.3); } } }
      if(!detail) { kit.material='limeSmoke'; chips(f,9.5,y,1,10.9,900,.035,[[1.1,.5,0,10],[3.8,.55,1.2,10],[6.55,.52,1.2,10]]); }
      line(kit,f,'limeTan',y+10.95,y+11.2,.1); line(kit,f,'limeTan',y+11.2,y+11.65,.36); kit.material='tile'; f.slab(-.02,9.52,y+11.65,y+11.78,-.35,0.48);
    }})],
  // 4456, nº 63. White, two storeys on three axes under a band of tiles and a moulded cornice.
  [46155675,front({length:7.9,floors:[3.65,4.1],
    rows:[[w(1.4,.46,1.3,2.9,G23),w(3.95,.46,1.3,2.9,G23),boards(6.4,.5,2.95,'timberWorn',{fanlight:true})],[w(1.4,.46,4.75,6.75,G23),within(3.95,.48,4.05,6.75,G23),w(6.4,.46,4.75,6.75,G23)]],
    look:{wall:'white',band:'limeCream',wide:.17,frame:'timberWorn'},
    draw:({kit,f,y})=>{ line(kit,f,'limeCream',y+3.5,y+3.65,.05); kit.material='azulejo'; f.block(0,7.9,y+7,y+7.25,0,.025); line(kit,f,'limeCream',y+7.3,y+7.5,.14); line(kit,f,'limeCream',y+7.5,y+7.75,.34); }})],
  // 3988, nº 65. Yellow: a balcony in the middle, a green door, a low attic with a tall gabled dormer over the middle axis.
  [1199964701,front({length:9.4,floors:[4.15,3.25,2.55],
    rows:[[roll(.85,.5,1.6,3.35,.65,{...G21,frame:'shutter'}),roll(4.1,.5,1.6,3.4,.65,{...G21,frame:'shutter'}),boards(7.45,.56,3.45,'shutter',{fanlight:true})],[roll(.85,.5,5.3,7.15,.7),out(4.1,.52,4.6,7.2,2.75,5.1,G21),roll(7.45,.5,5.4,7.2,.65)],[roll(.85,.45,8.6,9.4,.6),roll(7.45,.48,8.6,9.4,.6)]],
    look:{wall:'limeHoney',band:'limeCream',wide:.15,frame:'white'},
    draw:({kit,f,y,detail})=>{
      for(const t of [4.02,7.85]) line(kit,f,'limeTan',y+t,y+t+.2,.07); if(detail<2) { kit.material='limeCream'; caps(f,[.85,4.1,7.45],.75,y+7.35,.13); caps(f,[.85,4.1],.72,y+3.52,.12); caps(f,[.85,7.45],.75,y+5.02,.13); caps(f,[.85,4.1],.75,y+1.3,.13); for(const u of [3.1,4.75]) f.slab(u-.1,u+.1,y+4.1,y+4.42,0,.5); }
      kit.material='limeHoney'; f.slab(2.75,5.45,y+8.05,y+11.35,-3,.06); kit.material='limeTan'; for(const u of [2.68,5.25]) { f.block(u,u+.27,y+8.05,y+11.3,.06,.12); crest(f,u+.13,y+7.5,.16,.14); } gable(kit,f,2.65,5.55,y+11.3,1.4,3.1,'limeHoney','limeCream');
      frame(kit,f,4.1,.5,y+8.9,y+10.9,'limeCream',.16); kit.material='white'; f.block(3.6,4.6,y+8.95,y+10.9,.1,.13); kit.material='glass'; for(const u of [3.86,4.34]) f.block(u-.19,u+.19,y+9.05,y+10.75,.13,.15); kit.material='iron'; rails(f,3.55,4.65,y+8.95,y+9.35,.19,detail,.11); kit.material='limeCream'; f.slab(3.35,4.85,y+8.65,y+8.8,0,.24);
      line(kit,f,'limeCream',y+9.7,y+9.95,.2);
    }})],
  // 2496, nº 67–69. The corner: balconies of grey concrete wrapped round the cut corner on two floors, a shop in the stone foot, a strip of glass to the stairs.
  [1124770674,front({length:11.9,floors:[4.95,3.3,3.8],
    rows:[[boards(.85,.47,2.35,'ironWhite',{fanlight:true}),roll(3.85,.6,2.4,3.85,.97),roll(6.8,.58,2.4,3.85,.97),roll(9.95,.72,1.3,3.6,.97)],[roll(3.85,.6,5.85,7.35,.75,G21),roll(6.8,.58,5.8,7.25,.97),roll(10,.55,5.1,7.1,.97)],[roll(3.85,.6,9.1,10.6,.97),roll(6.8,.58,9,10.4,.97),roll(10,.55,8.45,10.2,.5)]],
    more:{1:[[d(1.1,.55,4.1,{y0:2,glazed:true,colour:'ironWhite'})],[roll(1.3,.55,.1,2.15,.9)],[roll(1.3,.55,.2,2.1,.9)]],
      2:[[roll(.95,.62,2.4,4,.97),w(5.8,.8,3.6,4.25,{grid:[3,1],grille:'bars'})],[roll(.75,.5,.15,2.1,.8),roll(4.1,.55,1,2.35,.75,G21),roll(7,.55,1,2.4,.6)],[roll(.75,.5,.2,2,.8),roll(4.1,.55,.8,2.1,.97),roll(7,.55,.85,2.3,.97)]]},
    look:{wall:'limeButter',band:'limeTan',wide:.09,frame:'white'},
    draw:({kit,f,side,y,detail})=>{
      kit.material='glass'; f.block(.62,1.08,y+3.9,y+10.8,.02,.05); kit.material='limeTan'; for(const [a,b] of [[.05,.35],[1.45,2]]) f.block(a,b,y+3.3,y+11.6,0,.12); if(detail<2) for(let t=3.9;t<10.9;t+=.46) f.block(.6,1.1,y+t-.02,y+t+.02,.05,.08); f.slab(-.02,2.15,y+3.05,y+3.25,-.02,.5); for(const u of [.1,1.45]) f.block(u,u+.25,y,y+3.05,0,.1);
      const b=side(1), c=side(2); kit.material='limeSand'; f.block(8.05,11.9,y,y+1.2,0,.05); f.block(8.05,9.1,y+1.2,y+4.5,0,.05); f.block(10.8,11.9,y+1.2,y+4.5,0,.05);
      for(const t of [4.95,8.25]) {
        // One balcony over the three faces: a slab, a beam with gaps, an iron rail.
        for(const [s,p,q] of [[f,8.5,12.3],[b,-.4,b.l+.4],[c,-.4,3.2]] as const) { kit.material='limeAsh'; s.slab(p,q,y+t-.3,y+t,-.02,1); s.slab(p,q,y+t+.02,y+t+.34,.86,1); if(detail<2) { kit.material='limeDark'; const n=Math.round((q-p)/.75); for(let i=0;i<n;i++) { const u=p+(q-p)*(i+.5)/n; s.slab(u-.2,u+.2,y+t+.08,y+t+.2,1,1.01); } } kit.material='timberWorn'; rails(s,p+.03,q-.03,y+t+.34,y+t+.95,.93,detail,.24); }
      }
      kit.material='limeAsh'; f.slab(8.42,8.55,y+4.65,y+5.3,-.02,1); f.slab(8.42,8.55,y+7.95,y+8.6,-.02,1);
      kit.material='limeCream'; for(const s of [f,b,c]) s.slab(0,s.l,y+11.7,y+12,-.1,.5);
    }})],
  // 5397, nº 75. Beige, two storeys, one green balcony across the whole front, a green door.
  [1654086675,front({length:6.2,floors:[3.75,2.55],
    rows:[[boards(1.2,.45,3.05,'shutter',{fanlight:true}),roll(3.9,.76,1.6,3.15,.97)],[roll(1.5,.45,4.05,5.8,.97),roll(3.8,.4,4,5.8,.1),roll(4.95,.36,4,5.8,.97)]],more:{4:[[],[]]},
    look:{wall:'limeWarm',low:'limeCream',band:'limeCream',wide:.14,frame:'white'},
    draw:({kit,f,y,detail})=>{ railed(kit,f,.05,6.1,y+3.9,.85,detail,{slab:'limeCream',iron:'shutter',tall:1.05}); kit.material='shutter'; hood(kit,f,3.05,.26,y+4.45,.26,.04,.84,10); poly(kit,f,oval(3.05,y+4.45,.1,.1,8),.8,.84); f.slab(0,6.2,y+6.15,y+6.27,.3,.5); line(kit,f,'limeCream',y+5.95,y+6.25,.28); }})],
  // ---- south side -----------------------------------------------------------------------------------------------
  // 1545, nº 42–44. A pair under one roof: white below, ochre above, carved stone round every opening, two balconies over two doors. The pavement is .8 m over the floor.
  [25231142,front({length:20.1,floors:[4.5,4.2],
    rows:[[w(2.6,.55,1.75,3.55,{grid:[2,3]}),boards(5.5,.5,3.6,'timberWorn',{y0:.8,fanlight:true}),w(8.2,.55,1.75,3.55,{grid:[2,3]}),roll(12.2,.55,1.75,3.45,.97),boards(15.2,.5,3.45,'timberWorn',{y0:.6,fanlight:true}),roll(18,.55,1.75,3.45,.97)],
      [roll(2.6,.55,5.55,7.35,.9),out(5.5,.55,4.95,7.4,4.05,6.95,G23),roll(8.2,.55,5.55,7.4,.95),w(12.2,.52,5.45,7.25,G23),out(15.2,.55,4.9,7.35,13.75,16.65,G23),w(18,.52,5.45,7.25,G23)]],
    look:{wall:'limeTan',low:'limeOld',band:'limeSand',wide:.22,frame:'mosaicRed'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeSand',y+4.3,y+4.48,.08); kit.material='limeSand'; for(const u of [0,9.95,19.75]) f.block(u,u+.35,y,y+8.3,0,.07);
      // The carving is left as plain swellings: an arched crest over each opening, scrolls at the sills, brackets under the balconies.
      if(detail<2) for(const u of [2.6,5.5,8.2,12.2,15.2,18]) { const door=u===5.5 || u===15.2; crest(f,u,y+3.95,.72,.2); hood(kit,f,u,.45,y+7.72,.18,.12,.16,6); f.slab(u-.85,u+.85,y+3.86,y+3.96,0,.2); f.slab(u-.8,u+.8,y+7.62,y+7.72,0,.18); if(!door) { f.slab(u-.85,u+.85,y+1.42,y+1.56,0,.2); f.slab(u-.8,u+.8,y+5.22,y+5.35,0,.18); for(const s of [-.68,.68]) f.slab(u+s-.1,u+s+.1,y+1.18,y+1.42,0,.13); } else for(const s of [-.95,.95]) { f.slab(u+s-.14,u+s+.14,y+4.5,y+4.78,0,.5); f.slab(u+s-.14,u+s+.14,y+4.25,y+4.5,0,.28); } }
      line(kit,f,'limeSand',y+8.05,y+8.35,.12); line(kit,f,'limeSand',y+8.35,y+8.7,.34);
    }})],
  // 1118, nº 46–48. Twenty-five metres of ochre: a wing of white frames on the left, a strip of glass and a strip of pierced blocks over the two green doors.
  [1571262299,front({length:25.6,floors:[2.5,2.45,2.7,3.65],
    rows:[[...[2.2,6.1,9.6].map(u=>w(u,.7,.85,1.6,{grid:[2,1],grille:'diamond'})),boards(12.9,.46,2.45,'doorGreen',{y0:.7,glazed:true,blind:false}),boards(15.35,.52,2.45,'doorGreen',{y0:.75,glazed:true,blind:false}),...[17.9,20.7,23.6].map(u=>w(u,.7,.98,1.5,{grid:[2,1],grille:'diamond'}))],
      ...[[2.72,3.82],[5.3,6.5],[8,9.15]].map(([a,b],t)=>[...(t ? [roll(2.2,.58,a,b,.97),roll(6.15,.88,[4.95,7.65][t-1],b+.25,.97),roll(9.6,.55,a,b,.97)] : [roll(2.2,.62,2.5,3.68,.97),roll(6.1,.86,2.5,3.68,.97),roll(9.6,.6,2.5,3.68,.97)]),...A1118.map((u,i)=>roll(u,.72,a,b,t===1 && i<2 ? .35 : .97,{frame:t===1 ? 'timberDark' : 'white'}))])], // The end walls have one small light on each floor.
    more:{1:[[],...[0,1,2].map(()=>[w(6,.34,.75,1.4,G21)])],4:[[],...[0,1,2].map(()=>[w(7.4,.34,.75,1.4,G21)])]},
    look:{wall:'limeWarm',band:'white',wide:.1,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeAsh'; around(0,25.6,-.6,1.75,.03);
      kit.material='white'; for(const u of [.1,4.1,7.95,11.3]) f.block(u,u+.3,y+4.42,y+10.1,0,.14); for(const t of [4.42,7.15,9.8]) f.block(.1,11.6,y+t,y+t+.3,0,.14); f.slab(25.15,25.62,y+1.75,y+10.9,-.05,.08);
      frame(kit,f,12.9,.5,y+3.65,y+8.95,'limeTan',.14); kit.material='glass'; f.block(12.4,13.4,y+3.7,y+8.9,.05,.07); if(detail<2) { kit.material='ironWhite'; for(const u of [12.73,13.07]) f.block(u-.015,u+.015,y+3.7,y+8.9,.07,.09); for(let t=4.15;t<8.8;t+=.55) f.block(12.4,13.4,y+t-.015,y+t+.015,.07,.09); }
      frame(kit,f,15.25,.66,y+3.25,y+9.1,'limeTan',.1); kit.material='limeDark'; f.block(14.59,15.91,y+3.28,y+9.07,.05,.06); kit.material='limeAsh'; if(detail<2) { const step=detail ? .44 : .22; for(let r=0;r<5.7/step;r++) for(let k=0;k<1.3/step;k++) poly(kit,f,[[14.6+(k+.02)*step,y+3.3+(r+.5)*step],[14.6+(k+.5)*step,y+3.3+(r+.02)*step],[14.6+(k+.98)*step,y+3.3+(r+.5)*step],[14.6+(k+.5)*step,y+3.3+(r+.98)*step]],.06,.1); } else f.block(14.7,15.8,y+3.4,y+8.95,.06,.1);
      kit.material='limeTan'; f.block(12.2,13.6,y+2.55,y+2.8,0,.1); f.block(14.55,16.2,y+2.55,y+2.95,0,.22); for(const u of [14.5,15.95]) f.block(u,u+.25,y+.6,y+2.6,0,.18);
      kit.material='limeCream'; f.slab(-.1,25.7,y+10.85,y+11.15,-.1,.75);
      for(const t of [4.95,7.65]) railed(kit,f,3.5,8.15,y+t,1,detail,{slab:'limeOld',iron:'ironWhite',tall:.95});
      for(const u of [2.6,6,9.4]) dormer(kit,f,u,.8,y+11.3,y+12.75,-1.3,detail,{wall:'limeWarm',peak:0,deep:2.4});
    }})],
  // 2799, nº 50–52. Yellow fields between fluted grey pilasters, windows in wine red, a balcony in each end bay, a stepped cornice under a parapet.
  [1067546447,front({length:14.6,floors:[4.5,4.1],
    rows:[[1.6,6.2,8.35,13].map(u=>w(u,.52,2.55,4.05,WINE)),
      [out(1.6,.5,5.6,7.55,.15,3.15,WINE),w(6.2,.52,5.65,7.6,WINE),w(8.35,.52,5.65,7.6,WINE),out(13,.5,5.6,7.55,11.45,14.45,WINE)]],
    more:{3:[[w(4.95,.36,1.6,3.95,{...WINE,pane:'plain'}),w(6.7,.4,1.6,3.95,WINE),w(8.85,.52,2.5,4,WINE)],[w(5,.32,.05,1.45,WINE),w(6.75,.42,.05,1.45,WINE),w(8.95,.48,.05,1.45,WINE)]]},
    look:{wall:'limeButter',band:'limeSand',wide:.2,frame:'wine'},
    draw:({kit,f,side,y,around,detail})=>{
      const g=side(3); kit.material='white'; g.slab(4.3,7.4,y+4.08,y+4.2,-.02,.75);
      kit.material='limeAsh'; g.slab(4.2,7.5,y-3.6,y+1.58,0,1.2); for(let k=0;k<8;k++) g.slab(7.5+k*.29,7.79+k*.29,y-3.6,y+1.58-(k+1)*.19,0,1.2); kit.material='limeButter'; poly(kit,g,[[4.2,y-3.6],[9.9,y-3.6],[9.9,y+.7],[7.6,y+2.3],[4.2,y+2.3]],1.2,1.36);
      kit.material='limeAsh'; for(const [a,b] of [[-3.5,-3.15],[-1.4,-1.18],[-.2,-.02]]) { f.slab(a,b,y-1.2,y+2.05,-.3,-.05); f.slab(a-.04,b+.04,y+2.05,y+2.15,-.34,-.01); } f.slab(-3.15,-1.4,y-1.2,y+.95,-.26,-.08);
      kit.material='iron'; rails(f,-3.15,-1.4,y+1,y+2,-.17,detail,.15); rails(f,-1.18,-.2,y+.95,y+2,-.17,detail,.14); f.slab(-1.18,-.2,y-.4,y+.95,-.19,-.15);
      // nº 50–52: two gates under a small terrace, then a low wall with a white rail.
      kit.material='limeAsh'; for(const [a,b,t] of [[14.68,14.95,3.2],[15.85,16.03,2.2],[16.93,17.2,3.2]]) f.slab(a,b,y-1.2,y+t,-.35,-.05); f.slab(14.65,17.25,y+3.2,y+3.5,-3.4,-.03); kit.material='iron'; for(const [a,b] of [[14.95,15.85],[16.03,16.93]]) { rails(f,a,b,y+.7,y+1.95,-.2,detail,.14); f.slab(a,b,y-.5,y+.7,-.22,-.18); } rails(f,14.7,17.2,y+3.5,y+4.25,-.12,detail,.5);
      kit.material='limeSand'; f.slab(17.25,19.6,y-1.2,y+1.3,-.3,-.05); kit.material='ironWhite'; rails(f,17.25,19.6,y+1.3,y+1.95,-.17,detail,.16);
      kit.material='limeAsh'; around(0,14.6,-.6,1.5,.06); for(const [a,b] of [[0,.3],[3.15,4.75],[9.75,11.35],[14.3,14.6]]) f.block(a,b,y+1.5,y+8.3,0,.1);
      if(!detail) { kit.material='limeSmoke'; for(const a of [3.75,10.05]) for(let k=0;k<5;k++) f.block(a+k*.2,a+.05+k*.2,y+1.7,y+8,.1,.13); }
      kit.material='iron'; if(detail<2) for(const u of [6.2,8.35]) rails(f,u-.5,u+.5,y+5.66,y+6.2,.04,detail,.14);
      kit.material='glass'; for(const u of [6.2,8.35]) f.block(u-.45,u+.45,y+.95,y+1.28,.06,.08);
      kit.material='limeAsh'; for(const u of [1.65,12.95]) f.slab(u-1.55,u+1.55,y+5.45,y+6,-.02,.85); kit.material='limeButter'; for(const u of [1.65,12.95]) { f.slab(u-1.45,u+1.45,y+5.3,y+5.45,-.02,.8); if(detail<2) for(const k of [-1,0,1]) f.slab(u+k-.2,u+k+.2,y+4.95,y+5.3,0,.6); }
      kit.material='limeTan'; f.block(4.85,9.65,y+8.1,y+8.25,0,.14); line(kit,f,'limeSand',y+8.3,y+8.55,.2); line(kit,f,'limeSand',y+8.55,y+8.75,.42); kit.material='limeAsh'; f.slab(0,14.6,y+8.75,y+9.25,-.25,.06); f.slab(0,14.6,y+9.25,y+9.38,-.3,.16); kit.material='limeButter'; for(const u of [3.95,10.55]) f.block(u-.4,u+.4,y+8.85,y+9.15,.06,.1);
    }})],
  // 2822, nº 58. Pale green in a white frame: windows on the left, two long balconies over the rest, a deep slab for eaves.
  [1466364096,front({length:10.5,floors:[2.25,2.9,3.05,3.05],
    rows:[[6.3,9.3].map(u=>w(u,.78,.9,1.5,{grid:[4,1],grille:'bars'})),[3,6.3,9.3].map(u=>roll(u,.72,2.65,3.75,.6,{...G21,frame:'shutter'})),[w(3,.72,5.5,6.6,{grid:[3,1]}),roll(6.3,.72,5.2,7.1,.25,{grid:[3,1]}),roll(9.3,.72,5.2,7.1,.3,{grid:[3,1]})],[roll(3,.72,8.5,9.6,.4,{grid:[3,1]}),roll(6.3,.72,8.3,10.2,.4,{grid:[3,1]}),roll(9.3,.72,8.3,10.2,.5,{grid:[3,1]})]],
    more:{4:[[],[],[],[]],5:[[],[],[],[]]},
    look:{wall:'limeGreen',band:'timberWorn',wide:.1,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      kit.material='limeAsh'; around(0,10.5,-.5,1.7,.04); kit.material='white'; for(const [a,b] of [[1.2,1.55],[4.35,4.65],[10.2,10.5]]) f.block(a,b,y+1.7,y+10.8,0,.12); for(const t of [4.4,7.4]) f.block(1.2,4.65,y+t,y+t+.2,0,.1);
      for(const t of [5.15,8.2]) railed(kit,f,4.6,10.45,y+t,1.05,detail,{slab:'limeCream',tall:1.05});
      // Steps to a black door with gilt beading, a slab over it, three tall lights of the staircase above.
      const g=side(4), e=side(5); kit.material='white'; g.block(0,g.l,y-3,y+10.85,0,.03); e.block(0,e.l,y-3,y+10.85,0,.03); kit.material='limeAsh'; e.block(0,e.l,y-.5,y+1.5,.03,.05);
      kit.material='dark'; g.block(.62,1.78,y+1.05,y+3.1,.03,.09); kit.material='glass'; for(const u of [.7,1.24]) { g.block(u,u+.46,y+1.95,y+3,.09,.1); g.block(u,u+.46,y+1.2,y+1.8,.09,.1); }
      if(detail<2) { kit.material='gold'; for(const u of [.7,1.24]) for(const [a,b] of [[1.95,3],[1.2,1.8]]) { for(const v of [u,u+.43]) g.block(v,v+.03,y+a,y+b,.1,.115); for(const t of [a,b-.03]) g.block(u,u+.46,y+t,y+t+.03,.1,.115); } }
      kit.material='limeCream'; g.slab(.45,1.9,y+3.3,y+3.45,0,.55); g.slab(-.3,1.95,y+10.85,y+11.1,-.1,.8);
      for(const [a,b] of [[3.65,5.35],[5.85,7.7],[8.15,9.9]]) { frame(kit,g,1.2,.55,y+a-.06,y+b,'limeSmoke',.06); kit.material='glass'; g.block(.65,1.75,y+a,y+b,.05,.07); if(detail<2) { kit.material='timberWorn'; for(const u of [.925,1.2,1.475]) g.block(u-.015,u+.015,y+a,y+b,.07,.09); g.block(.65,1.75,y+(a+b)/2-.02,y+(a+b)/2+.02,.07,.09); } }
      kit.material='limeTan'; g.slab(.3,1.95,y-3.4,y+1.05,0,1.1); for(let k=0;k<5;k++) g.slab(.3,1.95,y-3.4,y+.87-k*.17,1.1+k*.3,1.4+k*.3); kit.material='limeAsh'; g.slab(.3,1.95,y-3.4,y+.02,2.6,3.9);
      kit.material='white'; g.slab(.1,.3,y-3.4,y+1.2,1.1,3.75); kit.material='iron'; rails(e,.1,1.3,y+.9,y+1.7,1.55,detail,.16);
      // The gate of the yard between the two houses.
      kit.material='limeCream'; for(const u of [-3.17,-2.27]) { f.slab(u,u+.28,y-1.2,y+1.62,-.35,-.07); f.slab(u-.05,u+.33,y+1.62,y+1.75,-.4,-.02); } kit.material='white'; f.slab(-1.99,-1.3,y-1.2,y+1,-.28,-.08);
      kit.material='shutter'; f.slab(-2.89,-2.27,y-.35,y+.75,-.22,-.18); rails(f,-2.89,-2.27,y+.75,y+1.5,-.2,detail,.12);
      kit.material='limeCream'; f.slab(-.1,10.6,y+10.85,y+11.2,-.1,1);
    }})],
  // 3446, nº 60–62. Off-white with orange bands, a carved brown door, one bowed rail for flowers. The pavement is 1.4 m over the floor.
  [1122261766,front({length:10.5,floors:[5.35,3.75],
    rows:[[boards(2.1,.46,4.55,'timber',{y0:1.45,fanlight:true}),w(5.1,.46,2.95,4.55,{grid:[2,2],frame:'mosaicRed'}),w(8.2,.46,2.95,4.55,{grid:[2,2],frame:'mosaicRed'})],[w(2.1,.46,6.15,7.85,{grid:[2,3],frame:'mosaicRed'}),w(5.1,.46,5.75,7.85,{grid:[2,3],frame:'mosaicRed'}),w(8.2,.46,6.15,7.85,{grid:[2,3],frame:'mosaicRed'})]],
    look:{wall:'limeOld',band:'limeCream',wide:.16,frame:'mosaicRed'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeGrey'; around(0,10.5,-.5,2.05,.04); kit.material='limePeach'; f.block(0,10.5,y+5.28,y+5.5,0,.05); for(const u of [0,10.15]) f.block(u,u+.35,y+2.05,y+8.2,0,.05);
      if(detail<2) { kit.material='limeCream'; caps(f,[2.1,5.1,8.2],.75,y+8.02,.12); caps(f,[2.1,8.2],.72,y+5.85,.12); caps(f,[2.1,5.1,8.2],.72,y+4.75,.12); caps(f,[5.1,8.2],.72,y+2.65,.12); kit.material='iron'; rails(f,4.45,5.75,y+5.6,y+6.15,.32,detail,.1); for(const u of [4.45,5.72]) f.slab(u,u+.03,y+6.1,y+6.15,0,.32); kit.material='limeCream'; f.slab(4.4,5.8,y+5.5,y+5.6,0,.36); }
      kit.material='dark'; for(const u of [5.1,8.2]) f.block(u-.45,u+.45,y+1.5,y+1.85,.04,.05);
      line(kit,f,'limeCream',y+8.3,y+8.5,.1); line(kit,f,'limeCream',y+8.5,y+8.75,.2); line(kit,f,'limeCream',y+8.75,y+9.1,.38);
    }})],
  // 3066, nº 64–66. A pink pair: both doors under one arch in the middle bay, which goes up to a gable; green tiles between the twin windows.
  [935627327,front({length:15.5,floors:[4.25,2.5],
    rows:[[...[2,4].map(u=>w(u,.46,2.5,4.15,{grid:[2,4]})),boards(6.95,.52,4.05,'timberDark',{y0:1,fanlight:true}),boards(8.6,.52,4.05,'timberWorn',{y0:1,fanlight:true}),...[11.5,13.5].map(u=>w(u,.46,2.5,4.15,{grid:[2,4]}))],[2,4,11.5,13.5].map(u=>w(u,.46,5.6,6.25,{grid:[4,2]}))],
    look:{wall:'limeRose',band:'limeSand',wide:.16,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,15.5,-.5,1.75,.04); line(kit,f,'limeCream',y+4.92,y+5.08,.08); kit.material='shutter'; for(const [a,b] of [[0,5.35],[10.15,15.5]]) f.slab(a,b,y+6.62,y+6.78,-.05,.4);
      // The middle bay stands a hand in front of the wall and two metres over the eaves.
      kit.material='limeRose'; f.slab(5.35,10.15,y+5.08,y+8.3,-3.4,.12); kit.material='white'; for(const u of [5.35,9.75]) f.block(u,u+.4,y,y+8.2,.01,.16); gable(kit,f,5.3,10.2,y+8.25,1.45,3.5,'limeRose','limeSand');
      kit.material='brickPale'; poly(kit,f,[[7.15,y+8.4],[8.35,y+8.4],[8.35,y+8.95],[8.1,y+9.1],[7.4,y+9.1],[7.15,y+8.95]],.05,.09);
      kit.material='limeSand'; f.block(6.35,9.2,y+5.35,y+7.45,.12,.16); for(const u of [6.98,8.57]) { kit.material='white'; f.block(u-.46,u+.46,y+5.6,y+7.25,.16,.19); if(detail<2) { kit.material='glass'; for(let i=0;i<4;i++) for(let j=0;j<5;j++) f.block(u-.42+i*.215,u-.235+i*.215,y+5.66+j*.315,y+5.93+j*.315,.19,.2); kit.material='iron'; rails(f,u-.46,u+.46,y+5.58,y+5.85,.24,detail,.1); } else { kit.material='glass'; f.panel(u-.4,u+.4,y+5.66,y+7.2,.2); } }
      kit.material='leaf'; f.block(7.63,7.92,y+1.6,y+4.3,.02,.06); f.block(7.63,7.92,y+5.6,y+7.3,.16,.18); for(const u of [3,12.5]) f.block(u-.16,u+.16,y+2.5,y+4.2,0,.03);
      if(detail<2) { kit.material='limeSand'; for(const [u,k,t,o] of [[7.77,1.6,4.3,.02],[3,1.65,4.35,0],[12.5,1.65,4.35,0],[7.77,1.45,7.45,.12]] as const) { hood(kit,f,u,k,y+t,.32,.16,.2+o,8); crest(f,u,y+t-.05,.2,.24+o); } for(const u of [3,12.5]) f.slab(u-1.6,u+1.6,y+2.16,y+2.32,0,.2); f.slab(6.3,9.25,y+5.25,y+5.4,0,.3); }
    }})],
  // 4225, nº 68. Olive plaster falling off: on the left a bay with an arched door, an arched window and a wavy gable, two windows with rails on the right.
  [642058395,front({length:10.5,floors:[4.8,2.55],
    rows:[[arched(1.95,.62,1.5,3.5,.6,{pane:'door',colour:'mosaicRed',blind:true,surveyedEntry:true}),w(6.1,.46,2.5,4.2,G23),w(8.6,.46,2.5,4.2,G23)],[arched(1.95,.42,5.7,6.75,.42,{...G21,frame:'white'}),w(6.1,.44,5.6,6.2,{grid:[3,1]}),w(8.6,.44,5.6,6.2,{grid:[3,1]})]],
    look:{wall:'limeWarm',band:'limeCream',wide:.18,frame:'timberWorn'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,10.5,-.5,1.75,.04); line(kit,f,'limeCream',y+4.95,y+5.12,.08); kit.material='limeCream'; for(const [a,b] of [[0,.35],[3.6,3.95],[10.2,10.5]]) f.block(a,b,y+1.75,y+7.1,0,.09);
      if(detail<2) { for(const u of [6.1,8.6]) { f.slab(u-.72,u+.72,y+4.4,y+4.52,0,.14); crest(f,u,y+4.5,.2,.12); } kit.material='limeTan'; for(const u of [6.1,8.6]) f.slab(u-.78,u+.78,y+2.2,y+2.36,0,.32); kit.material='iron'; for(const u of [6.1,8.6]) rails(f,u-.46,u+.46,y+2.5,y+2.85,.1,detail,.1); }
      kit.material='timberDark'; f.block(8.05,9.15,y,y+1.35,.04,.06); kit.material='limeCream'; f.block(7.9,9.3,y+1.4,y+1.6,.02,.1);
      // The gable: three soft waves with a row of round stones under the edge.
      kit.material='limeAsh'; poly(kit,f,[[0,y+7.1],[3.95,y+7.1],[3.95,y+7.6],[3.2,y+7.85],[2.75,y+8.5],[1.97,y+8.95],[1.2,y+8.5],[.75,y+7.85],[0,y+7.6]],-.3,.06); if(detail<2) { kit.material='wine'; for(let u=.3;u<3.8;u+=.3) poly(kit,f,oval(u,y+7.35,.09,.09,8),.06,.1); }
      kit.material='limeCream'; f.slab(3.95,10.5,y+7.1,y+7.35,-.05,.3);
    }})],
  // 3245, nº 70. Cream, a carved door on the left, windows with caps, slit lights under tiles of blue, a white gable over the middle.
  [2039054743,front({length:9.3,floors:[4.4,2.55],
    rows:[[boards(1.4,.5,4.15,'timberWorn',{y0:1.5,fanlight:true}),w(3.95,.42,2.55,4.05,{grid:[2,2],frame:'timberWorn'}),w(5.6,.42,2.55,4.05,{grid:[2,2],frame:'timberWorn'}),w(8.2,.42,2.55,4.05,{grid:[2,2],frame:'timberWorn'})],[1.4,3.95,5.6,8.2].map(u=>w(u,.4,5.2,5.75,{frame:'timberWorn'}))],
    look:{wall:'limeCream',band:'limeSand',wide:.14,frame:'timberWorn'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,9.3,-.5,1.95,.04); kit.material='white'; for(const u of [0,2.55,6.7,9.05]) f.block(u,u+.25,y+1.95,y+6.5,0,.08); line(kit,f,'limeSand',y+4.72,y+4.86,.06); kit.material='azulejo'; for(const [a,b] of [[.3,.9],[1.9,2.5],[2.9,3.5],[4.4,5.15],[6.05,6.6],[7.05,7.7],[8.65,9]]) f.block(a,b,y+5.95,y+6.15,0,.025);
      if(detail<2) { kit.material='limeSand'; for(const u of [1.4,3.95,5.6,8.2]) { f.slab(u-.62,u+.62,y+4.3,y+4.42,0,.14); if(u!==1.4) f.slab(u-.66,u+.66,y+2.27,y+2.42,0,.18); } }
      line(kit,f,'limeCream',y+6.45,y+6.65,.14); line(kit,f,'limeCream',y+6.65,y+6.95,.32);
      kit.material='white'; f.slab(2.75,6.75,y+6.9,y+7.5,-2.6,-.25); gable(kit,f,2.7,6.8,y+7.45,1.5,2.7,'white','limeAsh'); kit.material='mosaicRed'; poly(kit,f,[[4.2,y+7.4],...bow(4.75,.55,y+7.95,.45,8),[5.3,y+7.4]],.06,.1); kit.material='glass'; for(const u of [4.5,5]) f.block(u-.18,u+.18,y+7.5,y+7.98,.1,.12);
    }})],
  // 2227, nº 72. Grey patterned tiles over slabs of stone: French windows with iron rails on three floors, each axis a pale strip, a deep box of eaves.
  [1628683101,front({length:13.4,floors:[3.75,3,2.9,2.55],
    rows:[[roll(1.5,.68,1.8,3.1,.97),roll(4.6,.78,1.8,3.1,.97),d(6.15,.42,3,{y0:1,glazed:true,colour:'doorGreen'}),roll(7.5,.55,1.8,3.1,.97),roll(11.2,.72,1.8,3.1,.97)],
      ...[[3.85,5.95],[6.85,8.85],[9.7,11.55]].map(([a,b],t)=>A2227.map((u,i)=>roll(u,.62,a,b,[.15,.95,.97,.7,.8,.97,.9,.97,.97,.9,.6,.5][t*4+i],{frame:'timber'})))],
    look:{wall:'limeGrey',low:'limeSand',band:'limeCream',wide:.06,frame:'timber'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeCream'; f.block(0,13.4,y+3.3,y+3.78,0,.03); for(const u of A2227) for(const [a,b] of [[6.05,6.8],[8.95,9.65],[11.65,12]]) f.block(u-.68,u+.68,y+a,y+b,0,.025);
      kit.material='iron'; for(const t of [3.8,6.8,9.65]) for(const u of A2227) { rails(f,u-.74,u+.74,y+t,y+t+.9,.14,detail,.12); for(const k of [u-.74,u+.71]) f.slab(k,k+.03,y+t+.85,y+t+.9,0,.14); }
      if(!detail) { kit.material='limeTan'; for(const t of [1.75,2.45,3.15]) f.block(0,13.4,y+t-.01,y+t+.01,0,.012); kit.material='limeAsh'; for(let u=.35;u<13.2;u+=.3) if(A2227.every(a=>Math.abs(a-u)>.8)) for(let t=4;t<12;t+=.3) f.block(u-.03,u+.03,y+t-.03,y+t+.03,0,.006); }
      kit.material='limeCream'; f.slab(0,13.4,y+11.95,y+12.25,-.1,1.05);
    }})],
  // 4026, nº 76. Yellow with stone corners and foot: a round window in an iron cage over the door, two green lattice balconies on brackets.
  // Measured anew for ticket 1152 off two looks at the wall, the eaves and the pavement held to the laser: the old sheet had pressed the ground storey and hung the door a metre over the street.
  [657719360,front({length:10.7,floors:[2.55,3.05,3.5],
    rows:[[boards(2.8,.45,1.8,'timberDark'),w(5.85,.55,.55,1.72,G21),w(8.95,.55,.55,1.72,G21)],[w(5.85,.5,2.6,4.6,G21),w(8.95,.55,3.56,4.67,G21)],[w(2.7,.55,6.58,7.79,G21),w(5.85,.5,5.65,7.8,G21),roll(8.95,.55,6.58,7.79,.97)]],
    look:{wall:'limeHoney',band:'limeTan',wide:.15,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,2.2,-2,.05,.05); around(3.4,10.7,-2,.05,.05); for(const [a,b] of [[0,.55],[10.25,10.7]]) f.block(a,b,y+.05,y+8.5,0,.07);
      poly(kit,f,oval(2.72,y+4.2,.56,.56,16),0,.06); kit.material='glass'; poly(kit,f,oval(2.72,y+4.2,.42,.42,16),.06,.08); kit.material='iron'; if(detail<2) for(const k of [-.5,-.17,.17,.5]) { f.block(2.72+k-.015,2.72+k+.015,y+3.55,y+4.85,.14,.17); f.block(2.07,3.37,y+4.2+k-.015,y+4.2+k+.015,.14,.17); }
      for(const t of [2.55,5.6]) { railed(kit,f,4.3,7.35,y+t,.9,detail,{slab:'limeTan',iron:'shutter'}); lattice(kit,f,4.35,7.3,y+t+.08,y+t+.6,.84,detail); kit.material='shutter'; f.slab(4.35,7.3,y+t+.6,y+t+.64,.82,.86); if(detail<2) { kit.material='limeTan'; for(const u of [4.8,5.25,6.4,6.85]) { f.slab(u-.1,u+.1,y+t-.42,y+t-.16,0,.65); f.slab(u-.1,u+.1,y+t-.68,y+t-.42,0,.35); } } }
      line(kit,f,'limeCream',y+8.5,y+8.75,.12); line(kit,f,'limeCream',y+8.75,y+9.1,.38);
    }})],
]);

export const almeida549Seeds=[...fronts.keys()];
/** Storeys where the snapshot has another count and no laser. */
const storeys:Record<number,number>={1571262299:4,1466364096:4,1067546447:2,657719360:3,935627327:2,2039054743:2,1122261766:2,1673988538:1,570684770:1,1209720349:1,1669988171:1,1541231689:1};
/** Sheds in the yards behind: the floor was set on the street side of the slope, three to five metres over their own yard. [floor, slopes of the roof by the laser] */
const yards:Record<number,{floor:number;slopes:[number,number,number][];eaves:number;ridge:number}>={
  // 5153
  1848509284:{floor:92.4,slopes:[[0.1767,0.05,95.66]],eaves:94.62,ridge:95.71},
  // 6924
  13760130:{floor:92.37,slopes:[[0,0,94.82]],eaves:94.82,ridge:94.82},
  // 4052
  460313686:{floor:82.7,slopes:[[0,0,85.3]],eaves:85.3,ridge:85.3},
  // 8417
  712295297:{floor:86.39,slopes:[[0,0,88.29]],eaves:88.29,ridge:88.29},
  // 6005
  860128670:{floor:90.48,slopes:[[0.0322,-0.2677,95.78]],eaves:94.073,ridge:96.795},
  // 7625
  860421463:{floor:88.561,slopes:[[0.0641,-0.3125,92.06]],eaves:90.461,ridge:92.06},
  // 6080
  1755513840:{floor:86.11,slopes:[[-0.3468,-0.0903,88.15],[0.3675,0.07,91.61]],eaves:88.15,ridge:88.467},
};
export const almeida549House=(h:House):House=>{
  const low=yards[h.seed]; if(low && !h.front && !h.lidar) return {...h,floor:low.floor,floors:1,lidar:{eaves:low.eaves,ridge:low.ridge,compound:{slopes:low.slopes,groups:[low.slopes.map((_,i)=>i)]}}};
  // 4225: the storeys are measured to the cornice on the front, .35 m under the eaves of the laser.
  if(h.seed===642058395 && !h.front && h.lidar) return {...h,lidar:{...h.lidar,openingEaves:h.floor+7.35}};
  return storeys[h.seed] && !h.front && !h.lidar ? {...h,floors:storeys[h.seed]} : h;
};
/** Fronts that go up past the eaves, or have a slab of their own for eaves. */
const browed=new Set([1783175971,1067546447,18735325,325218193,291847896,1571262299,1466364096,1628683101]);
export const almeida549=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  const own={...dress(h,look,fronts.get(h.seed)),seam:undefined,parapet:undefined,measuredStoreys:true};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
