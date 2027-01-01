import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import * as THREE from 'three';
import { dress, type Front } from './castro479.ts';
import { seated } from './bandeiraFeet.ts';
import { boards, d, w } from './flores483.ts';
import { glazed, line, out, within, type Wall } from './saragoca510.ts';
import { railed } from './figueiraFoz538.ts';
import { arched, balusters, bow, crest, door3, dormer, front, G21, G23, gravel, hip, hood, oval, poly, rails, shop } from './bandeira540.ts';

// Avenida Sá da Bandeira, the upper half: nº 98–119 on the south side, nº 5–83 on the north, 2026.
// Fronts off the Street View of June and September 2026 (nº 45, the office tower: 2014), each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/avenida-sa-da-bandeira/facades-544.md. Metres along the front from its left end, heights over the floor of the house.

/** A window drawn on a wall that stands over the last storey: an attic, a tower. */
export const light=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,by:number,detail:number,{frame='white',rise=0,band='limeSand',bars=1}:{frame?:string;rise?:number;band?:string;bars?:number}={})=>{
  const shape=(k:number,low:number)=>rise ? [[u-k,low],...bow(u,k,y1,rise*k/half).slice(),[u+k,low]] as const : [[u-k,low],[u-k,y1+k-half],[u+k,y1+k-half],[u+k,low]] as const;
  kit.material=band; poly(kit,f,shape(half+.16,y0-.1),by-.02,by+.05); kit.material=frame; poly(kit,f,shape(half,y0),by,by+.07); kit.material='glass'; poly(kit,f,shape(half-.07,y0+.07),by,by+.09);
  if(detail<1) { kit.material=frame; for(let i=1;i<=bars;i++) { const at=u-half+2*half*i/(bars+1); f.block(at-.025,at+.025,y0,y1,by,by+.12); } f.block(u-half,u+half,y0+(y1-y0)*.68,y0+(y1-y0)*.68+.05,by,by+.12); }
};
/** A house whose roof is given in parts: the drawing goes with the part on the street. */
const street=(plot:Parameters<typeof front>[0]):Front=>({...front(plot),parts:'front'});
/** Lintel and sill of stone standing out a little. */
export const caps=(f:Wall,us:readonly number[],half:number,at:number,by=.16,tall=.13)=>{ for(const u of us) f.block(u-half,u+half,at,at+tall,0,by); };

const C325=[8.3,12.2,23.9,27.9], R2744=[2,5.3,8.9,12.1], R3000=[1.05,3.85,6.8,9.3], R1770=[2.5,5.4,8.2,11,14.3], R2037=[1.3,3.2,5.3,7.4,9.3,11.2,13.1];
const F1824=[1.5,3.3,5.2,7,8.85,10.7,12.5,14.25], Y1824=[5.3,7.9,10.65,13.35,16.2,19,21.75,24.5];

const fronts=new Map<number,Front>([
  // 2295, nº 98–102. The grey half of the pair with nº 94–96: oval lights in the attic, a round gable with a shield, a frieze of tiles.
  [353272931,front({length:11.7,floors:[5,3.9,2.3],
    rows:[[...[1.85,4.4,6.95].map(u=>w(u,.48,2.55,4.3,G23)),boards(9.5,.52,4.3,'timber',{fanlight:true})],
      [w(1.85,.48,6,7.65,G23),out(4.4,.48,5.1,7.7,3.5,8.1,G23),w(6.95,.48,5.1,7.7,G23),w(9.5,.48,6,7.65,G23)],[]],
    look:{wall:'blue',band:'limeCream',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='slate'; around(0,11.7,-1,1.6,.04); kit.material='limeCream'; for(const u of [1.85,4.4,6.95]) f.block(u-.65,u+.65,y+.95,y+1.6,.04,.07); kit.material='dark'; for(const u of [1.85,4.4,6.95]) f.block(u-.48,u+.48,y+1.08,y+1.45,.07,.09);
      kit.material='limeCream'; for(const u of [.25,8.2,11.3]) f.block(u,u+.35,y+1.6,y+8.7,0,.09);
      for(const [a,b] of [[.7,3],[3.4,8],[8.65,11.1]]) { kit.material='limeGrey'; f.block(a,b,y+8.15,y+8.55,0,.04); if(!detail) { kit.material='limeDark'; for(let u=a+.16;u<b-.1;u+=.3) poly(kit,f,[[u-.1,y+8.35],[u,y+8.25],[u+.1,y+8.35],[u,y+8.45]],.04,.05); } } line(kit,f,'limeCream',y+8.7,y+8.95,.2); line(kit,f,'limeCream',y+8.95,y+9.12,.35);
      kit.material='limeCream'; f.slab(0,11.7,y+10.85,y+11.15,-.3,.14); for(const u of [2.95,8.1]) f.block(u,u+.32,y+9.12,y+12,0,.1);
      kit.material='blue'; f.slab(0,11.7,y+10,y+10.9,-.3,.01); f.slab(3.1,8.3,y+11.15,y+11.8,-.35,.03); poly(kit,f,[[4.5,y+11.15],[4.5,y+12],...bow(5.8,1.25,y+12,1.1),[7.1,y+12],[7.1,y+11.15]],-.35,.05); for(const u of [1.85,9.5]) poly(kit,f,bow(u,.55,y+11.1,.4),-.3,.05);
      kit.material='limeCream'; for(const [a,b] of [[3,4.5],[7.1,8.45]]) f.slab(a,b,y+11.8,y+11.98,-.4,.14); hood(kit,f,5.8,1.15,y+12,1,.17,.13);
      kit.material='limeHoney'; poly(kit,f,oval(5.8,y+12.05,.4,.5),.04,.09); if(detail<2) for(const q of [-1,1]) for(const [v,w] of [[.5,-.34],[.68,-.16],[.82,.06]]) poly(kit,f,oval(5.8+q*v,y+12.05+w,.12,.07,6),.04,.08); kit.material='blue'; poly(kit,f,oval(5.8,y+12.05,.32,.42),.08,.12);
      for(const u of [1.85,4.4,6.95,9.5]) { kit.material='limeTan'; poly(kit,f,oval(u,y+9.98,.44,.66),0,.12); if(detail<2) { crest(f,u,y+10.58,.22,.16); f.slab(u-.6,u+.6,y+9.25,y+9.45,0,.16); } kit.material='glass'; poly(kit,f,oval(u,y+9.98,.27,.47),.1,.14); }
      if(detail<2) { kit.material='limeCream'; caps(f,[1.85,4.4,6.95,9.5],.68,y+7.95); caps(f,[1.85,4.4,6.95],.68,y+4.62); for(const u of [3.8,7.8]) f.slab(u-.12,u+.12,y+4.75,y+5.05,0,.55); }
    }})],
  // 325, nº 104. A bank of pink plaster and stone: a tower of three storeys, a low wing with arched lights, a gabled bay with a wide bowed window. The names are left out.
  [484510057,street({length:30,floors:[4.2,4.1,4.2],
    rows:[[shop(1.8,.36,1.1,3.55),glazed(3.25,.44,3.55,'dark'),glazed(4.75,.36,3.55,'dark'),shop(8.65,1.35,1.2,3.5),shop(11.75,1.35,1.2,3.5),shop(14.9,.55,1.2,3.5),shop(17.95,1.9,1.2,3.6),shop(20.95,.48,1.2,3.5),shop(24.35,1.3,1.2,3.5),boards(27.6,1.55,2.5,'dark')],
      [arched(3.1,.8,5.45,6.75,.78,{grid:[3,2]}),...C325.map(u=>arched(u,.68,4.4,5.65,.66,{grid:[3,2]})),w(14.9,.55,4.4,6.5,{grid:[4,2]}),arched(17.95,1.85,4.4,6.35,.45,{grid:[8,3]}),w(20.95,.48,4.4,6.5,{grid:[4,2]})].sort((p,q)=>p.u-q.u),
      [w(2.03,.23,9.2,10.45,{grid:[1,2]}),arched(3.15,.45,8.4,10.6,.42,{grid:[2,3]}),w(4.27,.23,9.2,10.45,{grid:[1,2]})]],
    look:{wall:'limeRose',band:'limeCream',wide:.2,frame:'limeDark'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeCream'; around(0,30,-1,1.1,.07);
      for(const [a,b] of [[0,.55],[.95,1.4],[2.25,2.75],[3.75,4.3],[5.15,5.55],[5.8,6.4],[6.9,7.25],[10.05,10.35],[13.15,13.55],[13.75,14.25],[15.5,16],[19.9,20.4],[21.55,22.15],[22.5,23],[25.7,26],[29.2,29.55]]) f.block(a,b,y+1.1,y+3.9,0,.12);
      for(const [a,b] of [[.55,5.8],[6.7,13.6],[22.4,30]]) f.block(a,b,y+3.9,y+4.2,0,.2); kit.material='glass'; f.panel(26.1,29.1,y+2.75,y+3.5,.03); kit.material='slate'; f.block(.55,5.6,y+4.45,y+5.2,0,.14); f.block(16.05,20.1,y+3.65,y+4.35,0,.14);
      kit.material='limeCream'; for(const u of [6.1,13.75,21.6,29.5]) f.block(u,u+.5,y+4.2,y+8.3,0,.1); for(const [a,b] of [[15.5,16],[19.9,20.4]]) f.block(a,b,y+3.9,y+6.4,0,.12);
      hood(kit,f,17.95,2,y+6.4,.65,.3,.16); for(const u of [3.1,...C325]) f.slab(u-.12,u+.12,y+(u===3.1 ? 7.45 : 6.25),y+(u===3.1 ? 7.85 : 6.6),0,.14);
      for(const [a,b] of [[6.1,13.75],[22.1,30]]) f.block(a,b,y+7,y+7.18,0,.06); for(const [a,b] of [[6.1,14.2],[21.7,30]]) { f.slab(a,b,y+8.2,y+8.42,-.3,.16); }
      // The gable over the wide bay.
      kit.material='limeRose'; poly(kit,f,[[14,y+8.2],[21.9,y+8.2],[21.9,y+8.35],[17.95,y+9.2],[14,y+8.35]],-.5,.04);
      kit.material='limeCream'; for(const [p,q] of [[13.8,17.95],[22.1,17.95]]) for(const [k,o] of [[0,.18],[-.45,.08]]) { const a=[p,y+8.3+k] as const,b=[q,y+9.2+k] as const; poly(kit,f,p<q ? [a,b,[b[0],b[1]+.17],[a[0],a[1]+.17]] : [b,a,[a[0],a[1]+.17],[b[0],b[1]+.17]],k ? 0 : -.5,o); }
      f.slab(16.8,19.1,y+9,y+9.45,-.5,.12); f.slab(16.65,19.25,y+9.45,y+9.65,-.55,.22);
      // The tower goes up another storey, with its triple light and three flagpoles.
      kit.material='limeCream'; for(const u of [0,5.7]) f.block(u,u+.5,y+4.2,y+12.3,0,.09); f.block(0,6.2,y+8.05,y+8.25,0,.12); f.slab(-.02,6.25,y+12.3,y+12.55,-.3,.2); f.slab(-.02,6.25,y+12.55,y+12.72,-.3,.32);
      kit.material='azulejo'; f.block(1.1,5.1,y+11.75,y+12.15,0,.05);
      kit.material='iron'; if(detail<2) for(const u of [2,3.1,4.2]) f.slab(u-.03,u+.03,y+8.4,y+12.9,.2,.26);
    }})],
  // 4507. One worn yellow bay with quoins, a window over a wide boarded opening.
  [1738431212,front({length:5.2,floors:[4.9,4],
    rows:[[boards(3,1.12,3.5,'timber')],[w(3.05,.52,5.8,7.45,G23)]],
    look:{wall:'limeOld',band:'limeTan',wide:.18,frame:'timberWorn'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; line(kit,f,'limeTan',y+4.8,y+4.98,.07); around(.4,5.2,-1,1,.04); f.slab(0,5.2,y+8.6,y+8.95,-.1,.22);
      for(let t=.9,i=0;t<8.5;t+=.48,i++) if(!detail || i%2===0) f.block(.05,i%2 ? .5 : .75,y+t,y+t+.42,0,.05);
      for(let t=1,i=0;t<3.6;t+=.45,i++) for(const s of [-1,1]) f.block(3+s*(1.3+(i%2)*.06)-.2,3+s*(1.3+(i%2)*.06)+.2,y+t,y+t+.4,0,.07); f.block(1.5,4.5,y+3.65,y+4,0,.07); f.block(2.35,3.75,y+7.72,y+7.86,0,.14);
    }})],
  // 3147, nº 106, once the municipal police: three glazed bays between rusticated piers, a wrought balcony, a balustrade with a solid middle.
  [1378608836,front({length:11,floors:[5.15,4.15],
    rows:[[w(2.3,1.15,1.75,4,{grid:[6,5]}),w(5.4,1.15,1.75,4,{grid:[6,5]}),w(8.45,.98,1.75,4,{grid:[5,5]})],
      [w(2.25,.5,6.05,7.75,G23),out(4.7,.5,5.35,7.75,3.6,7.95,G23),w(6.6,.5,5.35,7.75,G23),w(8.9,.5,6.05,7.75,G23)]],
    more:{1:[[w(1.9,.45,1.9,3.2,G23),d(6,.5,2.6,{colour:'dark',blind:true})],[2.6,7].map(u=>w(u,.48,.9,2.6,G23))],3:[[4.4,7.6,10.9].map(u=>w(u,.45,1.9,3.2,G23)),[4.4,7.6,10.9].map(u=>w(u,.48,.9,2.6,G23))]},
    look:{wall:'panelPale',band:'limeTan',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,11,-1,1.6,.05); kit.material='limeSmoke'; f.block(0,11,y+4.15,y+5.1,0,.06); line(kit,f,'limeTan',y+5.08,y+5.28,.14);
      kit.material='limeTan'; for(const [a,b] of [[.1,1],[3.6,4.1],[6.7,7.3],[9.55,10.4]]) for(let t=1.3,i=0;t<4;t+=.45,i++) f.block(a-(i%2)*.04,b+(i%2)*.04,y+t,y+t+.41,0,.14);
      for(const u of [.15,10.2]) f.block(u,u+.5,y+5.3,y+9,0,.08); f.slab(0,11,y+8.95,y+9.15,-.3,.2); f.slab(0,11,y+9.15,y+9.35,-.1,.4);
      balusters(f,.5,3.15,y+9.35,0,detail,.62,.24); balusters(f,8.1,10.6,y+9.35,0,detail,.62,.24); f.slab(3.1,8.15,y+9.35,y+10.1,-.15,.12); f.slab(3,8.25,y+10.1,y+10.25,-.2,.2); for(const u of [0,10.6]) f.slab(u,u+.4,y+9.35,y+10.05,-.2,.2);
      f.block(4,7.3,y+7.95,y+8.1,0,.14); if(detail<2) { caps(f,[2.25,8.9],.7,y+7.95); caps(f,[2.25,8.9],.7,y+5.82); crest(f,5.65,y+8.25,.25,.1); }
    }})],
  // 6427. The white booth at the gate: an oval light over the door, a pagoda of two steep tiled roofs with a finial.
  // By the laser it stands 4.2 m before the outline of the plot, flush with nº 108; the outline is the low wing behind it.
  [97884677,front({length:4.9,floors:[4.6],rows:[[]],
    look:{wall:'limeAsh',band:'limeAsh',wide:.03,frame:'dark'},
    draw:({kit,f,y,detail})=>{
      const a=-.38, b=3.15, o=4.2, m=(a+b)/2;
      kit.material='limeAsh'; f.slab(a,b,y-1.5,y+5.3,-.3,o); f.slab(a,b,y+5.2,y+5.4,-.3,o+.08);
      kit.material='slate'; f.slab(a,1.45,y-1.5,y+.55,o-.1,o+.03); f.slab(2.4,b,y-1.5,y+.55,o-.1,o+.03);
      kit.material='dark'; f.slab(1.5,2.35,y-.6,y+2.45,o-.1,o+.03); kit.material='glass'; f.slab(1.6,2.25,y+.1,y+2.35,o,o+.05);
      kit.material='limeTan'; poly(kit,f,oval(1.3,y+4.75,.44,.4),o-.02,o+.08); kit.material='glass'; poly(kit,f,oval(1.3,y+4.75,.3,.26),o+.04,o+.1);
      // Two tiers of tiles, the lower one broad and hollow up to the neck, the upper one steep: neck 7 m over the floor by the laser.
      const c=o-2.25, tier=(hu:number,hd:number,nu:number,nd:number,y0:number,steps:readonly (readonly [number,number])[])=>steps.slice(1).forEach(([k,up],i)=>{
        const ring=([k,up]:readonly [number,number])=>{ const u=hu+(nu-hu)*k, d=hd+(nd-hd)*k; return ([[m-u,c-d],[m+u,c-d],[m+u,c+d],[m-u,c+d]] as const).map(([v,w])=>{ const [x,z]=f.point(v,w); return new THREE.Vector3(x,y0+up,z); }); };
        kit.loft(ring(steps[i]),ring([k,up]),[i===0,i===steps.length-2]);
      });
      kit.material='tile'; tier(2.12,2.6,1.02,1.3,y+5.4,detail>1 ? [[0,0],[1,1.5]] : [[0,0],[.5,.32],[.8,.8],[1,1.5]]);
      kit.material='render'; f.slab(m-.98,m+.98,y+6.85,y+7.1,c-1.26,c+1.26);
      kit.material='tile'; tier(1.24,1.52,.05,.05,y+7.05,detail>1 ? [[0,0],[1,2.45]] : [[0,0],[.42,.6],[.76,1.45],[1,2.45]]);
      kit.material='limeTan'; f.slab(m-.05,m+.05,y+9.45,y+10.1,c-.05,c+.05); f.slab(m-.12,m+.12,y+9.62,y+9.8,c-.12,c+.12);
    }})],
  // 3553, nº 108. Pink, two axes and a third between pilasters under a round-headed attic; arches below, tiles under the eaves.
  [1090653671,front({length:10.1,floors:[4.8,3.45,4.45],
    rows:[[...[1.45,4.75].map(u=>arched(u,.5,2.05,3.5,.5,G23)),door3(8,.5,3.5,.5,'wine')],
      [1.45,4.75,8.1].map(u=>w(u,.5,5.8,7.5,G23)),[1.45,4.75,8.1].map(u=>w(u,.5,9.2,10.9,G23))],
    look:{wall:'limeRose',band:'limeCream',wide:.22,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,10.1,-1,1.75,.05); kit.material='limeCream'; for(const u of [1.45,4.75,8]) hood(kit,f,u,.66,y+3.5,.64,.22,.14);
      line(kit,f,'limeCream',y+4.7,y+4.92,.12); line(kit,f,'limeCream',y+8.1,y+8.3,.1); kit.material='limeCream'; for(const u of [0,6.6,9.65]) f.block(u,u+.42,y+4.92,y+12.6,0,.08);
      kit.material='azulejo'; f.block(.45,6.55,y+11.6,y+12,0,.04); kit.material='limeCream'; f.slab(0,10.1,y+12.4,y+12.65,-.1,.15); f.slab(0,10.1,y+12.65,y+12.9,-.1,.35);
      if(detail<2) { caps(f,[1.45,4.75],.8,y+7.85,.2,.2); caps(f,[1.45,4.75,8.1],.75,y+5.45,.14); caps(f,[1.45,4.75,8.1],.75,y+8.85,.14); }
      kit.material='limeRose'; poly(kit,f,[[6.75,y+12.7],[6.75,y+14.9],...bow(8.05,1.3,y+14.9,.4),[9.35,y+14.9],[9.35,y+12.7]],-2.6,.04); kit.material='limeCream'; hood(kit,f,8.05,1.25,y+14.88,.38,.1,.12);
      light(kit,f,8.05,.45,y+12.95,y+13.9,.04,detail,{rise:.42,band:'limeCream',frame:'white'});
    }})],
  // 4009. Cream, bands of tiles, a bowed iron balcony in the middle, two broad flat dormers.
  [2025942872,front({length:9.1,floors:[4.6,3.6,3.95],
    rows:[[boards(1.5,.5,3.7,'wine',{fanlight:true}),w(4.6,.5,2,3.75,G23),shop(6.1,.5,1.95,3.3),glazed(7.75,.55,3.3,'dark')],
      [w(1.5,.46,5.55,7.15,G23),out(4.6,.46,4.65,7.15,3.4,5.65,G23),w(7.7,.46,5.55,7.15,G23)],[1.5,4.6,7.7].map(u=>within(u,.44,8.65,10.45,G23))],
    look:{wall:'limeFaint',band:'limeSand',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeGrey'; around(0,9.1,-1,1.65,.05); kit.material='azulejo'; around(.4,8.7,4.72,5.05,.04); f.block(.4,8.7,y+11.15,y+11.55,0,.04);
      line(kit,f,'limeSand',y+4.3,y+4.5,.1); line(kit,f,'limeSand',y+10.95,y+11.1,.07); kit.material='limeSand'; for(const u of [0,8.75]) f.block(u,u+.35,y+1.65,y+11.6,0,.08); f.slab(0,9.1,y+11.75,y+12,-.1,.18); f.slab(0,9.1,y+12,y+12.2,-.1,.4);
      if(detail<2) for(const u of [1.5,4.6,7.7]) for(const t of [7.35,10.68]) { f.block(u-.68,u+.68,y+t,y+t+.13,0,.16); f.block(u-.14,u+.14,y+t-.12,y+t+.2,0,.18); }
      for(const [a,b] of [[.6,2.9],[6.2,8.6]]) { kit.material='limeSand'; f.slab(a,b,y+12.15,y+13.25,-3,-.1); f.slab(a-.12,b+.12,y+13.25,y+13.38,-3,.1); light(kit,f,(a+b)/2,.72,y+12.4,y+13.05,-.1,detail,{bars:2}); }
    }})],
  // 4113, nº 110. Peeling pinkish plaster, arches at both ends of the top storey over bowed rails, three doors, two gabled dormers.
  [705471544,front({length:8.8,floors:[4.8,3.5,4.2],
    rows:[[boards(1.45,.5,3.95,'wine',{fanlight:true}),glazed(4.3,.52,3.95,'wine'),d(7.15,.52,3.95,{glazed:true,colour:'wine'})],
      [1.45,4.3,7.1].map(u=>within(u,.42,5.45,7.4,G23)),[arched(1.45,.4,8.4,10.45,.32,G23),w(4.3,.42,9.1,11,G23),arched(7.1,.48,8.4,10.7,.42,G23)]],
    look:{wall:'stoneAncaOld',low:'limeOld',band:'limeTan',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,8.8,-1,1.7,.05); line(kit,f,'limeTan',y+4.72,y+4.9,.1); line(kit,f,'limeTan',y+8.12,y+8.28,.08); kit.material='limeTan'; for(const u of [0,8.45]) f.block(u,u+.35,y+1.7,y+12.2,0,.07);
      f.slab(0,8.8,y+12.2,y+12.4,-.1,.18); f.slab(0,8.8,y+12.4,y+12.65,-.1,.4); for(const u of [1.45,7.1]) { f.slab(u-.82,u+.82,y+8.25,y+8.4,0,.34); f.slab(u-.6,u+.6,y+8.25,y+8.4,.3,.5); }
      kit.material='iron'; for(const u of [1.45,7.1]) { rails(f,u-.6,u+.6,y+8.4,y+9.25,.46,detail,.13); for(const s of [-1,1]) { f.slab(u+s*.72-.13,u+s*.72+.13,y+9.2,y+9.25,.28,.44); f.slab(u+s*.8-.015,u+s*.8+.015,y+8.4,y+9.25,0,.3); } }
      if(detail<2) { kit.material='limeTan'; caps(f,[1.45,4.3,7.1],.7,y+7.72); for(const u of [1.45,7.15]) hood(kit,f,u,.6,y+4.12,.2,.12,.14,4); }
      for(const u of [1.6,7.1]) dormer(kit,f,u,.58,y+12.75,y+13.7,-.4,detail,{wall:'stoneAncaOld',tile:'limeSand',peak:.5});
    }})],
  // 2744, nº 114. Cream, carved heads over every window, one balcony along the whole top storey and a shorter one under it, a deep frieze.
  [1959686817,front({length:13.6,floors:[4.8,3.75,5.35],
    rows:[[boards(2,.5,4.1,'timberDark',{fanlight:true}),shop(5.3,.5,1.65,4.1),shop(8.9,.5,1.65,4.1),glazed(12.1,.5,4.1,'dark')],
      [w(2,.46,6.05,7.75,G23),out(5.3,.46,5.35,7.75,3.6,10.15,G23),w(8.9,.46,5.35,7.75,G23),w(12.1,.46,6.05,7.75,G23)],
      R2744.map((u,i)=>i ? w(u,.46,9.35,11.35,G23) : out(u,.46,9.35,11.35,.4,13.3,G23))],
    look:{wall:'limeCream',band:'limeTan',wide:.2,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,13.6,-1,1.3,.05); line(kit,f,'limeTan',y+4.62,y+4.78,.1); for(const u of [0,13.2]) f.block(u,u+.4,y+1.3,y+12.2,0,.07);
      line(kit,f,'limeTan',y+12.2,y+12.35,.08); line(kit,f,'limeTan',y+12.65,y+12.95,.12); if(!detail) for(let u=.25;u<13.4;u+=.42) f.block(u,u+.2,y+12.4,y+12.65,0,.09); line(kit,f,'limeTan',y+12.95,y+13.3,.3);
      kit.material='limeTan'; if(detail<2) { for(const [t,us] of [[5.35,[4,6.9,9.8]],[9.35,[.9,3.6,7.1,10.5,12.9]]] as const) for(const u of us) { f.slab(u-.13,u+.13,y+t-.4,y+t,0,.62); f.slab(u-.11,u+.11,y+t-.75,y+t-.4,0,.32); }
        for(const u of R2744) for(const t of [7.98,11.58]) { hood(kit,f,u,.56,y+t-.1,.2,.14,.16,4); crest(f,u,y+t+.18,.24,.12); } for(const u of R2744) f.block(u-.7,u+.7,y+4.3,y+4.45,0,.14); }
    }})],
  // 3000, nº 116–119. The pink corner: a gable with two lights over the middle axes, one long bowed balcony, a round-headed gable on the cut corner.
  [2014895330,front({length:11.4,floors:[5.84,4.56,4.66],
    rows:[[w(1.05,.52,3.24,4.99,G23),boards(3.85,.62,4.99,'timberDark',{fanlight:true}),w(6.8,.52,3.24,4.99,G23),w(9.3,.52,3.24,4.99,G23)],
      [w(1.05,.52,6.9,8.7,G23),...[3.85,6.8].map(u=>within(u,.52,6.16,8.7,G23)),w(9.3,.52,6.9,8.7,G23)],
      [w(1.05,.52,10.61,12.31,G23),out(3.85,.52,10.4,12.31,2.6,9,G23),w(6.8,.52,10.4,12.31,G23),w(9.3,.52,10.61,12.31,G23)]],
    more:{6:[[w(1.65,.6,3.14,5.15,G23)],[w(1.65,.55,1,2.71,G23)],[w(1.65,.55,0,2,{...G23,balcony:'iron',rail:[-1.25,1.25]})]]},
    look:{wall:'rose',band:'limeCream',wide:.2,frame:'white'},
    draw:({kit,f,side,y,around,detail})=>{
      const g=side(6); kit.material='limeTan'; around(0,11.4,-1,.75,.05); kit.material='limeCream'; for(const [u,k] of [[1.05,.62],[6.8,.62],[9.3,.58]]) f.block(u-k,u+k,y+1,y+2.1,0,.05); kit.material='dark'; for(const [u,k] of [[1.05,.46],[6.8,.46],[9.3,.42]]) f.block(u-k,u+k,y+1.15,y+1.95,.05,.07);
      for(const q of [f,g]) { line(kit,q,'limeCream',y+5.68,y+5.87,.1); line(kit,q,'limeCream',y+9.92,y+10.05,.05); kit.material='tile'; }
      kit.material='limeCream'; for(const u of [.02,11.05]) f.block(u,u+.32,y+.75,y+14.69,0,.06); if(detail<2) { caps(f,R3000,.76,y+8.95,.18); caps(f,[1.05,9.3],.76,y+6.58,.16); caps(f,R3000,.76,y+12.55,.18); caps(f,[1.05,9.3],.76,y+10.3,.16); caps(f,[1.05,6.8,9.3],.76,y+2.93,.16); for(const u of [3,5.3,8.5]) { f.slab(u-.14,u+.14,y+9.98,y+10.37,0,.6); f.slab(u-.12,u+.12,y+9.6,y+9.98,0,.3); } }
      kit.material='rose'; f.slab(2.3,8.2,y+14.69,y+16.39,-3,.04); poly(kit,f,[[2.3,y+16.39],[8.2,y+16.39],[5.25,y+17.4]],-3,.04); kit.material='tile'; poly(kit,f,[[2.1,y+16.34],[5.25,y+17.4],[5.25,y+17.58],[2.1,y+16.52]],-3,.22); poly(kit,f,[[5.25,y+17.4],[8.4,y+16.34],[8.4,y+16.52],[5.25,y+17.58]],-3,.22);
      for(const u of [3.85,6.8]) { light(kit,f,u,.5,y+13.58,y+15.28,.04,detail,{band:'limeCream',rise:.14}); kit.material='iron'; if(detail<2) rails(f,u-.5,u+.5,y+13.58,y+14.32,.2,detail); }
      // The cut corner ends in a small round-headed gable.
      kit.material='rose'; poly(kit,g,[[.35,y+14.69],[.35,y+16.07],...bow(g.l/2,g.l/2-.35,y+16.07,.75),[g.l-.35,y+16.07],[g.l-.35,y+14.69]],-1.4,.05); kit.material='limeCream'; hood(kit,g,g.l/2,g.l/2-.4,y+16.07,.72,.14,.14); light(kit,g,g.l/2,.45,y+13.56,y+15.22,.05,detail,{band:'limeCream',rise:.3});
      railed(kit,g,.5,g.l-.5,y+13.54,.75,detail); if(detail<2) { kit.material='limeTan'; for(const u of [.8,g.l-.8]) { g.slab(u-.12,u+.12,y+12.98,y+13.28,0,.5); g.slab(u-.1,u+.1,y+12.72,y+12.98,0,.25); } }
      kit.material='limeTan'; g.slab(.2,g.l-.2,y+10.16,y+10.4,-.02,.85); g.slab(.55,g.l-.55,y+9.76,y+10.16,0,.55);
    }})],
  // 1770, nº 83. Pinkish over a stone foot with five grilles, two rows of low-arched windows, a parapet.
  [1433147829,street({length:16.9,floors:[2.65,4.3,4.25],
    rows:[[],R1770.map(u=>arched(u,.58,3.6,5.5,.2,G23)),R1770.map(u=>arched(u,.52,7.4,8.95,.2,G23))],
    look:{wall:'limeRose',band:'limeAsh',wide:.2,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeOld'; f.block(0,16.9,y-1,y+2.45,0,.08); line(kit,f,'limeAsh',y+2.45,y+2.65,.18); kit.material='dark'; for(const u of R1770) f.block(u-.62,u+.62,y+1.3,y+2.05,.08,.1);
      if(!detail) { kit.material='limeGrey'; for(const u of R1770) for(let k=-.5;k<.55;k+=.2) f.block(u+k-.015,u+k+.015,y+1.3,y+2.05,.1,.12); }
      line(kit,f,'limeAsh',y+5.95,y+6.05,.06); line(kit,f,'limeAsh',y+7.12,y+7.24,.07); line(kit,f,'limeAsh',y+10.05,y+10.2,.08); kit.material='limeAsh'; for(const u of [0,16.45]) f.block(u,u+.45,y+2.65,y+10.9,0,.08);
      f.slab(0,16.9,y+10.75,y+11,-.1,.25); f.slab(0,16.9,y+11,y+11.25,-.1,.5); f.slab(0,16.9,y+11.25,y+11.9,-.25,.02); f.slab(0,16.9,y+11.9,y+12.02,-.3,.1); for(const u of [0,3.3,6.55,9.6,12.5,16.4]) f.slab(u,u+.5,y+11.25,y+12.08,-.3,.12);
      if(detail<2) { caps(f,R1770,.88,y+3.25,.2,.15); caps(f,R1770,.85,y+7.08,.2,.15); }
    }})],
  // 2162, nº 75–81. White, dark red frames, an iron balcony to the three middle windows, five openings with louvred lights below.
  [1329660723,front({length:14.7,floors:[5.1,4.9],
    rows:[[shop(1.65,.8,.6,3.05),shop(4.5,.6,.65,3.05),glazed(7,.6,3.85,'timberWorn'),shop(9.55,.6,1,3.05),glazed(12.35,.85,3.05,'limeGrey')],
      [w(1.9,.5,6.25,7.95,G21),out(4.5,.52,5.5,8,3.1,10.8,G21),w(7,.52,5.5,8,G21),w(9.55,.52,5.5,8,G21),w(12.6,.5,6.25,7.95,G21)]],
    look:{wall:'white',band:'limeOld',wide:.17,frame:'wine'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeOld'; around(0,14.7,-1,.6,.04); kit.material='limeGrey'; for(const [u,k] of [[1.65,.8],[4.5,.6],[9.55,.6],[12.35,.85]]) { f.block(u-k,u+k,y+3.15,y+3.95,0,.04); if(!detail) { kit.material='limeDark'; for(let t=3.22;t<3.9;t+=.11) f.block(u-k,u+k,y+t,y+t+.03,.04,.07); kit.material='limeGrey'; } }
      kit.material='limeOld'; for(const [u,k] of [[1.65,.8],[4.5,.6],[7,.6],[9.55,.6],[12.35,.85]]) { f.block(u-k-.17,u+k+.17,y+3.97,y+4.17,0,.08); for(const s of [-1,1]) f.block(u+s*(k+.085)-.085,u+s*(k+.085)+.085,y+3.05,y+3.97,0,.05); }
      line(kit,f,'white',y+8.85,y+8.95,.06); line(kit,f,'white',y+9.35,y+9.6,.2); line(kit,f,'white',y+9.6,y+9.85,.45); kit.material='limeOld'; f.block(13.9,14.2,y+.6,y+9.3,0,.05);
      if(detail<2) { for(const u of [3.7,5.75,8.25,10.2]) f.slab(u-.13,u+.13,y+5.05,y+5.45,0,.6); for(const u of [1.9,4.5,7,9.55,12.6]) { f.block(u-.6,u+.6,y+8.2,y+8.32,0,.1); for(const s of [-.78,.78]) f.block(u+s-.09,u+s+.09,y+7.7,y+8.15,0,.05); } caps(f,[1.9,12.6],.75,y+5.95,.12); }
    }})],
  // 4250, nº 71. Olive yellow, a short rail to the left window, two shop openings and a green door, a parapet with two dormers behind.
  [1877440001,front({length:7.9,floors:[3.9,5.3],
    rows:[[shop(1.45,.48,0,2.75),shop(3.95,.52,0,2.75),boards(6.45,.65,2.75,'shutter')],
      [out(1.4,.5,4.05,6.75,.8,2,G23),w(3.9,.5,5,6.75,G23),w(6.4,.5,5,6.75,G23)]],
    look:{wall:'sand',band:'limeSand',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,7.9,-1,.05,.05); line(kit,f,'limeSand',y+3.7,y+3.9,.09); line(kit,f,'limeSand',y+8.1,y+8.25,.07); for(const u of [.05,7.5]) f.block(u,u+.35,y+3.9,y+8.7,0,.07);
      f.slab(0,7.9,y+8.65,y+8.9,-.1,.2); f.slab(0,7.9,y+8.9,y+9.12,-.1,.42); kit.material='sand'; f.slab(0,7.9,y+9.12,y+10.05,-.25,-.02); kit.material='limeSand'; f.slab(0,7.9,y+10.05,y+10.2,-.3,.08);
      if(detail<2) for(const u of [1.4,3.9,6.4]) { f.block(u-.72,u+.72,y+6.95,y+7.07,0,.12); crest(f,u,y+7,.2,.1); } if(detail<2) caps(f,[3.9,6.4],.74,y+4.7,.12);
      for(const u of [1.8,6.1]) dormer(kit,f,u,.62,y+9.8,y+10.75,-.7,detail,{wall:'limeSand',peak:.5});
    }})],
  // 3967, nº 69. Bright blue on a stone foot, ears to the frames, a door with a rail on the right, three peaked dormers.
  [742133898,front({length:7.4,floors:[4.2,5.1],
    rows:[[w(1.65,.5,1.55,3.25,G23),boards(4.2,.62,3.3,'wine',{fanlight:true}),w(6.4,.5,1.55,3.25,G23)],
      [w(1.6,.5,5.45,7.05,G23),w(4,.5,5.45,7.05,G23),within(6.4,.5,4.55,7.05,G23)]],
    look:{wall:'cobalt',band:'limeOld',wide:.2,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeAsh'; around(0,7.4,-1,1.05,.06); line(kit,f,'limeOld',y+4.2,y+4.4,.1); line(kit,f,'limeOld',y+8.2,y+8.35,.07); kit.material='limeOld'; for(const u of [0,7.05]) f.block(u,u+.35,y+1.05,y+8.75,0,.07);
      f.slab(0,7.4,y+8.7,y+8.95,-.1,.2); f.slab(0,7.4,y+8.95,y+9.25,-.1,.42); kit.material='cobalt'; f.slab(0,7.4,y+9.25,y+9.95,-.25,-.02); kit.material='limeOld'; f.slab(0,7.4,y+9.95,y+10.1,-.3,.08);
      if(detail<2) { for(const u of [1.6,4,6.4]) { f.block(u-.75,u+.75,y+7.25,y+7.38,0,.13); crest(f,u,y+7.05,.16,.12); } caps(f,[1.6,4],.76,y+5.16,.12); caps(f,[1.65,4.2,6.4],.76,y+3.5,.12); caps(f,[1.65,6.4],.76,y+1.25,.12); }
      for(const u of [1.35,3.7,6.05]) dormer(kit,f,u,.75,y+9.8,y+10.45,-.6,detail,{wall:'limeAsh',peak:.75});
    }})],
  // 4340, nº 65–67. Grey over white, a balcony to the middle door, a low attic with three lights over the cornice.
  [1826940394,front({length:7.6,floors:[3.6,6.2],
    rows:[[boards(1.1,.6,2.95,'limeDark',{fanlight:true}),shop(3.6,.5,.2,2.9),glazed(5.9,.55,2.9,'dark')],
      [w(1.2,.55,4.75,6.55,G23),out(3.55,.45,3.75,6.25,2.65,5.2,G23),w(5.95,.5,4.75,6.4,G23)]],
    look:{wall:'limeSmoke',low:'white',band:'limeOld',wide:.15,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeOld',y+3.4,y+3.58,.1); line(kit,f,'limeOld',y+8.05,y+8.3,.25); kit.material='limeOld'; for(const u of [0,7.3]) f.block(u,u+.3,y+3.6,y+8.05,0,.06); f.slab(0,7.6,y+9.6,y+9.8,-.1,.28); for(const u of [1.15,3.6,6]) light(kit,f,u,.46,y+8.5,y+9.28,0,detail,{band:'limeOld'});
      if(detail<2) { for(const u of [1.2,3.55,5.95]) { f.block(u-.75,u+.75,y+6.68,y+6.8,0,.18); crest(f,u,y+6.7,.18,.12); } caps(f,[1.2,5.95],.76,y+4.5,.13); caps(f,[1.15,3.6,6],.65,y+9.38,.16,.08); for(const u of [2.95,4.9]) f.slab(u-.1,u+.1,y+3.45,y+3.7,0,.5); }
    }})],
  // 4402, nº 63. Red of the 1930s: a white bay of two storeys on moulded brackets, white bands under the paired windows, twin doors, a parapet.
  [751300676,front({length:7,floors:[3.75,4.1,3.95],
    rows:[[boards(.84,.31,2.75,'brickRed',{fanlight:true}),boards(1.7,.31,2.75,'brickRed',{fanlight:true}),w(3.3,.42,1.3,2.85,{grid:[2,2]}),w(5.55,.55,1.3,2.85,{grid:[3,2]})],
      [w(3.3,.42,4.9,6.4,{grid:[2,2]}),w(5.55,.55,4.9,6.4,{grid:[3,2]})],[w(3.3,.42,8.35,9.85,{grid:[2,2]}),w(5.55,.55,8.35,9.85,{grid:[3,2]})]],
    look:{wall:'coral',band:'white',wide:.1,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeOld'; around(0,7,-1.6,0,.05); kit.material='white'; around(2.75,7,-1.6,.7,.04); f.block(2.3,7,y+3.6,y+3.8,0,.12); for(const t of [4.55,8.12]) f.slab(2.7,6.65,y+t,y+t+.24,0,.2); f.slab(2.8,6.7,y+10.15,y+10.32,0,.16);
      f.block(1.16,1.38,y-1.3,y+2.85,0,.1); f.block(2.02,2.2,y-1.3,y+2.95,0,.08);
      for(const y0 of [3.6,7.15]) { // the bay: brackets in steps, a carved apron, three arched lights
        kit.material='white'; for(const [k,o] of [[.5,.35],[.25,.6],[0,.8]] as const) f.slab(.15+k,2.35-k,y+y0+(k===.5 ? 0 : k===.25 ? .16 : .32),y+y0+(k===.5 ? .16 : k===.25 ? .32 : .5),-.02,o);
        f.slab(.15,2.35,y+y0+.5,y+y0+1.35,-.02,.8); f.slab(.05,2.45,y+y0+1.35,y+y0+1.5,-.02,.9); f.slab(.3,2.2,y+y0+1.5,y+y0+3.05,-.02,.62);
        kit.material='limeOld'; if(detail<2) { f.slab(.55,1.95,y+y0+.72,y+y0+1.18,.79,.84); }
        for(const [u,k] of [[.55,.14],[1.25,.36],[1.95,.14]]) { kit.material='limeOld'; poly(kit,f,[[u-k-.05,y+y0+1.55],...bow(u,k+.05,y+y0+2.55,k*.8+.05),[u+k+.05,y+y0+1.55]],.6,.65); kit.material='glass'; poly(kit,f,[[u-k,y+y0+1.6],...bow(u,k,y+y0+2.55,k*.8),[u+k,y+y0+1.6]],.6,.68); if(!detail && k>.3) { kit.material='white'; f.slab(u-.025,u+.025,y+y0+1.6,y+y0+2.8,.68,.72); } }
      }
      kit.material='white'; f.slab(0,7,y+10.95,y+11.15,-.1,.3); f.slab(0,7,y+11.15,y+11.5,-.1,.6); kit.material='coral'; f.slab(0,7,y+11.5,y+12,-.3,.02); f.slab(1.6,5.4,y+12,y+12.3,-.3,.02); kit.material='white'; f.slab(0,7,y+11.98,y+12.1,-.35,.1); f.slab(1.5,5.5,y+12.3,y+12.42,-.35,.1);
      if(detail<2) for(const u of [1,5.55]) f.slab(u-.2,u+.2,y+11.5,y+11.85,0,.14);
    }})],
  // 2037, nº 53. An empty house of the 1880s: seven low-arched windows, boarded shops between pilasters, a parapet with two urns.
  [1275177901,street({length:14.7,floors:[3.35,5.65],
    rows:[[boards(1.35,.62,2.3,'limeOld'),boards(4.3,1.75,2.3,'limeOld'),boards(7.35,.42,2.2,'orange'),boards(10.3,1.6,2.3,'limeOld'),boards(13.1,.7,2.3,'limeOld')],
      R2037.map((u,i)=>i===1 || i===2 || i===4 || i===5 ? within(u,.5,3.8,6.4,{...G23,rise:.2}) : arched(u,.5,4.5,6.4,.2,G23))],
    look:{wall:'limeCream',low:'limeAsh',band:'limeSand',wide:.2,frame:'timberWorn'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; for(const u of [.1,2.15,6.25,8.1,12.1,14.2]) f.block(u,u+.4,y-1,y+2.6,0,.1); f.block(0,14.7,y+2.55,y+2.85,0,.12); f.block(0,14.7,y+2.85,y+3.35,0,.05); f.slab(0,14.7,y+3.2,y+3.42,-.05,.36);
      kit.material='limeCream'; f.slab(0,14.7,y+7.3,y+8.95,-.3,.04); kit.material='limeSand'; for(const u of [0,14.3]) f.block(u,u+.4,y+3.42,y+8.4,0,.09); f.block(9.95,10.2,y+3.42,y+8.4,0,.05); line(kit,f,'limeSand',y+7.85,y+8,.07); f.slab(0,14.7,y+8.35,y+8.6,-.1,.2); f.slab(0,14.7,y+8.6,y+8.95,-.1,.45); kit.material='limeAsh'; f.slab(0,14.7,y+8.95,y+9.75,-.3,.04); f.slab(0,14.7,y+9.75,y+9.92,-.35,.16);
      for(const u of [4,10,14.2]) f.slab(u-(u>14 ? 0 : .05),u+.45,y+8.95,y+9.98,-.36,.18); if(detail<2) { for(const u of [4.2,10.2]) { f.slab(u-.1,u+.1,y+9.98,y+10.15,-.2,0); f.slab(u-.19,u+.19,y+10.15,y+10.45,-.29,.09); f.slab(u-.08,u+.08,y+10.45,y+10.7,-.18,-.02); }
        for(const u of R2037) f.slab(u-.13,u+.13,y+6.5,y+6.9,0,.14); kit.material='limeSand'; caps(f,[1.3,7.4,13.1],.75,y+4.2,.12); }
    }})],
  // 1824, nº 45. Offices of the 1970s: eight ribbons of windows in a grid of white fins, grey panels between, a porch with steps under a canopy.
  [1529678451,front({length:15.6,floors:[4.9,2.75,2.72,2.72,2.83,2.8,2.76,2.75,3.97],
    rows:[[shop(2.15,1.55,.6,3.9),shop(7.75,2.7,.9,3.9,{recess:2.4}),shop(13.05,1.65,.6,3.9)],...Y1824.map(y0=>F1824.map(u=>w(u,.78,y0,y0+1.75,G21)))],
    look:{wall:'limeAsh',low:'limeTan',band:'limeAsh',wide:0,frame:'limeGrey',roof:gravel},
    draw:({kit,f,y,detail})=>{
      kit.material='limeGrey'; f.slab(0,15.6,y+4.3,y+5.2,-.02,.75); for(const y0 of Y1824.slice(1)) f.block(.55,15.15,y+y0-.92,y+y0-.06,0,.08);
      kit.material='white'; for(const u of [.55,2.4,4.25,6.1,7.92,9.78,11.6,13.38,15.1]) f.slab(u-.07,u+.07,y+5.2,y+26.7,-.02,.42); f.slab(0,15.6,y+26.7,y+28.3,-.02,.45); for(const u of [0,15.1]) f.slab(u,u+.5,y+5.2,y+26.7,-.02,.42);
      kit.material='limeTan'; for(const u of [.15,4.05,10.75,14.9]) f.slab(u,u+.5,y-.4,y+4.3,-.02,.1); kit.material='limeAsh'; if(detail<2) for(const [t,o] of [[0,.9],[.25,.6],[.5,.3]]) f.slab(4.6,10.75,y+t-.3,y+t+.1,0,o);
    }})],
  // 1641, nº 21–27. Ochre, seven low-arched windows, two of them with balconies, a gate, four zinc dormers.
  [1339042419,front({length:15.2,floors:[4.77,6.48],
    rows:[[boards(1.1,.55,3.8,'timberPale'),arched(3,.52,2,3.8,.16,G23),arched(4.9,.52,2,3.8,.16,G23),d(7.05,.72,3.69,{rise:.2,colour:'dark',blind:true}),arched(9.6,.52,2,3.8,.16,G23),arched(11.7,.5,2,3.8,.16,G23),boards(13.65,.52,3.9,'wine',{fanlight:true})],
      [1.1,3,4.9,7.3,9.65,11.7,13.7].map((u,i)=>i===2 || i===4 ? out(u,.52,5.15,8.17,u-.98,u+.98,{...G23,rise:.16}) : arched(u,.52,5.9,8.17,.16,G23))],
    look:{wall:'ochre',band:'limeSand',wide:.17,frame:'wine'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeGrey'; around(0,15.2,-1,1.1,.05); line(kit,f,'ochre',y+4.5,y+4.66,.06); line(kit,f,'limeTan',y+9.63,y+9.82,.09); line(kit,f,'ochre',y+10.55,y+10.82,.2); line(kit,f,'ochre',y+10.82,y+11.09,.42); kit.material='limeSand'; f.block(14.8,15.2,y+1.1,y+10.49,0,.06);
      if(detail<2) { caps(f,[1.1,3,7.3,11.7,13.7],.76,y+5.59,.13); caps(f,[3,4.9,9.6,11.7],.76,y+1.72,.13); }
      for(const u of [1.75,5.2,8.6,12.4]) dormer(kit,f,u,.55,y+11.3,y+12.27,-.6,detail,{wall:'lead',frame:'limeGrey',tile:'lead',peak:0});
    }})],
  // 3557, nº 17–19. Grey and burnt out, a balcony to the door on the right, the shop boarded up, two gabled dormers.
  [921333939,front({length:7.8,floors:[3.27,5.35],
    rows:[[boards(1.7,.45,2.42,'dark')],
      [...[1.15,3.3].map(u=>within(u,.44,4.33,6.55,G23)),out(5.8,.52,3.74,6.61,4.85,7,G21)]],
    look:{wall:'limeAsh',low:'limeGrey',band:'limeTan',wide:.17,frame:'timberWorn'},
    draw:({kit,f,y,detail})=>{
      kit.material='timberPale'; f.block(2.45,7.1,y-.5,y+2.68,0,.06); if(!detail) { kit.material='timber'; for(const u of [3.67,4.89,6.11]) f.block(u-.01,u+.01,y-.5,y+2.68,.06,.07); }
      line(kit,f,'limeDark',y+2.79,y+3.16,.14); line(kit,f,'limeTan',y+3.32,y+3.5,.08); line(kit,f,'limeTan',y+7.4,y+7.53,.06); line(kit,f,'limeTan',y+8.09,y+8.33,.18); line(kit,f,'limeTan',y+8.33,y+8.57,.36);
      kit.material='limeTan'; if(detail<2) { for(const u of [1.15,3.3]) { f.block(u-.62,u+.62,y+6.76,y+6.9,0,.13); crest(f,u,y+6.82,.18,.1); } caps(f,[1.15,3.3],.7,y+4.09,.12); }
      for(const u of [1.2,5.75]) dormer(kit,f,u,.5,y+8.67,y+9.63,-.5,detail,{wall:'limeOld',peak:.45});
    }})],
  // 3631, nº 11–15. Pale pink, three stone arches below, a balcony on the left, short rails beside it, two dormers.
  [1996703973,front({length:7.4,floors:[3.68,5.25],
    rows:[[boards(1.65,.85,2.4,'timber',{fanlight:true}),arched(4.05,.85,.1,2.55,.35,{pane:'shop',own:true}),arched(6.3,.58,.1,2.55,.32,{pane:'shop',own:true})],
      [out(1.7,.48,4.3,6.88,.2,2.65,G23),...[4.2,6.3].map(u=>within(u,.45,4.82,6.88,G23))]],
    look:{wall:'limeRose',low:'limeSand',band:'limeSand',wide:.22,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeSand',y+3.48,y+3.72,.12); line(kit,f,'limeSand',y+4.15,y+4.25,.06); line(kit,f,'limeSand',y+8.22,y+8.47,.18); line(kit,f,'limeSand',y+8.47,y+8.78,.4); kit.material='limeSand'; hood(kit,f,1.65,1,y+2.6,.35,.2,.09,6);
      if(detail<2) { for(const u of [4.2,6.3]) { f.block(u-.66,u+.66,y+7.13,y+7.26,0,.12); crest(f,u,y+7.08,.2,.1); } caps(f,[4.2,6.3],.72,y+4.56,.12); for(const u of [2.85,5.3]) f.block(u-.13,u+.13,y,y+3.32,0,.08); }
      for(const u of [2,6]) dormer(kit,f,u,.5,y+8.83,y+9.66,-.5,detail,{wall:'white',peak:.45});
    }})],
  // 1449, nº 5–7. Green tiles between stone frames, behind scaffolding in June 2026: five axes, arched openings below, a balcony in the middle, flat dormers.
  [1484034153,street({length:14.7,floors:[4.3,5.15],
    rows:[[2.1,4.85,7.4,10.05,12.7].map((u,i)=>i===2 ? arched(u,1.05,.1,2.62,.4,{pane:'shop',own:true}) : i===4 ? door3(u,.72,2.62,.35,'timberDark') : arched(u,.72,.1,2.62,.35,{pane:'shop',own:true})),
      [2.1,4.85,7.4,10.05,12.7].map((u,i)=>i===2 ? out(u,.5,4.52,6.15,6.1,8.8,G23) : within(u,.48,4.58,6.15,G23))],more:{5:[[],[]]},
    look:{wall:'shutter',band:'limeSand',wide:.2,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; for(const [a,b] of [[0,1.38],[2.82,4.13],[5.57,6.35],[8.45,9.33],[10.77,11.98],[13.42,14.7]]) f.block(a,b,y-1,y+.15,0,.06); line(kit,f,'limeSand',y+4.03,y+4.28,.12); line(kit,f,'limeSand',y+7.4,y+7.61,.08); line(kit,f,'limeSand',y+8.75,y+9.08,.2); line(kit,f,'limeSand',y+9.08,y+9.4,.42); kit.material='limeSand'; for(const u of [.02,14.3]) f.block(u,u+.38,y+.15,y+8.75,0,.08);
      for(const [u,k] of [[2.1,.72],[4.85,.72],[7.4,1.05],[10.05,.72],[12.7,.72]]) { hood(kit,f,u,k+.02,y+2.64,k>1 ? .42 : .37,.28,.09,8); for(const s of [-1,1]) f.block(Math.min(u+s*k,u+s*(k+.3)),Math.max(u+s*k,u+s*(k+.3)),y-.6,y+2.66,0,.09); f.block(u-k-.3,u+k+.3,y+3.3,y+4.03,0,.05); } f.slab(6,8.9,y+3.92,y+4.47,-.02,.5); if(detail<2) for(const u of [2.1,4.85,7.4,10.05,12.7]) f.block(u-.72,u+.72,y+6.42,y+6.56,0,.14);
      for(const u of [3.3,6,8.7,11.4]) dormer(kit,f,u,.62,y+9.35,y+10.6,-.7,detail,{wall:'white',peak:0});
    }})],
]);

export const bandeira544Seeds=[...fronts.keys()];
/** A front of today, for a year in which it was nearly so (bandeira1960.ts). */
export const front544=(seed:number)=>fronts.get(seed);
/** Storeys where the snapshot has no laser and another count. The last two stand in the yards: by the laser they are 4 and 5–6 m high. */
const storeys:Record<number,number>={1275177901:2,1329660723:2,2014895330:3,1339042419:2,1664335970:1,1085657685:2};
export const bandeira544House=(h:House):House=>storeys[h.seed] && !h.front && !h.lidar ? {...h,floors:storeys[h.seed]} : h;
/** Fronts that go up past the tiles behind a parapet. */
const browed=new Set([353272931,484510057,1378608836,1433147829,1877440001,742133898,751300676,1275177901,1090653671]);
export const bandeira544=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  const own={...dress(h,look,seated(h,fronts.get(h.seed))),seam:undefined,parapet:undefined,measuredStoreys:true};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
