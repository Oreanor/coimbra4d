import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { front, glazed, line, out, within, type Wall } from './saragoca510.ts';

// Rua de Saragoça from the bend up to Conchada, nº 28–80 and 79–109, 2026.
// Fronts off the Street View of June and September 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-de-saragoca/facades-537.md. Metres along the front from its left end, heights over the floor of the house.
type Flat = { length:number; floors:number[]; rows:Hole[][] };
/** The same measures for a second wall on the street. */
const also=({length,floors,rows}:Flat):Hole[][]=>rows.map((row,i)=>{
  const base=floors.slice(0,i).reduce((s,v)=>s+v,0);
  return row.map(o=>({...o,y0:Math.max(0,o.y0-base),y1:o.y1-base,...(o.rail ? {rail:[o.rail[0]-length/2,o.rail[1]-length/2] as const} : {})}));
});
const flat=(tile='gravel'):Look['roof']=>({form:'flat',tile,pitch:0,over:0});
/** Uprights between two rails, or one closed strip from afar. */
const bars=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,step=.14)=>{
  f.slab(a,b,y1-.05,y1,at-.025,at+.025); f.slab(a,b,y0+.06,y0+.1,at-.02,at+.02);
  const n=Math.max(1,Math.round((b-a)/(detail ? 1.4 : step)));
  for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n; f.slab(Math.max(a,u-.015),Math.min(b,u+.015),y0,y1-.05,at-.015,at+.015); }
};
/** A stone balustrade: a plinth, turned balusters, a coping. */
const balusters=(f:Wall,a:number,b:number,y:number,at:number,detail:number,height=.9,step=.3)=>{
  f.slab(a,b,y,y+.14,at-.13,at+.13); f.slab(a,b,y+height-.14,y+height,at-.16,at+.16);
  if(detail>1) { f.slab(a,b,y+.14,y+height-.14,at-.03,at+.03); return; }
  const n=Math.max(1,Math.round((b-a)/step));
  for(let i=0;i<n;i++) { const u=a+(b-a)*(i+.5)/n, m=y+height*.42; f.slab(u-.09,u+.09,y+.14,m,at-.09,at+.09); f.slab(u-.05,u+.05,m,y+height-.14,at-.05,at+.05); }
};
/** A zigzag of concrete under a coping. */
const zigzag=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number)=>{
  f.slab(a,b,y1-.08,y1,at-.08,at+.08);
  if(detail>1) { f.slab(a,b,y0,y1-.08,at-.03,at+.03); return; }
  const n=Math.max(1,Math.round((b-a)/.3)), k=3;
  for(let i=0;i<n;i++) for(let j=0;j<k;j++) { const t=(i%2 ? k-1-j : j), u=a+(b-a)*(i+(t+.5)/k)/n, y=y0+(y1-.08-y0)*j/k; f.slab(u-.07,u+.07,y,y+(y1-.08-y0)/k+.02,at-.04,at+.04); }
};
/** A balcony of plaster with a bowed or many-sided front, its slab under it. */
const bowed=(f:Wall,u:number,half:number,y0:number,y1:number,deep:number)=>{
  const at=[[1,.55],[.85,.8],[.6,1]] as const;
  for(const [k,m] of at) { f.slab(u-half*k,u+half*k,y0,y0+.16,-.02,deep*m); }
  at.forEach(([k,m],i)=>{ const inner=i ? at[i-1][1] : 0, next=at[i+1]?.[0] ?? 0;
    for(const s of [-1,1]) { const a=u+s*half*k, b=a-s*.09; f.slab(Math.min(a,b),Math.max(a,b),y0+.16,y1,deep*inner-.02,deep*m); const c=u+s*half*next; if(next) f.slab(Math.min(a,c),Math.max(a,c),y0+.16,y1,deep*m-.09,deep*m); }
    if(!next) f.slab(u-half*k,u+half*k,y0+.16,y1,deep*m-.09,deep*m);
  });
};

/** One of the two alike houses on one wall, nº 34–42: a pair of long balconies under a gable with a blue plaque. */
const half=(length:number,axes:readonly number[],from:number,to:number,garage?:number):Flat=>({length,floors:[4.85,3.2,4.62],rows:[
  [...(garage ? [boards(garage,1.15,2,'timberWorn',{own:true})] : []),...axes.map(u=>w(u,.5,3,4.5,{grid:[2,3]}))],
  axes.map((u,i)=>i===1 || i===2 ? w(u,.45,5.05,7.2,{grid:[2,3]}) : w(u,.43,5.8,7.2,{grid:[3,2]})),
  axes.map((u,i)=>i===1 || i===2 ? w(u,.45,8.35,10.4,{grid:[2,3]}) : w(u,.43,9.1,10.4,{grid:[3,2]}))].map(r=>r.map(o=>({...o}))) as Hole[][]});
const west=half(12.5,[2.7,5.4,8.15,10.9],4.6,9,2.2), east=half(13.2,[1.8,4.5,7.2,10.5],3.6,8.2);
const pair=(f:Wall,kit:{material:string},y:number,a:number,b:number,detail:number)=>{
  for(const at of [4.85,8.15]) {
    kit.material='limeAsh'; f.slab(a,b,y+at,y+at+.16,-.02,1); f.slab(a,b,y+at+.16,y+at+.8,.9,1); for(const u of [a,b-.1]) f.slab(u,u+.1,y+at+.16,y+at+.8,-.02,.9);
    kit.material='iron'; f.slab(a,b,y+at+1.1,y+at+1.14,.93,.97); for(const u of [a+.05,(a+b)/2,b-.05]) f.slab(u-.02,u+.02,y+at+.8,y+at+1.1,.93,.97);
  }
  // The gable breaks the eave over the pair, a blue plaque in it.
  const m=(a+b)/2; kit.material='limeCream';
  for(const [k,low,top] of [[1,12.3,13.05],[.72,13.05,13.45],[.4,13.45,13.75]] as const) f.slab(m-2.3*k,m+2.3*k,y+low,y+top,-.3,.06);
  kit.material='limeAsh'; f.slab(m-2.4,m+2.4,y+12.95,y+13.1,-.32,.16); f.slab(m-1.7,m+1.7,y+13.42,y+13.55,-.32,.16);
  kit.material='azulejoBlue'; f.slab(m-.38,m+.38,y+12.2,y+12.9,0,.09);
};

const fronts=new Map<number,Front>([
  // 6940. A garage under a terrace: a blue band, an iron rail, a light roof on posts.
  [1536836676,front({length:5.8,floors:[2.45],rows:[[boards(1.95,1.2,2,'ironWhite',{own:true})]],
    look:{wall:'azulejo',band:'azulejoBlue',wide:.06,roof:flat()},
    draw:({kit,f,y,detail})=>{
      kit.material='azulejoBlue'; f.slab(0,5.8,y+2.05,y+2.6,-.2,.08);
      kit.material='iron'; bars(f,.1,5.7,y+2.6,y+3.55,-.05,detail);
      kit.material='timberWorn'; for(const u of [.3,2.9,5.5]) f.slab(u-.05,u+.05,y+2.45,y+5,-.35,-.25);
      f.slab(.1,5.7,y+5,y+5.1,-5,-.1); for(const u of [.3,5.5]) f.slab(u-.05,u+.05,y+2.45,y+5,-4.9,-4.8);
    }})],
  // 3345, nº 28. Pale blue, stone frames with ledges, one balcony between stone posts.
  [357962396,front({length:8.1,floors:[4.3,3.64],
    rows:[[w(2.4,.5,2.05,3.75,{grid:[2,3]}),d(4.75,.47,3.75,{colour:'timberDark',fanlight:true,entryLeaf:'lowFanlight'}),w(6.9,.5,2.05,3.75,{grid:[2,3]})],
      [w(2.1,.45,4.6,7,{grid:[2,4]}),w(4.75,.45,5.4,7,{grid:[2,4]}),w(6.8,.45,5.4,7,{grid:[2,4]})]],
    look:{wall:'blue',band:'stoneOld',wide:.17},
    draw:({kit,f,y,detail})=>{
      kit.material='stoneOld'; for(const [u,t] of [[2.4,3.95],[4.75,3.95],[6.9,3.95],[2.1,7.2],[4.75,7.2],[6.8,7.2]]) f.slab(u-.75,u+.75,y+t,y+t+.1,0,.14);
      f.slab(.45,3.6,y+4.35,y+4.52,-.02,.75); for(const u of [1,3]) f.slab(u-.12,u+.12,y+3.95,y+4.35,0,.5);
      for(const u of [.45,3.38]) { f.slab(u,u+.22,y+4.52,y+5.6,.5,.75); f.slab(u-.04,u+.26,y+5.6,y+5.72,.46,.79); }
      kit.material='iron'; bars(f,.67,3.38,y+4.52,y+5.45,.68,detail,.1);
      line(kit,f,'limeOld',y+7.35,y+7.6,.08);
    }})],
  // 3070, nº 30–32. Cream flats of the 1940s: a slit of stair landings at the left, deep loggias with a zigzag in the parapet.
  [257234544,front({length:10,floors:[2.5,2.95,2.95,3.64],
    rows:[[{u:1.25,half:.5,y0:0,y1:2.35,pane:'loggia',own:true,recess:1.1,colour:'limeOld'},w(4.1,.6,.95,1.95,{guard:true,fullGuard:true,grid:[2,1]}),w(7.75,.75,.95,2.05,{guard:true,fullGuard:true,grid:[2,1]})],
      ...[2.5,5.45,8.4].map(b=>[{u:1.25,half:.5,y0:b+.75,y1:b+2.5,pane:'loggia' as const,own:true,recess:1.1,colour:'limeOld'},w(4.1,.6,b+1,b+2.15,{grid:[2,1]}),
        {u:7.75,half:1.3,y0:b+.05,y1:b+2.25,pane:'loggia' as const,own:true,recess:1.15,colour:'limeSand'}])],
    look:{wall:'limeCream',band:'limeOld',wide:.1},
    draw:({kit,f,y,detail})=>{
      for(const b of [2.5,5.45,8.4]) {
        kit.material='limeCream'; f.slab(6.3,9.2,y+b-.05,y+b+.12,-.05,.22); f.slab(6.3,9.2,y+b+.12,y+b+.52,.1,.22);
        for(const u of [6.3,8.78]) f.slab(u,u+.42,y+b+.52,y+b+.82,.1,.22); zigzag(f,6.72,8.78,y+b+.52,y+b+.88,.16,detail);
        kit.material='limeOld'; zigzag(f,.75,1.75,y+b+.35,y+b+.75,-.02,detail);
        f.slab(3.35,4.85,y+b+.88,y+b+.98,0,.12);
      }
      kit.material='timberDark'; f.slab(3.35,4.85,y+2.15,y+2.2,0,.06);
    }})],
  // 3465, nº 83. White tiles with small blue marks, four windows abreast, blue corner strips and foot.
  [622327781,front({length:12,floors:[3,3.65,3.5,3.16],
    rows:[[w(1.6,.5,1.15,2.5,{pane:'plain',rollerDrop:.8}),w(4.35,.5,.95,2.4,{pane:'plain',rollerDrop:.8}),d(7.1,.48,2.4,{colour:'azulejoBlue',fanlight:true,entryLeaf:'lowFanlight'}),w(9.8,.5,.65,2.2,{grid:[2,2]})],
      [w(1.6,.5,4,6,{grid:[2,3]}),within(4.35,.5,3.25,6,{pane:'plain',rollerDrop:.4}),within(7.1,.5,3.25,6,{pane:'plain',rollerDrop:.3}),w(9.8,.5,4,6,{grid:[2,3]})],
      [1.6,4.35,7.1,9.8].map(u=>w(u,.45,7.65,9.1,{grid:[2,2]})),
      [w(1.6,.45,11.2,12.6,{grid:[2,2]}),w(4.35,.5,10.35,12.6,{grid:[2,3]}),w(7.1,.5,10.35,12.6,{grid:[2,3]}),w(9.8,.45,11.2,12.6,{grid:[2,2]})]],
    look:{wall:'azulejoWhite',band:'limeOld',wide:.16},
    draw:({kit,f,y,around,detail})=>{
      kit.material='azulejoBlue'; around(0,12,-1.2,.55,.03); for(const u of [0,11.65]) f.block(u,u+.35,y+.55,y+13.1,0,.03);
      kit.material='limeOld'; for(const u of [1.6,4.35,7.1,9.8]) { if(u!==7.1) f.slab(u-.72,u+.72,y+2.68,y+2.8,0,.12); f.slab(u-.72,u+.72,y+6.2,y+6.32,0,.12); }
      f.slab(3.3,8.15,y+10.1,y+10.28,-.02,.8); for(const u of [3.6,4.9,6.5,7.8]) f.slab(u-.1,u+.1,y+9.75,y+10.1,0,.5);
      kit.material='azulejoBlue'; bars(f,3.35,8.1,y+10.28,y+11.2,.74,detail); for(const u of [3.35,8.08]) f.slab(u,u+.03,y+11.15,y+11.2,0,.74);
      if(detail<2) line(kit,f,'limeOld',y+13,y+13.25,.12);
    }})],
  // 886, nº 34–42. Two alike houses on one bent wall.
  [1982522052,front({...east,more:{8:also(west)},
    look:{wall:'limeCream',band:'limeOld',wide:.15,frame:'brickRed'},
    draw:({kit,side,y,detail})=>{
      pair(side(0),kit,y,3.6,8.2,detail); pair(side(8),kit,y,4.5,9.05,detail);
      kit.material='limeSmoke'; for(const [k,a,b] of [[0,0,13.2],[8,0,.95],[8,3.45,12.5]]) side(k).block(a,b,y-1.2,y+2.1,0,.04);
      side(8).block(.95,3.45,y+2.02,y+2.1,0,.04);
    }})],
  // 2292, nº 44. Lilac under cream, carved sills, a swelling iron balcony on two brackets.
  [2123646155,front({length:10.8,floors:[5,4.79],
    rows:[[roll(2.8,.48,3.1,4.6,.7),d(5.65,.52,4.7,{colour:'blue',fanlight:true,entryLeaf:'lowFanlight'}),w(8.3,.48,3.1,4.6,{grid:[2,3]})],
      [roll(2.8,.45,6.3,7.95,.97),roll(5.65,.45,5.55,7.95,.97),roll(8.3,.45,6.3,7.95,.97)]],
    look:{wall:'limeCream',band:'stoneOld',wide:.2,low:'limeGrey'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeAsh'; around(0,10.8,-1.2,2.3,.03); line(kit,f,'limeOld',y+4.95,y+5.15,.06);
      kit.material='stoneOld';
      for(const u of [2.8,8.3]) for(const t of [3.1,6.3]) { f.slab(u-.8,u+.8,y+t-.3,y+t-.16,0,.16); f.slab(u-.45,u+.45,y+t-.46,y+t-.3,0,.09); f.slab(u-.8,u+.8,y+t+1.72,y+t+1.84,0,.12); }
      f.slab(5,6.3,y+8.16,y+8.28,0,.12); f.slab(4.95,6.35,y+4.92,y+5.02,0,.14);
      f.slab(4.3,7,y+5.3,y+5.5,-.02,.75); for(const u of [4.75,6.55]) { f.slab(u-.12,u+.12,y+5.05,y+5.3,0,.62); f.slab(u-.12,u+.12,y+4.8,y+5.05,0,.35); }
      kit.material='iron'; bars(f,4.35,6.95,y+5.5,y+6.5,.7,detail,.09);
      for(const u of [4.35,6.92]) { f.slab(u,u+.03,y+6.45,y+6.5,0,.7); f.slab(u,u+.03,y+5.56,y+5.6,0,.7); }
    }})],
  // 2132, nº 48. Blue-grey of about 1930: flat pilasters, white panels, a balcony like a tub, a stepped parapet round an octagon.
  [1949998825,front({length:9.9,floors:[4.95,4.65],
    rows:[[roll(2.2,.72,2.95,4.5,.97,{rollerFinish:'shutter'}),d(5.05,.48,4.6,{colour:'timberPale',fanlight:true,entryLeaf:'lowFanlight'}),roll(8,.72,2.95,4.5,.97,{rollerFinish:'shutter'})],
      [roll(2.2,.7,6.4,7.9,.97,{rollerFinish:'shutter'}),roll(5.05,.48,5.75,7.9,.97,{rollerFinish:'shutter'}),roll(8,.7,6.4,7.9,.97,{rollerFinish:'shutter'})]],
    look:{wall:'blue',band:'blue',wide:.05},
    draw:({kit,f,y,around})=>{
      kit.material='lead'; around(0,9.9,-1.2,2.2,.03);
      kit.material='blue'; for(const [a,b,t] of [[0,1,10.7],[3.3,4,11],[6.15,6.85,11],[9.2,9.9,10.7]]) f.slab(a,b,y+(t>10.8 ? 2.2 : 2.2),y+t,-.2,.1);
      for(const [a,b,t] of [[1,3.3,9.85],[6.85,9.2,9.85],[4,6.15,11.35]]) f.slab(a,b,y+9.3,y+t,-.2,.02);
      f.slab(4.35,5.75,y+11.35,y+11.6,-.2,.06);
      kit.material='white'; for(const u of [2.2,8]) { f.slab(u-.75,u+.75,y+5.05,y+5.95,0,.03); f.slab(u-.75,u+.75,y+8.4,y+9.05,0,.03); for(const t of [2.85,6.28]) f.slab(u-.88,u+.88,y+t,y+t+.1,0,.12); f.slab(u-1.1,u+1.1,y+9.3,y+9.5,0,.22); }
      f.slab(4.6,5.5,y+9.55,y+11.05,0,.05); f.slab(4.75,5.35,y+9.4,y+11.2,0,.05);
      f.slab(3.95,6.2,y+8.35,y+8.55,0,.4); for(const [a,b,t] of [[-.05,1.05,10.7],[3.25,4.05,11],[6.1,6.9,11],[9.15,9.95,10.7]]) f.slab(a,b,y+t-.05,y+t+.12,-.25,.2);
      kit.material='limeOld'; bowed(f,5.05,1.05,y+5.55,y+6.45,.75); f.slab(4.4,5.7,y+5.15,y+5.3,0,.3); f.slab(4.25,5.85,y+5.3,y+5.55,0,.5);
      kit.material='iron'; f.slab(4.42,5.68,y+6.68,y+6.72,.68,.72); for(const u of [4.45,5.05,5.65]) f.slab(u-.015,u+.015,y+6.45,y+6.68,.69,.71);
    }})],
  // 2906, nº 52. Pink, white panels round the windows, a rounded balcony, the middle bay raised as a tower.
  [703829945,front({length:10.6,floors:[3.8,4.85],
    rows:[[w(1.9,.5,2.1,3.35,{grid:[3,2],frame:'white'}),w(5.1,.95,2.1,3.35,{grid:[4,2]}),d(8.7,.52,3.35,{glazed:true,colour:'ironWhite'})],
      [w(1.9,.5,5.25,6.5,{grid:[3,2]}),w(5.1,.5,4.75,6.55,{grid:[3,3]}),w(8.7,.5,5.25,6.5,{grid:[3,2]})]],
    look:{wall:'pink',band:'white',wide:.24,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='white'; around(0,10.6,-1.2,1.55,.03); f.slab(0,10.6,y+3.98,y+4.12,0,.1);
      for(const u of [1.9,8.7]) { f.slab(u-1,u+1,y+3.72,y+3.86,0,.26); f.slab(u-.6,u+.6,y+4.86,y+4.98,0,.06); }
      for(const [a,b] of [[0,3.35],[6.85,10.6]]) { f.slab(a,b,y+8.55,y+8.75,-.2,.18); f.slab(a,b,y+8.75,y+8.95,-.2,.3); }
      // The tower: its own four walls, a hipped roof.
      kit.material='pink'; f.slab(3.35,6.85,y+8.3,y+11.35,-7,.08); for(const u of [3.55,6.35]) f.block(u,u+.3,y+1.55,y+8.6,0,.08);
      kit.material='white'; f.slab(3.2,7,y+11.35,y+11.6,-7.15,.25); f.slab(4.35,5.85,y+8.3,y+9.95,.08,.11);
      kit.material='tile'; for(let i=0;i<4;i++) f.slab(3.25+i*.42,6.95-i*.42,y+11.6+i*.17,y+11.77+i*.17,-7.1+i*.42,.2-i*.42);
      kit.material='glass'; f.slab(4.65,5.55,y+8.5,y+9.75,.1,.12); kit.material='white'; if(detail<2) for(const u of [4.65,4.95,5.25,5.52]) f.slab(u,u+.05,y+8.5,y+9.75,.12,.15);
      kit.material='white'; if(!detail) for(const u of [.55,.85,2.75,3.05,7.35,7.65,9.75,10.05]) f.slab(u,u+.14,y+6.35,y+6.95,0,.03);
      kit.material='pink'; bowed(f,5.1,1.65,y+4.15,y+4.95,1);
      kit.material='ironWhite'; for(const t of [5.15,5.38]) { f.slab(4.1,6.1,y+t,y+t+.04,.93,.97); for(const s of [-1,1]) { f.slab(5.1+s*1.4-.02,5.1+s*1.4+.02,y+t,y+t+.04,0,.78); f.slab(Math.min(5.1+s,5.1+s*1.42),Math.max(5.1+s,5.1+s*1.42),y+t,y+t+.04,.74,.78); f.slab(5.1+s-.02,5.1+s+.02,y+t,y+t+.04,.74,.97); } } for(const u of [4.1,5.1,6.1]) f.slab(u-.02,u+.02,y+4.95,y+5.4,.93,.97);
    }})],
  // 2257, nº 56. Yellow, broad grey frames, two iron balconies one over the other.
  [166984311,front({length:10.5,floors:[4.4,3.15,3.13],
    rows:[[2,5.2,8.05].map(u=>w(u,.55,2.8,4.15,{grid:[2,3]})),
      [out(2,.52,4.65,6.8,.55,3.75),w(5.2,.6,5.55,6.85,{grid:[2,3]}),w(8.05,.6,5.55,6.85,{grid:[2,3]})],
      [out(2,.52,7.75,9.75,.55,3.75),w(5.2,.58,8.5,9.75,{grid:[2,3]}),w(8.05,.58,8.5,9.75,{grid:[2,3]})]],
    look:{wall:'ochre',band:'limeAsh',wide:.2,frame:'white'},
    draw:({kit,f,y,around})=>{ kit.material='limeGrey'; around(0,10.5,-1.2,2.05,.05); kit.material='limeAsh'; for(const u of [0,9.95]) f.block(u,u+.55,y+2.05,y+10.4,0,.05); line(kit,f,'limeOld',y+10.3,y+10.55,.16); }})],
  // 2854, nº 60. Pale blue between toothed stone corners, single windows at the left, pairs with a column at the right.
  [1216115965,front({length:12.3,floors:[5,3.35,3.7],
    rows:[[...[2.05,4.1].map(u=>w(u,.5,2.85,4.7,{grid:[2,4]})),d(6.2,.52,4.65,{colour:'brickRed',fanlight:true,entryLeaf:'lowFanlight'}),...[8.7,10.15].map(u=>w(u,.52,2.85,4.7,{grid:[2,4]}))],
      [...[2.05,4.1].map(u=>w(u,.48,6.05,7.55,{grid:[2,4]})),out(6.2,.48,5.35,7.6,5,7.4),...[8.7,10.15].map(u=>w(u,.5,6.05,7.55,{grid:[2,4]}))],
      [...[2.05,4.1].map(u=>w(u,.45,9.4,10.5,{grid:[2,2]})),out(6.2,.48,8.5,10.5,5,7.4),...[8.7,10.15].map(u=>w(u,.45,9.4,10.5,{grid:[2,2]}))]],
    look:{wall:'blue',band:'stoneOld',wide:.19,frame:'brickRed'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeCream'; around(0,12.3,-1.2,2.45,.03);
      kit.material='glass'; for(const u of [2.05,4.1,8.7,10.15]) { f.slab(u-.5,u+.5,y+1.35,y+1.9,.02,.05); }
      kit.material='brickRed'; for(const u of [2.05,4.1,8.7,10.15]) for(const [a,b] of [[-.55,-.47],[-.04,.04],[.47,.55]]) f.slab(u+a,u+b,y+1.3,y+1.95,.03,.08);
      kit.material='tile'; for(const [a,b] of [[1.2,2.9],[3.3,4.9],[7.85,11]]) f.slab(a,b,y+4.95,y+5.05,0,.28);
      kit.material='stoneOld'; for(const [t,b] of [[2.85,4.7],[6.05,7.55]]) { f.slab(9.34,9.5,y+t,y+b-.22,0,.14); f.slab(9.28,9.56,y+b-.22,y+b,0,.18); }
      for(const u of [5.3,7.1]) f.slab(u-.14,u+.14,y+4.95,y+5.22,0,.6);
      if(detail<2) for(let i=0;i<19;i++) { const a=i%2 ? .3 : .55, t=2.45+i*.5; f.slab(0,a,y+t,y+t+.48,0,.05); f.slab(12.3-a,12.3,y+t,y+t+.48,0,.05); }
    }})],
  // 3950, nº 95. A shop under a terrace: glass between pillars, a deep red fascia with openings along the top.
  [1089567149,front({length:7.3,floors:[2.95],
    rows:[[{u:1.25,half:1.05,y0:.55,y1:2.15,pane:'shop'},d(2.95,.45,2.15,{glazed:true,colour:'timberPale'}),{u:5.2,half:1.5,y0:.55,y1:2.15,pane:'shop'}]],
    more:{1:[[d(.8,.45,2.15,{glazed:true,colour:'timberPale'}),{u:3.35,half:1.5,y0:.55,y1:2.15,pane:'shop'}]],2:[[]],3:[[]],4:[[]]},
    look:{wall:'red',band:'limeOld',wide:.04,roof:flat()},
    draw:({kit,side,y,detail})=>{
      for(const k of [0,1]) { const f=side(k); kit.material='limeOld'; f.block(0,f.l,y+2.18,y+2.24,0,.06);
        kit.material='red'; f.slab(0,f.l,y+2.24,y+3.1,-.2,.05); const n=Math.round(f.l/1.4); for(let i=0;i<=n;i++) { const u=.12+(f.l-.24)*i/n; f.slab(u-.12,u+.12,y+3.1,y+3.55,-.18,.03); }
        kit.material='limeOld'; f.slab(0,f.l,y+3.55,y+3.75,-.24,.1); kit.material='limeOld'; for(const [a,b] of k ? [[0,.35],[1.25,f.l]] : [[0,2.5],[3.4,f.l]]) f.block(a,b,y-1,y+.5,0,.03); }
    }})],
  // 2338, behind the shop, on Rua Guerra Junqueiro. A pink villa: two loggias on columns, a curved gable over them, tiles between the windows.
  [1380340050,front({length:14.2,floors:[4.9,3.6],
    rows:[[w(3.2,.45,3.1,4.3,{grid:[2,3]})],[]],
    more:{1:[[w(2.6,.55,2.7,4.4,{grid:[3,4]}),w(6.6,.5,2.4,4.5,{grid:[2,4]}),w(10,.5,2.7,4.4,{grid:[3,4]})],[w(2.6,.55,1,2.8,{grid:[3,4]}),w(6.6,.5,.35,2.6,{grid:[2,4]}),w(10,.5,1,2.8,{grid:[3,4]})]]},
    look:{wall:'rose',band:'limeOld',wide:.16},
    draw:({kit,side,y,detail})=>{
      const f=side(1); kit.material='azulejoBlue'; for(const u of [2.6,10]) f.slab(u-.55,u+.55,y+4.65,y+5.7,0,.04);
      kit.material='limeAsh'; for(const u of [0,f.l-.5]) f.block(u,u+.5,y,y+8.3,0,.06);
      for(const [at,top] of [[4.9,8.1],[8.1,8.1]] as const) { f.slab(5,8.2,y+at-.2,y+at,-.02,1.5); balusters(f,5,8.2,y+at,1.36,detail,.85,.26); if(top>at) for(const u of [5.15,8.05]) f.slab(u-.1,u+.1,y+at+.85,y+top-.2,1.26,1.46); }
      for(const u of [5.15,8.05]) { f.slab(u-.13,u+.13,y+1.6,y+4.7,1.22,1.48); f.slab(u-.2,u+.2,y+4.5,y+4.7,1.16,1.5); }
      kit.material='rose'; for(const [k,a,b] of [[2.3,8.4,9.3],[1.9,9.3,9.8],[1.25,9.8,10.15]]) f.slab(6.6-k,6.6+k,y+a,y+b,-.3,.03);
      kit.material='tile'; for(const [k,j,t] of [[2.4,1.9,9.3],[2,1.25,9.8],[1.35,0,10.15]]) for(const s of [-1,1]) f.slab(Math.min(6.6+s*j,6.6+s*k),Math.max(6.6+s*j,6.6+s*k),y+t,y+t+.12,-.34,.14);
      kit.material='azulejoBlue'; f.slab(6,7.2,y+9.35,y+9.95,0,.06);
      kit.material='limeAsh'; for(const u of [.3,f.l-.3]) { f.slab(u-.18,u+.18,y+8.5,y+9.1,-.2,.16); f.slab(u-.09,u+.09,y+9.1,y+9.6,-.1,.08); }
    }})],
  // 2352, nº 97–99. White, the middle raised; before it a shop under a terrace with stone balusters.
  [1280390583,front({length:12.9,floors:[4.2,3.5,3.46],
    rows:[[],[w(2.6,.5,4.9,6.65,{grid:[2,1]}),w(5.55,.5,4.9,6.65,{grid:[2,1]}),w(7.15,.5,4.9,6.65,{grid:[2,1]}),w(10.35,.5,4.9,6.65,{grid:[2,1]})],
      [w(2.6,.5,8.35,9.9,{grid:[2,1]}),w(5.55,.5,8.35,9.9,{grid:[2,1]}),w(7.15,.5,8.35,9.9,{grid:[2,1]}),w(10.35,.5,8.35,9.9,{grid:[2,1]})]],
    look:{wall:'limeOld',band:'limeOld',wide:.12,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeOld'; f.slab(4.1,8.6,y+10.6,y+13.2,-4,.1); f.slab(5,7.7,y+13.2,y+13.65,-.4,.1); for(const u of [4.1,8.1]) f.block(u,u+.5,y+4.2,y+10.6,0,.1);
      for(const [a,b] of [[0,4.1],[8.6,12.9]]) f.slab(a,b,y+10.75,y+11.45,-.25,.06);
      kit.material='limeGrey'; f.slab(0,12.9,y+10.4,y+10.6,0,.2); f.slab(4,8.7,y+13.1,y+13.25,-4.05,.24); f.slab(4.9,7.8,y+13.6,y+13.75,-.45,.2);
      for(const u of [2.6,10.35]) for(const t of [6.85,10.1]) f.slab(u-.75,u+.75,y+t,y+t+.1,0,.16); for(const t of [6.85,10.1]) f.slab(4.8,7.9,y+t,y+t+.1,0,.16);
      kit.material='glass'; f.slab(5.85,6.85,y+10.85,y+12.35,.09,.12); kit.material='white'; for(const u of [5.85,6.32,6.8]) f.slab(u,u+.06,y+10.85,y+12.35,.12,.15);
      kit.material='iron'; bars(f,5.8,6.9,y+10.85,y+11.55,.2,detail);
      // The shop, the gate of the stairs, the garden wall, all a pace before the house.
      const o=1.15; kit.material='limeAsh';
      for(const [a,b] of [[0,5.3],[6.6,12.9]]) { f.slab(a,b,y-.6,y+2.76,o-.25,o); f.slab(a,b,y+2.6,y+2.78,-.02,o-.25); f.slab(a,b,y+2.68,y+2.84,o-.3,o+.1); balusters(f,a+.25,b-.25,y+2.84,o-.12,detail,.85); for(const u of [a,b-.25]) f.slab(u,u+.25,y+2.84,y+3.72,o-.26,o+.02); }
      for(const u of [0,12.7]) f.slab(u,u+.2,y-.6,y+2.6,-.02,o-.25);
      for(const u of [5.3,6.4]) f.slab(u,u+.2,y-.6,y+2.7,-.02,o-.02);
      for(let i=0;i<8;i++) f.slab(5.5,6.4,y-.3+i*.36,y+.06+i*.36,-.02,o-.2-i*.11);
      kit.material='iron'; bars(f,5.5,6.4,y+.1,y+2.3,o-.08,detail,.12);
      kit.material='glass'; f.slab(8.9,11.6,y+.15,y+2.1,o,o+.02); kit.material='white'; for(const u of [8.9,9.75,11.55]) f.slab(u,u+.07,y+.15,y+2.1,o+.01,o+.06); for(const t of [1.68,2.05]) f.slab(8.9,11.62,y+t,y+t+.07,o+.01,o+.06);
    }})],
  // 2923, nº 101. White, three windows abreast between flat piers, blue tiles over the middle one, a garden wall with an iron gate.
  [1702056311,front({length:11.9,floors:[4,3.7,3.42],
    rows:[[],[roll(2,.55,4.5,6.1,.97),roll(5.95,.8,4.5,6.1,.97),roll(9.9,.55,4.5,6.1,.97)],[roll(2,.55,8.2,9.7,.97),roll(5.95,.8,8.2,9.9,.97),roll(9.9,.55,8.2,9.7,.97)]],
    look:{wall:'limeCream',band:'limeOld',wide:.12},
    draw:({kit,f,y,detail})=>{
      kit.material='white'; for(const u of [3.7,7.4]) f.slab(u,u+.8,y+2.6,y+12.3,-.25,.25); for(const u of [.1,11.3]) f.block(u,u+.5,y+2.6,y+11.2,0,.08);
      kit.material='limeCream'; f.slab(4.5,7.4,y+11,y+12.2,-.25,.02); for(const [a,b] of [[0,3.7],[8.2,11.9]]) f.slab(a,b,y+11,y+11.45,-.25,.04);
      kit.material='limeAsh'; f.slab(3.55,8.35,y+12.2,y+12.42,-.3,.36); for(const [a,b] of [[0,3.7],[8.2,11.9]]) f.slab(a,b,y+11.4,y+11.55,-.3,.2);
      f.slab(4.55,7.35,y+10.25,y+10.5,0,.6); for(const u of [2,9.9]) f.slab(u-1,u+1,y+10.15,y+10.38,0,.5);
      kit.material='azulejoBlue'; f.slab(5.1,6.8,y+10.8,y+11.95,0,.05);
      const o=1.1; kit.material='limeOld';
      for(const [a,b] of [[0,3.1],[7,11.1]]) { f.slab(a,b,y-.6,y+3.75,o-.25,o); f.slab(a,b,y+3.75,y+3.9,o-.3,o+.05); }
      for(const [a,b] of [[3.1,4.25],[5.85,7],[11.1,11.9]]) { f.slab(a,b,y-.6,y+4.3,o-.35,o+.1); f.slab(a-.06,Math.min(11.9,b+.06),y+4.3,y+4.45,o-.4,o+.16); }
      f.slab(0,4.25,y+2.45,y+2.6,-.02,o-.25); f.slab(5.85,11.9,y+2.45,y+2.6,-.02,o-.25); for(const u of [0,4.05,5.85,11.7]) f.slab(u,u+.2,y-.6,y+2.45,-.02,o-.25);
      f.slab(4.25,5.85,y-.6,y+.35,-.02,o); for(let i=0;i<6;i++) f.slab(4.25,5.85,y+.35+i*.37,y+.72+i*.37,-.02,o-.25-i*.13);
      kit.material='limeSand'; if(detail<2) for(const [a,b] of [[.4,2.7],[7.5,10.6]]) f.slab(a,b,y+.9,y+3.2,o,o+.03);
      kit.material='ironWhite'; f.slab(4.25,5.85,y+.35,y+1.3,o-.12,o-.08); bars(f,4.25,5.85,y+1.3,y+2.7,o-.1,detail,.16);
      kit.material='rust'; for(const [a,b] of [[0,3.1],[7,11.1]]) bars(f,a,b,y+3.9,y+4.4,o-.12,detail,.5);
    }})],
  // 4529, nº 70–72. Pink: white strips with tiles and French windows, two brown doors, a many-sided balcony, a light in the parapet.
  [1346930215,front({length:8,floors:[5.35,5.56],
    rows:[[d(.95,.45,4.2,{colour:'timber',blind:true}),w(2.95,.55,3.95,5.2,{grid:[2,1]}),d(4.85,.45,4.2,{colour:'timber',blind:true}),w(6.75,.55,3.95,5.2,{grid:[2,1]})],
      [w(.95,.42,6.75,8.5,{grid:[2,1]}),w(2.95,.5,6.75,8.5,{grid:[2,1]}),w(4.85,.42,6.35,8.5,{grid:[2,1]}),w(6.75,.5,6.75,8.5,{grid:[2,1]})]],
    look:{wall:'rose',band:'white',wide:.07},
    draw:({kit,f,y,around,detail})=>{
      kit.material='white'; for(const [u,k] of [[.95,.5],[2.95,.58],[6.75,.58]]) { f.slab(u-k,u+k,y+5.35,y+6.6,0,.03); f.slab(u-k,u+k,y+8.6,y+10.2,0,.03); if(k>.55) f.slab(u-k,u+k,y+3.2,y+3.7,0,.03); } f.slab(4.35,5.35,y+8.6,y+10.2,0,.03);
      f.slab(.6,1.3,y+4.5,y+5.35,0,.03); f.slab(4.5,5.2,y+4.55,y+5,0,.03);
      kit.material='dark'; for(const u of [.95,4.85]) f.slab(u-.17,u+.17,y+4.63,y+4.92,.03,.05);
      kit.material='azulejoBlue'; for(const [u,k] of [[.95,.33],[2.95,.42],[6.75,.42]]) f.slab(u-k,u+k,y+5.5,y+6.45,.03,.05);
      kit.material='rose'; f.slab(.35,3.6,y+6.6,y+6.72,0,.14); f.slab(6.1,7.4,y+6.6,y+6.72,0,.14); for(const u of [2.95,6.75]) f.slab(u-.75,u+.75,y+3.76,y+3.88,0,.12);
      for(const t of [2.2,2.5,2.8]) around(0,8,t,t+.18,.05);
      kit.material='dark'; for(const u of [2.95,6.75]) f.slab(u-.42,u+.42,y+1.5,y+2.15,.02,.05); kit.material='ironWhite'; for(const u of [2.95,6.75]) for(let i=0;i<4;i++) f.slab(u-.4+i*.26,u-.37+i*.26,y+1.5,y+2.15,.05,.08);
      kit.material='rose'; bowed(f,4.85,.95,y+6,y+6.75,.8); f.slab(4.2,5.5,y+5.7,y+6,0,.5);
      kit.material='iron'; for(const [u,k] of [[.95,.45],[2.95,.53],[6.75,.53]]) bars(f,u-k,u+k,y+6.72,y+7.35,.06,detail,.1); bars(f,4.3,5.4,y+6.75,y+7.3,.76,detail); for(const u of [3.97,5.7]) { f.slab(u,u+.03,y+7.25,y+7.3,0,.42); }
      kit.material='rose'; f.slab(0,8,y+10.6,y+11.5,-.25,.04); f.slab(0,8,y+10.35,y+10.6,0,.22); f.slab(3.75,5.95,y+11.2,y+12.7,-2.2,.02); f.slab(3.6,6.1,y+12.7,y+12.95,-2.3,.18);
      kit.material='glass'; f.slab(4.45,5.25,y+11.65,y+12.45,.02,.04); kit.material='white'; for(const u of [4.4,4.82,5.24]) f.slab(u,u+.06,y+11.6,y+12.5,.03,.07);
    }})],
  // 3502, nº 105–107. Two glazed shops in a garden wall, the terrace of the house above over them.
  [139110259,front({length:9,floors:[2.5],
    rows:[[{u:2.35,half:1.4,y0:0,y1:2.15,pane:'shop',own:true},{u:5.6,half:1.4,y0:0,y1:2.15,pane:'shop',own:true}]],
    look:{wall:'limeAsh',band:'limeCream',wide:.1,roof:flat()},
    draw:({kit,f,y,detail})=>{
      kit.material='white'; for(const [u,ks] of [[2.35,[-1.4,-.55,.45,1.34]],[5.6,[-1.4,-.5,.45,1.34]]] as const) { for(const k of ks) f.slab(u+k,u+k+.07,y+.02,y+2.15,-.1,.03); f.slab(u-1.4,u+1.4,y+2.08,y+2.15,-.1,.03); }
      kit.material='limeCream'; for(const u of [.55,3.98,7.25,8.7]) { f.slab(u-.2,u+.2,y,y+3.6,-.25,.1); f.slab(u-.28,u+.28,y+3.6,y+3.75,-.33,.18); }
      f.slab(0,9,y+2.45,y+2.62,-.25,.08); kit.material='ironWhite'; for(const [a,b] of [[.75,3.78],[4.18,7.05],[7.45,8.5]]) bars(f,a,b,y+2.62,y+3.45,-.08,detail,.5);
      for(const t of [2.85,3.05,3.25]) f.slab(.75,8.5,y+t,y+t+.025,-.09,-.065);
    }})],
  // 2902, nº 74–80. Blue-grey panels between cream piers, two doors under fluted columns, tiles between the windows of the middle.
  [776204620,front({length:11.1,floors:[5,3.4,2.77],
    rows:[[{u:1.75,half:.7,y0:1.75,y1:4.4,pane:'shop'},d(4.6,.72,4.35,{colour:'timberDark',fanlight:true,entryLeaf:'lowFanlight'}),d(6.6,.72,4.35,{colour:'timberDark',fanlight:true,entryLeaf:'lowFanlight'}),{u:9.4,half:.7,y0:1.75,y1:4.4,pane:'shop'}],
      [w(1.75,.6,5.6,7.3,{grid:[2,3]}),w(4.6,.6,5.2,7.25,{grid:[2,3]}),w(6.6,.6,5.2,7.25,{grid:[2,3]}),w(9.4,.6,5.6,7.3,{grid:[2,3]})],
      [w(1.75,.58,8.55,10.1,{grid:[2,3]}),w(4.6,.55,9.05,10.25,{grid:[2,3]}),w(6.6,.55,9.05,10.25,{grid:[2,3]}),w(9.4,.58,8.55,10.1,{grid:[2,3]})]],
    look:{wall:'lead',band:'white',wide:.17,frame:'brickRed'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeCream'; for(const [a,b] of [[0,.65],[2.85,3.6],[7.6,8.3],[10.5,11.1]]) f.block(a,b,y,y+10.9,0,.12); f.block(5.45,5.75,y+5.1,y+10.7,0,.06);
      f.slab(.65,2.85,y+4.75,y+5.35,0,.08); f.slab(8.3,10.5,y+4.75,y+5.35,0,.08);
      f.slab(3.1,8.1,y+4.85,y+5.12,-.02,.75); f.slab(3.3,7.9,y+4.55,y+4.85,0,.45);
      for(const u of [3.6,5.6,7.6]) { f.slab(u-.24,u+.24,y+.9,y+4.4,0,.4); f.slab(u-.3,u+.3,y+4.4,y+4.55,0,.48); f.slab(u-.3,u+.3,y,y+.9,0,.46); if(!detail) for(const k of [-.2,-.08,.04,.16]) f.slab(u+k,u+k+.05,y+.9,y+4.35,.4,.43); }
      kit.material='brickRed'; for(const u of [1.75,9.4]) for(const [t,k] of [[5.6,.6],[8.55,.58]]) for(const h of [.12,.32,.52]) f.slab(u-k,u+k,y+t+h,y+t+h+.03,.02,.05); bars(f,3.15,8.05,y+5.12,y+6,.7,detail,.6); for(const t of [5.35,5.6]) f.slab(3.15,8.05,y+t,y+t+.03,.69,.72); for(const u of [3.15,8.02]) f.slab(u,u+.03,y+5.95,y+6,0,.7);
      kit.material='brickPale'; for(const u of [4.6,6.6]) f.slab(u-.75,u+.75,y+7.65,y+8.75,0,.05);
      kit.material='limeCream'; f.slab(2.85,8.3,y+10.7,y+11.35,-.25,.2); for(const [a,b] of [[0,2.95],[8.2,11.1]]) { f.slab(a,b,y+10.9,y+11.95,-.25,.12); f.slab(a,b,y+11.85,y+12.05,-.3,.25); f.slab(a+.45,b-.45,y+10.45,y+10.65,0,.5); }
    }})],
  // 2870, nº 82. Plain cream, six roller blinds over a shop with a dark strip along its head.
  [2106841488,front({length:10.3,floors:[4.6,2.9,2.51],
    rows:[[{u:3.35,half:1.45,y0:1.7,y1:3.75,pane:'shop',own:true},{u:6.15,half:1.2,y0:1.7,y1:3.75,pane:'shop',own:true},{u:8.4,half:.85,y0:0,y1:3.75,pane:'dark',own:true,recess:1.2}],
      [2.3,5.2,8.1].map((u,i)=>roll(u,.55,5.2,6.4,i>1 ? .75 : .97)),[2.3,5.2,8.1].map((u,i)=>roll(u,.55,7.85,9.05,i ? .4 : .97))],
    look:{wall:'limeCream',band:'limeOld',wide:.13},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,10.3,-1.2,4.05,.04); kit.material='slate'; f.slab(1.6,9.45,y+4.05,y+4.65,0,.16);
      kit.material='glass'; for(const u of [3.2,6.1]) f.slab(u-1,u+1,y+.9,y+1.4,.04,.06); kit.material='iron'; if(detail<2) for(const u of [3.2,6.1]) for(let i=0;i<8;i++) f.slab(u-1+i*.28,u-.97+i*.28,y+.9,y+1.4,.06,.09);
      line(kit,f,'limeOld',y+9.6,y+9.8,.1);
    }})],
  // 6434, nº 93. A workshop and a garage in the garden wall, a low parapet on top.
  [1192837657,front({length:9,floors:[3],
    rows:[[{u:2.1,half:1.45,y0:0,y1:1.75,pane:'shop',own:true},boards(6,1.35,1.85,'shutter',{own:true})]],
    more:{1:[[]],2:[[]],3:[[]]},
    look:{wall:'limeGrey',band:'limeAsh',wide:.05,roof:flat('gravel')},
    draw:({kit,f,y,detail})=>{
      kit.material='timberPale'; for(const u of [.65,1.45,3.48]) f.slab(u,u+.08,y,y+1.75,-.1,.03); kit.material='limeGrey'; f.slab(0,9,y+2.95,y+3.1,-.2,.22);
      kit.material='pink'; f.slab(0,9,y+3.1,y+3.95,-.2,0); kit.material='limeGrey'; f.slab(0,9,y+3.95,y+4.05,-.26,.06);
      if(detail<2) { kit.material='iron'; bars(f,1.55,3.48,y+.02,y+1.72,.05,detail,.12); }
    }})],
  // 1732, nº 109. A white block of the 1930s with grey lines round each column of windows.
  [1165011279,(()=>{
    const long=[2.3,1.6,1.6,4.3,4.6,1,8,1.6,3.9,4.6,2,2.3,.9,1.6,3,3.5,1.3,9.4,2,3.3,2.9,1.6,1.7], rows:Record<number,Hole[][]>={};
    long.forEach((l,k)=>{ const n=l>7 ? 3 : l>4.2 ? 2 : l>1.9 ? 1 : 0, us=Array.from({length:n},(_,i)=>l*(i+.5)/n);
      rows[k]=[k===20 ? [d(l/2,.6,2.9,{glazed:true,colour:'ironWhite'})] : [],...[0,1,2].map(()=>us.map(u=>w(u,Math.min(.5,l/2-.5),.8,2.25,{grid:[2,3]})))]; });
    return {floors:[3.3,3.05,3.05,3.1],rows,look:{wall:'white',band:'limeGrey',wide:.09,frame:'white'},
      draw:({kit,side,y,detail})=>{ if(detail>1) return; kit.material='limeGrey';
        long.forEach((l,k)=>{ if(l<=1.9) return; const n=l>7 ? 3 : l>4.2 ? 2 : 1; for(let i=0;i<n;i++) { const u=l*(i+.5)/n, f=side(k), a=Math.min(.75,l/2-.12); for(const s of [-1,1]) f.block(u+s*a-.06,u+s*a+.06,y+3.7,y+12.1,0,.03); f.block(u-a,u+a,y+12.1,y+12.2,0,.03); } });
      }} satisfies Front; })()],
]);

export const saragoca537Seeds=[...fronts.keys()];
/** Eaves the laser reads otherwise than the rule, and the low shops that had been dealt whole houses. */
const lasers:Record<number,{was?:number;lidar?:House['lidar'];more?:Partial<House>}>={
  1536836676:{more:{floor:67.9,floors:1}},1089567149:{more:{floors:1}},139110259:{more:{floor:82.5,floors:1}},1192837657:{more:{floors:1}},
  2123646155:{lidar:{eaves:81.7,ridge:85}},1949998825:{was:82.9,lidar:{eaves:83.2,ridge:85.5}},
  703829945:{was:84,lidar:{eaves:84,ridge:85.4}},1280390583:{was:91.3,lidar:{eaves:92,ridge:94.6}},776204620:{was:92.4,lidar:{eaves:93.2,ridge:95.6}},
  1165011279:{was:95.9,lidar:{eaves:95.3,ridge:98.9},more:{floors:4}},
};
export const saragoca537House=(h:House):House=>{
  const own=lasers[h.seed];
  return !own || h.front || h.lidar?.eaves!==own.was ? h : {...h,...own.more,...(own.lidar ? {lidar:own.lidar} : {})};
};
/** Fronts that go up past the tiles behind a parapet. */
const browed=new Set([1949998825,703829945,1280390583,1702056311,1346930215,776204620,1165011279]);
export const saragoca537=(h:House,look:Look):Look=>{
  // 2341 next door: two windows of its side wall end up behind the roof of nº 83.
  if(h.seed===739627175) { const {holes}=look; return {...look,holes:(s,i,l)=>holes(s,i,l).filter(o=>!(s.edge===3 && (i===2 && Math.abs(o.u+3.3)<.2 || i===3 && Math.abs(o.u)<.2)))}; }
  if(!fronts.has(h.seed)) return look;
  const drawn=fronts.get(h.seed)!;
  const own={...dress(h,look,h.lidar?.parts ? {...drawn,parts:'front'} : drawn),seam:undefined,parapet:undefined};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
