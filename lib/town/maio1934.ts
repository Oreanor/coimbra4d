import type { CompoundRoof, House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';

// Praça 8 de Maio, the three houses on its west side in 1934, off Alvão's plate of the 1910s (library portugal-367) and the postcard of 1900-05 (coimbra-148).
// The postcard of the 1950s (gaps1-588) has the first two unchanged and an arch in the third; no paper dates that arch, so 1934 keeps the older front.
// See dossiers/today/praca-8-de-maio/1934.md. Metres along a wall from its left end, heights over the floor of the storey.
const CORNER=765011182, GALLERY=1178387750, SASHES=1743333451;
const side=[2,5.55,9.1], square=[3.59,6.58];
const arched=(u:number,y0:number,y1:number):Hole=>w(u,.43,y0,y1,{rise:.16,grid:[2,3]});
/** The four storeys of the corner house: doors behind low rails, doors on balconies, windows over a panel, the attic. */
const corner=(us:readonly number[]):Hole[][]=>[
  us.map(u=>w(u,.57,.08,2.4,{balcony:'iron',flush:true,balconyLight:true})),
  us.map(u=>w(u,.55,.08,2.3,{pane:'sash',grid:[4,5],balcony:'iron'})),
  us.map(u=>w(u,.55,.85,2.2,{apron:'stone',sill:true})),
];
export const fronts1934=new Map<number,Front>([
  [CORNER,{floors:[2.77,3.3,3.1,3.3,2.03],
    rows:{
      3:[square.map(u=>d(u,.55,2.35,{colour:'timberDark'})),...corner(square),[w(3.4,.42,.38,1.5,{grid:[2,3]}),w(6.4,.42,.38,1.5,{grid:[2,3]})]],
      0:[side.map(u=>d(u,.55,2.35,{colour:'timberDark'})),...corner(side),side.map(u=>w(u,.42,.38,1.5,{grid:[2,3]}))],
      2:[[],[],[],[],[]],
    },
    look:{wall:'white',topWall:'white',band:'stone',wide:.15,base:['lead',.65],baseRound:true,setback:true,roundLights:[],chimneys:0},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==4) return;
      const top=levels[3]+3.3;
      for(const k of [3,0]) {
        const f=wall(k);
        kit.material='stone';
        for(const [a,b] of k===3 ? [[0,1.05],[f.l-.75,f.l]] : [[0,.75],[f.l-.75,f.l]]) f.block(a,b,levels[0]-1,top-.32,0,.05);
        for(const y of levels.slice(1)) f.block(0,f.l,y-.1,y+.02,0,.07);
        // Flat ledges on two brackets over the doors of both upper floors.
        for(const u of k===3 ? square : side) for(const y of [levels[1]+2.62,levels[2]+2.52]) {
          f.block(u-.78,u+.78,y+.16,y+.28,0,.24);
          for(const m of [-.66,.66]) f.block(u+m-.09,u+m+.09,y-.1,y+.16,0,.16);
        }
        f.block(0,f.l,top-.42,top-.24,0,.18); f.block(0,f.l,top-.24,top-.08,0,.34);
        // The course of tiles over the cornice, before the attic wall.
        kit.material='tile'; f.slab(k===3 ? 0 : -.5,f.l+(k===3 ? .5 : 0),top-.08,top+.02,-.05,.5);
      }
      // The broad white chimney at the joint with the gallery house, under a sloping cap.
      { const f=wall(3); kit.material='white'; f.slab(-1.1,.5,top-.3,37.4,-5.6,-4.4); kit.material='tile'; f.slab(-1.2,.6,37.4,37.52,-5.7,-4.3); kit.material='white'; f.slab(-.95,.35,37.52,37.85,-5.45,-4.55); }
      if (!detail) { const f=wall(3); kit.material='dark'; for(let j=-4;j<=4;j++) { const r=.13*Math.sqrt(1-(j/4.6)**2); f.block(4.95-r,4.95+r,top+.95+j*.03-.015,top+.95+j*.03+.015,-.03,.02); } }
    }}],
  [GALLERY,{floors:[3.45,3.15,2.95,3.15],
    rows:{0:[
      [d(.95,.62,2.7,{pane:'shop',colour:'timberDark',awning:'white'}),d(2.5,.62,2.7,{pane:'shop',colour:'timberDark',awning:'white'})],
      [arched(.87,.9,2.4),arched(2.5,.9,2.4)],
      [{...arched(.87,.08,2.2),balcony:'iron',rail:[-1.68,1.68]},{...arched(2.5,.08,2.2),balcony:'iron'}],
      [{u:1.75,half:1.5,y0:.05,y1:2.15,pane:'bare',own:true,recess:.6,rise:.28,curtain:{span:[.07,.93],panes:4,frame:'timber',recess:.6}}],
    ]},
    look:{wall:'white',topWall:'white',band:'stoneOld',wide:.13},
    draw:({kit,side:wall,levels,detail})=>{
      const f=wall(0), y=levels[3];
      kit.material='stoneOld'; f.block(.05,3.44,y-.14,y+.02,0,.2);
      kit.material='iron'; f.block(.12,3.37,y+.97,y+1.01,.12,.17); f.block(.12,3.37,y+.1,y+.13,.12,.17);
      if(!detail) for(let u=.14;u<3.36;u+=.13) f.block(u-.011,u+.011,y+.02,y+.98,.13,.155);
      // Fretted boards under the two slopes of the gable.
      if(!detail) { kit.material='timberDark'; for(let i=0;i<14;i++) { const u=.1+i*.25, h=3.15+.35*Math.min(u,3.49-u); f.block(u,Math.min(u+.25,3.49),y+h-.32,y+h-.12,.28,.33); } }
    }}],
  [SASHES,{floors:[3.4,2.95,2.9,3.15],
    rows:{0:[
      [d(1.83,1.5,2.65,{pane:'shop',colour:'timberDark',awning:'white'})],
      [1.1,2.75].map(u=>w(u,.46,.7,2.05,{pane:'sash',grid:[4,4]})),
      [1.1,2.75].map(u=>w(u,.46,.7,2.05,{pane:'sash',grid:[4,4]})),
      [w(1.1,.46,.65,2.15,{pane:'sash',grid:[4,4],guard:true}),w(2.75,.46,.65,2.15,{pane:'sash',grid:[4,4]})],
    ]},
    look:{wall:'white',topWall:'white',band:'stoneOld',wide:.17},
    draw:({kit,side:wall,levels})=>{ const f=wall(0); kit.material='stoneOld'; f.block(0,f.l,levels[1]-.12,levels[1],0,.1); const top=levels[3]+3.15; f.block(0,f.l,top-.28,top-.1,0,.2); kit.material='tile'; f.slab(-.1,f.l+.05,top-.1,top+.03,-.1,.45); }}],
]);

/** What of the plots the general rules need: the storeys, the eaves and ridge of the survey, the attic behind the cornice. */
export function maio1934Plot(h:House):House {
  if (!fronts1934.has(h.seed) || h.front) return h;
  const base={from:1934,whole:true,frame:'white',wall:'white'} as const;
  if (h.seed===CORNER) return {...h,front:{...base,setback:true,setbackStart:.06,setbackEnd:.99,setbackDepth:.58,shallowRoof:true,profile:{eaves:34.93,ridge:36.64}},adjoining:[{edge:2,start:0,end:12,top:32.6}]};
  return {...h,front:{...base,roof:'eaves',profile:h.seed===GALLERY ? {eaves:32.45,ridge:33.06} : {eaves:32.16,ridge:33.6}}};
}
export function maio1934(h:House,look:Look):Look {
  const front=fronts1934.get(h.seed);
  if (!front) return look;
  const out=dress(h,look,front);
  const compound:CompoundRoof|undefined=h.seed===GALLERY ? {slopes:[[.321,-.14,32.45],[-.321,.14,33.67]],groups:[[0,1]]}
    : h.seed===SASHES ? {slopes:[[-.147,-.262,32.16],[.147,.262,35.01]],groups:[[0,1]]} : undefined;
  return compound ? {...out,chimneys:0,roof:{...look.roof,compound}} : out;
}
