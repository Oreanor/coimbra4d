import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

// Rua das Flores, 2026. Fronts off the Street View of March 2022, each frame laid flat on its wall.
// See dossiers/today/rua-das-flores, ticket 483. Metres along a wall from its left end, heights over the floor of the storey.
type Row = readonly Hole[];
type Front = { floors?: number[]; rows: Record<number, readonly Row[]>; look?: Partial<Look>; draw?: NonNullable<Look['front']> };

export const w=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>({u,half,y0,y1,pane:'casement',...more});
export const d=(u:number,half:number,y1:number,more:Partial<Hole>={}):Hole=>({u,half,y0:0,y1,pane:'door',surveyedEntry:true,...more});
/** Leaves of boards up to the head, and the same under a low light with an iron scroll. */
export const boards=(u:number,half:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>d(u,half,y1,{colour,blind:true,...more});
const scroll=(u:number,half:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>d(u,half,y1,{colour,fanlight:true,entryLeaf:'lowFanlight',...more});
/** A light behind its roller blind, let down so far. */
export const roll=(u:number,half:number,y0:number,y1:number,rollerDrop:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{pane:'plain',rollerDrop,...more});
export const plain:Partial<Look>={low:undefined,belts:undefined,corners:undefined,cornice:undefined,grand:false,band:'stoneOld',wide:.14,frame:'white',generatedWindows:false,
  seenDoors:'pavement',jetty:0,setback:false,dormer:false,base:undefined};
/** A second wall of the plot, seen from outside. */
const wall=(f:Parameters<NonNullable<Look['front']>>[0],[x,z]:P,[a,b]:P)=>{
  const l=Math.hypot(a-x,b-z);
  return facade(f.kit,(x+a)/2,(z+b)/2,(z-b)/l,(a-x)/l);
};

const fronts=new Map<number,Front>([
  // 2497, nº 1. White, a band of rough-cast over the ground floor, blinds, the entry in a tiled recess at the bend.
  [1932331864,{floors:[4.15,3,2.95,3.13],
    rows:{
      0:[[{...d(.95,.75,2.3),colour:'limeCream',pane:'shutter'},roll(6.35,.5,1.75,3.05,.97),roll(8.65,.6,1.7,3.1,.97),
          {u:11.18,half:.94,y0:0,y1:3.4,pane:'dark',own:true,recess:1.45}],
        ...[.55,.97,.97].map(k=>[1.9,6.35,8.65,10.35,11.75].map((u,j)=>roll(u,j>2 ? .5 : .52,.95,2.25,j===2 ? k : .97)))],
      1:[[{...d(2.7,.75,3.1),colour:'timber',glazed:true}],...[0,1,2].map(()=>[2.8,5.2].map(u=>roll(u,.5,.95,2.25,.97)))],
    },
    look:{wall:'limeOld',band:'stone',wide:.12},
    draw:(f,levels)=>{
      f.kit.material='limeSmoke';
      const y=levels[1];
      f.block(-6.22,6.25,y-.52,y,0,.05);
      wall(f,[2.9,-153.4],[-4,-152.1]).block(-3.55,3.5,y-.52,y,0,.05);
      // The recess: glazed tiles up to the heads of two brown doors, plaster over them.
      const a=4,b=5.92,foot=levels[0],low=foot-.6;
      f.kit.material='azulejo';f.block(a,b,low,foot+2.75,-1.4,-1.27);
      for(const [u,v] of [[a+.02,a+.06],[b-.06,b-.02]]) f.block(u,v,low,foot+2.75,-1.4,-.06);
      f.kit.material='limeCream';f.block(a,b,foot+2.75,foot+3.5,-1.4,-1.27);
      for(const [u,v] of [[a+.02,a+.06],[b-.06,b-.02]]) f.block(u,v,foot+2.75,foot+3.5,-1.4,-.06);
      f.block(a+.02,b-.02,foot+3.3,foot+3.36,-1.4,-.06);
      f.kit.material='paving';f.block(a,b,low,foot,-1.4,-.04);
      f.kit.material='timberPale';f.block(a+.42,a+1.12,foot,foot+2.5,-1.26,-1.2);
      f.kit.material='timber';f.block(a+1.3,b-.03,foot,foot+2.3,-1.26,-1.2);
      f.kit.material='glass';f.panel(a+.1,a+.36,foot+1.5,foot+2.5,-1.25);
    }}],
  // 5396, nº 5–7. Sashes the colour of ochre, two near black doors, a barred window between, two round lights.
  [1474665188,{floors:[3.6,3,3,2.89],
    rows:{0:[[boards(1.1,.55,2.6,'timberDark'),w(2.6,.35,1.3,2.55,{frame:'ochre',grid:[2,3],guard:true,fullGuard:true}),boards(3.95,.42,2.75,'timberDark')],
      [w(1.15,.47,.9,2.4,{frame:'ochre',grid:[2,3]}),w(3.9,.47,.9,2.4,{frame:'ochre',grid:[2,3]})],
      [w(1.15,.47,.8,2.3,{frame:'ochre',grid:[2,3]}),w(3.9,.47,.8,2.3,{frame:'ochre',grid:[2,3]})],
      [w(1.15,.43,.8,1.85,{frame:'ochre',grid:[2,2]}),w(3.9,.43,.8,1.85,{frame:'ochre',grid:[2,2]})]]},
    look:{wall:'limeOld',wide:.19},
    // Two holes the size of a hand's span over the doors, too near their lintels for the rule of round lights.
    draw:(f,levels)=>{
      f.kit.material='dark';
      for(const u of [-1.44,1.41]) for(let j=-3;j<=3;j++) {
        const r=.17*Math.sqrt(1-(j/3.6)**2),y=levels[0]+3.22+j*.043;
        f.block(u-r,u+r,y-.022,y+.022,0,.012);
      }
    }}],
  // 4253, nº 4 of the panorama. Peeling whitewash, dressed bands, a stone panel under each window, joinery the colour of oxblood.
  [149140567,{floors:[4.6,3.4,4.36],
    rows:{0:[[scroll(2.2,.42,3.7,'wine'),w(4.9,.7,2,4,{colour:'wine',frame:'wine',transom:true,grid:[2,4]}),scroll(7.55,.42,3.7,'wine')],
      [2.05,4.6,7.6].map(u=>w(u,.43,.95,2.6,{transom:true,apron:'stoneOld'})),[2.05,4.6,7.6].map(u=>w(u,.43,1.1,2.6,{transom:true,apron:'stoneOld'}))]},
    look:{wall:'limeAsh',wide:.2},
    draw:(f,levels)=>{f.kit.material='stoneOld';for(const y of [levels[1]-.12,levels[2]-.16,levels[2]+3.35]) f.block(-5.2,5.2,y,y+.16,0,.07);}}],
  // 6747, nº 15–19. Cream, three green doors, green blinds on the first floor, small casements under the eaves.
  [1166006668,{floors:[4.2,3.2,2.47],
    rows:{0:[[scroll(1.95,.42,3.25,'doorGreen'),boards(4.1,.5,3.25,'doorGreen',{pairedLights:'small',glazed:true}),boards(6.4,.58,3.25,'doorGreen',{y0:.76,raisedEntry:true})],
      [w(1.95,.44,.8,2.15,{pane:'sash'}),roll(4.1,.46,.8,2.15,.5,{pane:'sash',rollerFinish:'green'}),roll(6.4,.56,.8,2.2,.78,{pane:'sash',rollerFinish:'green'})],
      [1.95,4.1,6.4].map(u=>w(u,.43,.75,1.75,{grid:[2,2]}))],
      1:[[],[],[]]},
    look:{wall:'limeFaint',wide:.17}}],
  // Nº 21-23, between 6747 and 7711, №7876, left out of the town before (scripts/town/missingHouses.mjs). Grey green ground floor, white over it.
  [78996869,{floors:[3.3,2.35,2.7],
    rows:{0:[[boards(1.35,.42,2.35,'timber'),boards(2.75,.45,2.35,'timberPale')],[roll(1.35,.36,.55,1.65,.3),roll(2.75,.42,.5,1.7,.45)],[roll(1.35,.36,.55,1.55,.15),roll(2.75,.42,.55,1.6,.2)]],
      1:[[],[],[]],3:[[],[],[]]},
    look:{wall:'limeOld',low:'green',wide:.13}}],
  // 2085, nº 12-16. Lilac white, one string course, sashes without ledges, a rough foot that follows the lane, the arched gate at the lower end.
  [1520638127,{floors:[3,1.95,4.31],
    rows:{0:[[scroll(1.5,.58,2.64,'doorRed',{y0:.82,raisedEntry:true}),boards(15.3,.42,1.45,'timberDark',{y0:-.6}),w(16.6,.38,.95,1.95,{guard:true,fullGuard:true}),boards(19.75,.9,.9,'doorRed',{y0:-1.9,rise:.35})],
      [4.3,10.7,16.6,19.75].map(u=>w(u,.46,.08,1.55,{pane:'sash'})),[4.3,11.1,14,16.6,19.75].map(u=>w(u,.46,.9,2.15,{pane:'sash'}))]},
    look:{wall:'limeAsh',wide:.2,base:['limeSmoke',1.5],
      roundLights:[[2,6.1/21.2,0,.45],[2,15.2/21.2,0,.45],[1,10.7/21.2,0,.35]]},
    draw:(f,levels)=>{f.kit.material='stoneOld';f.block(-10.6,10.6,levels[2]-.07,levels[2]+.12,0,.08);}}],
  // 7653, between the streets: low and white, a glazed door and a green gate side by side.
  [30408455,{rows:{0:[[d(.46,.27,2.6,{colour:'doorGreen',glazed:true}),boards(1.53,.52,2.6,'doorGreen')],[w(.6,.32,1,2.1,{pane:'sash'}),w(1.7,.2,1.6,1.93,{pane:'plain'})]]},
    look:{wall:'white',wide:.1}}],
  // 7711, nº 25–27. Brown rough-cast, white iron doors, a solid red parapet before the top storey.
  [345984096,{rows:{0:[[d(1.1,.48,1.75,{colour:'iron',frame:'white',glazed:true}),d(2.95,.6,1.75,{colour:'iron',frame:'white',glazed:true})],
      [roll(1.5,.48,.5,1.55,.15)],[w(1.2,.42,.06,1.95,{pane:'plain'}),w(2.6,.5,.95,1.95)]],3:[[],[],[]]},
    look:{wall:'limeWarm',band:'white',wide:.06},
    draw:(f,levels)=>{f.kit.material='doorRed';const y=levels[2];f.block(-1.9,1.9,y-.12,y,0,.5);f.block(-1.9,1.9,y,y+1,.42,.5);for(const s of [-1,1]) f.block(Math.min(s*1.9,s*1.82),Math.max(s*1.9,s*1.82),y,y+1,0,.42);}}],
  // 6796, nº 31. Purple brown with bands of yellow, blinds, the door on the right.
  [2057555749,{rows:{0:[[roll(1.55,.48,.6,1.65,.97),d(4.9,.52,1.95,{colour:'limeSmoke',glazed:true})],
      [roll(1.55,.48,.65,1.7,.9),roll(4.9,.48,.65,1.7,.6)],[roll(1.55,.48,.6,1.6,.5),roll(4.9,.48,.6,1.6,.9)]]},
    look:{wall:'panelBrown',band:'yellow',wide:.14},
    draw:(f,levels)=>{
      f.kit.material='yellow';
      const top=levels[2]+2,foot=levels[0]-.5;
      for(const [a,b] of [[-3.29,-2.95],[-.95,-.65],[.62,.92],[2.95,3.29]]) f.block(a,b,foot,top,0,.03);
      for(const y of [levels[1]-.12,levels[2]-.12]) for(const [a,b] of [[-2.95,-.95],[.92,2.95]]) f.block(a,b,y,y+.32,0,.03);
    }}],
  // 5890, nº 33. A low white wall, one door, a window and a small light under the eaves.
  [1320225180,{rows:{0:[[boards(1.75,.45,1.95,'timberDark')],[w(2.1,.4,.75,1.65),w(3.75,.2,.72,1.08,{pane:'plain'})]],4:[[],[],[]]},look:{wall:'limeOld',base:['rose',.85],wide:.13}}], // wall 4 stands against 6796
  // 5231, nº 35–37. Panels of cream between the storeys, a barred window, doors with a lattice.
  [1687904243,{floors:[2.9,2.5,2.45,2.64],
    rows:{0:[[w(1.45,.42,1.25,2.35,{guard:true,fullGuard:true}),d(2.95,.42,2.25,{colour:'timberDark',grille:'diamond'}),boards(4.75,.42,2.35,'timberDark')],
      ...[0,1,2].map(()=>[1.25,3.1].map(u=>w(u,.46,.78,1.98,{apron:'stone'})))]},
    look:{wall:'limeOld',band:'stone',base:['rose',.85]}}],
  // 7057, nº 39–41. One window a storey, over the right hand door.
  [409747940,{floors:[3.5,2.65,3.8],rows:{0:[[boards(.7,.36,2.45,'timberDark'),d(2.85,.45,2.5,{colour:'doorGreen',glazed:true})],
      [w(2.75,.44,.75,2.05,{transom:true})],[w(2.75,.4,.65,1.6)]]},look:{wall:'limeOld'}}],
  // 7201, nº 43–45. Two doors at the right, dark green sashes.
  [247671142,{floors:[3.3,3,2.6],rows:{0:[[d(1.88,.5,2.45,{colour:'doorGreen',glazed:true}),boards(3.3,.31,2.4,'doorGreen')],
      [w(1.85,.46,.7,2.15,{pane:'sash',frame:'doorGreen'})],[w(1.85,.43,.75,1.7,{pane:'sash',frame:'doorGreen'})]]},look:{wall:'white',wide:.18}}],
  // 5240, nº 18. White sashes in dark frames, a small tiled canopy over the door, two low gratings.
  [807750149,{rows:{0:[[w(1.95,.5,1.95,3.75,{transom:true,grid:[2,2]}),boards(4.65,.55,3.3,'timberDark'),w(7.3,.5,1.95,3.75,{transom:true,grid:[2,2]})],
      [1.95,4.65,7.3].map(u=>w(u,.46,.85,2.3,{pane:'sash'}))]},look:{band:'stoneOld',frame:'white',base:undefined,corners:undefined}}],
  // 5238, nº 20–22. Brown wood in every opening, ledges over them, the right third of the wall blank.
  [1883442242,{rows:{0:[[w(1.35,.5,1.85,3.75,{transom:true,grid:[2,3],bayDetail:{stoneCap:true}}),d(3.75,.52,3.6,{y0:.18,transom:true,colour:'rust',bayDetail:{stoneCap:true}}),w(6.1,.5,1.85,3.75,{transom:true,grid:[2,3],bayDetail:{stoneCap:true}})],
      [1.35,3.75,6.1].map(u=>w(u,.48,.85,2.6,{transom:true,grid:[2,3],bayDetail:{stoneCap:true}}))],
    // The south gable over the low neighbour (K5IUGEdeFLI7ybKDU9xKPA, heading 20): one window, and a small light above it drawn in ilha.ts.
    3:[[],[w(3.95,.42,1.4,2.65,{transom:true,grid:[2,3]})]]},look:{band:'stoneOld',frame:'rust',base:['limeSmoke',1.35],corners:undefined}}],
]);

/** The plot of a front of this street, by its seed. */
export const flores483Holes=(h:House,k:number|undefined,i:number,l:number):Hole[]|undefined=>
  k==null ? undefined : fronts.get(h.seed)?.rows[k]?.[i]?.map(o=>({...o,u:o.u-l/2}));

export function flores483(h:House,look:Look):Look {
  const front=fronts.get(h.seed);
  if (!front) return look;
  const {holes,front:draw}=look;
  // Both houses of nº 18–22 keep the roofs, the gratings and the canopy drawn with them.
  const whole=h.seed===1883442242 || h.seed===807750149 ? {} : plain;
  return {...look,...whole,...front.look,...(front.floors && {floors:front.floors}),front:front.draw ?? draw,
    holes:(s,i,l)=>flores483Holes(h,s.edge,i,l) ?? holes(s,i,l)};
}
